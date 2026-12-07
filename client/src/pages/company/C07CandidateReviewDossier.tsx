import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  User,
  GraduationCap,
  Sparkles,
  FileText,
  Calendar,
  CheckCircle2,
  XCircle,
  Video,
  Download,
  ExternalLink,
  ShieldCheck,
  Building2,
  ArrowLeft,
  Clock,
  Save,
  MessageSquare,
  Eye,
  AlertTriangle,
  FileSpreadsheet,
  Award,
  Lock,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useStudentProfile } from '../../data/studentProfileData';
import { useApplications, updateApplicationStatusOnServer } from '../../data/applicationsData';
import { CLOUDINARY_CONFIG } from '../../data/documentsData';

export const C07CandidateReviewDossier: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: studentProfile } = useStudentProfile();
  const { applications, addOrUpdate } = useApplications('COMPANY');

  // Cohort applicant profiles directory
  const cohortApplicantMeta = [
    {
      studentId: studentProfile.studentId || '2022CS045',
      name: studentProfile.fullName || 'Shikhaa Nagar',
      campusId: studentProfile.studentId || '2022CS045',
      program: `${studentProfile.department || 'Computer Science & Engineering'} (${studentProfile.academicYear || '3rd Year B.Tech'})`,
      department: studentProfile.department || 'Computer Science & Engineering',
      cohort: studentProfile.academicYear || '3rd Year B.Tech',
      cgpa: studentProfile.cgpa || 7.8,
      resume: `${(studentProfile.fullName || 'Shikhaa_Nagar').toLowerCase().replace(/\s+/g, '_')}_placement_resume.pdf`,
      resumeSize: '1.2 MB',
      githubUrl: `github.com/${(studentProfile.fullName || 'shikhaanagar').toLowerCase().replace(/[^a-z0-9]/g, '')}-demo/task-orchestrator`,
      projectTitle: 'Task Scheduling & Telemetry Orchestrator',
      statement: `“I have focused on high-throughput microservices using Node.js and React client trees. Excited about telemetry monitoring and ready to balance final-year CS-304 bridge modules with on-campus lab work.”`,
      competencies: [
        { name: 'React.js Component Architecture', score: 73, benchmark: 80, desc: 'Assessed in S05 · Solid custom hooks, reactive state composition, and DOM rendering efficiency.' },
        { name: 'PostgreSQL & SQL Schema Modeling', score: 88, benchmark: 70, desc: 'Assessed in S05 · Top 5% cohort score; strong normalization, compound indices, and transactional ACID rigor.' },
        { name: 'Node.js Runtime & Event Loop', score: 76, benchmark: 75, desc: 'Assessed in S05 · Meets requirement; solid async/await pipelines, Express middleware composition, and stream telemetry.' },
      ],
      targetRole: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      matchScore: 80,
    },
    {
      studentId: '2022CS108',
      name: 'Priya Sharma',
      campusId: '2022CS108',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      department: 'Computer Science & Engineering',
      cohort: '4th Year B.Tech',
      cgpa: 8.2,
      resume: 'priya_sharma_academic_cv.pdf',
      resumeSize: '1.4 MB',
      githubUrl: 'github.com/priyasharma/distributed-rate-limiter',
      projectTitle: 'High-Throughput Distributed Token Bucket Rate Limiter',
      statement: `“I specialize in scalable backend architectures and distributed caching with Redis and Go. Keen to contribute to high-concurrency campus data pipelines with 0 disciplinary flags and strong algorithmic foundations.”`,
      competencies: [
        { name: 'Distributed Systems & Microservices', score: 86, benchmark: 75, desc: 'Assessed in S05 · Exceptional concurrency handling, token bucket algorithms, and Redis cluster caching.' },
        { name: 'Database Scalability & Sharding', score: 84, benchmark: 70, desc: 'Assessed in S05 · High proficiency in relational indexing, read-replicas, and query execution plans.' },
        { name: 'TypeScript & Node.js Core', score: 82, benchmark: 75, desc: 'Assessed in S05 · Strong static typing, modular dependency injection, and RESTful service design.' },
      ],
      targetRole: 'Backend Platform Developer Trainee',
      matchScore: 84,
    },
    {
      studentId: '2022IT061',
      name: 'Rohan Verma',
      campusId: '2022IT061',
      program: 'Information Technology (3rd Year B.Tech)',
      department: 'Information Technology',
      cohort: '3rd Year B.Tech',
      cgpa: 7.4,
      resume: 'rohan_verma_portfolio_resume.pdf',
      resumeSize: '1.1 MB',
      githubUrl: 'github.com/rohanverma/node-stream-telemetry',
      projectTitle: 'Real-Time Telemetry Event Ingestion & WebSockets Hub',
      statement: `“Passionate about real-time reactive streams, event-driven backends, and containerized Docker deployments. Ready to deploy robust Node.js pipelines under strict DPDP compliance standards.”`,
      competencies: [
        { name: 'Node.js & Asynchronous Event Loop', score: 78, benchmark: 75, desc: 'Assessed in S05 · Strong socket connection pooling, backpressure handling, and event emission.' },
        { name: 'SQL Query Optimization', score: 75, benchmark: 70, desc: 'Assessed in S05 · Clean query optimization, relational joins, and automated schema migrations.' },
        { name: 'Docker & CI/CD Pipelines', score: 70, benchmark: 65, desc: 'Assessed in S05 · Container multi-stage builds, GitHub Actions workflows, and Linux container environments.' },
      ],
      targetRole: 'Front-End UI Engineer (React / TypeScript)',
      matchScore: 74,
    },
    {
      studentId: '2022CS119',
      name: 'Ananya Iyer',
      campusId: '2022CS119',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year B.Tech',
      cgpa: 7.1,
      resume: 'ananya_iyer_resume_final.pdf',
      resumeSize: '980 KB',
      githubUrl: 'github.com/ananyaiyer/react-state-benchmarks',
      projectTitle: 'Accessible UI Component Library & Design Tokens Engine',
      statement: `“Dedicated to accessible modern user interfaces, Tailwind CSS design systems, and fast interactive React experiences with zero accessibility regressions.”`,
      competencies: [
        { name: 'React.js & State Architecture', score: 70, benchmark: 75, desc: 'Assessed in S05 · Solid component hierarchy, context decoupling, and clean Tailwind UI styling.' },
        { name: 'Web Accessibility & WCAG 2.1', score: 80, benchmark: 70, desc: 'Assessed in S05 · Keyboard navigation, ARIA semantics, and screen-reader compliance.' },
        { name: 'REST & GraphQL Client Ingestion', score: 68, benchmark: 65, desc: 'Assessed in S05 · Query caching, optimistic UI updates, and error boundary handling.' },
      ],
      targetRole: 'Applied AI & Python Data Engineer Intern',
      matchScore: 68,
    },
    {
      studentId: '2022AI034',
      name: 'Vikram Joshi',
      campusId: '2022AI034',
      program: 'Artificial Intelligence & Data Science (4th Year B.Tech)',
      department: 'Artificial Intelligence & Data Science',
      cohort: '4th Year B.Tech',
      cgpa: 8.0,
      resume: 'vikram_joshi_data_cv.pdf',
      resumeSize: '1.6 MB',
      githubUrl: 'github.com/vikramjoshi/vector-stream-pipeline',
      projectTitle: 'Vector Embeddings & High-Dimensional Search Pipeline',
      statement: `“Focusing on data modeling, vector embeddings, and Python data pipelines. Eager to solve telemetry anomaly detection and automated indexing at enterprise scale.”`,
      competencies: [
        { name: 'Python Data Engineering & PyTorch', score: 85, benchmark: 75, desc: 'Assessed in S05 · High proficiency in NumPy vectorized operations, Pandas preprocessing, and data pipelines.' },
        { name: 'PostgreSQL & Vector Databases', score: 82, benchmark: 70, desc: 'Assessed in S05 · pgvector indexing, HNSW distance calculation, and partitioned relational tables.' },
        { name: 'Data Pipeline Architecture', score: 78, benchmark: 70, desc: 'Assessed in S05 · ETL pipelines, batch ingestion, and stream telemetry preprocessing.' },
      ],
      targetRole: 'DevOps & Cloud Infrastructure Trainee',
      matchScore: 82,
    },
    {
      studentId: '2022EC055',
      name: 'Kavita Rao',
      campusId: '2022EC055',
      program: 'Electronics & Communication (4th Year B.Tech)',
      department: 'Electronics & Communication Engineering',
      cohort: '4th Year B.Tech',
      cgpa: 7.9,
      resume: 'kavita_rao_engineering_resume.pdf',
      resumeSize: '1.3 MB',
      githubUrl: 'github.com/kavitarao/embedded-iot-diagnostics',
      projectTitle: 'IoT Edge Telemetry Logger & Embedded Diagnostics Suite',
      statement: `“Bridging low-level systems programming with modern distributed telemetry. Solid experience in C/C++, IoT device gateways, and network protocols.”`,
      competencies: [
        { name: 'Embedded C & System Programming', score: 80, benchmark: 70, desc: 'Assessed in S05 · Memory allocation, pointer arithmetic, and micro-controller interrupt handling.' },
        { name: 'IoT Edge Telemetry Protocols', score: 78, benchmark: 70, desc: 'Assessed in S05 · MQTT streaming, payload serialization, and hardware sensor telemetry.' },
        { name: 'Git & Linux Shell Environments', score: 82, benchmark: 75, desc: 'Assessed in S05 · POSIX compliance, shell scripting, and distributed version control.' },
      ],
      targetRole: 'Enterprise SQL & Financial Systems Analyst',
      matchScore: 89,
    },
    {
      studentId: '2022CS012',
      name: 'Aarav Patel',
      campusId: '2022CS012',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year B.Tech',
      cgpa: 7.6,
      resume: 'aarav_patel_robotics_cv.pdf',
      resumeSize: '1.2 MB',
      githubUrl: 'github.com/aaravpatel/ros2-edge-telemetry',
      projectTitle: 'ROS 2 Micro-Agent & Embedded Linux Telemetry Driver',
      statement: `“Passionate about embedded real-time systems, ROS 2 robotics telemetry, and Linux kernel drivers. Dedicated to zero-safety-violation industrial robotics co-ops.”`,
      competencies: [
        { name: 'C++ & ROS 2 Middleware', score: 82, benchmark: 75, desc: 'Assessed in S05 · Node graph communication, custom topic serialization, and RTOS threads.' },
        { name: 'Embedded Linux & Kernel Build', score: 76, benchmark: 70, desc: 'Assessed in S05 · Yocto rootfs, cross-compilation, and GPIO telemetry.' },
        { name: 'Hardware Telemetry & Sensor Fusion', score: 75, benchmark: 70, desc: 'Assessed in S05 · IMU filtering, serial streaming, and telemetry fault tolerance.' },
      ],
      targetRole: 'Robotics Embedded Systems & Edge AI Trainee',
      matchScore: 78,
    },
    {
      studentId: '2022IT044',
      name: 'Sneha Kulkarni',
      campusId: '2022IT044',
      program: 'Information Technology (4th Year B.Tech)',
      department: 'Information Technology',
      cohort: '4th Year B.Tech',
      cgpa: 8.1,
      resume: 'sneha_kulkarni_telemetry_cv.pdf',
      resumeSize: '1.4 MB',
      githubUrl: 'github.com/snehakulkarni/scada-iot-hub',
      projectTitle: 'Industrial SCADA Telemetry Ingestion Hub',
      statement: `“Specializing in industrial IoT connectivity, MQTT message brokers, and Python telemetry dashboards. Committed to reliable full-stack automation engineering.”`,
      competencies: [
        { name: 'Python & MQTT Telemetry', score: 84, benchmark: 75, desc: 'Assessed in S05 · High-throughput MQTT publish-subscribe architecture and fault-tolerant ingestion.' },
        { name: 'React.js Real-Time Dashboards', score: 80, benchmark: 75, desc: 'Assessed in S05 · WebSockets data streaming, charting components, and industrial UI.' },
        { name: 'SQL & TimescaleDB Modeling', score: 82, benchmark: 70, desc: 'Assessed in S05 · Time-series hypertable partitioning, retention policies, and aggregate queries.' },
      ],
      targetRole: 'Industrial IoT Automation Software Engineer',
      matchScore: 82,
    },
    {
      studentId: '2022CS088',
      name: 'Neha Gupta',
      campusId: '2022CS088',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      department: 'Computer Science & Engineering',
      cohort: '4th Year B.Tech',
      cgpa: 8.5,
      resume: 'neha_gupta_quant_ai_resume.pdf',
      resumeSize: '1.5 MB',
      githubUrl: 'github.com/nehagupta/cuda-vector-kernel',
      projectTitle: 'Low-Latency CUDA Matrix Multiply & Vector Kernel',
      statement: `“Top percentile in Algorithms and High-Performance Computing. Excited to design high-throughput algorithmic systems and distributed ML acceleration pipelines.”`,
      competencies: [
        { name: 'Low-Latency C++ & CUDA', score: 92, benchmark: 80, desc: 'Assessed in S05 · Lock-free data structures, memory coalescing, and shared-memory kernel optimization.' },
        { name: 'Python Machine Learning & PyTorch', score: 90, benchmark: 75, desc: 'Assessed in S05 · Distributed model training, gradient accumulation, and tensor operations.' },
        { name: 'Algorithms & Computational Complexity', score: 94, benchmark: 80, desc: 'Assessed in S05 · Top 1% cohort score in dynamic programming, graph theory, and algorithmic bounds.' },
      ],
      targetRole: 'High-Frequency Algorithmic Systems Analyst',
      matchScore: 94,
    },
    {
      studentId: '2022CS142',
      name: 'Rahul Deshmukh',
      campusId: '2022CS142',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year B.Tech',
      cgpa: 7.5,
      resume: 'rahul_deshmukh_fullstack_cv.pdf',
      resumeSize: '1.1 MB',
      githubUrl: 'github.com/rahuldeshmukh/flask-react-monorepo',
      projectTitle: 'Enterprise Resource Reservation Monorepo',
      statement: `“Full-stack developer with balanced experience in React clients, Flask REST APIs, and Docker containerization. Eager to contribute to production software deployments.”`,
      competencies: [
        { name: 'React.js & Client Architecture', score: 72, benchmark: 70, desc: 'Assessed in S05 · Clean component trees, form handling, and responsive Tailwind styling.' },
        { name: 'Python Flask & Microservices', score: 78, benchmark: 70, desc: 'Assessed in S05 · SQLAlchemy ORM mapping, JWT authentication, and automated integration testing.' },
        { name: 'Docker & Linux Infrastructure', score: 74, benchmark: 65, desc: 'Assessed in S05 · Container multi-stage builds and POSIX scripting.' },
      ],
      targetRole: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      matchScore: 74,
    },
  ];

  // 1. Try to match by studentId, campusId, name, or application id
  const targetAppIndex = applications.findIndex(
    a => a.id === id || a.oppId === id || a.refNumber?.toLowerCase().includes((id || '').toLowerCase())
  );

  const matchedMetaIndex = cohortApplicantMeta.findIndex(
    m =>
      m.studentId.toLowerCase() === (id || '').toLowerCase() ||
      m.campusId.toLowerCase() === (id || '').toLowerCase() ||
      m.name.toLowerCase().includes((id || '').toLowerCase()) ||
      (id || '').toLowerCase().includes(m.name.toLowerCase().split(' ')[0])
  );

  // Effective meta: if found in cohort, use it; if matched application index, use that index; else fallback to dynamic profile
  const meta =
    matchedMetaIndex >= 0
      ? cohortApplicantMeta[matchedMetaIndex]
      : targetAppIndex >= 0
      ? cohortApplicantMeta[targetAppIndex % cohortApplicantMeta.length]
      : {
          studentId: id || studentProfile.studentId || '2022CS045',
          name: id?.includes('202') ? `Student (${id})` : (studentProfile.fullName || 'Shikhaa Nagar'),
          campusId: id || studentProfile.studentId || '2022CS045',
          program: `${studentProfile.department || 'Computer Science & Engineering'} (${studentProfile.academicYear || '3rd Year B.Tech'})`,
          department: studentProfile.department || 'Computer Science & Engineering',
          cohort: studentProfile.academicYear || '3rd Year B.Tech',
          cgpa: studentProfile.cgpa || 7.8,
          resume: `${(id || studentProfile.fullName || 'student').toLowerCase().replace(/[^a-z0-9]/g, '_')}_placement_resume.pdf`,
          githubUrl: `github.com/${(id || studentProfile.fullName || 'student').toLowerCase().replace(/[^a-z0-9]/g, '')}/portfolio-sandbox`,
          projectTitle: 'Consented Candidate Portfolio & Project Sandbox',
          statement: `“Applying for campus placement requisitions with verified academic standing and consented skill credentials.”`,
          competencies: [
            { name: 'Core Problem Solving & Algorithms', score: 78, benchmark: 75, desc: 'Verified academic diagnostics score' },
            { name: 'Domain Software Architecture', score: 76, benchmark: 70, desc: 'Hands-on laboratory capstone benchmark' },
            { name: 'System Collaboration & Git', score: 82, benchmark: 75, desc: 'Verified version control discipline' },
          ],
          targetRole: 'Junior Full-Stack Software Engineer (Intern to Associate)',
          matchScore: 80,
        };

  // Associated application object
  const targetApp =
    targetAppIndex >= 0
      ? applications[targetAppIndex]
      : matchedMetaIndex >= 0
      ? applications[matchedMetaIndex % applications.length]
      : applications[0];

  const candidateName = meta.name;
  const campusId = meta.campusId;
  const matchScore = targetApp?.matchScore || meta.matchScore;
  const currentStatus = targetApp?.statusLabel?.toLowerCase().includes('shortlist')
    ? 'SHORTLISTED'
    : targetApp?.status === 'INTERVIEW'
    ? 'INTERVIEW'
    : targetApp?.status === 'NOT_SELECTED'
    ? 'REJECTED'
    : 'UNDER_REVIEW';

  const [status, setStatus] = useState<string>(currentStatus);
  const [recruiterNotes, setRecruiterNotes] = useState(
    `Verified campus dossier for ${candidateName}. Academic standing verified with zero disciplinary backlogs and valid placement consent.`
  );
  const [showToast, setShowToast] = useState<string | null>(null);

  const isCurrentUserStudent =
    matchedMetaIndex === 0 ||
    (id &&
      (id.toLowerCase() === (studentProfile.studentId || '').toLowerCase() ||
        id.toLowerCase().includes('shikha') ||
        id === 'app-001' ||
        id === 'datascaling'));

  const resumeFileName =
    isCurrentUserStudent && targetApp?.resumeAttached && !targetApp.resumeAttached.toLowerCase().includes('aarav')
      ? targetApp.resumeAttached
      : meta.resume;
  const resumeFileSize = (meta as any).resumeSize || '1.2 MB';
  const githubRepo = meta.githubUrl;
  const projectTitle = meta.projectTitle;

  const [isConsentRevoked, setIsConsentRevoked] = useState(false);
  const [signedTokenCountdown, setSignedTokenCountdown] = useState(884);

  useEffect(() => {
    const timer = setInterval(() => {
      setSignedTokenCountdown((prev) => (prev > 1 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  useEffect(() => {
    setStatus(currentStatus);
  }, [currentStatus]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    const appIdToUpdate = targetApp?.id || id;
    if (appIdToUpdate) {
      await updateApplicationStatusOnServer(appIdToUpdate, newStatus);
    }
    if (targetApp) {
      addOrUpdate({
        ...targetApp,
        status: newStatus === 'INTERVIEW' ? 'INTERVIEW' : newStatus === 'REJECTED' ? 'NOT_SELECTED' : newStatus === 'SHORTLISTED' ? 'SHORTLISTED' : 'UNDER_REVIEW',
        statusLabel:
          newStatus === 'INTERVIEW'
            ? 'Interview Scheduled'
            : newStatus === 'UNDER_REVIEW'
            ? 'Under Review'
            : newStatus === 'REJECTED'
            ? 'Concluded'
            : 'Shortlisted',
      });
    }
    triggerToast(`Candidate status saved to PostgreSQL (${newStatus})`);
  };

  const handleDownloadResume = () => {
    const resumeText = `SKILLBRIDGE CAMPUS PLACEMENT VERIFIED DOSSIER
================================================================
Candidate: ${candidateName} (${campusId})
Academic Program: ${meta.program}
Institution: Sagar Institute Of Science & Technology (TPO Verified)
Cumulative CGPA: ${meta.cgpa} / 10.0
Disciplinary Flags: 0 (Clean Record)
Target Opportunity: ${targetApp?.roleTitle || meta.targetRole}
Applied Requisition Ref: ${targetApp?.refNumber || 'SB-2026-DS-0921'}
Application Status: ${status}
Diagnostic Match Score: ${matchScore}%
DPDP Consent: Explicit Candidate Consent Verified (V1)
Attached File: ${resumeFileName}
================================================================
Candidate Statement:
${meta.statement}

Verified Technical Competencies:
${meta.competencies.map(c => `• ${c.name}: ${c.score}% (Benchmark: ${c.benchmark}%) - ${c.desc}`).join('\n')}

Project Sandbox:
${projectTitle}
https://${githubRepo}
================================================================
Generated for Campus Recruiter Evaluation · SkillBridge Platform`;

    const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = resumeFileName.replace('.pdf', '') + '_dossier.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded verified dossier for ${candidateName}`);
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/company/dashboard" className="hover:text-primary transition-colors">
              Company Portal
            </Link>
            <span>›</span>
            <Link to="/company/opportunities" className="hover:text-primary transition-colors">
              Opportunities
            </Link>
            <span>›</span>
            <Link to="/company/applicants" className="hover:text-primary transition-colors">
              Applicants
            </Link>
            <span>›</span>
            <span className="text-white font-medium">{candidateName}</span>
          </div>

          <Link
            to="/company/applicants"
            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Screening Directory</span>
          </Link>
        </div>

        {/* Candidate Profile Header Card */}
        <div className="bg-[#132033] rounded-xl p-6 sm:p-8 mb-8 border border-[#1b304c] shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#1b304c]/60">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#020e21] border border-[#1b304c] flex items-center justify-center text-primary font-display text-2xl font-bold shrink-0">
                {candidateName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                    {candidateName}
                  </h1>
                  <span className="text-xs text-[#8c909f] font-mono">({campusId})</span>
                  <span className="bg-secondary/10 text-secondary border border-secondary/20 px-2 py-0.5 rounded text-[10px] uppercase font-bold font-mono">
                    DPDP Consent Verified
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#c2c6d6]">
                  Applied for: <strong className="text-white">{targetApp?.roleTitle || meta.targetRole}</strong> • Fall 2026 Batch
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/10 border border-secondary/25 text-secondary text-sm font-bold font-mono">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                <span>{matchScore}% Fit Score</span>
              </div>
              <span className="text-xs text-[#8c909f] font-mono">
                Applied: {targetApp?.appliedDate || 'Oct 02, 2026'}
              </span>
            </div>
          </div>

          {/* Quick Academic Standing Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
            <div>
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">Program</span>
              <span className="text-sm font-semibold text-white mt-0.5 block">{meta.program}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">Cumulative CGPA</span>
              <span className="text-sm font-semibold text-secondary font-mono mt-0.5 block">{meta.cgpa} / 10.0 (Cleared Gate 1)</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">Disciplinary Standing</span>
              <span className="text-sm font-semibold text-white mt-0.5 block">0 Conduct Flags (Clean Record)</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">Current Status</span>
              <span className="text-sm font-semibold text-primary font-mono mt-0.5 block">{status}</span>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Verified Competencies & Disclosed Data (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Verified Competency Breakdown */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b304c]/60">
                <div className="flex items-center gap-2.5 text-secondary">
                  <Sparkles className="w-5 h-5" />
                  <h2 className="text-base font-bold text-white font-display">
                    Verified Competency Breakdown (Gate 2 Assessed Scores)
                  </h2>
                </div>
                <span className="text-xs text-[#8c909f] font-mono">Institutional Benchmark</span>
              </div>

              <div className="space-y-4 text-xs">
                {meta.competencies.map((comp, cIdx) => (
                  <div key={cIdx}>
                    <div className="flex justify-between mb-1">
                      <span className="font-bold text-white">{comp.name}</span>
                      <span className="text-secondary font-mono font-bold">
                        {comp.score}% (Benchmark: {comp.benchmark}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#020e21] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${comp.score}%` }}
                      ></div>
                    </div>
                    <span className="text-[11px] text-[#8c909f] mt-1 block">
                      {comp.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Candidate Statement */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-[#1b304c]/60 text-primary">
                <MessageSquare className="w-5 h-5" />
                <h2 className="text-base font-bold text-white font-display">
                  Candidate Pitch &amp; Statement
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed italic bg-[#020e21] p-4 rounded-lg border border-[#1b304c]">
                {meta.statement}
              </p>
            </div>

            {/* 3. Attached Documents (Cloudinary Vault & DPDP Consent) */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-4 border-b border-[#1b304c]/60 gap-2">
                <div className="flex items-center gap-2.5 text-secondary">
                  <FileText className="w-5 h-5 text-[#4fdbc8]" />
                  <div>
                    <h2 className="text-base font-bold text-white font-display">
                      Disclosed Credentials &amp; Project Sandbox
                    </h2>
                    <span className="text-[11px] text-[#8c909f]">
                      Stored on Cloudinary (<code className="text-[#4fdbc8]">{CLOUDINARY_CONFIG.cloudName}</code>) with temporary signed access.
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {!isConsentRevoked && (
                    <span className="px-2.5 py-1 rounded bg-[#0e1c2f] text-amber-300 border border-amber-500/30 text-[11px] font-mono flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>TTL: {formatCountdown(signedTokenCountdown)}</span>
                    </span>
                  )}
                  <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                    isConsentRevoked
                      ? 'bg-red-500/15 text-red-400 border-red-500/30 font-bold'
                      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  }`}>
                    {isConsentRevoked ? 'Consent Revoked (403)' : 'Consent Active'}
                  </span>
                </div>
              </div>

              {isConsentRevoked ? (
                <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/40 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-red-300">HTTP 403 Forbidden — Access Revoked</h4>
                      <p className="text-xs text-red-200/80 mt-1 leading-relaxed">
                        The candidate has revoked data-sharing consent for this opportunity pursuant to DPDP 2023 regulations. In accordance with institutional privacy rules, all cryptographic download tokens have expired and file access is permanently blocked for this requisition.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsConsentRevoked(false);
                      triggerToast('Restored active student consent simulation');
                    }}
                    className="self-end px-3 py-1.5 rounded-lg bg-[#132033] hover:bg-[#1b304c] text-xs font-semibold text-white border border-[#1b304c] transition-colors"
                  >
                    Reset Simulation (Restore Active Consent)
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Primary Placement Resume */}
                  <div className="p-3.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#2c6fdb]/15 text-[#4d8eff] border border-[#2c6fdb]/30 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-white block font-mono truncate max-w-[280px]">
                            {resumeFileName}
                          </span>
                          <span className="text-[10px] font-mono text-[#4fdbc8] bg-[#4fdbc8]/15 px-1.5 py-0.5 rounded border border-[#4fdbc8]/30">
                            Master Resume
                          </span>
                        </div>
                        <span className="text-[11px] text-[#8c909f] block mt-0.5 font-mono">
                          {resumeFileSize} • Cloudinary Authenticated Asset · 15-Min Signed URL
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <a
                        href={`https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/raw/upload/fl_attachment/v1732800000/skillbridge/documents/shikhaa_nagar_master_resume.pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded bg-[#132033] text-[#4d8eff] hover:bg-[#1d2a3e] text-xs font-semibold border border-[#1b304c] flex items-center gap-1 transition-colors"
                        title="Preview Cloudinary PDF"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </a>
                      <button
                        onClick={handleDownloadResume}
                        className="px-3 py-1.5 rounded bg-[#2c6fdb] text-white hover:bg-[#4d8eff] text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  {/* Consented Secondary Credentials (Transcript / Cert) */}
                  <div className="p-3.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#159a8a]/15 text-[#4fdbc8] border border-[#159a8a]/30 flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-white block font-mono truncate max-w-[280px]">
                            AIT_Semester_V_Official_Grade_Transcript.pdf
                          </span>
                          <span className="text-[10px] font-mono text-[#4fdbc8] bg-[#4fdbc8]/15 px-1.5 py-0.5 rounded border border-[#4fdbc8]/30">
                            Academic Transcript
                          </span>
                        </div>
                        <span className="text-[11px] text-[#8c909f] block mt-0.5 font-mono">
                          840 KB • Cumulative CGPA {meta.cgpa} · Dean Certified
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <button
                        onClick={() => triggerToast('Transcript downloaded securely via Cloudinary signed stream')}
                        className="px-3 py-1.5 rounded bg-[#132033] text-[#4fdbc8] hover:bg-[#1d2a3e] text-xs font-semibold border border-[#1b304c] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  {/* Project Sandbox Repo */}
                  <div className="p-3.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ExternalLink className="w-6 h-6 text-secondary shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-white block">
                          {projectTitle}
                        </span>
                        <a
                          href={`https://${githubRepo}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-primary hover:underline font-mono"
                        >
                          {githubRepo} (Sandbox Snapshot)
                        </a>
                      </div>
                    </div>
                    <span className="text-xs text-[#8c909f] font-mono">Verified Project</span>
                  </div>

                  {/* Simulation Control for DPDP Testing */}
                  <div className="pt-2 flex items-center justify-between text-xs border-t border-[#1b304c]/50">
                    <span className="text-[11px] text-[#8c909f]">
                      Testing DPDP Revocation Compliance?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsConsentRevoked(true);
                        triggerToast('Simulated student consent revocation (HTTP 403 Barrier)');
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Simulate Student Revoking Consent</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Recruiter Actions & Status Updates (4 cols) */}
          <div className="lg:col-span-4 sticky top-28 space-y-4">
            {/* Status Switcher Card */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-xl border border-[#1b304c]">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">
                Application Workflow Stage
              </h3>

              <div className="space-y-2 mb-4">
                {[
                  { key: 'SHORTLISTED', label: 'Shortlist Candidate', color: 'bg-secondary text-black' },
                  { key: 'INTERVIEW', label: 'Interview Scheduled', color: 'bg-primary text-black' },
                  { key: 'UNDER_REVIEW', label: 'Mark Under Review', color: 'bg-[#1d2a3e] text-white' },
                  { key: 'REJECTED', label: 'Conclude / Ineligible', color: 'bg-red-500/20 text-red-400' },
                ].map(s => (
                  <button
                    key={s.key}
                    onClick={() => handleStatusChange(s.key)}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer ${
                      status === s.key
                        ? `${s.color} ring-2 ring-primary/40`
                        : 'bg-[#020e21] text-[#c2c6d6] hover:bg-[#18283e] border border-[#1b304c]'
                    }`}
                  >
                    <span>{s.label}</span>
                    {status === s.key && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </button>
                ))}
              </div>

              <Link
                to={`/company/interviews/schedule?studentId=${campusId}&name=${encodeURIComponent(candidateName)}`}
                className="w-full py-2.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md mb-2 cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>Schedule Interview Session</span>
              </Link>
            </div>

            {/* Recruiter Private Notes */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2">
                Recruiter Private Notes
              </h3>
              <textarea
                rows={3}
                value={recruiterNotes}
                onChange={e => setRecruiterNotes(e.target.value)}
                placeholder="Add private evaluation notes here..."
                className="w-full p-2.5 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs leading-relaxed resize-none focus:outline-none focus:border-primary mb-2"
              />
              <button
                onClick={() => triggerToast('Recruiter notes saved locally.')}
                className="w-full py-2 rounded bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Notes</span>
              </button>
            </div>

            {/* Placement Office Contact */}
            <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] text-xs text-[#8c909f]">
              <span className="font-bold text-white block mb-0.5">SISTec TPO Office</span>
              <p>Dr. M. Roy · placement-cell@apex.edu</p>
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
