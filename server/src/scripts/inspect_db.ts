import { prisma } from '../config/prisma.js';

async function main() {
  const asmts = await prisma.assessment.findMany({
    include: {
      careerRole: true,
      questions: {
        select: {
          id: true,
          skillId: true,
          status: true,
          isAiGenerated: true,
          skill: { select: { id: true, name: true, categoryId: true } }
        }
      }
    }
  });
  console.log('=== ASSESSMENTS ===');
  for (const a of asmts) {
    const approvedCount = a.questions.filter(q => q.status === 'APPROVED').length;
    const draftCount = a.questions.filter(q => q.status === 'DRAFT_PENDING_REVIEW').length;
    const skills = Array.from(new Set(a.questions.map(q => q.skill.name)));
    console.log(`[${a.id}] "${a.title}" - totalQuestions: ${a.totalQuestions}, total in DB: ${a.questions.length} (approved: ${approvedCount}, draft: ${draftCount})`);
    console.log(`  Skills: ${skills.join(', ')}`);
  }

  const allSkills = await prisma.skill.findMany({
    include: { category: true }
  });
  console.log(`\n=== ALL SKILLS (${allSkills.length}) ===`);
  for (const s of allSkills) {
    console.log(`- [${s.id}] "${s.name}" (Category: ${s.category.name})`);
  }

  const unassignedQuestions = await prisma.questionBank.findMany({
    where: { assessmentId: null },
    include: { skill: true }
  });
  console.log(`\n=== UNASSIGNED QUESTIONS (${unassignedQuestions.length}) ===`);
  for (const q of unassignedQuestions) {
    console.log(`- [${q.id}] [${q.status}] Skill: "${q.skill?.name}" (Text: ${q.questionText.slice(0, 50)}...)`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
