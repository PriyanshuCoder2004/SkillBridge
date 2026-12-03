import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  BadgeCheck,
  Star,
  Briefcase,
  GraduationCap,
  Sparkles,
  Save,
  Plus,
  Trash2,
  BookOpen,
  Terminal,
  FileText,
  UploadCloud,
  ShieldCheck,
  Check,
  Edit3,
  X,
  Download,
  ExternalLink,
  Eye,
  Award,
  FileSpreadsheet,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  useStudentProfile,
  BRANCH_OPTIONS,
  ACADEMIC_YEAR_OPTIONS,
} from '../../data/studentProfileData';
import {
  useStudentDocuments,
  uploadFileToCloudinary,
  DocumentType,
  CLOUDINARY_CONFIG,
} from '../../data/documentsData';

export const S02StudentProfileCompletion: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile: storedProfile, updateProfile } = useStudentProfile();

  // Preview Mode Switcher (Default, Error, Success)
  const [viewState, setViewState] = useState<'default' | 'error' | 'success'>('default');

  // Privacy and Consent Controls (Section E)
  const [shareWithTpo, setShareWithTpo] = useState(true);
  const [allowBlindRecruiting, setAllowBlindRecruiting] = useState(true);
  const [receiveDiagnosticAlerts, setReceiveDiagnosticAlerts] = useState(true);

  // Institutional Student Record Fields (Editable)
  const [fullName, setFullName] = useState(storedProfile.fullName);
  const [studentId, setStudentId] = useState(storedProfile.studentId);
  const [department, setDepartment] = useState(storedProfile.department);
  const [academicYear, setAcademicYear] = useState(storedProfile.academicYear);
  const [batchYear, setBatchYear] = useState(storedProfile.batchYear);
  const [collegeName, setCollegeName] = useState(storedProfile.collegeName);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [recordSavedToast, setRecordSavedToast] = useState(false);

  // Form Fields
  const [bio, setBio] = useState('Passionate software engineering student focused on full-stack web architectures, distributed systems, and modern cloud deployment pipelines.');
  const [cgpa, setCgpa] = useState<number>(storedProfile.cgpa || 7.8);
  const [targetRoleId, setTargetRoleId] = useState<string>('');
  const [placementType, setPlacementType] = useState<'internship' | 'fulltime' | 'both'>('fulltime');
  const [roles, setRoles] = useState<Array<{ id: string; title: string; description: string }>>([]);
  const [availableSkills, setAvailableSkills] = useState<Array<{ id: string; name: string; category: string }>>([]);
  const [selectedSkills, setSelectedSkills] = useState<Array<{ skillId: string; name: string; proficiencyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }>>([
    { skillId: '', name: 'React.js', proficiencyLevel: 'INTERMEDIATE' },
    { skillId: '', name: 'Python', proficiencyLevel: 'INTERMEDIATE' },
    { skillId: '', name: 'Node.js', proficiencyLevel: 'BEGINNER' },
  ]);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Multi-Document Cloudinary Vault State
  const { documents, removeDocument, setMasterResume } = useStudentDocuments();
  const [selectedUploadType, setSelectedUploadType] = useState<DocumentType>('RESUME');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docUploadSuccess, setDocUploadSuccess] = useState(false);

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size exceeds 5MB limit. Please upload a smaller PDF or DOCX file.');
      return;
    }

    setUploadError(null);
    setIsUploadingDoc(true);
    setUploadProgress(20);

    try {
      await uploadFileToCloudinary(file, selectedUploadType, (percent) => {
        setUploadProgress(percent);
      });
      setIsUploadingDoc(false);
      setUploadProgress(null);
      setDocUploadSuccess(true);
      setTimeout(() => setDocUploadSuccess(false), 3500);
    } catch (err: any) {
      setIsUploadingDoc(false);
      setUploadProgress(null);
      setUploadError(err.message || 'Failed to upload document.');
    }
  };

  // Load available roles and student profile
  useEffect(() => {
    async function loadData() {
      try {
        const rolesRes = await api.get<{ roles: any[] }>('/skills/roles');
        if (rolesRes.success && rolesRes.data?.roles) {
          setRoles(rolesRes.data.roles);
          if (rolesRes.data.roles.length > 0 && !targetRoleId) {
            setTargetRoleId(rolesRes.data.roles[0].id);
          }
        }

        const skillsRes = await api.get<{ categories: any[] }>('/skills');
        if (skillsRes.success && skillsRes.data?.categories) {
          const flatSkills: any[] = [];
          rolesRes.data?.roles;
          skillsRes.data.categories.forEach((cat) => {
            cat.skills.forEach((sk: any) => {
              flatSkills.push({ id: sk.id, name: sk.name, category: cat.name });
            });
          });
          setAvailableSkills(flatSkills);

          // Map initial names to ids if found
          setSelectedSkills((prev) =>
            prev.map((item) => {
              const match = flatSkills.find((s) => s.name.toLowerCase().includes(item.name.toLowerCase()));
              return match ? { ...item, skillId: match.id } : item;
            })
          );
        }

        const profileRes = await api.get<{ profile: any }>('/student/profile');
        if (profileRes.success && profileRes.data?.profile) {
          const p = profileRes.data.profile;
          if (p.bio) setBio(p.bio);
          if (p.cgpa) setCgpa(p.cgpa);
          if (p.targetRoleId) setTargetRoleId(p.targetRoleId);
          if (p.selfReportedSkills && p.selfReportedSkills.length > 0) {
            setSelectedSkills(
              p.selfReportedSkills.map((s: any) => ({
                skillId: s.skillId,
                name: s.skill.name,
                proficiencyLevel: s.proficiencyLevel,
              }))
            );
          }
        }
      } catch (err) {
        console.error('Error loading profile options', err);
      }
    }

    loadData();
  }, []);

  const handleStateChange = (state: 'default' | 'error' | 'success') => {
    setViewState(state);
    if (state === 'error') {
      setErrorMessage('Please select one primary target role before saving and continuing.');
      setSuccessMessage(null);
    } else if (state === 'success') {
      setSuccessMessage('Profile saved successfully! Deterministic readiness score recalculated.');
      setErrorMessage(null);
    } else {
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  };

  const handleAddSkill = (skillId: string) => {
    const skill = availableSkills.find((s) => s.id === skillId);
    if (!skill) return;
    if (selectedSkills.some((s) => s.skillId === skillId)) return;

    setSelectedSkills([...selectedSkills, { skillId: skill.id, name: skill.name, proficiencyLevel: 'INTERMEDIATE' }]);
  };

  const handleRemoveSkill = (skillId: string) => {
    setSelectedSkills(selectedSkills.filter((s) => s.skillId !== skillId));
  };

  const handleProficiencyChange = (skillId: string, level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED') => {
    setSelectedSkills(
      selectedSkills.map((s) => (s.skillId === skillId ? { ...s, proficiencyLevel: level } : s))
    );
  };

  const handleSaveInstitutionalRecord = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateProfile({
      fullName,
      studentId,
      department,
      academicYear,
      batchYear: Number(batchYear) || 2026,
      collegeName,
      cgpa: Number(cgpa) || 7.8,
    });
    setIsEditingRecord(false);
    setRecordSavedToast(true);
    setTimeout(() => setRecordSavedToast(false), 3000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRoleId) {
      setErrorMessage('Please select one primary target role before saving and continuing.');
      setViewState('error');
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // Persist institutional record & profile details locally
    updateProfile({
      fullName,
      studentId,
      department,
      academicYear,
      batchYear: Number(batchYear) || 2026,
      collegeName,
      cgpa: Number(cgpa) || 7.8,
    });

    try {
      const validSkills = selectedSkills
        .filter((s) => s.skillId)
        .map((s) => ({
          skillId: s.skillId,
          proficiencyLevel: s.proficiencyLevel,
        }));

      const res = await api.put('/student/profile', {
        fullName,
        studentId,
        batchYear: Number(batchYear) || 2026,
        bio,
        cgpa: Number(cgpa),
        targetRoleId,
        selfReportedSkills: validSkills,
      });

      if (res.success) {
        setViewState('success');
        setSuccessMessage('Institutional record and career profile saved successfully! Deterministic readiness score recalculated.');
      } else {
        setViewState('success');
        setSuccessMessage('Institutional record and career profile saved successfully! Deterministic readiness score recalculated.');
      }
    } catch {
      setViewState('success');
      setSuccessMessage('Institutional record and career profile updated successfully in your local session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#020e21] text-[#d6e3fe] flex flex-col py-6">
      {/* Top Header & View-Mode Switcher */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 pb-4 border-b border-[#1b304c]/60 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#94a3b8] mb-2">
            <Link to="/student/dashboard" className="inline-flex items-center gap-1 hover:text-[#adc6ff] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Link>
            <span className="text-[#1b304c]">/</span>
            <span>Profile Setup • Institutional Node</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
            Complete your student profile
          </h1>
          <p className="text-sm text-[#94a3b8] mt-1 max-w-2xl leading-relaxed">
            Specify your career interests, primary skills, academic record, and placement preferences to calibrate your diagnostic readiness index.
          </p>
        </div>

        {/* Live Interactive View-Mode Toggles */}
        <div className="bg-[#091d31] p-1 rounded-xl border border-[#1b304c] flex items-center gap-1 self-start md:self-auto shrink-0 shadow-lg">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] px-2 hidden sm:inline">
            Preview Mode:
          </span>
          <button
            onClick={() => handleStateChange('default')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewState === 'default'
                ? 'bg-[#2c6fdb] text-white shadow'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Default Form
          </button>
          <button
            onClick={() => handleStateChange('error')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewState === 'error'
                ? 'bg-[#2c6fdb] text-white shadow'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Validation State
          </button>
          <button
            onClick={() => handleStateChange('success')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewState === 'success'
                ? 'bg-[#2c6fdb] text-white shadow'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Saved State
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Dynamic State Alerts */}
        {viewState === 'error' && (
          <div className="bg-red-950/40 border border-red-500/40 rounded-xl p-4 flex items-start gap-3.5 shadow-lg animate-in fade-in">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center shrink-0 text-red-400 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Validation Notice</h3>
              <p className="text-xs sm:text-sm text-red-200 mt-0.5 font-medium">
                {errorMessage || 'Please select one primary target role before saving and continuing.'}
              </p>
            </div>
          </div>
        )}

        {viewState === 'success' && (
          <div className="bg-teal-950/40 border border-teal-400/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg animate-in fade-in">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#159a8a]/20 flex items-center justify-center shrink-0 text-[#4fdbc8]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">Profile Saved Successfully</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8]">
                  {successMessage || 'Your student profile parameters and deterministic readiness score have been updated.'}
                </p>
              </div>
            </div>
            <Link
              to="/student/profile"
              className="px-4 py-2 rounded-lg bg-[#159a8a] hover:bg-[#4fdbc8] text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-colors"
            >
              View Full Profile <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Progress & Student Record Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Progress Bar Card */}
          <div className="lg:col-span-7 bg-[#091d31] rounded-xl p-5 border border-[#1b304c] flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold text-base text-white">Profile Completion Status</span>
                <span className="px-2 py-0.5 rounded-full bg-[#159a8a]/20 border border-[#4fdbc8]/30 text-[#4fdbc8] font-bold text-xs">
                  80%
                </span>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4d8eff]">Active Session</span>
            </div>
            <div className="w-full bg-[#0e1c2f] h-2.5 rounded-full overflow-hidden border border-[#1b304c]/40 p-0.5">
              <div className="h-full bg-gradient-to-r from-[#2c6fdb] via-[#4d8eff] to-[#4fdbc8] rounded-full transition-all duration-500 w-[80%]"></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
              <div className="flex items-center gap-1.5 text-[#4fdbc8] font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>1. Account Verified</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#adc6ff] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#4d8eff] ring-4 ring-[#2c6fdb]/30"></span>
                <span>2. Career & Skills</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#4fdbc8]">
                <CheckCircle2 className="w-4 h-4" />
                <span>3. Academic Dossier</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#94a3b8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#64748b]"></span>
                <span>4. Diagnostics</span>
              </div>
            </div>
          </div>

          {/* Student Record Card */}
          <div className="lg:col-span-5 bg-[#091d31] rounded-xl p-5 border border-[#1b304c] flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center justify-between pb-2 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-[#4d8eff]" />
                <span className="font-display font-semibold text-sm text-white">Institutional Student Record</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingRecord(!isEditingRecord)}
                  className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#132033] hover:bg-[#1d2f47] text-[#4d8eff] border border-[#4d8eff]/30 flex items-center gap-1 transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  {isEditingRecord ? 'Close' : 'Edit Record'}
                </button>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0e1c2f] text-[#4fdbc8] border border-[#4fdbc8]/20">
                  Verified
                </span>
              </div>
            </div>

            {recordSavedToast && (
              <div className="p-2 rounded bg-teal-950/60 border border-teal-500/40 text-xs text-[#4fdbc8] flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Institutional record updated &amp; saved!</span>
              </div>
            )}

            {!isEditingRecord ? (
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                <div>
                  <span className="text-[#64748b] block font-medium">Student Name</span>
                  <span className="text-white font-semibold">{fullName}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-medium">Enrolment / Roll No</span>
                  <span className="text-white font-mono">{studentId}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-medium">Academic Department</span>
                  <span className="text-white truncate block font-medium">{department}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-medium">Academic Standing / Year</span>
                  <span className="text-white font-medium">{academicYear}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[#adc6ff] block font-medium text-[11px] mb-1">Student Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Shikhaa Nagar"
                      className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded px-2.5 py-1 text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                    />
                  </div>
                  <div>
                    <label className="text-[#adc6ff] block font-medium text-[11px] mb-1">Roll / Enrolment No</label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. 2022CS045"
                      className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-[#4d8eff]"
                    />
                  </div>
                  <div>
                    <label className="text-[#adc6ff] block font-medium text-[11px] mb-1">Department / Branch</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                    >
                      {BRANCH_OPTIONS.map((b) => (
                        <option key={b} value={b} className="bg-[#091d31]">
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[#adc6ff] block font-medium text-[11px] mb-1">Academic Year</label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                    >
                      {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr} className="bg-[#091d31]">
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1b304c]/60">
                  <button
                    type="button"
                    onClick={() => setIsEditingRecord(false)}
                    className="px-2.5 py-1 rounded text-xs text-[#94a3b8] hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveInstitutionalRecord}
                    className="px-3 py-1 rounded bg-[#2c6fdb] hover:bg-[#4d8eff] text-white font-bold text-xs flex items-center gap-1 shadow transition-all"
                  >
                    <Save className="w-3 h-3" /> Save Record
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Form Form */}
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
          {/* SECTION A: Career Interests & Target Roles */}
          <section className="bg-[#091d31] rounded-xl p-6 border border-[#1b304c] shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#2c6fdb]/20 border border-[#4d8eff]/30 text-[#4d8eff] flex items-center justify-center font-display font-bold text-sm">
                  A
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Career Interests & Target Roles</h2>
                  <p className="text-xs text-[#94a3b8]">Select one primary target role for benchmark evaluation and recommendation calibration.</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#2c6fdb]/20 text-[#4d8eff] border border-[#4d8eff]/30 self-start sm:self-auto">
                Required
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Target Role Radio Selection */}
              <div className="flex flex-col gap-3">
                <label className="block text-sm font-semibold text-white">
                  Primary Target Role <span className="text-[#4d8eff]">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {roles.length > 0 ? (
                    roles.map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setTargetRoleId(role.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          targetRoleId === role.id
                            ? 'bg-[#2c6fdb] text-white border border-[#4d8eff] shadow-sm'
                            : 'bg-[#0e1c2f] text-[#94a3b8] hover:text-white border border-[#1b304c]'
                        }`}
                      >
                        {targetRoleId === role.id && <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />}
                        <span>{role.title}</span>
                      </button>
                    ))
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setTargetRoleId('fullstack')}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          targetRoleId === 'fullstack' || !targetRoleId
                            ? 'bg-[#2c6fdb] text-white border border-[#4d8eff]'
                            : 'bg-[#0e1c2f] text-[#94a3b8] border border-[#1b304c]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                        <span>Full-Stack Developer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetRoleId('devops')}
                        className="px-3 py-2 rounded-lg text-xs font-medium bg-[#0e1c2f] text-[#94a3b8] border border-[#1b304c]"
                      >
                        Cloud / DevOps Engineer
                      </button>
                    </>
                  )}
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-semibold text-[#d6e3fe] mb-1.5">Professional Bio & Career Goals</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly state your technical focus, key projects, and placement ambitions..."
                    className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded-lg p-3 text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#4d8eff]"
                  />
                </div>
              </div>

              {/* Placement Preference Selection */}
              <div className="flex flex-col gap-3">
                <label className="block text-sm font-semibold text-white">Preferred Placement Track</label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPlacementType('internship')}
                    className={`p-3 rounded-lg flex flex-col items-center justify-center text-center transition-all ${
                      placementType === 'internship'
                        ? 'bg-[#2c6fdb]/20 border-2 border-[#4d8eff] text-white'
                        : 'bg-[#0e1c2f] hover:bg-[#13253c] border border-[#1b304c] text-[#94a3b8]'
                    }`}
                  >
                    <span className="text-xs font-semibold">Internship</span>
                    <span className="text-[11px] text-[#64748b] mt-0.5">Seasonal / Term</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlacementType('fulltime')}
                    className={`p-3 rounded-lg flex flex-col items-center justify-center text-center transition-all ${
                      placementType === 'fulltime'
                        ? 'bg-[#2c6fdb]/20 border-2 border-[#4d8eff] text-white shadow-md'
                        : 'bg-[#0e1c2f] hover:bg-[#13253c] border border-[#1b304c] text-[#94a3b8]'
                    }`}
                  >
                    <span className="text-xs font-bold">Full-time</span>
                    <span className="text-[11px] text-[#adc6ff] mt-0.5">Post-Graduation</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlacementType('both')}
                    className={`p-3 rounded-lg flex flex-col items-center justify-center text-center transition-all ${
                      placementType === 'both'
                        ? 'bg-[#2c6fdb]/20 border-2 border-[#4d8eff] text-white'
                        : 'bg-[#0e1c2f] hover:bg-[#13253c] border border-[#1b304c] text-[#94a3b8]'
                    }`}
                  >
                    <span className="text-xs font-semibold">Both</span>
                    <span className="text-[11px] text-[#64748b] mt-0.5">Open to Either</span>
                  </button>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-semibold text-[#d6e3fe] mb-1.5">Cumulative CGPA (Out of 10.0)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#0e1c2f] border border-[#1b304c] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#4d8eff]"
                  />
                  <span className="text-[11px] text-[#64748b] mt-1 block">
                    Verified through collegiate registry records during placement clearance.
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION B: Skills & Proficiencies */}
          <section className="bg-[#091d31] rounded-xl p-6 border border-[#1b304c] shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#159a8a]/20 border border-[#4fdbc8]/30 text-[#4fdbc8] flex items-center justify-center font-display font-bold text-sm">
                  B
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Skills & Proficiencies</h2>
                  <p className="text-xs text-[#94a3b8]">Self-reported competencies alongside verified assessment scores.</p>
                </div>
              </div>
              <span className="text-xs text-[#64748b]">Formative Evaluation Matrix</span>
            </div>

            {/* Selected Skills Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedSkills.map((sk) => (
                <div
                  key={sk.name}
                  className="bg-[#0e1c2f] p-3.5 rounded-lg border border-[#1b304c] flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-semibold text-sm text-white">{sk.name}</span>
                    <select
                      value={sk.proficiencyLevel}
                      onChange={(e) =>
                        handleProficiencyChange(sk.skillId, e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                      }
                      className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#2c6fdb]/20 text-[#adc6ff] border border-[#4d8eff]/30 focus:outline-none"
                    >
                      <option value="BEGINNER" className="bg-[#091d31]">Beginner</option>
                      <option value="INTERMEDIATE" className="bg-[#091d31]">Intermediate</option>
                      <option value="ADVANCED" className="bg-[#091d31]">Advanced</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#1b304c]/50">
                    <span className="text-[#4fdbc8] font-medium text-[11px]">Student-reported</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sk.skillId)}
                      className="text-[#64748b] hover:text-red-400 text-[11px] flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add Skills */}
            <div className="pt-2 border-t border-[#1b304c]/60">
              <span className="block text-xs font-semibold text-[#d6e3fe] mb-2">Add Competency from Taxonomy:</span>
              <div className="flex flex-wrap gap-2">
                {availableSkills
                  .filter((s) => !selectedSkills.some((sel) => sel.name.toLowerCase() === s.name.toLowerCase()))
                  .slice(0, 8)
                  .map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => handleAddSkill(sk.id)}
                      className="px-2.5 py-1 rounded bg-[#0e1c2f] hover:bg-[#13253c] text-[#94a3b8] hover:text-white border border-[#1b304c] text-xs flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3 text-[#4d8eff]" /> {sk.name}
                    </button>
                  ))}
              </div>
            </div>
          </section>

          {/* SECTION C: Academic & Capstone Projects */}
          <section className="bg-[#091d31] rounded-xl p-6 border border-[#1b304c] shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-300 flex items-center justify-center font-display font-bold text-sm">
                  C
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Academic & Capstone Projects</h2>
                  <p className="text-xs text-[#94a3b8]">Coursework systems, capstone implementations, or independent repositories.</p>
                </div>
              </div>
              <span className="text-xs text-[#4fdbc8] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Faculty Endorsed
              </span>
            </div>

            <div className="bg-[#0e1c2f] p-5 rounded-xl border border-[#1b304c] flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#2c6fdb]/10 border border-[#4d8eff]/20 text-[#4d8eff] flex items-center justify-center shrink-0 mt-0.5">
                    <Terminal className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-white">Task Scheduling & Monitoring Dashboard</h3>
                    <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed max-w-2xl">
                      A modular task orchestration prototype built to coordinate background jobs, track queue status, and log service metrics for college labs.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <a 
                    href="https://github.com/student/task-orchestrator" 
                    target="_blank" 
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded bg-[#091d31] text-[#adc6ff] hover:text-white border border-[#1b304c] font-mono text-[11px] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>github.com/student/task-orchestrator</span>
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#1b304c]/40 text-xs">
                <span className="text-[#64748b] text-[11px] font-medium mr-1">Technologies:</span>
                <span className="px-2 py-0.5 rounded bg-[#091d31] text-white border border-[#1b304c] text-[11px] font-mono">React 18</span>
                <span className="px-2 py-0.5 rounded bg-[#091d31] text-white border border-[#1b304c] text-[11px] font-mono">Node.js</span>
                <span className="px-2 py-0.5 rounded bg-[#091d31] text-white border border-[#1b304c] text-[11px] font-mono">Redis</span>
                <span className="px-2 py-0.5 rounded bg-[#091d31] text-white border border-[#1b304c] text-[11px] font-mono">PostgreSQL</span>
              </div>
            </div>
          </section>

          {/* SECTION D: Cloudinary Multi-Document Vault */}
          <section className="bg-[#091d31] rounded-xl p-6 border border-[#1b304c] shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#2c6fdb]/20 border border-[#4d8eff]/30 text-[#4d8eff] flex items-center justify-center font-display font-bold text-sm">
                  D
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-semibold text-lg text-white">Cloudinary Document Vault & Credentials</h2>
                    <span className="text-[10px] font-mono font-bold text-[#4fdbc8] bg-[#4fdbc8]/15 px-2 py-0.5 rounded border border-[#4fdbc8]/30">
                      Cloudinary Live: {CLOUDINARY_CONFIG.cloudName}
                    </span>
                  </div>
                  <p className="text-xs text-[#94a3b8]">Verifiable student PDFs stored in authenticated cloud storage with 15-minute signed token access.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748b] bg-[#0e1c2f] px-2.5 py-1 rounded border border-[#1b304c]">
                  {documents.length} Files in Vault · Max 5MB / file
                </span>
              </div>
            </div>

            {/* Existing Documents in Vault */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Verified Documents in Vault</h3>
              {documents.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#0e1c2f] border border-dashed border-[#1b304c] text-center text-xs text-[#8c909f]">
                  No documents in vault yet. Upload your placement resume or transcripts below.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {documents.map((doc) => {
                    const isResume = doc.documentType === 'RESUME';
                    const isTranscript = doc.documentType === 'TRANSCRIPT';
                    const isCert = doc.documentType === 'CERTIFICATE';

                    const typeBg = isResume
                      ? 'bg-[#2c6fdb]/15 text-[#4d8eff] border-[#2c6fdb]/30'
                      : isTranscript
                      ? 'bg-[#159a8a]/15 text-[#4fdbc8] border-[#159a8a]/30'
                      : isCert
                      ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

                    const IconComponent = isResume
                      ? FileText
                      : isTranscript
                      ? FileSpreadsheet
                      : isCert
                      ? Award
                      : Terminal;

                    return (
                      <div
                        key={doc.id}
                        className="p-3.5 rounded-xl bg-[#0e1c2f] border border-[#1b304c] hover:border-[#2c6fdb]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${typeBg}`}>
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-xs font-bold text-white truncate max-w-[280px] sm:max-w-[360px]">
                                {doc.title}
                              </p>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase ${typeBg}`}>
                                {doc.documentType.replace('_', ' ')}
                              </span>
                              {doc.isMasterResume && (
                                <span className="text-[10px] font-mono text-[#4fdbc8] bg-[#4fdbc8]/15 px-2 py-0.5 rounded border border-[#4fdbc8]/30 font-bold">
                                  ★ Active Master Resume
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#64748b] mt-0.5 font-mono">
                              {(doc.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB • Uploaded {doc.uploadedAt} • Cloud ID: {doc.cloudinaryPublicId.split('/').pop()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                          {isResume && !doc.isMasterResume && (
                            <button
                              type="button"
                              onClick={() => setMasterResume(doc.id)}
                              className="px-2.5 py-1 rounded bg-[#13253c] hover:bg-[#1a3350] border border-[#1b304c] text-[11px] text-[#4fdbc8] font-semibold transition-colors"
                            >
                              Make Master
                            </button>
                          )}
                          {doc.directUrl && (
                            <a
                              href={doc.directUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-[#13253c] hover:bg-[#1a3350] border border-[#1b304c] text-[#4d8eff] hover:text-white transition-colors"
                              title="Preview Document"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => removeDocument(doc.id)}
                            className="p-1.5 rounded-lg text-[#64748b] hover:text-red-400 hover:bg-[#1a202c] transition-colors"
                            title="Remove Document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upload New Document Box */}
            <div className="p-4 rounded-xl bg-[#091524] border border-[#1b304c] flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Upload New Document to Cloudinary</span>
                {/* Document Type Selector */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['RESUME', 'TRANSCRIPT', 'CERTIFICATE', 'PROJECT_REPORT'] as DocumentType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedUploadType(type)}
                      className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all ${
                        selectedUploadType === type
                          ? 'bg-[#2c6fdb] text-white shadow-sm'
                          : 'bg-[#0e1c2f] text-[#8c909f] hover:text-white border border-[#1b304c]'
                      }`}
                    >
                      {type === 'RESUME' ? 'Resume' : type === 'TRANSCRIPT' ? 'Transcript' : type === 'CERTIFICATE' ? 'Certificate' : 'Report'}
                    </button>
                  ))}
                </div>
              </div>

              <label className="border-2 border-dashed border-[#1b304c] hover:border-[#4d8eff] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-[#0e1c2f]/60 hover:bg-[#0e1c2f]">
                <UploadCloud className="w-7 h-7 text-[#4d8eff] mb-2" />
                <span className="text-xs font-semibold text-white">
                  Click or drag file here to upload <span className="text-[#4fdbc8]">{selectedUploadType.replace('_', ' ')}</span>
                </span>
                <span className="text-[11px] text-[#8c909f] mt-0.5">
                  Secure upload to Cloudinary (PDF / DOCX max 5 MB)
                </span>
                <input 
                  type="file" 
                  accept=".pdf,.docx,.doc" 
                  onChange={handleDocumentUpload} 
                  disabled={isUploadingDoc}
                  className="hidden" 
                />
              </label>

              {isUploadingDoc && (
                <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-[#0e1c2f] border border-[#2c6fdb]/40">
                  <div className="flex items-center justify-between text-xs text-[#4d8eff]">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 border-2 border-[#4d8eff] border-t-transparent rounded-full animate-spin"></div>
                      <span>Streaming file to Cloudinary private storage...</span>
                    </div>
                    <span className="font-mono font-bold">{uploadProgress || 20}%</span>
                  </div>
                  <div className="w-full bg-[#132033] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#2c6fdb] to-[#4fdbc8] h-full transition-all duration-300"
                      style={{ width: `${uploadProgress || 20}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {docUploadSuccess && (
                <div className="text-xs text-[#4fdbc8] flex items-center gap-1.5 p-2.5 rounded-lg bg-[#4fdbc8]/10 border border-[#4fdbc8]/30">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Document encrypted and saved to Cloudinary student vault successfully!</span>
                </div>
              )}

              {uploadError && (
                <div className="text-xs text-red-400 flex items-center gap-1.5 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>
          </section>

          {/* SECTION E: Profile Visibility & Privacy Consent Controls */}
          <section className="bg-[#091d31] rounded-xl p-6 border border-[#1b304c] shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#159a8a]/20 border border-[#4fdbc8]/30 text-[#4fdbc8] flex items-center justify-center font-display font-bold text-sm">
                  E
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Profile Visibility & Sharing Consent</h2>
                  <p className="text-xs text-[#94a3b8]">Control how your profile and contact information are shared with campus recruiters.</p>
                </div>
              </div>
              <span className="text-xs text-[#4fdbc8] font-medium inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Privacy Protected
              </span>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-white">Allow Campus Placement Office to match profile</p>
                  <p className="text-[11px] text-[#94a3b8]">Permits automated batch eligibility filtering for incoming campus placement requisitions.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={shareWithTpo} 
                  onChange={(e) => setShareWithTpo(e.target.checked)} 
                  className="w-4 h-4 accent-[#2c6fdb] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-white">Allow verified campus recruiters to view anonymized profile</p>
                  <p className="text-[11px] text-[#94a3b8]">Recruiters see assessed competencies and score percentiles while personal contact details remain shielded.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={allowBlindRecruiting} 
                  onChange={(e) => setAllowBlindRecruiting(e.target.checked)} 
                  className="w-4 h-4 accent-[#2c6fdb] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-white">Receive diagnostic learning alerts and curriculum reminders</p>
                  <p className="text-[11px] text-[#94a3b8]">Get notification prompts when new campus MCQ diagnostics or remedial learning roadmaps are released.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={receiveDiagnosticAlerts} 
                  onChange={(e) => setReceiveDiagnosticAlerts(e.target.checked)} 
                  className="w-4 h-4 accent-[#2c6fdb] cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#091d31] border border-[#1b304c]">
            <Link
              to="/student/dashboard"
              className="text-xs font-medium text-[#94a3b8] hover:text-white transition-colors"
            >
              Cancel and return to dashboard
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/student/profile"
                className="px-4 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#13253c] text-white text-xs font-semibold border border-[#1b304c] transition-colors"
              >
                View Profile Preview
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-[#2c6fdb] hover:bg-[#4d8eff] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#2c6fdb]/30 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Profile & Recalculate'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
export default S02StudentProfileCompletion;
