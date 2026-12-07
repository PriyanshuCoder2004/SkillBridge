import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  GraduationCap,
  Sparkles,
  Calendar,
  MapPin,
  DollarSign,
  ChevronRight,
  ShieldCheck,
  X,
  ExternalLink,
  RotateCcw,
  UserCheck,
  Award,
  Video
} from 'lucide-react';
import { useApplications, ApplicationItem } from '../../data/applicationsData';
import { AIQuestionDraftingView } from '../../components/admin/AIQuestionDraftingView';

export const AD05ApplicationLedger: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get('status') || 'ALL';

  const { applications, setClearance, resetApplications } = useApplications('COLLEGE_ADMIN');

  const viewParam = searchParams.get('view') || searchParams.get('tab');
  const initialMainView = viewParam === 'ai' || viewParam === 'ai_question_drafter' ? 'ai_question_drafter' : 'dossiers';
  const [mainView, setMainView] = useState<'dossiers' | 'ai_question_drafter'>(initialMainView);

  React.useEffect(() => {
    const v = searchParams.get('view') || searchParams.get('tab');
    if (v === 'ai' || v === 'ai_question_drafter') {
      setMainView('ai_question_drafter');
    } else if (v === 'dossiers') {
      setMainView('dossiers');
    }
  }, [searchParams]);

  const handleViewChange = (view: 'dossiers' | 'ai_question_drafter') => {
    setMainView(view);
    if (view === 'ai_question_drafter') {
      searchParams.set('view', 'ai_question_drafter');
    } else {
      searchParams.delete('view');
    }
    setSearchParams(searchParams, { replace: true });
  };

  // Auto-upgrade if browser localStorage held older subset of applications
  React.useEffect(() => {
    if (applications.length < 20 && applications.length > 0) {
      resetApplications();
    }
  }, [applications.length]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string>(filterParam);
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [tpoNoteInput, setTpoNoteInput] = useState('');

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const totalDossiers = applications.length;
  const underReviewCount = applications.filter(
    (a) => a.status === 'UNDER_REVIEW' || a.statusLabel?.toLowerCase().includes('review')
  ).length;
  const shortlistedCount = applications.filter((a) =>
    a.statusLabel?.toLowerCase().includes('shortlist')
  ).length;
  const interviewCount = applications.filter(
    (a) => a.status === 'INTERVIEW' || !!a.interviewDetails
  ).length;
  const submittedCount = applications.filter(
    (a) => a.status === 'SUBMITTED' || a.statusLabel?.toLowerCase().includes('submit')
  ).length;
  const clearedCount = applications.filter((a) => a.tpoClearance === 'CLEARED').length;
  const pendingClearanceCount = applications.filter((a) => a.tpoClearance !== 'CLEARED').length;

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'ALL') {
      searchParams.delete('status');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ status: tab }, { replace: true });
    }
  };

  const handleOpenDossier = (app: ApplicationItem) => {
    setSelectedApp(app);
    setTpoNoteInput(app.tpoRemarks || '');
  };

  const handleSaveClearance = (clearance: 'CLEARED' | 'PENDING' | 'FLAGGED') => {
    if (!selectedApp) return;
    setClearance(selectedApp.id, clearance, tpoNoteInput.trim() || undefined);
    setSelectedApp({
      ...selectedApp,
      tpoClearance: clearance,
      tpoRemarks: tpoNoteInput.trim() || selectedApp.tpoRemarks,
    });
    triggerToast(
      clearance === 'CLEARED'
        ? `TPO Institutional Clearance granted for ${selectedApp.studentName || 'candidate'}!`
        : `Dossier updated to ${clearance}.`
    );
  };

  const filteredApps = applications.filter((app) => {
    if (activeTab === 'UNDER_REVIEW' && app.status !== 'UNDER_REVIEW') return false;
    if (activeTab === 'SHORTLISTED' && !app.statusLabel?.toLowerCase().includes('shortlist')) return false;
    if (activeTab === 'INTERVIEW' && app.status !== 'INTERVIEW' && !app.interviewDetails) return false;
    if (activeTab === 'SUBMITTED' && app.status !== 'SUBMITTED') return false;
    if (activeTab === 'PENDING_CLEARANCE' && app.tpoClearance === 'CLEARED') return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchStudent = (app.studentName || '').toLowerCase().includes(q);
      const matchRoll = (app.studentRoll || '').toLowerCase().includes(q);
      const matchCompany = (app.companyName || '').toLowerCase().includes(q);
      const matchRole = (app.roleTitle || '').toLowerCase().includes(q);
      const matchRef = (app.refNumber || '').toLowerCase().includes(q);
      return matchStudent || matchRoll || matchCompany || matchRole || matchRef;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">
              COLLEGE ADMIN
            </span>
            <span>TPO Placement Application Ledger &amp; Student Dossier Registry · Sagar Institute Of Science & Technology</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-[#4fdbc8] font-semibold">{totalDossiers} Total Dossiers</span>
            {pendingClearanceCount > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                {pendingClearanceCount} Awaiting TPO Clearance
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/admin/dashboard" className="hover:text-primary transition-colors">
              College Admin Console
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Placement Applications Ledger</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                resetApplications();
                triggerToast('Applications ledger resynced with all cohort placements.');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-slate-300 hover:text-white hover:border-slate-400 font-medium text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Resync initial cohort applications"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#4fdbc8]" />
              <span>Resync Ledger</span>
            </button>
            <Link
              to="/admin/dashboard"
              className="px-3.5 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Title & Scope Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              TPO Campus Placement Application Ledger
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1 max-w-3xl">
              Official institutional audit registry of student application dossiers dispatched to corporate recruiters. Tracks prerequisite verifications, interview scheduling milestones, and institutional TPO clearances across departments.
            </p>
          </div>
        </div>

        {/* Phase 6 Primary View Switcher */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#1b304c] pb-3">
          <button
            onClick={() => handleViewChange('dossiers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              mainView === 'dossiers'
                ? 'bg-primary text-black shadow-md'
                : 'bg-[#091e3d] text-slate-300 hover:bg-[#132c52] border border-[#1b304c]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Placement Application Dossiers ({totalDossiers})</span>
          </button>

          <button
            onClick={() => handleViewChange('ai_question_drafter')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              mainView === 'ai_question_drafter'
                ? 'bg-gradient-to-r from-[#2563eb] to-[#4fdbc8] text-white shadow-lg shadow-teal-500/20'
                : 'bg-[#091e3d] text-slate-300 hover:bg-[#132c52] border border-[#1b304c]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
            <span>AI Question Drafting & Review Queue</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/30 text-purple-200 border border-purple-400/30 font-mono">
              Phase 6
            </span>
          </button>
        </div>

        {mainView === 'ai_question_drafter' ? (
          <AIQuestionDraftingView />
        ) : (
          <>
            {/* 5 Grounded KPI Metric Cards */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Dossiers</span>
            <div className="mt-2 text-2xl font-bold font-display text-white">{totalDossiers}</div>
            <span className="text-[11px] text-[#4fdbc8] mt-1 font-mono">100% Tracked Active</span>
          </div>

          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Under Review</span>
            <div className="mt-2 text-2xl font-bold font-display text-white">{underReviewCount}</div>
            <span className="text-[11px] text-slate-400 mt-1 font-mono">Recruiter Evaluation</span>
          </div>

          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Shortlisted</span>
            <div className="mt-2 text-2xl font-bold font-display text-amber-300">{shortlistedCount}</div>
            <span className="text-[11px] text-amber-300/80 mt-1 font-mono">Cleared Screening</span>
          </div>

          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Interviews</span>
            <div className="mt-2 text-2xl font-bold font-display text-[#4fdbc8]">{interviewCount}</div>
            <span className="text-[11px] text-[#4fdbc8] mt-1 font-mono">Scheduled Rounds</span>
          </div>

          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">TPO Cleared</span>
            <div className="mt-2 text-2xl font-bold font-display text-emerald-400">{clearedCount}</div>
            <span className="text-[11px] text-slate-400 mt-1 font-mono">
              {pendingClearanceCount} Pending Advisory
            </span>
          </div>
        </section>

        {/* Toolbar & Filter Tabs */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: 'All Dossiers', count: totalDossiers },
              { key: 'UNDER_REVIEW', label: 'Under Review', count: underReviewCount },
              { key: 'SHORTLISTED', label: 'Shortlisted', count: shortlistedCount },
              { key: 'INTERVIEW', label: 'Interviews', count: interviewCount },
              { key: 'PENDING_CLEARANCE', label: 'Needs TPO Clearance', count: pendingClearanceCount },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-primary text-black font-bold'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#020e21] text-[10px] font-mono">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate, roll, company, or role..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Applications Ledger Table */}
        <div className="bg-[#132033] rounded-2xl border border-[#1b304c] shadow-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0e1c2f] text-[#8c909f] font-mono uppercase text-[10px] border-b border-[#1b304c]">
              <tr>
                <th className="p-4">Candidate &amp; Enrolment</th>
                <th className="p-4">Target Organization &amp; Role</th>
                <th className="p-4">Diagnostic Fit</th>
                <th className="p-4">Pipeline Status</th>
                <th className="p-4">TPO Institutional Clearance</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b304c]/60 text-slate-200">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-[#16253b] transition-colors">
                  {/* Candidate */}
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center font-display text-xs shrink-0">
                        {(app.studentName || 'S')
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold text-white block text-sm">{app.studentName || 'Student Candidate'}</span>
                        <span className="text-[#8c909f] font-mono text-[11px]">
                          {app.studentRoll || '2022CS045'} · CGPA {app.studentCgpa || 7.8}
                        </span>
                        <span className="text-slate-400 text-[10px] block truncate max-w-[200px]">
                          {app.studentDept || 'Computer Science & Engineering'}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Company & Role */}
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-[#020e21] text-secondary font-mono text-[10px] font-bold border border-secondary/30">
                        {app.companyInitials}
                      </span>
                      <span className="text-white font-semibold text-xs">{app.companyName}</span>
                    </div>
                    <span className="text-slate-300 font-medium block text-xs mt-0.5">
                      {app.roleTitle}
                    </span>
                    <span className="text-[#8c909f] font-mono text-[10px] block mt-0.5">
                      {app.type} · {app.compensation}
                    </span>
                  </td>

                  {/* Diagnostic Match */}
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                          app.fitScore >= 85
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : app.fitScore >= 75
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {app.fitScore}% Fit
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1 line-clamp-1 max-w-[220px]" title={app.matchDetails}>
                      {app.matchDetails}
                    </span>
                  </td>

                  {/* Status & Next Step */}
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                        app.status === 'INTERVIEW'
                          ? 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]'
                          : app.statusLabel?.toLowerCase().includes('shortlist')
                          ? 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]'
                          : 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]'
                      }`}
                    >
                      {app.statusLabel || app.status}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-1 truncate max-w-[200px]" title={app.nextStepTitle}>
                      {app.nextStepTitle}
                    </span>
                    {app.interviewDetails && (
                      <span className="text-[10px] text-[#4fdbc8] font-mono flex items-center gap-1 mt-0.5">
                        <Video className="w-3 h-3" />
                        {app.interviewDetails.date} ({app.interviewDetails.time})
                      </span>
                    )}
                  </td>

                  {/* TPO Clearance */}
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      {app.tpoClearance === 'CLEARED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Cleared by TPO
                        </span>
                      ) : app.tpoClearance === 'FLAGGED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-[10px] font-semibold">
                          <AlertTriangle className="w-3 h-3 text-red-400" />
                          Academic Flag
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-semibold">
                          <Clock className="w-3 h-3 text-amber-400" />
                          Pending Review
                        </span>
                      )}
                    </div>
                    {app.tpoRemarks && (
                      <span className="text-[10px] text-slate-400 block mt-1 truncate max-w-[190px]" title={app.tpoRemarks}>
                        Note: {app.tpoRemarks}
                      </span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenDossier(app)}
                      className="px-3 py-1 rounded-lg bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-black font-semibold text-xs transition-all cursor-pointer"
                    >
                      Inspect Dossier
                    </button>
                  </td>
                </tr>
              ))}

              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No application dossiers found matching the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </>
    )}
  </div>

      {/* DOSSIER INSPECTION & TPO CLEARANCE MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h3 className="text-base font-bold text-white font-display">
                  Placement Candidate Dossier · Ref: {selectedApp.refNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="text-[#8c909f] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Candidate & Opportunity Summary Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0e1c2f] p-4 rounded-xl border border-[#1e334d]">
              <div>
                <span className="text-[10px] font-mono text-[#8c909f] uppercase tracking-wider">Candidate Details</span>
                <div className="text-white font-bold text-base mt-0.5">{selectedApp.studentName}</div>
                <div className="text-xs text-slate-300 font-mono mt-0.5">
                  Roll: {selectedApp.studentRoll} · CGPA {selectedApp.studentCgpa}
                </div>
                <div className="text-xs text-slate-400 mt-1">{selectedApp.studentDept}</div>
                {selectedApp.topSkills && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedApp.topSkills.map((s, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-[#132033] text-secondary text-[10px] font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono text-[#8c909f] uppercase tracking-wider">Target Opportunity</span>
                <div className="text-white font-bold text-base mt-0.5">{selectedApp.companyName}</div>
                <div className="text-xs text-primary font-medium mt-0.5">{selectedApp.roleTitle}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {selectedApp.type} · {selectedApp.compensation}
                </div>
                <div className="text-xs text-slate-400">{selectedApp.location}</div>
                <div className="mt-2 text-xs font-mono text-emerald-400">
                  Diagnostic Correlation: {selectedApp.fitScore}% Match
                </div>
              </div>
            </div>

            {/* Interview Milestone Details (if scheduled) */}
            {selectedApp.interviewDetails && (
              <div className="bg-[#0e2749]/50 border border-[#1d4ed8]/50 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#93c5fd]">
                  <Video className="w-4 h-4 text-cyan-400" />
                  <span>Scheduled Campus Interview Round</span>
                </div>
                <div className="text-xs text-slate-200">
                  <strong>Date &amp; Time:</strong> {selectedApp.interviewDetails.date} at {selectedApp.interviewDetails.time}
                </div>
                <div className="text-xs text-slate-400">
                  <strong>Interview Venue:</strong> {selectedApp.interviewDetails.location}
                </div>
              </div>
            )}

            {/* Stages & Audit Trail */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-[#8c909f] uppercase tracking-wider block">
                Verification &amp; Pipeline Audit Stages
              </span>
              <div className="space-y-2">
                {selectedApp.stages.map((st, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                      st.completed
                        ? 'bg-[#0e1c2f] border-emerald-500/30 text-slate-200'
                        : st.current
                        ? 'bg-primary/10 border-primary/40 text-white'
                        : 'bg-[#0a1524] border-[#1b304c] text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="font-semibold flex items-center gap-1.5">
                        {st.completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-primary" />
                        )}
                        <span>{st.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{st.desc}</div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">{st.date}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* TPO Institutional Clearance Override */}
            <div className="bg-[#0e1c2f] p-4 rounded-xl border border-[#1e334d] space-y-3">
              <span className="text-[10px] font-mono text-primary uppercase tracking-wider block font-bold">
                TPO Institutional Clearance Action
              </span>
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  Advisory Notes / Verification Remarks:
                </label>
                <input
                  type="text"
                  value={tpoNoteInput}
                  onChange={(e) => setTpoNoteInput(e.target.value)}
                  placeholder="e.g. Verified zero active backlogs; credits endorsed by faculty advisor."
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1b304c]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveClearance('CLEARED')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/20"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Grant TPO Clearance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveClearance('FLAGGED')}
                    className="px-3 py-1.5 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300 hover:bg-red-900/50 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Flag for Department Review</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-slate-300 text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
