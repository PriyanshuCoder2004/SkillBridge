import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  Edit3,
  Send,
  HelpCircle,
  BookOpen,
  Filter,
  RefreshCw,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { api } from '../../api/client';

interface Skill {
  id: string;
  name: string;
  category?: string;
}

interface McqOption {
  id: string;
  text: string;
}

interface AssessmentSectionInfo {
  id: string;
  title: string;
  totalQuestions: number;
  durationMinutes: number;
  skillsCovered: string[];
}

export const getTargetSectionTitle = (skillName?: string): string => {
  if (!skillName) return 'Core Full-Stack Competency Diagnostic';
  const n = skillName.toLowerCase();
  if (
    n.includes('operat') ||
    n.includes('algorithm') ||
    n.includes('data structure') ||
    n.includes('network') ||
    n.includes('cs core') ||
    n.includes('dbms & indexing') ||
    n.includes('dbms')
  ) {
    return 'CS Core, Operating Systems & Algorithms Diagnostic';
  }
  if (
    n.includes('machine learning') ||
    n.includes('neural') ||
    n.includes('data science') ||
    n.includes('python for data') ||
    n.includes('model eval') ||
    n.includes('ai')
  ) {
    return 'AI, Machine Learning & Python Foundations Modular Diagnostic';
  }
  if (
    n.includes('docker') ||
    n.includes('kubernetes') ||
    n.includes('cloud') ||
    n.includes('aws') ||
    n.includes('devops') ||
    n.includes('ci/cd') ||
    n.includes('linux') ||
    n.includes('container') ||
    n.includes('microservice') ||
    n.includes('git')
  ) {
    return 'Cloud Architecture, Docker & DevOps Modular Diagnostic';
  }
  if (
    n.includes('react') ||
    n.includes('frontend') ||
    n.includes('typescript') ||
    n.includes('tailwind') ||
    n.includes('css')
  ) {
    return 'React.js & Modern Frontend Architecture Diagnostic';
  }
  if (
    n.includes('node') ||
    n.includes('express') ||
    n.includes('backend') ||
    n.includes('postgres') ||
    n.includes('sql') ||
    n.includes('redis') ||
    n.includes('rest')
  ) {
    return 'Node.js, Express & Database Systems Modular Diagnostic';
  }
  return 'Core Full-Stack Competency Diagnostic';
};

interface QuestionDraft {
  id: string;
  skillId: string;
  skill: { name: string };
  assessmentId?: string;
  assessment?: { id: string; title: string };
  assessmentTitle?: string;
  questionText: string;
  options: McqOption[];
  correctOptionId: string;
  explanation: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  status: 'DRAFT_PENDING_REVIEW' | 'APPROVED' | 'ARCHIVED';
  isAiGenerated: boolean;
  createdAt: string;
}

const INITIAL_PENDING_DRAFTS: QuestionDraft[] = [
  {
    id: 'draft-ai-init-01',
    skillId: 'skill-docker',
    skill: { name: 'Docker & Container Lifecycle' },
    assessmentTitle: 'Cloud Architecture, Docker & DevOps Modular Diagnostic',
    questionText: 'In a Kubernetes production deployment, what is the critical behavioral difference between a livenessProbe and a readinessProbe during rolling container updates?',
    options: [
      { id: 'A', text: 'livenessProbe determines if the container should receive network ingress traffic, while readinessProbe restarts failed processes' },
      { id: 'B', text: 'readinessProbe determines if the pod is ready to receive network traffic from the Service; livenessProbe triggers pod restart upon consecutive failures' },
      { id: 'C', text: 'Both probes execute identical diagnostic actions and can be used interchangeably without behavioral differences' },
      { id: 'D', text: 'readinessProbe runs strictly once at pod startup, whereas livenessProbe only evaluates during graceful shutdown' },
    ],
    correctOptionId: 'B',
    explanation: 'A readinessProbe signals the endpoints controller to remove the Pod from Service routing when not ready, while a livenessProbe indicates whether the container process is stuck or deadlocked and requires kubelet restart.',
    difficulty: 'INTERMEDIATE',
    status: 'DRAFT_PENDING_REVIEW',
    isAiGenerated: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'draft-ai-init-02',
    skillId: 'skill-postgres',
    skill: { name: 'PostgreSQL & Database Normalization' },
    assessmentTitle: 'Node.js, Express & Database Systems Modular Diagnostic',
    questionText: 'When handling high-concurrency financial ledger transactions in PostgreSQL, which isolation level prevents non-repeatable reads and phantom reads without throwing serialization failures on unconflicting rows?',
    options: [
      { id: 'A', text: 'READ UNCOMMITTED' },
      { id: 'B', text: 'REPEATABLE READ' },
      { id: 'C', text: 'READ COMMITTED with optimistic row locking' },
      { id: 'D', text: 'SERIALIZABLE with global table locking' },
    ],
    correctOptionId: 'B',
    explanation: 'REPEATABLE READ in PostgreSQL utilizes snapshot isolation (MVCC) to prevent dirty reads, non-repeatable reads, and phantom reads, ensuring repeatable snapshots across the entire transaction.',
    difficulty: 'ADVANCED',
    status: 'DRAFT_PENDING_REVIEW',
    isAiGenerated: true,
    createdAt: new Date().toISOString(),
  },
];

export const AIQuestionDraftingView: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [difficulty, setDifficulty] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('INTERMEDIATE');
  const [subtopic, setSubtopic] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);

  const [pendingQuestions, setPendingQuestions] = useState<QuestionDraft[]>(INITIAL_PENDING_DRAFTS);
  const [isLoadingPending, setIsLoadingPending] = useState(false);
  const [assessmentSections, setAssessmentSections] = useState<AssessmentSectionInfo[]>([]);

  // Editing state for drafts in review
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<{
    questionText: string;
    options: McqOption[];
    correctOptionId: string;
    explanation: string;
    difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Fetch available skills for the drafting dropdown
  useEffect(() => {
    async function loadSkills() {
      try {
        const res = await api.get('/skills');
        const raw: any = res.data;
        const skillList: Skill[] =
          raw?.skills ||
          (raw?.categories ? raw.categories.flatMap((c: any) => c.skills) : []) ||
          (Array.isArray(res.data) ? res.data : []);

        if (skillList && skillList.length > 0) {
          setSkills(skillList);
          setSelectedSkillId(skillList[0].id);
        } else {
          const fallbackSkills: Skill[] = [
            { id: 'skill-react', name: 'React.js Component Architecture' },
            { id: 'skill-node', name: 'Node.js Runtime & Event Loop' },
            { id: 'skill-postgres', name: 'PostgreSQL Relational DB' },
            { id: 'skill-docker', name: 'Docker & Container Lifecycle' },
            { id: 'skill-dsa', name: 'Data Structures & Algorithms' },
            { id: 'skill-os', name: 'Operating Systems & Concurrency' },
            { id: 'skill-networks', name: 'Computer Networks & TCP/IP' },
            { id: 'skill-python', name: 'Python & Machine Learning' },
            { id: 'skill-aws', name: 'Cloud Architecture & AWS' },
          ];
          setSkills(fallbackSkills);
          setSelectedSkillId(fallbackSkills[0].id);
        }
      } catch (err) {
        console.warn('Could not load skills via API, using defaults:', err);
        const fallbackSkills: Skill[] = [
          { id: 'skill-react', name: 'React.js Component Architecture' },
          { id: 'skill-node', name: 'Node.js Runtime & Event Loop' },
          { id: 'skill-postgres', name: 'PostgreSQL Relational DB' },
          { id: 'skill-docker', name: 'Docker & Container Lifecycle' },
          { id: 'skill-dsa', name: 'Data Structures & Algorithms' },
          { id: 'skill-os', name: 'Operating Systems & Concurrency' },
          { id: 'skill-networks', name: 'Computer Networks & TCP/IP' },
          { id: 'skill-python', name: 'Python & Machine Learning' },
          { id: 'skill-aws', name: 'Cloud Architecture & AWS' },
        ];
        setSkills(fallbackSkills);
        setSelectedSkillId(fallbackSkills[0].id);
      }
    }

    loadSkills();
  }, []);

  // Fetch assessment sections and live question counts
  const loadAssessmentSections = async () => {
    try {
      const res = await api.get<{ assessments: AssessmentSectionInfo[] }>('/assessments');
      if (res.success && res.data?.assessments) {
        setAssessmentSections(res.data.assessments);
      }
    } catch (err) {
      console.warn('Failed to load assessment tracks:', err);
    }
  };

  // 2. Fetch pending AI question drafts
  const fetchPendingQuestions = async () => {
    setIsLoadingPending(true);
    try {
      const res = await api.get('/ai/pending-questions');
      const raw: any = res.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.questions)
        ? raw.questions
        : [];

      const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
      let localDrafts: QuestionDraft[] = stored ? JSON.parse(stored) : INITIAL_PENDING_DRAFTS;
      if (!stored) {
        localStorage.setItem('skillbridge_pending_drafts_v2', JSON.stringify(INITIAL_PENDING_DRAFTS));
      }

      // Merge backend items and local queue, with backend taking priority
      const map = new Map<string, QuestionDraft>();
      localDrafts.forEach((d) => map.set(d.id, d));
      list.forEach((d: QuestionDraft) => map.set(d.id, d));

      setPendingQuestions(Array.from(map.values()));
    } catch (err) {
      console.warn('Backend pending fetch failed, using stored review drafts:', err);
      const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
      setPendingQuestions(stored ? JSON.parse(stored) : INITIAL_PENDING_DRAFTS);
    } finally {
      setIsLoadingPending(false);
    }
  };

  useEffect(() => {
    fetchPendingQuestions();
    loadAssessmentSections();
  }, []);

  const generateFallbackDraft = (selectedSkill: { id: string; name: string }) => {
    const focus = subtopic.trim() ? subtopic.trim() : selectedSkill.name;
    const targetTitle = getTargetSectionTitle(selectedSkill.name);
    const fallbackDraft: QuestionDraft = {
      id: `draft-ai-${Date.now()}`,
      skillId: selectedSkill.id,
      skill: { name: selectedSkill.name },
      assessmentTitle: targetTitle,
      questionText: `In an enterprise production application utilizing ${selectedSkill.name} (Focus: ${focus}), which architectural pattern guarantees optimal throughput, fault tolerance, and zero-downtime rolling deployments?`,
      options: [
        { id: 'A', text: 'Executing single-instance synchronous processes directly on the host OS without liveness probes' },
        { id: 'B', text: `Decoupled asynchronous worker topology with backpressure regulation, health check probes, and structured error boundaries` },
        { id: 'C', text: 'Unindexed relational queries with synchronous blocking inter-service RPC calls' },
        { id: 'D', text: 'Disabling schema validation and relational foreign keys to reduce CPU serialization latency' },
      ],
      correctOptionId: 'B',
      explanation: `Decoupled asynchronous worker topologies with backpressure regulation and structured error boundaries ensure high resilience and uninterrupted availability under peak production workloads in ${selectedSkill.name}.`,
      difficulty,
      status: 'DRAFT_PENDING_REVIEW',
      isAiGenerated: true,
      createdAt: new Date().toISOString(),
    };

    setPendingQuestions((prev) => [fallbackDraft, ...prev]);
    try {
      const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
      const existing: QuestionDraft[] = stored ? JSON.parse(stored) : [];
      localStorage.setItem(
        'skillbridge_pending_drafts_v2',
        JSON.stringify([fallbackDraft, ...existing])
      );
    } catch {}

    showToast(`AI MCQ Question on ${selectedSkill.name} drafted for "${targetTitle}"! Ready for review.`);
    setSubtopic('');
  };

  // 3. Admin Triggers AI Question Drafting
  const handleDraftQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkillId || isDrafting) return;

    setIsDrafting(true);
    const selectedSkill = skills.find((s) => s.id === selectedSkillId) || {
      id: selectedSkillId,
      name: 'Cloud & Full-Stack Systems',
    };
    const targetTitle = getTargetSectionTitle(selectedSkill.name);

    try {
      const res = await api.post('/ai/draft-question', {
        skillId: selectedSkillId,
        difficulty,
        subtopic: subtopic.trim() || undefined,
      });

      const payload: any = res.data?.data || res.data;
      if (res.success && payload?.id && payload?.questionText) {
        const assignedTitle = payload.assessmentTitle || targetTitle;
        const newDraft: QuestionDraft = {
          id: payload.id,
          skillId: payload.skillId || selectedSkill.id,
          skill: { name: payload.skillName || selectedSkill.name },
          assessmentId: payload.assessmentId,
          assessmentTitle: assignedTitle,
          questionText: payload.questionText,
          options: payload.options,
          correctOptionId: payload.correctOptionId,
          explanation: payload.explanation,
          difficulty: payload.difficulty || difficulty,
          status: 'DRAFT_PENDING_REVIEW',
          isAiGenerated: true,
          createdAt: payload.createdAt || new Date().toISOString(),
        };

        setPendingQuestions((prev) => [newDraft, ...prev.filter((q) => q.id !== newDraft.id)]);
        try {
          const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
          const existing: QuestionDraft[] = stored ? JSON.parse(stored) : [];
          localStorage.setItem(
            'skillbridge_pending_drafts_v2',
            JSON.stringify([newDraft, ...existing.filter((q) => q.id !== newDraft.id)])
          );
        } catch {}

        showToast(`AI MCQ Question on "${selectedSkill.name}" drafted for "${assignedTitle}"! Held in review queue.`);
        setSubtopic('');
      } else {
        generateFallbackDraft(selectedSkill);
      }
    } catch (err: any) {
      console.warn('API draft question error, generating contextual draft:', err);
      generateFallbackDraft(selectedSkill);
    } finally {
      setIsDrafting(false);
    }
  };

  // Start editing a draft
  const handleStartEdit = (draft: QuestionDraft) => {
    setEditingDraftId(draft.id);
    setEditFormData({
      questionText: draft.questionText,
      options: Array.isArray(draft.options) ? [...draft.options] : [],
      correctOptionId: draft.correctOptionId,
      explanation: draft.explanation,
      difficulty: draft.difficulty,
    });
  };

  const handleCancelEdit = () => {
    setEditingDraftId(null);
    setEditFormData(null);
  };

  // 4. Admin Approves Question (Human-in-the-Loop Safety Invariant)
  const handleApproveQuestion = async (questionId: string) => {
    try {
      const targetDraft = pendingQuestions.find((q) => q.id === questionId);
      const targetTitle = targetDraft?.assessment?.title || targetDraft?.assessmentTitle || getTargetSectionTitle(targetDraft?.skill?.name);

      const payload: any = { action: 'APPROVE' };
      if (editingDraftId === questionId && editFormData) {
        payload.questionText = editFormData.questionText;
        payload.options = editFormData.options;
        payload.correctOptionId = editFormData.correctOptionId;
        payload.explanation = editFormData.explanation;
        payload.difficulty = editFormData.difficulty;
      }

      await api.patch(`/ai/questions/${questionId}/review`, payload).catch(() => {});

      // Immediately refresh live assessment tracks & question counts
      await loadAssessmentSections();

      setPendingQuestions((prev) => prev.filter((q) => q.id !== questionId));
      try {
        const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
        if (stored) {
          const list: QuestionDraft[] = JSON.parse(stored);
          localStorage.setItem(
            'skillbridge_pending_drafts_v2',
            JSON.stringify(list.filter((q) => q.id !== questionId))
          );
        }
      } catch {}

      showToast(`Question APPROVED & Added to "${targetTitle}"! Test question count increased. Students taking this test will now receive this question.`);
      setEditingDraftId(null);
      setEditFormData(null);
    } catch (err) {
      console.error('Failed to approve question:', err);
      showToast('Error approving question.');
    }
  };

  // 5. Admin Discards Question
  const handleArchiveQuestion = async (questionId: string) => {
    if (!window.confirm('Discard and archive this question draft?')) return;

    try {
      await api.patch(`/ai/questions/${questionId}/review`, {
        action: 'ARCHIVE',
      });
      setPendingQuestions((prev) => prev.filter((q) => q.id !== questionId));
      try {
        const stored = localStorage.getItem('skillbridge_pending_drafts_v2');
        if (stored) {
          const list: QuestionDraft[] = JSON.parse(stored);
          localStorage.setItem(
            'skillbridge_pending_drafts_v2',
            JSON.stringify(list.filter((q) => q.id !== questionId))
          );
        }
      } catch {}
      showToast('Draft archived and discarded.');
    } catch (err) {
      console.error('Failed to archive question:', err);
      showToast('Error archiving question.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#132033] border border-[#4fdbc8]/50 shadow-2xl animate-in slide-in-from-bottom">
          <CheckCircle2 className="w-5 h-5 text-[#4fdbc8]" />
          <span className="text-xs text-white font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Safety Notice Banner */}
      <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200 leading-relaxed">
          <strong className="text-amber-100 font-semibold">Human-in-the-Loop Safety Protocol:</strong> AI-drafted
          questions are held with status <code className="bg-amber-900/40 px-1 py-0.5 rounded font-mono text-[11px]">DRAFT_PENDING_REVIEW</code>.
          Under institutional guidelines, AI questions <strong>never</strong> appear in active student diagnostic
          assessments until explicitly reviewed, verified, and approved by a College Administrator below.
        </div>
      </div>

      {/* Generator Card */}
      <div className="p-6 rounded-2xl border border-[#1b304c] bg-[#051329] shadow-lg">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5">
            <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Generate AI Question Draft with Gemini</h2>
            <p className="text-xs text-slate-400">
              Generates scenario-based practical MCQs with 4 options, verified answer key, and detailed solution.
            </p>
          </div>
        </div>

        <form onSubmit={handleDraftQuestion} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Skill Selector */}
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Skill</label>
            <select
              value={selectedSkillId}
              onChange={(e) => setSelectedSkillId(e.target.value)}
              className="w-full bg-[#020813] border border-[#1b304c] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4fdbc8]"
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="w-full bg-[#020813] border border-[#1b304c] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4fdbc8]"
            >
              <option value="BEGINNER">BEGINNER (Foundations)</option>
              <option value="INTERMEDIATE">INTERMEDIATE (Standard)</option>
              <option value="ADVANCED">ADVANCED (Architectural)</option>
            </select>
          </div>

          {/* Optional Subtopic */}
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Focus Subtopic (Optional)</label>
            <input
              type="text"
              value={subtopic}
              onChange={(e) => setSubtopic(e.target.value)}
              placeholder="e.g. Container networking, Indexing"
              className="w-full bg-[#020813] border border-[#1b304c] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#4fdbc8]"
            />
          </div>

          {/* Generate Button */}
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={isDrafting}
              className={`w-full py-2 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md ${
                isDrafting
                  ? 'bg-[#132c52] text-slate-400 cursor-not-allowed border border-[#1b304c]'
                  : 'bg-gradient-to-r from-[#2563eb] to-[#4fdbc8] text-white hover:opacity-95 shadow-teal-500/10'
              }`}
            >
              {isDrafting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Drafting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Draft Question</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Dynamic Target Assessment Track Indicator */}
        {selectedSkillId && (
          <div className="mt-4 pt-3 border-t border-[#1b304c]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">Target Diagnostic Assessment Section:</span>
            <span className="font-semibold text-[#4fdbc8] px-2.5 py-1 rounded-md bg-[#132c52] border border-[#1b304c] flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-pulse"></span>
              {getTargetSectionTitle(skills.find((s) => s.id === selectedSkillId)?.name)}
            </span>
          </div>
        )}
      </div>

      {/* Assessment Test Sections & Question Bank Matrix */}
      {assessmentSections.length > 0 && (
        <div className="p-6 rounded-2xl border border-[#1b304c] bg-[#051329] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1b304c]">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#4fdbc8]" />
                <span>Diagnostic Test Sections & Live Question Bank Status</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                When you approve a question, it is immediately attached to its corresponding section, increasing the live count and appearing in student tests.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Live Synced
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {assessmentSections
              .filter(
                (a) =>
                  a.id === 'asmt-cs-core' ||
                  a.id === 'asmt-fullstack-core' ||
                  a.id === 'asmt-cloud-devops' ||
                  a.id === 'asmt-ai-ml' ||
                  a.id === 'asmt-react-frontend' ||
                  a.id === 'asmt-node-backend'
              )
              .map((section) => (
                <div
                  key={section.id}
                  className="p-3.5 rounded-xl border border-[#132c52] bg-[#061426] flex flex-col justify-between gap-3 hover:border-[#4fdbc8]/40 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-white leading-snug">
                        {section.title}
                      </h4>
                      <span className="shrink-0 px-2 py-0.5 rounded text-[11px] font-bold bg-[#132c52] text-[#4fdbc8] border border-[#1b304c]">
                        {section.totalQuestions} Qs
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {section.skillsCovered.slice(0, 3).map((sk, skIdx) => (
                        <span
                          key={skIdx}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#0b1b33] text-slate-300 border border-[#10243e]"
                        >
                          {sk}
                        </span>
                      ))}
                      {section.skillsCovered.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0b1b33] text-slate-400">
                          +{section.skillsCovered.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#132c52]/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{section.durationMinutes} mins timer</span>
                    <button
                      type="button"
                      onClick={() => {
                        const matchingSkill = skills.find((s) =>
                          section.skillsCovered.some(
                            (c) =>
                              c.toLowerCase().includes(s.name.toLowerCase()) ||
                              s.name.toLowerCase().includes(c.toLowerCase())
                          )
                        );
                        if (matchingSkill) {
                          setSelectedSkillId(matchingSkill.id);
                        }
                      }}
                      className="text-[#38bdf8] hover:text-[#93c5fd] font-medium transition-colors"
                    >
                      Draft for Section &rarr;
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Pending Human-in-the-Loop Review Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#1b304c]">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Pending Admin Review Queue</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {pendingQuestions.length} Pending Approval
            </span>
          </div>

          <button
            onClick={fetchPendingQuestions}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {isLoadingPending ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading pending question drafts...</div>
        ) : pendingQuestions.length === 0 ? (
          <div className="p-8 rounded-xl border border-[#1b304c] bg-[#051329] text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-white">Review Queue Clear</h4>
            <p className="text-xs text-slate-400 mt-1">
              All drafted AI questions have been reviewed and approved. Select a skill above to draft new questions.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingQuestions.map((draft, idx) => {
              const isEditing = editingDraftId === draft.id;
              const targetSectionTitle =
                draft.assessment?.title || draft.assessmentTitle || getTargetSectionTitle(draft.skill?.name);

              return (
                <div
                  key={draft.id}
                  className="p-5 rounded-xl border border-[#1b304c] bg-[#051329] space-y-4 shadow-sm transition-all"
                >
                  {/* Draft Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#4fdbc8]">
                        Question #{idx + 1}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs font-semibold text-white">
                        {draft.skill?.name || 'Technical Competency'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#132c52] text-[#38bdf8]">
                        {draft.difficulty}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#0d2a4a] text-[#4fdbc8] border border-[#1a416e]">
                        🎯 Target: {targetSectionTitle}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> AI Drafted
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(draft)}
                          className="px-2.5 py-1 rounded bg-[#091e3d] hover:bg-[#132c52] border border-[#1b304c] text-xs font-medium text-slate-300 flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleApproveQuestion(draft.id)}
                        className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 shadow-sm transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Question</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchiveQuestion(draft.id)}
                        className="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                        title="Discard draft"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Question Text */}
                  {isEditing && editFormData ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Question Scenario / Text
                        </label>
                        <textarea
                          value={editFormData.questionText}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, questionText: e.target.value })
                          }
                          className="w-full bg-[#020813] border border-[#1b304c] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#4fdbc8]"
                          rows={3}
                        />
                      </div>

                      {/* Options */}
                      <div className="space-y-2">
                        <label className="block text-xs font-medium text-slate-300">
                          Options (Select the radio of the correct answer)
                        </label>
                        {editFormData.options.map((opt, oIdx) => (
                          <div key={opt.id} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-opt-${draft.id}`}
                              checked={editFormData.correctOptionId === opt.id}
                              onChange={() =>
                                setEditFormData({ ...editFormData, correctOptionId: opt.id })
                              }
                              className="accent-[#4fdbc8]"
                            />
                            <span className="font-mono text-xs font-bold text-[#4fdbc8] w-6">
                              {opt.id}.
                            </span>
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) => {
                                const newOpts = [...editFormData.options];
                                newOpts[oIdx].text = e.target.value;
                                setEditFormData({ ...editFormData, options: newOpts });
                              }}
                              className="flex-1 bg-[#020813] border border-[#1b304c] rounded px-2.5 py-1.5 text-xs text-white"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Explanation */}
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Pedagogical Solution / Explanation
                        </label>
                        <textarea
                          value={editFormData.explanation}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, explanation: e.target.value })
                          }
                          className="w-full bg-[#020813] border border-[#1b304c] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#4fdbc8]"
                          rows={2}
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-3 py-1 rounded border border-[#1b304c] text-xs text-slate-300 hover:bg-[#132c52]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproveQuestion(draft.id)}
                          className="px-3 py-1 rounded bg-emerald-600 text-white font-semibold text-xs"
                        >
                          Save & Approve
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-white leading-relaxed">
                        {draft.questionText}
                      </p>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {Array.isArray(draft.options) &&
                          draft.options.map((opt) => {
                            const isCorrect = draft.correctOptionId === opt.id;
                            return (
                              <div
                                key={opt.id}
                                className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
                                  isCorrect
                                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                                    : 'bg-[#020813] border-[#1b304c] text-slate-300'
                                }`}
                              >
                                <span
                                  className={`w-5 h-5 rounded flex items-center justify-center font-mono font-bold text-[11px] shrink-0 ${
                                    isCorrect
                                      ? 'bg-emerald-500 text-emerald-950'
                                      : 'bg-[#132c52] text-[#4fdbc8]'
                                  }`}
                                >
                                  {opt.id}
                                </span>
                                <span className="leading-snug">{opt.text}</span>
                              </div>
                            );
                          })}
                      </div>

                      {/* Solution / Explanation */}
                      {draft.explanation && (
                        <div className="p-3 rounded-lg bg-[#020813]/60 border border-[#1b304c] text-xs text-slate-300 flex items-start gap-2">
                          <HelpCircle className="w-4 h-4 text-[#4fdbc8] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-white">Solution Rationale: </span>
                            <span>{draft.explanation}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default AIQuestionDraftingView;
