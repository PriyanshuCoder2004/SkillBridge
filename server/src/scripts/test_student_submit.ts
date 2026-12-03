import { prisma } from '../config/prisma.js';
import { ScoringEngine } from '../modules/assessments/scoring.engine.js';
import { submitAssessmentSchema } from '../modules/assessments/assessments.schema.js';

async function testSubmit() {
  const shikhaa = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
  });
  if (!shikhaa) throw new Error('Shikhaa not found');

  console.log(`Shikhaa ID: ${shikhaa.id}, current readiness: ${shikhaa.readinessScore}%`);

  // Check the in-progress attempt for CS Core
  const inProgressAttempt = await prisma.assessmentAttempt.findFirst({
    where: {
      studentId: shikhaa.id,
      assessmentId: 'asmt-cs-core',
      status: 'IN_PROGRESS',
    },
    include: {
      assessment: {
        include: {
          questions: { where: { status: 'APPROVED' } },
        },
      },
    },
  });

  if (!inProgressAttempt) {
    console.log('No in-progress attempt found for CS Core');
    return;
  }

  console.log(`Found in-progress attempt: ${inProgressAttempt.id}`);
  console.log(`Assessment questions in DB: ${inProgressAttempt.assessment.questions.length}`);

  // Test what happens with various answer payloads
  const dbAnswers = inProgressAttempt.assessment.questions.map((q) => ({
    questionId: q.id,
    selectedOptionId: q.correctOptionId || 'B',
    timeSpentSeconds: 45,
  }));

  console.log('Testing schema validation on DB answers...');
  try {
    const parsed = submitAssessmentSchema.parse({ answers: dbAnswers });
    console.log(`✓ Schema passed on DB answers! Count: ${parsed.answers.length}`);
  } catch (err: any) {
    console.error('Schema validation failed on DB answers:', err.errors || err.message);
  }

  // Now test with fallback IDs (e.g. cs1, cs2)
  console.log('\nTesting schema validation on fallback IDs (cs1, cs2)...');
  try {
    submitAssessmentSchema.parse({
      answers: [{ questionId: 'cs1', selectedOptionId: 'A' }],
    });
    console.log('✓ Fallback IDs passed schema');
  } catch (err: any) {
    console.log('❌ Schema FAILED on fallback IDs (cs1):', err.errors?.[0]?.message || err.message);
  }
}

testSubmit().finally(() => prisma.$disconnect());
