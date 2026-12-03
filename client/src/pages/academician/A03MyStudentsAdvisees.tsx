import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFacultyProfile } from '../../data/facultyProfileData';
import {
  Users,
  Search,
  Filter,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  BookOpen,
  FileText,
  Lock,
  ChevronRight,
  Award,
  Calendar,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  CheckSquare
} from 'lucide-react';
import { useAdvisees, useMilestones, AdviseeStudent } from '../../data/academicianData';
import { useMentorshipLogs } from '../../data/mentorshipData';

export const A03MyStudentsAdvisees: React.FC = () => {
  const { user } = useAuth();
  const academician = user?.academicianProfile;
  const { profile: facultyProfile } = useFacultyProfile();
  const facultyName = facultyProfile.fullName || academician?.fullName || 'Dr. Aris Thorne';
  const departmentName = facultyProfile.department || academician?.department?.name || 'Computer Science & Engineering';

  const { advisees, assignedAdvisees, totalAdviseesCount, cohortAverageReadiness } = useAdvisees();
  const { milestones, pendingMilestones, approvedMilestones } = useMilestones();
  const { logs: mentorshipLogs } = useMentorshipLogs();

  const [activeTab, setActiveTab] = useState<'ALL' | 'ADVANCED' | 'INTERMEDIATE' | 'PENDING' | 'COHORT_OVERVIEW'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter advisees based on selected tab and search query
  const filteredAdvisees = assignedAdvisees.filter(student => {
    if (activeTab === 'ADVANCED' && student.readinessBand !== 'Advanced Milestone') return false;
    if (activeTab === 'INTERMEDIATE' && student.readinessBand !== 'Intermediate Milestone') return false;
    if (activeTab === 'PENDING') {
      const hasPending = milestones.some(m => m.studentId === student.studentId && m.status === 'PENDING_REVIEW');
      if (!hasPending) return false;
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        student.fullName.toLowerCase().includes(q) ||
        student.studentId.toLowerCase().includes(q) ||
        student.targetRole.toLowerCase().includes(q) ||
        student.department.toLowerCase().includes(q) ||
        student.topSkills.some(s => s.name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Calculate dynamic metrics
  const medianCgpa = (
    advisees.reduce((sum, s) => sum + s.cgpa, 0) / (advisees.length || 1)
  ).toFixed(2);

  const assessedStudentsCount = advisees.filter(s => s.topSkills && s.topSkills.length > 0).length;
  const diagnosticRate = Math.round((assessedStudentsCount / (advisees.length || 1)) * 100);

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2.5 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#9b7fed]/20 text-[#cebdff] font-mono text-[10px] font-bold border border-[#9b7fed]/30">
              FACULTY PORTAL
            </span>
            <span className="text-[#c2c6d6]">Department of {departmentName} · Assigned Advisee Guidance Roster</span>
          </div>
          <span className="font-mono text-[#4fdbc8] hidden sm:inline">{facultyName} · {departmentName}</span>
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
            <span className="text-white font-medium">My Students &amp; Advisees</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/academician/milestones?tab=PENDING"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all flex items-center gap-1.5"
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#4fdbc8]" />
              <span>Review Submissions ({pendingMilestones.length} Pending)</span>
            </Link>
            <Link
              to="/academician/mentorship"
              className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] text-[#00285d] hover:bg-[#adc6ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Mentoring Logs ({mentorshipLogs.length} Sessions)</span>
            </Link>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              My Students &amp; Faculty Advisees
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Cohort monitoring, live milestone evaluations, and formal mentoring records for assigned undergraduate advisees.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-xs text-[#c2c6d6] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-pulse"></span>
            <span>Live Sync Active: <strong>{assignedAdvisees.length} Advisees</strong> ({advisees.length} Enrolled)</span>
          </div>
        </div>

        {/* 4 DYNAMIC METRICS CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Card 1: Assigned Advisees */}
          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c] space-y-1">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              Assigned Advisees
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {assignedAdvisees.length}
            </div>
            <span className="text-[11px] text-[#4fdbc8]">{advisees.length} Total Enrolled in Department</span>
          </div>

          {/* Card 2: Cohort Readiness */}
          <div className="bg-[#132033] p-4 rounded-xl border border-[#4fdbc8]/30 space-y-1">
            <span className="text-[10px] font-bold text-[#4fdbc8] uppercase font-mono block">
              Cohort Readiness
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#4fdbc8]">
              {cohortAverageReadiness}%
            </div>
            <span className="text-[11px] text-[#8c909f]">Average Placement Readiness</span>
          </div>

          {/* Card 3: Pending Milestones (DYNAMIC) */}
          <Link
            to="/academician/milestones"
            className="bg-[#132033] hover:bg-[#18283e] p-4 rounded-xl border border-[#4d8eff]/30 space-y-1 transition-all group block"
          >
            <span className="text-[10px] font-bold text-[#adc6ff] uppercase font-mono block group-hover:text-white">
              Pending Milestones
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#adc6ff] flex items-center gap-2">
              <span>{pendingMilestones.length} Submissions</span>
            </div>
            <span className="text-[11px] text-[#8c909f] block">
              {approvedMilestones.length} Approved · Awaiting Review
            </span>
          </Link>

          {/* Card 4: Formal Mentoring (DYNAMIC) */}
          <Link
            to="/academician/mentorship"
            className="bg-[#132033] hover:bg-[#18283e] p-4 rounded-xl border border-[#cebdff]/30 space-y-1 transition-all group block"
          >
            <span className="text-[10px] font-bold text-[#cebdff] uppercase font-mono block group-hover:text-white">
              Formal Mentoring
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {mentorshipLogs.length} Sessions
            </div>
            <span className="text-[11px] text-[#cebdff] block">
              {new Set(mentorshipLogs.map(l => l.studentId)).size} Advisees Mentored
            </span>
          </Link>
        </div>

        {/* Privacy Notice Banner */}
        <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#4fdbc8] shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <strong className="text-white font-bold block text-sm">
              Faculty Authorization &amp; Advisee Privacy Policy
            </strong>
            <p className="text-[#c2c6d6]">
              Detailed personal dossiers, skill diagnostics, and individual project deliverables are visible strictly for students assigned to you as advisees. For students outside your assigned roster, aggregate departmental cohort benchmarks are accessible.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: 'All Advisees', count: assignedAdvisees.length },
              { key: 'ADVANCED', label: 'Advanced Milestone (80-100%)', count: assignedAdvisees.filter(s => s.readinessBand === 'Advanced Milestone').length },
              { key: 'INTERMEDIATE', label: 'Intermediate Milestone (60-79%)', count: assignedAdvisees.filter(s => s.readinessBand === 'Intermediate Milestone').length },
              { key: 'PENDING', label: 'With Pending Submissions', count: assignedAdvisees.filter(s => milestones.some(m => m.studentId === s.studentId && m.status === 'PENDING_REVIEW')).length },
              { key: 'COHORT_OVERVIEW', label: 'Department Cohort Overview', count: advisees.length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-[#4d8eff] text-[#00285d]'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e] border border-transparent'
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
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by name, roll no, department, or skill..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-[#4d8eff]"
            />
          </div>
        </div>

        {/* MAIN ROSTER LIST / CARDS */}
        {activeTab !== 'COHORT_OVERVIEW' ? (
          <div className="space-y-4">
            {filteredAdvisees.map(student => {
              // Real-time student milestone data
              const studentMilestones = milestones.filter(m =>
                m.studentId === student.studentId ||
                m.studentName.trim().toLowerCase() === student.fullName.trim().toLowerCase() ||
                ((student.studentId === '2022CS045' || student.fullName.toLowerCase().includes('shikha')) &&
                 (m.studentId === '2022CS045' || m.studentName.toLowerCase().includes('shikha')))
              );
              const pendingSubmissions = studentMilestones.filter(m => m.status === 'PENDING_REVIEW');
              const approvedSubmissions = studentMilestones.filter(m => m.status === 'APPROVED');
              const hasPending = pendingSubmissions.length > 0;

              // Real-time formal mentoring data
              const studentLogs = mentorshipLogs.filter(l =>
                l.studentId === student.studentId ||
                l.studentName.trim().toLowerCase() === student.fullName.trim().toLowerCase() ||
                ((student.studentId === '2022CS045' || student.fullName.toLowerCase().includes('shikha')) &&
                 (l.studentId === '2022CS045' || l.studentName.toLowerCase().includes('shikha')))
              );
              const lastLog = studentLogs.length > 0 ? studentLogs[0] : null;

              // Readiness color coding
              const readinessBarBg =
                student.readinessScore >= 80
                  ? 'bg-[#4fdbc8]'
                  : student.readinessScore >= 70
                  ? 'bg-[#4d8eff]'
                  : 'bg-[#ffb74d]';

              const readinessBadge =
                student.readinessScore >= 80
                  ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40'
                  : student.readinessScore >= 70
                  ? 'bg-sky-950/40 text-sky-300 border border-sky-800/40'
                  : 'bg-amber-950/40 text-amber-300 border border-amber-800/40';

              return (
                <div
                  key={student.id}
                  className="bg-[#132033] rounded-2xl p-5 sm:p-6 border border-[#1b304c] shadow-lg hover:border-[#4d8eff]/40 transition-all flex flex-col gap-5"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    {/* Left: Avatar & Basic Information */}
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4d8eff]/20 to-[#04b4a2]/20 border border-[#4d8eff]/40 flex items-center justify-center font-display text-base font-bold text-[#adc6ff] shrink-0 shadow-inner">
                        {student.avatarInitials}
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-white font-display">
                            {student.fullName}
                          </h3>
                          <span className="px-2 py-0.5 rounded bg-[#020e21] text-[#adc6ff] font-mono text-[11px] border border-[#1b304c]">
                            {student.studentId}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${readinessBadge}`}>
                            {student.readinessBand}
                          </span>
                        </div>

                        <p className="text-xs text-[#c2c6d6]">
                          {student.department} · {student.academicYear} · CGPA <strong className="text-white font-mono">{student.cgpa.toFixed(1)} / 10.0</strong>
                        </p>

                        <p className="text-xs text-[#adc6ff] font-medium">
                          Target Career Role: <span className="text-white">{student.targetRole}</span>
                        </p>

                        {/* Top Skills Tags */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[11px] text-[#8c909f]">Assessed Strengths:</span>
                          {student.topSkills.map((sk, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded bg-[#020e21] text-[#4fdbc8] font-mono text-[10px] border border-[#04b4a2]/30"
                            >
                              {sk.name} ({sk.score}%)
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Readiness Gauge & Primary Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#1b304c]">
                      <div className="text-left sm:text-right w-full sm:w-auto">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0e1c2f] border border-[#1b304c] text-white text-xs font-bold font-mono">
                          <span className="text-[#4fdbc8]">
                            {typeof student.readinessScore === 'number' ? (Number.isInteger(student.readinessScore) ? student.readinessScore : student.readinessScore.toFixed(1)) : student.readinessScore}%
                          </span>
                          <span className="text-[#c2c6d6]">Placement Readiness</span>
                        </div>
                        <div className="w-full sm:w-36 h-1.5 bg-[#020e21] rounded-full overflow-hidden mt-1.5">
                          <div
                            className={`h-full ${readinessBarBg} rounded-full transition-all duration-500`}
                            style={{ width: `${student.readinessScore}%` }}
                          ></div>
                        </div>
                        <span className="block text-[10px] text-[#8c909f] mt-1">
                          Last Assessed: {student.lastAssessmentDate}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <Link
                          to={`/academician/students/${student.studentId}`}
                          className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] text-[#00285d] hover:bg-[#adc6ff] text-xs font-bold transition-all shadow-md flex items-center gap-1"
                        >
                          <span>Inspect Dossier</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to={`/academician/mentorship?studentId=${student.studentId}`}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#cebdff]" />
                          <span>Log Note</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM SUB-PANELS: DYNAMIC PROJECT MILESTONES & FORMAL MENTORING */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#1b304c]/80 text-xs">
                    {/* Panel 1: Live Project Milestone Sync */}
                    <div className="p-3 bg-[#0e1c2f] rounded-xl border border-[#1b304c] flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#8c909f] font-mono flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#4d8eff]" />
                          <span>Active Project Milestone</span>
                        </span>
                        {hasPending ? (
                          <span className="px-2 py-0.5 rounded bg-amber-950/40 text-amber-300 border border-amber-800/40 text-[10px] font-bold">
                            Review Awaiting
                          </span>
                        ) : approvedSubmissions.length > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 text-[10px] font-bold">
                            Approved ({approvedSubmissions[0].grade ?? 88}%)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#132033] text-[#8c909f] text-[10px]">
                            On Track
                          </span>
                        )}
                      </div>

                      <div className="font-semibold text-white truncate">
                        {student.activeProjectTitle || 'General Capstone Development Track'}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#c2c6d6] pt-1 border-t border-[#132033]">
                        {pendingSubmissions.length > 0 ? (
                          <span className="text-amber-300 truncate">
                            {pendingSubmissions[0].title} (Submitted {pendingSubmissions[0].submittedDate})
                          </span>
                        ) : approvedSubmissions.length > 0 ? (
                          <span className="text-[#4fdbc8] truncate">
                            {approvedSubmissions[0].title}
                          </span>
                        ) : (
                          <span className="text-[#8c909f]">Course: CS-304 Core Capstone</span>
                        )}

                        <Link
                          to={hasPending ? "/academician/milestones?tab=PENDING" : "/academician/milestones?tab=ALL"}
                          className="text-[#4d8eff] hover:underline font-semibold shrink-0 ml-2"
                        >
                          {hasPending ? 'Evaluate Now →' : 'View Milestones →'}
                        </Link>
                      </div>
                    </div>

                    {/* Panel 2: Live Formal Mentoring Records */}
                    <div className="p-3 bg-[#0e1c2f] rounded-xl border border-[#1b304c] flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#8c909f] font-mono flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#cebdff]" />
                          <span>Formal Mentoring Records</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#132033] text-[#adc6ff] text-[10px] font-bold font-mono">
                          {studentLogs.length} Sessions Logged
                        </span>
                      </div>

                      <div className="text-white truncate">
                        {lastLog ? (
                          <span>Latest: <strong>{lastLog.topic}</strong></span>
                        ) : (
                          <span className="text-[#8c909f]">No formal 1:1 sessions logged yet this semester</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#c2c6d6] pt-1 border-t border-[#132033]">
                        <span className="text-[#8c909f] truncate">
                          {lastLog ? `Recorded on ${lastLog.date} (${lastLog.durationMinutes} mins)` : 'Available for scheduled advisory'}
                        </span>
                        <Link
                          to={`/academician/mentorship?studentId=${student.studentId}`}
                          className="text-[#cebdff] hover:underline font-semibold shrink-0 ml-2"
                        >
                          + Log Advisory Note
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredAdvisees.length === 0 && (
              <div className="p-8 text-center bg-[#132033] rounded-2xl border border-dashed border-[#1b304c] text-xs text-[#8c909f]">
                No assigned advisees match your search criteria.
              </div>
            )}
          </div>
        ) : (
          /* COHORT OVERVIEW TAB (DYNAMIC DEPARTMENT BENCHMARKS) */
          <div className="space-y-6">
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#4fdbc8]" />
                  <span>Department Cohort Aggregate Readiness (CS &amp; Engineering)</span>
                </h2>
                <span className="text-xs font-mono text-[#8c909f]">
                  {advisees.length} Students Tracked in Department
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-1">
                  <span className="text-[11px] font-bold text-[#8c909f] uppercase block font-mono">
                    Department Median CGPA
                  </span>
                  <div className="text-2xl font-bold font-mono text-white">{medianCgpa} / 10.0</div>
                  <span className="text-[10px] text-[#4fdbc8]">Evaluated across all {advisees.length} students</span>
                </div>
                <div className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-1">
                  <span className="text-[11px] font-bold text-[#8c909f] uppercase block font-mono">
                    Diagnostic Completion Rate
                  </span>
                  <div className="text-2xl font-bold font-mono text-[#4d8eff]">{diagnosticRate}%</div>
                  <span className="text-[10px] text-[#8c909f]">{assessedStudentsCount} of {advisees.length} completed diagnostics</span>
                </div>
                <div className="p-4 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-1">
                  <span className="text-[11px] font-bold text-[#8c909f] uppercase block font-mono">
                    Placement Capstone Submissions
                  </span>
                  <div className="text-2xl font-bold font-mono text-[#cebdff]">{milestones.length} Active</div>
                  <span className="text-[10px] text-[#8c909f]">{pendingMilestones.length} awaiting evaluation · {approvedMilestones.length} approved</span>
                </div>
              </div>

              {/* Aggregated Student Directory */}
              <div className="pt-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#8c909f] font-mono mb-3">
                  Department Students Summary (Aggregated Roster)
                </h3>
                <div className="space-y-2">
                  {advisees.map(student => (
                    <div
                      key={student.id}
                      className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#132033] text-white flex items-center justify-center font-bold text-xs">
                          {student.avatarInitials}
                        </span>
                        <div>
                          <span className="font-bold text-white">{student.fullName}</span>
                          <span className="text-[11px] text-[#8c909f] ml-2 font-mono">({student.studentId})</span>
                          <span className="text-[11px] text-[#adc6ff] ml-2">· {student.department}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[#4fdbc8] font-mono font-bold">
                          {typeof student.readinessScore === 'number' ? (Number.isInteger(student.readinessScore) ? student.readinessScore : student.readinessScore.toFixed(1)) : student.readinessScore}% Readiness
                        </span>
                        <Link
                          to={`/academician/students/${student.studentId}`}
                          className="px-2.5 py-1 rounded bg-[#4d8eff]/20 text-[#adc6ff] hover:bg-[#4d8eff]/30 text-xs font-semibold"
                        >
                          Inspect Dossier →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default A03MyStudentsAdvisees;
