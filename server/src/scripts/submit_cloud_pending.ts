import { prisma } from '../config/prisma.js';
import { ScoringEngine } from '../modules/assessments/scoring.engine.js';

async function submitCloudPendingAttempts() {
  const student = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
    select: { id: true },
  });
  if (!student) throw new Error('Shikhaa not found');

  const pendingAttempts = await prisma.assessmentAttempt.findMany({
    where: {
      studentId: student.id,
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

  if (pendingAttempts.length === 0) {
    console.log('No pending IN_PROGRESS attempts found.');
    return;
  }

  for (const attempt of pendingAttempts) {
    const questions = attempt.assessment.questions;
    if (questions.length === 0) {
      console.log(`⚠ Skipping ${attempt.id} — no APPROVED questions found for ${attempt.assessment.title}`);
      continue;
    }

    console.log(`\nScoring attempt [${attempt.id}] "${attempt.assessment.title}" (${questions.length} questions)...`);

    // Build realistic answers — answer most correctly, miss ~2 for realistic score
    const answers = questions.map((q, idx) => ({
      questionId: q.id,
      selectedOptionId: idx % 5 === 0 ? 'A' : (q.correctOptionId || 'B'),
      timeSpentSeconds: 55,
    }));

    const result = await ScoringEngine.evaluateAttempt(attempt.id, student.id, answers);
    console.log(`  ✓ Score: ${result.overallScorePercentage}%`);
    console.log(`  ✓ Correct: ${result.correctAnswers}/${result.totalQuestions}`);
    console.log(`  ✓ Readiness → ${result.readinessSummary.updatedScore}% (${result.readinessSummary.milestoneBand})`);
  }

  const finalProfile = await prisma.studentProfile.findUnique({ where: { id: student.id } });
  console.log(`\n✓ Final readinessScore in DB: ${finalProfile?.readinessScore}%`);
}

submitCloudPendingAttempts().finally(() => prisma.$disconnect());
