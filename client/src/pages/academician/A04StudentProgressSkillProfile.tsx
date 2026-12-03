import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  User,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  FileText,
  Lock,
  MessageSquare,
  AlertTriangle,
  Award,
  Layers,
  ExternalLink,
  ChevronRight,
  Download,
  Calendar,
  Check
} from 'lucide-react';
import { useAdvisees, useMilestones, AdviseeStudent } from '../../data/academicianData';
import { useStudentProfile } from '../../data/studentProfileData';
import { useMentorshipLogs } from '../../data/mentorshipData';

export const A04StudentProgressSkillProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { advisees } = useAdvisees();
  const { profile: liveStudent } = useStudentProfile();
  const { milestones } = useMilestones();
  const { logs: mentorshipLogs, addLog } = useMentorshipLogs();

  // Find target student from advisees or match by id
  const targetStudent = advisees.find(
    s =>
      s.studentId.toLowerCase() === (id || '').toLowerCase() ||
      s.id.toLowerCase() === (id || '').toLowerCase() ||
      s.fullName.toLowerCase().includes((id || '').toLowerCase())
  ) || {
    id: 'adv-dyn',
    studentId: id || liveStudent.studentId || '2022CS045',
    fullName: id?.includes('2022') ? `Student (${id})` : liveStudent.fullName,
    avatarInitials: 'ST',
    department: liveStudent.department || 'Computer Science & Engineering',
    academicYear: liveStudent.academicYear || '3rd Year B.Tech',
    cgpa: liveStudent.cgpa || 7.8,
    targetRole: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    readinessScore: liveStudent.readinessScore || 79.8,
    readinessBand: (liveStudent.readinessBand || 'Intermediate Milestone') as any,
    lastAssessmentDate: 'Oct 18, 2026',
    assignedAdvisorId: 'FAC-2024-ENG-089',
    isAssignedAdvisee: true,
    activeProjectTitle: 'Task Scheduling & Telemetry Orchestrator (CS-304 Capstone)',
    topSkills: [
      { name: 'PostgreSQL & SQL Schema', score: 88 },
      { name: 'Node.js Runtime & Streams', score: 76 },
      { name: 'React.js Component Architecture', score: 73 },
    ],
    mentoringNotesCount: 2,
    pendingMilestonesCount: 1,
  };

  // Live student milestones & mentorship records
  const studentMilestones = milestones.filter(m => m.studentId === targetStudent.studentId);
  const studentLogs = mentorshipLogs.filter(l => l.studentId === targetStudent.studentId);

  const [advisoryNote, setAdvisoryNote] = useState('');
  const [meetingFormat, setMeetingFormat] = useState<'IN_PERSON_OFFICE' | 'CAMPUS_LAB' | 'VIRTUAL_CALL'>('IN_PERSON_OFFICE');
  const [durationMins, setDurationMins] = useState(30);
  const [showToast, setShowToast] = useState<string | null>(null);

  // If student is NOT an assigned advisee, enforce strict Decision D2 privacy block!
  if (!targetStudent.isAssignedAdvisee) {
    return (
      <div className="min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col justify-center items-center p-6 text-center">
        <div className="bg-[#132033] border border-amber-500/40 p-8 rounded-2xl max-w-lg shadow-2xl space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-white font-display">
            Advisee Privacy Scoping Policy
          </h2>
          <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed">
            Detailed personal skill dossiers, radar diagnostic results, and individual milestone deliverables are restricted to the faculty advisor assigned to <strong className="text-white">{targetStudent.fullName}</strong> ({targetStudent.studentId}).
          </p>
          <div className="p-3 bg-[#020e21] rounded-lg text-xs font-mono text-[#8c909f] border border-[#1b304c]">
            HTTP 403 Forbidden · Non-Advisee Scope · Only aggregate departmental cohort metrics permitted.
          </div>
          <Link
            to="/academician/students"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4d8eff] text-[#00285d] font-bold text-xs hover:bg-[#adc6ff] transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Assigned Advisees</span>
          </Link>
        </div>
      </div>
    );
  }

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisoryNote.trim()) return;

    addLog({
      studentId: targetStudent.studentId,
      studentName: targetStudent.fullName,
      department: targetStudent.department,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      durationMinutes: durationMins,
      meetingFormat: meetingFormat,
      topic: 'Faculty Guidance & Academic Progress Review',
      summary: advisoryNote.trim(),
      actionItems: [
        'Review active milestone submission feedback',
        'Verify prerequisite checkpoints before deadline'
      ],
      facultyName: 'Dr. Aris Thorne',
      confidentialityLevel: 'CONFIDENTIAL_ADVISEE'
    });

    triggerToast(`Mentorship session recorded and synced for ${targetStudent.fullName}`);
    setAdvisoryNote('');
  };

  const handleDownload = (filename: string) => {
    triggerToast(`Downloading deliverable: ${filename}`);
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2.5 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#04b4a2]/20 text-[#4fdbc8] font-mono text-[10px] font-bold border border-[#04b4a2]/30">
              VERIFIED ADVISEE DOSSIER
            </span>
            <span className="text-[#c2c6d6]">Faculty Advisory &amp; Progress Session · Dr. Aris Thorne</span>
          </div>
          <span className="font-mono text-[#4fdbc8] text-xs">Readiness: {targetStudent.readinessScore}%</span>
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
            <Link to="/academician/students" className="text-[#adc6ff] hover:text-white transition-colors">
              My Students &amp; Advisees
            </Link>
            <span>›</span>
            <span className="text-white font-medium">{targetStudent.fullName}</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/academician/students"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Advisees</span>
            </Link>
            <Link
              to="/academician/mentorship"
              className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] text-[#00285d] hover:bg-[#adc6ff] text-xs font-bold transition-all shadow-md flex items-center gap-1"
            >
              <span>Mentorship Log</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* HERO ADVISEE PROFILE CARD */}
        <div className="bg-[#132033] rounded-2xl p-6 sm:p-8 border border-[#1b304c] shadow-xl flex flex-col lg:flex-row items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#4d8eff]/20 to-[#04b4a2]/20 border border-[#4d8eff]/40 flex items-center justify-center font-display text-2xl sm:text-3xl font-bold text-[#adc6ff] shadow-inner shrink-0">
              {targetStudent.avatarInitials}
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                  {targetStudent.fullName}
                </h1>
                <span className="px-2 py-0.5 rounded bg-[#020e21] text-[#adc6ff] font-mono text-xs font-bold border border-[#1b304c]">
                  Roll: {targetStudent.studentId}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30 font-mono text-[10px] font-bold uppercase">
                  {targetStudent.readinessBand}
                </span>
              </div>

              <p className="text-xs text-[#c2c6d6]">
                {targetStudent.department} · {targetStudent.academicYear} · CGPA <strong className="text-white font-mono">{targetStudent.cgpa.toFixed(1)} / 10.0</strong>
              </p>
              <p className="text-xs text-[#adc6ff] font-medium">
                Target Career Role: <span className="text-white">{targetStudent.targetRole}</span>
              </p>
              <p className="text-[11px] text-[#8c909f] font-mono">
                Active Capstone: <span className="text-[#4fdbc8]">{targetStudent.activeProjectTitle}</span>
              </p>
            </div>
          </div>

          {/* Readiness Gauge */}
          <div className="w-full lg:w-72 bg-[#020e21] rounded-xl p-4 border border-[#1b304c] space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8c909f] uppercase font-mono">Placement Readiness</span>
              <span className="text-xl font-bold font-mono text-[#4fdbc8]">{targetStudent.readinessScore}%</span>
            </div>
            <div className="w-full h-2 bg-[#132033] rounded-full overflow-hidden">
              <div
                className={`h-full ${targetStudent.readinessScore >= 80 ? 'bg-[#4fdbc8]' : 'bg-[#4d8eff]'} rounded-full transition-all duration-500`}
                style={{ width: `${targetStudent.readinessScore}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#8c909f] leading-relaxed italic">
              Formative advisory metric; computed from verified diagnostics and CS-304 capstone milestones.
            </p>
          </div>
        </div>

        {/* 2-COLUMN DOSSIER GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Skill Competency Radars & Active Milestones (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Diagnostic Competencies */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
                  <span>Verified Diagnostic Skill Competencies</span>
                </h2>
                <span className="text-xs text-[#8c909f] font-mono">Diagnostic Assessed</span>
              </div>

              <div className="space-y-3.5 text-xs">
                {targetStudent.topSkills.map((sk, idx) => (
                  <div key={idx} className="space-y-1.5 p-3 rounded-lg bg-[#020e21] border border-[#1b304c]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{sk.name}</span>
                      <span className="font-mono text-[#4fdbc8] font-bold">{sk.score}% (Benchmark: 75%)</span>
                    </div>
                    <div className="w-full h-2 bg-[#132033] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${sk.score >= 80 ? 'bg-[#4fdbc8]' : 'bg-[#4d8eff]'} rounded-full`}
                        style={{ width: `${sk.score}%` }}
                      ></div>
                    </div>
                    <p className="text-[11px] text-[#8c909f] pt-0.5">
                      Verified diagnostic evaluation. Meets technical rubric criteria for semester co-op placements.
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Real Project Milestones & Deliverables */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#4d8eff]" />
                  <span>Active Capstone Deliverables &amp; Milestones ({studentMilestones.length})</span>
                </h2>
                <Link
                  to="/academician/milestones"
                  className="text-xs text-[#4d8eff] hover:underline font-semibold"
                >
                  Full Milestone Review →
                </Link>
              </div>

              {studentMilestones.length > 0 ? (
                <div className="space-y-3">
                  {studentMilestones.map((m) => (
                    <div key={m.id} className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-white">{m.title}</h3>
                          <span className="text-[11px] text-[#8c909f]">{m.courseCode} · {m.courseName}</span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                            m.status === 'PENDING_REVIEW'
                              ? 'bg-amber-950/40 text-amber-300 border border-amber-800/40'
                              : m.status === 'APPROVED'
                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40'
                              : 'bg-red-950/40 text-red-300 border border-red-800/40'
                          }`}
                        >
                          {m.statusLabel || (m.status === 'PENDING_REVIEW' ? 'Pending Review' : 'Approved')}
                        </span>
                      </div>

                      <p className="text-xs text-[#c2c6d6] leading-relaxed">
                        {m.description}
                      </p>

                      {/* Deliverables List */}
                      {m.deliverables && m.deliverables.length > 0 && (
                        <div className="pt-2 border-t border-[#132033] space-y-1.5">
                          <span className="text-[10px] font-bold text-[#8c909f] uppercase tracking-wider block">
                            Attached Submission Artifacts:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {m.deliverables.map((del, dIdx) => (
                              <div
                                key={dIdx}
                                className="p-2 bg-[#132033] rounded-lg border border-[#1b304c] flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="truncate">
                                  <div className="font-medium text-white truncate">{del.name}</div>
                                  <div className="text-[10px] text-[#8c909f]">{del.type} · {del.size}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDownload(del.name)}
                                  className="px-2 py-1 rounded bg-[#020e21] hover:bg-[#1b304c] text-[#adc6ff] text-[10px] font-semibold flex items-center gap-1 shrink-0"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Get</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Grade & Remarks if evaluated */}
                      {m.status === 'APPROVED' && m.grade && (
                        <div className="p-2.5 bg-emerald-950/20 border border-emerald-800/30 rounded-lg text-xs flex items-center justify-between">
                          <span className="text-emerald-300">
                            Faculty Grade: <strong className="font-bold text-white">{m.grade} / 100</strong>
                          </span>
                          <span className="text-[#8c909f] text-[11px] truncate max-w-xs">
                            {m.feedbackRemarks || 'Approved by faculty advisor.'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] text-xs text-[#8c909f] text-center">
                  No active milestone deliverables registered under this student.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Formal Mentoring Form & Log History (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Mentorship Form */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#cebdff]" />
                  <span>Log Faculty Advising Remark</span>
                </h2>
                <span className="text-[10px] text-[#4fdbc8] font-bold">1:1 ADVISORY</span>
              </div>

              <form onSubmit={handleSaveNote} className="space-y-3 text-xs">
                <div>
                  <label className="block text-white font-semibold mb-1">
                    Advising Note / Progress Review
                  </label>
                  <textarea
                    rows={4}
                    value={advisoryNote}
                    onChange={e => setAdvisoryNote(e.target.value)}
                    placeholder={`Enter academic guidance, milestone revisions, or laboratory recommendations for ${targetStudent.fullName}...`}
                    className="w-full p-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs placeholder-[#8c909f]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#8c909f] text-[11px] font-medium mb-1">
                      Meeting Format
                    </label>
                    <select
                      value={meetingFormat}
                      onChange={e => setMeetingFormat(e.target.value as any)}
                      className="w-full p-2 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none"
                    >
                      <option value="IN_PERSON_OFFICE">Office 1:1</option>
                      <option value="CAMPUS_LAB">Campus Lab</option>
                      <option value="VIRTUAL_CALL">Virtual Call</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#8c909f] text-[11px] font-medium mb-1">
                      Duration
                    </label>
                    <select
                      value={durationMins}
                      onChange={e => setDurationMins(parseInt(e.target.value, 10))}
                      className="w-full p-2 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none"
                    >
                      <option value={15}>15 Mins</option>
                      <option value={30}>30 Mins</option>
                      <option value={45}>45 Mins</option>
                      <option value={60}>60 Mins</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-[#8c909f]">Auto-syncs to Mentorship Logs</span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#4d8eff] text-[#00285d] hover:bg-[#adc6ff] font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Advising Remark</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Logged Formal Mentoring History */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#adc6ff]" />
                  <span>Logged Mentorship History ({studentLogs.length})</span>
                </h2>
                <Link
                  to="/academician/mentorship"
                  className="text-xs text-[#adc6ff] hover:underline font-semibold"
                >
                  All Logs →
                </Link>
              </div>

              {studentLogs.length > 0 ? (
                <div className="space-y-2.5">
                  {studentLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">{log.topic}</span>
                        <span className="text-[#8c909f] font-mono">{log.date}</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed">
                        {log.summary}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-[#8c909f] pt-1 border-t border-[#132033]">
                        <span>Format: {log.meetingFormat.replace(/_/g, ' ')}</span>
                        <span>·</span>
                        <span>{log.durationMinutes} mins</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] text-xs text-[#8c909f] text-center">
                  No previous mentorship sessions recorded for this advisee.
                </div>
              )}
            </div>

            {/* Academic Clearance Summary */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3 text-xs">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#4fdbc8]" />
                <span>Institutional Clearance Status</span>
              </h2>

              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-between">
                  <span className="text-[#c2c6d6]">Academic Standing</span>
                  <span className="text-[#4fdbc8] font-mono font-bold">Good Standing (0 Backlogs)</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-between">
                  <span className="text-[#c2c6d6]">Placement Cell Registration</span>
                  <span className="text-[#adc6ff] font-mono font-bold">Verified for Fall 2026</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-between">
                  <span className="text-[#c2c6d6]">DPDP Explicit Consent</span>
                  <span className="text-[#4fdbc8] font-mono font-bold">Cryptographically Consented</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-[#4fdbc8] text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};

export default A04StudentProgressSkillProfile;
