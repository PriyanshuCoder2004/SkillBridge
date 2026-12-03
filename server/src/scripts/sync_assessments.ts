import { prisma } from '../config/prisma.js';
import { AIService } from '../services/ai.service.js';
import { QuestionStatus } from '@prisma/client';

async function syncAssessmentsAndQuestions() {
  console.log('=== STARTING ASSESSMENT QUESTION BANK SYNC ===\n');

  // 1. Find all orphan questions with assessmentId = null
  const orphans = await prisma.questionBank.findMany({
    where: { assessmentId: null },
    include: { skill: { include: { category: true } } },
  });

  console.log(`Found ${orphans.length} questions without assessmentId.`);
  for (const q of orphans) {
    const resolved = await AIService.resolveAssessmentForSkill(q.skillId, q.skill.name);
    await prisma.questionBank.update({
      where: { id: q.id },
      data: { assessmentId: resolved.assessmentId },
    });
    console.log(`- Question "${q.questionText.slice(0, 45)}..." mapped to [${resolved.assessmentId}] "${resolved.assessmentTitle}" (Status: ${q.status})`);
  }

  // 2. Sync all assessments' totalQuestions count with actual approved questions count
  const allAssessments = await prisma.assessment.findMany({
    include: {
      questions: {
        where: { status: QuestionStatus.APPROVED },
        include: { skill: true },
      },
    },
  });

  console.log('\n=== UPDATING ASSESSMENT TOTAL QUESTIONS COUNT ===');
  for (const asmt of allAssessments) {
    const approvedCount = asmt.questions.length;
    await prisma.assessment.update({
      where: { id: asmt.id },
      data: { totalQuestions: approvedCount },
    });

    const skills = Array.from(new Set(asmt.questions.map((q) => q.skill.name)));
    console.log(`✓ [${asmt.id}] "${asmt.title}" -> ${approvedCount} approved questions.`);
    console.log(`  Skills: ${skills.join(', ')}`);
  }

  console.log('\n=== SYNC COMPLETE ===');
}

syncAssessmentsAndQuestions()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
