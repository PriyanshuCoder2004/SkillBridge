import { prisma } from '../config/prisma.js';

async function inspectDb() {
  const attempts = await prisma.assessmentAttempt.findMany({
    include: {
      assessment: { select: { id: true, title: true } },
      student: { select: { id: true, fullName: true, readinessScore: true, user: { select: { email: true } } } },
    },
    orderBy: { startedAt: 'desc' },
    take: 20,
  });

  console.log(`Total recent attempts: ${attempts.length}`);
  for (const a of attempts) {
    console.log(
      `[${a.id}] student=${a.student.fullName} (${a.student.user.email}) | asmt=${a.assessment.id} (${a.assessment.title}) | status=${a.status} | score=${a.totalScore} | started=${a.startedAt.toISOString()} | completed=${a.completedAt?.toISOString() || 'null'} | readiness=${a.student.readinessScore}`
    );
  }
}

inspectDb().finally(() => prisma.$disconnect());
