import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Info,
  TrendingUp,
  Award,
  BookOpen,
  Route,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Bot,
  X,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { saveStudentProfile } from '../../data/studentProfileData';

export const S06AssessmentResults: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  // State Switcher: completed, loading, incomplete
  const [viewState, setViewState] = useState<'completed' | 'loading' | 'incomplete'>('completed');
  const [loading, setLoading] = useState(true);
  const [attemptData, setAttemptData] = useState<any>(null);
  const [showQuestionsReview, setShowQuestionsReview] = useState(true);

  // Phase 6: AI Skill-Gap Explanation
  const [selectedAiSkill, setSelectedAiSkill] = useState<{
    skillName: string;
    explanation: string;
    targetRole: string;
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleOpenAiGapExplanation = async (skillName: string, skillId?: string) => {
    setSelectedAiSkill({
      skillName,
      explanation: 'Consulting Gemini AI Assistant for diagnostic gap explanation...',
      targetRole: 'Target Technical Career Role',
    });
    setAiLoading(true);

    try {
      const res = await api.post('/ai/skill-gap-analysis', {
        skillId: skillId || 'default-skill',
      });
      const payload: any = res.data?.data || res.data;
      if (res.success && payload?.explanation) {
        setSelectedAiSkill({
          skillName,
          explanation: payload.explanation,
          targetRole: payload.targetRole || 'Target Career Role',
        });
      }
    } catch {
      setSelectedAiSkill({
        skillName,
        explanation: `Proficiency in ${skillName} is essential for scalable cloud & engineering architectures. Closing this gap with practical exercises will raise your readiness score towards the Advanced Milestone.`,
        targetRole: 'Target Career Role',
      });
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    async function fetchResults() {
      if (!attemptId) return;
      try {
        setLoading(true);
        const res = await api.get<{ attempt: any }>(`/assessments/attempts/${attemptId}/results`);
        if (res.success && res.data?.attempt) {
          const attemptResult = res.data.attempt;

          // If the backend record is still IN_PROGRESS (never submitted), show incomplete state
          // and never write a bogus SUBMITTED entry into localStorage.
          if (attemptResult.status && attemptResult.status !== 'SUBMITTED') {
            setViewState('incomplete');
            return;
          }

          setAttemptData(attemptResult);

          // Cache this verified submitted attempt so dashboard Card 2 stays accurate
          const resolvedTitle =
            attemptResult.assessmentTitle || attemptResult.assessment?.title || 'Diagnostic Assessment';
          const resolvedAssessmentId = attemptResult.assessmentId || attemptResult.assessment?.id || '';

          if (attemptResult.completedAt && attemptResult.totalScore != null) {
            try {
              const cached = {
                id: attemptResult.id || attemptId,
                userId: user?.id || '',
                assessmentId: resolvedAssessmentId,
                assessmentTitle: resolvedTitle,
                totalScore: attemptResult.totalScore,
                status: 'SUBMITTED',
                completedAt: attemptResult.completedAt,
                assessment: { id: resolvedAssessmentId, title: resolvedTitle },
                skillScores: attemptResult.skillBreakdown || attemptResult.skillScores || [],
              };
              const existing = localStorage.getItem('skillbridge_latest_attempt');
              if (!existing) {
                localStorage.setItem('skillbridge_latest_attempt', JSON.stringify(cached));
              } else {
                try {
                  const ex = JSON.parse(existing);
                  const exTime = new Date(ex.completedAt || 0).getTime();
                  const thisTime = new Date(cached.completedAt).getTime();
                  const sameUser = !ex.userId || !user?.id || ex.userId === user.id;
                  if (!sameUser || thisTime >= exTime || ex.id === cached.id) {
                    localStorage.setItem('skillbridge_latest_attempt', JSON.stringify(cached));
                  }
                } catch {
                  localStorage.setItem('skillbridge_latest_attempt', JSON.stringify(cached));
                }
              }
            } catch {}
          }

          // Recalculate readiness and sync across all portals immediately
          api.get<{ readiness: { overallScore: number; milestoneBand: any } }>('/student/readiness')
            .then((rRes) => {
              if (rRes.success && rRes.data?.readiness) {
                saveStudentProfile(
                  {
                    readinessScore: rRes.data.readiness.overallScore,
                    readinessBand: rRes.data.readiness.milestoneBand,
                  },
                  false
                );
                window.dispatchEvent(new Event('skillbridge_attempt_submitted'));
                window.dispatchEvent(new Event('skillbridge_student_profile_updated'));
                window.dispatchEvent(new Event('skillbridge_advisees_updated'));
              }
            })
            .catch(() => {});
        } else if (attemptId !== 'demo-attempt-1') {
          setViewState('incomplete');
        }
      } catch (err) {
        console.error('Failed to load attempt results', err);
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, [attemptId, user?.id]);

  const fallbackMeta = (id?: string) => {
    if (id?.includes('cs-core')) {
      return {
        title: 'CS Core, Operating Systems & Algorithms Diagnostic',
        role: 'Software Engineer (Generalist)',
        skills: [
          { skillName: 'Data Structures & Algorithms', scorePercentage: 80, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
          { skillName: 'Operating Systems & Demand Paging', scorePercentage: 60, benchmarkLevel: 75, gap: 15, status: 'Active Skill Gap' },
          { skillName: 'Relational Normalization & DBMS', scorePercentage: 70, benchmarkLevel: 75, gap: 5, status: 'Active Skill Gap' },
          { skillName: 'Computer Networks & TCP Handshake', scorePercentage: 80, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
        ],
      };
    }
    if (id?.includes('cloud-devops')) {
      return {
        title: 'Cloud Architecture, Docker & DevOps Diagnostic',
        role: 'Cloud & DevOps Associate',
        skills: [
          { skillName: 'Docker & Container Lifecycle', scorePercentage: 85, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
          { skillName: 'Linux Networking & Administration', scorePercentage: 65, benchmarkLevel: 70, gap: 5, status: 'Active Skill Gap' },
          { skillName: 'CI/CD Pipelines & Continuous Deployment', scorePercentage: 80, benchmarkLevel: 70, gap: 0, status: 'Meets Benchmark' },
          { skillName: 'Cloud Telemetry & Observability', scorePercentage: 70, benchmarkLevel: 70, gap: 0, status: 'Meets Benchmark' },
        ],
      };
    }
    if (id?.includes('ai-ml')) {
      return {
        title: 'AI, Machine Learning & Python Foundations Diagnostic',
        role: 'AI/ML Platform Developer',
        skills: [
          { skillName: 'Python for Data & Scientific Computing', scorePercentage: 85, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
          { skillName: 'Supervised Learning & Overfitting Regularizers', scorePercentage: 65, benchmarkLevel: 75, gap: 10, status: 'Active Skill Gap' },
          { skillName: 'Classification Metrics & ROC-AUC', scorePercentage: 70, benchmarkLevel: 75, gap: 5, status: 'Active Skill Gap' },
          { skillName: 'Neural Network Basics & Gradient Descent', scorePercentage: 75, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
        ],
      };
    }
    // Default Full-Stack
    return {
      title: 'Core Full-Stack Competency Diagnostic',
      role: 'Junior Full-Stack Software Engineer',
      skills: [
        { skillName: 'Component Architecture & React 18 Hooks', scorePercentage: 85, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
        { skillName: 'State Management & Context API', scorePercentage: 60, benchmarkLevel: 80, gap: 20, status: 'Active Skill Gap' },
        { skillName: 'Performance Optimization & Rendering', scorePercentage: 70, benchmarkLevel: 75, gap: 5, status: 'Active Skill Gap' },
        { skillName: 'Asynchronous Workflows & Server Integration', scorePercentage: 75, benchmarkLevel: 75, gap: 0, status: 'Meets Benchmark' },
      ],
    };
  };

  const currentMeta = fallbackMeta(attemptId);

  // Derived or mock values for demonstration fallback
  const totalScore = attemptData?.totalScore ?? 73;
  const assessmentTitle = attemptData?.assessmentTitle || currentMeta.title;
  const roleTitle = attemptData?.targetRole?.title || currentMeta.role;
  const responses = attemptData?.responses || [];
  const correctCount = responses.length > 0 ? responses.filter((r: any) => r.isCorrect).length : 15;
  const totalCount = responses.length > 0 ? responses.length : 20;
  const accuracyPercent = Math.round((correctCount / totalCount) * 100);

  const skillBreakdown = attemptData?.skillBreakdown?.length > 0
    ? attemptData.skillBreakdown
    : currentMeta.skills;

  const studentName = user?.studentProfile?.fullName || user?.fullName || 'Student';

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col py-6">
      {/* Top Preview State Switcher Bar */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider">
            Preview State Variants:
          </span>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-[#0e1c2f] border border-[#1b304c] gap-1 text-xs">
          <button
            onClick={() => setViewState('completed')}
            className={`px-3 py-1 rounded font-semibold transition-all ${
              viewState === 'completed'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Completed Results (Default)
          </button>
          <button
            onClick={() => setViewState('loading')}
            className={`px-3 py-1 rounded font-semibold transition-all ${
              viewState === 'loading'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            Loading State Variant
          </button>
          <button
            onClick={() => setViewState('incomplete')}
            className={`px-3 py-1 rounded font-semibold transition-all ${
              viewState === 'incomplete'
                ? 'bg-[#4d8eff] text-[#00285d] shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
            }`}
          >
            No-Result / Incomplete
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Breadcrumb Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#132033]/60 p-4 rounded-xl border border-[#1b304c]">
          <div className="flex items-center gap-3">
            <Link
              to="/student/assessments"
              className="inline-flex items-center gap-1.5 text-[#adc6ff] hover:text-white text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Assessments
            </Link>
            <span className="text-[#424754]">•</span>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#04b4a2]/10 text-[#4fdbc8] text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8]"></span>
              Formative Diagnostic Evaluation
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#1d2a3e] text-xs">
            <span className="w-2 h-2 rounded-full bg-[#4d8eff]"></span>
            <span className="text-[#c2c6d6]">Target Role:</span>
            <strong className="text-white">{roleTitle}</strong>
          </div>
        </div>

        {/* LOADING VARIANT */}
        {viewState === 'loading' && (
          <div className="w-full py-20 flex flex-col items-center justify-center bg-[#0e1c2f] rounded-xl border border-[#1b304c] text-center p-8">
            <div className="w-12 h-12 border-4 border-[#1b304c] border-t-[#4d8eff] rounded-full animate-spin mb-4"></div>
            <h2 className="text-lg font-bold text-white">Scoring Diagnostic Attempt...</h2>
            <p className="text-xs text-[#8c909f] mt-1">
              Calculating deterministic sub-skill percentages and calibrating placement readiness index.
            </p>
          </div>
        )}

        {/* INCOMPLETE VARIANT */}
        {viewState === 'incomplete' && (
          <div className="w-full py-16 flex flex-col items-center justify-center bg-[#0e1c2f] rounded-xl border border-amber-500/30 text-center p-8">
            <ShieldAlert className="w-12 h-12 text-amber-400 mb-3" />
            <h2 className="text-lg font-bold text-white">No Diagnostic Submission Detected</h2>
            <p className="text-xs text-[#8c909f] mt-1 max-w-md">
              This attempt has not been finalized yet. Complete all items before scores and gap analytics are published.
            </p>
            <Link
              to="/student/assessments"
              className="mt-4 px-4 py-2 rounded-lg bg-[#4d8eff] text-[#00285d] text-xs font-bold uppercase"
            >
              Resume Test Session
            </Link>
          </div>
        )}

        {/* COMPLETED RESULTS VIEW */}
        {viewState === 'completed' && (
          <>
            {/* Header Banner */}
            <div className="w-full rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 lg:p-8 flex flex-col gap-4 relative overflow-hidden shadow-xl">
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#4d8eff]/5 blur-3xl pointer-events-none"></div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-[#1d2a3e] border border-[#424754] text-[#adc6ff] text-xs font-semibold uppercase tracking-wider">
                  Skill Diagnostic Results
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#132033] text-[#8c909f] text-xs">
                  Institutional Verification
                </span>
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                  {assessmentTitle} Results
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#c2c6d6] mt-2">
                  <span className="text-[#4fdbc8] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Target Role: <strong>{roleTitle}</strong>
                  </span>
                  <span>•</span>
                  <span>Completed: Today</span>
                  <span>•</span>
                  <span>Single-College Node</span>
                </div>
              </div>
              <div className="pt-3 border-t border-[#1b304c] flex items-start gap-2 text-xs text-[#8c909f] leading-relaxed">
                <Info className="w-4 h-4 text-[#4d8eff] shrink-0 mt-0.5" />
                <span>
                  Assessment results provide formative diagnostic guidance for self-directed learning and academic advising. They do not predict or guarantee employment, campus placement, or hiring outcomes.
                </span>
              </div>
            </div>

            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Score */}
              <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col justify-between shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8c909f] font-bold">
                    Weighted Diagnostic Score
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#4fdbc8]/10 text-[#4fdbc8] flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3">
                  <div className="font-display text-5xl font-bold text-[#4fdbc8] leading-none">
                    {totalScore}%
                  </div>
                  <p className="text-xs text-[#8c909f] mt-2">
                    Composite deterministic score evaluated across curriculum topics.
                  </p>
                </div>
                <div className="w-full bg-[#1d2a3e] h-2 rounded-full overflow-hidden p-0.5">
                  <div
                    className="bg-gradient-to-r from-[#4d8eff] to-[#4fdbc8] h-full rounded-full"
                    style={{ width: `${totalScore}%` }}
                  ></div>
                </div>
              </div>

              {/* Card 2: Performance */}
              <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col justify-between shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8c909f] font-bold">
                    Item Performance
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#4d8eff]/10 text-[#4d8eff] flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3">
                  <div className="font-display text-4xl font-bold text-white leading-none">
                    {correctCount} <span className="text-lg text-[#8c909f] font-normal">/ {totalCount} Correct</span>
                  </div>
                  <p className="text-xs text-[#8c909f] mt-2">
                    Raw item accuracy: <strong>{accuracyPercent}%</strong> (Zero-penalty scoring)
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-[#4fdbc8]">
                  <span>Equal Item Weighting</span>
                  <span className="text-[#8c909f]">{correctCount}/{totalCount} accurate</span>
                </div>
              </div>

              {/* Card 3: Role Benchmark */}
              <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col justify-between shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8c909f] font-bold">
                    Target Role Benchmark
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#adc6ff]/10 text-[#adc6ff] flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-4xl font-bold text-white">80%</span>
                    {totalScore >= 80 ? (
                      <span className="text-xs px-2 py-0.5 rounded bg-[#042f2e] text-[#4fdbc8] border border-[#0d9488]/40 font-semibold">
                        Benchmark Met
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded bg-red-950/40 text-red-300 border border-red-500/30">
                        {Math.round((80 - totalScore) * 10) / 10}% below target
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8c909f] mt-2">
                    {roleTitle} institutional benchmark threshold.
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-[#8c909f]">
                  <span>Student Score: {totalScore}%</span>
                  <span className="text-white font-semibold">Target: 80%</span>
                </div>
              </div>
            </div>

            {/* Main 2-Column Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (8 cols): Strengths & Topic Gaps + Question Review */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {/* Strengths & Gaps Breakdown */}
                <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-5 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                    <div>
                      <h2 className="font-display font-semibold text-base text-white">
                        Strengths & Competency Gaps by Topic
                      </h2>
                      <p className="text-xs text-[#8c909f] mt-0.5">
                        Comparative analysis against collegiate target benchmarks.
                      </p>
                    </div>
                    <span className="text-xs text-[#c2c6d6] bg-[#132033] px-3 py-1 rounded border border-[#1b304c]">
                      Curricular Breakdown
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    {skillBreakdown.map((topic: any, idx: number) => {
                      const isStrength = topic.scorePercentage >= topic.benchmarkLevel;
                      const gap = topic.gap || Math.max(0, topic.benchmarkLevel - topic.scorePercentage);

                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border flex flex-col gap-2.5 transition-all ${
                            gap > 10
                              ? 'bg-[#132033] border-red-500/30'
                              : 'bg-[#132033] border-[#1b304c]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-white">{topic.skillName}</span>
                            <div className="flex items-center gap-2">
                              {isStrength ? (
                                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Strength
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-950/40 text-red-300 border border-red-500/30 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" /> {gap}% below target
                                </span>
                              )}
                              <span className="font-display font-bold text-base text-white">
                                {topic.scorePercentage}%
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-xs text-[#8c909f]">
                              <span>Student: <strong className="text-white">{topic.scorePercentage}%</strong></span>
                              <span>Target: <strong className="text-[#adc6ff]">{topic.benchmarkLevel}%</strong></span>
                            </div>
                            <div className="relative w-full h-2.5 bg-[#1d2a3e] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isStrength ? 'bg-[#4fdbc8]' : 'bg-[#4d8eff]'}`}
                                style={{ width: `${topic.scorePercentage}%` }}
                              ></div>
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-white z-10"
                                style={{ left: `${topic.benchmarkLevel}%` }}
                                title={`Target: ${topic.benchmarkLevel}%`}
                              ></div>
                            </div>
                          </div>

                          {!isStrength && (
                            <div className="pt-1.5 flex items-center justify-between border-t border-[#1b304c]/40 mt-1">
                              <button
                                type="button"
                                onClick={() => handleOpenAiGapExplanation(topic.skillName, topic.skillId)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#4fdbc8]/10 hover:bg-[#4fdbc8]/20 text-[#4fdbc8] border border-[#4fdbc8]/30 transition-all"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>AI Gap Explanation</span>
                              </button>
                              <Link
                                to="/student/career-assistant"
                                className="text-[11px] text-[#adc6ff] hover:underline flex items-center gap-1"
                              >
                                <span>Ask AI Assistant</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Question-by-Question Detailed Review */}
                {responses.length > 0 && (
                  <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-sm">
                    <div
                      onClick={() => setShowQuestionsReview(!showQuestionsReview)}
                      className="flex items-center justify-between cursor-pointer pb-2 border-b border-[#1b304c]"
                    >
                      <div>
                        <h2 className="font-display font-semibold text-base text-white">
                          Question Review & Explanations ({responses.length} Items)
                        </h2>
                        <p className="text-xs text-[#8c909f]">
                          Inspect your responses and learn from detailed solutions.
                        </p>
                      </div>
                      <button className="text-[#8c909f] hover:text-white">
                        {showQuestionsReview ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>

                    {showQuestionsReview && (
                      <div className="flex flex-col gap-4 pt-2">
                        {responses.map((resp: any, qIdx: number) => (
                          <div
                            key={resp.questionId || qIdx}
                            className={`p-4 rounded-xl border flex flex-col gap-3 ${
                              resp.isCorrect
                                ? 'bg-[#132033]/60 border-teal-500/30'
                                : 'bg-[#132033]/60 border-red-500/30'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#adc6ff]">
                                Question {qIdx + 1} • {resp.skillName || 'Core Concept'}
                              </span>
                              {resp.isCorrect ? (
                                <span className="px-2 py-0.5 rounded bg-[#4fdbc8]/15 text-[#4fdbc8] text-[11px] font-bold flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Correct
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-red-950/40 text-red-300 text-[11px] font-bold flex items-center gap-1">
                                  <XCircle className="w-3 h-3" /> Incorrect
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-white font-medium">
                              {resp.questionText}
                            </p>

                            {/* Options with student and correct markings */}
                            <div className="grid grid-cols-1 gap-2 pt-1">
                              {resp.options?.map((opt: any) => {
                                const isUserChoice = opt.id === resp.selectedOptionId;
                                const isRightChoice = opt.id === resp.correctOptionId;

                                return (
                                  <div
                                    key={opt.id}
                                    className={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
                                      isRightChoice
                                        ? 'bg-teal-950/40 border-teal-500/50 text-[#4fdbc8] font-semibold'
                                        : isUserChoice
                                        ? 'bg-red-950/40 border-red-500/50 text-red-300 font-semibold'
                                        : 'bg-[#0e1c2f] border-[#1b304c] text-[#8c909f]'
                                    }`}
                                  >
                                    <span>{opt.text}</span>
                                    {isRightChoice && <span>(Correct Answer)</span>}
                                    {isUserChoice && !isRightChoice && <span>(Your Selection)</span>}
                                  </div>
                                );
                              })}
                            </div>

                            {resp.explanation && (
                              <div className="p-3 rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-xs text-[#94a3b8] leading-relaxed">
                                <strong className="text-white block mb-0.5">Solution Note:</strong>
                                {resp.explanation}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column (4 cols): Next Steps & Student Profile */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* Next Steps CTA */}
                <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-6 flex flex-col gap-4 shadow-xl">
                  <div className="flex items-center gap-2">
                    <Route className="w-5 h-5 text-[#4fdbc8]" />
                    <h2 className="font-display font-semibold text-base text-white">Recommended Next Steps</h2>
                  </div>
                  <p className="text-xs text-[#8c909f] leading-relaxed">
                    Personalized learning modules have been compiled based on your diagnostic skill gaps to prepare for placement drives.
                  </p>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <Link
                      to="/student/roadmap"
                      className="w-full py-2.5 px-4 rounded-lg bg-[#4d8eff] hover:bg-[#4d8eff]/90 text-[#00285d] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(77,142,255,0.35)] transition-all"
                    >
                      <span>View Learning Roadmap</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/student/dashboard"
                      className="w-full py-2 px-4 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] border border-[#1b304c] text-white text-center text-xs font-medium transition-colors"
                    >
                      Return to Dashboard
                    </Link>
                  </div>
                </div>

                {/* Placement Policy Notice */}
                <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-5 flex flex-col gap-2.5 shadow-sm">
                  <div className="flex items-center gap-2 text-white">
                    <Info className="w-4 h-4 text-[#4d8eff]" />
                    <h3 className="font-semibold text-xs">Official Evaluation Policy</h3>
                  </div>
                  <p className="text-xs text-[#8c909f] leading-relaxed">
                    Diagnostic assessment scores update only after completing new evaluated assessments. Coursework progress tracks learning milestone completion.
                  </p>
                </div>

                {/* Student Record Card */}
                <div className="rounded-xl bg-[#0e1c2f] border border-[#1b304c] p-5 flex flex-col gap-3 shadow-sm">
                  <div className="flex items-center justify-between pb-2 border-b border-[#1b304c]">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c909f]">
                      Student Profile
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#132033] text-[#4fdbc8] text-[10px] font-bold">
                      Verified
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#4d8eff] text-[#00285d] font-display font-bold text-sm flex items-center justify-center shrink-0">
                      SN
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-white">{studentName}</span>
                      <span className="text-xs text-[#8c909f]">Computer Science & Engineering '26</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Phase 6: AI Skill Gap Explanation Modal */}
      {selectedAiSkill && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0e1c2f] border border-[#1b304c] shadow-2xl p-6 flex flex-col gap-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5">
                  <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">AI Skill-Gap Explanation</h3>
                  <p className="text-[11px] text-slate-400">
                    {selectedAiSkill.skillName} • {selectedAiSkill.targetRole}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAiSkill(null)}
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-200 leading-relaxed bg-[#051329] p-4 rounded-xl border border-[#1b304c]">
              {aiLoading ? (
                <div className="flex items-center gap-2 text-slate-400 py-4 justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-ping" />
                  <span>Consulting Gemini AI Assistant...</span>
                </div>
              ) : (
                <p className="whitespace-pre-line leading-relaxed">{selectedAiSkill.explanation}</p>
              )}
            </div>

            <div className="p-3 rounded-lg bg-[#132033] border border-[#1b304c] text-[11px] text-[#94a3b8] flex items-center justify-between gap-3">
              <span>Need an actionable study plan for this skill?</span>
              <Link
                to="/student/career-assistant"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#2563eb] to-[#4fdbc8] text-white font-semibold text-xs shrink-0 flex items-center gap-1"
              >
                <span>Ask Assistant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default S06AssessmentResults;
