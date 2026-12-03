import { prisma } from '../config/prisma.js';
import { ReadinessService } from '../modules/student/readiness.service.js';

async function inspectFullState() {
  const shikhaa = await prisma.studentProfile.findFirst({
    where: { user: { email: 'shikhaa.nagar@apex.edu' } },
    include: {
      skillScores: { include: { skill: true } },
      assessmentAttempts: {
        include: {
          assessment: { select: { id: true, title: true } },
          _count: { select: { responses: true, skillScores: true } },
        },
        orderBy: { startedAt: 'desc' },
      },
      portfolioItems: true,
      targetRole: { include: { requirements: { include: { skill: true } } } },
    },
  });

  if (!shikhaa) {
    console.log('Shikhaa not found');
    return;
  }

  console.log('=== SHIKHAA PROFILE ===');
  console.log('ID:', shikhaa.id, '| Target Role:', shikhaa.targetRole?.title, '| DB readinessScore:', shikhaa.readinessScore);

  console.log('\n=== SHIKHAA ATTEMPTS ===');
  for (const a of shikhaa.assessmentAttempts) {
    console.log(
      `  id=${a.id} | asmt=${a.assessmentId} (${a.assessment.title}) | status=${a.status} | score=${a.totalScore} | responses=${a._count.responses} | skillScores=${a._count.skillScores} | started=${a.startedAt.toISOString()} | completed=${a.completedAt?.toISOString() || 'null'}`
    );
  }

  console.log('\n=== SHIKHAA SKILL SCORES ===');
  for (const s of shikhaa.skillScores) {
    console.log(`  ${s.skill.name} (${s.skillId}): ${s.score}% (lastAssessed: ${s.lastAssessedAt.toISOString()})`);
  }

  console.log('\n=== READINESS CALCULATION ===');
  const r = await ReadinessService.calculateStudentReadiness(shikhaa.id);
  console.log(JSON.stringify({ overallScore: r.overallScore, milestoneBand: r.milestoneBand, breakdown: r.breakdown, gaps: r.skillGaps }, null, 2));

  console.log('\n=== ALL ASSESSMENTS & QUESTION IDs SAMPLE ===');
  const asmnts = await prisma.assessment.findMany({
    include: {
      questions: {
        where: { status: 'APPROVED' },
        select: { id: true, skillId: true, correctOptionId: true },
      },
    },
    orderBy: { id: 'asc' },
  });
  for (const a of asmnts) {
    console.log(`  [${a.id}] "${a.title}" | status=${a.status} | totalQuestionsCol=${a.totalQuestions} | approvedCount=${a.questions.length} | sampleIds=${a.questions.slice(0, 3).map(q => q.id).join(',')}`);
  }
}

inspectFullState().finally(() => prisma.$disconnect());
