import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Calendar,
  Users,
  Plus,
  X,
  FileText,
  MapPin,
  Lock,
  ArrowRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useMentorshipLogs, MentorshipLog } from '../../data/mentorshipData';
import { useAdvisees } from '../../data/academicianData';
import { useFacultyProfile } from '../../data/facultyProfileData';
import { getStoredStudentProfile } from '../../data/studentProfileData';

export const A08MentorshipAcademicFeedback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const paramStudentId = searchParams.get('studentId');
  const shouldOpenNewModal = searchParams.get('new') === 'true';

  const { logs, addLog } = useMentorshipLogs();
  const { assignedAdvisees } = useAdvisees();
  const { profile: facultyProfile } = useFacultyProfile();
  const dynamicStudent = getStoredStudentProfile();

  const currentFacultyName = facultyProfile?.fullName || 'Dr. Aris Thorne';
  const currentDepartment = facultyProfile?.department || 'Computer Science & Engineering';

  // Build a unified advisee roster from assignedAdvisees and logs
  const allAdvisees = useMemo(() => {
    const map = new Map<string, { studentId: string; fullName: string; department: string }>();

    // 1. Add advisees from assignedAdvisees
    assignedAdvisees.forEach(adv => {
      map.set(adv.studentId, {
        studentId: adv.studentId,
        fullName: adv.fullName,
        department: adv.department,
      });
    });

    // 2. Add any students from logs if not already present
    logs.forEach(log => {
      const exists = Array.from(map.values()).some(
        a => a.studentId === log.studentId || a.fullName.toLowerCase() === log.studentName.toLowerCase()
      );
      if (!exists) {
        map.set(log.studentId, {
          studentId: log.studentId,
          fullName: log.studentName,
          department: log.department,
        });
      }
    });

    return Array.from(map.values());
  }, [assignedAdvisees, logs]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>(() => {
    if (paramStudentId) {
      const match = allAdvisees.find(
        a =>
          a.studentId === paramStudentId ||
          (paramStudentId === '2022CS045' && (a.studentId === '2022CS045' || a.fullName.toLowerCase().includes('shikha')))
      );
      return match ? match.studentId : paramStudentId;
    }
    return 'ALL';
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // New session form state
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    paramStudentId || assignedAdvisees[0]?.studentId || dynamicStudent.studentId || '2022CS045'
  );
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [meetingFormat, setMeetingFormat] = useState<MentorshipLog['meetingFormat']>('CAMPUS_LAB');
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [actionItemsText, setActionItemsText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('Nov 15, 2026');
  const [confidentialityLevel, setConfidentialityLevel] = useState<MentorshipLog['confidentialityLevel']>('STANDARD_ACADEMIC');

  // If query params request a new log or advisee, apply on mount / change
  useEffect(() => {
    if (paramStudentId) {
      const match = allAdvisees.find(
        a =>
          a.studentId === paramStudentId ||
          (paramStudentId === '2022CS045' && (a.studentId === '2022CS045' || a.fullName.toLowerCase().includes('shikha')))
      );
      const targetId = match ? match.studentId : paramStudentId;
      setSelectedStudentFilter(targetId);
      setSelectedStudentId(targetId);
    }
    if (shouldOpenNewModal) {
      setIsModalOpen(true);
    }
  }, [paramStudentId, shouldOpenNewModal, allAdvisees]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const student = allAdvisees.find(s => s.studentId === selectedStudentId) || allAdvisees[0];
    if (!topic.trim()) {
      triggerToast('Please provide a session topic.');
      return;
    }

    const actionItems = actionItemsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    addLog({
      studentId: student.studentId,
      studentName: student.fullName,
      department: student.department || currentDepartment,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      durationMinutes,
      meetingFormat,
      topic: topic.trim(),
      summary: summary.trim() || `Advisory session conducted by ${currentFacultyName} regarding ${topic.trim()}.`,
      actionItems: actionItems.length > 0 ? actionItems : ['Review recommended course materials before next session.'],
      followUpDate,
      facultyName: currentFacultyName,
      confidentialityLevel,
    });

    setIsModalOpen(false);
    setTopic('');
    setSummary('');
    setActionItemsText('');
    triggerToast(`Mentorship session for ${student.fullName} logged successfully!`);
  };

  // Find target advisee object for currently active filter
  const targetFilterAdvisee = allAdvisees.find(a => a.studentId === selectedStudentFilter);

  const filteredLogs = logs.filter(log => {
    if (selectedStudentFilter !== 'ALL') {
      const exactIdMatch = log.studentId.trim().toLowerCase() === selectedStudentFilter.trim().toLowerCase();
      const nameMatch =
        targetFilterAdvisee &&
        log.studentName.trim().toLowerCase() === targetFilterAdvisee.fullName.trim().toLowerCase();

      // Handle Shikha alias matching across default seed ID (2022CS045) and dynamic profile ID
      const isTargetShikha =
        selectedStudentFilter === '2022CS045' ||
        (targetFilterAdvisee &&
          (targetFilterAdvisee.studentId === '2022CS045' ||
            targetFilterAdvisee.fullName.toLowerCase().includes('shikha')));

      const isLogShikha =
        log.studentId === '2022CS045' ||
        log.studentName.toLowerCase().includes('shikha') ||
        (dynamicStudent?.studentId && log.studentId === dynamicStudent.studentId);

      const shikhaAliasMatch = isTargetShikha && isLogShikha;

      if (!exactIdMatch && !nameMatch && !shikhaAliasMatch) {
        return false;
      }
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        log.studentName.toLowerCase().includes(q) ||
        log.studentId.toLowerCase().includes(q) ||
        log.topic.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.actionItems.some(item => item.toLowerCase().includes(q))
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
            <span>Formal Advisee Mentorship Log &amp; Academic Guidance Registry</span>
          </div>
          <span className="font-mono text-[#4fdbc8] hidden sm:inline">{logs.length} Sessions Logged</span>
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
            <span className="text-white font-medium">Mentorship Logs &amp; Academic Feedback</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/academician/students"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all"
            >
              My Advisees
            </Link>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#4fdbc8]/90 text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Mentoring Session</span>
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Mentorship Logs &amp; Academic Feedback
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Document formal advising sessions, action items, research mentorship, and laboratory prerequisite clearances for assigned undergraduate advisees.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <span className="text-xs text-[#8c909f] font-mono font-semibold">Filter by Advisee:</span>
            <select
              value={selectedStudentFilter}
              onChange={e => setSelectedStudentFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-[#4d8eff] cursor-pointer"
            >
              <option value="ALL">All Advisees ({logs.length} sessions total)</option>
              {allAdvisees.map(adv => {
                // Count sessions belonging to this advisee (matching id, name, or Shikha alias)
                const count = logs.filter(l => {
                  if (l.studentId === adv.studentId) return true;
                  if (l.studentName.trim().toLowerCase() === adv.fullName.trim().toLowerCase()) return true;
                  if (
                    (adv.studentId === '2022CS045' || adv.fullName.toLowerCase().includes('shikha')) &&
                    (l.studentId === '2022CS045' || l.studentName.toLowerCase().includes('shikha'))
                  ) {
                    return true;
                  }
                  return false;
                }).length;

                return (
                  <option key={adv.studentId} value={adv.studentId}>
                    {adv.fullName} ({adv.studentId}) — {count} {count === 1 ? 'session' : 'sessions'}
                  </option>
                );
              })}
            </select>
            {selectedStudentFilter !== 'ALL' && (
              <button
                onClick={() => setSelectedStudentFilter('ALL')}
                className="text-[11px] text-[#4d8eff] hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search topic, action item, or advisee..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-[#4d8eff]"
            />
          </div>
        </div>

        {/* Mentorship Logs Feed */}
        <div className="space-y-4">
          {filteredLogs.map(log => (
            <div
              key={log.id}
              className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg hover:border-[#4d8eff]/40 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#020e21] border border-[#1b304c] flex items-center justify-center font-bold text-xs text-[#4d8eff] font-mono shrink-0">
                    {log.durationMinutes}m
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white font-display">
                      {log.topic}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#8c909f]">
                      <span>Advisee: <strong className="text-white">{log.studentName}</strong> ({log.studentId})</span>
                      <span>•</span>
                      <span>{log.department}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[#020e21] text-[#4d8eff] font-mono text-[11px] border border-[#1b304c]">
                    {log.meetingFormat === 'CAMPUS_LAB'
                      ? 'CS Lab 4B Session'
                      : log.meetingFormat === 'IN_PERSON_OFFICE'
                      ? 'Room 412 Office'
                      : 'Virtual Advisory'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#4fdbc8]/15 text-[#4fdbc8] text-[11px] font-mono font-bold">
                    {log.date}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="text-xs text-[#c2c6d6] leading-relaxed bg-[#020e21] p-4 rounded-xl border border-[#1b304c]">
                <span className="text-[11px] font-bold text-[#4d8eff] uppercase font-mono block mb-1">
                  Faculty Guidance &amp; Discussion Summary
                </span>
                <p>{log.summary}</p>
              </div>

              {/* Action Items Checklist */}
              <div>
                <span className="text-[11px] font-bold text-[#8c909f] uppercase font-mono block mb-2">
                  Agreed Action Items &amp; Next Deliverables
                </span>
                <div className="space-y-1.5 text-xs">
                  {log.actionItems.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-white">
                      <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Meta */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1b304c]/60 text-xs text-[#8c909f]">
                <div className="flex items-center gap-2">
                  <span>Mentor: <strong className="text-white">{log.facultyName}</strong></span>
                  {log.followUpDate && (
                    <>
                      <span>•</span>
                      <span>Target Follow-Up: <strong className="text-[#4fdbc8] font-mono">{log.followUpDate}</strong></span>
                    </>
                  )}
                </div>

                <Link
                  to={`/academician/students/${log.studentId}`}
                  className="text-[#4d8eff] hover:underline font-semibold flex items-center gap-1"
                >
                  <span>View Student Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}

          {filteredLogs.length === 0 && (
            <div className="p-8 text-center bg-[#132033] rounded-2xl border border-dashed border-[#1b304c] text-xs text-[#8c909f] space-y-2">
              <p>No mentorship logs found matching your filters.</p>
              {selectedStudentFilter !== 'ALL' && (
                <button
                  onClick={() => setSelectedStudentFilter('ALL')}
                  className="text-xs text-[#4d8eff] hover:underline font-semibold cursor-pointer"
                >
                  View All Mentorship Sessions ({logs.length})
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* LOG NEW SESSION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#4fdbc8]" />
                <h3 className="text-base font-bold text-white font-display">
                  Log Formal Mentoring Interaction
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#8c909f] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Select Advisee *</label>
                  <select
                    value={selectedStudentId}
                    onChange={e => setSelectedStudentId(e.target.value)}
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs cursor-pointer"
                  >
                    {allAdvisees.map(adv => (
                      <option key={adv.studentId} value={adv.studentId}>
                        {adv.fullName} ({adv.studentId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    min={15}
                    max={120}
                    step={15}
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Meeting Venue / Format</label>
                  <select
                    value={meetingFormat}
                    onChange={e => setMeetingFormat(e.target.value as any)}
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs cursor-pointer"
                  >
                    <option value="CAMPUS_LAB">Campus Lab 4B (Systems Telemetry Lab)</option>
                    <option value="IN_PERSON_OFFICE">Faculty Office (Room 412)</option>
                    <option value="VIRTUAL_CALL">Virtual Video Advising Call</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Target Follow-Up Date</label>
                  <input
                    type="text"
                    value={followUpDate}
                    onChange={e => setFollowUpDate(e.target.value)}
                    placeholder="e.g. Nov 15, 2026"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Session Subject / Topic *</label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="e.g. Concurrency Testing, Redis Buffer Sharding & Capstone Milestone"
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Discussion Summary &amp; Recommendations</label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  placeholder="Summary of student progress, technical roadblocks resolved, and faculty guidance provided..."
                  className="w-full p-2.5 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Action Items (One per line)</label>
                <textarea
                  rows={2}
                  value={actionItemsText}
                  onChange={e => setActionItemsText(e.target.value)}
                  placeholder="Run Redis latency stress test with Go harness&#10;Submit updated architecture topology"
                  className="w-full p-2.5 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-[#4d8eff] text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#4fdbc8]/90 font-bold transition-all shadow-md cursor-pointer"
                >
                  Save Mentoring Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-[#4d8eff]/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
