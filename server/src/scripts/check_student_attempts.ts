import { prisma } from '../config/prisma.js';

async function main() {
  const students = await prisma.studentProfile.findMany({
    include: {
      user: true,
      assessmentAttempts: {
        include: { assessment: true },
        orderBy: { completedAt: 'desc' },
      },
    },
  });

  for (const s of students) {
    console.log(`=== Student: ${s.fullName} (${s.user.email}) - Readiness: ${s.readinessScore}% ===`);
    console.log(`Attempts count: ${s.assessmentAttempts.length}`);
    for (const a of s.assessmentAttempts) {
      console.log(`- [${a.id}] ${a.assessment?.title || a.assessmentId} | status: ${a.status} | score: ${a.totalScore}% | completedAt: ${a.completedAt}`);
    }
  }
}

main().finally(() => prisma.$disconnect());
