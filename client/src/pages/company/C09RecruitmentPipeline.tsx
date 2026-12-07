import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  MoreVertical,
  CheckCircle2,
  Calendar,
  Building2,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { useStudentProfile } from '../../data/studentProfileData';
import { useApplications, ApplicationItem, updateApplicationStatusOnServer } from '../../data/applicationsData';

interface PipelineCandidate {
  id: string;
  name: string;
  campusId: string;
  role: string;
  matchScore: number;
  stage: 'APPLIED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'INTERVIEW' | 'SELECTED';
  appliedDate: string;
  originalApp: ApplicationItem;
}

export const C09RecruitmentPipeline: React.FC = () => {
  const { profile: studentProfile } = useStudentProfile();
  const { applications, addOrUpdate } = useApplications('COMPANY');
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const cohortApplicantMeta = [
    {
      studentId: studentProfile.studentId || '2022CS045',
      name: studentProfile.fullName || 'Shikhaa Nagar',
      campusId: studentProfile.studentId || '2022CS045',
      role: 'Full-Stack Associate',
    },
    {
      studentId: '2022CS108',
      name: 'Priya Sharma',
      campusId: '2022CS108',
      role: 'Backend Platform Developer',
    },
    {
      studentId: '2022IT061',
      name: 'Rohan Verma',
      campusId: '2022IT061',
      role: 'UI Platform Engineer',
    },
    {
      studentId: '2022CS119',
      name: 'Ananya Iyer',
      campusId: '2022CS119',
      role: 'Applied AI & Python Engineer',
    },
    {
      studentId: '2022AI034',
      name: 'Vikram Joshi',
      campusId: '2022AI034',
      role: 'Data Pipeline Specialist',
    },
    {
      studentId: '2022EC055',
      name: 'Kavita Rao',
      campusId: '2022EC055',
      role: 'Enterprise Systems Analyst',
    },
    {
      studentId: '2022CS012',
      name: 'Aarav Patel',
      campusId: '2022CS012',
      role: 'Robotics Embedded Systems Trainee',
    },
    {
      studentId: '2022IT044',
      name: 'Sneha Kulkarni',
      campusId: '2022IT044',
      role: 'Industrial IoT Software Engineer',
    },
    {
      studentId: '2022CS088',
      name: 'Neha Gupta',
      campusId: '2022CS088',
      role: 'High-Frequency Algorithmic Analyst',
    },
    {
      studentId: '2022CS142',
      name: 'Rahul Deshmukh',
      campusId: '2022CS142',
      role: 'Full-Stack Associate',
    },
    {
      studentId: '2022CS014',
      name: 'Aditya Nair',
      campusId: '2022CS014',
      role: 'Enterprise SQL & Financial Systems Analyst',
    },
    {
      studentId: '2022CS089',
      name: 'Meera Krishnan',
      campusId: '2022CS089',
      role: 'Healthcare Data Modeling & Analytics Intern',
    },
    {
      studentId: '2022IT044',
      name: 'Karan Malhotra',
      campusId: '2022IT044',
      role: 'Distributed Systems & Microservices Trainee',
    },
    {
      studentId: '2022AI051',
      name: 'Divya Sen',
      campusId: '2022AI051',
      role: 'Cloud Infrastructure & AI Platform Associate',
    },
    {
      studentId: '2022CS132',
      name: 'Arjun Singhania',
      campusId: '2022CS132',
      role: 'Trading Infrastructure Software Engineer',
    },
    {
      studentId: '2022IT018',
      name: 'Pooja Hegde',
      campusId: '2022IT018',
      role: 'Embedded Firmware Verification Intern',
    },
    {
      studentId: '2022EC063',
      name: 'Tanmay Bhatia',
      campusId: '2022EC063',
      role: 'Cloud Device Telemetry Associate',
    },
    {
      studentId: '2022CS091',
      name: 'Ishita Banerjee',
      campusId: '2022CS091',
      role: 'Data Platform Web Applications Engineer',
    },
    {
      studentId: '2022AI022',
      name: 'Siddharth Mehta',
      campusId: '2022AI022',
      role: 'Applied NLP & LLM Systems Trainee',
    },
    {
      studentId: '2022CS104',
      name: 'Ritu Choudhary',
      campusId: '2022CS104',
      role: 'Network Infrastructure & Cyber Defense Trainee',
    },
  ];

  // Derive candidate pipeline items dynamically from live applications store
  const candidates: PipelineCandidate[] = applications.map((app, index) => {
    const meta = cohortApplicantMeta[index % cohortApplicantMeta.length];
    const candidateName = app.studentName || meta.name;
    const campusId = app.studentRoll || meta.campusId;
    const isInterview = app.status === 'INTERVIEW';
    const isOffer =
      app.statusLabel?.toLowerCase().includes('offer') ||
      app.statusLabel?.toLowerCase().includes('selected');
    const isShortlisted = app.statusLabel?.toLowerCase().includes('shortlist');
    const isApplied =
      app.status === 'SUBMITTED' ||
      app.statusLabel?.toLowerCase().includes('dispatched') ||
      app.statusLabel?.toLowerCase().includes('received');

    const stage: PipelineCandidate['stage'] = isOffer
      ? 'SELECTED'
      : isInterview
      ? 'INTERVIEW'
      : isShortlisted
      ? 'SHORTLISTED'
      : isApplied
      ? 'APPLIED'
      : 'UNDER_REVIEW';

    return {
      id: app.id,
      name: candidateName,
      campusId,
      role: app.roleTitle || meta.role,
      matchScore: app.matchScore || (86 - (index % 10) * 3),
      stage,
      appliedDate: app.appliedDate || `Oct 0${Math.min(9, index * 3 + 2)}`,
      originalApp: app,
    };
  });

  const stages: { key: PipelineCandidate['stage']; title: string; color: string }[] = [
    { key: 'APPLIED', title: 'Applied (Dispatched)', color: 'text-[#8c909f]' },
    { key: 'UNDER_REVIEW', title: 'In Review (TPO/Dean)', color: 'text-tertiary' },
    { key: 'SHORTLISTED', title: 'Shortlisted', color: 'text-secondary' },
    { key: 'INTERVIEW', title: 'Interview Scheduled', color: 'text-primary' },
    { key: 'SELECTED', title: 'Selected / Offer', color: 'text-emerald-400' },
  ];

  const moveCandidate = (candidateId: string, direction: 'prev' | 'next') => {
    const targetCandidate = candidates.find(c => c.id === candidateId || c.campusId === candidateId);
    if (!targetCandidate) return;

    const stageKeys: PipelineCandidate['stage'][] = [
      'APPLIED',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW',
      'SELECTED',
    ];
    const currentIdx = stageKeys.indexOf(targetCandidate.stage);
    const nextIdx =
      direction === 'next'
        ? Math.min(currentIdx + 1, stageKeys.length - 1)
        : Math.max(currentIdx - 1, 0);
    const newStage = stageKeys[nextIdx];

    const newStatus =
      newStage === 'INTERVIEW' || newStage === 'SELECTED'
        ? 'INTERVIEW'
        : newStage === 'APPLIED'
        ? 'SUBMITTED'
        : 'UNDER_REVIEW';

    const newLabel =
      newStage === 'INTERVIEW'
        ? 'Interview Scheduled'
        : newStage === 'SELECTED'
        ? 'Offer Selected'
        : newStage === 'SHORTLISTED'
        ? 'Shortlisted'
        : newStage === 'APPLIED'
        ? 'Application Received'
        : 'Under Review';

    addOrUpdate({
      ...targetCandidate.originalApp,
      status: newStatus,
      statusLabel: newLabel,
    });
    updateApplicationStatusOnServer(targetCandidate.originalApp.id, newStage);
    triggerToast(`Moved ${targetCandidate.name} to "${newLabel}" stage`);
  };

  const filteredCandidates = candidates.filter(c => {
    if (searchQuery.trim() === '') return true;
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.campusId.toLowerCase().includes(q);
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
            <span className="text-white font-medium">Recruitment Pipeline (Kanban)</span>
          </div>

          <Link
            to="/company/applicants"
            className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all"
          >
            Table Directory View
          </Link>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Recruitment Workflow Pipeline
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Visual stage tracking for campus requisitions. Move candidate cards through milestones to sync across all portals.
            </p>
          </div>

          <div className="w-full md:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search candidate name or ID..."
              className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Kanban Board Container */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-6">
          {stages.map(st => {
            const list = filteredCandidates.filter(c => c.stage === st.key);
            return (
              <div
                key={st.key}
                className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col min-w-[220px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1b304c]/60">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        st.key === 'INTERVIEW'
                          ? 'bg-primary'
                          : st.key === 'SHORTLISTED'
                          ? 'bg-secondary'
                          : st.key === 'SELECTED'
                          ? 'bg-emerald-400'
                          : 'bg-[#8c909f]'
                      }`}
                    ></span>
                    <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      {st.title}
                    </h2>
                  </div>
                  <span className="text-xs font-bold text-white font-mono bg-[#020e21] px-2 py-0.5 rounded border border-[#1b304c]">
                    {list.length}
                  </span>
                </div>

                {/* Candidate Cards in Column */}
                <div className="space-y-3 flex-1">
                  {list.map(c => (
                    <div
                      key={c.id}
                      className="bg-[#020e21] p-3.5 rounded-lg border border-[#1b304c] shadow-md hover:border-primary/50 transition-all space-y-2 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/company/candidates/${c.campusId}`}
                            className="text-xs font-bold text-white hover:text-primary transition-colors block"
                          >
                            {c.name}
                          </Link>
                          <span className="text-[10px] text-[#8c909f] font-mono">{c.campusId}</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] font-bold font-mono">
                          {c.matchScore}%
                        </span>
                      </div>

                      <div className="text-[11px] text-[#c2c6d6] flex justify-between items-center pt-1 border-t border-[#1b304c]/40">
                        <span>Applied {c.appliedDate}</span>
                        {/* Quick Move Buttons */}
                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                          {st.key !== 'APPLIED' && (
                            <button
                              onClick={() => moveCandidate(c.id, 'prev')}
                              className="p-1 rounded bg-[#132033] hover:bg-[#1d2a3e] text-[#8c909f] hover:text-white cursor-pointer transition-colors"
                              title="Move Previous Stage"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                          )}
                          {st.key !== 'SELECTED' && (
                            <button
                              onClick={() => moveCandidate(c.id, 'next')}
                              className="p-1 rounded bg-[#132033] hover:bg-[#1d2a3e] text-[#8c909f] hover:text-white cursor-pointer transition-colors"
                              title="Move Next Stage"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {list.length === 0 && (
                    <div className="p-4 rounded-lg bg-[#0e1c2f]/40 border border-dashed border-[#1b304c] text-center text-[11px] text-[#8c909f]">
                      No candidates in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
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
