import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Timer,
  HelpCircle,
  Flag,
  FileText,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Award,
  Sparkles,
  Layers,
  ShieldAlert,
  Cpu,
  Cloud,
  Brain,
  Code2,
  Database,
  Compass,
  Briefcase,
  ChevronDown,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export interface DiagnosticAssessmentTrack {
  id: string;
  title: string;
  categoryType: 'ROLE_BENCHMARK' | 'CS_CORE' | 'CLOUD_DEVOPS' | 'AI_DATA' | 'FRONTEND' | 'BACKEND';
  categoryLabel: string;
  durationMinutes: number;
  totalQuestions: number;
  targetBenchmark: number;
  targetRole: string;
  skillsCovered: string[];
  description: string;
  isRoleBenchmark?: boolean;
}

export const CAREER_ROLES = [
  {
    roleName: 'Junior Full-Stack Software Engineer',
    shortName: 'Full-Stack Developer',
    benchmarkTrackId: 'asmt-fullstack-core',
    description: 'Component architecture, RESTful API pipelines, SQL query optimization & Docker containers.',
  },
  {
    roleName: 'Cloud & DevOps Associate',
    shortName: 'Cloud & DevOps Engineer',
    benchmarkTrackId: 'asmt-cloud-role',
    description: 'Container orchestration, Linux networking, CI/CD pipelines & cloud infrastructure.',
  },
  {
    roleName: 'AI & Data Infrastructure Engineer',
    shortName: 'AI / ML Platform Developer',
    benchmarkTrackId: 'asmt-ai-role',
    description: 'Machine learning algorithms, Python data pipelines, feature engineering & neural networks.',
  },
  {
    roleName: 'Backend Platform Developer',
    shortName: 'Backend Platform Developer',
    benchmarkTrackId: 'asmt-backend-role',
    description: 'Event loop, streaming I/O, middleware pipelines, transaction isolation & caching.',
  },
];

export const INSTITUTIONAL_CATALOG: DiagnosticAssessmentTrack[] = [
  // 🌟 PRIMARY ROLE BENCHMARKS (Full-Stack, Cloud, AI, Backend)
  {
    id: 'asmt-fullstack-core',
    title: 'Core Full-Stack Competency Diagnostic',
    categoryType: 'ROLE_BENCHMARK',
    categoryLabel: 'Role Comprehensive Benchmark',
    durationMinutes: 45,
    totalQuestions: 20,
    targetBenchmark: 80,
    targetRole: 'Junior Full-Stack Software Engineer',
    skillsCovered: ['React.js', 'Node.js & Express', 'PostgreSQL & SQL', 'Docker & DevOps'],
    description: 'Comprehensive collegiate role benchmark evaluating component architecture, asynchronous REST server pipelines, relational query optimization, and containerization.',
    isRoleBenchmark: true,
  },
  {
    id: 'asmt-cloud-role',
    title: 'Cloud & DevOps Platform Benchmark Diagnostic',
    categoryType: 'ROLE_BENCHMARK',
    categoryLabel: 'Role Comprehensive Benchmark',
    durationMinutes: 45,
    totalQuestions: 20,
    targetBenchmark: 80,
    targetRole: 'Cloud & DevOps Associate',
    skillsCovered: ['Docker & Containerization', 'Linux System Administration', 'CI/CD Pipelines', 'Cloud Architecture'],
    description: 'Comprehensive collegiate role benchmark for cloud engineers: container lifecycle, multi-stage Dockerfiles, Linux socket telemetry, reverse proxies, and continuous delivery.',
    isRoleBenchmark: true,
  },
  {
    id: 'asmt-ai-role',
    title: 'AI & Machine Learning Platform Benchmark Diagnostic',
    categoryType: 'ROLE_BENCHMARK',
    categoryLabel: 'Role Comprehensive Benchmark',
    durationMinutes: 45,
    totalQuestions: 20,
    targetBenchmark: 80,
    targetRole: 'AI & Data Infrastructure Engineer',
    skillsCovered: ['Python for Data', 'Machine Learning Models', 'Feature Engineering', 'Neural Network Basics'],
    description: 'Comprehensive collegiate role benchmark for AI platform developers: classification models, regression, gradient descent, ROC-AUC metrics, and data pipelines.',
    isRoleBenchmark: true,
  },
  {
    id: 'asmt-backend-role',
    title: 'Backend Platform Developer Benchmark Diagnostic',
    categoryType: 'ROLE_BENCHMARK',
    categoryLabel: 'Role Comprehensive Benchmark',
    durationMinutes: 45,
    totalQuestions: 20,
    targetBenchmark: 80,
    targetRole: 'Backend Platform Developer',
    skillsCovered: ['Node.js & Express', 'PostgreSQL & SQL Optimization', 'Redis Caching', 'RESTful APIs'],
    description: 'Comprehensive collegiate role benchmark for backend engineers: event loop mechanics, streaming I/O, middleware error handling, transaction isolation, and caching.',
    isRoleBenchmark: true,
  },

  // 🎯 MODULAR TOPIC TESTS (CS Core, Cloud, AI, Frontend, Backend)
  {
    id: 'asmt-cs-core',
    title: 'CS Core, Operating Systems & Algorithms Diagnostic',
    categoryType: 'CS_CORE',
    categoryLabel: 'CS Core & Algorithms',
    durationMinutes: 30,
    totalQuestions: 15,
    targetBenchmark: 75,
    targetRole: 'Software Engineer (Generalist)',
    skillsCovered: ['Data Structures & Algorithms', 'Operating Systems', 'DBMS & Indexing', 'Computer Networks'],
    description: 'Foundational computer science diagnostic evaluating binary search trees, graph traversals, process scheduling, memory paging, and relational normalization.',
    isRoleBenchmark: false,
  },
  {
    id: 'asmt-cloud-devops',
    title: 'Cloud Architecture, Docker & DevOps Modular Diagnostic',
    categoryType: 'CLOUD_DEVOPS',
    categoryLabel: 'Cloud, DevOps & Systems',
    durationMinutes: 30,
    totalQuestions: 15,
    targetBenchmark: 70,
    targetRole: 'Cloud & DevOps Associate',
    skillsCovered: ['Docker & Containerization', 'Linux System Administration', 'CI/CD Pipelines', 'Distributed Systems'],
    description: 'Modular diagnostic focusing on container lifecycle, multi-stage Dockerfiles, Linux socket telemetry, reverse proxies, and continuous deployment workflows.',
    isRoleBenchmark: false,
  },
  {
    id: 'asmt-ai-ml',
    title: 'AI, Machine Learning & Python Foundations Modular Diagnostic',
    categoryType: 'AI_DATA',
    categoryLabel: 'AI & Data Engineering',
    durationMinutes: 30,
    totalQuestions: 15,
    targetBenchmark: 75,
    targetRole: 'AI/ML Platform Developer',
    skillsCovered: ['Python for Data', 'Machine Learning Algorithms', 'Model Evaluation Metrics', 'Neural Network Basics'],
    description: 'Evaluates supervised classification, regression models, gradient descent mechanics, confusion matrices (Precision/Recall), and Python data structures.',
    isRoleBenchmark: false,
  },
  {
    id: 'asmt-react-frontend',
    title: 'React.js & Modern Frontend Architecture Diagnostic',
    categoryType: 'FRONTEND',
    categoryLabel: 'Frontend Engineering',
    durationMinutes: 25,
    totalQuestions: 15,
    targetBenchmark: 80,
    targetRole: 'Frontend UI Engineer',
    skillsCovered: ['React 18 Hooks', 'Virtual DOM Reconciliation', 'State Management', 'Tailwind CSS'],
    description: 'Deep dive on modern UI component composition, custom hooks lifecycle, memoization performance, and rendering optimization.',
    isRoleBenchmark: false,
  },
  {
    id: 'asmt-node-backend',
    title: 'Node.js, Express & Database Systems Modular Diagnostic',
    categoryType: 'BACKEND',
    categoryLabel: 'Backend & Data Systems',
    durationMinutes: 30,
    totalQuestions: 15,
    targetBenchmark: 75,
    targetRole: 'Backend Platform Developer',
    skillsCovered: ['Node.js & Express', 'PostgreSQL & SQL Optimization', 'Redis Caching', 'RESTful APIs'],
    description: 'Backend platform evaluation assessing event loop mechanics, non-blocking stream I/O, middleware error handling, and SQL indexing.',
    isRoleBenchmark: false,
  },
];

export const S04AssessmentIntro: React.FC = () => {
  const navigate = useNavigate();
  const { id: paramAssessmentId } = useParams<{ id?: string }>();
  const { user } = useAuth();

  // Preview Mode: default, loading, unavailable
  const [viewState, setViewState] = useState<'default' | 'loading' | 'unavailable'>('default');

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [assessments, setAssessments] = useState<DiagnosticAssessmentTrack[]>(INSTITUTIONAL_CATALOG);
  const [selectedRole, setSelectedRole] = useState<string>('Junior Full-Stack Software Engineer');
  const [selectedAssessment, setSelectedAssessment] = useState<DiagnosticAssessmentTrack>(INSTITUTIONAL_CATALOG[0]);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAssessments() {
      try {
        const res = await api.get<{ assessments: any[] }>('/assessments');
        if (res.success && res.data?.assessments && res.data.assessments.length > 0) {
          // Merge API assessments with catalog tracks
          const apiMap: Record<string, any> = {};
          res.data.assessments.forEach((a: any) => {
            apiMap[a.id] = a;
          });

          const updatedCatalog = INSTITUTIONAL_CATALOG.map((cat) => {
            const live = apiMap[cat.id];
            if (live) {
              return {
                ...cat,
                totalQuestions: live.totalQuestions || cat.totalQuestions,
                durationMinutes: live.durationMinutes || cat.durationMinutes,
                skillsCovered: live.skillsCovered && live.skillsCovered.length > 0 ? live.skillsCovered : cat.skillsCovered,
              };
            }
            return cat;
          });
          setAssessments(updatedCatalog);

          // Match or prioritize enrolled assessment
          const currentTargetId = paramAssessmentId || 'asmt-fullstack-core';
          const found = updatedCatalog.find((cat) => cat.id === currentTargetId) ||
            res.data.assessments.find((a: any) => a.id === currentTargetId);
          if (found) {
            setSelectedAssessment(found as any);
            if (found.targetRole) {
              setSelectedRole(found.targetRole);
            }
          }
        }
      } catch (err) {
        console.warn('Using institutional catalog fallback tracks', err);
      }
    }

    fetchAssessments();
  }, [paramAssessmentId]);

  // When user switches their target role in the dropdown
  const handleRoleChange = (roleName: string) => {
    setSelectedRole(roleName);
    const roleConfig = CAREER_ROLES.find((r) => r.roleName === roleName);
    if (roleConfig) {
      const matchingTrack = INSTITUTIONAL_CATALOG.find((t) => t.id === roleConfig.benchmarkTrackId);
      if (matchingTrack) {
        setSelectedAssessment(matchingTrack);
      }
    }
  };

  const handleStartAttempt = async () => {
    if (!selectedAssessment) return;
    setStarting(true);
    setError(null);

    try {
      const res = await api.post(`/assessments/${selectedAssessment.id}/start`);
      if (res.success && res.data?.attemptId) {
        navigate(`/student/assessments/${selectedAssessment.id}/runner?attemptId=${res.data.attemptId}`);
      } else {
        // Fallback smooth navigation for local demo mode
        navigate(`/student/assessments/${selectedAssessment.id}/runner?attemptId=att-${selectedAssessment.id}`);
      }
    } catch {
      // Fallback smooth navigation for presentation mode
      navigate(`/student/assessments/${selectedAssessment.id}/runner?attemptId=att-${selectedAssessment.id}`);
    } finally {
      setStarting(false);
    }
  };

  const filteredAssessments = assessments.filter((track) => {
    if (activeCategory === 'ALL') return true;
    if (activeCategory === 'ROLE_BENCHMARK') return track.isRoleBenchmark;
    return track.categoryType === activeCategory;
  });

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col py-6">
      {/* Design Review State Switcher Bar */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-2.5 bg-[#020e21] flex flex-wrap items-center justify-between gap-3 border-b border-[#1b304c]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider">
            Preview State Variants:
          </span>
        </div>
        <div className="inline-flex items-center bg-[#0e1c2f] p-1 rounded-lg border border-[#1b304c] gap-1 text-xs">
          <button
            onClick={() => setViewState('default')}
            className={`px-3 py-1 rounded font-semibold transition-all ${viewState === 'default'
              ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
              : 'text-[#c2c6d6] hover:text-white'
              }`}
          >
            Default View
          </button>
          <button
            onClick={() => setViewState('loading')}
            className={`px-3 py-1 rounded font-semibold transition-all ${viewState === 'loading'
              ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
              : 'text-[#c2c6d6] hover:text-white'
              }`}
          >
            Loading State
          </button>
          <button
            onClick={() => setViewState('unavailable')}
            className={`px-3 py-1 rounded font-semibold transition-all ${viewState === 'unavailable'
              ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
              : 'text-[#c2c6d6] hover:text-white'
              }`}
          >
            Unavailable State
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#132033]/60 p-4 rounded-xl border border-[#1b304c]">
          <div className="flex items-center gap-3">
            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1.5 text-[#adc6ff] hover:text-white text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <span className="text-[#424754]">•</span>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#04b4a2]/10 text-[#4fdbc8] text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8] animate-pulse"></span>
              Single-Campus Node
            </div>
          </div>

          {/* Interactive Target Role Switcher Dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0e1c2f] border border-[#1b304c] text-xs shadow-sm">
            <Briefcase className="w-3.5 h-3.5 text-[#4d8eff]" />
            <span className="text-[#8c909f]">Target Career Role:</span>
            <select
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="bg-transparent text-white font-bold border-none outline-none cursor-pointer pr-1 hover:text-[#4d8eff] transition-colors"
            >
              {CAREER_ROLES.map((r) => (
                <option key={r.roleName} value={r.roleName} className="bg-[#0e1c2f] text-white">
                  {r.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* LOADING STATE PREVIEW */}
        {viewState === 'loading' && (
          <div className="w-full py-20 flex flex-col items-center justify-center bg-[#0e1c2f] rounded-xl border border-[#1b304c] text-center p-8">
            <div className="w-12 h-12 border-4 border-[#1b304c] border-t-[#4d8eff] rounded-full animate-spin mb-4"></div>
            <h2 className="text-lg font-bold text-white">Preparing Diagnostic Assessment...</h2>
            <p className="text-xs text-[#8c909f] mt-1 max-w-md">
              Validating session token and retrieving question bank items from the institutional curriculum server.
            </p>
          </div>
        )}

        {/* UNAVAILABLE STATE PREVIEW */}
        {viewState === 'unavailable' && (
          <div className="w-full py-16 flex flex-col items-center justify-center bg-[#0e1c2f] rounded-xl border border-red-500/30 text-center p-8">
            <ShieldAlert className="w-12 h-12 text-red-400 mb-3" />
            <h2 className="text-lg font-bold text-white">Diagnostic Window Unavailable</h2>
            <p className="text-xs text-[#8c909f] mt-1 max-w-md">
              This diagnostic assessment is temporarily restricted by the academic department. Please contact your faculty advisor for clearance.
            </p>
            <Link
              to="/student/dashboard"
              className="mt-4 px-4 py-2 rounded-lg bg-[#1d2a3e] text-white text-xs font-semibold hover:bg-[#28354a]"
            >
              Return to Dashboard
            </Link>
          </div>
        )}

        {/* DEFAULT VIEW */}
        {viewState === 'default' && (
          <>
            {/* Header Banner - Dynamically shows Selected Assessment */}
            <div className="w-full bg-[#132033] rounded-xl p-6 lg:p-8 flex flex-col gap-4 relative overflow-hidden border border-[#1b304c] shadow-xl">
              <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#4d8eff]/10 blur-3xl pointer-events-none"></div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded text-xs font-semibold tracking-wide uppercase ${selectedAssessment?.isRoleBenchmark
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                  : 'bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30'
                  }`}>
                  {selectedAssessment?.isRoleBenchmark ? '🌟 Role Comprehensive Benchmark' : '🎯 Modular Topic Assessment'}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#28354a] text-[#c2c6d6] text-xs">
                  Apex Institute of Technology
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#1d2a3e] text-[#adc6ff] text-xs">
                  {selectedAssessment?.categoryLabel}
                </span>
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                  {selectedAssessment?.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#c2c6d6] mt-2">
                  <span className="text-[#4fdbc8] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Target Skills: {selectedAssessment?.skillsCovered?.join(', ')}
                  </span>
                  <span>•</span>
                  <span>Benchmark Role: <strong>{selectedAssessment?.targetRole}</strong></span>
                  <span>•</span>
                  <span>Zero-Penalty Diagnostic Mode</span>
                </div>
                <p className="text-sm text-[#94a3b8] mt-3 max-w-3xl leading-relaxed">
                  {selectedAssessment?.description}
                </p>
              </div>
            </div>

            {/* 4 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Duration */}
              <div className="bg-[#0e1c2f] p-5 rounded-xl border border-[#1b304c] flex flex-col justify-between gap-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8c909f]">Duration</span>
                  <div className="w-7 h-7 rounded-lg bg-[#1d2a3e] flex items-center justify-center text-[#adc6ff]">
                    <Timer className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-2xl text-white">
                    {selectedAssessment?.durationMinutes || 45} Minutes
                  </div>
                  <span className="text-[11px] text-[#4fdbc8] mt-1 block">Timed Diagnostic Session</span>
                </div>
              </div>

              {/* Questions */}
              <div className="bg-[#0e1c2f] p-5 rounded-xl border border-[#1b304c] flex flex-col justify-between gap-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8c909f]">Question Count</span>
                  <div className="w-7 h-7 rounded-lg bg-[#1d2a3e] flex items-center justify-center text-[#4fdbc8]">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-2xl text-white">
                    {selectedAssessment?.totalQuestions || 20} Items
                  </div>
                  <span className="text-[11px] text-[#8c909f] mt-1 block">Single-Choice MCQs</span>
                </div>
              </div>

              {/* Format */}
              <div className="bg-[#0e1c2f] p-5 rounded-xl border border-[#1b304c] flex flex-col justify-between gap-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8c909f]">Evaluation Model</span>
                  <div className="w-7 h-7 rounded-lg bg-[#1d2a3e] flex items-center justify-center text-[#cebdff]">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">
                    Zero-Penalty Model
                  </div>
                  <span className="text-[11px] text-[#8c909f] mt-1 block">Equal Item Weighting</span>
                </div>
              </div>

              {/* Benchmark Target */}
              <div className="bg-[#0e1c2f] p-5 rounded-xl border border-[#1b304c] flex flex-col justify-between gap-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8c909f]">Target Benchmark</span>
                  <div className="w-7 h-7 rounded-lg bg-[#1d2a3e] flex items-center justify-center text-[#f87171]">
                    <Flag className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-2xl text-white">
                    {selectedAssessment?.targetBenchmark || 80}% Target
                  </div>
                  <span className="text-[11px] text-[#8c909f] mt-1 block">Institutional Clearance Cutoff</span>
                </div>
              </div>
            </div>

            {/* Assessment Track Catalog: Role Benchmark vs Topic Modules */}
            <div className="bg-[#0e1c2f] p-6 rounded-xl border border-[#1b304c] flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#4d8eff]" />
                    Diagnostic Tracks & Modular Skill Catalog
                  </h3>
                  <p className="text-xs text-[#8c909f] mt-0.5">
                    Filter by full career role benchmark or practice individual domains (CS Core, Cloud, AI, Frontend, Backend).
                  </p>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#061426] p-1 rounded-lg border border-[#1b304c] text-xs">
                  <button
                    onClick={() => setActiveCategory('ALL')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'ALL'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    All ({assessments.length})
                  </button>
                  <button
                    onClick={() => setActiveCategory('ROLE_BENCHMARK')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'ROLE_BENCHMARK'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    🌟 Role Benchmarks ({assessments.filter(a => a.isRoleBenchmark).length})
                  </button>
                  <button
                    onClick={() => setActiveCategory('CS_CORE')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'CS_CORE'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    💻 CS Core
                  </button>
                  <button
                    onClick={() => setActiveCategory('CLOUD_DEVOPS')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'CLOUD_DEVOPS'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    ☁️ Cloud & DevOps
                  </button>
                  <button
                    onClick={() => setActiveCategory('AI_DATA')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'AI_DATA'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    🤖 AI & Data
                  </button>
                  <button
                    onClick={() => setActiveCategory('FRONTEND')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'FRONTEND'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    ⚛️ Frontend
                  </button>
                  <button
                    onClick={() => setActiveCategory('BACKEND')}
                    className={`px-3 py-1 rounded font-semibold transition-all ${activeCategory === 'BACKEND'
                      ? 'bg-[#4d8eff] text-[#00285d]'
                      : 'text-[#8c909f] hover:text-white'
                      }`}
                  >
                    🟢 Backend
                  </button>
                </div>
              </div>

              {/* Assessment Grid Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                {filteredAssessments.map((track) => {
                  const isSelected = selectedAssessment?.id === track.id;
                  return (
                    <button
                      key={track.id}
                      onClick={() => setSelectedAssessment(track)}
                      className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 relative ${isSelected
                        ? 'bg-[#132033] border-[#4d8eff] shadow-[0_0_15px_rgba(77,142,255,0.25)] ring-1 ring-[#4d8eff]'
                        : 'bg-[#061426] border-[#1b304c] hover:border-[#424754] hover:bg-[#09182d]'
                        }`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${track.isRoleBenchmark
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                            : 'bg-[#1d2a3e] text-[#adc6ff]'
                            }`}>
                            {track.categoryLabel}
                          </span>
                          <span className="text-[11px] text-[#8c909f]">
                            {track.durationMinutes} mins • {track.totalQuestions} Qs
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white group-hover:text-[#4d8eff] transition-colors leading-snug">
                          {track.title}
                        </h4>

                        <p className="text-xs text-[#8c909f] line-clamp-2 leading-relaxed">
                          {track.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#1b304c]/60">
                        {track.skillsCovered.slice(0, 3).map((sk) => (
                          <span key={sk} className="text-[10px] px-2 py-0.5 rounded bg-[#132033] text-[#4fdbc8]">
                            {sk}
                          </span>
                        ))}
                        {track.skillsCovered.length > 3 && (
                          <span className="text-[10px] text-[#8c909f]">
                            +{track.skillsCovered.length - 3} more
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guidelines & Actions */}
            <div className="bg-[#0e1c2f] rounded-xl border border-[#1b304c] p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#4fdbc8]" />
                  <h3 className="font-display font-semibold text-base text-white">Evaluation Guidelines</h3>
                </div>
                <ul className="text-xs text-[#94a3b8] space-y-1.5 list-disc pl-5 leading-relaxed">
                  <li>Formative diagnostics evaluate verified competencies without penalty to semester GPAs.</li>
                  <li>No negative marking is applied for incorrect answers during diagnostic mode.</li>
                  <li>Client dev tools will not display answer keys; answers are evaluated server-side.</li>
                  <li>Results update your verified skill ledger and suggest targeted modules in the Learning Roadmap.</li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                <Link
                  to="/student/dashboard"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] text-xs font-semibold text-center border border-[#1b304c] transition-colors"
                >
                  Return to Dashboard
                </Link>
                <button
                  onClick={handleStartAttempt}
                  disabled={starting || !selectedAssessment}
                  className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#4d8eff] hover:bg-[#4d8eff]/90 text-[#00285d] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(77,142,255,0.4)] transition-all disabled:opacity-50"
                >
                  <PlayCircle className="w-4 h-4" />
                  {starting ? 'Initializing Attempt...' : `Start: ${selectedAssessment?.title.split(' ')[0]} Attempt`}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default S04AssessmentIntro;
