import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { submitAssessmentSchema } from './assessments.schema.js';
import { ScoringEngine } from './scoring.engine.js';

async function getStudentProfileId(userId?: string): Promise<string | null> {
  if (!userId) return null;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  return student?.id || null;
}

export class AssessmentsController {
  /**
   * List all published diagnostic assessments available for students
   */
  public static async listAssessments(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await getStudentProfileId(req.user?.userId);

      const assessments = await prisma.assessment.findMany({
        where: { status: 'PUBLISHED' },
        include: {
          careerRole: {
            select: { id: true, title: true },
          },
          questions: {
            where: { status: 'APPROVED' },
            select: {
              id: true,
              skill: {
                select: { id: true, name: true, category: { select: { name: true } } },
              },
            },
          },
        },
      });

      // Get student's previous attempts if authenticated as student
      let studentAttempts: Array<{ assessmentId: string; status: string; totalScore: number | null; completedAt: Date | null }> = [];
      if (studentId) {
        studentAttempts = await prisma.assessmentAttempt.findMany({
          where: { studentId },
          select: { assessmentId: true, status: true, totalScore: true, completedAt: true },
          orderBy: [
            { completedAt: { sort: 'desc', nulls: 'last' } },
            { startedAt: 'desc' },
          ],
        });
      }

      const formatted = assessments.map((a) => {
        const uniqueSkills = Array.from(
          new Set(a.questions.map((q) => q.skill.name))
        );
        const attemptsForAsmt = studentAttempts.filter((att) => att.assessmentId === a.id);
        const latestSubmitted = attemptsForAsmt.find((att) => att.status === 'SUBMITTED');
        const latestAttempt = latestSubmitted || attemptsForAsmt[0];

        return {
          id: a.id,
          title: a.title,
          durationMinutes: a.durationMinutes,
          totalQuestions: a.questions.length,
          careerRole: a.careerRole,
          skillsCovered: uniqueSkills,
          attemptStatus: latestSubmitted ? 'SUBMITTED' : latestAttempt ? latestAttempt.status : 'NOT_STARTED',
          latestScore: latestSubmitted?.totalScore ?? latestAttempt?.totalScore ?? null,
        };
      });

      return res.json({
        success: true,
        data: { assessments: formatted },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get assessment details & instructions for assessment intro (S04)
   */
  public static async getAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      let assessment = await prisma.assessment.findUnique({
        where: { id },
        include: {
          careerRole: true,
          questions: {
            where: { status: 'APPROVED' },
            select: {
              id: true,
              skill: {
                select: { id: true, name: true, category: { select: { name: true } } },
              },
              difficulty: true,
            },
          },
        },
      });

      if (!assessment) {
        assessment = await prisma.assessment.findFirst({
          where: {
            OR: [
              { id: { contains: id.replace('asmt-', ''), mode: 'insensitive' } },
              { title: { contains: id.replace('asmt-', '').replace(/-/g, ' '), mode: 'insensitive' } },
            ],
          },
          include: {
            careerRole: true,
            questions: {
              where: { status: 'APPROVED' },
              select: {
                id: true,
                skill: {
                  select: { id: true, name: true, category: { select: { name: true } } },
                },
                difficulty: true,
              },
            },
          },
        });
      }

      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Diagnostic assessment not found.' },
        });
      }

      const skillsSummary = Array.from(
        new Set(assessment.questions.map((q) => q.skill.name))
      );

      return res.json({
        success: true,
        data: {
          assessment: {
            id: assessment.id,
            title: assessment.title,
            durationMinutes: assessment.durationMinutes,
            totalQuestions: assessment.questions.length,
            careerRole: assessment.careerRole,
            skillsSummary,
            guidelines: [
              'All questions are single-choice MCQs with equal weight.',
              'No negative marking is applied during diagnostic evaluation.',
              'Countdown timer is active. Submissions are automatically recorded when time expires.',
              'Evaluates formative skill competencies against target career role benchmarks.',
              'Does not predict hiring or guarantee collegiate employment outcomes.',
            ],
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Start a new assessment attempt.
   * SECURITY GUARANTEE: Never transmits correctOptionId or explanation to client!
   */
  public static async startAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const studentId = await getStudentProfileId(req.user?.userId);

      if (!studentId) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Only registered students can launch assessments.' },
        });
      }

      let assessment = await prisma.assessment.findUnique({
        where: { id },
        include: {
          questions: {
            where: { status: 'APPROVED' },
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              questionText: true,
              options: true,
              difficulty: true,
              skill: {
                select: { id: true, name: true },
              },
            },
          },
        },
      });

      if (!assessment) {
        assessment = await prisma.assessment.findFirst({
          where: {
            OR: [
              { id: { contains: id.replace('asmt-', ''), mode: 'insensitive' } },
              { title: { contains: id.replace('asmt-', '').replace(/-/g, ' '), mode: 'insensitive' } },
            ],
          },
          include: {
            questions: {
              where: { status: 'APPROVED' },
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                questionText: true,
                options: true,
                difficulty: true,
                skill: {
                  select: { id: true, name: true },
                },
              },
            },
          },
        });
      }

      if (!assessment) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Assessment not found.' },
        });
      }

      // Check if there is already an active IN_PROGRESS attempt
      let attempt = await prisma.assessmentAttempt.findFirst({
        where: {
          assessmentId: assessment.id,
          studentId,
          status: 'IN_PROGRESS',
        },
      });

      if (!attempt) {
        attempt = await prisma.assessmentAttempt.create({
          data: {
            assessmentId: assessment.id,
            studentId,
            status: 'IN_PROGRESS',
          },
        });
      }

      // Sanitize questions: strip any answer keys
      const clientQuestions = assessment.questions.map((q, index) => ({
        index: index + 1,
        id: q.id,
        skillName: q.skill.name,
        difficulty: q.difficulty,
        questionText: q.questionText,
        options: q.options,
      }));

      return res.json({
        success: true,
        data: {
          attemptId: attempt.id,
          assessmentId: assessment.id,
          title: assessment.title,
          durationMinutes: assessment.durationMinutes,
          totalQuestions: clientQuestions.length,
          startedAt: attempt.startedAt,
          questions: clientQuestions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Submit student answers for deterministic scoring
   */
  public static async submitAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.params;
      const studentId = await getStudentProfileId(req.user?.userId);

      if (!studentId) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Only registered students can submit assessments.' },
        });
      }

      const { answers } = submitAssessmentSchema.parse(req.body);

      const evaluation = await ScoringEngine.evaluateAttempt(attemptId, studentId, answers);

      return res.json({
        success: true,
        message: 'Assessment evaluated successfully.',
        data: { evaluation },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Fetch results and review for an existing submitted attempt (S06)
   */
  public static async getAttemptResults(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.params;
      const studentId = await getStudentProfileId(req.user?.userId);

      let attempt = await prisma.assessmentAttempt.findUnique({
        where: { id: attemptId },
        include: {
          assessment: true,
          skillScores: {
            include: { skill: true },
          },
          responses: {
            include: {
              question: {
                select: {
                  id: true,
                  questionText: true,
                  options: true,
                  correctOptionId: true,
                  explanation: true,
                  skill: { select: { name: true } },
                },
              },
            },
          },
          student: {
            include: {
              targetRole: {
                include: {
                  requirements: {
                    include: { skill: true },
                  },
                },
              },
            },
          },
        },
      });

      if (!attempt) {
        const possibleAsmtId = attemptId.startsWith('att-') ? attemptId.replace('att-', '') : attemptId;
        attempt = await prisma.assessmentAttempt.findFirst({
          where: {
            OR: [
              { id: attemptId },
              { assessmentId: possibleAsmtId, studentId: studentId || undefined, status: 'SUBMITTED' },
            ],
          },
          include: {
            assessment: true,
            skillScores: {
              include: { skill: true },
            },
            responses: {
              include: {
                question: {
                  select: {
                    id: true,
                    questionText: true,
                    options: true,
                    correctOptionId: true,
                    explanation: true,
                    skill: { select: { name: true } },
                  },
                },
              },
            },
            student: {
              include: {
                targetRole: {
                  include: {
                    requirements: {
                      include: { skill: true },
                    },
                  },
                },
              },
            },
          },
          orderBy: { completedAt: 'desc' },
        });
      }

      if (!attempt) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Attempt record not found.' },
        });
      }

      if (studentId && attempt.studentId !== studentId) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Access to this attempt is restricted.' },
        });
      }

      const targetRequirements = attempt.student.targetRole?.requirements || [];

      const skillBreakdown = attempt.skillScores.map((sc) => {
        const reqItem = targetRequirements.find((r) => r.skillId === sc.skillId);
        const benchmark = reqItem ? reqItem.benchmarkScore : 75;
        const gap = Math.max(0, Math.round((benchmark - sc.scorePercentage) * 10) / 10);

        return {
          skillId: sc.skillId,
          skillName: sc.skill.name,
          scorePercentage: sc.scorePercentage,
          questionsCount: sc.questionsCount,
          correctCount: sc.correctCount,
          benchmarkLevel: benchmark,
          gap,
          status: gap === 0 ? 'Meets Benchmark' : 'Active Skill Gap',
        };
      });

      return res.json({
        success: true,
        data: {
          attempt: {
            id: attempt.id,
            status: attempt.status,
            assessmentId: attempt.assessmentId,
            assessmentTitle: attempt.assessment.title,
            assessment: {
              id: attempt.assessment.id,
              title: attempt.assessment.title,
            },
            completedAt: attempt.completedAt,
            totalScore: attempt.totalScore,
            targetRole: attempt.student.targetRole
              ? {
                  id: attempt.student.targetRole.id,
                  title: attempt.student.targetRole.title,
                }
              : null,
            skillBreakdown,
            responses: attempt.responses.map((r) => ({
              questionId: r.question.id,
              questionText: r.question.questionText,
              skillName: r.question.skill.name,
              options: r.question.options,
              selectedOptionId: r.selectedOptionId,
              correctOptionId: r.question.correctOptionId,
              isCorrect: r.isCorrect,
              explanation: r.question.explanation,
            })),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
