import { CollaborationStatus, CollaborationType, EoiStatus } from '@prisma/client';
import { prisma } from '../src/config/prisma.js';

/**
 * Non-destructive additive seed for Admin & Academician PostgreSQL modules:
 * - CollegeAdminProfile & AcademicianProfile rich metadata
 * - CollaborationProgram & ExpressionOfInterest records
 * - MentorshipLog, ProjectMilestone, and AcademicInquiry records
 */
async function seedAdminFacultyData() {
  console.log('[Seed:AdminFaculty] Seeding Admin, Faculty & Collaboration tables...');

  const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!college) {
    throw new Error('College not found. Run base seed first.');
  }

  // 1. Enrich CollegeAdminProfile
  const adminProfile = await prisma.collegeAdminProfile.findFirst();
  if (adminProfile) {
    await prisma.collegeAdminProfile.update({
      where: { id: adminProfile.id },
      data: {
        officeLocation: adminProfile.officeLocation || 'Room 204, Administrative Block, SISTec Campus',
        academicTerm: adminProfile.academicTerm || 'Fall 2026',
      },
    });
  }

  // 2. Enrich AcademicianProfile (Dr. Aris Thorne + Dr. Priyanshu)
  const thorne = await prisma.academicianProfile.findFirst({
    where: { OR: [{ user: { email: 'aris.thorne@apex.edu' } }, { fullName: { contains: 'Thorne' } }] },
  });

  if (thorne) {
    await prisma.academicianProfile.update({
      where: { id: thorne.id },
      data: {
        officeLocation: thorne.officeLocation || 'Room 412, CS Innovation Wing, North Quad Complex',
        advisingHours: thorne.advisingHours || 'Tue & Thu: 14:00 – 16:30 (Hybrid / CS Lab 4B)',
        bio:
          thorne.bio ||
          'Specializing in distributed systems, asynchronous event runtimes, and concurrent telemetry pipelines. Advising final-year capstones and mentoring engineering cohorts.',
        tenuredStatus: thorne.tenuredStatus || 'Tenured Faculty Member',
        joinedYear: thorne.joinedYear || '2021',
        qualifications: thorne.qualifications || [
          {
            degree: 'Ph.D. in Computer Science',
            institution: 'Indian Institute of Technology (IIT) Delhi',
            year: '2019',
            specialization: 'Distributed Concurrency Models & Scalable Systems',
          },
          {
            degree: 'M.Tech in Software Engineering',
            institution: 'National Institute of Technology (NIT) Surathkal',
            year: '2014',
            specialization: 'Systems Architecture & Operating Systems',
          },
        ],
        coursesTaught: thorne.coursesTaught || [
          { code: 'CS-304', name: 'Systems Programming & Concurrency', term: 'Fall 2026', enrolledStudents: 64, credits: 4, syllabusMapped: true },
          { code: 'CS-301', name: 'Advanced Data Structures & Algorithms', term: 'Fall 2026', enrolledStudents: 72, credits: 4, syllabusMapped: true },
          { code: 'CS-402', name: 'Distributed Cloud Architectures', term: 'Spring 2026', enrolledStudents: 58, credits: 3, syllabusMapped: true },
        ],
        externalProfiles: thorne.externalProfiles || {
          googleScholar: 'scholar.google.com/citations?user=aristhorne',
          orcid: '0000-0002-1825-0097',
          github: 'github.com/aristhorne-research',
          linkedin: 'linkedin.com/in/aristhorne',
        },
      },
    });
  }

  // 3. CollaborationPrograms & EOIs
  const innoTech = await prisma.companyProfile.findFirst({ where: { companyName: { contains: 'InnoTech' } } });
  const dataScale = await prisma.companyProfile.findFirst({ where: { companyName: { contains: 'DataScale' } } });
  const nexus = await prisma.companyProfile.findFirst({ where: { companyName: { contains: 'Nexus' } } });

  const collabDefs = [
    {
      id: 'collab-01',
      companyId: dataScale?.id,
      title: 'Distributed Stream Telemetry Faculty Co-Op & Mentorship',
      type: CollaborationType.FDP,
      description:
        'Collaborative curriculum co-design for undergraduate systems programming focusing on Redis caching, microservice observability, and distributed logging under high concurrency.',
      department: 'Computer Science & Engineering',
      stipendOrHonorarium: '₹45,000 Academic Honorarium',
      seatsTotal: 4,
      seatsFilled: 2,
      durationWeeks: 4,
      deadline: new Date('2026-12-22'),
      location: 'SISTec CS Lab 4B & Boston Telemetry Center',
      objectives: [
        'Bridge CS-304 concurrency syllabus with production microservice observability tools',
        'Deploy on-campus Redis streaming telemetry clusters in student laboratories',
      ],
      prerequisites: 'Faculty appointment in CS/IT; prior experience in Operating Systems or Distributed Systems.',
      contactEmail: 'partnerships@datascalesystems.io',
      status: CollaborationStatus.APPROVED,
    },
    {
      id: 'collab-02',
      companyId: nexus?.id,
      title: 'Clinical Diagnostics Edge AI Research Co-Sponsorship',
      type: CollaborationType.JOINT_RESEARCH,
      description:
        'Joint research into federated machine learning workflows for real-time edge clinical telemetry without patient data egress.',
      department: 'Artificial Intelligence & Data Science',
      stipendOrHonorarium: '₹1,50,000 Institutional Research Grant',
      seatsTotal: 2,
      seatsFilled: 1,
      durationWeeks: 24,
      deadline: new Date('2026-12-28'),
      location: 'Bangalore R&D Hub & SISTec AI Research Suite',
      objectives: [
        'Investigate edge inference latency constraints on clinical diagnostic devices',
        'Co-publish peer-reviewed research papers citing institutional lab sponsorship',
      ],
      prerequisites: 'Research focus in Machine Learning, Edge AI, or Data Privacy.',
      contactEmail: 'research@nexushealth.ai',
      status: CollaborationStatus.APPROVED,
    },
    {
      id: 'collab-03',
      companyId: innoTech?.id,
      title: 'Cloud Observability & Kubernetes DevOps Workshop Series',
      type: CollaborationType.WORKSHOP,
      description:
        'Hands-on 3-week faculty & final-year mentor enablement workshop covering Kubernetes autoscaling, Prometheus telemetry, and SaaS deployment hardening.',
      department: 'Computer Science & Information Technology',
      stipendOrHonorarium: '₹35,000 Co-Instruction Honorarium',
      seatsTotal: 5,
      seatsFilled: 1,
      durationWeeks: 3,
      deadline: new Date('2026-12-30'),
      location: 'InnoTech Bengaluru Campus & Hybrid Lab',
      objectives: [
        'Standardize container orchestration labs inside 6th semester cloud elective',
        'Co-guide student capstone observability deployments',
      ],
      prerequisites: 'Familiarity with Docker containers and Linux server administration.',
      contactEmail: 'priya.nair@innotech.io',
      status: CollaborationStatus.APPROVED,
    },
  ];

  for (const c of collabDefs) {
    if (!c.companyId) continue;
    await prisma.collaborationProgram.upsert({
      where: { id: c.id },
      update: {
        department: c.department,
        stipendOrHonorarium: c.stipendOrHonorarium,
        seatsTotal: c.seatsTotal,
        deadline: c.deadline,
        location: c.location,
        objectives: c.objectives,
        contactEmail: c.contactEmail,
        status: c.status,
      },
      create: {
        id: c.id,
        collegeId: college.id,
        companyId: c.companyId,
        title: c.title,
        type: c.type,
        description: c.description,
        prerequisites: c.prerequisites,
        durationWeeks: c.durationWeeks,
        department: c.department,
        stipendOrHonorarium: c.stipendOrHonorarium,
        seatsTotal: c.seatsTotal,
        seatsFilled: c.seatsFilled,
        deadline: c.deadline,
        location: c.location,
        objectives: c.objectives,
        contactEmail: c.contactEmail,
        status: c.status,
      },
    });
  }

  if (thorne && innoTech) {
    await prisma.expressionOfInterest.upsert({
      where: { programId_academicianId: { programId: 'collab-03', academicianId: thorne.id } },
      update: {},
      create: {
        programId: 'collab-03',
        academicianId: thorne.id,
        statement: 'Looking forward to co-leading Kubernetes & Prometheus lab modules for final-year CSE students.',
        status: EoiStatus.SUBMITTED,
      },
    });
  }

  // 4. Seed MentorshipLogs (if empty)
  const existingLogsCount = await prisma.mentorshipLog.count();
  if (existingLogsCount === 0) {
    await prisma.mentorshipLog.createMany({
      data: [
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022CS045',
          studentName: 'Shikhaa Nagar',
          department: 'Computer Science & Engineering',
          dateLabel: 'Oct 19, 2026',
          durationMinutes: 45,
          meetingFormat: 'CAMPUS_LAB',
          topic: 'CS-304 Concurrency Benchmarks & Telemetry Application',
          summary:
            'Reviewed telemetry ingestion microservice architecture. Advised candidate to prioritize Redis pipeline buffering before proceeding with final year capstone thesis draft.',
          actionItems: [
            'Refactor connection pool timeout from 5000ms to 1500ms in stream listener',
            'Benchmark p99 latency against CS Lab 4B test rig',
            'Submit updated architecture diagram before deadline',
          ],
          followUpDate: 'Nov 02, 2026',
          facultyName: thorne?.fullName || 'Dr. Aris Thorne',
          confidentialityLevel: 'STANDARD_ACADEMIC',
        },
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022CS108',
          studentName: 'Priya Sharma',
          department: 'Computer Science & Engineering',
          dateLabel: 'Oct 15, 2026',
          durationMinutes: 30,
          meetingFormat: 'IN_PERSON_OFFICE',
          topic: 'Distributed Token Bucket Rate Limiter & Thesis Proposal',
          summary:
            'Discussed Redis cluster sharding and consistency models for high-throughput gateway. Candidate demonstrated 84% benchmark in diagnostic scoring.',
          actionItems: [
            'Document token bucket refresh interval edge conditions under network split',
            'Prepare 2-page project deliverable summary for TPO clearance',
          ],
          followUpDate: 'Oct 29, 2026',
          facultyName: thorne?.fullName || 'Dr. Aris Thorne',
          confidentialityLevel: 'STANDARD_ACADEMIC',
        },
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022IT061',
          studentName: 'Rohan Verma',
          department: 'Information Technology',
          dateLabel: 'Oct 10, 2026',
          durationMinutes: 40,
          meetingFormat: 'VIRTUAL_CALL',
          topic: 'WebSockets Reactive Streams & Docker Compose Deployment',
          summary: 'Evaluation of socket connection pooling and backpressure handling in Node.js event loop.',
          actionItems: [
            'Run Docker container memory benchmark with 2,000 simulated socket connections',
            'Attach performance report to Milestone 1 submission',
          ],
          followUpDate: 'Oct 24, 2026',
          facultyName: thorne?.fullName || 'Dr. Aris Thorne',
          confidentialityLevel: 'CONFIDENTIAL_ADVISEE',
        },
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022CS015',
          studentName: 'Ananya Iyer',
          department: 'Computer Science & Engineering',
          dateLabel: 'Oct 21, 2026',
          durationMinutes: 35,
          meetingFormat: 'IN_PERSON_OFFICE',
          topic: 'Microservices Distributed Tracing & OpenTelemetry Collector Configuration',
          summary: 'Discussed trace context propagation across asynchronous HTTP queues and gRPC endpoints.',
          actionItems: [
            'Implement W3C TraceContext headers in gateway middleware',
            'Validate trace sampling rate of 10% under production simulation',
          ],
          followUpDate: 'Nov 04, 2026',
          facultyName: thorne?.fullName || 'Dr. Aris Thorne',
          confidentialityLevel: 'STANDARD_ACADEMIC',
        },
      ],
    });
  }

  // 5. Seed ProjectMilestones (if empty)
  const existingMilestonesCount = await prisma.projectMilestone.count();
  if (existingMilestonesCount === 0) {
    await prisma.projectMilestone.createMany({
      data: [
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022CS045',
          studentName: 'Shikhaa Nagar',
          courseCode: 'CS-304',
          courseName: 'Systems Programming & Concurrency',
          title: 'Milestone 2: High-Throughput Stream Ingestion & Microservice Topology',
          description:
            'System architecture diagram, Redis buffer caching benchmark, and Docker Compose deployment manifests for on-campus telemetry logging lab.',
          deliverables: [
            { name: 'CS304_Architecture_Topology_v2.pdf', type: 'PDF Document', size: '2.4 MB' },
            { name: 'redis_stream_benchmark_logs.json', type: 'Telemetry Log', size: '410 KB' },
          ],
          submittedDate: 'Oct 29, 2026',
          status: 'PENDING_REVIEW',
          statusLabel: 'Pending Review',
        },
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022CS108',
          studentName: 'Priya Sharma',
          courseCode: 'CS-402',
          courseName: 'Distributed Cloud Architectures',
          title: 'Milestone 1: Distributed Token Bucket Rate Limiter Design',
          description:
            'Specification and Lua script atomic counter implementation achieving zero drift across Redis sentinel nodes.',
          deliverables: [{ name: 'Token_Bucket_Lua_Spec.pdf', type: 'Technical Spec', size: '1.8 MB' }],
          submittedDate: 'Oct 27, 2026',
          status: 'APPROVED',
          statusLabel: 'Approved',
          grade: 91,
          feedbackRemarks: 'Clean atomic execution model and verified load distribution under concurrency.',
          reviewedDate: 'Oct 30, 2026',
        },
        {
          collegeId: college.id,
          academicianId: thorne?.id || null,
          studentRoll: '2022IT061',
          studentName: 'Rohan Verma',
          courseCode: 'CS-304',
          courseName: 'Systems Programming & Concurrency',
          title: 'Milestone 1: WebSockets Backpressure & Socket Pool Stabilization',
          description: 'Node.js socket connection profiling and memory leak diagnostic report.',
          deliverables: [{ name: 'Socket_Heap_Profile.pdf', type: 'Diagnostic Report', size: '1.1 MB' }],
          submittedDate: 'Oct 25, 2026',
          status: 'PENDING_REVIEW',
          statusLabel: 'Pending Review',
        },
      ],
    });
  }

  // 6. Seed AcademicInquiries (if empty)
  const existingInquiriesCount = await prisma.academicInquiry.count();
  if (existingInquiriesCount === 0) {
    await prisma.academicInquiry.createMany({
      data: [
        {
          collegeId: college.id,
          studentRoll: '2022AI034',
          studentName: 'Vikram Joshi',
          department: 'Artificial Intelligence & Data Science',
          academicYear: '4th Year B.Tech',
          title: 'High-Dimensional Vector Search: GPU Accelerated Cluster Allocation Request',
          inquiryType: 'LAB_GPU_REQUISITION',
          inquiryTypeLabel: 'Compute Requisition',
          details: 'Requesting GPU compute cluster quota for HNSW indexing benchmarks on 1M vectors with PyTorch CUDA runtime.',
          submittedDate: 'Nov 02, 2026',
          status: 'PENDING_FACULTY_ACTION',
          statusLabel: 'Pending Faculty Endorsement',
        },
        {
          collegeId: college.id,
          studentRoll: '2022EC089',
          studentName: 'Kavita Rao',
          department: 'Electronics & Communication Engineering',
          academicYear: '4th Year B.Tech',
          title: 'Embedded Systems Telemetry: CS-412 Advanced Concurrency Waiver',
          inquiryType: 'PREREQUISITE_WAIVER',
          inquiryTypeLabel: 'Prerequisite Waiver',
          details: 'Requesting prerequisite waiver for CS-412 based on completed diagnostic score (89%) and hardware UART memory benchmark.',
          submittedDate: 'Oct 30, 2026',
          status: 'PENDING_FACULTY_ACTION',
          statusLabel: 'Pending Faculty Endorsement',
        },
      ],
    });
  }

  console.log('[Seed:AdminFaculty] All Admin, Faculty & Collaboration tables synced cleanly!');
}

seedAdminFacultyData()
  .catch((e) => {
    console.error('[Seed:AdminFaculty] Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
