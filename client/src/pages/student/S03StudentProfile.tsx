import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Edit3,
  Award,
  BookOpen,
  Code2,
  FileText,
  UserCheck,
  Briefcase,
  PlayCircle,
  FolderGit2,
  GraduationCap,
  Save,
  X,
  Eye,
  FileSpreadsheet,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  useStudentProfile,
  BRANCH_OPTIONS,
  ACADEMIC_YEAR_OPTIONS,
} from '../../data/studentProfileData';
import { useStudentDocuments, CLOUDINARY_CONFIG } from '../../data/documentsData';

export const S03StudentProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // State Switcher: default, empty, saved, public
  const [viewState, setViewState] = useState<'default' | 'empty' | 'saved' | 'public'>('default');

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [readiness, setReadiness] = useState<any>(null);

  const { documents } = useStudentDocuments();

  useEffect(() => {
    async function fetchProfileData() {
      try {
        setLoading(true);
        const [profileRes, readinessRes] = await Promise.all([
          api.get<{ profile: any }>('/student/profile'),
          api.get<{ readiness: any }>('/student/readiness'),
        ]);

        if (profileRes.success && profileRes.data?.profile) {
          setProfile(profileRes.data.profile);
        }
        if (readinessRes.success && readinessRes.data?.readiness) {
          setReadiness(readinessRes.data.readiness);
        }
      } catch (err) {
        console.error('Failed to load student profile', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProfileData();
  }, []);

  const { profile: storedProfile, updateProfile, getInitials } = useStudentProfile();

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(storedProfile.fullName);
  const [editRoll, setEditRoll] = useState(storedProfile.studentId);
  const [editDept, setEditDept] = useState(storedProfile.department);
  const [editYear, setEditYear] = useState(storedProfile.academicYear);
  const [editCgpa, setEditCgpa] = useState(storedProfile.cgpa || 7.8);
  const [updateSaved, setUpdateSaved] = useState(false);

  useEffect(() => {
    setEditName(storedProfile.fullName);
    setEditRoll(storedProfile.studentId);
    setEditDept(storedProfile.department);
    setEditYear(storedProfile.academicYear);
    setEditCgpa(storedProfile.cgpa || 7.8);
  }, [storedProfile]);

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: editName,
      studentId: editRoll,
      department: editDept,
      academicYear: editYear,
      cgpa: Number(editCgpa) || 7.8,
    });
    setShowEditModal(false);
    setUpdateSaved(true);
    setTimeout(() => setUpdateSaved(false), 3500);

    // Attempt backend sync
    api.put('/student/profile', {
      fullName: editName,
      studentId: editRoll,
      cgpa: Number(editCgpa) || 7.8,
    }).catch(() => {});
  };

  const studentName = profile?.fullName || user?.studentProfile?.fullName || user?.fullName || (storedProfile.userId === user?.id ? storedProfile.fullName : '') || 'Student';
  const studentRoll = profile?.studentId || user?.studentProfile?.studentId || (storedProfile.userId === user?.id ? storedProfile.studentId : '') || '—';
  const studentDept = profile?.department?.name || user?.studentProfile?.department?.name || storedProfile.department || 'Computer Science & Engineering';
  const academicYear = storedProfile.academicYear || '3rd Year (B.Tech)';
  const cgpa = profile?.cgpa ?? user?.studentProfile?.cgpa ?? storedProfile.cgpa ?? 0;
  const targetRoleTitle = profile?.targetRole?.title || 'Full-Stack Developer';

  const readinessScore = readiness?.overallScore ?? profile?.readinessScore ?? 0;
  const milestoneBand = readiness?.milestoneBand || (readinessScore >= 80 ? 'Advanced Milestone' : readinessScore >= 60 ? 'Intermediate Milestone' : readinessScore > 0 ? 'Developing Milestone' : 'Introductory Milestone');

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col py-6">
      {/* Top Design Review State Switcher Bar */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-3 bg-[#020e21] flex flex-wrap items-center justify-between gap-4 border-b border-[#1b304c]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-[#132033] border border-[#1b304c]">
            <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-pulse"></span>
            <span className="text-[11px] font-bold text-[#4fdbc8] uppercase tracking-wider">
              SISTec Institutional Sandbox
            </span>
          </div>
          <span className="text-[#8c909f] text-xs">|</span>
          <div className="flex items-center gap-1.5 text-xs text-[#c2c6d6]">
            <span className="text-[#8c909f]">Active Track:</span>
            <span className="text-[#adc6ff] font-semibold">{targetRoleTitle}</span>
          </div>
        </div>

        {/* State Switcher */}
        <div className="flex items-center gap-1 bg-[#0e1c2f] p-1 rounded-lg border border-[#1b304c]">
          <span className="text-xs text-[#8c909f] px-2 font-medium">State:</span>
          <button
            onClick={() => setViewState('default')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'default'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-[0_0_10px_rgba(77,142,255,0.35)]'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Default View
          </button>
          <button
            onClick={() => setViewState('empty')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'empty'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-[0_0_10px_rgba(77,142,255,0.35)]'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Empty State
          </button>
          <button
            onClick={() => setViewState('saved')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'saved'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-[0_0_10px_rgba(77,142,255,0.35)]'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Saved-Update
          </button>
          <button
            onClick={() => setViewState('public')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'public'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-[0_0_10px_rgba(77,142,255,0.35)]'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Public Preview
          </button>
        </div>
      </div>

      {/* Notification Toast for Saved State */}
      {viewState === 'saved' && (
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1d2a3e] border border-[#4fdbc8]/40 shadow-md">
            <div className="flex items-center gap-2.5 text-[#4fdbc8]">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm text-white font-medium">
                Profile parameters and deterministic readiness score saved successfully.
              </span>
            </div>
            <button onClick={() => setViewState('default')} className="text-[#8c909f] hover:text-white text-xs">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Recruiter Preview Banner */}
      {viewState === 'public' && (
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-3">
          <div className="p-3 rounded-lg bg-[#0e1c2f] border border-[#9b7fed]/40 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[#cebdff]">
              <ShieldCheck className="w-5 h-5" />
              <span>Assessment scores and verified portfolio items are shared via cryptographic verifiable credentials.</span>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-[#28354a] text-[#cebdff] text-xs font-bold uppercase">
              Recruiter Read-Only View
            </span>
          </div>
        </div>
      )}

      {/* Institutional Record Saved Toast */}
      {updateSaved && (
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-3">
          <div className="flex items-center justify-between p-3.5 rounded-lg bg-[#0e2a27] border border-[#4fdbc8]/50 shadow-lg animate-in fade-in">
            <div className="flex items-center gap-2.5 text-[#4fdbc8]">
              <CheckCircle2 className="w-5 h-5 text-[#4fdbc8]" />
              <span className="text-xs sm:text-sm text-white font-medium">
                Institutional Student Record updated and synchronized across all pages!
              </span>
            </div>
            <button
              onClick={() => setUpdateSaved(false)}
              className="text-[#8c909f] hover:text-white p-1 rounded hover:bg-[#132033]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Profile Hero Bento Panel */}
        <div className="w-full rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 shadow-sm relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-[#4d8eff]/5 blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            {/* Student Identity Block */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-xl bg-[#1d2a3e] border border-[#4d8eff]/30 flex items-center justify-center font-display text-2xl font-bold text-[#adc6ff] shadow-[0_0_24px_rgba(77,142,255,0.2)]">
                  {getInitials(studentName)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#020e21] flex items-center justify-center">
                  <span className="w-4 h-4 rounded-full bg-[#4fdbc8] flex items-center justify-center text-[#061426] text-[10px] font-bold">
                    ✓
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display font-bold text-2xl text-white tracking-tight">{studentName}</h1>
                  <span className="px-2 py-0.5 rounded bg-[#4fdbc8]/15 border border-[#4fdbc8]/30 text-[#4fdbc8] text-xs font-semibold">
                    {academicYear}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowEditModal(true)}
                    className="px-2 py-0.5 rounded bg-[#132033] hover:bg-[#1d2f47] text-[#4d8eff] border border-[#4d8eff]/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                    title="Edit Basic Details"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#c2c6d6]">
                  <span className="flex items-center gap-1 text-[#8c909f]">
                    <GraduationCap className="w-3.5 h-3.5 text-[#4d8eff]" />
                    Sagar Institute Of Science & Technology
                  </span>
                  <span className="text-[#8c909f]">•</span>
                  <span>
                    Roll: <strong className="text-white font-mono">{studentRoll}</strong>
                  </span>
                  <span className="text-[#8c909f]">•</span>
                  <span>
                    Dept: <strong className="text-white">{studentDept}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="px-2.5 py-1 rounded bg-[#132033] text-xs text-[#adc6ff] flex items-center gap-1.5 border border-[#1b304c]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#4fdbc8]" />
                    CGPA {cgpa} / 10.0 (Placement Clearance · 0 Backlogs)
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#132033] text-xs text-[#c2c6d6] flex items-center gap-1.5 border border-[#1b304c]">
                    <Briefcase className="w-3.5 h-3.5 text-[#4d8eff]" />
                    Target: {targetRoleTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Completeness Radial & Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 w-full lg:w-auto">
              <div className="flex flex-col gap-2 p-4 rounded-lg bg-[#132033] border border-[#1b304c] min-w-[300px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                      <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-[#1d2a3e]"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                        />
                        <path
                          className="text-[#4fdbc8]"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeDasharray="85, 100"
                          strokeLinecap="round"
                          strokeWidth="3.5"
                        />
                      </svg>
                      <span className="absolute font-display font-bold text-xs text-white">85%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white">Profile Completeness (85%)</span>
                      <span className="text-[11px] text-[#8c909f]">Remaining: 1 Capstone Verified item</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[10px] border-t border-[#1b304c]">
                  <div>
                    <span className="text-[#8c909f] block">Basics:</span>
                    <span className="text-[#4fdbc8] font-bold">25/25%</span>
                  </div>
                  <div>
                    <span className="text-[#8c909f] block">Skills:</span>
                    <span className="text-[#4fdbc8] font-bold">30/30%</span>
                  </div>
                  <div>
                    <span className="text-[#8c909f] block">Projects:</span>
                    <span className="text-[#adc6ff] font-bold">20/25%</span>
                  </div>
                  <div>
                    <span className="text-[#8c909f] block">Dossier:</span>
                    <span className="text-[#cebdff] font-bold">10/20%</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(true)}
                  className="px-4 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#4d8eff]/90 text-[#00285d] font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(77,142,255,0.3)] transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Basic Details
                </button>
                <Link
                  to="/student/profile/edit"
                  className="px-4 py-2 rounded-lg bg-[#132033] hover:bg-[#1d2f47] border border-[#1b304c] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  Full Profile Form →
                </Link>
                <Link
                  to="/student/assessments"
                  className="px-4 py-2 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] border border-[#1b304c] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <PlayCircle className="w-3.5 h-3.5 text-[#4fdbc8]" /> Take Assessment
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Grid: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols): Skills, Role Benchmarks, Portfolio */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Target Role Alignment & Benchmarks */}
            <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#2c6fdb]/20 border border-[#4d8eff]/30 text-[#4d8eff] flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-base text-white">Target Role Competency Benchmarks</h2>
                    <p className="text-xs text-[#8c909f]">Evaluated against collegiate {targetRoleTitle} institutional requirements.</p>
                  </div>
                </div>
                <Link
                  to="/student/roadmap"
                  className="text-xs text-[#4d8eff] hover:underline font-semibold flex items-center gap-1"
                >
                  View Roadmap <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {viewState === 'empty' ? (
                <div className="py-8 text-center text-[#8c909f]">
                  <p className="text-sm">No benchmark evaluations recorded yet.</p>
                  <Link to="/student/assessments" className="mt-2 text-xs text-[#4d8eff] inline-block font-semibold">
                    Launch your first diagnostic assessment →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {/* Skill 1: React.js */}
                  <div className="p-3.5 rounded-lg bg-[#132033] border border-[#1b304c] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">React.js & Modern State</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30">
                          Assessed
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#8c909f]">Score: <strong className="text-white">73%</strong></span>
                        <span className="text-[#8c909f]">Benchmark: <strong className="text-[#adc6ff]">80%</strong></span>
                        <span className="text-red-400 font-semibold text-[11px] bg-red-950/40 px-2 py-0.5 rounded border border-red-500/30">
                          Gap: 7%
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full h-2.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                      <div className="bg-[#4d8eff] h-full rounded-full" style={{ width: '73%' }}></div>
                      <div className="absolute top-0 bottom-0 w-0.5 bg-white z-10" style={{ left: '80%' }}></div>
                    </div>
                  </div>

                  {/* Skill 2: Node.js */}
                  <div className="p-3.5 rounded-lg bg-[#132033] border border-[#1b304c] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">Node.js & Backend Architecture</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30">
                          Assessed
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#8c909f]">Score: <strong className="text-white">65%</strong></span>
                        <span className="text-[#8c909f]">Benchmark: <strong className="text-[#adc6ff]">75%</strong></span>
                        <span className="text-red-400 font-semibold text-[11px] bg-red-950/40 px-2 py-0.5 rounded border border-red-500/30">
                          Gap: 10%
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full h-2.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                      <div className="bg-[#4d8eff] h-full rounded-full" style={{ width: '65%' }}></div>
                      <div className="absolute top-0 bottom-0 w-0.5 bg-white z-10" style={{ left: '75%' }}></div>
                    </div>
                  </div>

                  {/* Skill 3: PostgreSQL & SQL */}
                  <div className="p-3.5 rounded-lg bg-[#132033] border border-[#1b304c] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">PostgreSQL & Relational DBs</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30">
                          Assessed
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#8c909f]">Score: <strong className="text-white">88%</strong></span>
                        <span className="text-[#8c909f]">Benchmark: <strong className="text-[#adc6ff]">80%</strong></span>
                        <span className="text-[#4fdbc8] font-semibold text-[11px] bg-teal-950/40 px-2 py-0.5 rounded border border-teal-500/30">
                          Exceeds Benchmark
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full h-2.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                      <div className="bg-[#4fdbc8] h-full rounded-full" style={{ width: '88%' }}></div>
                      <div className="absolute top-0 bottom-0 w-0.5 bg-white z-10" style={{ left: '80%' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Verified Digital Portfolio Items */}
            <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#159a8a]/20 border border-[#4fdbc8]/30 text-[#4fdbc8] flex items-center justify-center">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-base text-white">Verified Portfolio Artifacts</h2>
                    <p className="text-xs text-[#8c909f]">Validated capstone systems and technical deliverables.</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4fdbc8] px-2 py-0.5 rounded bg-[#132033] border border-[#4fdbc8]/20">
                  Faculty Endorsed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Project 1 */}
                <div className="p-4 rounded-xl bg-[#132033] border border-[#1b304c] flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-semibold text-sm text-white">
                        Collegiate Campus Placement Hub
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-950/50 text-[#4fdbc8] border border-teal-500/30">
                        Verified
                      </span>
                    </div>
                    <p className="text-xs text-[#8c909f] mt-1.5 leading-relaxed">
                      High-throughput portal connecting students with enterprise recruiters. Built with React 18, Node.js, and PostgreSQL.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1b304c] text-xs">
                    <span className="text-[#64748b] text-[11px]">Verified by Dr. Aris Thorne</span>
                    <a
                      href="https://github.com/shikhaa-nagar/campus-hub"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#4d8eff] hover:underline flex items-center gap-1 font-semibold text-[11px]"
                    >
                      Repo <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Project 2 */}
                <div className="p-4 rounded-xl bg-[#132033] border border-[#1b304c] flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-semibold text-sm text-white">
                        Distributed Task Queue Worker
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-950/50 text-[#4fdbc8] border border-teal-500/30">
                        Verified
                      </span>
                    </div>
                    <p className="text-xs text-[#8c909f] mt-1.5 leading-relaxed">
                      Fault-tolerant background job consumer implementing exponential backoff retries and Redis stream telemetry.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1b304c] text-xs">
                    <span className="text-[#64748b] text-[11px]">Verified by Prof. S. Sen</span>
                    <a
                      href="https://github.com/shikhaa-nagar/task-worker"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#4d8eff] hover:underline flex items-center gap-1 font-semibold text-[11px]"
                    >
                      Repo <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Placement Readiness Index & Faculty Clearance */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Readiness Index Card */}
            <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#4fdbc8]" />
                  <h3 className="font-display font-semibold text-base text-white">Placement-Readiness Index</h3>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#132033] text-[#4d8eff] border border-[#4d8eff]/30">
                  {milestoneBand}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center py-2">
                <div className="font-display font-bold text-5xl text-[#4fdbc8] tracking-tight">
                  {readinessScore}
                  <span className="text-2xl text-[#8c909f] font-normal">/100</span>
                </div>
                <span className="text-xs text-[#8c909f] mt-1">Composite Formative Diagnostic Index</span>
              </div>

              {/* 4-Part Formula Breakdown */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-[#1b304c] text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#8c909f]">Skill Benchmark (50% weight):</span>
                  <span className="font-semibold text-white">75.0 / 100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8c909f]">Assessments (25% weight):</span>
                  <span className="font-semibold text-white">66.7 / 100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8c909f]">Profile Completeness (15% weight):</span>
                  <span className="font-semibold text-white">80.0 / 100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8c909f]">Verified Portfolio (10% weight):</span>
                  <span className="font-semibold text-white">100.0 / 100</span>
                </div>
              </div>

              {/* Advisory Disclaimer */}
              <div className="p-3 rounded-lg bg-[#020e21] border border-[#1b304c] text-[11px] text-[#8c909f] leading-relaxed">
                Formative institutional advisory indicator; does not predict or guarantee employment outcomes or campus hiring selections.
              </div>
            </div>

            {/* Academic Clearance Dossier */}
            <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center gap-2 pb-3 border-b border-[#1b304c]">
                <UserCheck className="w-5 h-5 text-[#4d8eff]" />
                <h3 className="font-display font-semibold text-base text-white">Academic Faculty Clearance</h3>
              </div>

              <div className="flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] border border-[#1b304c]">
                  <span className="text-[#c2c6d6]">Placement Registry Clearance</span>
                  <span className="text-[#4fdbc8] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] border border-[#1b304c]">
                  <span className="text-[#c2c6d6]">Academic Backlogs</span>
                  <span className="text-white font-bold">0 Active Backlogs</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] border border-[#1b304c]">
                  <span className="text-[#c2c6d6]">Classroom Attendance</span>
                  <span className="text-white font-bold">88.5% (Clearance Met)</span>
                </div>
              </div>

              <Link
                to="/student/roadmap"
                className="mt-2 w-full py-2.5 rounded-lg bg-[#2c6fdb] hover:bg-[#4d8eff] text-white font-bold text-xs uppercase tracking-wider text-center transition-all shadow-md"
              >
                Explore Learning Roadmap →
              </Link>
            </div>

            {/* Verified Cloudinary Document Vault Card */}
            <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#4fdbc8]" />
                  <h3 className="font-display font-semibold text-base text-white">Cloudinary Credentials Vault</h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4fdbc8] px-2 py-0.5 rounded bg-[#132033] border border-[#4fdbc8]/20 font-mono">
                  {CLOUDINARY_CONFIG.cloudName}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {documents.slice(0, 3).map((doc) => {
                  const isResume = doc.documentType === 'RESUME';
                  const isTranscript = doc.documentType === 'TRANSCRIPT';
                  const isCert = doc.documentType === 'CERTIFICATE';

                  const typeColor = isResume
                    ? 'text-[#4d8eff] bg-[#2c6fdb]/15 border-[#2c6fdb]/30'
                    : isTranscript
                    ? 'text-[#4fdbc8] bg-[#159a8a]/15 border-[#159a8a]/30'
                    : isCert
                    ? 'text-purple-400 bg-purple-500/15 border-purple-500/30'
                    : 'text-amber-400 bg-amber-500/15 border-amber-500/30';

                  const IconComp = isResume ? FileText : isTranscript ? FileSpreadsheet : isCert ? Award : Code2;

                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-lg bg-[#132033] border border-[#1b304c] hover:border-[#2c6fdb]/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${typeColor}`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-white block truncate max-w-[150px]">
                              {doc.title}
                            </span>
                            {doc.isMasterResume && (
                              <span className="text-[9px] font-bold text-[#4fdbc8] bg-[#4fdbc8]/15 px-1.5 py-0.2 rounded border border-[#4fdbc8]/30">
                                Master
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#8c909f] block">
                            {(doc.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB • {doc.uploadedAt}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {doc.directUrl && (
                          <a
                            href={doc.directUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded text-[#4d8eff] hover:text-white hover:bg-[#1b304c] transition-colors"
                            title="Preview file"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-[#8c909f]">
                  {documents.length} verified documents in cloud vault
                </span>
                <Link
                  to="/student/profile/edit"
                  className="text-xs text-[#4d8eff] hover:underline font-semibold"
                >
                  Manage Vault →
                </Link>
              </div>

              <div className="p-2.5 rounded bg-[#020e21] border border-[#1b304c] text-[11px] text-[#8c909f] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#4fdbc8] shrink-0" />
                <span>Protected by 15-minute temporary signed URLs & DPDP consent.</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Basic Record Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0e1c2f] border border-[#1b304c] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#1b304c] flex items-center justify-between bg-[#091524]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#2c6fdb]/20 text-[#4d8eff] flex items-center justify-center border border-[#4d8eff]/30">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">Edit Institutional Student Record</h3>
                  <p className="text-[11px] text-[#8c909f]">Update your basic enrollment, branch, name, and standing details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-[#8c909f] hover:text-white hover:bg-[#132033] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveModal} className="p-6 flex flex-col gap-4 text-xs">
              <div>
                <label className="text-[#adc6ff] font-semibold block mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g. Shikhaa Nagar"
                  className="w-full bg-[#091524] border border-[#1b304c] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4d8eff]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[#adc6ff] font-semibold block mb-1">Enrolment / Roll No</label>
                  <input
                    type="text"
                    required
                    value={editRoll}
                    onChange={(e) => setEditRoll(e.target.value)}
                    placeholder="e.g. 2022CS045"
                    className="w-full bg-[#091524] border border-[#1b304c] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#4d8eff]"
                  />
                </div>
                <div>
                  <label className="text-[#adc6ff] font-semibold block mb-1">Cumulative CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={editCgpa}
                    onChange={(e) => setEditCgpa(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#091524] border border-[#1b304c] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4d8eff]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[#adc6ff] font-semibold block mb-1">Academic Department / Branch</label>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full bg-[#091524] border border-[#1b304c] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4d8eff]"
                >
                  {BRANCH_OPTIONS.map((b) => (
                    <option key={b} value={b} className="bg-[#091524]">
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[#adc6ff] font-semibold block mb-1">Academic Year / Standing</label>
                <select
                  value={editYear}
                  onChange={(e) => setEditYear(e.target.value)}
                  className="w-full bg-[#091524] border border-[#1b304c] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4d8eff]"
                >
                  {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr} className="bg-[#091524]">
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#1b304c] mt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-[#8c909f] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2c6fdb] hover:bg-[#4d8eff] text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-blue-500/20 transition-all"
                >
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default S03StudentProfile;
