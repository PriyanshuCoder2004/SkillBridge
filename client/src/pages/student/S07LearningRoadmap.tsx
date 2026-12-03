import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  PlayCircle,
  ExternalLink,
  BookOpen,
  Route,
  Clock,
  Code2,
  Terminal,
  Database,
  Layers,
  X,
  Info,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  url: string;
  provider: string;
  type: string;
  difficulty: string;
  estimatedHours: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  mappedSkills: string[];
  targetSkillName: string;
  currentScore: number;
  benchmarkScore: number;
  gap: number;
}

export const S07LearningRoadmap: React.FC = () => {
  const { user } = useAuth();

  // Preview States: default, updated, empty
  const [viewState, setViewState] = useState<'default' | 'updated' | 'empty'>('default');

  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);
  const [overallReadiness, setOverallReadiness] = useState<number>(72);
  const [targetRoleTitle, setTargetRoleTitle] = useState('Full-Stack Developer');

  // Modal State
  const [activeModalItem, setActiveModalItem] = useState<{ title: string; explanation: string } | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Phase 6: AI Roadmap Guidance State
  const [aiGuidance, setAiGuidance] = useState<string | null>(null);
  const [aiGuidanceLoading, setAiGuidanceLoading] = useState(false);

  const fetchAiRoadmapGuidance = async () => {
    setAiGuidanceLoading(true);
    try {
      const res = await api.get('/ai/roadmap-guidance');
      const payload: any = (res.data as any)?.data || res.data;
      if (res.success && payload?.guidance) {
        setAiGuidance(payload.guidance);
      }
    } catch (err) {
      console.error('Failed to fetch AI roadmap guidance:', err);
    } finally {
      setAiGuidanceLoading(false);
    }
  };

  useEffect(() => {
    async function loadRoadmapData() {
      try {
        setLoading(true);
        const res = await api.get<{
          overallReadiness: number;
          milestoneBand: string;
          targetRole: any;
          skillGaps: any[];
          roadmap: RoadmapItem[];
        }>('/student/roadmap');

        if (res.success && res.data) {
          setRoadmap(res.data.roadmap || []);
          setSkillGaps(res.data.skillGaps || []);
          if (res.data.overallReadiness) setOverallReadiness(res.data.overallReadiness);
          if (res.data.targetRole?.title) setTargetRoleTitle(res.data.targetRole.title);
        }
      } catch (err) {
        console.error('Failed to load learning roadmap', err);
      } finally {
        setLoading(false);
      }
    }

    loadRoadmapData();
  }, []);

  const handleToggleProgress = async (resourceId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';

    try {
      const res = await api.post('/student/roadmap/progress', {
        resourceId,
        status: nextStatus,
      });

      if (res.success) {
        setRoadmap((prev) =>
          prev.map((item) => (item.id === resourceId ? { ...item, status: nextStatus } : item))
        );
        setToastMessage(`Milestone updated to ${nextStatus === 'COMPLETED' ? 'Completed' : 'In Progress'}!`);
        setTimeout(() => setToastMessage(null), 3500);
      }
    } catch {
      setToastMessage('Could not update learning progress.');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // Fallback items if backend returned empty array
  const displayedRoadmap: RoadmapItem[] =
    viewState === 'empty'
      ? []
      : roadmap.length > 0
      ? roadmap
      : [
          {
            id: 'mock-1',
            title: 'Advanced React Component Patterns & State Optimization',
            description:
              'In-depth laboratory covering concurrent rendering transitions, context performance boundaries, and custom memoized hooks.',
            url: 'https://react.dev/learn',
            provider: 'SISTec Computer Science Elective',
            type: 'DOCUMENTATION',
            difficulty: 'INTERMEDIATE',
            estimatedHours: 4,
            status: viewState === 'updated' ? 'COMPLETED' : 'IN_PROGRESS',
            mappedSkills: ['React.js'],
            targetSkillName: 'React.js and Modern State',
            currentScore: 73,
            benchmarkScore: 80,
            gap: 7,
          },
          {
            id: 'mock-2',
            title: 'Building Scalable REST & GraphQL Services with Node.js',
            description:
              'Architectural design patterns for Node.js runtime environments, middleware queuing, error handling boundaries, and streaming data pipes.',
            url: 'https://nodejs.org/docs',
            provider: 'SISTec Cloud Systems Library',
            type: 'COURSE',
            difficulty: 'ADVANCED',
            estimatedHours: 6,
            status: viewState === 'updated' ? 'IN_PROGRESS' : 'NOT_STARTED',
            mappedSkills: ['Node.js'],
            targetSkillName: 'Node.js Backend Architecture',
            currentScore: 65,
            benchmarkScore: 75,
            gap: 10,
          },
          {
            id: 'mock-3',
            title: 'Relational Schema Design & Query Indexing in PostgreSQL',
            description:
              'Index tuning, execution plan inspection (EXPLAIN ANALYZE), isolation anomalies, and transactional constraints.',
            url: 'https://www.postgresql.org/docs',
            provider: 'SISTec Database Systems Lab',
            type: 'ARTICLE',
            difficulty: 'INTERMEDIATE',
            estimatedHours: 5,
            status: 'NOT_STARTED',
            mappedSkills: ['SQL & Relational Databases'],
            targetSkillName: 'PostgreSQL Relational Storage',
            currentScore: 88,
            benchmarkScore: 80,
            gap: 0,
          },
        ];

  const completedModules = displayedRoadmap.filter((r) => r.status === 'COMPLETED').length;
  const inProgressModules = displayedRoadmap.filter((r) => r.status === 'IN_PROGRESS').length;
  const totalModules = displayedRoadmap.length;
  const progressPercent = totalModules > 0 ? Math.round(((completedModules * 1 + inProgressModules * 0.4) / totalModules) * 100) : 0;

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col py-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg bg-[#132033] border border-[#4fdbc8]/50 shadow-2xl animate-in slide-in-from-bottom">
          <CheckCircle2 className="w-5 h-5 text-[#4fdbc8]" />
          <span className="text-xs text-white font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Detail Modal */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-[#0e1c2f] border border-[#1b304c] shadow-2xl p-6 flex flex-col gap-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-[#4d8eff]" />
                <h3 className="font-display font-semibold text-base text-white">Skill Gap Diagnostic Rationale</h3>
              </div>
              <button
                onClick={() => setActiveModalItem(null)}
                className="text-[#8c909f] hover:text-white p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#c2c6d6] leading-relaxed space-y-2">
              <h4 className="font-bold text-white text-sm">{activeModalItem.title}</h4>
              <p>{activeModalItem.explanation}</p>
              <div className="p-3 rounded-lg bg-[#132033] border border-[#1b304c] text-[11px] text-[#94a3b8]">
                Completing this prescribed coursework module addresses specific identified weaknesses without affecting semester GPAs.
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveModalItem(null)}
                className="px-4 py-2 rounded-lg bg-[#4d8eff] text-[#00285d] font-bold text-xs uppercase"
              >
                Dismiss Rationale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Preview State Selector */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider">
            Roadmap State Variants:
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-[#0e1c2f] p-1 rounded-lg border border-[#1b304c]">
          <button
            onClick={() => setViewState('default')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'default'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Default Active Roadmap
          </button>
          <button
            onClick={() => setViewState('updated')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'updated'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Progress-Updated State
          </button>
          <button
            onClick={() => setViewState('empty')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
              viewState === 'empty'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Empty Catalogue Variant
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#132033]/60 p-4 rounded-xl border border-[#1b304c]">
          <div className="flex items-center gap-3">
            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1.5 text-[#adc6ff] hover:text-white text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <span className="text-[#424754]">•</span>
            <Link
              to="/student/assessments"
              className="inline-flex items-center gap-1.5 text-[#adc6ff] hover:text-white text-xs font-semibold"
            >
              Assessments
            </Link>
            <span className="text-[#424754]">•</span>
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#04b4a2]/10 text-[#4fdbc8] text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8]"></span>
              Active Term
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#1d2a3e] border border-[#1b304c] text-xs">
            <span className="text-[#8c909f]">Target Track:</span>
            <strong className="text-white font-semibold">{targetRoleTitle}</strong>
          </div>
        </div>

        {/* Hero Banner */}
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
            Personalized Learning Roadmap
          </h1>
          <p className="text-sm text-[#94a3b8] mt-1 max-w-3xl leading-relaxed">
            Curated remedial modules dynamically recommended to address identified skill gaps from your collegiate diagnostic evaluations.
          </p>
        </div>

        {/* 3-Column Roadmap Overview Card */}
        <div className="w-full rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Col 1: Scope & Policy */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-[#1b304c] pb-6 lg:pb-0 lg:pr-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#8c909f] uppercase tracking-wider">
                  Curriculum Scope
                </span>
                <p className="text-xs text-[#c2c6d6] leading-relaxed">
                  Coursework modules are verified learning resources designed for student curriculum planning and diagnostic review. Diagnostic skill scores update only upon completing new evaluative assessments.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#061426] border border-[#1b304c] text-[11px] text-[#8c909f] leading-relaxed">
                <div className="flex items-center gap-1.5 text-[#4fdbc8] font-bold mb-1">
                  <Info className="w-3.5 h-3.5" /> Official Evaluation Policy
                </div>
                Learning progress tracks module coursework completion only. Diagnostic scores update after a new assessment is scored.
              </div>
            </div>

            {/* Col 2: Assessed Skill Deficits */}
            <div className="lg:col-span-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-[#1b304c] pb-6 lg:pb-0 lg:pr-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#8c909f] uppercase tracking-wider">
                  Assessed Skill Deficits
                </span>
                <span className="text-[11px] text-[#8c909f]">(Diagnostic Benchmarks)</span>
              </div>

              {/* Deficit 1: React State */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-400"></span>
                    React.js & Modern State
                  </span>
                  <span className="text-red-400 font-semibold text-[11px]">7% below target</span>
                </div>
                <div className="w-full bg-[#132033] h-2 rounded-full overflow-hidden flex border border-[#1b304c]">
                  <div className="bg-[#4d8eff] h-full" style={{ width: '73%' }}></div>
                  <div className="bg-red-400/40 h-full" style={{ width: '7%' }}></div>
                </div>
                <div className="flex justify-between text-[10px] text-[#8c909f]">
                  <span>Assessed: 73%</span>
                  <span>Target: 80%</span>
                </div>
              </div>

              {/* Deficit 2: Node.js */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-400"></span>
                    Node.js & Server APIs
                  </span>
                  <span className="text-red-400 font-semibold text-[11px]">10% below target</span>
                </div>
                <div className="w-full bg-[#132033] h-2 rounded-full overflow-hidden flex border border-[#1b304c]">
                  <div className="bg-[#4d8eff] h-full" style={{ width: '65%' }}></div>
                  <div className="bg-red-400/40 h-full" style={{ width: '10%' }}></div>
                </div>
                <div className="flex justify-between text-[10px] text-[#8c909f]">
                  <span>Assessed: 65%</span>
                  <span>Target: 75%</span>
                </div>
              </div>
            </div>

            {/* Col 3: Roadmap Progress */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#8c909f] uppercase tracking-wider">
                    Roadmap Progress
                  </span>
                  <span className="font-display font-bold text-lg text-[#4fdbc8]">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full bg-[#132033] h-2.5 rounded-full overflow-hidden border border-[#1b304c] p-0.5">
                  <div
                    className="bg-gradient-to-r from-[#4d8eff] to-[#4fdbc8] h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <span className="text-xs text-[#8c909f]">
                  {completedModules} of {totalModules} modules completed
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#132033] border border-[#1b304c] text-[10px] text-[#8c909f] leading-relaxed">
                Roadmap milestones reflect self-paced coursework completion and do not replace diagnostic assessments.
              </div>
            </div>
          </div>
        </div>

        {/* Phase 6: AI Roadmap Advisory Banner */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-[#091e3d] via-[#0e1c2f] to-[#091e3d] border border-[#1b304c] p-5 shadow-lg flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1b304c]/60">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5">
                <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">AI Learning Roadmap Assistant</h3>
                </div>
                <p className="text-xs text-slate-400">
                  Sequenced remediation plan grounded in your target role and catalogue hours.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchAiRoadmapGuidance}
                disabled={aiGuidanceLoading}
                className="px-3 py-1.5 rounded-lg border border-[#4fdbc8]/40 bg-[#4fdbc8]/10 hover:bg-[#4fdbc8]/20 text-xs font-semibold text-[#4fdbc8] flex items-center gap-1.5 transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiGuidance ? 'Refresh AI Sequence' : 'Generate AI Sequence'}</span>
              </button>

              <Link
                to="/student/career-assistant"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#2563eb] to-[#4fdbc8] text-xs font-semibold text-white flex items-center gap-1.5 shadow-md hover:opacity-95 transition-all"
              >
                <span>Discuss with Assistant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {aiGuidanceLoading ? (
            <div className="py-6 flex items-center justify-center gap-2.5 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-ping" />
              <span>Synthesizing your assessed deficits with catalogue modules...</span>
            </div>
          ) : aiGuidance ? (
            <div className="text-xs text-slate-200 leading-relaxed bg-[#051329]/80 p-4 rounded-xl border border-[#1b304c] space-y-2">
              <p className="whitespace-pre-line leading-relaxed">{aiGuidance}</p>
            </div>
          ) : (
            <div className="text-xs text-slate-400 flex items-center justify-between p-2">
              <span>Click <strong>"Generate AI Sequence"</strong> to get a 3-stage targeted roadmap based on your current skill scores.</span>
            </div>
          )}
        </div>

        {/* Prescribed Curricular Milestones */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-white">
              Prescribed Curricular Milestones
            </h2>
            <span className="text-xs text-[#8c909f]">Priority Remediation Sequencing</span>
          </div>

          {displayedRoadmap.length === 0 ? (
            <div className="w-full py-16 bg-[#0e1c2f] rounded-xl border border-[#1b304c] text-center p-8">
              <CheckCircle2 className="w-12 h-12 text-[#4fdbc8] mx-auto mb-3" />
              <h3 className="text-base font-bold text-white">No Active Skill Deficits Detected!</h3>
              <p className="text-xs text-[#8c909f] mt-1 max-w-md mx-auto">
                All assessed competencies currently meet or exceed target role benchmarks. You are well positioned for recruitment evaluations.
              </p>
              <Link
                to="/student/dashboard"
                className="mt-4 px-4 py-2 rounded-lg bg-[#4d8eff] text-[#00285d] font-bold text-xs uppercase inline-block"
              >
                Return to Dashboard
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {displayedRoadmap.map((item, idx) => {
                const isCompleted = item.status === 'COMPLETED';
                const isInProgress = item.status === 'IN_PROGRESS';

                return (
                  <div
                    key={item.id}
                    className="w-full rounded-xl bg-[#0e1c2f] border border-[#1b304c] hover:border-[#4d8eff]/40 transition-all p-5 flex flex-col gap-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#132033] border border-[#1b304c] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#4fdbc8] uppercase tracking-wider">
                              Target Skill: {item.targetSkillName}
                            </span>
                            <span className="text-[#424754]">•</span>
                            <span className="text-xs text-[#8c909f]">{item.provider}</span>
                          </div>
                          <h3 className="font-display font-bold text-base text-white mt-0.5">
                            {item.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        {isCompleted ? (
                          <span className="px-3 py-1 rounded-full bg-[#4fdbc8]/15 border border-[#4fdbc8]/30 text-[#4fdbc8] text-xs font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                          </span>
                        ) : isInProgress ? (
                          <span className="px-3 py-1 rounded-full bg-[#4d8eff]/15 border border-[#4d8eff]/30 text-[#4d8eff] text-xs font-bold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4d8eff] animate-pulse"></span>
                            In Progress
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-[#132033] text-[#8c909f] text-xs font-medium">
                            Not Started
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-[#94a3b8] leading-relaxed">
                      {item.description}
                    </p>

                    {/* Metadata Pills */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#c2c6d6]">
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#132033] border border-[#1b304c]">
                        <Clock className="w-3.5 h-3.5 text-[#4fdbc8]" />
                        <span>{item.estimatedHours} Hours Required</span>
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#132033] border border-[#1b304c]">
                        <BookOpen className="w-3.5 h-3.5 text-[#4d8eff]" />
                        <span>{item.type}</span>
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#132033] border border-[#1b304c]">
                        <Code2 className="w-3.5 h-3.5 text-[#cebdff]" />
                        <span>{item.difficulty}</span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1b304c]">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleProgress(item.id, item.status)}
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                            isCompleted
                              ? 'bg-[#132033] hover:bg-[#1d2a3e] text-[#4fdbc8] border border-[#4fdbc8]/30'
                              : 'bg-[#4d8eff] hover:bg-[#4d8eff]/90 text-[#00285d] shadow-sm'
                          }`}
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>{isCompleted ? 'Mark as In-Progress' : 'Mark Completed'}</span>
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-xs text-white border border-[#1b304c] flex items-center gap-1 transition-colors"
                        >
                          <span>Open Resource</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <button
                        onClick={() =>
                          setActiveModalItem({
                            title: item.title,
                            explanation: `Recommended because student diagnostic scores in ${item.targetSkillName} reflect a ${item.gap}% gap against the institutional benchmark of ${item.benchmarkScore}%. Completing this module strengthens foundational concepts.`,
                          })
                        }
                        className="text-xs text-[#4d8eff] hover:underline font-semibold flex items-center gap-1"
                      >
                        View Skill Gap Details <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default S07LearningRoadmap;
