import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  AlertTriangle,
  Award,
  ChevronRight,
  Sparkles,
  ArrowRight,
  X,
  ExternalLink
} from 'lucide-react';
import { useMilestones, ProjectMilestone } from '../../data/academicianData';

export const A05ProjectMilestoneReview: React.FC = () => {
  const {
    milestones,
    pendingMilestones,
    approvedMilestones,
    revisionMilestones,
    pendingCount,
    updateMilestone
  } = useMilestones();

  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = (searchParams.get('tab') || searchParams.get('filter'))?.toUpperCase();
  const initialTab =
    queryTab === 'ALL' || queryTab === 'APPROVED' || queryTab === 'REVISIONS' || queryTab === 'PENDING'
      ? (queryTab as 'ALL' | 'PENDING' | 'APPROVED' | 'REVISIONS')
      : 'PENDING';

  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REVISIONS'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMilestone, setSelectedMilestone] = useState<ProjectMilestone | null>(null);

  // Sync tab if URL changes
  useEffect(() => {
    if (queryTab && ['ALL', 'PENDING', 'APPROVED', 'REVISIONS'].includes(queryTab)) {
      setActiveTab(queryTab as any);
    }
  }, [queryTab]);

  const handleTabChange = (tab: 'ALL' | 'PENDING' | 'APPROVED' | 'REVISIONS') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Review modal form states
  const [decision, setDecision] = useState<'APPROVED' | 'CHANGES_REQUESTED'>('APPROVED');
  const [grade, setGrade] = useState<number>(88);
  const [feedback, setFeedback] = useState<string>('');
  const [showToast, setShowToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleOpenReview = (m: ProjectMilestone) => {
    setSelectedMilestone(m);
    setDecision(m.status === 'APPROVED' ? 'APPROVED' : 'APPROVED');
    setGrade(m.grade || 85);
    setFeedback(m.feedbackRemarks || '');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMilestone) return;

    updateMilestone(selectedMilestone.id, {
      status: decision,
      grade,
      feedbackRemarks: feedback || `Evaluation completed by Dr. Aris Thorne. Grade: ${grade}/100.`,
    });

    triggerToast(
      decision === 'APPROVED'
        ? `Milestone approved for ${selectedMilestone.studentName} with score ${grade}/100!`
        : `Revisions requested for ${selectedMilestone.studentName}.`
    );
    setSelectedMilestone(null);
  };

  const handleDownloadDeliverable = (delName: string, studentName: string) => {
    const text = `================================================================================
APEX INSTITUTE OF TECHNOLOGY - ACADEMIC PROJECT MILESTONE DELIVERABLE
================================================================================
Deliverable: ${delName}
Student: ${studentName}
Faculty Reviewer: Dr. Aris Thorne (Chair of Systems & Concurrency Curriculum Cell)
Course: CS-304 Systems Programming & Concurrency
Verification: Collegiate Capstone Repository Verified · Fall 2026 Term
================================================================================
[CONTENT VERIFIED & LOGGED IN ACADEMIC RECORD]`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = delName.endsWith('.pdf') ? delName.replace('.pdf', '_deliverable.txt') : `${delName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded ${delName}`);
  };

  const filtered = milestones.filter(m => {
    if (activeTab === 'PENDING' && m.status !== 'PENDING_REVIEW') return false;
    if (activeTab === 'APPROVED' && m.status !== 'APPROVED') return false;
    if (activeTab === 'REVISIONS' && m.status !== 'CHANGES_REQUESTED') return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        m.studentName.toLowerCase().includes(q) ||
        m.studentId.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.courseCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#9b7fed]/20 text-[#cebdff] font-mono text-[10px] font-bold">
              FACULTY PORTAL
            </span>
            <span>Academic Milestone Review &amp; Capstone Evaluation Engine</span>
          </div>
          <span className="font-mono text-[#4fdbc8] hidden sm:inline">{pendingCount} Submissions Pending</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/academician/dashboard" className="text-[#adc6ff] hover:text-white transition-colors">
              Faculty Portal
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Project Milestone Review</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/academician/students"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all flex items-center gap-1.5"
            >
              <span>My Advisees</span>
            </Link>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Capstone &amp; Project Milestone Review
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Evaluate student laboratory deliverables, verify system architecture diagrams, assign academic grades, and submit feedback.
            </p>
          </div>
        </div>

        {/* Filter Toolbar & Counts */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'PENDING', label: 'Pending Review', count: pendingMilestones.length },
              { key: 'APPROVED', label: 'Approved', count: approvedMilestones.length },
              { key: 'REVISIONS', label: 'Changes Requested', count: revisionMilestones.length },
              { key: 'ALL', label: 'All Submissions', count: milestones.length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-[#4d8eff] text-[#00285d]'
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

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search student, course, or milestone..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Milestone Cards List */}
        <div className="space-y-4">
          {filtered.map(m => (
            <div
              key={m.id}
              className="bg-[#132033] rounded-2xl p-5 sm:p-6 border border-[#1b304c] shadow-lg hover:border-primary/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
                    {m.courseCode}
                  </span>
                  <h3 className="text-base font-bold text-white font-display">
                    {m.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      m.status === 'APPROVED'
                        ? 'bg-secondary/15 text-secondary border border-secondary/30'
                        : m.status === 'CHANGES_REQUESTED'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-primary/15 text-primary border border-primary/30'
                    }`}
                  >
                    {m.statusLabel}
                  </span>
                </div>

                <p className="text-xs text-[#c2c6d6] leading-relaxed">
                  {m.description}
                </p>

                <div className="flex items-center gap-3 text-xs text-[#8c909f] flex-wrap">
                  <span>Student: <strong className="text-white">{m.studentName}</strong> ({m.studentId})</span>
                  <span>•</span>
                  <span>Course: {m.courseName}</span>
                  <span>•</span>
                  <span>Submitted: {m.submittedDate}</span>
                </div>

                {/* Deliverables Files */}
                <div className="pt-2 border-t border-[#1b304c]/60">
                  <span className="text-[11px] font-bold text-[#8c909f] uppercase font-mono block mb-2">
                    Submitted Deliverables ({m.deliverables.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {m.deliverables.map((del, dIdx) => (
                      <div
                        key={dIdx}
                        className="p-2 px-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center gap-2.5 text-xs text-white"
                      >
                        <FileText className="w-4 h-4 text-primary shrink-0" />
                        <div>
                          <span className="font-mono block text-xs">{del.name}</span>
                          <span className="text-[10px] text-[#8c909f]">{del.type} · {del.size}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadDeliverable(del.name, m.studentName)}
                          className="p-1 rounded hover:bg-[#132033] text-primary hover:text-white transition-colors cursor-pointer ml-1"
                          title="Download deliverable"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recorded Grade & Feedback (if reviewed) */}
                {m.status === 'APPROVED' && m.grade && (
                  <div className="p-3 bg-[#020e21] rounded-lg border border-secondary/30 text-xs flex items-start gap-2 text-[#c2c6d6]">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-bold">Grade Assigned: {m.grade} / 100</span>
                      <p className="mt-0.5 text-[11px]">{m.feedbackRemarks}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => handleOpenReview(m)}
                  className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{m.status === 'APPROVED' ? 'Re-Evaluate Grade' : 'Evaluate Milestone'}</span>
                </button>
                <Link
                  to={`/academician/students/${m.studentId}`}
                  className="px-4 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] text-center"
                >
                  Inspect Advisee Dossier
                </Link>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="p-8 text-center bg-[#132033] rounded-2xl border border-dashed border-[#1b304c] text-xs text-[#8c909f]">
              No milestone submissions found matching your filters.
            </div>
          )}
        </div>
      </div>

      {/* EVALUATION MODAL */}
      {selectedMilestone && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  Evaluate Project Milestone
                </h3>
                <span className="text-xs text-[#8c909f]">
                  {selectedMilestone.studentName} ({selectedMilestone.studentId}) · {selectedMilestone.courseCode}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMilestone(null)}
                className="text-[#8c909f] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-1">
                <span className="text-xs font-bold text-white block">{selectedMilestone.title}</span>
                <p className="text-[11px] text-[#c2c6d6]">{selectedMilestone.description}</p>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Academic Evaluation Decision</label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between ${
                      decision === 'APPROVED'
                        ? 'bg-secondary/15 border-secondary text-white'
                        : 'bg-[#020e21] border-[#1b304c] text-[#8c909f]'
                    }`}
                  >
                    <span className="font-bold">Approve Milestone</span>
                    <input
                      type="radio"
                      name="decision"
                      checked={decision === 'APPROVED'}
                      onChange={() => setDecision('APPROVED')}
                      className="accent-secondary"
                    />
                  </label>
                  <label
                    className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between ${
                      decision === 'CHANGES_REQUESTED'
                        ? 'bg-amber-500/15 border-amber-500 text-white'
                        : 'bg-[#020e21] border-[#1b304c] text-[#8c909f]'
                    }`}
                  >
                    <span className="font-bold">Request Revisions</span>
                    <input
                      type="radio"
                      name="decision"
                      checked={decision === 'CHANGES_REQUESTED'}
                      onChange={() => setDecision('CHANGES_REQUESTED')}
                      className="accent-amber-400"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">
                  Numerical Score / Grade (0 – 100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={grade}
                  onChange={e => setGrade(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">
                  Written Feedback &amp; Rubric Remarks
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder="Provide detailed feedback on concurrency handling, architecture diagrams, or code test coverage..."
                  className="w-full p-2.5 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => setSelectedMilestone(null)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold transition-all shadow-md cursor-pointer"
                >
                  Submit Academic Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
