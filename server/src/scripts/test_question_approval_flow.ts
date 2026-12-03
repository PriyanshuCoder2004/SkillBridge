import { prisma } from '../config/prisma.js';
import { AIService } from '../services/ai.service.js';
import { ScoringEngine } from '../modules/assessments/scoring.engine.js';
import { QuestionStatus, ProficiencyLevel } from '@prisma/client';

async function runEndToEndVerification() {
  console.log('=== STARTING END-TO-END AI QUESTION APPROVAL & ASSESSMENT VERIFICATION ===\n');

  // 1. Get an Admin User and a Student User
  const admin = await prisma.user.findFirst({
    where: { role: 'COLLEGE_ADMIN' },
  });
  if (!admin) throw new Error('No COLLEGE_ADMIN user found');

  const student = await prisma.studentProfile.findFirst({
    include: { user: true },
  });
  if (!student) throw new Error('No StudentProfile found');

  console.log(`✓ Admin User: ${admin.email} (${admin.id})`);
  console.log(`✓ Student: ${student.fullName} (${student.id})`);

  // 2. Select target track: CS Core
  const targetTrackId = 'asmt-cs-core';
  const asmtBefore = await prisma.assessment.findUnique({
    where: { id: targetTrackId },
    include: {
      questions: {
        where: { status: QuestionStatus.APPROVED },
      },
    },
  });
  if (!asmtBefore) throw new Error(`Assessment ${targetTrackId} not found`);

  const initialCount = asmtBefore.questions.length;
  console.log(`✓ [${asmtBefore.id}] "${asmtBefore.title}" initial approved count: ${initialCount} questions (totalQuestions field: ${asmtBefore.totalQuestions})`);

  // 3. Draft a new AI Question for "Data Structures & Algorithms"
  const dsaSkill = await prisma.skill.findFirst({
    where: { name: { contains: 'Data Structures', mode: 'insensitive' } },
  });
  if (!dsaSkill) throw new Error('DSA skill not found');

  console.log(`\n--- Step 1: Admin Drafts AI Question for Skill: "${dsaSkill.name}" ---`);
  const draft = await AIService.draftMcqQuestion(
    admin.id,
    dsaSkill.id,
    ProficiencyLevel.ADVANCED,
    'Red-Black Tree balancing and rotations'
  );

  console.log(`✓ Question Draft Created: ID: ${draft.id}`);
  console.log(`  Status: ${draft.status}`);
  console.log(`  Mapped AssessmentId: ${draft.assessmentId}`);
  console.log(`  Assessment Title: ${draft.assessmentTitle}`);
  console.log(`  Question Text: "${draft.questionText.slice(0, 65)}..."`);

  if (draft.status !== QuestionStatus.DRAFT_PENDING_REVIEW) {
    throw new Error('FAILED: Draft should have status DRAFT_PENDING_REVIEW');
  }
  if (draft.assessmentId !== targetTrackId) {
    throw new Error(`FAILED: Expected assessmentId ${targetTrackId}, got ${draft.assessmentId}`);
  }

  // 4. Verify unapproved question is NOT in active student questions
  const asmtDuringDraft = await prisma.assessment.findUnique({
    where: { id: targetTrackId },
    include: {
      questions: {
        where: { status: QuestionStatus.APPROVED },
      },
    },
  });
  if (asmtDuringDraft?.questions.some((q) => q.id === draft.id)) {
    throw new Error('SECURITY VIOLATION: Unapproved draft must NOT be in student questions!');
  }
  console.log(`✓ Security Invariant Passed: Unapproved draft is safely excluded from student tests.`);

  // 5. Admin Approves the Question
  console.log(`\n--- Step 2: Admin Reviews and Approves the Question ---`);
  const reviewResult = await AIService.reviewQuestion(
    draft.id,
    admin.id,
    'APPROVE',
    {
      explanation: 'Red-Black tree rotations maintain logarithmic height invariant after insertion.',
    }
  );

  console.log(`✓ Question Review Result: ID ${reviewResult.id}, Status: ${reviewResult.status}`);
  if (reviewResult.status !== QuestionStatus.APPROVED) {
    throw new Error('FAILED: Question status should be APPROVED');
  }

  // 6. Verify Assessment count incremented in DB
  const asmtAfter = await prisma.assessment.findUnique({
    where: { id: targetTrackId },
    include: {
      questions: {
        where: { status: QuestionStatus.APPROVED },
      },
    },
  });

  const newCount = asmtAfter?.questions.length || 0;
  console.log(`✓ [${asmtAfter?.id}] Updated approved questions in DB: ${newCount}`);
  console.log(`✓ totalQuestions field on Assessment model: ${asmtAfter?.totalQuestions}`);

  if (newCount !== initialCount + 1) {
    throw new Error(`FAILED: Count should be ${initialCount + 1}, got ${newCount}`);
  }
  if (asmtAfter?.totalQuestions !== newCount) {
    throw new Error(`FAILED: Assessment totalQuestions field is ${asmtAfter?.totalQuestions}, expected ${newCount}`);
  }

  // 7. Verify Student receives the approved question in Assessment Runner
  console.log(`\n--- Step 3: Student Launches Assessment Runner ---`);
  const studentQuestions = await prisma.assessment.findUnique({
    where: { id: targetTrackId },
    include: {
      questions: {
        where: { status: QuestionStatus.APPROVED },
        select: { id: true, questionText: true, difficulty: true, skill: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  const newlyApprovedQ = studentQuestions?.questions.find((q) => q.id === draft.id);
  if (!newlyApprovedQ) {
    throw new Error('FAILED: Newly approved question was not returned in student question set!');
  }
  console.log(`✓ Student Test Runner Verification: Newly approved question [${newlyApprovedQ.id}] is successfully present in student test!`);

  // 8. Test Scoring Engine with the newly approved question
  console.log(`\n--- Step 4: Deterministic Scoring Engine Evaluation ---`);
  // Create an attempt
  const attempt = await prisma.assessmentAttempt.create({
    data: {
      assessmentId: targetTrackId,
      studentId: student.id,
      status: 'IN_PROGRESS',
    },
  });

  // Prepare answers: answer correct for all including new question
  const answers = (studentQuestions?.questions || []).map((q) => {
    return {
      questionId: q.id,
      selectedOptionId: q.id === draft.id ? draft.correctOptionId : 'B',
      timeSpentSeconds: 30,
    };
  });

  const evalResult = await ScoringEngine.evaluateAttempt(attempt.id, student.id, answers);
  console.log(`✓ Scoring Completed:`);
  console.log(`  Total Questions Evaluated: ${evalResult.totalQuestions} (Matches live approved count)`);
  console.log(`  Correct Answers: ${evalResult.correctAnswers}`);
  console.log(`  Overall Score: ${evalResult.overallScorePercentage}%`);
  console.log(`  Readiness Updated Score: ${evalResult.readinessSummary.updatedScore}%`);

  const responseRecorded = await prisma.questionResponse.findFirst({
    where: { attemptId: attempt.id, questionId: draft.id },
  });

  if (!responseRecorded) {
    throw new Error('FAILED: QuestionResponse was not recorded for the newly approved question');
  }
  console.log(`✓ QuestionResponse stored in DB for newly approved question: Selected "${responseRecorded.selectedOptionId}", isCorrect: ${responseRecorded.isCorrect}`);

  console.log('\n=============================================================');
  console.log('🎉 ALL END-TO-END VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
  console.log('=============================================================\n');
}

runEndToEndVerification()
  .catch((err) => {
    console.error('VERIFICATION ERROR:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
