import { prisma } from '../../config/prisma.js';
import { ReadinessService } from '../student/readiness.service.js';

export interface UserAnswerInput {
  questionId: string;
  selectedOptionId: string;
  timeSpentSeconds?: number;
}

export interface ScoringEngineResult {
  attemptId: string;
  assessmentId: string;
  assessmentTitle: string;
  totalQuestions: number;
  correctAnswers: number;
  overallScorePercentage: number;
  completedAt: Date;
  skillBreakdown: Array<{
    skillId: string;
    skillName: string;
    questionsCount: number;
    correctCount: number;
    scorePercentage: number;
    benchmarkLevel?: number;
    gap?: number;
  }>;
  readinessSummary: {
    previousScore: number;
    updatedScore: number;
    milestoneBand: string;
  };
  detailedReview: Array<{
    questionId: string;
    questionText: string;
    options: any;
    selectedOptionId: string | null;
    correctOptionId: string;
    isCorrect: boolean;
    explanation: string | null;
  }>;
}

export class ScoringEngine {
  public static async evaluateAttempt(
    attemptId: string,
    studentId: string,
    answers: UserAnswerInput[]
  ): Promise<ScoringEngineResult> {
    let attempt = await prisma.assessmentAttempt.findUnique({
      where: { id: attemptId },
      include: {
        assessment: {
          include: {
            questions: {
              where: { status: 'APPROVED' },
              include: {
                skill: true,
              },
            },
          },
        },
        student: true,
      },
    });

    if (!attempt) {
      // Resilient fallback: Check if attemptId is formatted like att-<assessmentId> or matches an assessment slug
      const possibleAsmtId = attemptId.startsWith('att-') ? attemptId.replace('att-', '') : attemptId;
      const matchingAsmt = await prisma.assessment.findFirst({
        where: {
          OR: [
            { id: possibleAsmtId },
            { id: { contains: possibleAsmtId, mode: 'insensitive' } },
            { title: { contains: possibleAsmtId.replace('asmt-', '').replace(/-/g, ' '), mode: 'insensitive' } },
          ],
        },
      });

      if (matchingAsmt) {
        let existingAttempt = await prisma.assessmentAttempt.findFirst({
          where: {
            assessmentId: matchingAsmt.id,
            studentId,
            status: 'IN_PROGRESS',
          },
        });
        if (!existingAttempt) {
          existingAttempt = await prisma.assessmentAttempt.create({
            data: {
              assessmentId: matchingAsmt.id,
              studentId,
              status: 'IN_PROGRESS',
            },
          });
        }
        attempt = await prisma.assessmentAttempt.findUnique({
          where: { id: existingAttempt.id },
          include: {
            assessment: {
              include: {
                questions: {
                  where: { status: 'APPROVED' },
                  include: { skill: true },
                },
              },
            },
            student: true,
          },
        });
      }
    }

    if (!attempt) {
      throw new Error(`Assessment attempt record not found for id: ${attemptId}`);
    }

    if (attempt.studentId !== studentId) {
      throw new Error('Unauthorized: This attempt does not belong to the authenticated student');
    }

    // Idempotent guard: If this exact attempt was already SUBMITTED (e.g. double-click or timer race),
    // return its evaluated result without creating a duplicate AssessmentAttempt row.
    if (attempt.status === 'SUBMITTED') {
      const existingSubmitted = await prisma.assessmentAttempt.findUnique({
        where: { id: attempt.id },
        include: {
          assessment: true,
          skillScores: { include: { skill: true } },
          responses: { include: { question: true } },
        },
      });
      const currentReadiness = await ReadinessService.calculateStudentReadiness(studentId);
      const existingResponses = existingSubmitted?.responses || [];
      const existingSkillBreakdown = (existingSubmitted?.skillScores || []).map((sc) => {
        const targetReq = currentReadiness.skillGaps.find((g) => g.skillId === sc.skillId);
        return {
          skillId: sc.skillId,
          skillName: sc.skill.name,
          questionsCount: sc.questionsCount,
          correctCount: sc.correctCount,
          scorePercentage: sc.scorePercentage,
          benchmarkLevel: targetReq ? targetReq.benchmarkScore : undefined,
          gap: targetReq ? targetReq.gap : undefined,
        };
      });

      return {
        attemptId: attempt.id,
        assessmentId: attempt.assessmentId,
        assessmentTitle: attempt.assessment.title,
        totalQuestions: existingResponses.length || attempt.assessment.questions.length,
        correctAnswers: existingResponses.filter((r) => r.isCorrect).length,
        overallScorePercentage: existingSubmitted?.totalScore ?? 0,
        completedAt: existingSubmitted?.completedAt || new Date(),
        skillBreakdown: existingSkillBreakdown,
        readinessSummary: {
          previousScore: attempt.student.readinessScore,
          updatedScore: currentReadiness.overallScore,
          milestoneBand: currentReadiness.milestoneBand,
        },
        detailedReview: existingResponses.map((r) => ({
          questionId: r.question.id,
          questionText: r.question.questionText,
          options: r.question.options,
          selectedOptionId: r.selectedOptionId,
          correctOptionId: r.question.correctOptionId,
          isCorrect: r.isCorrect,
          explanation: r.question.explanation,
        })),
      };
    }

    const previousReadiness = attempt.student.readinessScore;
    const questions = attempt.assessment.questions;
    const answerMap = new Map<string, UserAnswerInput>();
    for (const ans of answers) {
      answerMap.set(ans.questionId, ans);
    }

    let correctCount = 0;
    const skillStats = new Map<
      string,
      { skillId: string; skillName: string; total: number; correct: number }
    >();

    const questionResponsesToCreate: Array<{
      attemptId: string;
      questionId: string;
      selectedOptionId: string | null;
      isCorrect: boolean;
      timeSpentSeconds: number;
    }> = [];
    const detailedReview: Array<{
      questionId: string;
      questionText: string;
      options: any;
      selectedOptionId: string | null;
      correctOptionId: string;
      isCorrect: boolean;
      explanation: string | null;
    }> = [];

    for (const q of questions) {
      const userAns = answerMap.get(q.id);
      const selectedOptionId = userAns?.selectedOptionId || null;
      const isCorrect = selectedOptionId !== null && selectedOptionId.trim() === q.correctOptionId.trim();

      if (isCorrect) {
        correctCount++;
      }

      // Track by skill
      const currentSkillStat = skillStats.get(q.skillId) || {
        skillId: q.skillId,
        skillName: q.skill.name,
        total: 0,
        correct: 0,
      };
      currentSkillStat.total += 1;
      if (isCorrect) currentSkillStat.correct += 1;
      skillStats.set(q.skillId, currentSkillStat);

      questionResponsesToCreate.push({
        attemptId: attempt.id,
        questionId: q.id,
        selectedOptionId,
        isCorrect,
        timeSpentSeconds: userAns?.timeSpentSeconds || 0,
      });

      detailedReview.push({
        questionId: q.id,
        questionText: q.questionText,
        options: q.options,
        selectedOptionId,
        correctOptionId: q.correctOptionId,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = questions.length;
    const overallScore = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100 * 10) / 10 : 0;
    const completedAt = new Date();

    // 1. Save all question responses in transaction
    await prisma.$transaction(async (tx) => {
      // Create responses
      for (const qr of questionResponsesToCreate) {
        await tx.questionResponse.create({
          data: qr,
        });
      }

      // Record per-skill attempt scores
      for (const stat of skillStats.values()) {
        const skillScore = Math.round((stat.correct / stat.total) * 100 * 10) / 10;
        await tx.attemptSkillScore.create({
          data: {
            attemptId: attempt.id,
            skillId: stat.skillId,
            questionsCount: stat.total,
            correctCount: stat.correct,
            scorePercentage: skillScore,
          },
        });

        // Upsert into Student's ongoing verified skill scores
        await tx.studentSkillScore.upsert({
          where: {
            studentId_skillId: {
              studentId,
              skillId: stat.skillId,
            },
          },
          update: {
            score: skillScore,
            lastAssessedAt: completedAt,
          },
          create: {
            studentId,
            skillId: stat.skillId,
            score: skillScore,
            lastAssessedAt: completedAt,
          },
        });
      }

      // Mark attempt SUBMITTED
      await tx.assessmentAttempt.update({
        where: { id: attempt.id },
        data: {
          status: 'SUBMITTED',
          completedAt,
          totalScore: overallScore,
        },
      });
    });

    // 2. Trigger dynamic readiness recalculation
    const updatedReadiness = await ReadinessService.calculateStudentReadiness(studentId);

    // 3. Format skill breakdown output
    const skillBreakdown = Array.from(skillStats.values()).map((stat) => {
      const score = Math.round((stat.correct / stat.total) * 100 * 10) / 10;
      const targetReq = updatedReadiness.skillGaps.find((g) => g.skillId === stat.skillId);
      return {
        skillId: stat.skillId,
        skillName: stat.skillName,
        questionsCount: stat.total,
        correctCount: stat.correct,
        scorePercentage: score,
        benchmarkLevel: targetReq ? targetReq.benchmarkScore : undefined,
        gap: targetReq ? targetReq.gap : undefined,
      };
    });

    return {
      attemptId: attempt.id,
      assessmentId: attempt.assessmentId,
      assessmentTitle: attempt.assessment.title,
      totalQuestions,
      correctAnswers: correctCount,
      overallScorePercentage: overallScore,
      completedAt,
      skillBreakdown,
      readinessSummary: {
        previousScore: previousReadiness,
        updatedScore: updatedReadiness.overallScore,
        milestoneBand: updatedReadiness.milestoneBand,
      },
      detailedReview,
    };
  }
}
