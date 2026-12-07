import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Sparkles,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  SlidersHorizontal,
  ChevronRight,
  XCircle,
  Video
} from 'lucide-react';
import { useStudentProfile } from '../../data/studentProfileData';
import { useApplications, updateApplicationStatusOnServer } from '../../data/applicationsData';

interface CandidateApplicant {
  id: string;
  studentId: string;
  name: string;
  campusId: string;
  program: string;
  cgpa: number;
  matchScore: number;
  status: 'SHORTLISTED' | 'INTERVIEW' | 'UNDER_REVIEW' | 'REJECTED';
  statusLabel: string;
  appliedDate: string;
  disclosedSummary: string;
  topSkills: string[];
}

export const C06ApplicantScreeningDirectory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const stageParam = searchParams.get('stage') as any;

  const { profile: studentProfile } = useStudentProfile();
  const { applications, addOrUpdate } = useApplications('COMPANY');

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | 'SHORTLISTED' | 'INTERVIEW' | 'UNDER_REVIEW' | 'REJECTED'>(
    stageParam === 'UNDER_REVIEW' || stageParam === 'INTERVIEW' || stageParam === 'SHORTLISTED' || stageParam === 'REJECTED'
      ? stageParam
      : 'ALL'
  );
  const [sortBy, setSortBy] = useState<'match' | 'date'>('match');

  useEffect(() => {
    if (stageParam && ['UNDER_REVIEW', 'INTERVIEW', 'SHORTLISTED', 'REJECTED'].includes(stageParam)) {
      setStageFilter(stageParam);
    }
  }, [stageParam]);

  const cohortApplicantMeta = [
    {
      studentId: studentProfile.studentId || '2022CS045',
      name: studentProfile.fullName || 'Shikhaa Nagar',
      campusId: studentProfile.studentId || '2022CS045',
      program: `${studentProfile.department || 'Computer Science & Engineering'} (${studentProfile.academicYear || '3rd Year B.Tech'})`,
      cgpa: studentProfile.cgpa || 7.8,
      resume: 'shikhaa_nagar_placement_resume.pdf',
      topSkills: ['React.js (73%)', 'SQL Schema (88%)', 'Node.js (76%)', 'Git & Docker'],
    },
    {
      studentId: '2022CS108',
      name: 'Priya Sharma',
      campusId: '2022CS108',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 8.2,
      resume: 'priya_sharma_academic_cv.pdf',
      topSkills: ['React.js (86%)', 'TypeScript (82%)', 'SQL (85%)', 'System Design'],
    },
    {
      studentId: '2022IT061',
      name: 'Rohan Verma',
      campusId: '2022IT061',
      program: 'Information Technology (3rd Year B.Tech)',
      cgpa: 7.4,
      resume: 'rohan_verma_portfolio_resume.pdf',
      topSkills: ['Node.js (78%)', 'SQL (75%)', 'Docker (70%)', 'Express'],
    },
    {
      studentId: '2022CS119',
      name: 'Ananya Iyer',
      campusId: '2022CS119',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      cgpa: 7.1,
      resume: 'ananya_iyer_resume_final.pdf',
      topSkills: ['React.js (70%)', 'CSS/Tailwind (80%)', 'JavaScript', 'REST APIs'],
    },
    {
      studentId: '2022AI034',
      name: 'Vikram Joshi',
      campusId: '2022AI034',
      program: 'Artificial Intelligence & Data Science (4th Year B.Tech)',
      cgpa: 8.0,
      resume: 'vikram_joshi_data_cv.pdf',
      topSkills: ['Python (85%)', 'PostgreSQL (82%)', 'PyTorch (75%)', 'Data Pipelines'],
    },
    {
      studentId: '2022EC055',
      name: 'Kavita Rao',
      campusId: '2022EC055',
      program: 'Electronics & Communication (4th Year B.Tech)',
      cgpa: 7.9,
      resume: 'kavita_rao_engineering_resume.pdf',
      topSkills: ['Embedded C (80%)', 'IoT Systems (78%)', 'Git (82%)', 'Microcontrollers'],
    },
    {
      studentId: '2022CS012',
      name: 'Aarav Patel',
      campusId: '2022CS012',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      cgpa: 7.6,
      resume: 'aarav_patel_robotics_cv.pdf',
      topSkills: ['C++ (82%)', 'ROS 2', 'Embedded Linux', 'RTOS'],
    },
    {
      studentId: '2022IT044',
      name: 'Sneha Kulkarni',
      campusId: '2022IT044',
      program: 'Information Technology (4th Year B.Tech)',
      cgpa: 8.1,
      resume: 'sneha_kulkarni_telemetry_cv.pdf',
      topSkills: ['Python (84%)', 'MQTT & Telemetry', 'Docker', 'Linux'],
    },
    {
      studentId: '2022CS088',
      name: 'Neha Gupta',
      campusId: '2022CS088',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 8.5,
      resume: 'neha_gupta_quant_ai_resume.pdf',
      topSkills: ['Python ML (92%)', 'PyTorch & CUDA', 'Vector DBs (90%)', 'Algorithms'],
    },
    {
      studentId: '2022CS142',
      name: 'Rahul Deshmukh',
      campusId: '2022CS142',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      cgpa: 7.5,
      resume: 'rahul_deshmukh_fullstack_cv.pdf',
      topSkills: ['React.js (72%)', 'Python & Flask (78%)', 'PostgreSQL (74%)', 'Docker'],
    },
    {
      studentId: '2022CS014',
      name: 'Aditya Nair',
      campusId: '2022CS014',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 8.3,
      resume: 'aditya_nair_fintech_cv.pdf',
      topSkills: ['SQL Database Tuning (88%)', 'ACID Transactions', 'Node.js (76%)', 'REST APIs'],
    },
    {
      studentId: '2022CS089',
      name: 'Meera Krishnan',
      campusId: '2022CS089',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 8.0,
      resume: 'meera_krishnan_health_ai.pdf',
      topSkills: ['TypeScript (82%)', 'PostgreSQL (85%)', 'HIPAA Data Standards', 'REST APIs'],
    },
    {
      studentId: '2022IT044',
      name: 'Karan Malhotra',
      campusId: '2022IT044',
      program: 'Information Technology (3rd Year B.Tech)',
      cgpa: 7.5,
      resume: 'karan_malhotra_backend_cv.pdf',
      topSkills: ['Go / Golang (78%)', 'Docker (80%)', 'PostgreSQL (76%)', 'Microservices'],
    },
    {
      studentId: '2022AI051',
      name: 'Divya Sen',
      campusId: '2022AI051',
      program: 'Artificial Intelligence & Data Science (4th Year B.Tech)',
      cgpa: 8.6,
      resume: 'divya_sen_cloud_ml.pdf',
      topSkills: ['Python & PyTorch (88%)', 'Kubernetes (82%)', 'Cloud Run', 'MLOps'],
    },
    {
      studentId: '2022CS132',
      name: 'Arjun Singhania',
      campusId: '2022CS132',
      program: 'Computer Science & Engineering (3rd Year B.Tech)',
      cgpa: 7.6,
      resume: 'arjun_singhania_quant_cv.pdf',
      topSkills: ['C++ High-Performance (84%)', 'Algorithms', 'Distributed Cache', 'Linux'],
    },
    {
      studentId: '2022IT018',
      name: 'Pooja Hegde',
      campusId: '2022IT018',
      program: 'Information Technology (3rd Year B.Tech)',
      cgpa: 7.2,
      resume: 'pooja_hegde_embedded_cv.pdf',
      topSkills: ['C / C++ (76%)', 'Linux Systems', 'Git (80%)', 'Hardware Interfaces'],
    },
    {
      studentId: '2022EC063',
      name: 'Tanmay Bhatia',
      campusId: '2022EC063',
      program: 'Electronics & Communication (3rd Year B.Tech)',
      cgpa: 6.8,
      resume: 'tanmay_bhatia_iot_resume.pdf',
      topSkills: ['IoT Sensors (72%)', 'Python Automation (65%)', 'MQTT', 'Hardware Debugging'],
    },
    {
      studentId: '2022CS091',
      name: 'Ishita Banerjee',
      campusId: '2022CS091',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 7.9,
      resume: 'ishita_banerjee_data_cv.pdf',
      topSkills: ['React.js (80%)', 'Node.js (78%)', 'SQL (82%)', 'GraphQL'],
    },
    {
      studentId: '2022AI022',
      name: 'Siddharth Mehta',
      campusId: '2022AI022',
      program: 'Artificial Intelligence & Data Science (3rd Year B.Tech)',
      cgpa: 6.7,
      resume: 'siddharth_mehta_ai_resume.pdf',
      topSkills: ['Python & PyTorch (74%)', 'Vector Search', 'NLP Pipelines', 'FastAPI'],
    },
    {
      studentId: '2022CS104',
      name: 'Ritu Choudhary',
      campusId: '2022CS104',
      program: 'Computer Science & Engineering (4th Year B.Tech)',
      cgpa: 8.2,
      resume: 'ritu_choudhary_security_cv.pdf',
      topSkills: ['Network Security (82%)', 'Linux Kernel', 'Wireshark', 'Python Scripting'],
    },
  ];

  // Derive candidate applicants dynamically from real applications store
  const candidates: CandidateApplicant[] = applications.map((app, index) => {
    const meta = cohortApplicantMeta[index % cohortApplicantMeta.length];
    const isInterview = app.status === 'INTERVIEW';
    const isShortlisted = app.statusLabel?.toLowerCase().includes('shortlist');
    const isRejected = app.status === 'NOT_SELECTED';
    const status: CandidateApplicant['status'] =
      isInterview
        ? 'INTERVIEW'
        : isRejected
        ? 'REJECTED'
        : isShortlisted
        ? 'SHORTLISTED'
        : 'UNDER_REVIEW';

    const statusLabel =
      isInterview
        ? 'Interview Scheduled'
        : isRejected
        ? 'Concluded'
        : isShortlisted
        ? 'Shortlisted'
        : 'Under Review';

    const studentName = app.studentName || meta.name;
    const studentCode = app.studentRoll || meta.studentId;
    const studentProgram = app.studentDept ? `${app.studentDept} (B.Tech)` : meta.program;
    const studentCgpa = app.studentCgpa || meta.cgpa;

    return {
      id: app.id,
      studentId: studentCode,
      name: studentName,
      campusId: studentCode,
      program: studentProgram,
      cgpa: studentCgpa,
      matchScore: app.matchScore || (86 - (index % 10) * 3),
      status,
      statusLabel,
      appliedDate: app.appliedDate || `Oct 0${Math.min(9, index * 3 + 2)}, 2026`,
      disclosedSummary: `${index === 0 && app.resumeAttached && !app.resumeAttached.toLowerCase().includes('aarav') ? app.resumeAttached : meta.resume} • Candidate Statement • Academic Standing`,
      topSkills: app.topSkills || meta.topSkills,
    };
  });

  const updateCandidateStatus = async (cId: string, newStatus: CandidateApplicant['status']) => {
    const appIndex = candidates.findIndex(c => c.id === cId || c.studentId === cId);
    if (appIndex >= 0 && applications[appIndex]) {
      const targetApp = applications[appIndex];
      const backendStatus =
        newStatus === 'INTERVIEW'
          ? 'INTERVIEW'
          : newStatus === 'REJECTED'
          ? 'REJECTED'
          : newStatus === 'SHORTLISTED'
          ? 'SHORTLISTED'
          : 'UNDER_REVIEW';

      const updatedStatus =
        newStatus === 'INTERVIEW'
          ? 'INTERVIEW'
          : newStatus === 'REJECTED'
          ? 'NOT_SELECTED'
          : newStatus === 'SHORTLISTED'
          ? 'SHORTLISTED'
          : 'UNDER_REVIEW';

      const updatedLabel =
        newStatus === 'INTERVIEW'
          ? 'Interview Scheduled'
          : newStatus === 'SHORTLISTED'
          ? 'Shortlisted'
          : newStatus === 'REJECTED'
          ? 'Concluded'
          : 'Under Review';

      addOrUpdate({
        ...targetApp,
        status: updatedStatus as any,
        statusLabel: updatedLabel,
      });

      await updateApplicationStatusOnServer(targetApp.id, backendStatus);
    }
  };

  const filtered = candidates
    .filter(c => {
      if (stageFilter !== 'ALL' && c.status !== stageFilter) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.campusId.toLowerCase().includes(q) ||
          c.program.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime();
    });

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
            <span className="text-white font-medium">Applicant Screening Directory</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/company/pipeline"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c]"
            >
              Kanban View
            </Link>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Candidate Screening &amp; Match Rankings
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Junior Full-Stack Software Engineer (Intern to Associate) • Requisition REF: SB-2026-DS-0921
            </p>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c]">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              Total Applicants
            </span>
            <span className="text-2xl font-bold text-white font-mono mt-1 block">
              {candidates.length}
            </span>
          </div>
          <div className="bg-[#132033] p-4 rounded-xl border border-secondary/30">
            <span className="text-[10px] font-bold text-secondary uppercase font-mono block">
              Shortlisted
            </span>
            <span className="text-2xl font-bold text-secondary font-mono mt-1 block">
              {candidates.filter(c => c.status === 'SHORTLISTED').length}
            </span>
          </div>
          <div className="bg-[#132033] p-4 rounded-xl border border-primary/30">
            <span className="text-[10px] font-bold text-primary uppercase font-mono block">
              Interviews
            </span>
            <span className="text-2xl font-bold text-primary font-mono mt-1 block">
              {candidates.filter(c => c.status === 'INTERVIEW').length}
            </span>
          </div>
          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c]">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              In Review
            </span>
            <span className="text-2xl font-bold text-tertiary font-mono mt-1 block">
              {candidates.filter(c => c.status === 'UNDER_REVIEW').length}
            </span>
          </div>
          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c]">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              Concluded
            </span>
            <span className="text-2xl font-bold text-red-400 font-mono mt-1 block">
              {candidates.filter(c => c.status === 'REJECTED').length}
            </span>
          </div>
        </div>

        {/* DPDP Consent Banner */}
        <div className="mb-6 p-4 rounded-xl bg-[#0e1c2f] border border-secondary/30 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
          <div className="text-xs">
            <strong className="block text-sm font-bold text-white">
              Candidate Materials &amp; Application Consent (DPDP Act 2023)
            </strong>
            <p className="text-[#c2c6d6] mt-0.5">
              Candidate materials and contact information are visible to recruiters only after students submit an application and explicitly consent to share them for this specific opportunity. Institutional transcripts and private records are never shared by default.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 mb-6 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search candidate name or ID (e.g. Shikhaa, 2022CS045)..."
              className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-1 bg-[#020e21] p-1 rounded-lg border border-[#1b304c]">
              {(['ALL', 'SHORTLISTED', 'INTERVIEW', 'UNDER_REVIEW', 'REJECTED'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setStageFilter(tab)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                    stageFilter === tab ? 'bg-primary text-black' : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                  }`}
                >
                  {tab === 'ALL'
                    ? 'All'
                    : tab === 'SHORTLISTED'
                    ? 'Shortlisted'
                    : tab === 'INTERVIEW'
                    ? 'Interview'
                    : tab === 'UNDER_REVIEW'
                    ? 'Review'
                    : 'Concluded'}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="match">Match Score (Highest)</option>
              <option value="date">Applied Date (Newest)</option>
            </select>
          </div>
        </div>

        {/* Candidate Feed Table / Cards */}
        <div className="space-y-4">
          {filtered.map((c, idx) => (
            <div
              key={c.id}
              className="bg-[#132033] rounded-xl p-5 border border-[#1b304c] shadow-lg hover:border-primary/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 rounded-xl bg-[#020e21] border border-[#1b304c] flex items-center justify-center font-display text-lg font-bold text-primary shrink-0">
                  #{idx + 1}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white font-display">{c.name}</h3>
                    <span className="text-xs text-[#8c909f] font-mono">({c.campusId})</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                        c.status === 'INTERVIEW'
                          ? 'bg-primary/15 text-primary border border-primary/30'
                          : c.status === 'SHORTLISTED'
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : c.status === 'REJECTED'
                          ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                          : 'bg-tertiary/15 text-tertiary border border-tertiary/30'
                      }`}
                    >
                      {c.statusLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 text-xs text-[#c2c6d6]">
                    <span>{c.program}</span>
                    <span>•</span>
                    <span>CGPA: <strong className="text-white">{c.cgpa} / 10.0</strong></span>
                    <span>•</span>
                    <span>Applied: {c.appliedDate}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {c.topSkills.map((sk, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 rounded bg-[#020e21] text-secondary text-[11px] font-mono border border-secondary/20"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-[#8c909f] pt-1">
                    Disclosed: {c.disclosedSummary}
                  </p>
                </div>
              </div>

              {/* Match Score Badge & Actions */}
              <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-end justify-between gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#1b304c]">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/25 text-secondary text-xs font-bold font-mono">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                  <span>{c.matchScore}% Fit Score</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/company/candidates/${c.studentId}`}
                    className="px-3.5 py-1.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1"
                  >
                    <span>Review Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  {c.status !== 'SHORTLISTED' && c.status !== 'INTERVIEW' && (
                    <button
                      type="button"
                      onClick={() => updateCandidateStatus(c.id, 'SHORTLISTED')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-secondary text-xs font-semibold border border-secondary/30 transition-all cursor-pointer"
                      title="Shortlist Candidate"
                    >
                      Shortlist
                    </button>
                  )}

                  <Link
                    to={`/company/interviews/schedule?studentId=${c.studentId}&name=${encodeURIComponent(c.name)}`}
                    className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1"
                    title="Schedule Interview"
                  >
                    <Video className="w-3.5 h-3.5 text-secondary" />
                    <span className="hidden sm:inline">Schedule</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
