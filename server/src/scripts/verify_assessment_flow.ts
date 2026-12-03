import { prisma } from '../config/prisma.js';
import { ScoringEngine } from '../modules/assessments/scoring.engine.js';
import { ReadinessService } from '../modules/student/readiness.service.js';
import { submitAssessmentSchema } from '../modules/assessments/assessments.schema.js';

async function verifyFlow() {
  console.log('=== VERIFYING END-TO-END ASSESSMENT SUBMISSION, DEDUPLICATION & READINESS ===\n');

  const student = await prisma.studentProfile.findFirst({
    where: { user: { email: 'aarav.patel@apex.edu' } },
  });
  if (!student) throw new Error('Test student aarav.patel@apex.edu not found');

  const initialReadiness = await ReadinessService.calculateStudentReadiness(student.id);
  console.log(`Initial Aarav readiness: ${initialReadiness.overallScore}% (sAssess=${initialReadiness.breakdown.assessmentParticipation}%)`);

  const cloudAsmt = await prisma.assessment.findUnique({
    where: { id: 'asmt-cloud-devops' },
    include: { questions: { where: { status: 'APPROVED' } } },
  });
  if (!cloudAsmt || cloudAsmt.questions.length === 0) {
    throw new Error('asmt-cloud-devops missing or has no approved questions');
  }

  // Create an attempt just like startAssessment
  const attempt = await prisma.assessmentAttempt.create({
    data: {
      assessmentId: cloudAsmt.id,
      studentId: student.id,
      status: 'IN_PROGRESS',
    },
  });

  const answers = cloudAsmt.questions.map((q) => ({
    questionId: q.id,
    selectedOptionId: q.correctOptionId,
    timeSpentSeconds: 30,
  }));

  // 1. Validate Zod schema accepts non-UUID question IDs (e.g. cl1-asmt-cloud-devops)
  submitAssessmentSchema.parse({ answers });
  console.log(`✓ Schema validation passed for ${answers.length} Cloud questions (sample id: ${answers[0].questionId})`);

  // 2. Evaluate first time
  const eval1 = await ScoringEngine.evaluateAttempt(attempt.id, student.id, answers);
  console.log(`✓ First submission evaluated: asmt="${eval1.assessmentTitle}" (${eval1.assessmentId}) | score=${eval1.overallScorePercentage}% | readiness=${eval1.readinessSummary.updatedScore}%`);

  if (eval1.assessmentId !== 'asmt-cloud-devops') {
    throw new Error(`Expected assessmentId asmt-cloud-devops, got ${eval1.assessmentId}`);
  }
  if (eval1.readinessSummary.updatedScore <= initialReadiness.overallScore) {
    throw new Error(`Expected readiness to increase from ${initialReadiness.overallScore}%, got ${eval1.readinessSummary.updatedScore}%`);
  }

  // 3. Evaluate exact same attemptId a SECOND time (double-submit race test)
  const countBefore = await prisma.assessmentAttempt.count({
    where: { studentId: student.id, assessmentId: cloudAsmt.id, status: 'SUBMITTED' },
  });
  const eval2 = await ScoringEngine.evaluateAttempt(attempt.id, student.id, answers);
  const countAfter = await prisma.assessmentAttempt.count({
    where: { studentId: student.id, assessmentId: cloudAsmt.id, status: 'SUBMITTED' },
  });

  if (countBefore !== countAfter || eval2.attemptId !== eval1.attemptId) {
    throw new Error(`Idempotency failed! Attempts before=${countBefore}, after=${countAfter}`);
  }
  console.log(`✓ Idempotency passed: duplicate submit returned same attemptId (${eval2.attemptId}) with 0 extra DB rows.`);

  // 4. Verify Shikhaa's readiness calculation with new ReadinessService
  const shikhaa = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
  });
  if (shikhaa) {
    const sr = await ReadinessService.calculateStudentReadiness(shikhaa.id);
    console.log(`✓ Shikhaa updated readiness in DB: ${sr.overallScore}% (${sr.milestoneBand}, sAssess=${sr.breakdown.assessmentParticipation}%)`);
  }

  // Cleanup test attempt for Aarav so his state remains clean
  await prisma.questionResponse.deleteMany({ where: { attemptId: attempt.id } });
  await prisma.attemptSkillScore.deleteMany({ where: { attemptId: attempt.id } });
  await prisma.assessmentAttempt.delete({ where: { id: attempt.id } });
  await ReadinessService.calculateStudentReadiness(student.id);
  console.log('\n✓ All end-to-end checks passed and test data cleaned up.');
}

verifyFlow().finally(() => prisma.$disconnect());
