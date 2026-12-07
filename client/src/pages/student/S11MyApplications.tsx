import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileText,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Download,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  Building2,
  ShieldCheck,
  Video,
  X
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { ApplicationItem, useApplications, syncApplicationsFromBackend } from '../../data/applicationsData';
import { useStudentProfile } from '../../data/studentProfileData';

export const S11MyApplications: React.FC = () => {
  const [searchParams] = useSearchParams();
  const requestedApp = searchParams.get('app');
  const { profile: studentProfile } = useStudentProfile();

  const { applications, addOrUpdate } = useApplications('STUDENT');

  // Review state switcher
  const [designState, setDesignState] = useState<'default' | 'alert' | 'skeleton' | 'empty'>('default');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'INTERVIEW' | 'UNDER_REVIEW' | 'SUBMITTED' | 'NOT_SELECTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string>(requestedApp || (applications[0]?.id || 'datascaling'));
  const [showSpecModal, setShowSpecModal] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  useEffect(() => {
    const appQuery = searchParams.get('app');
    if (appQuery) {
      setSelectedAppId(appQuery);
    }
  }, [searchParams]);

  // Active selected application object
  const activeApp = applications.find(a => a.id === selectedAppId || a.oppId === selectedAppId) || applications[0];

  // Filter application cards
  const filteredApps = applications.filter(a => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        a.companyName.toLowerCase().includes(q) ||
        a.roleTitle.toLowerCase().includes(q) ||
        a.refNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleWithdraw = async () => {
    try {
      await apiClient.post(`/applications/${activeApp.id}/withdraw`);
      await syncApplicationsFromBackend('STUDENT');
    } catch (e) {
      console.log('Withdraw err:', e);
    }
    if (activeApp) {
      addOrUpdate({
        ...activeApp,
        status: 'NOT_SELECTED',
        statusLabel: 'Application Withdrawn (Candidate Requested)',
        statusBadgeColor: 'bg-[#450a0a]/80 border-[#991b1b] text-[#fca5a5]',
      });
    }
    setShowWithdrawConfirm(false);
    setWithdrawSuccess(true);
    setTimeout(() => setWithdrawSuccess(false), 4000);
  };

  const downloadReceipt = () => {
    const text = `SKILLBRIDGE CAMPUS RECRUITMENT APPLICATION RECEIPT
---------------------------------------------------------
Application Ref: ${activeApp.refNumber}
Candidate: ${studentProfile.fullName} (${studentProfile.studentId})
Institution: Sagar Institute Of Science & Technology
Target Role: ${activeApp.roleTitle}
Company: ${activeApp.companyName}
Applied Date: ${activeApp.appliedDate}
Status: ${activeApp.statusLabel}
Match Score: ${activeApp.matchScore}% (Illustrative Sandbox)
DPDP Consent: Granted (Explicit V1)
Timestamp: ${new Date().toISOString()}
---------------------------------------------------------
Demonstrative sandbox verification receipt.`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt_${activeApp.refNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-20">
      {/* Design Review State Switcher Bar */}
      <div className="w-full bg-[#020e21]/80 backdrop-blur-md border-b border-[#1b304c] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-secondary" />
            <span className="text-xs uppercase tracking-wider text-[#c2c6d6] font-bold">
              Review State:
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setDesignState('default')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                designState === 'default'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Default Active View
            </button>
            <button
              onClick={() => setDesignState('alert')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                designState === 'alert'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              State with Alert Banner
            </button>
            <button
              onClick={() => setDesignState('skeleton')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                designState === 'skeleton'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Skeleton Loading
            </button>
            <button
              onClick={() => setDesignState('empty')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                designState === 'empty'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Empty State
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/student/dashboard" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
            <span>›</span>
            <span className="text-white font-medium">My Campus Applications</span>
            <span className="ml-2 px-2 py-0.5 rounded bg-[#132033] text-secondary font-mono text-[10px] font-bold tracking-wider uppercase">
              STUDENT TRACKER
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8c909f]">
            <span>Active Placement Cycle:</span>
            <span className="text-secondary font-bold font-mono">Fall 2026 Academic Batch</span>
          </div>
        </div>

        {/* State Banner: Alert Banner */}
        {designState === 'alert' && (
          <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/40 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <strong className="block text-sm font-bold text-white">
                  Technical Demonstration Interview Confirmed!
                </strong>
                <p className="text-xs text-[#c2c6d6] mt-0.5">
                  DataScale Systems scheduled your demonstration interview for Oct 28, 2026 at 02:30 PM IST in CS Lab 4B.
                </p>
              </div>
            </div>
            <button
              onClick={() => setDesignState('default')}
              className="text-[#8c909f] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {withdrawSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-secondary/15 border border-secondary text-secondary flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <strong className="block text-sm">Application Successfully Withdrawn</strong>
              <p className="text-xs text-[#c2c6d6]">
                Your application has been retracted from candidate review.
              </p>
            </div>
          </div>
        )}

        {/* Top Title & Search/Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white font-display">
              Applied Opportunities Tracker
            </h1>
            <p className="text-xs text-[#c2c6d6] mt-1">
              Monitor recruitment milestones, inspect dispatched credentials, and download application receipts.
            </p>
          </div>

          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#132033] p-1.5 rounded-lg border border-[#1b304c]">
            {(['ALL', 'INTERVIEW', 'UNDER_REVIEW', 'SUBMITTED', 'NOT_SELECTED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  statusFilter === tab
                    ? 'bg-primary text-black'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                }`}
              >
                {tab === 'ALL'
                  ? 'All Postings'
                  : tab === 'INTERVIEW'
                  ? 'Interview'
                  : tab === 'UNDER_REVIEW'
                  ? 'In Review'
                  : tab === 'SUBMITTED'
                  ? 'Submitted'
                  : 'Not Selected'}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: APPLICATION CARDS (7 Cols on XL) */}
          <div className="xl:col-span-7 space-y-4">
            {/* SKELETON VIEW */}
            {designState === 'skeleton' && (
              <div className="space-y-4">
                {[1, 2].map(n => (
                  <div
                    key={n}
                    className="bg-[#132033] rounded-xl p-6 animate-pulse flex flex-col gap-3 border border-[#1b304c]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded bg-[#1d2a3e]"></div>
                      <div className="w-28 h-6 rounded bg-[#1d2a3e]"></div>
                    </div>
                    <div className="w-3/4 h-6 rounded bg-[#1d2a3e]"></div>
                    <div className="w-1/2 h-4 rounded bg-[#1d2a3e]"></div>
                    <div className="w-full h-12 rounded bg-[#020e21] mt-2"></div>
                  </div>
                ))}
              </div>
            )}

            {/* EMPTY STATE */}
            {designState === 'empty' && (
              <div className="bg-[#132033] rounded-xl p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-4 border border-[#1b304c]">
                <div className="w-16 h-16 rounded-full bg-[#1d2a3e] flex items-center justify-center text-[#8c909f]">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="max-w-md">
                  <h3 className="text-lg font-bold text-white mb-1 font-display">
                    No Applications Found
                  </h3>
                  <p className="text-xs text-[#c2c6d6]">
                    There are no records matching your current filter criteria or search keyword in the Fall 2026 Academic Sandbox.
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => {
                      setStatusFilter('ALL');
                      setSearchQuery('');
                      setDesignState('default');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1d2a3e] text-white text-xs font-semibold hover:bg-[#28354a] transition-colors"
                  >
                    Reset Filters
                  </button>
                  <Link
                    to="/student/opportunities"
                    className="px-4 py-2 rounded-lg bg-primary text-black text-xs font-bold hover:bg-[#8eb3ff] transition-colors"
                  >
                    Browse Campus Opportunities →
                  </Link>
                </div>
              </div>
            )}

            {/* REAL / DEFAULT APPLICATION LIST */}
            {designState !== 'skeleton' && designState !== 'empty' && (
              <div className="space-y-4">
                {filteredApps.map(app => {
                  const isSelected = activeApp.id === app.id;
                  return (
                    <article
                      key={app.id}
                      onClick={() => setSelectedAppId(app.id)}
                      className={`group bg-[#132033] rounded-xl p-5 sm:p-6 shadow-md cursor-pointer transition-all duration-200 relative overflow-hidden border ${
                        isSelected
                          ? 'border-primary ring-2 ring-primary/30 bg-[#16253b]'
                          : 'border-[#1b304c] hover:bg-[#18283e]'
                      }`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                          app.status === 'INTERVIEW'
                            ? 'bg-primary'
                            : app.status === 'UNDER_REVIEW'
                            ? 'bg-tertiary'
                            : app.status === 'NOT_SELECTED'
                            ? 'bg-red-500'
                            : 'bg-secondary'
                        }`}
                      ></div>

                      <div className="flex flex-col gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-center font-display text-lg font-bold text-primary shrink-0">
                              {app.companyInitials}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-primary">
                                  {app.companyName}
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-[#020e21] text-[#8c909f] font-mono">
                                  Fictional Demo
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-secondary/10 text-secondary font-mono">
                                  Recruiting Active
                                </span>
                              </div>
                              <h2 className="text-base font-bold text-white group-hover:text-primary transition-colors font-display">
                                {app.roleTitle}
                              </h2>
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono ${
                                app.status === 'INTERVIEW'
                                  ? 'bg-primary/15 text-primary border border-primary/30'
                                  : app.status === 'UNDER_REVIEW'
                                  ? 'bg-tertiary/15 text-tertiary border border-tertiary/30'
                                  : app.status === 'NOT_SELECTED'
                                  ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                                  : 'bg-secondary/15 text-secondary border border-secondary/30'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  app.status === 'INTERVIEW'
                                    ? 'bg-primary animate-pulse'
                                    : app.status === 'UNDER_REVIEW'
                                    ? 'bg-tertiary'
                                    : app.status === 'NOT_SELECTED'
                                    ? 'bg-red-500'
                                    : 'bg-secondary'
                                }`}
                              ></span>
                              {app.statusLabel}
                            </span>
                            <span className="text-[11px] text-[#8c909f] font-mono mt-1">
                              Ref: {app.refNumber}
                            </span>
                          </div>
                        </div>

                        {/* Details meta strip */}
                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[#c2c6d6] bg-[#0e1c2f] p-2.5 rounded-lg border border-[#1b304c]/60">
                          <span>{app.type}</span>
                          <span>•</span>
                          <span>{app.location}</span>
                          <span>•</span>
                          <span>Applied {app.appliedDate}</span>
                          <span>•</span>
                          <span className="font-semibold text-secondary">{app.compensation}</span>
                        </div>

                        {/* Milestone Notice Box */}
                        <div className="bg-[#020e21] rounded-lg p-3 flex items-center justify-between gap-3 border border-[#1b304c]/60">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-secondary shrink-0" />
                            <div>
                              <span className="text-[11px] font-bold text-secondary uppercase block">
                                {app.nextStepTitle}
                              </span>
                              <span className="text-xs text-white">
                                {app.nextStepDesc}
                              </span>
                            </div>
                          </div>
                          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded bg-[#132033] text-primary text-xs font-bold font-mono">
                            {app.matchScore}% Match
                          </div>
                        </div>

                        {/* Card footer */}
                        <div className="flex items-center justify-between pt-1 text-xs text-[#8c909f] border-t border-[#1b304c]/40">
                          <span className="truncate max-w-[420px]">{app.sharedSummary}</span>
                          <span className="text-primary font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform shrink-0">
                            Inspect Timeline →
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: INTERACTIVE DOSSIER & RECRUITMENT TIMELINE (5 Cols on XL) */}
          <aside className="xl:col-span-5 sticky top-28 space-y-4">
            <div className="bg-[#132033] rounded-xl p-6 shadow-xl border border-[#1b304c] relative overflow-hidden">
              {/* Top Indigo Gradient Accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-tertiary"></div>

              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-secondary font-mono">
                      Recruitment Milestone Timeline
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-[#020e21] text-[#c2c6d6] text-[10px] font-mono">
                      STAGE 4 OF 5
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white font-display mt-1">
                    {activeApp.companyName}
                  </h3>
                  <p className="text-xs text-[#8c909f] font-mono">
                    Requisition REF: {activeApp.refNumber} • Fall 2026 Batch
                  </p>
                </div>

                <button
                  onClick={() => setShowSpecModal(true)}
                  className="p-2 rounded bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white transition-colors border border-[#1b304c]"
                  title="View Original Job Spec"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>

              {/* Status Highlight Card */}
              {activeApp.interviewDetails && (
                <div className="mt-4 bg-[#0e1c2f] p-4 rounded-xl border border-primary/30 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-primary font-mono block">
                      {activeApp.statusLabel}
                    </span>
                    <span className="text-sm font-bold text-white block">
                      {activeApp.interviewDetails.date} • {activeApp.interviewDetails.time}
                    </span>
                    <span className="text-xs text-[#c2c6d6]">
                      Location: {activeApp.interviewDetails.location}
                    </span>
                  </div>
                </div>
              )}

              {/* Vertical Stepper Timeline */}
              <div className="mt-5 space-y-4 pl-2 relative">
                <div className="absolute left-[13px] top-3 bottom-5 w-0.5 bg-[#1b304c]"></div>

                {activeApp.stages.map((stage, idx) => (
                  <div key={idx} className="flex items-start gap-3 relative z-10">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        stage.completed
                          ? 'bg-secondary text-black shadow-md shadow-secondary/20'
                          : stage.current
                          ? 'bg-primary text-black animate-pulse'
                          : 'bg-[#020e21] text-[#8c909f] border border-[#1b304c]'
                      }`}
                    >
                      {stage.completed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <span className="font-mono">{idx + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex items-center justify-between mb-0.5">
                        <span
                          className={`text-xs font-bold ${
                            stage.completed || stage.current ? 'text-white' : 'text-[#8c909f]'
                          }`}
                        >
                          {stage.title}
                        </span>
                        <span className="text-[10px] text-[#8c909f] font-mono">{stage.date}</span>
                      </div>
                      <p className="text-xs text-[#c2c6d6] leading-tight">{stage.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Attached Candidate Document & Dispatched Data */}
              <div className="mt-5 pt-4 border-t border-[#1b304c]/60">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c909f] block mb-2 font-mono">
                  Attached Candidate Document &amp; Dispatched Data
                </span>
                <div className="flex items-center justify-between bg-[#0e1c2f] p-3 rounded-lg border border-[#1b304c]">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-secondary shrink-0" />
                    <div className="truncate">
                      <span className="text-xs font-bold text-white block truncate">
                        {activeApp.resumeAttached || `${studentProfile.fullName.toLowerCase().replace(/\s+/g, '_')}_resume.pdf`}
                      </span>
                      <span className="text-[11px] text-[#8c909f]">
                        Sample Placement Resume • 1.2 MB
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={downloadReceipt}
                    className="px-2.5 py-1 rounded bg-[#132033] text-primary hover:bg-[#1d2a3e] text-xs font-semibold transition-colors shrink-0 border border-[#1b304c]"
                  >
                    Download
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-5 pt-4 border-t border-[#1b304c]/60 flex items-center justify-between gap-3">
                <button
                  onClick={() => setShowWithdrawConfirm(true)}
                  className="px-3 py-2 rounded-lg bg-[#0e1c2f] text-red-400 hover:bg-red-950/20 text-xs font-semibold transition-colors border border-red-500/20 flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Withdraw (Simulated)</span>
                </button>

                <button
                  onClick={downloadReceipt}
                  className="px-4 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Sample Receipt</span>
                </button>
              </div>
            </div>

            {/* Recruiter Contact Card */}
            <div className="bg-[#132033] rounded-xl p-4 shadow-md border border-[#1b304c] flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#020e21] border border-[#1b304c] flex items-center justify-center text-primary font-bold font-mono">
                  PC
                </div>
                <div>
                  <span className="font-bold text-white block">SISTec Placement Coordination Cell</span>
                  <span className="text-[#8c909f]">placement-cell@apex.edu · Room 204 Admin Wing</span>
                </div>
              </div>
              <a
                href="mailto:placement-cell@apex.edu"
                className="px-3 py-1.5 rounded bg-[#020e21] hover:bg-[#1d2a3e] text-primary font-semibold transition-colors border border-[#1b304c]"
              >
                Contact
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* Opportunity Spec Preview Modal */}
      {showSpecModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-xl p-6 max-w-xl w-full border border-[#1b304c] shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-mono uppercase font-bold text-secondary">
                  Opportunity Details Preview
                </span>
                <h3 className="text-lg font-bold text-white font-display mt-0.5">
                  {activeApp.roleTitle}
                </h3>
                <span className="text-xs text-[#8c909f]">{activeApp.companyName} (Demo)</span>
              </div>
              <button
                onClick={() => setShowSpecModal(false)}
                className="text-[#8c909f] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#c2c6d6] max-h-80 overflow-y-auto pr-2">
              <p>
                <strong className="text-white">Role Overview:</strong> As a Junior Full-Stack Engineer, you will build telemetry ingestion dashboards, craft robust TypeScript services, and optimize PostgreSQL database schemas for large-scale enterprise analytics.
              </p>
              <p>
                <strong className="text-white">Primary Technologies:</strong> TypeScript, React, Next.js, Node.js / Go, PostgreSQL, Redis, Docker.
              </p>
              <p>
                <strong className="text-white">Eligibility:</strong> CS / IT Pre-Final Year (2026 Batch), Minimum CGPA 7.0, SkillBridge Assessment Benchmark ≥ 70% (Sample Guidance Only).
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#1b304c]">
              <button
                onClick={() => setShowSpecModal(false)}
                className="px-4 py-2 rounded bg-[#0e1c2f] text-white text-xs font-semibold hover:bg-[#1d2a3e]"
              >
                Close Window
              </button>
              <Link
                to={`/student/opportunities/${activeApp.id}`}
                className="px-4 py-2 rounded bg-primary text-black text-xs font-bold hover:bg-[#8eb3ff]"
              >
                Open Full Spec Page →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Confirmation Modal */}
      {showWithdrawConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-xl p-6 max-w-md w-full border border-red-500/40 shadow-2xl space-y-4">
            <div className="flex items-start gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  Confirm Application Withdrawal
                </h3>
                <p className="text-xs text-[#c2c6d6] mt-1">
                  Are you sure you want to withdraw your application for{' '}
                  <strong className="text-white">{activeApp.roleTitle}</strong> at{' '}
                  <strong className="text-white">{activeApp.companyName}</strong>?
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#8c909f] p-2.5 rounded bg-[#020e21] border border-[#1b304c]">
              This action retracts candidate access to your disclosed academic profile and documents.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowWithdrawConfirm(false)}
                className="px-4 py-2 rounded bg-[#0e1c2f] text-white text-xs font-semibold hover:bg-[#1d2a3e]"
              >
                Keep Application
              </button>
              <button
                onClick={handleWithdraw}
                className="px-4 py-2 rounded bg-red-500 text-white text-xs font-bold hover:bg-red-600 transition-colors"
              >
                Confirm Withdrawal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
