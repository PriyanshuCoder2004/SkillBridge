import bcrypt from 'bcryptjs';
import {
  ApplicationStatus,
  InterviewMode,
  InterviewOutcome,
  OpportunityStatus,
  OpportunityType,
  UserRole,
  UserStatus,
  VerificationStatus,
  WorkMode,
} from '@prisma/client';
import { prisma } from '../src/config/prisma.js';

/**
 * Non-destructive additive seed that restores rich institutional opportunities,
 * cohort students, verified skill scores, applications, interview schedules,
 * and document consent grants into PostgreSQL across all verified companies
 * (especially InnoTech Solutions and DataScale Systems).
 */
async function seedCompanyPortal() {
  console.log('[Seed:CompanyPortal] Starting non-destructive PostgreSQL restoration...');

  const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!college) {
    throw new Error('No College record found in PostgreSQL. Run prisma db seed first.');
  }

  const adminUser = await prisma.user.findFirst({
    where: { role: UserRole.COLLEGE_ADMIN },
    orderBy: { createdAt: 'asc' },
  });

  // 1. Departments map
  const deptsList = await prisma.department.findMany({ where: { collegeId: college.id } });
  const deptByCode: Record<string, string> = {};
  for (const d of deptsList) {
    deptByCode[d.code.toUpperCase()] = d.id;
  }
  const fallbackDeptId = deptsList[0]?.id;

  // 2. Skills map
  const skillsList = await prisma.skill.findMany();
  const skillByName: Record<string, string> = {};
  for (const s of skillsList) {
    skillByName[s.name.toLowerCase()] = s.id;
  }
  const resolveSkillId = (name: string): string | undefined => {
    const key = name.toLowerCase();
    if (skillByName[key]) return skillByName[key];
    for (const [k, id] of Object.entries(skillByName)) {
      if (k.includes(key) || key.includes(k)) return id;
    }
    return undefined;
  };

  // 3. Ensure all corporate partners exist & are APPROVED
  const recruiterPasswordHash = await bcrypt.hash('Recruiter@2026!', 12);
  const partnerDefs = [
    {
      email: 'priya.nair@innotech.io',
      companyName: 'InnoTech Solutions',
      industrySector: 'Cloud Infrastructure & SaaS',
      websiteUrl: 'https://innotech.io',
      recruiterName: 'Priya Nair',
      recruiterPhone: '+91-9876543210',
      headquarters: 'Bengaluru, India',
    },
    {
      email: 'sarah.jenkins@datascalesystems.io',
      companyName: 'DataScale Systems',
      industrySector: 'Enterprise Cloud & Data Telemetry',
      websiteUrl: 'https://datascalesystems.io',
      recruiterName: 'Sarah Jenkins',
      recruiterPhone: '+1-617-555-0194',
      headquarters: 'Boston, MA & Bangalore Hub',
    },
    {
      email: 'rajesh.menon@cloudsphere.tech',
      companyName: 'CloudSphere Technologies',
      industrySector: 'Cloud Platform Architecture',
      websiteUrl: 'https://cloudsphere.tech',
      recruiterName: 'Rajesh K. Menon',
      recruiterPhone: '+91-80-4123-4567',
      headquarters: 'Bangalore Tech Park',
    },
    {
      email: 'vikram.sethi@nexushealth.ai',
      companyName: 'Nexus Health AI',
      industrySector: 'HealthTech & Clinical AI',
      websiteUrl: 'https://nexushealth.ai',
      recruiterName: 'Dr. Vikram Sethi',
      recruiterPhone: '+1-415-555-0812',
      headquarters: 'San Francisco, CA & Bangalore R&D Hub',
    },
    {
      email: 'meera.kapoor@quantumleap.ai',
      companyName: 'QuantumLeap Robotics',
      industrySector: 'Robotics & Autonomous Systems',
      websiteUrl: 'https://quantumleap.ai',
      recruiterName: 'Meera Kapoor',
      recruiterPhone: '+91-9988776655',
      headquarters: 'Hyderabad, India',
    },
    {
      email: 'rajesh.iyer@cyberguard.tech',
      companyName: 'CyberGuard Systems',
      industrySector: 'Cybersecurity & Cloud DevSecOps',
      websiteUrl: 'https://cyberguard.tech',
      recruiterName: 'Rajesh Iyer',
      recruiterPhone: '+91-9871122334',
      headquarters: 'Pune, India',
    },
    {
      email: 'anita.rao@cortexlabs.ai',
      companyName: 'Cortex Labs AI',
      industrySector: 'Applied AI & Machine Learning',
      websiteUrl: 'https://cortexlabs.ai',
      recruiterName: 'Anita Rao',
      recruiterPhone: '+91-80-4998-2100',
      headquarters: 'Bengaluru AI Innovation Hub',
    },
    {
      email: 'sanjay.kapoor@quantix.in',
      companyName: 'Quantix FinTech Solutions',
      industrySector: 'Financial Systems & Algorithmic Trading',
      websiteUrl: 'https://quantix.in',
      recruiterName: 'Sanjay Kapoor',
      recruiterPhone: '+91-22-6120-8840',
      headquarters: 'Mumbai FinTech Hub',
    },
  ];

  const companyByName: Record<string, { id: string; userId: string }> = {};
  for (const cp of partnerDefs) {
    let user = await prisma.user.findUnique({
      where: { email: cp.email },
      include: { companyProfile: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          collegeId: college.id,
          email: cp.email,
          passwordHash: recruiterPasswordHash,
          role: UserRole.COMPANY,
          status: UserStatus.ACTIVE,
          isEmailVerified: true,
          companyProfile: {
            create: {
              companyName: cp.companyName,
              industrySector: cp.industrySector,
              websiteUrl: cp.websiteUrl,
              recruiterName: cp.recruiterName,
              recruiterPhone: cp.recruiterPhone,
              headquarters: cp.headquarters,
              verificationStatus: VerificationStatus.APPROVED,
              verifiedAt: new Date(),
            },
          },
        },
        include: { companyProfile: true },
      });
    } else if (!user.companyProfile) {
      const createdProf = await prisma.companyProfile.create({
        data: {
          userId: user.id,
          companyName: cp.companyName,
          industrySector: cp.industrySector,
          websiteUrl: cp.websiteUrl,
          recruiterName: cp.recruiterName,
          recruiterPhone: cp.recruiterPhone,
          headquarters: cp.headquarters,
          verificationStatus: VerificationStatus.APPROVED,
          verifiedAt: new Date(),
        },
      });
      user = { ...user, companyProfile: createdProf };
    }

    if (user.companyProfile) {
      companyByName[cp.companyName] = { id: user.companyProfile.id, userId: user.id };
    }
  }
  console.log(`[Seed:CompanyPortal] ${Object.keys(companyByName).length} verified companies ready.`);

  // 4. Ensure rich Student Cohort exists (preserving existing scores/records)
  const studentPasswordHash = await bcrypt.hash('Student@2026!', 12);
  const cohortDefs = [
    {
      email: 'shikhaa.nagar@apex.edu',
      fullName: 'Shikhaa Nagar',
      studentId: '2022CS045',
      dept: 'CSE',
      cgpa: 7.8,
      readinessScore: 78.0,
      skills: { 'React.js': 86, 'Node.js': 82, TypeScript: 84, PostgreSQL: 88, Docker: 76, 'AWS Cloud Architecture': 72 },
    },
    {
      email: 'priya.sharma@apex.edu',
      fullName: 'Priya Sharma',
      studentId: '2022CS108',
      dept: 'CSE',
      cgpa: 8.2,
      readinessScore: 86.0,
      skills: { 'React.js': 86, TypeScript: 82, PostgreSQL: 85, 'RESTful APIs': 84, Docker: 78 },
    },
    {
      email: 'rohan.verma@apex.edu',
      fullName: 'Rohan Verma',
      studentId: '2022IT061',
      dept: 'IT',
      cgpa: 7.4,
      readinessScore: 74.0,
      skills: { 'Node.js': 78, PostgreSQL: 75, Docker: 70, 'RESTful APIs': 76 },
    },
    {
      email: 'vikram.joshi@apex.edu',
      fullName: 'Vikram Joshi',
      studentId: '2022AI034',
      dept: 'AIDS',
      cgpa: 8.0,
      readinessScore: 85.0,
      skills: { Python: 85, PostgreSQL: 82, Docker: 75, 'RESTful APIs': 79 },
    },
    {
      email: 'kavita.rao@apex.edu',
      fullName: 'Kavita Rao',
      studentId: '2022EC089',
      dept: 'ECE',
      cgpa: 7.9,
      readinessScore: 77.0,
      skills: { Docker: 79, 'Git & Version Control': 82, 'AWS Cloud Architecture': 74, 'RESTful APIs': 76 },
    },
    {
      email: 'ananya.iyer@apex.edu',
      fullName: 'Ananya Iyer',
      studentId: '2022CS015',
      dept: 'CSE',
      cgpa: 9.1,
      readinessScore: 92.0,
      skills: { 'React.js': 91, TypeScript: 90, PostgreSQL: 93, 'Node.js': 89, 'Microservices Architecture': 88 },
    },
    {
      email: 'aarav.patel@apex.edu',
      fullName: 'Aarav Patel',
      studentId: '2022CS042',
      dept: 'CSE',
      cgpa: 8.2,
      readinessScore: 84.0,
      skills: { Python: 84, Docker: 86, Kubernetes: 80, 'AWS Cloud Architecture': 82 },
    },
    {
      email: 'sneha.kulkarni@apex.edu',
      fullName: 'Sneha Kulkarni',
      studentId: '2022CS095',
      dept: 'IT',
      cgpa: 8.3,
      readinessScore: 82.0,
      skills: { Kubernetes: 85, Docker: 87, 'AWS Cloud Architecture': 83, 'Microservices Architecture': 80 },
    },
    {
      email: 'neha.gupta@apex.edu',
      fullName: 'Neha Gupta',
      studentId: '2022CS088',
      dept: 'CSE',
      cgpa: 8.5,
      readinessScore: 89.0,
      skills: { 'React.js': 88, TypeScript: 89, 'Node.js': 85, PostgreSQL: 84, Python: 82 },
    },
    {
      email: 'rahul.deshmukh@apex.edu',
      fullName: 'Rahul Deshmukh',
      studentId: '2022CS061',
      dept: 'IT',
      cgpa: 7.4,
      readinessScore: 71.0,
      skills: { 'Node.js': 74, PostgreSQL: 72, 'RESTful APIs': 75, 'Git & Version Control': 80 },
    },
    {
      email: 'priya.verma@apex.edu',
      fullName: 'Priya Verma',
      studentId: '2022CS058',
      dept: 'AIDS',
      cgpa: 8.5,
      readinessScore: 88.0,
      skills: { Python: 90, PostgreSQL: 84, 'React.js': 82, 'RESTful APIs': 85 },
    },
    {
      email: 'rohan.mehta@apex.edu',
      fullName: 'Rohan Mehta',
      studentId: '2022CS070',
      dept: 'CSE',
      cgpa: 7.9,
      readinessScore: 76.0,
      skills: { 'AWS Cloud Architecture': 78, Docker: 80, Kubernetes: 72, 'Git & Version Control': 84 },
    },
    {
      email: 'karan.malhotra@apex.edu',
      fullName: 'Karan Malhotra',
      studentId: '2022CS114',
      dept: 'CSE',
      cgpa: 8.1,
      readinessScore: 84.0,
      skills: { 'React.js': 83, 'Node.js': 84, TypeScript: 81, Docker: 79, PostgreSQL: 80 },
    },
    {
      email: 'divya.sen@apex.edu',
      fullName: 'Divya Sen',
      studentId: '2022IT072',
      dept: 'IT',
      cgpa: 8.0,
      readinessScore: 81.0,
      skills: { 'Node.js': 82, PostgreSQL: 80, Redis: 78, Docker: 76 },
    },
    {
      email: 'pooja.hegde@apex.edu',
      fullName: 'Pooja Hegde',
      studentId: '2022AI049',
      dept: 'AIDS',
      cgpa: 8.4,
      readinessScore: 87.0,
      skills: { Python: 89, Docker: 82, 'RESTful APIs': 84, PostgreSQL: 81 },
    },
    {
      email: 'ishita.banerjee@apex.edu',
      fullName: 'Ishita Banerjee',
      studentId: '2022CS127',
      dept: 'CSE',
      cgpa: 8.6,
      readinessScore: 90.0,
      skills: { 'React.js': 92, TypeScript: 90, 'Node.js': 86, 'AWS Cloud Architecture': 83 },
    },
    {
      email: 'aditya.nair@apex.edu',
      fullName: 'Aditya Nair',
      studentId: '2022CS039',
      dept: 'CSE',
      cgpa: 8.3,
      readinessScore: 85.0,
      skills: { Kubernetes: 82, Docker: 85, 'AWS Cloud Architecture': 86, 'Microservices Architecture': 84 },
    },
  ];

  const studentByEmail: Record<string, { id: string; userId: string }> = {};
  for (const st of cohortDefs) {
    let user = await prisma.user.findUnique({
      where: { email: st.email },
      include: { studentProfile: { include: { skillScores: true } } },
    });

    const deptId = deptByCode[st.dept] || fallbackDeptId;

    if (!user) {
      user = await prisma.user.create({
        data: {
          collegeId: college.id,
          email: st.email,
          passwordHash: studentPasswordHash,
          role: UserRole.STUDENT,
          status: UserStatus.ACTIVE,
          isEmailVerified: true,
          studentProfile: {
            create: {
              departmentId: deptId,
              studentId: st.studentId,
              fullName: st.fullName,
              batchYear: 2026,
              cgpa: st.cgpa,
              readinessScore: st.readinessScore,
              isProfileComplete: true,
            },
          },
        },
        include: { studentProfile: { include: { skillScores: true } } },
      });
    }

    if (user.studentProfile) {
      studentByEmail[st.email] = { id: user.studentProfile.id, userId: user.id };
      // Only seed baseline skillScores if this student currently has none (preserve live attempts!)
      if ((user.studentProfile.skillScores?.length ?? 0) === 0) {
        for (const [skillName, score] of Object.entries(st.skills)) {
          const skillId = resolveSkillId(skillName);
          if (!skillId) continue;
          await prisma.studentSkillScore.upsert({
            where: {
              studentId_skillId: {
                studentId: user.studentProfile.id,
                skillId,
              },
            },
            update: {},
            create: {
              studentId: user.studentProfile.id,
              skillId,
              score,
              lastAssessedAt: new Date(),
            },
          });
        }
      }
    }
  }
  console.log(`[Seed:CompanyPortal] ${Object.keys(studentByEmail).length} cohort students ready.`);

  // 5. Upsert rich Opportunities across InnoTech, DataScale, and campus partners
  const opportunityDefs = [
    // InnoTech Solutions (preset Company user: priya.nair@innotech.io)
    {
      id: 'opp-in-04',
      companyName: 'InnoTech Solutions',
      title: 'Cloud Infrastructure & Observability Engineer',
      type: OpportunityType.FULL_TIME_JOB,
      workMode: WorkMode.HYBRID,
      location: 'Bengaluru Tech Corridor',
      stipendSalary: '₹12–14 LPA',
      deadline: new Date('2026-12-30'),
      openings: 4,
      minCgpa: 7.5,
      status: OpportunityStatus.APPROVED,
      description: 'Develop resilient infrastructure pipelines using Kubernetes, Docker, and cloud observability telemetry agents across multi-region clusters.',
      responsibilities: 'Manage Kubernetes pod autoscaling, deploy telemetry scrapers, and configure VPC network routing.',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS Cloud Architecture', 'Microservices Architecture'],
    },
    {
      id: 'opp-in-07',
      companyName: 'InnoTech Solutions',
      title: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      type: OpportunityType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Bengaluru · Campus Hybrid',
      stipendSalary: '₹45,000 / mo · PPO ₹11 LPA',
      deadline: new Date('2026-12-24'),
      openings: 5,
      minCgpa: 7.0,
      status: OpportunityStatus.APPROVED,
      description: 'Build production SaaS modules in React, TypeScript, Node.js, and PostgreSQL alongside InnoTech platform architects.',
      responsibilities: 'Ship end-to-end RESTful APIs, optimize relational queries, and build accessible React dashboards.',
      requiredSkills: ['React.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'RESTful APIs'],
    },
    {
      id: 'opp-in-08',
      companyName: 'InnoTech Solutions',
      title: 'Front-End UI Engineer (React / TypeScript)',
      type: OpportunityType.FULL_TIME_JOB,
      workMode: WorkMode.REMOTE,
      location: 'Remote · Bengaluru Hub',
      stipendSalary: '₹9.5 – 11.5 LPA',
      deadline: new Date('2026-12-28'),
      openings: 3,
      minCgpa: 7.2,
      status: OpportunityStatus.APPROVED,
      description: 'Craft high-throughput telemetry and workflow interfaces with React 18, TypeScript, and clean design systems.',
      responsibilities: 'Architect reusable React component libraries, maintain strict TypeScript contracts, and profile UI performance.',
      requiredSkills: ['React.js', 'TypeScript', 'RESTful APIs', 'Git & Version Control'],
    },
    {
      id: 'opp-in-09',
      companyName: 'InnoTech Solutions',
      title: 'Backend Platform & Telemetry Engineer',
      type: OpportunityType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Bengaluru Tech Corridor',
      stipendSalary: '₹40,000 / mo',
      deadline: new Date('2026-12-29'),
      openings: 3,
      minCgpa: 7.0,
      status: OpportunityStatus.APPROVED,
      description: 'Design resilient ingestion workers, Redis pub/sub streams, and containerised microservices for InnoTech Cloud.',
      responsibilities: 'Implement Node.js worker services, tune PostgreSQL indexing, and maintain CI/CD Docker builds.',
      requiredSkills: ['Node.js', 'PostgreSQL', 'Redis', 'Docker'],
    },
    // DataScale Systems (sarah.jenkins@datascalesystems.io)
    {
      id: 'opp-ds-01',
      companyName: 'DataScale Systems',
      title: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      type: OpportunityType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Bengaluru & Boston Hybrid',
      stipendSalary: '₹45,000 / mo · PPO ₹12 LPA',
      deadline: new Date('2026-12-26'),
      openings: 4,
      minCgpa: 7.0,
      status: OpportunityStatus.APPROVED,
      description: 'Work on distributed telemetry consoles, API gateways, and PostgreSQL analytical pipelines.',
      responsibilities: 'Develop TypeScript frontends, Node.js microservices, and automated schema validation suites.',
      requiredSkills: ['React.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'RESTful APIs'],
    },
    {
      id: 'opp-ds-02',
      companyName: 'DataScale Systems',
      title: 'Distributed Stream & Data Engineering Intern',
      type: OpportunityType.INTERNSHIP,
      workMode: WorkMode.REMOTE,
      location: 'Remote · Engineering Hub',
      stipendSalary: '₹42,000 / mo',
      deadline: new Date('2026-12-29'),
      openings: 3,
      minCgpa: 7.5,
      status: OpportunityStatus.APPROVED,
      description: 'Build high-throughput ingestion pipelines using Redis streams, PostgreSQL partitioning, and Docker.',
      responsibilities: 'Profile stream throughput, optimize query plans, and automate telemetry alerts.',
      requiredSkills: ['PostgreSQL', 'Redis', 'Docker', 'Python'],
    },
    // Cortex Labs AI & Quantix FinTech Solutions
    {
      id: 'opp-cl-07',
      companyName: 'Cortex Labs AI',
      title: 'Applied AI & Python Data Engineer Intern',
      type: OpportunityType.INTERNSHIP,
      workMode: WorkMode.REMOTE,
      location: 'Remote · AI Innovation Hub',
      stipendSalary: '₹42,000 / mo',
      deadline: new Date('2026-12-27'),
      openings: 3,
      minCgpa: 7.5,
      status: OpportunityStatus.APPROVED,
      description: 'Build vector search indexing pipelines, feature stores, and Python preprocessing workflows.',
      responsibilities: 'Optimize Python data pipelines, integrate PostgreSQL pgvector, and benchmark inference latency.',
      requiredSkills: ['Python', 'PostgreSQL', 'Docker', 'RESTful APIs'],
    },
    {
      id: 'opp-qx-08',
      companyName: 'Quantix FinTech Solutions',
      title: 'Enterprise SQL & Financial Systems Analyst',
      type: OpportunityType.FULL_TIME_JOB,
      workMode: WorkMode.ON_SITE,
      location: 'Mumbai FinTech Hub',
      stipendSalary: '₹13–15 LPA',
      deadline: new Date('2026-12-31'),
      openings: 4,
      minCgpa: 8.0,
      status: OpportunityStatus.APPROVED,
      description: 'Engineer ACID-compliant settlement ledgers, low-latency Node.js gateways, and automated risk analytics.',
      responsibilities: 'Model ledger schemas in PostgreSQL, enforce transactional integrity, and monitor microservice SLAs.',
      requiredSkills: ['PostgreSQL', 'Node.js', 'TypeScript', 'Microservices Architecture'],
    },
  ];

  for (const opp of opportunityDefs) {
    const comp = companyByName[opp.companyName];
    if (!comp) continue;

    await prisma.opportunity.upsert({
      where: { id: opp.id },
      update: {
        title: opp.title,
        type: opp.type,
        workMode: opp.workMode,
        location: opp.location,
        stipendSalary: opp.stipendSalary,
        deadline: opp.deadline,
        openings: opp.openings,
        minCgpa: opp.minCgpa,
        description: opp.description,
        responsibilities: opp.responsibilities,
        status: opp.status,
      },
      create: {
        id: opp.id,
        collegeId: college.id,
        companyId: comp.id,
        title: opp.title,
        type: opp.type,
        workMode: opp.workMode,
        location: opp.location,
        stipendSalary: opp.stipendSalary,
        deadline: opp.deadline,
        openings: opp.openings,
        minCgpa: opp.minCgpa,
        description: opp.description,
        responsibilities: opp.responsibilities,
        status: opp.status,
        approvedById: adminUser?.id,
      },
    });

    for (const skName of opp.requiredSkills) {
      const skillId = resolveSkillId(skName);
      if (!skillId) continue;
      await prisma.opportunityRequiredSkill.upsert({
        where: { opportunityId_skillId: { opportunityId: opp.id, skillId } },
        update: { minProficiency: 70.0 },
        create: {
          opportunityId: opp.id,
          skillId,
          minProficiency: 70.0,
          isRequired: true,
        },
      });
    }
  }
  console.log('[Seed:CompanyPortal] Opportunities & required skills synced.');

  // 6. Seed rich Applications + StatusHistory + InterviewSchedules across all companies
  interface SeedAppDef {
    opportunityId: string;
    studentEmail: string;
    status: ApplicationStatus;
    matchScore: number;
    recruiterNotes: string;
    interview?: {
      scheduledAt: Date;
      durationMinutes: number;
      mode: InterviewMode;
      meetingUrl: string;
      instructions: string;
    };
  }

  const appDefs: SeedAppDef[] = [
    // === InnoTech Solutions (priya.nair@innotech.io — 12 candidates) ===
    {
      opportunityId: 'opp-in-07',
      studentEmail: 'shikhaa.nagar@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 89.0,
      recruiterNotes: 'Strong React.js, PostgreSQL & Distributed Systems portfolio verified by faculty.',
    },
    {
      opportunityId: 'opp-in-07',
      studentEmail: 'priya.sharma@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 86.0,
      recruiterNotes: 'High full-stack proficiency and clean TypeScript code architecture.',
      interview: {
        scheduledAt: new Date('2026-12-12T10:30:00Z'),
        durationMinutes: 45,
        mode: InterviewMode.ONLINE_MEET,
        meetingUrl: 'https://meet.skillbridge.edu/innotech-fs-priya',
        instructions: 'Live API debugging & React state modeling discussion with Platform Lead.',
      },
    },
    {
      opportunityId: 'opp-in-08',
      studentEmail: 'ananya.iyer@apex.edu',
      status: ApplicationStatus.SELECTED,
      matchScore: 94.0,
      recruiterNotes: 'Top cohort performer across TypeScript and system architecture. Offer issued.',
    },
    {
      opportunityId: 'opp-in-04',
      studentEmail: 'aarav.patel@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 84.0,
      recruiterNotes: 'Hands-on Docker & Kubernetes troubleshooting experience verified.',
      interview: {
        scheduledAt: new Date('2026-12-13T09:30:00Z'),
        durationMinutes: 60,
        mode: InterviewMode.ON_CAMPUS,
        meetingUrl: 'Campus Placement Cell · CS Lab 4B',
        instructions: 'Bring laptop for live cluster observability & container diagnosis round.',
      },
    },
    {
      opportunityId: 'opp-in-04',
      studentEmail: 'sneha.kulkarni@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 85.0,
      recruiterNotes: 'Strong cloud telemetry background and AWS IAM understanding.',
    },
    {
      opportunityId: 'opp-in-08',
      studentEmail: 'neha.gupta@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 88.0,
      recruiterNotes: 'Shortlisted after UI diagnostic round for frontend panel.',
      interview: {
        scheduledAt: new Date('2026-12-14T11:00:00Z'),
        durationMinutes: 45,
        mode: InterviewMode.ONLINE_MEET,
        meetingUrl: 'https://meet.skillbridge.edu/innotech-ui-neha',
        instructions: 'Component architecture, accessibility, and TypeScript generics walkthrough.',
      },
    },
    {
      opportunityId: 'opp-in-07',
      studentEmail: 'karan.malhotra@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 81.0,
      recruiterNotes: 'Dossier under technical screening by full-stack panel.',
    },
    {
      opportunityId: 'opp-in-09',
      studentEmail: 'rohan.verma@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 76.0,
      recruiterNotes: 'Good backend fundamentals; reviewing Node.js project repository.',
    },
    {
      opportunityId: 'opp-in-09',
      studentEmail: 'priya.verma@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 87.0,
      recruiterNotes: 'Consistent 8.5 CGPA and strong relational query benchmarks.',
    },
    {
      opportunityId: 'opp-in-04',
      studentEmail: 'aditya.nair@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 83.0,
      recruiterNotes: 'Under infrastructure team evaluation for Kubernetes track.',
    },
    {
      opportunityId: 'opp-in-08',
      studentEmail: 'ishita.banerjee@apex.edu',
      status: ApplicationStatus.APPLIED,
      matchScore: 90.0,
      recruiterNotes: 'Newly received candidate packet awaiting initial TPO & recruiter check.',
    },
    {
      opportunityId: 'opp-in-09',
      studentEmail: 'rahul.deshmukh@apex.edu',
      status: ApplicationStatus.APPLIED,
      matchScore: 73.0,
      recruiterNotes: 'Baseline backend skills matched; queued for review.',
    },

    // === DataScale Systems (sarah.jenkins@datascalesystems.io) ===
    {
      opportunityId: 'opp-ds-01',
      studentEmail: 'rahul.deshmukh@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 78.0,
      recruiterNotes: 'Consistent relational schema fundamentals and Node.js labs.',
    },
    {
      opportunityId: 'opp-ds-01',
      studentEmail: 'karan.malhotra@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 84.0,
      recruiterNotes: 'Verified Docker & REST API capstone project.',
    },
    {
      opportunityId: 'opp-ds-01',
      studentEmail: 'ishita.banerjee@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 91.0,
      recruiterNotes: 'Top full-stack diagnostic score in DataScale campus drive.',
      interview: {
        scheduledAt: new Date('2026-12-15T10:00:00Z'),
        durationMinutes: 45,
        mode: InterviewMode.ONLINE_MEET,
        meetingUrl: 'https://meet.skillbridge.edu/datascale-ishita',
        instructions: 'System design and React telemetry dashboard walkthrough.',
      },
    },
    {
      opportunityId: 'opp-ds-02',
      studentEmail: 'neha.gupta@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 88.0,
      recruiterNotes: 'Strong PostgreSQL query tuning & Redis stream benchmarks.',
      interview: {
        scheduledAt: new Date('2026-12-16T14:00:00Z'),
        durationMinutes: 50,
        mode: InterviewMode.ONLINE_MEET,
        meetingUrl: 'https://meet.skillbridge.edu/datascale-neha',
        instructions: 'Live telemetry pipeline architecture and SQL indexing review.',
      },
    },
    {
      opportunityId: 'opp-ds-02',
      studentEmail: 'divya.sen@apex.edu',
      status: ApplicationStatus.APPLIED,
      matchScore: 79.0,
      recruiterNotes: 'Application received for stream engineering track.',
    },

    // === CloudSphere Technologies ===
    {
      opportunityId: 'opp-cs-02',
      studentEmail: 'priya.sharma@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 82.0,
      recruiterNotes: 'Matches SQL & API design prerequisites; in recruiter screening.',
    },
    {
      opportunityId: 'opp-cs-02',
      studentEmail: 'divya.sen@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 84.0,
      recruiterNotes: 'Shortlisted for backend concurrency round.',
    },

    // === Nexus Health AI ===
    {
      opportunityId: 'opp-nh-03',
      studentEmail: 'rohan.verma@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 74.0,
      recruiterNotes: 'Reviewing clinical UI responsiveness samples.',
    },
    {
      opportunityId: 'opp-nh-03',
      studentEmail: 'neha.gupta@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 89.0,
      recruiterNotes: 'Strong TypeScript UI ergonomics profile.',
    },

    // === QuantumLeap Robotics ===
    {
      opportunityId: 'opp-ql-05',
      studentEmail: 'pooja.hegde@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 87.0,
      recruiterNotes: 'Edge telemetry & Python kinematics background verified.',
      interview: {
        scheduledAt: new Date('2026-12-17T11:30:00Z'),
        durationMinutes: 45,
        mode: InterviewMode.ON_CAMPUS,
        meetingUrl: 'Robotics Innovation Lab · Block C',
        instructions: 'Bring hardware-in-the-loop telemetry logs for technical discussion.',
      },
    },

    // === CyberGuard Systems ===
    {
      opportunityId: 'opp-cg-06',
      studentEmail: 'rohan.mehta@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 83.0,
      recruiterNotes: 'Zero-trust IAM architecture project praised by DevSecOps panel.',
    },
    {
      opportunityId: 'opp-cg-06',
      studentEmail: 'kavita.rao@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 76.0,
      recruiterNotes: 'Reviewing Linux & container hardening coursework.',
    },

    // === Cortex Labs AI ===
    {
      opportunityId: 'opp-cl-07',
      studentEmail: 'vikram.joshi@apex.edu',
      status: ApplicationStatus.SHORTLISTED,
      matchScore: 86.0,
      recruiterNotes: 'Vector search benchmark and Python preprocessing whitepaper verified.',
    },
    {
      opportunityId: 'opp-cl-07',
      studentEmail: 'pooja.hegde@apex.edu',
      status: ApplicationStatus.UNDER_REVIEW,
      matchScore: 84.0,
      recruiterNotes: 'Evaluating federated data pipeline notebooks.',
    },

    // === Quantix FinTech Solutions ===
    {
      opportunityId: 'opp-qx-08',
      studentEmail: 'ananya.iyer@apex.edu',
      status: ApplicationStatus.INTERVIEW,
      matchScore: 93.0,
      recruiterNotes: '9.1 CGPA & top ACID ledger design assessment.',
      interview: {
        scheduledAt: new Date('2026-12-18T10:00:00Z'),
        durationMinutes: 60,
        mode: InterviewMode.ONLINE_MEET,
        meetingUrl: 'https://meet.skillbridge.edu/quantix-ananya',
        instructions: 'Distributed transaction isolation & SQL throughput systems round.',
      },
    },
    {
      opportunityId: 'opp-qx-08',
      studentEmail: 'aditya.nair@apex.edu',
      status: ApplicationStatus.APPLIED,
      matchScore: 81.0,
      recruiterNotes: 'Submitted for quantitative backend engineering track.',
    },
  ];

  // Fetch Shikhaa's existing documents so InnoTech application also gets DocumentConsentGrant
  const shikhaa = studentByEmail['shikhaa.nagar@apex.edu'];
  const shikhaaDocs = shikhaa
    ? await prisma.document.findMany({ where: { studentId: shikhaa.id } })
    : [];

  let appsCreated = 0;
  let interviewsCreated = 0;

  for (const def of appDefs) {
    const stu = studentByEmail[def.studentEmail];
    if (!stu) continue;

    const existing = await prisma.application.findUnique({
      where: {
        opportunityId_studentId: {
          opportunityId: def.opportunityId,
          studentId: stu.id,
        },
      },
      include: { interviews: true },
    });

    const appRecord = existing
      ? existing
      : await prisma.application.create({
          data: {
            opportunityId: def.opportunityId,
            studentId: stu.id,
            status: def.status,
            matchScore: def.matchScore,
            profileConsentGranted: true,
            disclosedProfileFields: [
              'fullName',
              'studentId',
              'department',
              'cgpa',
              'verifiedSkills',
              'academicProjects',
              'documents',
            ],
            consentTextVersion: 'v1.0-2026-11-DPDP',
            consentGrantedAt: new Date(),
            recruiterNotes: def.recruiterNotes,
          },
          include: { interviews: true },
        });

    if (!existing) {
      appsCreated++;
      const opp = await prisma.opportunity.findUnique({
        where: { id: def.opportunityId },
        include: { company: true },
      });
      const actorId = opp?.company.userId || adminUser?.id || stu.userId;

      await prisma.applicationStatusHistory.create({
        data: {
          applicationId: appRecord.id,
          actorId,
          fromStatus: null,
          toStatus: def.status,
          remarks: def.recruiterNotes,
        },
      });
    }

    // Grant Shikhaa's documents to her InnoTech application
    if (def.studentEmail === 'shikhaa.nagar@apex.edu' && shikhaaDocs.length > 0) {
      for (const doc of shikhaaDocs) {
        await prisma.documentConsentGrant.upsert({
          where: {
            applicationId_documentId: {
              applicationId: appRecord.id,
              documentId: doc.id,
            },
          },
          update: { status: 'ACTIVE' },
          create: {
            applicationId: appRecord.id,
            documentId: doc.id,
            status: 'ACTIVE',
            grantedAt: new Date(),
          },
        });
      }
    }

    // Add interview schedule if specified & missing
    if (def.interview && (appRecord.interviews?.length ?? 0) === 0) {
      const opp = await prisma.opportunity.findUnique({
        where: { id: def.opportunityId },
        include: { company: true },
      });
      await prisma.interviewSchedule.create({
        data: {
          applicationId: appRecord.id,
          scheduledById: opp?.company.userId || adminUser?.id || stu.userId,
          scheduledAt: def.interview.scheduledAt,
          durationMinutes: def.interview.durationMinutes,
          mode: def.interview.mode,
          meetingUrl: def.interview.meetingUrl,
          instructions: def.interview.instructions,
          outcome: InterviewOutcome.SCHEDULED,
        },
      });
      interviewsCreated++;
    }
  }

  console.log(`[Seed:CompanyPortal] Added ${appsCreated} new applications & ${interviewsCreated} interview schedules.`);
  console.log('[Seed:CompanyPortal] Completed cleanly!');
}

seedCompanyPortal()
  .catch((e) => {
    console.error('[Seed:CompanyPortal] Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
