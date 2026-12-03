import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { 
  Sparkles, 
  ArrowRight, 
  GraduationCap, 
  Building2, 
  BookOpen, 
  ShieldCheck, 
  CheckCircle2, 
  FlaskConical, 
  GitBranch, 
  Layers, 
  Send, 
  Compass, 
  Lock, 
  LogIn,
  Eye,
  EyeOff,
  UserCheck,
  ExternalLink, 
  ChevronRight, 
  TrendingUp, 
  Cpu, 
  Database, 
  BarChart3, 
  Award, 
  Globe, 
  Radio, 
  FileText, 
  Clock, 
  Briefcase,
  AlertCircle,
  Loader2,
  LogOut
} from 'lucide-react';

export const G01LandingPage: React.FC = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<'assess' | 'analyze' | 'learn' | 'match'>('assess');
  const [platformStats, setPlatformStats] = useState({
    collegeName: 'Sagar Institute Of Science & Technology',
    collegeCode: 'SISTec',
    departmentsCount: 5,
    departments: [
      'Computer Science & Engineering',
      'Information Technology',
      'Artificial Intelligence & Data Science',
      'Electronics & Communication',
      'Mechanical Engineering',
    ],
    skillsCount: 30,
    careerRolesCount: 6,
    assessmentsCount: 12,
    approvedQuestionsCount: 126,
    approvedCompaniesCount: 6,
    opportunitiesCount: 8,
    learningResourcesCount: 7,
  });

  useEffect(() => {
    api
      .get<typeof platformStats>('/health/stats')
      .then((res) => {
        if (res.success && res.data) {
          setPlatformStats(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // Sync activeTab with URL ?section=assess|analyze|learn|match or #hash from top header
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sec = (params.get('section') || location.hash.replace('#', '')).toLowerCase();
    if (sec === 'assess' || sec === 'analyze' || sec === 'learn' || sec === 'match') {
      setActiveTab(sec);
      setTimeout(() => {
        const el = document.getElementById('lifecycle');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    }
  }, [location.search, location.hash]);

  const handleSelectLifecycleTab = (tab: 'assess' | 'analyze' | 'learn' | 'match') => {
    setActiveTab(tab);
    navigate(`/?section=${tab}#lifecycle`, { replace: true });
  };

  const jumpToAccessHub = (targetRole: 'STUDENT' | 'COMPANY' | 'ACADEMICIAN' | 'COLLEGE_ADMIN') => {
    handleSelectRoleTab(targetRole);
    setHeroView('access-hub');
    const hubEl = document.getElementById('access-hub');
    if (hubEl) {
      hubEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Role Access Hub State
  const [roleTab, setRoleTab] = useState<'STUDENT' | 'COMPANY' | 'ACADEMICIAN' | 'COLLEGE_ADMIN'>('STUDENT');
  const [email, setEmail] = useState('shikhaa.nagar@apex.edu');
  const [password, setPassword] = useState('Student@2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [heroView, setHeroView] = useState<'access-hub' | 'dossier-preview'>('access-hub');

  // Presets mapping for quick access
  const rolePresets = {
    STUDENT: {
      email: 'shikhaa.nagar@apex.edu',
      password: 'Student@2026!',
      name: 'Shikhaa Nagar',
      label: 'Student Learner Workspace',
      dashboard: '/student/dashboard',
      registerLink: '/register/student',
      registerLabel: 'Register as Student',
    },
    COMPANY: {
      email: 'priya.nair@innotech.io',
      password: 'Recruiter@2026!',
      name: 'Priya Nair (InnoTech)',
      label: 'Corporate Recruiter Workspace',
      dashboard: '/company/dashboard',
      registerLink: '/register/company',
      registerLabel: 'Register Company',
    },
    ACADEMICIAN: {
      email: 'r.chandra@niet.edu',
      password: 'Faculty@2026!',
      name: 'Dr. Ramesh Chandra',
      label: 'Faculty Academician Workspace',
      dashboard: '/academician/dashboard',
      registerLink: '/register/academician',
      registerLabel: 'Register Faculty',
    },
    COLLEGE_ADMIN: {
      email: 'admin@niet.edu',
      password: 'Admin@SkillBridge2026!',
      name: 'Dean Dr. M. Roy',
      label: 'Institutional Admin Workspace',
      dashboard: '/admin/dashboard',
      registerLink: '/register',
      registerLabel: 'Institutional Admin',
    },
  };

  const handleSelectRoleTab = (selected: 'STUDENT' | 'COMPANY' | 'ACADEMICIAN' | 'COLLEGE_ADMIN') => {
    setRoleTab(selected);
    setEmail(rolePresets[selected].email);
    setPassword(rolePresets[selected].password);
    setLoginError(null);
  };

  const handleExecuteLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    try {
      const res = await login(email, password);
      if (res.success && res.user) {
        const targetMap: Record<string, string> = {
          STUDENT: '/student/dashboard',
          COMPANY: '/company/dashboard',
          ACADEMICIAN: '/academician/dashboard',
          COLLEGE_ADMIN: '/admin/dashboard',
        };
        navigate(targetMap[res.user.role] || '/student/dashboard');
      } else {
        setLoginError(res.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setLoginError('Unable to connect to campus authentication server.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-brand-navy text-brand-lightText flex flex-col justify-between selection:bg-brand-cobalt selection:text-white">
      {/* Ambient 3D Depth Lighting Orbs */}
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-to-b from-[#2c6fdb]/20 via-[#159a8a]/10 to-transparent blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-15%] right-[-5%] w-[650px] h-[550px] bg-gradient-to-tl from-[#7656b5]/15 to-transparent blur-[160px] pointer-events-none -z-10" />

      {/* ========================================================================= */}
      {/* ACTIVE SESSION BANNER (Displayed when a user session is active) */}
      {/* ========================================================================= */}
      {isAuthenticated && user && (
        <div className="w-full bg-gradient-to-r from-brand-cobalt/25 via-brand-surfaceElevated to-brand-surfaceElevated border-b border-brand-cobalt/40 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-teal animate-pulse" />
              <span className="text-white font-medium">
                Active Session Detected:{' '}
                <strong className="text-brand-cobaltHover">
                  {user.studentProfile?.fullName ||
                    user.companyProfile?.companyName ||
                    user.academicianProfile?.fullName ||
                    user.collegeAdminProfile?.fullName ||
                    user.email}
                </strong>{' '}
                <span className="px-2 py-0.5 rounded bg-brand-surface border border-brand-border text-brand-slateText font-mono uppercase text-[10px]">
                  {user.role}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={
                  user.role === 'STUDENT'
                    ? '/student/dashboard'
                    : user.role === 'COMPANY'
                    ? '/company/dashboard'
                    : user.role === 'ACADEMICIAN'
                    ? '/academician/dashboard'
                    : '/admin/dashboard'
                }
                className="px-3.5 py-1.5 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white font-semibold text-xs flex items-center gap-1.5 shadow transition-all"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={logout}
                className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-400 hover:text-white hover:bg-red-500/20 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. HERO SECTION & ACCOUNT ACCESS HUB */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 pt-8 pb-16 max-w-7xl mx-auto w-full">
        {/* Institutional Node Identifier Badge */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-slateText">
            <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
            <span className="text-white font-medium">Sagar Institute Of Science & Technology</span>
            <span className="text-brand-border">•</span>
            <span>Single Institutional Gateway & Convergence Node</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Content (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white tracking-tight leading-[1.12]">
              Bridging Academia and Industry for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-cobalt via-sky-400 to-brand-teal">
                Empowered Careers
              </span>
            </h1>

            <p className="text-base sm:text-lg text-brand-slateText max-w-2xl leading-relaxed">
              SkillBridge connects student assessed skills, industry demand signals, industry-aligned learning pathways, and relevant career opportunities and application tracking in a single, unified campus portal.
            </p>

            {/* CTAs with Prominent Sign In and Registration */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white shadow-lg shadow-brand-cobalt/35 transition-all hover:scale-[1.02]"
              >
                <LogIn className="w-4 h-4 text-white" />
                <span>Sign In to Portal</span>
              </Link>
              <Link
                to="/register/student"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm bg-brand-surfaceElevated hover:bg-brand-surfaceLight text-brand-lightText border border-brand-border transition-all"
              >
                <GraduationCap className="w-4 h-4 text-[#38bdf8]" />
                <span>Register as Student</span>
              </Link>
              <Link
                to="/register/company"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm bg-brand-surfaceElevated hover:bg-brand-surfaceLight text-brand-lightText border border-brand-border transition-all"
              >
                <Building2 className="w-4 h-4 text-brand-teal" />
                <span>Recruit Talent</span>
              </Link>
            </div>

            {/* Micro Feature Badges */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-brand-slateText border-t border-brand-border/60">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                <span>Coursework-Skill Mapping</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                <span>Role-Based Campus Access</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                <span>Explainable Skill Matching</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                <span>Student-Controlled Sharing</span>
              </div>
            </div>
          </div>

          {/* Right Hero Interactive Box (5 Cols): Account Access Hub or Student Dossier */}
          <div id="access-hub" className="lg:col-span-5 relative scroll-mt-24">
            {/* View Switcher Pill Above Card */}
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-slateText flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-cobalt" />
                Single Institutional Gateway
              </span>
              <div className="flex items-center gap-1 bg-brand-navy p-0.5 rounded-lg border border-brand-border">
                <button
                  type="button"
                  onClick={() => setHeroView('access-hub')}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded transition-colors ${
                    heroView === 'access-hub'
                      ? 'bg-brand-cobalt text-white'
                      : 'text-brand-slateText hover:text-white'
                  }`}
                >
                  Sign-In Hub
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView('dossier-preview')}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded transition-colors ${
                    heroView === 'dossier-preview'
                      ? 'bg-brand-cobalt text-white'
                      : 'text-brand-slateText hover:text-white'
                  }`}
                >
                  Dossier Preview
                </button>
              </div>
            </div>

            {/* TAB 1: INTERACTIVE ACCOUNT ACCESS HUB */}
            {heroView === 'access-hub' ? (
              <div className="relative bg-brand-surfaceElevated border border-brand-border/90 rounded-2xl shadow-card-3d p-6 subtle-glass space-y-4">
                {/* Header Context */}
                <div className="flex items-start justify-between border-b border-brand-border pb-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-white">
                      Account Access Hub
                    </h3>
                    <p className="text-[11px] text-brand-slateText mt-0.5">
                      Authenticate with your campus profile credentials.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-navy border border-brand-teal/40 text-brand-teal">
                    Demo Hub
                  </span>
                </div>

                {/* Role Tabs */}
                <div>
                  <div className="grid grid-cols-4 gap-1 p-1 bg-brand-navy rounded-xl border border-brand-border">
                    <button
                      type="button"
                      onClick={() => handleSelectRoleTab('STUDENT')}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-all text-center ${
                        roleTab === 'STUDENT'
                          ? 'bg-brand-cobalt text-white shadow-sm'
                          : 'text-brand-slateText hover:text-white'
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectRoleTab('COMPANY')}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-all text-center ${
                        roleTab === 'COMPANY'
                          ? 'bg-brand-cobalt text-white shadow-sm'
                          : 'text-brand-slateText hover:text-white'
                      }`}
                    >
                      Company
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectRoleTab('ACADEMICIAN')}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-all text-center ${
                        roleTab === 'ACADEMICIAN'
                          ? 'bg-brand-cobalt text-white shadow-sm'
                          : 'text-brand-slateText hover:text-white'
                      }`}
                    >
                      Faculty
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectRoleTab('COLLEGE_ADMIN')}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-all text-center ${
                        roleTab === 'COLLEGE_ADMIN'
                          ? 'bg-brand-cobalt text-white shadow-sm'
                          : 'text-brand-slateText hover:text-white'
                      }`}
                    >
                      Admin
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-brand-slateText px-1">
                    <span>
                      Mode: <strong className="text-white">{rolePresets[roleTab].label}</strong>
                    </span>
                    <span className="text-brand-teal font-medium">Verified Profile</span>
                  </div>
                </div>

                {/* Quick 1-Click Login Button */}
                <button
                  type="button"
                  disabled={isLoggingIn}
                  onClick={() => handleExecuteLogin()}
                  className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-brand-cobalt/20 to-brand-teal/20 border border-brand-teal/40 hover:border-brand-teal text-white text-xs font-bold flex items-center justify-between transition-all group cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-teal" />
                    <span>One-Click Sign In as {roleTab}</span>
                  </span>
                  <span className="text-[10px] text-brand-teal group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Enter &rarr;
                  </span>
                </button>

                {/* Interactive Login Form */}
                <form onSubmit={handleExecuteLogin} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-brand-lightText mb-1">
                      Campus Email / Account ID
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-brand-navy border border-brand-border rounded-lg text-xs text-white placeholder-brand-slateText/50 focus:outline-none focus:border-brand-cobalt"
                      placeholder="user@apex.edu"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-brand-lightText">
                        Password
                      </label>
                      <Link
                        to="/forgot-password"
                        className="text-[10px] text-brand-cobalt hover:underline"
                      >
                        Forgot?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2 pr-8 bg-brand-navy border border-brand-border rounded-lg text-xs text-white placeholder-brand-slateText/50 focus:outline-none focus:border-brand-cobalt"
                        placeholder="••••••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-2 text-brand-slateText hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div className="p-2 rounded bg-red-950/40 border border-red-500/40 text-red-300 text-[11px] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-brand-cobalt hover:bg-brand-cobaltHover shadow-md shadow-brand-cobalt/30 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Log In to Workspace</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Register Link */}
                <div className="pt-2 border-t border-brand-border/60 flex items-center justify-between text-[11px]">
                  <span className="text-brand-slateText">Need an account?</span>
                  <Link
                    to={rolePresets[roleTab].registerLink}
                    className="text-brand-teal hover:underline font-semibold"
                  >
                    {rolePresets[roleTab].registerLabel} &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              /* TAB 2: LIVE STUDENT DOSSIER PREVIEW */
              <div className="relative bg-brand-surfaceElevated border border-brand-border/90 rounded-2xl shadow-card-3d p-6 subtle-glass space-y-5">
                {/* Top Dossier Header */}
                <div className="flex items-start justify-between border-b border-brand-border/70 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-cobalt to-brand-teal p-0.5 shadow-md">
                      <div className="w-full h-full bg-brand-navy rounded-[10px] flex items-center justify-center font-display font-bold text-white text-sm">
                        SN
                      </div>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                        <span>Shikhaa Nagar</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </h3>
                      <p className="text-[11px] text-brand-slateText">B.Tech Computer Science • Class of 2026</p>
                    </div>
                  </div>

                  {/* Floating Match Pill */}
                  <div className="px-2.5 py-1 rounded-lg bg-brand-navy border border-brand-teal/40 text-[10px] text-right">
                    <span className="text-[9px] uppercase tracking-wider text-brand-slateText block font-mono">Corporate Radar</span>
                    <span className="font-bold text-brand-teal">DataScale Corp (88% Match)</span>
                  </div>
                </div>

                {/* Competency Diagnostic Section Header */}
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white tracking-wide uppercase text-[11px]">
                    SISTec Competency Diagnostic
                  </span>
                  <span className="text-[10px] font-mono text-brand-teal px-2 py-0.5 rounded bg-brand-teal/10 border border-brand-teal/20">
                    DIAGNOSTIC ASSESSED
                  </span>
                </div>

                {/* Polygon Radar Graphic Simulation */}
                <div className="relative h-44 w-full flex items-center justify-center bg-brand-navy/80 rounded-xl border border-brand-border p-3 overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 200 160">
                    <polygon points="100,15 175,55 150,135 50,135 25,55" fill="none" stroke="#1f3d63" strokeWidth="1" />
                    <polygon points="100,45 145,70 130,115 70,115 55,70" fill="none" stroke="#1f3d63" strokeWidth="1" strokeDasharray="2,2" />
                    <polygon points="100,22 165,60 142,125 60,120 35,58" fill="rgba(44, 111, 219, 0.25)" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx="100" cy="22" r="3.5" fill="#38bdf8" />
                    <circle cx="165" cy="60" r="3.5" fill="#159a8a" />
                    <circle cx="142" cy="125" r="3.5" fill="#7656b5" />
                    <circle cx="60" cy="120" r="3.5" fill="#38bdf8" />
                    <circle cx="35" cy="58" r="3.5" fill="#159a8a" />
                  </svg>
                  <span className="absolute top-1 text-[9px] font-mono font-semibold text-white">Algorithms (88%)</span>
                  <span className="absolute right-2 top-14 text-[9px] font-mono font-semibold text-brand-teal">Cloud/DevOps (85%)</span>
                  <span className="absolute right-4 bottom-2 text-[9px] font-mono font-semibold text-purple-300">Data Systems (82%)</span>
                  <span className="absolute left-4 bottom-2 text-[9px] font-mono font-semibold text-sky-400">System Design (85%)</span>
                  <span className="absolute left-2 top-14 text-[9px] font-mono font-semibold text-brand-teal">Python/Go (92%)</span>
                </div>

                {/* Floating Bottom Coursework Card */}
                <div className="p-3 rounded-xl bg-brand-surfaceCard border border-brand-border/80 flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-brand-cobalt/20 text-brand-cobalt">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-white">Distributed Systems (CS-408)</div>
                      <div className="text-[10px] text-brand-slateText">SISTec Faculty Coursework Assessed</div>
                    </div>
                  </div>
                  <Link to="/login" className="text-[10px] font-semibold text-brand-teal hover:underline">
                    Sign In to View &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. ACTIVE CAMPUS DEPARTMENTS TICKER */}
      {/* ========================================================================= */}
      <section className="w-full border-y border-brand-border/60 bg-brand-surfaceElevated/50 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 shrink-0">
            <Radio className="w-3.5 h-3.5 text-brand-teal animate-pulse" />
            <span className="font-bold text-white tracking-wide uppercase text-[11px]">
              Active {platformStats.collegeCode} Departments
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-brand-navy border border-brand-border text-brand-teal font-mono">
              {platformStats.departmentsCount} Connected
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-brand-slateText text-[11px]">
            {platformStats.departments.map((dept) => (
              <span key={dept} className="hover:text-white transition-colors">
                • {dept}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. HOW SKILLBRIDGE UNIFIES THE CAMPUS LIFECYCLE (4 INTERACTIVE STAGES) */}
      {/* ========================================================================= */}
      <section id="lifecycle" className="px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-teal mb-3 uppercase tracking-wider font-mono">
            Integrated Lifecycle Engine
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            How SkillBridge Unifies the Campus Lifecycle
          </h2>
          <p className="mt-3 text-sm text-brand-slateText leading-relaxed">
            Click any stage below — <strong className="text-white">Assess</strong>, <strong className="text-white">Analyze</strong>, <strong className="text-white">Learn</strong>, or <strong className="text-white">Match</strong> — to explore what happens inside each pillar of the portal.
          </p>
        </div>

        {/* 4 Interactive Stage Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 01: Assess */}
          <button
            id="assess"
            type="button"
            onClick={() => handleSelectLifecycleTab('assess')}
            className={`text-left bg-brand-surfaceElevated rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer border ${
              activeTab === 'assess'
                ? 'border-brand-cobalt ring-2 ring-brand-cobalt/35 shadow-card-3d scale-[1.01]'
                : 'border-brand-border hover:border-brand-cobalt/50 hover:shadow-card-3d opacity-85 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-display font-extrabold text-brand-slateText/40">01</span>
                <div className="flex items-center gap-2">
                  {activeTab === 'assess' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-cobalt/20 text-sky-300 border border-brand-cobalt/40">
                      Active
                    </span>
                  )}
                  <div className="w-10 h-10 rounded-xl bg-brand-cobalt/10 border border-brand-cobalt/20 text-brand-cobalt flex items-center justify-center">
                    <FlaskConical className="w-5 h-5" />
                  </div>
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-white mb-2">Assess Skills</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-4">
                Take skill tests across CS Core, Cloud &amp; DevOps, AI/ML, React, Node.js, and Full-Stack tracks.
              </p>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-brand-navy border border-brand-border text-[11px] space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">9 Skill Tests</span>
                <span className="text-brand-teal font-mono">Timed MCQs</span>
              </div>
              <div className="text-[10px] text-brand-slateText flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-brand-teal shrink-0" />
                <span>Instant scores &amp; detailed solutions</span>
              </div>
            </div>
          </button>

          {/* Step 02: Analyze */}
          <button
            id="analyze"
            type="button"
            onClick={() => handleSelectLifecycleTab('analyze')}
            className={`text-left bg-brand-surfaceElevated rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer border ${
              activeTab === 'analyze'
                ? 'border-brand-teal ring-2 ring-brand-teal/35 shadow-card-3d scale-[1.01]'
                : 'border-brand-border hover:border-brand-teal/50 hover:shadow-card-3d opacity-85 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-display font-extrabold text-brand-slateText/40">02</span>
                <div className="flex items-center gap-2">
                  {activeTab === 'analyze' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal/20 text-brand-teal border border-brand-teal/40">
                      Active
                    </span>
                  )}
                  <div className="w-10 h-10 rounded-xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center">
                    <GitBranch className="w-5 h-5" />
                  </div>
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-white mb-2">Analyze Skill Gaps</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-4">
                Track your live Placement Readiness score and clearly see which skills need work for your target role.
              </p>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-brand-navy border border-brand-border text-[11px] space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Placement Readiness</span>
                <span className="text-amber-400 font-mono">0–100% Live</span>
              </div>
              <div className="text-[10px] text-brand-slateText flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-brand-teal shrink-0" />
                <span>Skill-gap breakdown + AI explanation</span>
              </div>
            </div>
          </button>

          {/* Step 03: Learn */}
          <button
            id="learn"
            type="button"
            onClick={() => handleSelectLifecycleTab('learn')}
            className={`text-left bg-brand-surfaceElevated rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer border ${
              activeTab === 'learn'
                ? 'border-brand-violet ring-2 ring-brand-violet/35 shadow-card-3d scale-[1.01]'
                : 'border-brand-border hover:border-brand-violet/50 hover:shadow-card-3d opacity-85 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-display font-extrabold text-brand-slateText/40">03</span>
                <div className="flex items-center gap-2">
                  {activeTab === 'learn' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-violet/20 text-purple-300 border border-brand-violet/40">
                      Active
                    </span>
                  )}
                  <div className="w-10 h-10 rounded-xl bg-brand-violet/10 border border-brand-violet/20 text-brand-violet flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-white mb-2">Learn &amp; Bridge Gaps</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-4">
                Get a personalized learning roadmap for weak skills and ask career or coding doubts in the AI Assistant.
              </p>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-brand-navy border border-brand-border text-[11px] space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Roadmap &amp; AI Mentor</span>
                <span className="text-sky-400 font-mono">3-Stage Plan</span>
              </div>
              <div className="text-[10px] text-brand-slateText flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-brand-teal shrink-0" />
                <span>Course progress + AI career chat</span>
              </div>
            </div>
          </button>

          {/* Step 04: Match */}
          <button
            id="match"
            type="button"
            onClick={() => handleSelectLifecycleTab('match')}
            className={`text-left bg-brand-surfaceElevated rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer border ${
              activeTab === 'match'
                ? 'border-sky-400 ring-2 ring-sky-400/35 shadow-card-3d scale-[1.01]'
                : 'border-brand-border hover:border-sky-500/50 hover:shadow-card-3d opacity-85 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-display font-extrabold text-brand-slateText/40">04</span>
                <div className="flex items-center gap-2">
                  {activeTab === 'match' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/40">
                      Active
                    </span>
                  )}
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-white mb-2">Match &amp; Apply</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-4">
                Explore campus internships and jobs matched to your skills, apply with consent, and track interview status.
              </p>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-brand-navy border border-brand-border text-[11px] space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Campus Jobs &amp; Drives</span>
                <span className="text-brand-teal font-mono">Skill-Fit Match</span>
              </div>
              <div className="text-[10px] text-brand-slateText flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-brand-teal shrink-0" />
                <span>Apply with consent &amp; track interviews</span>
              </div>
            </div>
          </button>
        </div>

        {/* Interactive Stage Detail Panel */}
        <div className="mt-8 rounded-2xl bg-brand-surfaceElevated/95 border border-brand-border p-6 sm:p-8 shadow-card-3d">
          {activeTab === 'assess' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-cobalt/15 border border-brand-cobalt/35 text-sky-300 text-[11px] font-semibold">
                  <FlaskConical className="w-3.5 h-3.5" />
                  Stage 01 • Assess — Diagnostic Testing Engine
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  Role Benchmarks &amp; Modular Skill Diagnostics
                </h3>
                <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed">
                  Students take timed, zero-penalty MCQ evaluations curated and approved by college admins. Every submission is deterministically graded server-side — answer keys are never exposed to the browser.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">Role Benchmarks:</strong> Full-Stack, Cloud, AI/ML, Backend</span>
                  </div>
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">Modular Tracks:</strong> CS Core, OS, DBMS, React, Docker</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 bg-brand-navy border border-brand-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-brand-border pb-2.5">
                  <span className="font-semibold text-white">Live Assessment Flow</span>
                  <span className="text-[11px] font-mono text-brand-teal">Auto-Graded</span>
                </div>
                <ul className="space-y-2 text-xs text-brand-slateText">
                  <li>1. Pick a target career role or modular CS track</li>
                  <li>2. Complete timed questions with flag &amp; review controls</li>
                  <li>3. View instant question-by-question solution notes</li>
                </ul>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  {isAuthenticated && user?.role === 'STUDENT' ? (
                    <Link
                      to="/student/assessments"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white text-xs font-bold transition-colors"
                    >
                      <span>Open Diagnostic Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => jumpToAccessHub('STUDENT')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>Sign In as Student to Start</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        to="/register/student"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-surfaceElevated hover:bg-brand-surfaceLight border border-brand-border text-xs font-semibold text-brand-lightText transition-colors"
                      >
                        <span>Register Student</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analyze' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-teal/15 border border-brand-teal/35 text-brand-teal text-[11px] font-semibold">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Stage 02 • Analyze — Readiness &amp; Skill-Gap Engine
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  Transparent Placement Readiness &amp; Competency Gaps
                </h3>
                <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed">
                  Every completed assessment immediately recalculates your verified skill scores, role gaps, and Placement Readiness Index across Student, Faculty Advisor, and Admin analytics portals.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-[11px]">
                  <div className="p-2.5 rounded-lg bg-brand-navy border border-brand-border">
                    <div className="font-bold text-brand-teal text-sm">50%</div>
                    <div className="text-brand-slateText">Assessed Skills</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-brand-navy border border-brand-border">
                    <div className="font-bold text-sky-400 text-sm">25%</div>
                    <div className="text-brand-slateText">Diagnostics</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-brand-navy border border-brand-border">
                    <div className="font-bold text-purple-300 text-sm">15%</div>
                    <div className="text-brand-slateText">Profile</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-brand-navy border border-brand-border">
                    <div className="font-bold text-emerald-400 text-sm">10%</div>
                    <div className="text-brand-slateText">Portfolio</div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 bg-brand-navy border border-brand-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-brand-border pb-2.5">
                  <span className="font-semibold text-white">Actionable Analytics</span>
                  <span className="text-[11px] font-mono text-brand-teal">AI Explained</span>
                </div>
                <ul className="space-y-2 text-xs text-brand-slateText">
                  <li>• Milestone Bands: Introductory → Developing → Intermediate → Advanced</li>
                  <li>• Per-skill benchmark threshold comparison with exact % gap</li>
                  <li>• On-demand Gemini AI Skill-Gap Explanation on weak areas</li>
                </ul>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  {isAuthenticated && user?.role === 'STUDENT' ? (
                    <Link
                      to="/student/dashboard"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-teal hover:bg-brand-tealHover text-slate-950 text-xs font-bold transition-colors"
                    >
                      <span>View Live Readiness Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroView('dossier-preview');
                          const hubEl = document.getElementById('access-hub');
                          if (hubEl) hubEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-teal hover:bg-brand-tealHover text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>Preview Skill Radar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToAccessHub('STUDENT')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-surfaceElevated hover:bg-brand-surfaceLight border border-brand-border text-xs font-semibold text-brand-lightText transition-colors cursor-pointer"
                      >
                        <span>Open Student Portal</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'learn' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-violet/15 border border-brand-violet/35 text-purple-300 text-[11px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Stage 03 • Learn — AI Roadmap &amp; Career Assistant
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  Personalized 3-Stage Learning Paths &amp; 24x7 AI Mentor
                </h3>
                <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed">
                  Turn weak diagnostic skills into structured weekly study milestones grounded in campus courseware, plus get instant bilingual (English/Hinglish/Hindi) career &amp; debugging help.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">AI Roadmap:</strong> Foundation → Hands-on → Deployment</span>
                  </div>
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">Multimodal Chat:</strong> Upload code screenshots &amp; diagrams</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 bg-brand-navy border border-brand-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-brand-border pb-2.5">
                  <span className="font-semibold text-white">Guided Remediation</span>
                  <span className="text-[11px] font-mono text-purple-300">Gemini Powered</span>
                </div>
                <ul className="space-y-2 text-xs text-brand-slateText">
                  <li>• Catalogue modules mapped directly to active skill deficits</li>
                  <li>• Track module status (`Not Started`, `In Progress`, `Completed`)</li>
                  <li>• AI Career Assistant grounded in your real DB profile &amp; scores</li>
                </ul>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  {isAuthenticated && user?.role === 'STUDENT' ? (
                    <>
                      <Link
                        to="/student/roadmap"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white text-xs font-bold transition-colors"
                      >
                        <span>Open Learning Roadmap</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/student/career-assistant"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-surfaceElevated hover:bg-brand-surfaceLight border border-brand-border text-xs font-semibold text-[#4fdbc8] transition-colors"
                      >
                        <span>Launch AI Assistant</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => jumpToAccessHub('STUDENT')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>Try AI Assistant &amp; Roadmap</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        to="/register/student"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-surfaceElevated hover:bg-brand-surfaceLight border border-brand-border text-xs font-semibold text-brand-lightText transition-colors"
                      >
                        <span>Register Student</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'match' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Stage 04 • Match — Explainable Recruitment &amp; Consent
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  Skill-Verified Campus Opportunities &amp; Talent Discovery
                </h3>
                <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed">
                  Instead of black-box keyword filters, SkillBridge matches assessed competencies and verified faculty-endorsed portfolios to approved company openings with explicit student document consent.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">Students:</strong> Apply with granular consent control</span>
                  </div>
                  <div className="p-3 rounded-xl bg-brand-navy border border-brand-border flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span><strong className="text-white">Companies:</strong> Screen dossiers &amp; schedule interviews</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 bg-brand-navy border border-brand-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-brand-border pb-2.5">
                  <span className="font-semibold text-white">Governance &amp; Privacy</span>
                  <span className="text-[11px] font-mono text-sky-300">TPO Approved</span>
                </div>
                <ul className="space-y-2 text-xs text-brand-slateText">
                  <li>• Every company &amp; job posting is verified by College Admin</li>
                  <li>• Short-lived signed URLs for consented student documents</li>
                  <li>• End-to-end interview &amp; pipeline status tracking</li>
                </ul>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  {isAuthenticated && user?.role === 'STUDENT' ? (
                    <Link
                      to="/student/opportunities"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cobalt hover:bg-brand-cobaltHover text-white text-xs font-bold transition-colors"
                    >
                      <span>Browse Campus Jobs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : isAuthenticated && user?.role === 'COMPANY' ? (
                    <Link
                      to="/company/opportunities"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-teal hover:bg-brand-tealHover text-slate-950 text-xs font-bold transition-colors"
                    >
                      <span>Manage Job Postings</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => jumpToAccessHub('COMPANY')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-teal hover:bg-brand-tealHover text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>Enter Recruiter Hub</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        to="/register/company"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-surfaceElevated hover:bg-brand-surfaceLight border border-brand-border text-xs font-semibold text-brand-lightText transition-colors"
                      >
                        <span>Register Company</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. DESIGNED FOR EVERY CAMPUS STAKEHOLDER (2X2 DETAILED GRID) */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-cobalt mb-3 uppercase tracking-wider font-mono">
              Ecosystem Impact
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Designed for Every Campus Stakeholder
            </h2>
            <p className="mt-2 text-sm text-brand-slateText">
              A single multi-tenant data architecture serving learners, recruiters, academic faculty, and college administrators concurrently.
            </p>
          </div>

          <Link
            to="/register"
            className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-cobalt hover:text-brand-cobaltHover transition-colors"
          >
            <span>Explore Departmental Portals</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2x2 Detailed Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Stakeholder 1: For Students */}
          <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl p-7 shadow-card-3d flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand-cobalt/10 border border-brand-cobalt/20 text-brand-cobalt flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-brand-cobalt/20 text-brand-cobalt font-semibold border border-brand-cobalt/30">
                  Student Portal
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-white mb-2">For Students</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-5">
                Assess core-competencies, identify personal skill gaps, explore curated learning links, and transparently track internship applications.
              </p>

              {/* Checklist */}
              <div className="space-y-3.5 mb-6 text-xs text-brand-lightText">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Competency Diagnostics:</strong>{' '}
                    Benchmark assessed & student-reported skills through structured coursework evaluations.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Curated Learning Paths:</strong>{' '}
                    Access faculty-recommended modules and coursework materials targeted to close specific skill gaps.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Application Tracking:</strong>{' '}
                    Discover relevant campus opportunities and track application stages with student-controlled sharing.
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Row */}
            <div className="pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-brand-slateText">
                ASSESSMENTS: <strong className="text-brand-teal">{platformStats.assessmentsCount} PUBLISHED TRACKS</strong>
              </span>
              <Link
                to="/register/student"
                className="font-semibold text-brand-cobalt hover:text-brand-cobaltHover inline-flex items-center gap-1"
              >
                <span>Take Skill Benchmark</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Stakeholder 2: For Companies */}
          <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl p-7 shadow-card-3d flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-brand-teal/20 text-brand-teal font-semibold border border-brand-teal/30">
                  Enterprise Hub
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-white mb-2">For Companies</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-5">
                Discover candidate profiles by assessed skill proficiencies and project portfolios; post opportunities and track applicant stages.
              </p>

              {/* Checklist */}
              <div className="space-y-3.5 mb-6 text-xs text-brand-lightText">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Assessed Skill Profiles:</strong>{' '}
                    Review candidates based on evaluated lab coursework, faculty assessments, and student projects.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Explainable Match Metrics:</strong>{' '}
                    Filter candidate cohorts with clear skill-match indicators rather than keyword resume screens.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Opportunity Pipeline:</strong>{' '}
                    Post internships and campus job openings while tracking applicants through interview stages.
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Row */}
            <div className="pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-brand-slateText">
                <strong className="text-brand-teal">{platformStats.approvedCompaniesCount} VERIFIED PARTNERS</strong> • {platformStats.opportunitiesCount} OPEN ROLES
              </span>
              <Link
                to="/register/company"
                className="font-semibold text-brand-teal hover:text-brand-tealHover inline-flex items-center gap-1"
              >
                <span>Access Talent Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Stakeholder 3: For Academicians */}
          <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl p-7 shadow-card-3d flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand-violet/10 border border-brand-violet/20 text-brand-violet flex items-center justify-center">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-brand-violet/20 text-brand-violet font-semibold border border-brand-violet/30">
                  Faculty Governance
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-white mb-2">For Academicians</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-5">
                Review aggregated skill gap signals between college syllabus topics and market postings to inform elective guidance and coursework emphasis.
              </p>

              {/* Checklist */}
              <div className="space-y-3.5 mb-6 text-xs text-brand-lightText">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Curriculum-Skill Gap Insights:</strong>{' '}
                    Review aggregated industry skill demand from campus postings alongside student diagnostic assessment gaps.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Elective Topic Guidance:</strong>{' '}
                    Identify high-demand industry areas like Cloud Architecture or Applied ML to advise curriculum updates.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Coursework Mapping:</strong>{' '}
                    Align syllabus competencies with practical diagnostic benchmarks co-developed with departmental peers.
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Row */}
            <div className="pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-brand-slateText">
                <strong className="text-brand-violet">{platformStats.departmentsCount} DEPTS MAPPED</strong> • {platformStats.skillsCount} SKILLS
              </span>
              <Link
                to="/register/academician"
                className="font-semibold text-brand-violet hover:text-purple-300 inline-flex items-center gap-1"
              >
                <span>Curriculum Committee Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Stakeholder 4: For College Admin */}
          <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl p-7 shadow-card-3d flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-400 font-semibold border border-amber-500/30">
                  Institutional Executive
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-white mb-2">For the College Admin</h3>
              <p className="text-xs text-brand-slateText leading-relaxed mb-5">
                Practical oversight of skill gap trends, student assessment completion rates, and departmental placement readiness.
              </p>

              {/* Checklist */}
              <div className="space-y-3.5 mb-6 text-xs text-brand-lightText">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Student Skill-Gap Summaries:</strong>{' '}
                    Departmental summaries highlighting emerging skill gaps across undergraduate cohorts.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Assessment Participation:</strong>{' '}
                    Track student engagement with diagnostic assessments and skill evaluations across faculties.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Internship & Placement Progress:</strong>{' '}
                    Monitor active student applications, interview milestones, and cohort placement status.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Placement-Readiness Analytics:</strong>{' '}
                    Cohort-level readiness scores based on assessed skills to guide career cell advising.
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Row */}
            <div className="pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-brand-slateText">
                QUESTION BANK: <strong className="text-amber-400">{platformStats.approvedQuestionsCount} APPROVED MCQs</strong>
              </span>
              <Link
                to="/login"
                className="font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
              >
                <span>College Admin Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. LIVE PLATFORM SNAPSHOT & 4 REAL METRICS CARDS */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 max-w-7xl mx-auto w-full">
        {/* Subhead Banner */}
        <div className="p-3.5 rounded-xl bg-brand-surfaceElevated border border-brand-border mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-brand-teal animate-pulse" />
            <span className="text-brand-slateText">
              <strong className="text-white">Live Campus Metrics:</strong> Real-time database counts across{' '}
              {platformStats.collegeName} ({platformStats.collegeCode}) student, recruiter, faculty, and admin portals.
            </span>
          </div>
          <span className="text-[11px] font-mono text-brand-teal shrink-0 px-2 py-0.5 bg-brand-navy rounded border border-brand-border">
            Campus Node: {platformStats.collegeCode}-Main
          </span>
        </div>

        {/* 4 Live Project Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-6 rounded-2xl bg-brand-surfaceElevated border border-brand-border">
            <div className="flex items-center justify-between text-xs text-brand-slateText mb-2">
              <span className="font-mono uppercase font-semibold text-[10px]">Campus Scope</span>
              <Building2 className="w-4 h-4 text-brand-cobalt" />
            </div>
            <div className="text-3xl font-display font-extrabold text-white">
              {platformStats.departmentsCount}{' '}
              <span className="text-xs text-brand-teal font-mono font-normal">Live DB</span>
            </div>
            <div className="text-xs font-semibold text-brand-lightText mt-1">Academic Departments</div>
            <p className="text-[11px] text-brand-slateText mt-2 leading-relaxed">
              CSE, IT, AI &amp; DS, ECE, and Mechanical Engineering synced across all 4 role portals.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-brand-surfaceElevated border border-brand-border">
            <div className="flex items-center justify-between text-xs text-brand-slateText mb-2">
              <span className="font-mono uppercase font-semibold text-[10px]">Diagnostic Engine</span>
              <Cpu className="w-4 h-4 text-brand-teal" />
            </div>
            <div className="text-3xl font-display font-extrabold text-white">
              {platformStats.approvedQuestionsCount}{' '}
              <span className="text-xs text-brand-teal font-mono font-normal">Approved MCQs</span>
            </div>
            <div className="text-xs font-semibold text-brand-lightText mt-1">
              {platformStats.assessmentsCount} Published Assessments
            </div>
            <p className="text-[11px] text-brand-slateText mt-2 leading-relaxed">
              Evaluating {platformStats.skillsCount} technical skills with instant scoring &amp; readiness updates.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-brand-surfaceElevated border border-brand-border">
            <div className="flex items-center justify-between text-xs text-brand-slateText mb-2">
              <span className="font-mono uppercase font-semibold text-[10px]">Industry Network</span>
              <Briefcase className="w-4 h-4 text-brand-violet" />
            </div>
            <div className="text-3xl font-display font-extrabold text-white">
              {platformStats.approvedCompaniesCount}{' '}
              <span className="text-xs text-brand-teal font-mono font-normal">Verified Partners</span>
            </div>
            <div className="text-xs font-semibold text-brand-lightText mt-1">
              {platformStats.opportunitiesCount} Active Campus Roles
            </div>
            <p className="text-[11px] text-brand-slateText mt-2 leading-relaxed">
              Admin-approved recruiters hiring across {platformStats.careerRolesCount} career roles with consent tracking.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-brand-surfaceElevated border border-brand-border">
            <div className="flex items-center justify-between text-xs text-brand-slateText mb-2">
              <span className="font-mono uppercase font-semibold text-[10px]">AI &amp; Learning</span>
              <Sparkles className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-3xl font-display font-extrabold text-white">
              {platformStats.learningResourcesCount}{' '}
              <span className="text-xs text-sky-400 font-mono font-normal">Modules + AI</span>
            </div>
            <div className="text-xs font-semibold text-brand-lightText mt-1">Roadmap &amp; Career Assistant</div>
            <p className="text-[11px] text-brand-slateText mt-2 leading-relaxed">
              Curated learning modules, 3-stage AI roadmaps, skill-gap explanations, and 24x7 chat support.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. SECURITY & ARCHITECTURAL PILLARS (3 CARDS) */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-brand-surfaceElevated border border-brand-border flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-brand-cobalt/10 border border-brand-cobalt/20 text-brand-cobalt flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1">Role-Based Portal Access</h4>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Distinct, secure portal workspaces for students, recruiting partners, faculty, and college administrators.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-brand-surfaceElevated border border-brand-border flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1">Private Document Handling</h4>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Student-managed resume portfolios, project dossiers, and diagnostic reports shared with institutional privacy.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-brand-surfaceElevated border border-brand-border flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1">Explainable Skill Matching</h4>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Transparent algorithmic fit indicators correlating coursework proficiencies with active partner job requirements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. PRE-FOOTER CALL TO ACTION BANNER */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 max-w-7xl mx-auto w-full">
        <div className="relative rounded-3xl bg-gradient-to-r from-brand-surfaceElevated via-brand-surfaceCard to-brand-surfaceElevated border border-brand-border p-8 sm:p-12 shadow-card-3d overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-brand-cobalt/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-navy border border-brand-border text-xs font-semibold text-brand-teal font-mono">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Single-Campus Institutional Deployment</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Ready to explore the Sagar Institute Of Science & Technology SkillBridge environment?
              </h2>
              <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed">
                Access authenticated student pathways, review departmental curriculum metrics, or register your organization for upcoming campus recruitment drives.
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-brand-slateText pt-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal" />
                  Institutional Data Controls
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal" />
                  Role-Based Institutional Access
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto shrink-0">
              <Link
                to="/register/student"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white shadow-lg shadow-brand-cobalt/30 transition-all hover:scale-[1.02]"
              >
                <span>Student Campus Registration</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register/company"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-brand-navy hover:bg-brand-surfaceLight text-brand-lightText border border-brand-border transition-all"
              >
                <Building2 className="w-4 h-4 text-brand-teal" />
                <span>Corporate Partner Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. DETAILED INSTITUTIONAL FOOTER */}
      {/* ========================================================================= */}
      <footer className="w-full border-t border-brand-border/60 bg-brand-surface pt-14 pb-8 text-xs text-brand-slateText">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
            {/* Col 1 & 2: Brand Identity */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-brand-cobalt to-brand-teal flex items-center justify-center p-0.5 shadow-md shadow-brand-cobalt/25">
                  <div className="w-full h-full bg-brand-navy rounded-[6px] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-brand-cobalt" />
                  </div>
                </div>
                <div>
                  <span className="font-display font-bold text-base tracking-tight text-white block">
                    SkillBridge
                  </span>
                  <span className="text-[10px] tracking-wider uppercase font-semibold text-brand-slateText">
                    Campus Portal
                  </span>
                </div>
              </div>

              <p className="text-xs text-brand-slateText leading-relaxed max-w-sm">
                Official Campus Career & Curriculum Alignment Portal for Sagar Institute Of Science & Technology. Bridging academic excellence with assessed industry readiness.
              </p>

              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-brand-surfaceElevated border border-brand-border text-[11px] font-mono text-brand-slateText">
                <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                <span>Campus Node: {platformStats.collegeCode}-Main</span>
              </div>
            </div>

            {/* Col 3: For Students */}
            <div className="space-y-3">
              <h5 className="font-display font-semibold text-white uppercase tracking-wider text-xs">For Students</h5>
              <ul className="space-y-2 text-xs">
                <li><Link to="/register/student" className="hover:text-white transition-colors">Diagnostic Assessments</Link></li>
                <li><Link to="/register/student" className="hover:text-white transition-colors">Skill Gap Reports</Link></li>
                <li><Link to="/register/student" className="hover:text-white transition-colors">Curated Learning Modules</Link></li>
                <li><Link to="/register/student" className="hover:text-white transition-colors">Application Tracking</Link></li>
              </ul>
            </div>

            {/* Col 4: For Recruiters */}
            <div className="space-y-3">
              <h5 className="font-display font-semibold text-white uppercase tracking-wider text-xs">For Recruiters</h5>
              <ul className="space-y-2 text-xs">
                <li><Link to="/register/company" className="hover:text-white transition-colors">Talent Directory</Link></li>
                <li><Link to="/register/company" className="hover:text-white transition-colors">Assessed Candidate Profiles</Link></li>
                <li><Link to="/register/company" className="hover:text-white transition-colors">Post Internships & Roles</Link></li>
                <li><Link to="/register/company" className="hover:text-white transition-colors">Explainable Matching</Link></li>
              </ul>
            </div>

            {/* Col 5: Governance */}
            <div className="space-y-3">
              <h5 className="font-display font-semibold text-white uppercase tracking-wider text-xs">Governance</h5>
              <ul className="space-y-2 text-xs">
                <li><Link to="/login" className="hover:text-white transition-colors">Curriculum Gap Analysis</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Departmental Participation</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Role-Based Campus Privacy</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Placement-Readiness Data</Link></li>
              </ul>
            </div>
          </div>

          {/* Sub-footer Bar */}
          <div className="pt-8 border-t border-brand-border/60 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-brand-slateText">
            <div>
              © {new Date().getFullYear()} Sagar Institute Of Science & Technology & SkillBridge Ecosystem. All rights reserved.
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
              <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
              <span className="hover:text-white transition-colors cursor-pointer">Institutional Demo Notice</span>
              <span className="hover:text-white transition-colors cursor-pointer">Institutional Data & Privacy Notice</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
