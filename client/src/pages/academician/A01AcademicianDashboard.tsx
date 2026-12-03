import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFacultyProfile } from '../../data/facultyProfileData';
import { useAdvisees, useMilestones, useInquiries, ProjectMilestone, AdviseeStudent, AcademicInquiry } from '../../data/academicianData';
import { useCollaborationPrograms } from '../../data/collaborationData';
import { useMentorshipLogs } from '../../data/mentorshipData';
import {
  BookOpen,
  Users,
  CheckSquare,
  Handshake,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Award,
  Calendar,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  School,
  Sparkles,
  X,
  Upload,
  Download,
  Info,
  ExternalLink,
  Search,
  Filter,
  Eye,
  SlidersHorizontal,
  Layers,
  ShieldCheck,
  BarChart3,
  Check,
  RefreshCw
} from 'lucide-react';

type ViewState = 'active' | 'pending' | 'deadlines' | 'empty';
type TaskCategory = 'all' | 'milestone' | 'inquiry' | 'sync';
type StudentFilter = 'all' | 'assigned' | 'pending_milestone' | 'high_readiness' | 'developing';

interface AcademicTask {
  id: string;
  category: 'milestone' | 'inquiry' | 'sync';
  initials: string;
  avatarBg: string;
  avatarColor: string;
  title: string;
  studentName: string;
  studentCode: string;
  cohort: string;
  courseOrPartner: string;
  details: string;
  dueDate: string;
  isUrgent?: boolean;
  statusBadge: string;
  statusBadgeColor: string;
  actionButtonText: string;
  milestoneId?: string;
  milestoneData?: ProjectMilestone;
  inquiryId?: string;
  inquiryData?: AcademicInquiry;
  syncId?: string;
  syncData?: any;
}

export const A01AcademicianDashboard: React.FC = () => {
  const { user } = useAuth();
  const academician = user?.academicianProfile;
  const { profile: facultyProfile } = useFacultyProfile();
  const facultyName = facultyProfile.fullName || academician?.fullName || 'Dr. Aris Thorne';
  const departmentName = facultyProfile.department || academician?.department?.name || 'Computer Science & Engineering';

  // Live dynamic stores
  const { advisees, assignedAdvisees, cohortAverageReadiness } = useAdvisees();
  const { milestones, pendingMilestones, approvedMilestones, revisionMilestones, updateMilestone } = useMilestones();
  const { inquiries, pendingInquiries, updateInquiry } = useInquiries();
  const { programs } = useCollaborationPrograms();
  const activePrograms = programs.filter(p => p.status === 'APPROVED');
  const { logs: mentorshipLogs } = useMentorshipLogs();

  // Component local states
  const [viewState, setViewState] = useState<ViewState>('active');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('all');
  const [selectedTask, setSelectedTask] = useState<AcademicTask | null>(null);

  // Student directory filters
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState<StudentFilter>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Review Modal interactive form state
  const [gradeInput, setGradeInput] = useState<string>('85');
  const [feedbackInput, setFeedbackInput] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Build dynamic milestone tasks
  const milestoneTasks: AcademicTask[] = milestones.map((m) => {
    const isUrgent = m.status === 'PENDING_REVIEW';
    return {
      id: `milestone-${m.id}`,
      category: 'milestone',
      initials: m.studentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST',
      avatarBg: m.status === 'PENDING_REVIEW' ? 'bg-[#4d8eff]/20' : 'bg-[#04b4a2]/20',
      avatarColor: m.status === 'PENDING_REVIEW' ? 'text-[#adc6ff]' : 'text-[#4fdbc8]',
      title: `${m.courseCode}: ${m.title}`,
      studentName: m.studentName,
      studentCode: m.studentId,
      cohort: 'Graduating 2026',
      courseOrPartner: `Course: ${m.courseCode} · ${m.courseName}`,
      details: m.description,
      dueDate: m.status === 'PENDING_REVIEW' ? `Submitted ${m.submittedDate} — Review Awaiting` : `Reviewed ${m.reviewedDate || m.submittedDate} · Grade: ${m.grade ?? 85}/100`,
      isUrgent: isUrgent,
      statusBadge: m.status === 'PENDING_REVIEW' ? 'Review Milestone' : m.status === 'APPROVED' ? `Approved (${m.grade ?? 88}%)` : 'Changes Requested',
      statusBadgeColor: m.status === 'PENDING_REVIEW' ? 'bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30' : m.status === 'APPROVED' ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40' : 'bg-amber-950/40 text-amber-300 border border-amber-800/40',
      actionButtonText: m.status === 'PENDING_REVIEW' ? 'Evaluate Submission' : 'Inspect Review',
      milestoneId: m.id,
      milestoneData: m,
    };
  });

  // Build dynamic advisory sync tasks from scheduled mentorship follow-ups
  // Pick advisees who have scheduled 1:1 follow-ups (avoiding duplication with pending milestone reviews)
  const pendingMilestoneStudentIds = new Set(pendingMilestones.map(m => m.studentId));
  const syncCandidateLogs = mentorshipLogs.filter(log => !pendingMilestoneStudentIds.has(log.studentId));
  const chosenSyncLogs = syncCandidateLogs.length >= 2 ? syncCandidateLogs.slice(0, 2) : mentorshipLogs.slice(0, 2);

  const syncTasks: AcademicTask[] = chosenSyncLogs.map((log, idx) => ({
    id: `sync-${log.id || idx}`,
    category: 'sync',
    initials: log.studentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST',
    avatarBg: 'bg-[#9b7fed]/20',
    avatarColor: 'text-[#cebdff]',
    title: `Advisory Follow-up: ${log.topic}`,
    studentName: log.studentName,
    studentCode: log.studentId,
    cohort: 'Graduating 2026',
    courseOrPartner: `Format: ${log.meetingFormat.replace(/_/g, ' ')} · ${log.durationMinutes} mins`,
    details: log.summary,
    dueDate: log.followUpDate ? `Scheduled Follow-up: ${log.followUpDate}` : `Session date: ${log.date}`,
    isUrgent: false,
    statusBadge: 'Advisory Sync',
    statusBadgeColor: 'bg-[#1d2a3e] text-[#adc6ff] border border-[#1b304c]',
    actionButtonText: 'View Follow-up',
    syncId: log.id,
    syncData: log,
  }));

  // Build dynamic inquiry tasks from real-time stored academic inquiries (Vikram Joshi & Kavita Rao)
  const inquiryTasks: AcademicTask[] = inquiries.map((inq) => ({
    id: `inquiry-${inq.id}`,
    category: 'inquiry',
    initials: inq.studentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST',
    avatarBg: inq.status === 'PENDING_FACULTY_ACTION' ? 'bg-[#9b7fed]/20' : 'bg-emerald-950/40',
    avatarColor: inq.status === 'PENDING_FACULTY_ACTION' ? 'text-[#cebdff]' : 'text-emerald-300',
    title: inq.title,
    studentName: inq.studentName,
    studentCode: inq.studentId,
    cohort: inq.academicYear || 'Graduating 2026',
    courseOrPartner: `${inq.department} · ${inq.inquiryTypeLabel}`,
    details: inq.details,
    dueDate: inq.status === 'PENDING_FACULTY_ACTION' ? `Submitted ${inq.submittedDate} — Action Required` : `Endorsed ${inq.respondedDate || inq.submittedDate}`,
    isUrgent: inq.status === 'PENDING_FACULTY_ACTION',
    statusBadge: inq.status === 'PENDING_FACULTY_ACTION' ? 'Waiver & Resource Request' : 'Endorsed & Approved',
    statusBadgeColor: inq.status === 'PENDING_FACULTY_ACTION' ? 'bg-[#9b7fed]/20 text-[#cebdff] border border-[#9b7fed]/30' : 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40',
    actionButtonText: inq.status === 'PENDING_FACULTY_ACTION' ? 'Review & Endorse' : 'Inspect Endorsement',
    inquiryId: inq.id,
    inquiryData: inq,
  }));

  const allCombinedTasks: AcademicTask[] = [...milestoneTasks, ...syncTasks, ...inquiryTasks];

  const filteredTasks = allCombinedTasks.filter((t) => {
    if (viewState === 'pending') {
      return (
        t.isUrgent ||
        (t.category === 'milestone' && t.milestoneData?.status === 'PENDING_REVIEW') ||
        (t.category === 'inquiry' && t.inquiryData?.status === 'PENDING_FACULTY_ACTION')
      );
    }
    if (viewState === 'deadlines') {
      return t.isUrgent;
    }
    if (taskCategory === 'all') return true;
    return t.category === taskCategory;
  });

  // Filter students for the on-page roster
  const filteredStudents = advisees.filter((student) => {
    // Search query
    if (studentSearch.trim() !== '') {
      const q = studentSearch.toLowerCase();
      const match =
        student.fullName.toLowerCase().includes(q) ||
        student.studentId.toLowerCase().includes(q) ||
        student.department.toLowerCase().includes(q) ||
        student.targetRole.toLowerCase().includes(q) ||
        student.topSkills.some(s => s.name.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Category Filter
    if (studentFilter === 'assigned') {
      return student.isAssignedAdvisee;
    }
    if (studentFilter === 'pending_milestone') {
      return student.pendingMilestonesCount > 0 || milestones.some(m => m.studentId === student.studentId && m.status === 'PENDING_REVIEW');
    }
    if (studentFilter === 'high_readiness') {
      return student.readinessScore >= 80;
    }
    if (studentFilter === 'developing') {
      return student.readinessScore < 75;
    }

    return true;
  });

  // Open modal handler
  const handleOpenTask = (task: AcademicTask) => {
    setSelectedTask(task);
    if (task.category === 'milestone' && task.milestoneData) {
      setGradeInput(task.milestoneData.grade?.toString() || '88');
      setFeedbackInput(task.milestoneData.feedbackRemarks || '');
    } else if (task.category === 'inquiry' && task.inquiryData) {
      setFeedbackInput(task.inquiryData.facultyRemarks || '');
    } else {
      setGradeInput('85');
      setFeedbackInput('');
    }
  };

  // Submit milestone evaluation
  const handleEvaluateMilestone = (newStatus: 'APPROVED' | 'CHANGES_REQUESTED') => {
    if (!selectedTask || !selectedTask.milestoneId) return;
    const gradeNum = parseInt(gradeInput, 10);
    const validGrade = isNaN(gradeNum) ? 85 : Math.max(0, Math.min(100, gradeNum));

    updateMilestone(selectedTask.milestoneId, {
      status: newStatus,
      grade: validGrade,
      feedbackRemarks: feedbackInput || (newStatus === 'APPROVED' ? 'Approved by faculty advisor.' : 'Revisions requested by faculty advisor.')
    });
    showToast(
      newStatus === 'APPROVED'
        ? `Milestone "${selectedTask.title}" has been approved with grade ${validGrade}%!`
        : `Revisions requested for "${selectedTask.title}". Feedback dispatched to student.`
    );
    setSelectedTask(null);
  };

  // Submit inquiry endorsement / decision
  const handleEvaluateInquiry = (newStatus: 'ENDORSED' | 'REJECTED') => {
    if (!selectedTask || !selectedTask.inquiryId) return;

    updateInquiry(selectedTask.inquiryId, {
      status: newStatus,
      facultyRemarks: feedbackInput || (newStatus === 'ENDORSED' ? 'Request formally endorsed and approved by faculty advisor.' : 'Request declined. Please consult during faculty advising office hours.')
    });
    showToast(
      newStatus === 'ENDORSED'
        ? `Inquiry "${selectedTask.title}" has been endorsed and approved!`
        : `Inquiry response recorded. Notification dispatched to student.`
    );
    setSelectedTask(null);
  };

  // Complete advisory sync follow-up
  const handleCompleteSync = () => {
    if (!selectedTask) return;
    showToast(`Advisory follow-up record confirmed for ${selectedTask.studentName}.`);
    setSelectedTask(null);
  };

  // Simulate downloading a deliverable
  const handleDownloadDeliverable = (filename: string) => {
    showToast(`Downloading deliverable: ${filename}`);
  };

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#1d2a3e] border border-[#4fdbc8] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#4fdbc8]">SkillBridge System Notification</div>
            <div className="text-xs text-slate-200 mt-0.5">{toastMessage}</div>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#c2c6d6] hover:text-white ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Simulator Mode Controller Banner */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-2.5 bg-[#020e21] border-b border-[#132033] flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-ping"></span>
          <span className="text-[11px] text-[#4fdbc8] tracking-wider uppercase font-bold">REAL-TIME DATA WORKSPACE:</span>
          <span className="text-xs text-[#c2c6d6] font-medium">Fall 2026 Academic Semester · {departmentName}</span>
        </div>

        {/* View Switching Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#132033] border border-[#1d2a3e] rounded-xl text-xs">
          <button
            type="button"
            onClick={() => { setViewState('active'); setTaskCategory('all'); }}
            className={`px-3 py-1 rounded transition-all font-semibold ${
              viewState === 'active'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            All Active Tasks ({allCombinedTasks.length})
          </button>
          <button
            type="button"
            onClick={() => { setViewState('pending'); setTaskCategory('all'); }}
            className={`px-3 py-1 rounded transition-all ${
              viewState === 'pending'
                ? 'bg-[#4d8eff] text-[#00285d] font-semibold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Action Required ({pendingMilestones.length + pendingInquiries.length})
          </button>
          <button
            type="button"
            onClick={() => { setViewState('deadlines'); setTaskCategory('all'); }}
            className={`px-3 py-1 rounded transition-all ${
              viewState === 'deadlines'
                ? 'bg-[#4d8eff] text-[#00285d] font-semibold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Approaching Deadlines ({allCombinedTasks.filter(t => t.isUrgent).length})
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[#c2c6d6] text-xs">
          <School className="w-4 h-4 text-[#cebdff]" />
          <span>College Administration · Live Faculty Portal</span>
        </div>
      </div>

      {/* Main Page Layout */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 flex-1">
        {/* Header Banner: Faculty Profile Greeting */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
                Welcome back, {facultyName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] text-[10px] font-bold uppercase tracking-wider border border-[#04b4a2]/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8]"></span>
                LIVE FACULTY WORKSPACE
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#c2c6d6]">
              Department of {departmentName} · Academic Advising &amp; Review Portal · {advisees.length} Total Enrolled Students
            </p>
          </div>

          {/* Quick Header Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/academician/students"
              className="px-4 py-2.5 rounded-xl bg-[#1d2a3e] hover:bg-[#28354a] text-white text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border border-[#132033]"
            >
              <Users className="w-4 h-4 text-[#4fdbc8]" />
              <span>Full Student Directory ({advisees.length})</span>
            </Link>

            <Link
              to="/academician/milestones"
              className="px-4 py-2.5 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-md shadow-[#4d8eff]/20"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Review Submissions ({pendingMilestones.length})</span>
            </Link>

            <Link
              to="/academician/mentorship"
              className="px-4 py-2.5 rounded-xl bg-[#1d2a3e] hover:bg-[#28354a] text-white text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border border-[#132033]"
            >
              <MessageSquare className="w-4 h-4 text-[#cebdff]" />
              <span>Mentoring Logs ({mentorshipLogs.length})</span>
            </Link>
          </div>
        </div>

        {/* Live Synchronized Faculty Metric Cards Grid (4 across) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Metric 1: Advisees */}
          <Link
            to="/academician/students"
            className="bg-[#0e1c2f] hover:bg-[#132033] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between gap-3 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#c2c6d6] uppercase tracking-wider">ASSIGNED ADVISEES</span>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-bold text-white font-display">{assignedAdvisees.length}</span>
                  <span className="text-sm font-semibold text-[#4fdbc8]">Advisees ({advisees.length} Enrolled)</span>
                </div>
                <p className="text-xs text-[#c2c6d6] mt-1">Avg cohort readiness: <span className="text-[#4fdbc8] font-bold">{cohortAverageReadiness}%</span></p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#4fdbc8]"></span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs text-[#adc6ff] group-hover:text-white transition-colors font-semibold pt-2 border-t border-[#132033]">
              <span>Manage student roster ({advisees.length})</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Metric 2: Project Reviews */}
          <Link
            to="/academician/milestones"
            className="bg-[#0e1c2f] hover:bg-[#132033] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between gap-3 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#c2c6d6] uppercase tracking-wider">PENDING PROJECT REVIEWS</span>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-bold text-white font-display">{pendingMilestones.length}</span>
                  <span className="text-sm font-semibold text-[#cebdff]">Submissions</span>
                </div>
                <p className="text-xs text-[#c2c6d6] mt-1">{approvedMilestones.length} approved · {revisionMilestones.length} revisions</p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#4d8eff]"></span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs text-[#adc6ff] group-hover:text-white transition-colors font-semibold pt-2 border-t border-[#132033]">
              <span>Open review queue ({pendingMilestones.length})</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Metric 3: Active Collaborations */}
          <Link
            to="/academician/collaborations"
            className="bg-[#0e1c2f] hover:bg-[#132033] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between gap-3 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#c2c6d6] uppercase tracking-wider">INDUSTRY COLLABORATIONS</span>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-bold text-white font-display">{activePrograms.length}</span>
                  <span className="text-sm font-semibold text-[#4fdbc8]">Active Tracks</span>
                </div>
                <p className="text-xs text-[#c2c6d6] mt-1">Corporate FDPs, research &amp; co-ops</p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#cebdff]"></span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs text-[#adc6ff] group-hover:text-white transition-colors font-semibold pt-2 border-t border-[#132033]">
              <span>Browse corporate tracks</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Metric 4: Mentorship Sessions */}
          <Link
            to="/academician/mentorship"
            className="bg-[#0e1c2f] hover:bg-[#132033] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between gap-3 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#c2c6d6] uppercase tracking-wider">MENTORSHIP LOGS</span>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-bold text-white font-display">{mentorshipLogs.length}</span>
                  <span className="text-sm font-semibold text-[#c2c6d6]">Sessions Logged</span>
                </div>
                <p className="text-xs text-[#c2c6d6] mt-1">Direct advisory records &amp; action items</p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#2d3a4e]"></span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs text-[#adc6ff] group-hover:text-white transition-colors font-semibold pt-2 border-t border-[#132033]">
              <span>Inspect mentorship log</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* View Switch: Empty State vs Regular Content */}
        {viewState === 'empty' ? (
          <div className="w-full bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-12 flex flex-col items-center justify-center text-center gap-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#04b4a2]/20 border border-[#04b4a2]/30 text-[#4fdbc8] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="flex flex-col gap-1 max-w-lg">
              <h3 className="text-xl sm:text-2xl font-bold text-white font-display">All reviews completed, {facultyName}!</h3>
              <p className="text-xs sm:text-sm text-[#c2c6d6]">
                Department of {departmentName} · You have 0 pending milestone evaluations.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setViewState('active')}
                className="px-4 py-2.5 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold shadow-md"
              >
                Return to Active View
              </button>
              <Link
                to="/academician/students"
                className="px-4 py-2.5 rounded-xl bg-[#1d2a3e] text-white hover:bg-[#28354a] text-xs font-semibold border border-[#132033]"
              >
                Browse Student Directory
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* ======================================================== */}
            {/* FULL ENROLLED STUDENTS DIRECTORY & ADVISEES ROSTER SECTION */}
            {/* ======================================================== */}
            <div className="w-full bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 flex flex-col gap-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#132033]">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-bold text-white font-display flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#4fdbc8]" />
                      <span>Enrolled Students &amp; Faculty Advisee Roster</span>
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] text-[11px] font-bold border border-[#04b4a2]/30">
                      LIVE SYNC ({advisees.length} STUDENTS)
                    </span>
                  </div>
                  <p className="text-xs text-[#c2c6d6]">
                    Real-time roster of all enrolled students, assigned advisees, active project titles, readiness scores, and milestone evaluation status.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
                    className="px-3 py-1.5 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-xs font-semibold text-[#adc6ff] border border-[#1d2a3e] transition-colors flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>View: {viewMode === 'cards' ? 'Grid Cards' : 'Compact Table'}</span>
                  </button>
                  <Link
                    to="/academician/students"
                    className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Full Directory</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8c909f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search by student name, roll ID (e.g. 2022CS045), target role, department, or skill..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#132033] border border-[#1d2a3e] text-xs text-white placeholder-[#8c909f] focus:outline-none focus:border-[#4d8eff] transition-all"
                  />
                  {studentSearch && (
                    <button
                      onClick={() => setStudentSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c909f] hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
                  <button
                    type="button"
                    onClick={() => setStudentFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                      studentFilter === 'all'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'bg-[#132033] text-[#c2c6d6] hover:text-white border border-[#1d2a3e]'
                    }`}
                  >
                    All ({advisees.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentFilter('assigned')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                      studentFilter === 'assigned'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'bg-[#132033] text-[#c2c6d6] hover:text-white border border-[#1d2a3e]'
                    }`}
                  >
                    Advisees ({assignedAdvisees.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentFilter('pending_milestone')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      studentFilter === 'pending_milestone'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'bg-[#132033] text-[#c2c6d6] hover:text-white border border-[#1d2a3e]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#4fdbc8]"></span>
                    Pending Review ({advisees.filter(s => s.pendingMilestonesCount > 0 || milestones.some(m => m.studentId === s.studentId && m.status === 'PENDING_REVIEW')).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentFilter('high_readiness')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                      studentFilter === 'high_readiness'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'bg-[#132033] text-[#c2c6d6] hover:text-white border border-[#1d2a3e]'
                    }`}
                  >
                    High Readiness &ge;80%
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentFilter('developing')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                      studentFilter === 'developing'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'bg-[#132033] text-[#c2c6d6] hover:text-white border border-[#1d2a3e]'
                    }`}
                  >
                    Developing &lt;75%
                  </button>
                </div>
              </div>

              {/* Student Cards Grid View */}
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredStudents.map((student) => {
                    const studentPending = milestones.filter(m => m.studentId === student.studentId && m.status === 'PENDING_REVIEW');
                    const hasPending = studentPending.length > 0 || student.pendingMilestonesCount > 0;
                    const readinessColor =
                      student.readinessScore >= 80
                        ? 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40'
                        : student.readinessScore >= 70
                        ? 'text-sky-300 bg-sky-950/40 border-sky-800/40'
                        : 'text-amber-300 bg-amber-950/40 border-amber-800/40';

                    const readinessBarBg =
                      student.readinessScore >= 80
                        ? 'bg-[#4fdbc8]'
                        : student.readinessScore >= 70
                        ? 'bg-[#4d8eff]'
                        : 'bg-[#ffb74d]';

                    return (
                      <div
                        key={student.id}
                        className="bg-[#132033] hover:bg-[#18283e] border border-[#1d2a3e] hover:border-[#4d8eff]/40 rounded-xl p-4 flex flex-col justify-between gap-3.5 transition-all group shadow-sm"
                      >
                        {/* Top: Avatar & Identification */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-11 h-11 rounded-xl bg-[#1d2a3e] border border-[#28354a] text-[#4fdbc8] flex items-center justify-center font-bold text-sm shrink-0 group-hover:scale-105 transition-transform">
                              {student.avatarInitials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-bold text-white text-sm group-hover:text-[#adc6ff] transition-colors truncate">
                                  {student.fullName}
                                </h3>
                                {student.isAssignedAdvisee && (
                                  <span className="px-1.5 py-0.2 rounded bg-[#04b4a2]/20 text-[#4fdbc8] text-[9px] font-bold border border-[#04b4a2]/30">
                                    ADVISEE
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-[#c2c6d6] font-mono mt-0.5">
                                <span>{student.studentId}</span>
                                <span>·</span>
                                <span>{student.academicYear}</span>
                              </div>
                            </div>
                          </div>

                          <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#adc6ff] text-[11px] font-bold border border-[#28354a] shrink-0">
                            {student.cgpa.toFixed(1)} CGPA
                          </span>
                        </div>

                        {/* Department & Project Info */}
                        <div className="flex flex-col gap-1 text-xs">
                          <div className="text-[#8c909f] text-[11px] font-medium truncate">
                            {student.department}
                          </div>
                          <div className="text-white text-xs font-semibold line-clamp-1">
                            {student.activeProjectTitle || 'General Capstone Track'}
                          </div>
                          <div className="text-[#adc6ff] text-[11px] truncate mt-0.5">
                            Target: <span className="text-white font-medium">{student.targetRole}</span>
                          </div>
                        </div>

                        {/* Industry Readiness Progress Bar */}
                        <div className="bg-[#0e1c2f] p-2.5 rounded-lg border border-[#1d2a3e] flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#c2c6d6] font-medium">Industry Readiness</span>
                            <span className={`font-bold px-1.5 py-0.2 rounded text-[10px] border ${readinessColor}`}>
                              {typeof student.readinessScore === 'number' ? (Number.isInteger(student.readinessScore) ? student.readinessScore : student.readinessScore.toFixed(1)) : student.readinessScore}% · {student.readinessBand}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${readinessBarBg} rounded-full transition-all duration-500`}
                              style={{ width: `${student.readinessScore}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Top Skills Tags */}
                        <div className="flex flex-wrap gap-1.5">
                          {student.topSkills.slice(0, 3).map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#c2c6d6] text-[10px] font-medium border border-[#28354a]"
                            >
                              {skill.name} ({skill.score}%)
                            </span>
                          ))}
                        </div>

                        {/* Submission status or pending badge */}
                        {hasPending && (
                          <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40 flex items-center justify-between gap-2 text-xs text-amber-300">
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                              <span>Project Milestone Awaiting Review</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const m = studentPending[0] || milestones.find(ms => ms.studentId === student.studentId);
                                if (m) {
                                  handleOpenTask({
                                    id: `milestone-${m.id}`,
                                    category: 'milestone',
                                    initials: student.avatarInitials,
                                    avatarBg: 'bg-[#4d8eff]/20',
                                    avatarColor: 'text-[#adc6ff]',
                                    title: `${m.courseCode}: ${m.title}`,
                                    studentName: m.studentName,
                                    studentCode: m.studentId,
                                    cohort: student.academicYear,
                                    courseOrPartner: `Course: ${m.courseCode} · ${m.courseName}`,
                                    details: m.description,
                                    dueDate: `Submitted ${m.submittedDate}`,
                                    isUrgent: true,
                                    statusBadge: 'Review Milestone',
                                    statusBadgeColor: 'bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30',
                                    actionButtonText: 'Evaluate Submission',
                                    milestoneId: m.id,
                                    milestoneData: m
                                  });
                                }
                              }}
                              className="px-2 py-0.5 rounded bg-amber-400 text-amber-950 text-[10px] font-bold hover:bg-amber-300 transition-colors"
                            >
                              Review Now
                            </button>
                          </div>
                        )}

                        {/* Bottom Action Buttons */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#1d2a3e] gap-2">
                          <Link
                            to={`/academician/mentorship?studentId=${student.studentId}`}
                            className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold border border-[#1d2a3e] transition-colors flex items-center gap-1"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#cebdff]" />
                            <span>Log Advisory</span>
                          </Link>

                          <Link
                            to={`/academician/students/${student.studentId}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                          >
                            <span>Dossier</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Compact Table View */
                <div className="w-full overflow-x-auto rounded-xl border border-[#1d2a3e]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#020e21] text-[#c2c6d6] border-b border-[#1d2a3e]">
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Student / Roll ID</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Department &amp; Year</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Target Role</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">CGPA</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Readiness Meter</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Milestones</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1d2a3e]">
                      {filteredStudents.map((student) => {
                        const studentPending = milestones.filter(m => m.studentId === student.studentId && m.status === 'PENDING_REVIEW');
                        return (
                          <tr key={student.id} className="hover:bg-[#132033] transition-colors">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-[#1d2a3e] text-[#4fdbc8] flex items-center justify-center font-bold text-xs shrink-0">
                                  {student.avatarInitials}
                                </div>
                                <div>
                                  <div className="font-bold text-white flex items-center gap-1.5">
                                    <span>{student.fullName}</span>
                                    {student.isAssignedAdvisee && (
                                      <span className="px-1.5 py-0.2 rounded bg-[#04b4a2]/20 text-[#4fdbc8] text-[9px] font-bold">
                                        Advisee
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono text-[#8c909f] text-[11px]">{student.studentId}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-[#c2c6d6]">
                              <div>{student.department}</div>
                              <span className="text-[11px] text-[#8c909f]">{student.academicYear}</span>
                            </td>
                            <td className="p-3 text-white font-medium">
                              {student.targetRole}
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#adc6ff] font-bold font-mono">
                                {student.cgpa.toFixed(1)}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="w-24 h-1.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${student.readinessScore >= 80 ? 'bg-[#4fdbc8]' : 'bg-[#4d8eff]'} rounded-full`}
                                    style={{ width: `${student.readinessScore}%` }}
                                  ></div>
                                </div>
                                <span className="font-bold text-white">
                                  {typeof student.readinessScore === 'number' ? (Number.isInteger(student.readinessScore) ? student.readinessScore : student.readinessScore.toFixed(1)) : student.readinessScore}%
                                </span>
                              </div>
                            </td>
                            <td className="p-3">
                              {studentPending.length > 0 ? (
                                <span className="px-2 py-0.5 rounded bg-amber-950/40 text-amber-300 text-[10px] font-bold border border-amber-800/40">
                                  {studentPending.length} Pending Review
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#4fdbc8] text-[10px]">
                                  Up to date
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Link
                                  to={`/academician/students/${student.studentId}`}
                                  className="px-2.5 py-1 rounded bg-[#4d8eff] text-[#00285d] font-bold hover:bg-[#adc6ff] text-xs transition-colors"
                                >
                                  Dossier →
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {filteredStudents.length === 0 && (
                <div className="p-8 bg-[#020e21] rounded-xl text-center border border-[#1d2a3e] flex flex-col items-center justify-center gap-2">
                  <Users className="w-8 h-8 text-[#8c909f]" />
                  <p className="text-sm font-semibold text-white">No students matched "{studentSearch}"</p>
                  <p className="text-xs text-[#8c909f]">Try modifying your search or reset the filters.</p>
                  <button
                    onClick={() => { setStudentSearch(''); setStudentFilter('all'); }}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-[#132033] text-white text-xs font-semibold"
                  >
                    Reset Search Filters
                  </button>
                </div>
              )}
            </div>

            {/* ======================================================== */}
            {/* SECTION A: MY TASKS & MILESTONE REVIEWS (FULL WIDTH) */}
            {/* ======================================================== */}
            <div className="w-full bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#132033]">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-white font-display">
                    My Tasks &amp; Milestone Reviews
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-[#04b4a2]/20 text-[#4fdbc8] text-[10px] uppercase font-bold border border-[#04b4a2]/30">
                    LIVE QUEUE ({filteredTasks.length})
                  </span>
                </div>

                {/* Task Category Filters */}
                <div className="flex items-center gap-1.5 p-1 bg-[#132033] border border-[#1d2a3e] rounded-xl text-xs overflow-x-auto pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => { setTaskCategory('all'); setViewState('active'); }}
                    className={`px-2.5 py-1 rounded font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      taskCategory === 'all'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'text-[#c2c6d6] hover:text-white'
                    }`}
                  >
                    All ({allCombinedTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTaskCategory('milestone'); setViewState('active'); }}
                    className={`px-2.5 py-1 rounded font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      taskCategory === 'milestone'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'text-[#c2c6d6] hover:text-white'
                    }`}
                  >
                    Milestones ({milestoneTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTaskCategory('sync'); setViewState('active'); }}
                    className={`px-2.5 py-1 rounded font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      taskCategory === 'sync'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'text-[#c2c6d6] hover:text-white'
                    }`}
                  >
                    Advisory Syncs ({syncTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTaskCategory('inquiry'); setViewState('active'); }}
                    className={`px-2.5 py-1 rounded font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      taskCategory === 'inquiry'
                        ? 'bg-[#4d8eff] text-[#00285d]'
                        : 'text-[#c2c6d6] hover:text-white'
                    }`}
                  >
                    Inquiries ({inquiryTasks.length})
                  </button>
                </div>
              </div>

              {/* Tasks List */}
              <div className="flex flex-col gap-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 bg-[#132033] border border-[#1d2a3e] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-500 hover:bg-[#1d2a3e]/80 transition-all"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className={`w-10 h-10 rounded-xl ${task.avatarBg} ${task.avatarColor} flex items-center justify-center shrink-0 font-bold text-sm border border-slate-700/40`}>
                        {task.initials}
                      </div>
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm">
                            {task.title}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#04b4a2]/20 text-[#4fdbc8] text-[10px] font-medium border border-[#04b4a2]/30">
                            Student-shared
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#4fdbc8] text-[10px] font-mono">
                            {task.cohort}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#c2c6d6] text-[10px] font-mono">
                            {task.studentCode}
                          </span>
                        </div>
                        <p className="text-xs text-[#c2c6d6]">
                          Student: <span className="text-white font-semibold">{task.studentName}</span> · {task.courseOrPartner}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[#c2c6d6] mt-1 flex-wrap">
                          {task.isUrgent ? (
                            <span className="flex items-center gap-1 text-red-400 font-semibold px-2 py-0.5 rounded bg-red-950/40 border border-red-800/40">
                              <Clock className="w-3.5 h-3.5" />
                              {task.dueDate}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-slate-300">
                              <Calendar className="w-3.5 h-3.5 text-[#adc6ff]" />
                              {task.dueDate}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1d2a3e] w-full sm:w-auto justify-between sm:justify-end">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${task.statusBadgeColor}`}>
                        {task.statusBadge}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenTask(task)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] text-[#00285d] hover:bg-[#adc6ff] text-xs font-bold transition-all shadow-sm"
                      >
                        {task.actionButtonText}
                      </button>
                    </div>
                  </div>
                ))}

                {filteredTasks.length === 0 && (
                  <div className="p-8 text-center bg-[#020e21] rounded-xl border border-[#1d2a3e] text-xs text-[#8c909f]">
                    No active tasks found in this view category.
                  </div>
                )}
              </div>
            </div>

            {/* ========================================================================= */}
            {/* HORIZONTAL 3-COLUMN ROW: STUDENT ACTIVITY | QUICK ACTIONS | UPCOMING ACTIVITIES */}
            {/* ========================================================================= */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {/* CARD 1: Recent Student Activity Feed */}
              <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm h-full">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#132033]">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-white font-display">
                        Recent Activity
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">
                        LIVE FEED
                      </span>
                    </div>
                    <span className="text-[11px] text-[#c2c6d6]">Real-time</span>
                  </div>

                  {/* Compact Privacy Notice */}
                  <div className="p-2.5 bg-[#132033] border border-[#1d2a3e] rounded-lg flex items-center gap-2 text-[11px] text-[#c2c6d6]">
                    <Info className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                    <span className="truncate">Advisee records scoped to academic evaluation.</span>
                  </div>

                  {/* Dynamic Activity Feed Items */}
                  <div className="flex flex-col gap-3">
                    {/* Item 1 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex items-start gap-3 hover:bg-[#18283e] transition-all">
                      <div className="w-7 h-7 rounded-full bg-[#04b4a2]/20 border border-[#04b4a2]/30 text-[#4fdbc8] flex items-center justify-center shrink-0 mt-0.5">
                        <Upload className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <p className="text-xs text-slate-200 line-clamp-2">
                          <span className="font-semibold text-[#adc6ff]">Shikhaa Nagar (2022CS045)</span> submitted Milestone 2: Task Scheduling &amp; Telemetry.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-[#8c909f] mt-1">
                          <span>Today, 10:30 AM</span>
                          <Link to="/academician/milestones" className="text-[#4fdbc8] hover:underline font-semibold">
                            Review →
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex items-start gap-3 hover:bg-[#18283e] transition-all">
                      <div className="w-7 h-7 rounded-full bg-[#4d8eff]/20 border border-[#4d8eff]/30 text-[#adc6ff] flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <p className="text-xs text-slate-200 line-clamp-2">
                          <span className="font-semibold text-[#adc6ff]">Priya Sharma (2022CS108)</span> submitted Milestone 3: Token Bucket Rate Limiter with Raft.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-[#8c909f] mt-1">
                          <span>Yesterday, 04:15 PM</span>
                          <Link to="/academician/milestones" className="text-[#4fdbc8] hover:underline font-semibold">
                            Review →
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex items-start gap-3 hover:bg-[#18283e] transition-all">
                      <div className="w-7 h-7 rounded-full bg-[#9b7fed]/20 border border-[#9b7fed]/30 text-[#cebdff] flex items-center justify-center shrink-0 mt-0.5">
                        <Award className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <p className="text-xs text-slate-200 line-clamp-2">
                          <span className="font-semibold text-[#adc6ff]">Rohan Verma (2022IT061)</span> submitted Milestone 1: SQL Optimization Benchmark.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-[#8c909f] mt-1">
                          <span>2 days ago</span>
                          <Link to="/academician/milestones" className="text-[#4fdbc8] hover:underline font-semibold">
                            Review →
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Item 4 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex items-start gap-3 hover:bg-[#18283e] transition-all">
                      <div className="w-7 h-7 rounded-full bg-[#28354a] text-[#c2c6d6] flex items-center justify-center shrink-0 mt-0.5">
                        <Upload className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <p className="text-xs text-slate-200 line-clamp-2">
                          <span className="font-semibold text-[#adc6ff]">Aarav Patel (2022CS042)</span> uploaded benchmark telemetry logs.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-[#8c909f] mt-1">
                          <span>Oct 28, 2026</span>
                          <Link to="/academician/milestones" className="text-[#4fdbc8] hover:underline font-semibold">
                            Review →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to="/academician/milestones"
                  className="w-full py-2.5 rounded-lg bg-[#132033] hover:bg-[#18283e] text-center text-[#adc6ff] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border border-[#1d2a3e]"
                >
                  <span>View All Student Submissions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* CARD 2: Quick Actions Panel */}
              <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm h-full">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#132033]">
                    <span className="text-base font-bold text-white font-display">Quick Actions</span>
                    <Sparkles className="w-4 h-4 text-[#cebdff]" />
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <Link
                      to="/academician/students"
                      className="w-full p-3 bg-[#132033] hover:bg-[#18283e] border border-[#1d2a3e] rounded-xl text-left flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#4d8eff]/20 text-[#adc6ff] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Users className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#adc6ff] transition-colors truncate">
                            View My Students
                          </span>
                          <span className="text-[11px] text-[#c2c6d6] truncate">
                            {assignedAdvisees.length} advisees ({advisees.length} total enrolled).
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#c2c6d6] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>

                    <Link
                      to="/academician/milestones"
                      className="w-full p-3 bg-[#132033] hover:bg-[#18283e] border border-[#1d2a3e] rounded-xl text-left flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#04b4a2]/20 text-[#4fdbc8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <CheckSquare className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#4fdbc8] transition-colors truncate">
                            Review Projects
                          </span>
                          <span className="text-[11px] text-[#c2c6d6] truncate">
                            {pendingMilestones.length} deliverables awaiting evaluation.
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#c2c6d6] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>

                    <Link
                      to="/academician/collaborations"
                      className="w-full p-3 bg-[#132033] hover:bg-[#18283e] border border-[#1d2a3e] rounded-xl text-left flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#9b7fed]/20 text-[#cebdff] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Handshake className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#cebdff] transition-colors truncate">
                            Explore Industry Tracks
                          </span>
                          <span className="text-[11px] text-[#c2c6d6] truncate">
                            Browse faculty training, FDPs &amp; co-ops.
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#c2c6d6] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>

                    <Link
                      to="/academician/mentorship"
                      className="w-full p-3 bg-[#132033] hover:bg-[#18283e] border border-[#1d2a3e] rounded-xl text-left flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#28354a] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#adc6ff] transition-colors truncate">
                            Open Mentoring
                          </span>
                          <span className="text-[11px] text-[#c2c6d6] truncate">
                            {mentorshipLogs.length} logged sessions and follow-ups.
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#c2c6d6] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>
                  </div>
                </div>

                <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex items-center justify-between text-xs text-[#c2c6d6]">
                  <span>Faculty Active Role:</span>
                  <span className="text-[#4fdbc8] font-bold">Advisor &amp; Reviewer</span>
                </div>
              </div>

              {/* CARD 3: Upcoming Academic Activities */}
              <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm h-full">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#132033]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#adc6ff]" />
                      <h2 className="text-base font-bold text-white font-display">Upcoming Activities</h2>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">
                      SYNCED
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {/* Event 1 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex flex-col gap-1.5 hover:bg-[#18283e] transition-all">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#c2c6d6]">Thursday, Nov 06 · 02:30 PM</span>
                        <span className="px-1.5 py-0.2 rounded bg-[#9b7fed]/20 text-[#cebdff] text-[9px] font-bold border border-[#9b7fed]/30">FDP</span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-white truncate">Distributed Systems Pedagogy</span>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8c909f]">
                        <School className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                        <span className="truncate">SISTec Senate · DataScale Systems</span>
                      </div>
                    </div>

                    {/* Event 2 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex flex-col gap-1.5 hover:bg-[#18283e] transition-all">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#c2c6d6]">Tomorrow, 03:00 PM - 03:45 PM</span>
                        <span className="px-1.5 py-0.2 rounded bg-[#4d8eff]/20 text-[#adc6ff] text-[9px] font-bold border border-[#4d8eff]/30">Advisory</span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-white truncate">Mentorship: Raft Consensus</span>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8c909f]">
                        <Users className="w-3.5 h-3.5 text-[#cebdff] shrink-0" />
                        <span className="truncate">Priya Sharma (2022CS108)</span>
                      </div>
                    </div>

                    {/* Event 3 */}
                    <div className="p-3 bg-[#132033] border border-[#1d2a3e] rounded-xl flex flex-col gap-1.5 hover:bg-[#18283e] transition-all">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#c2c6d6]">Friday, Nov 07 · 11:00 AM</span>
                        <span className="px-1.5 py-0.2 rounded bg-[#04b4a2]/20 text-[#4fdbc8] text-[9px] font-bold border border-[#04b4a2]/30">Review</span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-white truncate">Capstone Milestone 2 Walkthrough</span>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8c909f]">
                        <Users className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                        <span className="truncate">Shikhaa Nagar (2022CS045) · Lab 4B</span>
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to="/academician/mentorship"
                  className="w-full py-2.5 rounded-lg bg-[#132033] hover:bg-[#18283e] text-center text-[#adc6ff] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border border-[#1d2a3e]"
                >
                  <span>View Mentorship Calendar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </>
        )}

        {/* Advisory Compliance Banner */}
        <div className="w-full p-4 bg-[#020e21] border border-[#132033] rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-inner">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#4fdbc8] shrink-0" />
            <span className="text-xs text-[#c2c6d6]">
              <strong className="text-white">Live Faculty Portal:</strong> All records, advisee milestones, and tracks are synchronized with active student submissions. For collegiate academic advising and credit endorsement.
            </span>
          </div>
          <span className="px-3 py-1 rounded bg-[#132033] text-[#c2c6d6] font-mono text-[11px] shrink-0 border border-[#1d2a3e]">
            Department: {departmentName}
          </span>
        </div>
      </main>

      {/* ======================================================== */}
      {/* INTERACTIVE MILESTONE EVALUATION & REVIEW MODAL */}
      {/* ======================================================== */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1d2a3e] border border-[#28354a] rounded-xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-4 my-8 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#28354a]">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl ${selectedTask.avatarBg} ${selectedTask.avatarColor} flex items-center justify-center font-bold text-sm shrink-0`}>
                  {selectedTask.initials}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedTask.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-[#c2c6d6] mt-0.5">
                    <span>Student: <strong className="text-white">{selectedTask.studentName}</strong></span>
                    <span>·</span>
                    <span className="font-mono">{selectedTask.studentCode}</span>
                    <span>·</span>
                    <span>{selectedTask.cohort}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="text-[#c2c6d6] hover:text-white p-1 rounded-lg hover:bg-[#132033]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Course & Submission Info */}
            <div className="p-3.5 bg-[#020e21] border border-[#28354a] rounded-lg text-xs text-slate-300 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#adc6ff]">
                  Submission Details &amp; Objectives
                </span>
                <span className="text-[11px] text-[#4fdbc8] font-mono">
                  {selectedTask.courseOrPartner}
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">{selectedTask.details}</p>
              <div className="flex items-center gap-2 text-xs text-[#4fdbc8] pt-1 border-t border-[#132033]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Explicit student submission verified for collegiate academic advising review.</span>
              </div>
            </div>

            {/* CATEGORY 1: MILESTONE REVIEW MODAL */}
            {selectedTask.category === 'milestone' && (
              <>
                {/* Submitted Deliverables List with simulated download */}
                {selectedTask.milestoneData?.deliverables && selectedTask.milestoneData.deliverables.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-[#c2c6d6] flex items-center justify-between">
                      <span>Attached Student Deliverables ({selectedTask.milestoneData.deliverables.length})</span>
                      <span className="text-[11px] text-[#8c909f]">Click to inspect or download</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedTask.milestoneData.deliverables.map((del, dIdx) => (
                        <div
                          key={dIdx}
                          className="p-2.5 bg-[#020e21] border border-[#28354a] hover:border-[#4d8eff] rounded-lg flex items-center justify-between gap-2 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[#4d8eff] shrink-0" />
                            <div className="truncate">
                              <div className="font-medium text-white truncate">{del.name}</div>
                              <div className="text-[10px] text-[#8c909f]">{del.type} · {del.size}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownloadDeliverable(del.name)}
                            className="px-2 py-1 rounded bg-[#132033] hover:bg-[#28354a] text-[#adc6ff] text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Get</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grading Input (0-100) */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#c2c6d6]">
                      Academic Evaluation Score (0 - 100)
                    </label>
                    <span className="text-xs font-mono font-bold text-[#4fdbc8]">
                      Grade Band: {parseInt(gradeInput) >= 90 ? 'A+ (Exemplary)' : parseInt(gradeInput) >= 80 ? 'A (Proficient)' : parseInt(gradeInput) >= 70 ? 'B+ (Satisfactory)' : 'Revisions Required'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative w-32">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={gradeInput}
                        onChange={(e) => setGradeInput(e.target.value)}
                        className="w-full p-2.5 rounded-lg bg-[#020e21] border border-[#28354a] text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#4d8eff] text-center"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8c909f]">/ 100</span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {['95', '88', '82', '75'].map((quickScore) => (
                        <button
                          key={quickScore}
                          type="button"
                          onClick={() => setGradeInput(quickScore)}
                          className="px-2.5 py-1 rounded bg-[#132033] hover:bg-[#28354a] text-[#adc6ff] text-xs font-semibold border border-[#28354a] transition-colors cursor-pointer"
                        >
                          {quickScore}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Feedback / Evaluation Remarks Textarea */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[#c2c6d6]">
                    Faculty Feedback &amp; Milestone Endorsement Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    placeholder="Enter specific advising remarks, required revisions, or praise for student architecture..."
                    className="w-full p-2.5 rounded-lg bg-[#020e21] border border-[#28354a] text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setFeedbackInput("Exemplary architectural design and benchmark telemetry. Endorsed for next milestone.")}
                      className="text-[10px] text-[#8c909f] hover:text-[#adc6ff] bg-[#020e21] px-2 py-0.5 rounded border border-[#28354a] cursor-pointer"
                    >
                      + "Exemplary architectural design..."
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackInput("Approved with minor remarks. Ensure latency fallbacks are validated in stage 2.")}
                      className="text-[10px] text-[#8c909f] hover:text-[#adc6ff] bg-[#020e21] px-2 py-0.5 rounded border border-[#28354a] cursor-pointer"
                    >
                      + "Approved with minor remarks..."
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackInput("Revisions required: Please provide stress-test benchmark logs under 5k RPS.")}
                      className="text-[10px] text-[#8c909f] hover:text-[#adc6ff] bg-[#020e21] px-2 py-0.5 rounded border border-[#28354a] cursor-pointer"
                    >
                      + "Revisions required: stress-test..."
                    </button>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-between pt-3 border-t border-[#28354a] gap-3">
                  <span className="text-[11px] text-[#8c909f]">
                    Evaluated by: {facultyName} ({departmentName})
                  </span>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedTask(null)}
                      className="px-3.5 py-2 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEvaluateMilestone('CHANGES_REQUESTED')}
                      className="px-3.5 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors cursor-pointer"
                    >
                      Request Revisions
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEvaluateMilestone('APPROVED')}
                      className="px-4 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Endorse &amp; Approve</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* CATEGORY 2: STUDENT INQUIRY MODAL */}
            {selectedTask.category === 'inquiry' && (
              <>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[#c2c6d6]">
                    Faculty Advising &amp; Endorsement Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    placeholder="Provide advising remarks, endorse prerequisite waiver, or grant compute sandbox quota..."
                    className="w-full p-2.5 rounded-lg bg-[#020e21] border border-[#28354a] text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setFeedbackInput("Formally endorsed and approved based on student's verified academic standing and diagnostic score.")}
                      className="text-[10px] text-[#8c909f] hover:text-[#adc6ff] bg-[#020e21] px-2 py-0.5 rounded border border-[#28354a] cursor-pointer"
                    >
                      + "Formally endorsed based on verified standing..."
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackInput("Approved departmental compute resource quota in Systems Telemetry Lab.")}
                      className="text-[10px] text-[#8c909f] hover:text-[#adc6ff] bg-[#020e21] px-2 py-0.5 rounded border border-[#28354a] cursor-pointer"
                    >
                      + "Approved departmental compute quota..."
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between pt-3 border-t border-[#28354a] gap-3">
                  <span className="text-[11px] text-[#8c909f]">
                    Advisor: {facultyName} ({departmentName})
                  </span>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedTask(null)}
                      className="px-3.5 py-2 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEvaluateInquiry('REJECTED')}
                      className="px-3.5 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors cursor-pointer"
                    >
                      Decline Request
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEvaluateInquiry('ENDORSED')}
                      className="px-4 py-2 rounded-lg bg-[#4fdbc8] hover:bg-[#4fdbc8]/90 text-[#00285d] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Endorse &amp; Approve Request</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* CATEGORY 3: MENTORSHIP ADVISORY SYNC MODAL */}
            {selectedTask.category === 'sync' && (
              <>
                {/* Action items checklist if present */}
                {selectedTask.syncData?.actionItems && selectedTask.syncData.actionItems.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-[#c2c6d6]">
                      Agreed Action Items from Previous Session
                    </label>
                    <div className="space-y-1.5 p-3 bg-[#020e21] rounded-lg border border-[#28354a]">
                      {selectedTask.syncData.actionItems.map((item: string, iIdx: number) => (
                        <div key={iIdx} className="flex items-start gap-2 text-xs text-white">
                          <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between pt-3 border-t border-[#28354a] gap-3">
                  <Link
                    to={`/academician/mentorship?studentId=${selectedTask.studentCode}`}
                    className="text-xs text-[#4d8eff] hover:underline font-semibold flex items-center gap-1"
                  >
                    <span>Open Full Mentorship Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedTask(null)}
                      className="px-3.5 py-2 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteSync}
                      className="px-4 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm Follow-up Logged</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default A01AcademicianDashboard;
