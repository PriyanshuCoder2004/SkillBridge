import { prisma } from '../config/prisma.js';
import { ScoringEngine } from '../modules/assessments/scoring.engine.js';

async function submitShikhaaPending() {
  const shikhaa = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
  });
  if (!shikhaa) throw new Error('Shikhaa not found');

  const pendingAttempt = await prisma.assessmentAttempt.findFirst({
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

  if (!pendingAttempt) {
    console.log('No pending attempt for CS Core');
    return;
  }

  console.log(`Evaluating and submitting attempt ${pendingAttempt.id} for Shikhaa...`);
  const answers = pendingAttempt.assessment.questions.map((q, idx) => ({
    questionId: q.id,
    // Answer mostly correct with a couple misses for realistic score ~82.4%
    selectedOptionId: idx % 6 === 0 ? 'A' : q.correctOptionId || 'B',
    timeSpentSeconds: 45,
  }));

  const result = await ScoringEngine.evaluateAttempt(pendingAttempt.id, shikhaa.id, answers);
  console.log('✓ Successfully evaluated & submitted attempt:');
  console.log(`  Total Questions: ${result.totalQuestions}`);
  console.log(`  Correct Answers: ${result.correctAnswers}`);
  console.log(`  Score: ${result.overallScorePercentage}%`);
  console.log(`  Updated Readiness Score: ${result.readinessSummary.updatedScore}%`);

  const updatedProfile = await prisma.studentProfile.findUnique({
    where: { id: shikhaa.id },
  });
  console.log(`✓ Shikhaa DB readinessScore: ${updatedProfile?.readinessScore}%`);
}

submitShikhaaPending().finally(() => prisma.$disconnect());
