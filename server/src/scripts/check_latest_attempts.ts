import { prisma } from '../config/prisma.js';

async function checkLatestAttempts() {
  const student = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
    select: { id: true, readinessScore: true },
  });
  if (!student) {
    console.log('Student not found');
    return;
  }
  console.log(`Student readinessScore in DB: ${student.readinessScore}%`);

  const attempts = await prisma.assessmentAttempt.findMany({
    where: { studentId: student.id, status: 'SUBMITTED' },
    include: { assessment: { select: { id: true, title: true } } },
    orderBy: { completedAt: 'desc' },
    take: 5,
  });

  console.log('\nLatest SUBMITTED attempts (most recent first):');
  for (const a of attempts) {
    console.log(`  [${a.id}]`);
    console.log(`    Assessment: ${a.assessment?.title || a.assessmentId}`);
    console.log(`    Score: ${a.totalScore}%`);
    console.log(`    CompletedAt: ${a.completedAt}`);
  }
}

checkLatestAttempts().finally(() => prisma.$disconnect());
