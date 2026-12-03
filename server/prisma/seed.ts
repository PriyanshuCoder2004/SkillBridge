import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  PrismaClient,
  UserRole,
  UserStatus,
  VerificationStatus,
  ProficiencyLevel,
  CoverageLevel,
  OpportunityType,
  WorkMode,
  OpportunityStatus,
  ApplicationStatus,
  CollaborationType,
  CollaborationStatus,
  EoiStatus,
  PortfolioCategory,
  DocumentType,
  ConsentGrantStatus,
  NotificationType,
  AssessmentStatus,
  QuestionStatus,
  AttemptStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config();

const prisma = new PrismaClient();

async function connectWithRetry(retries = 5, delayMs = 2500) {
  for (let i = 1; i <= retries; i++) {
    try {
      await prisma.$connect();
      console.log(`[Seed] Connected to Neon PostgreSQL DB (attempt ${i}).`);
      return;
    } catch (err: any) {
      console.log(`[Seed] Connection attempt ${i}/${retries} failed: ${err.message}. Retrying in ${delayMs / 1000}s...`);
      if (i === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function main() {
  console.log('[Seed] Starting comprehensive institutional master seed...');
  await connectWithRetry();

  // =========================================================================
  // 1. Institutional Core (College & Departments)
  // =========================================================================
  const college = await prisma.college.upsert({
    where: { code: 'AIT' },
    update: {
      name: 'Sagar Institute Of Science & Technology',
      domain: 'apex.edu',
      address: 'Campus Tech Park, Sector 62, Greater Noida, UP',
    },
    create: {
      name: 'Sagar Institute Of Science & Technology',
      code: 'AIT',
      domain: 'apex.edu',
      logoUrl: '/assets/college-logo.png',
      address: 'Campus Tech Park, Sector 62, Greater Noida, UP',
    },
  });
  console.log(`[Seed] College verified: ${college.name} (${college.code})`);

  const departmentsData = [
    { name: 'Computer Science & Engineering', code: 'CSE', hodName: 'Dr. V. K. Sharma' },
    { name: 'Information Technology', code: 'IT', hodName: 'Dr. Ananya Roy' },
    { name: 'Artificial Intelligence & Data Science', code: 'AIDS', hodName: 'Dr. Neha Saxena' },
    { name: 'Electronics & Communication', code: 'ECE', hodName: 'Dr. R. K. Mittal' },
  ];

  const departments: Record<string, string> = {};
  for (const dept of departmentsData) {
    const createdDept = await prisma.department.upsert({
      where: {
        collegeId_code: {
          collegeId: college.id,
          code: dept.code,
        },
      },
      update: { name: dept.name, hodName: dept.hodName },
      create: {
        collegeId: college.id,
        name: dept.name,
        code: dept.code,
        hodName: dept.hodName,
      },
    });
    departments[dept.code] = createdDept.id;
  }
  console.log('[Seed] Departments verified: CSE, IT, AIDS, ECE.');

  // =========================================================================
  // 2. Academic Courses
  // =========================================================================
  const coursesData = [
    { code: 'CS601', name: 'Distributed Systems & Cloud Architecture', semester: 6, credits: 4, dept: 'CSE' },
    { code: 'CS602', name: 'Microservices & Full-Stack Systems Design', semester: 6, credits: 4, dept: 'CSE' },
    { code: 'CS603', name: 'Database Engineering & High-Throughput SQL', semester: 5, credits: 4, dept: 'CSE' },
    { code: 'CS604', name: 'Machine Learning Foundations & Applied Diagnostics', semester: 6, credits: 4, dept: 'AIDS' },
    { code: 'CS501', name: 'Computer Networks & Zero-Trust Security', semester: 5, credits: 3, dept: 'CSE' },
    { code: 'IT601', name: 'Cloud Infrastructure & DevOps Pipelines', semester: 6, credits: 4, dept: 'IT' },
  ];

  const courses: Record<string, string> = {};
  for (const c of coursesData) {
    const crs = await prisma.course.upsert({
      where: {
        departmentId_code: {
          departmentId: departments[c.dept] || departments['CSE'],
          code: c.code,
        },
      },
      update: { name: c.name, semester: c.semester, credits: c.credits },
      create: {
        departmentId: departments[c.dept] || departments['CSE'],
        code: c.code,
        name: c.name,
        semester: c.semester,
        credits: c.credits,
        syllabusSummary: `${c.name} course mapped to industry benchmarks.`,
      },
    });
    courses[c.code] = crs.id;
  }
  console.log('[Seed] Academic courses registered.');

  // =========================================================================
  // 3. College Admin Provisioning
  // =========================================================================
  const adminPasswordHash = await bcrypt.hash('Admin@SkillBridge2026!', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@niet.edu' },
    update: {
      passwordHash: adminPasswordHash,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
    create: {
      collegeId: college.id,
      email: 'admin@niet.edu',
      passwordHash: adminPasswordHash,
      role: UserRole.COLLEGE_ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      collegeAdminProfile: {
        create: {
          fullName: 'Dean Dr. M. Roy',
          designation: 'Dean of Training & Placement / Institutional Admin',
          officePhone: '+91-120-2324500',
        },
      },
    },
  });

  // Secondary alias for apex.edu domain
  await prisma.user.upsert({
    where: { email: 'admin.placement@apex.edu' },
    update: { passwordHash: adminPasswordHash, status: UserStatus.ACTIVE, isEmailVerified: true },
    create: {
      collegeId: college.id,
      email: 'admin.placement@apex.edu',
      passwordHash: adminPasswordHash,
      role: UserRole.COLLEGE_ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      collegeAdminProfile: {
        create: {
          fullName: 'Dean Dr. M. Roy',
          designation: 'Dean of Training & Placement / Institutional Admin',
          officePhone: '+91-120-2324500',
        },
      },
    },
  });
  console.log('[Seed] College Administrators ready.');

  // =========================================================================
  // 4. Faculty / Academician Cohort
  // =========================================================================
  const priyanshuPasswordHash = await bcrypt.hash('Priyanshu@2004', 12);
  const facultyStandardPasswordHash = await bcrypt.hash('Faculty@2026!', 12);

  // 4a. Prof. Priyanshu
  const priyanshuUser = await prisma.user.upsert({
    where: { email: 'priyanshu@gmail.com' },
    update: {
      passwordHash: priyanshuPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
    create: {
      collegeId: college.id,
      email: 'priyanshu@gmail.com',
      passwordHash: priyanshuPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      academicianProfile: {
        create: {
          departmentId: departments['CSE'],
          employeeId: 'CS89',
          fullName: 'Priyanshu',
          designation: 'Assistant Professor',
          qualification: 'M.Tech in Computer Science & Engineering',
          researchInterests: ['Distributed Systems', 'Cloud Native Architecture', 'Student Mentorship'],
          collaborationInterests: ['FDP', 'JOINT_RESEARCH', 'CONSULTANCY'],
        },
      },
    },
    include: { academicianProfile: true },
  });

  // 4b. Dr. Ramesh Chandra
  const chandraUser = await prisma.user.upsert({
    where: { email: 'r.chandra@niet.edu' },
    update: {
      passwordHash: facultyStandardPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
    create: {
      collegeId: college.id,
      email: 'r.chandra@niet.edu',
      passwordHash: facultyStandardPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      academicianProfile: {
        create: {
          departmentId: departments['CSE'],
          employeeId: 'FAC-CSE-012',
          fullName: 'Dr. Ramesh Chandra',
          designation: 'Associate Professor',
          qualification: 'Ph.D. in Computer Science',
          researchInterests: ['Distributed Systems', 'Cloud Computing', 'Stream Telemetry'],
          collaborationInterests: ['FDP', 'CONSULTANCY', 'JOINT_RESEARCH'],
        },
      },
    },
    include: { academicianProfile: true },
  });

  // 4c. Dr. Aris Thorne
  const thorneUser = await prisma.user.upsert({
    where: { email: 'aris.thorne@apex.edu' },
    update: {
      passwordHash: facultyStandardPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
    create: {
      collegeId: college.id,
      email: 'aris.thorne@apex.edu',
      passwordHash: facultyStandardPasswordHash,
      role: UserRole.ACADEMICIAN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      academicianProfile: {
        create: {
          departmentId: departments['CSE'],
          employeeId: 'FAC-2024-ENG-089',
          fullName: 'Dr. Aris Thorne',
          designation: 'Associate Professor',
          qualification: 'Ph.D. in Distributed Systems',
          researchInterests: ['Asynchronous Runtimes', 'Concurrent Systems', 'Full-Stack Telemetry'],
          collaborationInterests: ['FDP', 'CONSULTANCY', 'JOINT_RESEARCH'],
        },
      },
    },
    include: { academicianProfile: true },
  });
  console.log('[Seed] Faculty cohort provisioned.');

  // =========================================================================
  // 5. Industry Partners / Corporate Recruiters
  // =========================================================================
  const recruiterPasswordHash = await bcrypt.hash('Recruiter@2026!', 12);

  const corporatePartners = [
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
      email: 'priya.nair@innotech.io',
      companyName: 'InnoTech Solutions',
      industrySector: 'Cloud Infrastructure & SaaS',
      websiteUrl: 'https://innotech.io',
      recruiterName: 'Priya Nair',
      recruiterPhone: '+91-9876543210',
      headquarters: 'Bengaluru, India',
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
  ];

  const companies: Record<string, string> = {};

  for (const cp of corporatePartners) {
    const compUser = await prisma.user.upsert({
      where: { email: cp.email },
      update: {
        passwordHash: recruiterPasswordHash,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
      },
      create: {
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

    if (compUser.companyProfile) {
      companies[cp.companyName] = compUser.companyProfile.id;
    }
  }
  console.log('[Seed] Corporate recruiters & verified companies provisioned.');

  // =========================================================================
  // 6. Skills Taxonomy & Categories
  // =========================================================================
  const categoriesData = [
    { name: 'Cloud & DevOps' },
    { name: 'Full-Stack Web Development' },
    { name: 'Data Engineering & Databases' },
    { name: 'AI & Machine Learning' },
    { name: 'Systems & Networking' },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const c = await prisma.skillCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: { name: cat.name },
    });
    categories[cat.name] = c.id;
  }

  const skillsData = [
    { name: 'React.js', category: 'Full-Stack Web Development', description: 'Component lifecycles, hooks, and virtual DOM state management.' },
    { name: 'Node.js', category: 'Full-Stack Web Development', description: 'Asynchronous event-driven backend service architecture.' },
    { name: 'TypeScript', category: 'Full-Stack Web Development', description: 'Static typing, generic constraints, and strict schema validation.' },
    { name: 'PostgreSQL', category: 'Data Engineering & Databases', description: 'Relational schema modeling, index optimization, and ACID transactions.' },
    { name: 'Docker', category: 'Cloud & DevOps', description: 'Containerization, multi-stage builds, and lightweight isolation.' },
    { name: 'Kubernetes', category: 'Cloud & DevOps', description: 'Cluster orchestration, horizontal pod auto-scaling, and ingress policies.' },
    { name: 'AWS Cloud Architecture', category: 'Cloud & DevOps', description: 'Serverless compute, VPC isolation, IAM roles, and S3 storage.' },
    { name: 'Redis', category: 'Data Engineering & Databases', description: 'In-memory caching, pub/sub queues, and distributed session storage.' },
    { name: 'RESTful APIs', category: 'Full-Stack Web Development', description: 'Idempotency, contract design, rate-limiting, and telemetry instrumentation.' },
    { name: 'Python', category: 'AI & Machine Learning', description: 'Data structures, NumPy vectorization, and model training pipelines.' },
    { name: 'Git & Version Control', category: 'Systems & Networking', description: 'Branching models, atomic commits, and merge conflict resolution.' },
    { name: 'Microservices Architecture', category: 'Systems & Networking', description: 'Decoupled services, event bus pipelines, and circuit breaker patterns.' },
  ];

  const skills: Record<string, string> = {};
  for (const s of skillsData) {
    const sk = await prisma.skill.upsert({
      where: { name: s.name },
      update: { description: s.description },
      create: {
        name: s.name,
        categoryId: categories[s.category],
        description: s.description,
      },
    });
    skills[s.name] = sk.id;
  }
  console.log('[Seed] Skills taxonomy registered.');

  // =========================================================================
  // 7. Student Cohort
  // =========================================================================
  const studentPasswordHash = await bcrypt.hash('Student@2026!', 12);

  const studentCohort = [
    {
      email: 'shikhaa.nagar@apex.edu',
      fullName: 'Shikhaa Nagar',
      studentId: '2022CS045',
      cgpa: 7.8,
      readinessScore: 78.0,
      dept: 'CSE',
      bio: 'Third-year CSE undergraduate specializing in cloud architecture, distributed systems, and full-stack development.',
    },
    {
      email: 'aarav.patel@apex.edu',
      fullName: 'Aarav Patel',
      studentId: '2022CS042',
      cgpa: 8.2,
      readinessScore: 84.0,
      dept: 'CSE',
      bio: 'Robotics and systems engineering enthusiast with hands-on ROS2 and Docker experience.',
    },
    {
      email: 'priya.verma@apex.edu',
      fullName: 'Priya Verma',
      studentId: '2022CS058',
      cgpa: 8.5,
      readinessScore: 88.0,
      dept: 'AIDS',
      bio: 'Clinical data specialist interested in federated learning and diagnostic image analysis.',
    },
    {
      email: 'rahul.deshmukh@apex.edu',
      fullName: 'Rahul Deshmukh',
      studentId: '2022CS061',
      cgpa: 7.4,
      readinessScore: 71.0,
      dept: 'IT',
      bio: 'Backend enthusiast focused on high-throughput microservices and relational data structures.',
    },
    {
      email: 'rohan.mehta@apex.edu',
      fullName: 'Rohan Mehta',
      studentId: '2022CS070',
      cgpa: 7.9,
      readinessScore: 76.0,
      dept: 'CSE',
      bio: 'Security researcher with focus on Zero-Trust network models and DevSecOps pipelines.',
    },
    {
      email: 'ananya.iyer@apex.edu',
      fullName: 'Ananya Iyer',
      studentId: '2022CS015',
      cgpa: 9.1,
      readinessScore: 92.0,
      dept: 'CSE',
      bio: 'Algorithmic optimization and financial tech systems architect.',
    },
    {
      email: 'vikram.malhotra@apex.edu',
      fullName: 'Vikram Malhotra',
      studentId: '2022CS082',
      cgpa: 7.1,
      readinessScore: 65.0,
      dept: 'ECE',
      bio: 'Embedded systems engineer developing hardware-in-the-loop telemetry controllers.',
    },
    {
      email: 'sneha.kulkarni@apex.edu',
      fullName: 'Sneha Kulkarni',
      studentId: '2022CS095',
      cgpa: 8.3,
      readinessScore: 82.0,
      dept: 'IT',
      bio: 'Cloud native site reliability engineer passionate about telemetry and observability.',
    },
  ];

  const students: Record<string, string> = {};

  for (const st of studentCohort) {
    const u = await prisma.user.upsert({
      where: { email: st.email },
      update: {
        passwordHash: studentPasswordHash,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        studentProfile: {
          update: {
            fullName: st.fullName,
            studentId: st.studentId,
            cgpa: st.cgpa,
            readinessScore: st.readinessScore,
            bio: st.bio,
            isProfileComplete: true,
          },
        },
      },
      create: {
        collegeId: college.id,
        email: st.email,
        passwordHash: studentPasswordHash,
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        studentProfile: {
          create: {
            departmentId: departments[st.dept] || departments['CSE'],
            studentId: st.studentId,
            fullName: st.fullName,
            batchYear: 2026,
            cgpa: st.cgpa,
            readinessScore: st.readinessScore,
            bio: st.bio,
            isProfileComplete: true,
          },
        },
      },
      include: { studentProfile: true },
    });

    if (u.studentProfile) {
      students[st.fullName] = u.studentProfile.id;
    }
  }
  console.log('[Seed] Student cohort initialized with validated readiness scores.');

  // =========================================================================
  // 8. Advisee Allocations
  // =========================================================================
  const primaryAcademicianProfileId = priyanshuUser.academicianProfile?.id || chandraUser.academicianProfile?.id;
  if (primaryAcademicianProfileId) {
    for (const [studentName, studentProfileId] of Object.entries(students)) {
      await prisma.adviseeAssignment.upsert({
        where: {
          academicianId_studentId: {
            academicianId: primaryAcademicianProfileId,
            studentId: studentProfileId,
          },
        },
        update: {},
        create: {
          academicianId: primaryAcademicianProfileId,
          studentId: studentProfileId,
          assignedById: adminUser.id,
          academicYear: 2026,
        },
      });
    }
    console.log('[Seed] Advisee assignments allocated to academic advisor.');
  }

  // =========================================================================
  // 9. Student Skill Scores for Shikhaa Nagar
  // =========================================================================
  const shikhaProfileId = students['Shikhaa Nagar'];
  if (shikhaProfileId) {
    const shikhaSkills = [
      { skill: 'React.js', score: 78.0 },
      { skill: 'Node.js', score: 76.0 },
      { skill: 'PostgreSQL', score: 88.0 },
      { skill: 'RESTful APIs', score: 82.0 },
      { skill: 'Docker', score: 74.0 },
      { skill: 'Git & Version Control', score: 90.0 },
      { skill: 'AWS Cloud Architecture', score: 72.0 },
    ];

    for (const sk of shikhaSkills) {
      if (skills[sk.skill]) {
        await prisma.studentSkillScore.upsert({
          where: {
            studentId_skillId: {
              studentId: shikhaProfileId,
              skillId: skills[sk.skill],
            },
          },
          update: { score: sk.score },
          create: {
            studentId: shikhaProfileId,
            skillId: skills[sk.skill],
            score: sk.score,
          },
        });
      }
    }
  }

  // =========================================================================
  // 10. Opportunities (Jobs & Campus Internships)
  // =========================================================================
  const oppsData = [
    {
      id: 'opp-ds-01',
      company: 'DataScale Systems',
      title: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      type: OpportunityType.INTERNSHIP,
      mode: WorkMode.HYBRID,
      location: 'Bangalore · Campus Recruitment Drive',
      stipendSalary: '₹35,000/mo',
      deadline: new Date('2026-12-15'),
      openings: 5,
      minCgpa: 7.0,
      description: 'Focuses on responsive dashboard surfaces, internal telemetry APIs, and reactive data tables for institutional data processing. Direct mentorship from university tech partners.',
      responsibilities: 'Build React UI components, write Node.js REST APIs, optimize PostgreSQL queries, and assist in containerized deployments.',
      requiredSkills: ['React.js', 'Node.js', 'PostgreSQL', 'RESTful APIs', 'Git & Version Control'],
    },
    {
      id: 'opp-cs-02',
      company: 'CloudSphere Technologies',
      title: 'Backend Platform Developer Trainee',
      type: OpportunityType.FULL_TIME_JOB,
      mode: WorkMode.HYBRID,
      location: 'Bangalore Tech Park',
      stipendSalary: '₹40,000/mo · CTC ₹8.5 LPA',
      deadline: new Date('2026-12-20'),
      openings: 3,
      minCgpa: 7.0,
      description: 'Focuses on high-throughput microservices, telemetry ingestion queues, and relational data architecture. Includes comprehensive 3-month institutional mentorship.',
      responsibilities: 'Design and deploy asynchronous event workers, configure Redis caches, and maintain Docker container registries.',
      requiredSkills: ['Node.js', 'PostgreSQL', 'Docker', 'Redis', 'Microservices Architecture'],
    },
    {
      id: 'opp-nh-03',
      company: 'Nexus Health AI',
      title: 'Front-End UI Engineer (React / TypeScript)',
      type: OpportunityType.INTERNSHIP,
      mode: WorkMode.REMOTE,
      location: 'San Francisco & Bangalore Hub',
      stipendSalary: '₹42,000/mo',
      deadline: new Date('2026-12-18'),
      openings: 2,
      minCgpa: 7.5,
      description: 'Build clinical observation dashboards, real-time vital telemetry widgets, and accessible patient record inspection views.',
      responsibilities: 'Implement TypeScript interfaces, maintain component tests, and optimize rendering latency for clinical web views.',
      requiredSkills: ['React.js', 'TypeScript', 'RESTful APIs', 'Git & Version Control'],
    },
    {
      id: 'opp-in-04',
      company: 'InnoTech Solutions',
      title: 'Cloud Infrastructure & Observability Engineer',
      type: OpportunityType.FULL_TIME_JOB,
      mode: WorkMode.HYBRID,
      location: 'Bengaluru Tech Corridor',
      stipendSalary: '₹12-14 LPA',
      deadline: new Date('2026-12-30'),
      openings: 4,
      minCgpa: 7.5,
      description: 'Develop resilient infrastructure pipelines using Kubernetes, Terraform, and cloud monitoring agents.',
      responsibilities: 'Manage Kubernetes pod autoscaling, deploy Prometheus telemetry scrapers, and configure VPC network routing.',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS Cloud Architecture', 'Microservices Architecture'],
    },
    {
      id: 'opp-ql-05',
      company: 'QuantumLeap Robotics',
      title: 'Autonomous Systems & Robotics Software Engineer',
      type: OpportunityType.FULL_TIME_JOB,
      mode: WorkMode.ON_SITE,
      location: 'Hyderabad R&D Campus',
      stipendSalary: '₹14-16 LPA',
      deadline: new Date('2026-12-25'),
      openings: 2,
      minCgpa: 7.5,
      description: 'Design real-time hardware telemetry bridges and edge compute pipelines for autonomous robotic platforms.',
      responsibilities: 'Write low-latency C++ / Python wrappers, containerize telemetry pipelines, and conduct hardware-in-the-loop tests.',
      requiredSkills: ['Python', 'Docker', 'Systems & Networking', 'Git & Version Control'],
    },
    {
      id: 'opp-cg-06',
      company: 'CyberGuard Systems',
      title: 'Cloud Security & DevSecOps Engineer',
      type: OpportunityType.FULL_TIME_JOB,
      mode: WorkMode.REMOTE,
      location: 'Pune & Remote',
      stipendSalary: '₹10-12 LPA',
      deadline: new Date('2026-12-22'),
      openings: 3,
      minCgpa: 7.0,
      description: 'Implement Zero-Trust access policies, automated CI/CD container vulnerability scanning, and IAM governance.',
      responsibilities: 'Automate static code security scans, manage TLS certificates, and audit AWS IAM policy definitions.',
      requiredSkills: ['AWS Cloud Architecture', 'Docker', 'RESTful APIs', 'Git & Version Control'],
    },
  ];

  const opportunities: Record<string, string> = {};

  for (const opp of oppsData) {
    const compId = companies[opp.company];
    if (!compId) continue;

    const o = await prisma.opportunity.upsert({
      where: { id: opp.id },
      update: {
        title: opp.title,
        type: opp.type,
        workMode: opp.mode,
        location: opp.location,
        stipendSalary: opp.stipendSalary,
        deadline: opp.deadline,
        openings: opp.openings,
        minCgpa: opp.minCgpa,
        description: opp.description,
        responsibilities: opp.responsibilities,
        status: OpportunityStatus.APPROVED,
      },
      create: {
        id: opp.id,
        collegeId: college.id,
        companyId: compId,
        title: opp.title,
        type: opp.type,
        workMode: opp.mode,
        location: opp.location,
        stipendSalary: opp.stipendSalary,
        deadline: opp.deadline,
        openings: opp.openings,
        minCgpa: opp.minCgpa,
        description: opp.description,
        responsibilities: opp.responsibilities,
        status: OpportunityStatus.APPROVED,
      },
    });

    opportunities[opp.title] = o.id;

    for (const skName of opp.requiredSkills) {
      if (skills[skName]) {
        await prisma.opportunityRequiredSkill.upsert({
          where: {
            opportunityId_skillId: {
              opportunityId: o.id,
              skillId: skills[skName],
            },
          },
          update: { minProficiency: 70.0 },
          create: {
            opportunityId: o.id,
            skillId: skills[skName],
            minProficiency: 70.0,
            isRequired: true,
          },
        });
      }
    }
  }
  console.log('[Seed] Placement opportunities & skill requirements registered.');

  // =========================================================================
  // 11. Student Applications & Review Pipelines
  // =========================================================================
  if (shikhaProfileId) {
    const dsOppId = 'opp-ds-01';

    const shikhaApp = await prisma.application.upsert({
      where: {
        opportunityId_studentId: {
          opportunityId: dsOppId,
          studentId: shikhaProfileId,
        },
      },
      update: {
        status: ApplicationStatus.UNDER_REVIEW,
        matchScore: 82.0,
        profileConsentGranted: true,
      },
      create: {
        opportunityId: dsOppId,
        studentId: shikhaProfileId,
        status: ApplicationStatus.UNDER_REVIEW,
        matchScore: 82.0,
        profileConsentGranted: true,
        disclosedProfileFields: ['fullName', 'studentId', 'department', 'cgpa', 'verifiedSkills', 'academicProjects', 'documents'],
        consentTextVersion: 'v1.0-2026-11-DPDP',
        consentGrantedAt: new Date(),
        recruiterNotes: 'Candidate demonstrates strong React.js and SQL foundation. Prerequisites verified by academic advisor.',
      },
    });

    // Record Status History
    const existingHist = await prisma.applicationStatusHistory.findFirst({
      where: {
        applicationId: shikhaApp.id,
        toStatus: ApplicationStatus.UNDER_REVIEW,
      },
    });

    if (!existingHist) {
      await prisma.applicationStatusHistory.create({
        data: {
          applicationId: shikhaApp.id,
          actorId: adminUser.id,
          fromStatus: ApplicationStatus.APPLIED,
          toStatus: ApplicationStatus.UNDER_REVIEW,
          remarks: 'Institutional screening verified: CGPA 7.8, Prerequisite Distributed Systems completed.',
        },
      });
    }

    // Add Aarav Patel application
    const aaravProfileId = students['Aarav Patel'];
    if (aaravProfileId) {
      await prisma.application.upsert({
        where: {
          opportunityId_studentId: {
            opportunityId: 'opp-ql-05',
            studentId: aaravProfileId,
          },
        },
        update: { status: ApplicationStatus.SHORTLISTED, matchScore: 88.0 },
        create: {
          opportunityId: 'opp-ql-05',
          studentId: aaravProfileId,
          status: ApplicationStatus.SHORTLISTED,
          matchScore: 88.0,
          profileConsentGranted: true,
          disclosedProfileFields: ['fullName', 'studentId', 'cgpa', 'verifiedSkills'],
          consentTextVersion: 'v1.0-2026-11-DPDP',
          recruiterNotes: 'Excellent hardware-in-the-loop telemetry background.',
        },
      });
    }

    // Add Priya Verma application
    const priyaProfileId = students['Priya Verma'];
    if (priyaProfileId) {
      await prisma.application.upsert({
        where: {
          opportunityId_studentId: {
            opportunityId: 'opp-nh-03',
            studentId: priyaProfileId,
          },
        },
        update: { status: ApplicationStatus.SELECTED, matchScore: 91.0 },
        create: {
          opportunityId: 'opp-nh-03',
          studentId: priyaProfileId,
          status: ApplicationStatus.SELECTED,
          matchScore: 91.0,
          profileConsentGranted: true,
          disclosedProfileFields: ['fullName', 'studentId', 'cgpa', 'verifiedSkills'],
          consentTextVersion: 'v1.0-2026-11-DPDP',
          recruiterNotes: 'Selected for clinical UI diagnostics team.',
        },
      });
    }
    console.log('[Seed] Student applications & history records created.');

    // =========================================================================
    // 12. Documents & Consent Grants (Cloudinary Vault)
    // =========================================================================
    const docs = [
      {
        title: 'Shikhaa_Nagar_FullStack_Placement_Resume_2026.pdf',
        documentType: DocumentType.RESUME,
        cloudinaryPublicId: 'skillbridge/documents/shikhaa_nagar_master_resume',
        fileFormat: 'pdf',
        fileSizeBytes: 1258291,
      },
      {
        title: 'AIT_Semester_V_Official_Grade_Transcript.pdf',
        documentType: DocumentType.TRANSCRIPT,
        cloudinaryPublicId: 'skillbridge/documents/shikhaa_sem5_transcript',
        fileFormat: 'pdf',
        fileSizeBytes: 2097152,
      },
      {
        title: 'AWS_Certified_Cloud_Practitioner_Badge.pdf',
        documentType: DocumentType.CERTIFICATE,
        cloudinaryPublicId: 'skillbridge/documents/shikhaa_aws_certified_cloud_practitioner',
        fileFormat: 'pdf',
        fileSizeBytes: 845210,
      },
      {
        title: 'Distributed_Systems_Capstone_Project_Report.pdf',
        documentType: DocumentType.PROJECT_REPORT,
        cloudinaryPublicId: 'skillbridge/documents/shikhaa_distributed_systems_capstone_report',
        fileFormat: 'pdf',
        fileSizeBytes: 3450912,
      },
    ];

    for (const d of docs) {
      const docRecord = await prisma.document.upsert({
        where: { cloudinaryPublicId: d.cloudinaryPublicId },
        update: {
          title: d.title,
          fileFormat: d.fileFormat,
          fileSizeBytes: d.fileSizeBytes,
        },
        create: {
          studentId: shikhaProfileId,
          title: d.title,
          documentType: d.documentType,
          cloudinaryPublicId: d.cloudinaryPublicId,
          fileFormat: d.fileFormat,
          fileSizeBytes: d.fileSizeBytes,
          isPrivate: true,
        },
      });

      // Grant consent for the DataScale Systems application
      await prisma.documentConsentGrant.upsert({
        where: {
          applicationId_documentId: {
            applicationId: shikhaApp.id,
            documentId: docRecord.id,
          },
        },
        update: { status: ConsentGrantStatus.ACTIVE },
        create: {
          applicationId: shikhaApp.id,
          documentId: docRecord.id,
          status: ConsentGrantStatus.ACTIVE,
          grantedAt: new Date(),
        },
      });
    }
    console.log('[Seed] Cloudinary vault documents & DPDP consent grants registered.');

    // =========================================================================
    // 13. Portfolio Items
    // =========================================================================
    const portfolioProjects = [
      {
        title: 'Cloud Infrastructure Distributed Load Balancer & Health Probe',
        category: PortfolioCategory.ACADEMIC_PROJECT,
        description: 'Engineered an asynchronous reverse proxy in Node.js and Docker featuring weighted round-robin scheduling, active HTTP circuit breaker health checks, and sub-10ms failover.',
        projectUrl: 'https://github.com/shikhaanagar/distributed-load-balancer',
        isVerified: true,
        verifiedBy: 'Dr. Aris Thorne',
      },
      {
        title: 'Full-Stack Telemetry Observability Dashboard',
        category: PortfolioCategory.INTERNSHIP,
        description: 'Developed real-time React 18 metrics visualization surface with dynamic canvas charts, SSE event pipelines, and zero cumulative layout shift under 100Hz event streams.',
        projectUrl: 'https://github.com/shikhaanagar/telemetry-observability-ui',
        isVerified: true,
        verifiedBy: 'Sarah Jenkins (DataScale Systems)',
      },
      {
        title: 'Edge AI Smart Camera Video Ingestion Gateway',
        category: PortfolioCategory.HACKATHON,
        description: 'Built a lightweight Python and Redis streaming buffer capable of handling 4 simultaneous RTSP video feeds with on-device YOLO object detection inference.',
        projectUrl: 'https://github.com/shikhaanagar/edge-ai-gateway',
        isVerified: true,
        verifiedBy: 'Dr. Ramesh Chandra',
      },
    ];

    for (const p of portfolioProjects) {
      const existingP = await prisma.portfolioItem.findFirst({
        where: { studentId: shikhaProfileId, title: p.title },
      });

      if (!existingP) {
        await prisma.portfolioItem.create({
          data: {
            studentId: shikhaProfileId,
            title: p.title,
            category: p.category,
            description: p.description,
            projectUrl: p.projectUrl,
            isVerified: p.isVerified,
            verifiedBy: p.verifiedBy,
            verifiedAt: new Date(),
          },
        });
      }
    }
    console.log('[Seed] Student verified portfolio items registered.');
  }

  // =========================================================================
  // 14. Faculty-Industry Collaboration Programs & EOIs
  // =========================================================================
  const dsCompanyId = companies['DataScale Systems'];
  const nhCompanyId = companies['Nexus Health AI'];

  if (dsCompanyId) {
    const collab1 = await prisma.collaborationProgram.upsert({
      where: { id: 'collab-01' },
      update: { status: CollaborationStatus.APPROVED },
      create: {
        id: 'collab-01',
        collegeId: college.id,
        companyId: dsCompanyId,
        title: 'Distributed Stream Telemetry Faculty Co-Op & Mentorship',
        type: CollaborationType.FDP,
        description: 'Collaborative curriculum co-design for undergraduate systems programming. Faculty will co-author hands-on laboratory modules focusing on Redis caching, microservice observability, and distributed logging under high concurrency.',
        prerequisites: 'Faculty appointment in CS/IT; prior teaching experience in Operating Systems or Distributed Systems.',
        durationWeeks: 4,
        status: CollaborationStatus.APPROVED,
      },
    });

    if (priyanshuUser.academicianProfile) {
      await prisma.expressionOfInterest.upsert({
        where: {
          programId_academicianId: {
            programId: collab1.id,
            academicianId: priyanshuUser.academicianProfile.id,
          },
        },
        update: { status: EoiStatus.SUBMITTED },
        create: {
          programId: collab1.id,
          academicianId: priyanshuUser.academicianProfile.id,
          statement: 'Interested in integrating telemetry stream instrumentation into our 6th-semester Distributed Systems laboratory modules.',
          status: EoiStatus.SUBMITTED,
        },
      });
    }
  }

  if (nhCompanyId) {
    await prisma.collaborationProgram.upsert({
      where: { id: 'collab-02' },
      update: { status: CollaborationStatus.APPROVED },
      create: {
        id: 'collab-02',
        collegeId: college.id,
        companyId: nhCompanyId,
        title: 'Clinical Diagnostics Edge AI Research Co-Sponsorship',
        type: CollaborationType.JOINT_RESEARCH,
        description: 'Joint research into federated machine learning workflows for real-time edge clinical telemetry without patient data egress.',
        prerequisites: 'Research focus in Machine Learning, Edge AI, or Data Privacy.',
        durationWeeks: 24,
        status: CollaborationStatus.APPROVED,
      },
    });
  }
  console.log('[Seed] Faculty-Industry collaboration programs & EOIs registered.');

  // =========================================================================
  // 15. In-App Notifications
  // =========================================================================
  const notifications = [
    {
      userId: shikhaProfileId ? (await prisma.studentProfile.findUnique({ where: { id: shikhaProfileId } }))!.userId : adminUser.id,
      title: 'Application Under Review',
      message: 'Your application for Junior Full-Stack Software Engineer at DataScale Systems has advanced to Institutional Review.',
      type: NotificationType.APPLICATION_UPDATE,
      link: '/student/applications',
    },
    {
      userId: priyanshuUser.id,
      title: 'Advisee Milestone Submitted',
      message: 'Shikhaa Nagar (2022CS045) uploaded Milestone 2 telemetry logs for Capstone Project review.',
      type: NotificationType.SYSTEM,
      link: '/academician/dashboard',
    },
  ];

  for (const n of notifications) {
    const existingN = await prisma.inAppNotification.findFirst({
      where: { userId: n.userId, title: n.title },
    });
    if (!existingN) {
      await prisma.inAppNotification.create({
        data: {
          userId: n.userId,
          title: n.title,
          message: n.message,
          type: n.type,
          link: n.link,
        },
      });
    }
  }
  console.log('[Seed] In-App Notifications seeded.');

  console.log('\n========================================================');
  console.log('✅ COMPREHENSIVE INSTITUTIONAL SEED COMPLETED SUCCESSFULLY!');
  console.log('========================================================\n');
}

main()
  .catch((e) => {
    console.error('[Seed] Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
