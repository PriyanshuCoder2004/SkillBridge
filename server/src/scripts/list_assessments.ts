import { prisma } from '../config/prisma.js';

async function listAssessments() {
  const assessments = await prisma.assessment.findMany({
    select: { id: true, title: true, totalQuestions: true, status: true },
    orderBy: { title: 'asc' },
  });
  console.log('\nAll assessments in DB:');
  for (const a of assessments) {
    console.log(`  [${a.id}] ${a.title} | ${a.totalQuestions}q | ${a.status}`);
  }

  // Also check IN_PROGRESS attempts for Shikhaa
  const student = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
    select: { id: true },
  });
  if (student) {
    const inProgress = await prisma.assessmentAttempt.findMany({
      where: { studentId: student.id, status: 'IN_PROGRESS' },
      include: { assessment: { select: { title: true } } },
    });
    console.log('\nIN_PROGRESS attempts:');
    for (const a of inProgress) {
      console.log(`  [${a.id}] ${a.assessment?.title} | startedAt: ${a.startedAt}`);
    }
  }
}

listAssessments().finally(() => prisma.$disconnect());
