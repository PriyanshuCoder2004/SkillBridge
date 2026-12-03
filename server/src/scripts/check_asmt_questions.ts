import { prisma } from '../config/prisma.js';

async function main() {
  const asmt = await prisma.assessment.findUnique({
    where: { id: 'asmt-cs-core' },
    include: {
      questions: {
        select: { id: true, questionText: true }
      }
    }
  });

  console.log('asmt-cs-core questions count:', asmt?.questions.length);
  for (const q of asmt?.questions || []) {
    console.log(`- [${q.id}] ${q.questionText.slice(0, 50)}...`);
  }
}

main().finally(() => prisma.$disconnect());
