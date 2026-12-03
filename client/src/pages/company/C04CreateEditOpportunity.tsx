import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Layers,
  Sparkles,
  ShieldCheck,
  Save,
  ArrowRight,
  Plus,
  X,
  SlidersHorizontal,
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { getOpportunityById, addOpportunity, updateOpportunity } from '../../data/opportunitiesData';
import { useCompanyProfile } from '../../data/companyProfileData';

const extractStipendNumber = (compStr?: string): string => {
  if (!compStr) return '35,000';
  const match = compStr.match(/[\d,]+/);
  if (match) return match[0];
  const digits = compStr.replace(/\D/g, '');
  if (digits) {
    return Number(digits).toLocaleString('en-IN');
  }
  return '35,000';
};

export const C04CreateEditOpportunity: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: companyProfile } = useCompanyProfile();

  const isEditMode = Boolean(id);
  const existingOpp = id ? getOpportunityById(id) : undefined;

  // State switcher: filled | empty | warning
  const [formState, setFormState] = useState<'filled' | 'empty' | 'warning'>(isEditMode ? 'filled' : 'empty');

  // Form Fields initialized dynamically: blank by default for new opportunity
  const [title, setTitle] = useState(existingOpp?.title || '');
  const [oppType, setOppType] = useState(() => {
    if (!existingOpp) return 'internship';
    const t = existingOpp.type.toLowerCase();
    if (t.includes('intern')) return 'internship';
    if (t.includes('capstone')) return 'capstone';
    return 'full-time';
  });
  const [dept, setDept] = useState('Computer Science & Engineering (CSE)');
  const [mode, setMode] = useState(existingOpp?.mode || 'Hybrid');
  const [stipend, setStipend] = useState(existingOpp ? extractStipendNumber(existingOpp.compensation) : '');
  const [deadline, setDeadline] = useState(existingOpp?.deadline || '');
  const [cgpa, setCgpa] = useState('7.0');
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [summary, setSummary] = useState(existingOpp?.description || '');
  const [responsibilities, setResponsibilities] = useState(
    existingOpp ? 'Develop and maintain software services and workflows.' : ''
  );

  const [skills, setSkills] = useState<string[]>(
    existingOpp?.skills && existingOpp.skills.length > 0 ? existingOpp.skills : []
  );
  const [newSkillInput, setNewSkillInput] = useState('');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Synchronize form state when existingOpp or id changes
  useEffect(() => {
    if (existingOpp) {
      setTitle(existingOpp.title);
      setStipend(extractStipendNumber(existingOpp.compensation));
      setDeadline(existingOpp.deadline);
      setMode(existingOpp.mode || 'Hybrid');
      const t = existingOpp.type.toLowerCase();
      setOppType(t.includes('intern') ? 'internship' : t.includes('capstone') ? 'capstone' : 'full-time');
      setSummary(existingOpp.description || '');
      if (existingOpp.skills && existingOpp.skills.length > 0) {
        setSkills(existingOpp.skills);
      }
    }
  }, [id, existingOpp?.id]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    if (skills.includes(newSkillInput.trim())) {
      triggerToast(`Skill "${newSkillInput.trim()}" is already added.`);
      return;
    }
    setSkills([...skills, newSkillInput.trim()]);
    setNewSkillInput('');
    triggerToast('Added skill to requirements.');
  };

  const handleRemoveSkill = (s: string) => {
    setSkills(skills.filter(x => x !== s));
  };

  const applyReviewState = (st: 'filled' | 'empty' | 'warning') => {
    setFormState(st);
    if (st === 'filled') {
      if (existingOpp) {
        setTitle(existingOpp.title);
        setStipend(extractStipendNumber(existingOpp.compensation));
        setCgpa('7.0');
        setDeadline(existingOpp.deadline);
        setMode(existingOpp.mode || 'Hybrid');
        setSummary(existingOpp.description || '');
        setSkills(existingOpp.skills || ['React.js', 'Node.js', 'PostgreSQL']);
      } else {
        setTitle('Junior Full-Stack Software Engineer (Intern to Associate)');
        setStipend('35,000');
        setCgpa('7.0');
      }
      triggerToast('Restored standard filled preview template.');
    } else if (st === 'empty') {
      setTitle('');
      setStipend('');
      setSummary('');
      setResponsibilities('');
      triggerToast('Switched to blank form state.');
    } else if (st === 'warning') {
      setCgpa('8.5');
      triggerToast('Simulating curriculum compliance alert (High CGPA cutoff).');
    }
  };

  const handleSave = async (asDraft = false) => {
    setIsSubmitting(true);
    const cleanNum = extractStipendNumber(stipend);
    const formattedCompensation = `₹${cleanNum} / mo`;

    const mappedType =
      oppType === 'internship'
        ? 'Campus Internship · 6 Months'
        : oppType === 'capstone'
        ? 'Sponsored Capstone · 4 Months'
        : 'Graduate Full-Time · 12 Months';

    const targetId = existingOpp?.id || id;

    try {
      if (targetId) {
        updateOpportunity(targetId, {
          title,
          type: mappedType,
          mode,
          deadline,
          compensation: formattedCompensation,
          skills,
          description: summary || 'Campus recruitment requisition posted via company portal.',
        });
      } else {
        addOpportunity({
          title: title || 'Campus Software Engineering Requisition',
          companyName: companyProfile.companyName || 'DataScale Systems',
          companyInitials: (companyProfile.companyName || 'DS').slice(0, 2).toUpperCase(),
          type: mappedType,
          mode,
          location: companyProfile.location || 'Bangalore / Campus Node',
          deadline: deadline || 'Nov 30, 2026',
          compensation: formattedCompensation,
          skills: skills.length > 0 ? skills : ['React.js', 'Node.js', 'SQL'],
          description: summary || 'Campus recruitment requisition posted via company portal.',
          status: 'PENDING',
          statusLabel: 'Pending TPO Review',
          dept,
          cgpaCutoff: parseFloat(cgpa) || 7.0,
        });
      }

      await apiClient.post('/opportunities', {
        title,
        description: summary,
        type: oppType.toUpperCase(),
        mode,
        stipend: cleanNum ? parseInt(cleanNum.replace(/,/g, ''), 10) : 0,
        deadline,
        minCgpa: parseFloat(cgpa) || 7.0,
        allowedDepartments: ['CSE', 'IT'],
        skills,
      }).catch(err => console.log('API opportunity post err:', err));

      triggerToast(
        asDraft
          ? 'Opportunity changes saved as draft successfully!'
          : isEditMode
          ? 'Opportunity updated successfully and synchronized across all dashboards!'
          : 'Opportunity submitted and synchronized across all dashboards!'
      );

      setTimeout(() => {
        navigate('/company/opportunities');
      }, 700);
    } catch (e) {
      console.log('Opportunity submission:', e);
      triggerToast('Error saving opportunity.');
    } finally {
      setIsSubmitting(false);
      setShowReviewModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* State Switcher Top Ribbon */}
      <div className="w-full bg-[#020e21]/80 backdrop-blur-md border-b border-[#1b304c] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-secondary" />
            <span className="text-xs uppercase tracking-wider text-[#c2c6d6] font-bold">
              Review Form State:
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => applyReviewState('filled')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                formState === 'filled'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Standard Filled Preview
            </button>
            <button
              onClick={() => applyReviewState('empty')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                formState === 'empty'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Blank Form State
            </button>
            <button
              onClick={() => applyReviewState('warning')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                formState === 'warning'
                  ? 'bg-amber-500 text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Policy Warning State
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/company/dashboard" className="hover:text-primary transition-colors">
              Company Portal
            </Link>
            <span>›</span>
            <Link to="/company/opportunities" className="hover:text-primary transition-colors">
              Opportunities
            </Link>
            <span>›</span>
            <span className="text-white font-medium">
              {id ? 'Edit Opportunity' : 'Create New Opportunity'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5 transition-all shadow-sm"
              title="Save current changes as draft"
            >
              <Save className="w-3.5 h-3.5 text-[#4fdbc8]" />
              <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="px-5 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <span>{isEditMode ? 'Save & Update Opportunity' : 'Submit for College Review'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Warning Banner if formState === 'warning' */}
        {formState === 'warning' && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="block text-sm font-bold text-white">
                Placement Policy Advisory Notice
              </strong>
              CGPA cutoffs above 8.0 require departmental dean justification per Sagar Institute Of Science & Technology campus recruitment bylaws.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: The Creation Form (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Basic Information */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-[#1b304c]/60 text-primary">
                <Briefcase className="w-5 h-5" />
                <h2 className="text-base font-bold text-white font-display">
                  1. Opportunity Title &amp; Employment Classification
                </h2>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Job / Internship Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g., Junior Full-Stack Software Engineer"
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'internship', label: 'Campus Internship', sub: '6-Month Term' },
                    { id: 'full-time', label: 'Graduate Full-Time', sub: 'Class of 2026' },
                    { id: 'capstone', label: 'Sponsored Capstone', sub: 'Academic Co-op' },
                  ].map(t => (
                    <label
                      key={t.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        oppType === t.id
                          ? 'border-primary bg-primary/10 text-white'
                          : 'border-[#1b304c] bg-[#020e21] text-[#c2c6d6] hover:bg-[#18283e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="oppType"
                        value={t.id}
                        checked={oppType === t.id}
                        onChange={() => setOppType(t.id)}
                        className="sr-only"
                      />
                      <span className="font-bold block text-xs">{t.label}</span>
                      <span className="text-[11px] text-[#8c909f]">{t.sub}</span>
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Target Collegiate Department <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={dept}
                      onChange={e => setDept(e.target.value)}
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
                    >
                      <option>Computer Science &amp; Engineering (CSE)</option>
                      <option>Information Technology (IT)</option>
                      <option>AI &amp; Data Science</option>
                      <option>Electronics &amp; Communication (ECE)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Work Location &amp; Mode <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={mode}
                      onChange={e => setMode(e.target.value)}
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
                    >
                      <option>Hybrid · On-Campus Lab / Remote</option>
                      <option>On-Campus Recruitment Drive</option>
                      <option>Remote Co-Op</option>
                      <option>Bangalore Engineering Hub</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Monthly Stipend / Compensation (₹) <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={stipend}
                      onChange={e => setStipend(e.target.value)}
                      placeholder="e.g. 35,000"
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Application Deadline Date <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={e => setDeadline(e.target.value)}
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Academic Eligibility Gate (Gate 1) */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-[#1b304c]/60 text-secondary">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="text-base font-bold text-white font-display">
                  2. Academic Eligibility Gate Rules (Gate 1)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Minimum Cumulative GPA Cutoff (out of 10.0) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="5.0"
                    max="10.0"
                    value={cgpa}
                    onChange={e => setCgpa(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                  <span className="text-[11px] text-[#8c909f] mt-1 block">
                    Campus placement standard: 7.0 / 10.0
                  </span>
                </div>

                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Permitted Active Backlogs <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={maxBacklogs}
                    onChange={e => setMaxBacklogs(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
                  >
                    <option value="0">0 Active Backlogs (Strict Zero)</option>
                    <option value="1">Up to 1 Backlog permitted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Assessed Skills & Competency Benchmarks (Gate 2) */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b304c]/60 text-primary">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5" />
                  <h2 className="text-base font-bold text-white font-display">
                    3. Required Skills &amp; Benchmark Thresholds (Gate 2)
                  </h2>
                </div>
                <span className="text-xs text-[#8c909f] font-mono">Weighted Match Engine</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-2 mb-3">
                  {skills.map(sk => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#020e21] text-primary border border-primary/30 font-medium"
                    >
                      <span>{sk}</span>
                      <button
                        onClick={() => handleRemoveSkill(sk)}
                        className="hover:text-red-400 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSkillInput}
                    onChange={e => setNewSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                    placeholder="Add skill (e.g., TypeScript, Redis, Python)..."
                    className="flex-1 h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={handleAddSkill}
                    className="px-3.5 py-2 rounded bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Section 4: Role Overview & Responsibilities */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-[#1b304c]/60 text-primary">
                <Layers className="w-5 h-5" />
                <h2 className="text-base font-bold text-white font-display">
                  4. Role Description &amp; Responsibilities
                </h2>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Project Overview &amp; Charter <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={e => setSummary(e.target.value)}
                    className="w-full p-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs leading-relaxed resize-none focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Core Technical Responsibilities <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={responsibilities}
                    onChange={e => setResponsibilities(e.target.value)}
                    className="w-full p-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs leading-relaxed resize-none focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-[#1b304c] flex-wrap gap-3">
              <Link
                to="/company/opportunities"
                className="px-4 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold border border-[#1b304c] transition-colors"
              >
                Cancel &amp; Return
              </Link>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5 transition-all shadow-sm"
                  title="Save current changes as draft"
                >
                  <Save className="w-3.5 h-3.5 text-[#4fdbc8]" />
                  <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewModal(true)}
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  <span>{isEditMode ? 'Save & Update Opportunity' : 'Submit for College Review'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Opportunity Preview Card (4 cols) */}
          <div className="lg:col-span-4 sticky top-28 space-y-4">
            <div className="bg-[#132033] rounded-xl p-6 shadow-xl border border-[#1b304c]">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1b304c]/60">
                <span className="text-xs uppercase tracking-wider text-secondary font-mono font-bold">
                  Live Posting Preview
                </span>
                <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-mono">
                  Real-Time Sync
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-bold text-white font-display">
                  {title || 'Untitled Campus Opportunity'}
                </h3>
                <span className="inline-block px-2 py-0.5 rounded bg-[#020e21] text-primary text-[11px] font-mono border border-primary/20">
                  {dept}
                </span>

                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-2 text-xs">
                  <div className="flex justify-between pb-1 border-b border-[#1b304c]/60">
                    <span className="text-[#8c909f]">Stipend:</span>
                    <span className="text-secondary font-bold font-mono">
                      {stipend?.startsWith('₹') ? stipend : `₹${stipend || '0'}`} / mo
                    </span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-[#1b304c]/60">
                    <span className="text-[#8c909f]">Work Mode:</span>
                    <span className="text-white truncate max-w-[140px]">{mode}</span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-[#1b304c]/60">
                    <span className="text-[#8c909f]">Min CGPA Gate:</span>
                    <span className="text-white font-mono font-bold">{cgpa} / 10.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8c909f]">Deadline:</span>
                    <span className="text-white font-mono">{deadline}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-[11px] font-bold text-[#8c909f] uppercase block mb-1.5 font-mono">
                    Required Assessed Skills ({skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map(sk => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#c2c6d6] text-[11px]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-xl p-6 max-w-md w-full border border-[#1b304c] shadow-2xl space-y-4">
            <div className="flex items-start gap-3 text-secondary">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  {isEditMode ? 'Save Changes to Opportunity' : 'Submit for College Review (Simulated)'}
                </h3>
                <p className="text-xs text-[#c2c6d6] mt-1">
                  {isEditMode ? (
                    <>
                      Saving changes for <strong className="text-white">{title}</strong> will update this listing and reflect across all student and company portals.
                    </>
                  ) : (
                    <>
                      Submitting posting <strong className="text-white">{title}</strong> moves status to 'Pending College Review'.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 rounded bg-[#0e1c2f] text-white text-xs font-semibold hover:bg-[#1d2a3e]"
              >
                Keep Editing
              </button>
              <button
                onClick={() => handleSave(false)}
                disabled={isSubmitting}
                className="px-4 py-2 rounded bg-primary text-black text-xs font-bold hover:bg-[#8eb3ff]"
              >
                {isSubmitting ? 'Saving...' : isEditMode ? 'Confirm & Save Changes' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
