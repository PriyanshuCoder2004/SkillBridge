import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { 
  Sparkles, 
  ArrowUpRight, 
  GraduationCap, 
  Terminal, 
  Briefcase, 
  BarChart3, 
  ChevronRight, 
  Info, 
  Bolt, 
  BookOpen, 
  Clock, 
  PlayCircle, 
  ArrowRight,
  Bell,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Target,
  X,
  ShieldCheck,
  Calculator,
  Award,
  Layers,
  FileText,
  Video,
  MapPin,
  Calendar,
  DollarSign
} from 'lucide-react';
import { ApplicationItem, useApplications } from '../../data/applicationsData';
import { useStudentProfile, saveStudentProfile } from '../../data/studentProfileData';

export const S01StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { profile: studentProfile } = useStudentProfile();
  const student = user?.studentProfile;

  const { applications } = useApplications();
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedAppDetail, setSelectedAppDetail] = useState<ApplicationItem | null>(null);
  const [targetRole, setTargetRole] = useState('Full-Stack Developer');

  const [profileData, setProfileData] = useState<any>(null);
  const [readinessData, setReadinessData] = useState<any>(null);

  const studentName =
    profileData?.fullName ||
    student?.fullName ||
    user?.fullName ||
    (studentProfile.userId && user?.id && studentProfile.userId === user.id ? studentProfile.fullName : '') ||
    'Student';

  // ── Instant cache: hydrate Card 2 from the last submitted attempt stored
  //    by S05AssessmentRunner immediately after a successful submission.
  const [cachedLatestAttempt, setCachedLatestAttempt] = useState<any>(() => {
    try {
      const raw = localStorage.getItem('skillbridge_latest_attempt');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const refreshDashboard = async () => {
    try {
      const [profileRes, readinessRes] = await Promise.all([
        api.get<{ profile: any }>('/student/profile'),
        api.get<{ readiness: any }>('/student/readiness'),
      ]);
      if (profileRes.success && profileRes.data?.profile) {
        const fetchedProfile = profileRes.data.profile;
        setProfileData(fetchedProfile);
        if (fetchedProfile.targetRole?.title) {
          setTargetRole(fetchedProfile.targetRole.title);
        }

        saveStudentProfile(
          {
            userId: user?.id || fetchedProfile.userId,
            fullName: fetchedProfile.fullName || user?.fullName || '',
            email: fetchedProfile.user?.email || user?.email || '',
            studentId: fetchedProfile.studentId || '',
            department: fetchedProfile.department?.name || 'Computer Science & Engineering',
            batchYear: fetchedProfile.batchYear || 2026,
            cgpa: fetchedProfile.cgpa ?? 0,
            readinessScore: fetchedProfile.readinessScore ?? 0,
          },
          false
        );

        // Sync localStorage cache with the authoritative newest SUBMITTED attempt from DB
        const dbSubmitted = (fetchedProfile.assessmentAttempts || [])
          .filter((a: any) => a.status === 'SUBMITTED')
          .sort(
            (a: any, b: any) =>
              new Date(b.completedAt || b.startedAt || 0).getTime() -
              new Date(a.completedAt || a.startedAt || 0).getTime()
          );

        if (dbSubmitted.length > 0) {
          const newestDb = dbSubmitted[0];
          const newestDbTime = new Date(newestDb.completedAt || newestDb.startedAt || 0).getTime();
          let currentCache: any = null;
          try {
            const raw = localStorage.getItem('skillbridge_latest_attempt');
            currentCache = raw ? JSON.parse(raw) : null;
          } catch {}
          const cacheTime = currentCache?.completedAt ? new Date(currentCache.completedAt).getTime() : 0;
          const cacheSameUser = !currentCache?.userId || !user?.id || currentCache.userId === user.id;

          if (!currentCache || !cacheSameUser || newestDbTime >= cacheTime || currentCache.id === newestDb.id) {
            const syncedCache = {
              id: newestDb.id,
              userId: user?.id || '',
              assessmentId: newestDb.assessmentId || newestDb.assessment?.id || '',
              assessmentTitle: newestDb.assessment?.title || 'Diagnostic Assessment',
              totalScore: newestDb.totalScore,
              status: 'SUBMITTED',
              completedAt: newestDb.completedAt || newestDb.startedAt,
              assessment: newestDb.assessment,
              skillScores: newestDb.skillScores || [],
            };
            setCachedLatestAttempt(syncedCache);
            try {
              localStorage.setItem('skillbridge_latest_attempt', JSON.stringify(syncedCache));
            } catch {}
          }
        } else {
          // Ensure another student's cached attempt never shows up for a student with 0 DB attempts
          try {
            const raw = localStorage.getItem('skillbridge_latest_attempt');
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && (!parsed.userId || (user?.id && parsed.userId !== user.id))) {
              localStorage.removeItem('skillbridge_latest_attempt');
              setCachedLatestAttempt(null);
            }
          } catch {}
        }
      }
      if (readinessRes.success && readinessRes.data?.readiness) {
        setReadinessData(readinessRes.data.readiness);
        saveStudentProfile(
          {
            readinessScore: readinessRes.data.readiness.overallScore,
            readinessBand: readinessRes.data.readiness.milestoneBand,
          },
          false
        );
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    }
  };

  useEffect(() => {
    // Initial load
    refreshDashboard();

    // Re-sync whenever a new assessment is submitted from S05 or results loaded in S06
    const handleAttemptSubmitted = () => {
      try {
        const raw = localStorage.getItem('skillbridge_latest_attempt');
        if (raw) setCachedLatestAttempt(JSON.parse(raw));
      } catch {}
      refreshDashboard();
    };

    window.addEventListener('skillbridge_attempt_submitted', handleAttemptSubmitted);
    window.addEventListener('skillbridge_student_profile_updated', refreshDashboard);
    window.addEventListener('storage', handleAttemptSubmitted);

    return () => {
      window.removeEventListener('skillbridge_attempt_submitted', handleAttemptSubmitted);
      window.removeEventListener('skillbridge_student_profile_updated', refreshDashboard);
      window.removeEventListener('storage', handleAttemptSubmitted);
    };
  }, [user?.id]);

  // Build deduplicated submitted attempts list (newest attempt per assessment module).
  // This prevents duplicate rows when an assessment is retaken or cached locally.
  const rawAttempts: any[] = profileData?.assessmentAttempts || [];
  const submittedFromDB = rawAttempts.filter((a: any) => a.status === 'SUBMITTED');

  const isCacheValidForUser =
    cachedLatestAttempt &&
    cachedLatestAttempt.status === 'SUBMITTED' &&
    cachedLatestAttempt.totalScore != null &&
    (!cachedLatestAttempt.userId || !user?.id || cachedLatestAttempt.userId === user.id);

  const submittedAttempts: any[] = (() => {
    const combined = isCacheValidForUser ? [...submittedFromDB, cachedLatestAttempt] : [...submittedFromDB];
    // Sort newest first; when timestamps tie, prefer DB records (which have full skillScores)
    combined.sort((a, b) => {
      const diff =
        new Date(b.completedAt || b.startedAt || 0).getTime() -
        new Date(a.completedAt || a.startedAt || 0).getTime();
      if (diff !== 0) return diff;
      const aHasDbSkills = Array.isArray(a.skillScores) && a.skillScores.length > 0 ? 1 : 0;
      const bHasDbSkills = Array.isArray(b.skillScores) && b.skillScores.length > 0 ? 1 : 0;
      return bHasDbSkills - aHasDbSkills;
    });

    // Deduplicate by assessmentId (or normalized title) so only the latest score per module shows
    const seenModules = new Set<string>();
    const deduped: any[] = [];
    for (const att of combined) {
      const moduleKey = (
        att.assessmentId ||
        att.assessment?.id ||
        att.assessment?.title ||
        att.assessmentTitle ||
        att.id
      )
        .toString()
        .toLowerCase()
        .trim();
      if (!seenModules.has(moduleKey)) {
        seenModules.add(moduleKey);
        deduped.push(att);
      }
    }
    return deduped;
  })();

  const attemptedCount = submittedAttempts.length;
  const avgScore =
    submittedAttempts.length > 0
      ? Math.round(
          submittedAttempts.reduce((acc: number, curr: any) => acc + (curr.totalScore || 0), 0) /
            submittedAttempts.length
        )
      : 0;
  const latestAttempt = submittedAttempts.length > 0 ? submittedAttempts[0] : null;

  // Priority: live readiness API → same-user stored profile score → 0
  const isSameStudentProfile = Boolean(studentProfile.userId && user?.id && studentProfile.userId === user.id);
  const liveReadiness =
    readinessData?.overallScore ??
    (isSameStudentProfile && studentProfile.readinessScore && studentProfile.readinessScore > 0
      ? studentProfile.readinessScore
      : null);
  const displayScore = liveReadiness ?? (latestAttempt?.totalScore ?? 0);
  const dashOffset = Math.round(257.6 - (257.6 * (displayScore / 100)));

  return (
    <div className="min-h-screen bg-[#020813] text-[#d1d5db] flex flex-col font-sans">
      {/* ========================================================================= */}
      {/* 1. TOP SUBHEADER / STUDENT WELCOME BANNER */}
      {/* ========================================================================= */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Welcome back, {studentName}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#06332d]/90 border border-[#0d6e5c] text-[#34d399] text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
                DEMO WORKSPACE • ILLUSTRATIVE DATA
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#94a3b8]">
              Department of {studentProfile.department || student?.department?.name || 'Computer Science & Engineering'} • {studentProfile.academicYear || 'Undergraduate (3rd Year)'} • {studentProfile.collegeName || 'Sagar Institute Of Science & Technology'}
            </p>
          </div>

          {/* Right Alignment Framework Card */}
          <div className="bg-[#030c1a] border border-[#173055] px-4 py-2.5 rounded-lg flex items-center gap-3 shrink-0 self-start lg:self-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]"></div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748b]">
                Active Alignment Framework
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-white">
                  Target Role: {targetRole} (Demo)
                </span>
                <button 
                  onClick={() => setShowRoleModal(true)}
                  className="text-xs text-[#38bdf8] hover:text-[#93c5fd] underline font-medium cursor-pointer transition-colors"
                >
                  Switch
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. QUICK ACTION LAUNCHPAD (3 COLUMNS) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: AI Assistant */}
          <Link
            to="/student/career-assistant"
            className="group bg-[#061427] hover:bg-[#091b35] border border-[#132c52] hover:border-[#2563eb]/60 rounded-xl p-5 transition-all shadow-sm flex flex-col justify-between h-[132px] cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-lg bg-[#1e3a8a]/40 border border-[#2563eb]/40 flex items-center justify-center text-[#60a5fa] group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-[#60a5fa]" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#64748b] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white group-hover:text-[#60a5fa] transition-colors">
                Launch AI Assistant
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">Explore career guidance, roadmap & doubt solving</p>
            </div>
          </Link>

          {/* Card 2: Take Skill Assessment */}
          <Link
            to="/student/assessments"
            className="group bg-[#061427] hover:bg-[#091b35] border border-[#132c52] hover:border-[#059669]/60 rounded-xl p-5 transition-all shadow-sm flex flex-col justify-between h-[132px]"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-lg bg-[#064e3b]/40 border border-[#059669]/40 flex items-center justify-center text-[#34d399] group-hover:scale-105 transition-transform">
                <Terminal className="w-5 h-5 text-[#34d399]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-[#064e3b] border border-[#059669] text-[11px] font-semibold text-[#34d399]">
                  {attemptedCount > 0
                    ? `${attemptedCount} Tested • ${avgScore}% Avg`
                    : profileData === null
                    ? 'Loading...'
                    : 'No tests yet'}
                </span>
                <ArrowUpRight className="w-5 h-5 text-[#64748b] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white group-hover:text-[#34d399] transition-colors">
                Take Skill Assessment
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                {latestAttempt
                  ? `Last: ${latestAttempt.assessment?.title || latestAttempt.assessmentTitle || 'Diagnostic'} (${latestAttempt.totalScore != null ? latestAttempt.totalScore + '%' : '—'})`
                  : 'Diagnostic evaluation & skill gaps tracking'}
              </p>
            </div>
          </Link>

          {/* Card 3: View Application Status */}
          <Link
            to="/student/applications"
            className="group bg-[#061427] hover:bg-[#091b35] border border-[#132c52] hover:border-[#6366f1]/60 rounded-xl p-5 transition-all shadow-sm flex flex-col justify-between h-[132px] cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-lg bg-[#312e81]/40 border border-[#4f46e5]/40 flex items-center justify-center text-[#a5b4fc] group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5 text-[#a5b4fc]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#1e1b4b] border border-[#4338ca] text-[11px] font-semibold text-[#c7d2fe]">
                  {applications.length} Active
                </span>
                <ArrowUpRight className="w-5 h-5 text-[#64748b] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white group-hover:text-[#a5b4fc] transition-colors">
                View Application Status
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">Track {applications.length} active campus applications</p>
            </div>
          </Link>
        </div>

        {/* ========================================================================= */}
        {/* 3. MAIN METRICS GRID (PLACEMENT READINESS + ACTIVE SKILL GAPS) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Placement Readiness Card (4 Cols on lg) */}
          <div className="lg:col-span-4 bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold text-white tracking-tight">Placement Readiness</h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#082236] border border-[#0e486b] text-[#38bdf8] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                    Formative Index
                  </span>
                </div>
                <p className="text-xs text-[#94a3b8] mt-1">
                  Target alignment for {readinessData?.targetRole?.title || 'Junior Full-Stack Software Engineer'}
                </p>
              </div>
              <div className="w-7 h-7 rounded bg-[#0b203c] flex items-center justify-center text-[#64748b]">
                <BarChart3 className="w-4 h-4 text-[#64748b]" />
              </div>
            </div>

            {/* Gauge Component */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* Circular SVG Meter */}
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" fill="none" r="41" stroke="#0b223f" strokeWidth="8"></circle>
                  <circle 
                    className="transition-all duration-1000 shadow-[0_0_12px_#2dd4bf]" 
                    cx="50" 
                    cy="50" 
                    fill="none" 
                    r="41" 
                    stroke={readinessData?.milestoneColor || '#2dd4bf'} 
                    strokeDasharray="257.6" 
                    strokeDashoffset={dashOffset} 
                    strokeLinecap="round" 
                    strokeWidth="8"
                  ></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-4xl font-extrabold text-white tracking-tight">
                    {displayScore}<span className="text-xl text-[#2dd4bf] font-bold">%</span>
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-[#94a3b8] uppercase mt-0.5">
                    READINESS INDEX
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#0b2545] border border-[#1d4ed8]/40 text-xs font-semibold text-[#93c5fd]">
                  {readinessData?.milestoneBand || (isSameStudentProfile ? studentProfile.readinessBand : undefined) || 'Introductory Milestone'}
                </span>
              </div>
            </div>

            {/* How this is calculated trigger */}
            <button 
              onClick={() => setShowCalcModal(!showCalcModal)}
              className="w-full py-2.5 px-3.5 rounded-lg bg-[#071933] hover:bg-[#0c2448] border border-[#132c52] transition-colors text-left flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#cbd5e1] group-hover:text-white">
                <Info className="w-4 h-4 text-[#38bdf8]" />
                <span>How this is calculated</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748b] group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Dynamic Core Weights Summary */}
            <div className="bg-[#030d1a] border border-[#10243e] rounded-lg p-3.5 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#94a3b8] font-medium">Readiness Weight Factors</span>
                <span className="text-[#2dd4bf] font-semibold text-[11px]">Deterministic Summation</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#e2e8f0]">Assessed Technical Skills (50%)</span>
                  <span className="text-[#94a3b8] font-medium">{readinessData?.breakdown?.skillScore ?? 0}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#091b33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#2dd4bf] rounded-full transition-all duration-500" style={{ width: `${Math.min(100, readinessData?.breakdown?.skillScore ?? 0)}%` }}></div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#e2e8f0]">Diagnostic Assessments (25%)</span>
                  <span className="text-[#94a3b8] font-medium">{readinessData?.breakdown?.assessmentParticipation ?? 0}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#091b33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#38bdf8] rounded-full transition-all duration-500" style={{ width: `${Math.min(100, readinessData?.breakdown?.assessmentParticipation ?? 0)}%` }}></div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#e2e8f0]">Profile Completeness (15%)</span>
                  <span className="text-[#94a3b8] font-medium">{readinessData?.breakdown?.profileCompleteness ?? 0}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#091b33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#a855f7] rounded-full transition-all duration-500" style={{ width: `${Math.min(100, readinessData?.breakdown?.profileCompleteness ?? 0)}%` }}></div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#e2e8f0]">Verified Portfolio Items (10%)</span>
                  <span className="text-[#94a3b8] font-medium">{readinessData?.breakdown?.verifiedPortfolio ?? 0}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#091b33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#34d399] rounded-full transition-all duration-500" style={{ width: `${Math.min(100, readinessData?.breakdown?.verifiedPortfolio ?? 0)}%` }}></div>
                </div>
              </div>
            </div>

            {/* Academic Disclaimer */}
            <p className="text-[11px] text-[#64748b] text-center leading-relaxed">
              <strong className="text-[#94a3b8]">Disclaimer:</strong> {readinessData?.disclaimer || 'Formative advisory metric; does not predict hiring or guarantee employment.'}
            </p>
          </div>

          {/* RIGHT COLUMN: Active Skill Gaps Card (8 Cols on lg) */}
          <div className="lg:col-span-8 bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-6">
            <div>
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-bold text-white tracking-tight">Active Skill Gaps & Alignment</h2>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#082236] border border-[#0e486b] text-[#38bdf8] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                      Formative Analysis
                    </span>
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-1">
                    Evaluated competency performance against target role benchmark thresholds.
                  </p>
                </div>
                <Link to="/student/assessments" className="inline-flex items-center gap-1 text-xs text-[#38bdf8] hover:text-[#93c5fd] underline font-medium self-start sm:self-auto">
                  <span>Diagnostic Catalog</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Dynamic Skill Rows Container */}
              <div className="mt-5 space-y-3.5">
                {readinessData?.skillGaps && readinessData.skillGaps.length > 0 ? (
                  readinessData.skillGaps.map((gapItem: any) => {
                    const meetsBenchmark = gapItem.status === 'Meets Benchmark' || gapItem.gap === 0;
                    return (
                      <div key={gapItem.skillId} className="bg-[#030d1a] border border-[#10243e] rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-bold text-white">{gapItem.skillName}</span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#0b2545] border border-[#1d4ed8]/50 text-[#93c5fd] text-[10px] font-semibold whitespace-nowrap">
                              {gapItem.category || 'Competency'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            {meetsBenchmark ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#042f2e] border border-[#0d9488]/60 text-[#34d399] text-[11px] font-semibold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                                Meets Benchmark
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-[#451a03]/80 border border-[#b45309] text-[#fcd34d] text-[11px] font-medium">
                                Gap: -{gapItem.gap}%
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="space-y-2 pt-1">
                          <div className="flex justify-between items-baseline text-xs">
                            <span className="text-[#94a3b8]">
                              Assessed skill level: <strong className={`font-bold text-sm ${meetsBenchmark ? 'text-[#34d399]' : 'text-[#38bdf8]'}`}>{gapItem.currentScore}%</strong>
                            </span>
                            <span className="text-[#cbd5e1] font-medium">
                              Target Threshold: <strong className="text-white font-bold">{gapItem.benchmarkScore}%</strong>
                            </span>
                          </div>
                          <div className="relative w-full h-2.5 bg-[#08182b] rounded-full overflow-hidden">
                            <div className="absolute top-0 bottom-0 left-0 bg-[#0f345c] rounded-full" style={{ width: `${gapItem.benchmarkScore}%` }}></div>
                            <div 
                              className={`absolute top-0 bottom-0 left-0 rounded-full transition-all duration-700 ${meetsBenchmark ? 'bg-[#34d399] shadow-[0_0_8px_#34d399]' : 'bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'}`} 
                              style={{ width: `${Math.min(100, gapItem.currentScore)}%` }}
                            ></div>
                            <div className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_#ffffff] z-10" style={{ left: `${gapItem.benchmarkScore}%` }}></div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-4 rounded-lg bg-[#030d1a] border border-[#10243e] text-center text-xs text-[#94a3b8]">
                    No active skill gaps recorded. Take a diagnostic assessment to benchmark your skills.
                  </div>
                )}
              </div>
            </div>

            {/* Action Strip Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#10243e]">
              <p className="text-xs text-[#94a3b8]">Improving these skill gaps raises placement readiness and role alignment.</p>
              <div className="flex items-center gap-2.5 shrink-0">
                <Link 
                  to="/student/roadmap"
                  className="px-4 py-2 rounded-lg bg-[#071b35] hover:bg-[#0c284e] border border-[#163359] text-xs font-semibold text-[#cbd5e1] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Bridge Modules
                </Link>
                <Link 
                  to="/student/assessments"
                  className="px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Start Skill Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. RECOMMENDED LEARNING ROADMAP SECTION */}
        {/* ========================================================================= */}
        <div className="bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
            <div>
              <h2 className="font-display text-base font-bold text-white tracking-tight">Recommended Learning Roadmap</h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">Targeted catalog resources mapped to address active skill gaps (Illustrative Demo)</p>
            </div>
            <Link to="/student/roadmap" className="inline-flex items-center gap-1 text-xs text-[#38bdf8] hover:text-[#93c5fd] underline font-medium">
              <span>Open Learning Catalog</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 2-Card Course Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Course Card 1: React */}
            <div className="bg-[#030d1a] border border-[#10243e] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#2e1065]/70 border border-[#581c87] text-[#c084fc] text-[10px] font-semibold">
                    CS-304 Elective Module
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2dd4bf]">
                    <BookOpen className="w-3.5 h-3.5" /> Campus Courseware (Demo)
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">Advanced React Component Patterns & State Optimization</h3>
                  <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed">Deep-dive into concurrent rendering, context decoupling, and custom hooks.</p>
                </div>
              </div>
              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#94a3b8]">Progress (3 of 5 Modules)</span>
                    <span className="text-[#2dd4bf] font-bold">60%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#08182b] rounded-full overflow-hidden">
                    <div className="h-full bg-[#2dd4bf] rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <div className="flex items-center gap-1.5 text-[#94a3b8] text-[11px]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>4 hours remaining • Lab Exercise Pending</span>
                  </div>
                  <Link to="/student/roadmap" className="px-3.5 py-1.5 rounded bg-[#0b2446] hover:bg-[#10335e] border border-[#1d4ed8]/50 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0">
                    Resume Lab
                  </Link>
                </div>
              </div>
            </div>

            {/* Course Card 2: Node.js */}
            <div className="bg-[#030d1a] border border-[#10243e] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#2e1065]/70 border border-[#581c87] text-[#c084fc] text-[10px] font-semibold whitespace-nowrap">
                    Curated Resource (Demo)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2dd4bf] whitespace-nowrap">
                    <GraduationCap className="w-3.5 h-3.5" /> Curated Learning Resource (Demo Catalog)
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">Building Scalable REST & GraphQL Services with Node.js</h3>
                  <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed">Enterprise middleware, schema design, and asynchronous cache pipelines.</p>
                </div>
              </div>
              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#94a3b8]">Progress (1 of 4 Modules)</span>
                    <span className="text-[#38bdf8] font-bold">25%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#08182b] rounded-full overflow-hidden">
                    <div className="h-full bg-[#38bdf8] rounded-full" style={{ width: '25%' }}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <div className="flex items-center gap-1.5 text-[#94a3b8] text-[11px]">
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>6 hours remaining • Next: Authentication Middleware</span>
                  </div>
                  <Link to="/student/roadmap" className="px-3.5 py-1.5 rounded bg-[#0b2446] hover:bg-[#10335e] border border-[#1d4ed8]/50 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0">
                    Continue
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5. DIAGNOSTIC ASSESSMENT ACTIVITY & HISTORY LEDGER */}
        {/* ========================================================================= */}
        <div className="bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-white tracking-tight">Diagnostic Assessment Activity & Performance</h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#06332d] border border-[#0d6e5c] text-[#34d399] text-[10px] font-bold uppercase tracking-wider">
                  Verified Records
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] mt-1">Track completed diagnostic evaluations, cumulative score averages, and formative skill milestones.</p>
            </div>
            <Link 
              to="/student/assessments" 
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold shadow-sm transition-colors self-start sm:self-auto"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Launch Assessment</span>
            </Link>
          </div>

          {/* 3 Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-[#030d1a] border border-[#10243e] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#94a3b8] uppercase font-bold tracking-wider">Assessments Attempted</span>
                <div className="text-xl font-display font-bold text-white mt-0.5">{attemptedCount} Module{attemptedCount !== 1 ? 's' : ''}</div>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#1e3a8a]/30 text-[#60a5fa] flex items-center justify-center font-bold">
                <FileText className="w-4 h-4" />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#030d1a] border border-[#10243e] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#94a3b8] uppercase font-bold tracking-wider">Diagnostic Average</span>
                <div className="text-xl font-display font-bold text-[#2dd4bf] mt-0.5">{avgScore}%</div>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#064e3b]/30 text-[#34d399] flex items-center justify-center font-bold">
                <Award className="w-4 h-4" />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#030d1a] border border-[#10243e] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#94a3b8] uppercase font-bold tracking-wider">Target Benchmark Fit</span>
                <div className="text-xl font-display font-bold text-[#93c5fd] mt-0.5">{displayScore}% / 100</div>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#2e1065]/30 text-[#c084fc] flex items-center justify-center font-bold">
                <BarChart3 className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Table of Assessment Records */}
          <div className="overflow-x-auto rounded-lg border border-[#10243e]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#030d1a] text-[#64748b] uppercase tracking-wider text-[11px] border-b border-[#10243e]">
                  <th className="py-3 px-4 font-semibold">Diagnostic Assessment</th>
                  <th className="py-3 px-4 font-semibold">Evaluated Competencies</th>
                  <th className="py-3 px-4 font-semibold">Diagnostic Score</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Diagnostic Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0c1f38] text-white">
                {submittedAttempts.length > 0 ? (
                  submittedAttempts.map((att: any) => (
                    <tr key={att.id} className="hover:bg-[#071933] transition-colors">
                      <td className="py-3 px-4 font-medium text-white">
                        <div className="font-semibold text-white">{att.assessment?.title || att.assessmentTitle || 'Diagnostic Assessment'}</div>
                        {att.completedAt && (
                          <div className="text-[11px] text-[#64748b]">
                            Completed {new Date(att.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#94a3b8]">
                        {att.skillScores && att.skillScores.length > 0
                          ? att.skillScores.map((s: any) => s.skill?.name || s.skillName).filter(Boolean).slice(0, 3).join(', ')
                          : (att.assessment?.title || att.assessmentTitle || '').toLowerCase().includes('cs core')
                          ? 'DSA, Operating Systems, DBMS'
                          : (att.assessment?.title || att.assessmentTitle || '').toLowerCase().includes('cloud')
                          ? 'Docker, Linux, CI/CD'
                          : (att.assessment?.title || att.assessmentTitle || '').toLowerCase().includes('ai')
                          ? 'Machine Learning, Python, ROC-AUC'
                          : 'React.js, Node.js, SQL Optimization'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-[#2dd4bf] text-sm">
                          {att.totalScore != null ? `${att.totalScore}%` : '—'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#042f2e] border border-[#0d9488]/50 text-[#5eead4]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#14b8a6]"></span>
                          Evaluated (Formative)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link 
                          to={`/student/assessments/attempts/${att.id}/results`}
                          className="text-xs text-[#38bdf8] hover:text-[#93c5fd] font-semibold hover:underline"
                        >
                          View Scorecard & Explanations →
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 px-4 text-center">
                      <div className="flex flex-col items-center gap-3 text-[#64748b]">
                        <BookOpen className="w-8 h-8 opacity-40" />
                        <div className="text-sm font-medium text-[#94a3b8]">No assessments submitted yet</div>
                        <div className="text-xs text-[#64748b]">Complete a diagnostic test to see your score and skill breakdown here.</div>
                        <Link to="/student/assessments" className="mt-1 text-xs font-semibold text-[#38bdf8] hover:text-[#93c5fd] underline">
                          Browse Assessments →
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 6. ACTIVE CAMPUS APPLICATIONS TABLE SECTION */}
        {/* ========================================================================= */}
        <div className="bg-[#051329] border border-[#132c52] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-1">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-base font-bold text-white tracking-tight">Active Campus Applications</h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#082236] border border-[#0e486b] text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap">
                  Fictional Companies • Sample Demo Data
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] mt-1">Application status overview (demo) and explainable skill fit breakdowns.</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#64748b] whitespace-nowrap hidden sm:inline">Recruiting cycle (demo)</span>
              <Link
                to="/student/applications"
                className="inline-flex items-center gap-1.5 text-xs text-[#38bdf8] hover:text-[#93c5fd] font-semibold underline self-start md:self-auto cursor-pointer"
              >
                <span>Open Applications Tracker</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Clean Dark Data Table */}
          <div className="overflow-x-auto rounded-lg border border-[#10243e]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#030d1a] text-[#64748b] uppercase tracking-wider text-[11px] border-b border-[#10243e]">
                  <th className="py-3 px-4 font-semibold">Company & Role</th>
                  <th className="py-3 px-4 font-semibold">Explainable Skill-Fit</th>
                  <th className="py-3 px-4 font-semibold">Recruiting Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0c1f38] text-white">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#071933] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#0e2a52] border border-[#1d4ed8]/40 flex items-center justify-center font-bold text-xs text-[#93c5fd]">
                          {app.companyInitials}
                        </div>
                        <div>
                          <div className="font-bold text-white">{app.companyName}</div>
                          <div className="text-[11px] text-[#94a3b8]">{app.roleTitle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[#2dd4bf] text-xs">{app.fitLabel}</div>
                        <div className="text-[11px] text-[#94a3b8]">{app.matchDetails}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${app.statusBadgeColor}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {app.statusLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button 
                        onClick={() => setSelectedAppDetail(app)}
                        className="text-xs text-[#38bdf8] hover:text-[#93c5fd] font-medium hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>View Application Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* 6. SUB-FOOTER */}
      {/* ========================================================================= */}
      <footer className="w-full border-t border-[#132845] bg-[#020813] py-6 text-xs text-[#64748b] mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm text-white">SkillBridge</span>
            <span className="px-2 py-0.5 rounded bg-[#091b33] border border-[#173055] text-[10px] font-mono text-[#94a3b8]">
              Single-college collaboration portal (illustrative demo)
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px]">
            <span className="hover:text-white transition-colors cursor-pointer">Campus Support</span>
            <span className="hover:text-white transition-colors cursor-pointer">Help Desk</span>
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Guidelines</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Portal Simulation Active</span>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 7. MODALS: DETERMINISTIC CALCULATION & ROLE SWITCHER */}
      {/* ========================================================================= */}
      {/* Modal: Deterministic Calculation Formula */}
      {showCalcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#07172e] border border-[#1d4ed8]/50 rounded-xl max-w-xl w-full p-6 shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#122b4d]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1e3a8a]/50 text-[#60a5fa] flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-[#60a5fa]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Deterministic Assessment Index</h3>
                  <p className="text-[11px] text-[#94a3b8]">Institutional Metric Computation Matrix (Provisional Demo Model)</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCalcModal(false)}
                className="w-7 h-7 rounded hover:bg-[#0c2448] flex items-center justify-center text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#030d1a] border border-[#10243e] space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2dd4bf]">
                  Deterministic Formula
                </span>
                <div className="font-display text-xs sm:text-sm font-semibold text-[#93c5fd] py-1">
                  Readiness = Σ(assessed skill score × role weight) / Σ(role weights)
                </div>
                <p className="text-[11px] text-[#94a3b8]">
                  Deterministic weighted linear summation calculated across assessed role-relevant skills. Zero black-box scoring.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#030d1a] border border-[#10243e] space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                  Calculation Breakdown (Illustrative Demo)
                </span>
                <div className="font-mono text-[11px] text-[#cbd5e1] py-1 leading-relaxed bg-[#040e1e] p-2.5 rounded border border-[#0f233f]">
                  <div>(60% × 0.30) + (65% × 0.25) + (88% × 0.25) + (80% × 0.20)</div>
                  <div className="text-[#94a3b8] mt-1">= 18.0% + 16.25% + 22.0% + 16.0%</div>
                  <div className="text-[#2dd4bf] font-bold mt-1">= 72.25% → Rounded to 72%</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-white">Active Component Breakdown (Full-Stack Developer Baseline):</p>
                <div className="space-y-1 pt-1">
                  <div className="p-2 rounded bg-[#040e1e] border border-[#10243e] flex items-center justify-between text-[11px]">
                    <span className="text-white">React & Frontend</span>
                    <span className="text-[#94a3b8]">Score: <strong className="text-white">60%</strong> • Weight: <strong className="text-[#2dd4bf]">30%</strong></span>
                  </div>
                  <div className="p-2 rounded bg-[#040e1e] border border-[#10243e] flex items-center justify-between text-[11px]">
                    <span className="text-white">Node.js & APIs</span>
                    <span className="text-[#94a3b8]">Score: <strong className="text-white">65%</strong> • Weight: <strong className="text-[#2dd4bf]">25%</strong></span>
                  </div>
                  <div className="p-2 rounded bg-[#040e1e] border border-[#10243e] flex items-center justify-between text-[11px]">
                    <span className="text-white">SQL & Database Design</span>
                    <span className="text-[#94a3b8]">Score: <strong className="text-white">88%</strong> • Weight: <strong className="text-[#2dd4bf]">25%</strong></span>
                  </div>
                  <div className="p-2 rounded bg-[#040e1e] border border-[#10243e] flex items-center justify-between text-[11px]">
                    <span className="text-white">Git & CI/CD</span>
                    <span className="text-[#94a3b8]">Score: <strong className="text-white">80%</strong> • Weight: <strong className="text-[#2dd4bf]">20%</strong></span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#030d1a] border border-[#10243e] flex items-start gap-2.5">
                <ShieldCheck className="text-[#2dd4bf] w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#94a3b8] leading-relaxed">
                  <strong className="text-white">Institutional Governance Notice:</strong> All scores and weights are verified against curriculum standards. Does not predict or guarantee hiring outcomes. Intended strictly for diagnostic institutional preparation and continuous development.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button 
                onClick={() => setShowCalcModal(false)}
                className="px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Acknowledge & Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Role Switch Drawer */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#07172e] border border-[#1d4ed8]/50 rounded-xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#122b4d]">
              <h3 className="text-sm font-bold text-white">Configure Target Career Role</h3>
              <button 
                onClick={() => setShowRoleModal(false)}
                className="w-7 h-7 rounded hover:bg-[#0c2448] flex items-center justify-center text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#94a3b8]">
              Choose your benchmark career track. Skill weights and curriculum bridges update dynamically.
            </p>
            <div className="space-y-2 text-xs">
              {[
                { name: 'Full-Stack Developer', sub: '4 Core Assessed Competencies' },
                { name: 'Cloud Platform Engineer', sub: '5 Required Core Tracks' },
                { name: 'Data Infrastructure Associate', sub: '4 Required Core Tracks' }
              ].map((role) => (
                <label 
                  key={role.name}
                  onClick={() => setTargetRole(role.name)}
                  className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                    targetRole === role.name 
                      ? 'bg-[#041124] border-[#2563eb]' 
                      : 'bg-[#030d1a] border-[#10243e] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input 
                      type="radio" 
                      name="target_role" 
                      checked={targetRole === role.name} 
                      onChange={() => setTargetRole(role.name)}
                      className="accent-[#2563eb]" 
                    />
                    <div>
                      <p className="font-bold text-white text-xs">{role.name}</p>
                      <p className="text-[11px] text-[#94a3b8]">{role.sub}</p>
                    </div>
                  </div>
                  {targetRole === role.name ? (
                    <span className="text-[10px] text-[#2dd4bf] font-bold uppercase tracking-wider bg-[#06332d] border border-[#0d6e5c] px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#64748b]">Select</span>
                  )}
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#122b4d]">
              <Link 
                to="/student/profile/edit"
                onClick={() => setShowRoleModal(false)}
                className="text-xs text-[#38bdf8] hover:underline"
              >
                Full Profile Wizard →
              </Link>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowRoleModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#0b2446] text-[#cbd5e1] hover:text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => setShowRoleModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Apply Role Standard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODAL: APPLICATION DETAILS & TIMELINE DRAWER */}
      {/* ========================================================================= */}
      {selectedAppDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#07172e] border border-[#1d4ed8]/50 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#132c52]">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#0e2a52] border border-[#1d4ed8]/50 flex items-center justify-center font-bold text-base text-[#93c5fd] shadow-md flex-shrink-0">
                  {selectedAppDetail.companyInitials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-white">{selectedAppDetail.companyName}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${selectedAppDetail.statusBadgeColor}`}>
                      {selectedAppDetail.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#cbd5e1] font-medium mt-0.5">{selectedAppDetail.roleTitle}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#94a3b8] mt-1.5 font-mono">
                    <span>Ref: {selectedAppDetail.refNumber}</span>
                    <span>•</span>
                    <span>Applied: {selectedAppDetail.appliedDate}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedAppDetail(null)}
                className="w-8 h-8 rounded-lg bg-[#0b2446] border border-[#132c52] hover:bg-[#11335f] text-[#94a3b8] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Core Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#040e1c] border border-[#10243e]">
                <span className="text-[10px] text-[#64748b] uppercase tracking-wider block">Engagement</span>
                <span className="text-xs text-white font-medium truncate block mt-0.5">{selectedAppDetail.type}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#040e1c] border border-[#10243e]">
                <span className="text-[10px] text-[#64748b] uppercase tracking-wider block">Location</span>
                <span className="text-xs text-white font-medium truncate block mt-0.5">{selectedAppDetail.location}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#040e1c] border border-[#10243e]">
                <span className="text-[10px] text-[#64748b] uppercase tracking-wider block">Stipend / Comp</span>
                <span className="text-xs text-[#2dd4bf] font-medium truncate block mt-0.5">{selectedAppDetail.compensation}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#040e1c] border border-[#10243e]">
                <span className="text-[10px] text-[#64748b] uppercase tracking-wider block">Skill-Fit</span>
                <span className="text-xs text-[#38bdf8] font-bold block mt-0.5">{selectedAppDetail.fitLabel.split('•')[0]}</span>
              </div>
            </div>

            {/* Upcoming Next Step / Interview Alert */}
            {selectedAppDetail.interviewDetails ? (
              <div className="p-4 rounded-xl bg-[#0b2545]/80 border border-[#1d4ed8]/70 space-y-2">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#38bdf8]" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    {selectedAppDetail.nextStepTitle}
                  </span>
                </div>
                <p className="text-xs text-[#cbd5e1]">{selectedAppDetail.nextStepDesc}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#1d4ed8]/30 text-[11px] text-[#93c5fd]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>{selectedAppDetail.interviewDetails.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>{selectedAppDetail.interviewDetails.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-1">
                    <MapPin className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span className="truncate">{selectedAppDetail.interviewDetails.location}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#041021] border border-[#122e54] space-y-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#fcd34d]" />
                  <span className="text-xs font-bold text-white">{selectedAppDetail.nextStepTitle}</span>
                </div>
                <p className="text-xs text-[#94a3b8]">{selectedAppDetail.nextStepDesc}</p>
              </div>
            )}

            {/* Explainable Skill Fit Detail */}
            <div className="p-3 rounded-lg bg-[#030d1a] border border-[#10243e] text-xs space-y-1">
              <span className="text-[11px] font-semibold text-[#2dd4bf] block">Explainable Match Breakdown:</span>
              <p className="text-[11px] text-[#cbd5e1]">{selectedAppDetail.matchDetails}</p>
            </div>

            {/* Consented Shared Dossier Packet */}
            <div className="p-3 rounded-lg bg-[#030d1a] border border-[#10243e] text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-white">Disclosed Profile & Consented Packet:</span>
              </div>
              <p className="text-[11px] text-[#94a3b8]">{selectedAppDetail.sharedSummary}</p>
            </div>

            {/* Milestone Stepper */}
            <div className="space-y-2.5 pt-1">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                Application Milestones
              </span>
              <div className="space-y-2">
                {selectedAppDetail.milestones.map((m) => (
                  <div
                    key={m.step}
                    className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 transition-colors ${
                      m.completed
                        ? 'bg-[#04182a] border-[#0d6e5c]/40 text-[#cbd5e1]'
                        : m.current
                        ? 'bg-[#071d3a] border-[#2563eb] text-white shadow-sm'
                        : 'bg-[#030c17] border-[#0d1d33] text-[#64748b]'
                    }`}
                  >
                    <div className="mt-0.5">
                      {m.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2dd4bf]" />
                      ) : m.current ? (
                        <span className="relative flex h-3.5 w-3.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#38bdf8] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#2563eb]"></span>
                        </span>
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-[#334155]"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{m.title}</span>
                        <span className="text-[10px] font-mono text-[#94a3b8]">{m.date}</span>
                      </div>
                      <p className="text-[11px] text-[#94a3b8] mt-0.5">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#132c52]">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Link
                  to={`/student/applications?app=${selectedAppDetail.id}`}
                  onClick={() => setSelectedAppDetail(null)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold shadow-md transition-colors cursor-pointer"
                >
                  <span>Open in Applications Tracker</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/student/opportunities/${selectedAppDetail.oppId}`}
                  onClick={() => setSelectedAppDetail(null)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b2446] hover:bg-[#11335f] border border-[#1d4ed8]/40 text-[#93c5fd] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>View Job Spec</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
              <button
                onClick={() => setSelectedAppDetail(null)}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#061427] hover:bg-[#0b203d] border border-[#132c52] text-[#cbd5e1] hover:text-white text-xs font-medium cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
