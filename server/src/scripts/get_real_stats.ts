import { prisma } from '../config/prisma.js';

async function getRealPlatformStats() {
  const [
    college,
    departments,
    students,
    companies,
    approvedCompanies,
    academicians,
    skills,
    careerRoles,
    assessments,
    approvedQuestions,
    opportunities,
    learningResources,
  ] = await Promise.all([
    prisma.college.findFirst({ select: { id: true, name: true, code: true } }),
    prisma.department.findMany({ select: { id: true, name: true } }),
    prisma.studentProfile.count(),
    prisma.companyProfile.count(),
    prisma.companyProfile.count({ where: { verificationStatus: 'APPROVED' } }),
    prisma.academicianProfile.count(),
    prisma.skill.count(),
    prisma.careerRole.count(),
    prisma.assessment.count({ where: { status: 'PUBLISHED' } }),
    prisma.questionBank.count({ where: { status: 'APPROVED' } }),
    prisma.opportunity.count(),
    prisma.learningResource.count({ where: { isActive: true } }),
  ]);

  console.log(JSON.stringify({
    college,
    departmentsCount: departments.length,
    departments: departments.map(d => d.name),
    students,
    companies,
    approvedCompanies,
    academicians,
    skills,
    careerRoles,
    assessments,
    approvedQuestions,
    opportunities,
    learningResources,
  }, null, 2));
}

getRealPlatformStats().finally(() => prisma.$disconnect());
