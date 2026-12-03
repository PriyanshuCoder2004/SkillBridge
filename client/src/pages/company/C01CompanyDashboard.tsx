import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  Briefcase,
  Users,
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Lock,
  X,
  User,
  Check,
  AlertCircle,
  FileText,
  MapPin,
  Sparkles,
  Info,
  HelpCircle,
  Edit3,
  Save,
  ExternalLink,
  GraduationCap
} from 'lucide-react';
import { useCompanyProfile } from '../../data/companyProfileData';
import { useStudentProfile } from '../../data/studentProfileData';
import { useOpportunities, Opportunity, updateOpportunity } from '../../data/opportunitiesData';
import { useApplications, ApplicationItem } from '../../data/applicationsData';
import { useCollaborationPrograms } from '../../data/collaborationData';

type PreviewMode = 'active' | 'pending' | 'action_req' | 'empty';
type CandidateFilter = 'all' | 'under_review' | 'interview' | 'shortlisted';

interface CandidateDisplay {
  id: string;
  appRef: string;
  name: string;
  initials: string;
  code: string;
  department: string;
  cohort: string;
  cgpa: number;
  college: string;
  role: string;
  appliedDate: string;
  note: string;
  status: string;
  statusDetail: string;
  category: 'interview' | 'under_review' | 'shortlisted';
  matchScore: number;
  resumeAttached: string;
  originalApp: ApplicationItem;
}

export const C01CompanyDashboard: React.FC = () => {
  const { user } = useAuth();
  const { profile: companyProfile, updateProfile } = useCompanyProfile();
  const { profile: studentProfile } = useStudentProfile();
  const { opportunities, createOpportunity } = useOpportunities();
  const { applications, addOrUpdate } = useApplications();
  const { eois: collabEOIs, updateEOIStatus } = useCollaborationPrograms();

  const recruiterName = companyProfile.recruiterName || user?.companyProfile?.recruiterName || 'Sarah Jenkins';
  const companyName = companyProfile.companyName || user?.companyProfile?.companyName || 'DataScale Systems';
  const companyIndustry = companyProfile.industry || 'Enterprise Cloud & Data Telemetry';
  const companyLocation = companyProfile.location || 'Boston, MA & Bangalore Hub';

  // Preview Mode Switcher
  const [previewMode, setPreviewMode] = useState<PreviewMode>('active');
  const [candidateFilter, setCandidateFilter] = useState<CandidateFilter>('all');
  const [opportunityScope, setOpportunityScope] = useState<'all' | 'company'>('all');

  // Modals
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateDisplay | null>(null);

  // New posting form states - empty by default for fresh post creation
  const [jobTitle, setJobTitle] = useState('');
  const [engagementType, setEngagementType] = useState('Campus Internship · 6 Months');
  const [compensation, setCompensation] = useState('');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [deadline, setDeadline] = useState('');
  const [postSuccessNotice, setPostSuccessNotice] = useState<string | null>(null);
  const [collabSuccessNotice, setCollabSuccessNotice] = useState<string | null>(null);
  const [postSkills, setPostSkills] = useState<string[]>(['React.js', 'Node.js']);
  const [skillInput, setSkillInput] = useState('');

  // Quick edit profile form states
  const [editCompanyName, setEditCompanyName] = useState(companyName);
  const [editRecruiterName, setEditRecruiterName] = useState(recruiterName);
  const [editIndustry, setEditIndustry] = useState(companyIndustry);
  const [editLocation, setEditLocation] = useState(companyLocation);
  const [profileSuccessNotice, setProfileSuccessNotice] = useState(false);

  // Opportunities for this company vs all campus opportunities
  const myCompanyOpportunities = opportunities.filter((o) =>
    o.companyName.toLowerCase().includes(companyName.toLowerCase()) ||
    companyName.toLowerCase().includes(o.companyName.toLowerCase())
  );

  const displayOpportunities =
    opportunityScope === 'company' && myCompanyOpportunities.length > 0
      ? myCompanyOpportunities
      : opportunities;

  // Institutional cohort applicants data with Shikhaa Nagar as primary active student
  const cohortApplicantMeta = [
    {
      name: studentProfile.fullName || 'Shikhaa Nagar',
      code: studentProfile.studentId || '2022CS045',
      department: studentProfile.department || 'Computer Science & Engineering',
      cohort: studentProfile.academicYear || '3rd Year (B.Tech)',
      cgpa: studentProfile.cgpa || 7.8,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'shikhaa_nagar_placement_resume.pdf',
    },
    {
      name: 'Priya Sharma',
      code: '2022CS108',
      department: 'Computer Science & Engineering',
      cohort: '4th Year (B.Tech)',
      cgpa: 8.2,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'priya_sharma_academic_cv.pdf',
    },
    {
      name: 'Rohan Verma',
      code: '2022IT061',
      department: 'Information Technology',
      cohort: '3rd Year (B.Tech)',
      cgpa: 7.4,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'rohan_verma_portfolio_resume.pdf',
    },
    {
      name: 'Ananya Iyer',
      code: '2022CS119',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year (B.Tech)',
      cgpa: 7.1,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'ananya_iyer_resume_final.pdf',
    },
    {
      name: 'Vikram Joshi',
      code: '2022AI034',
      department: 'Artificial Intelligence & Data Science',
      cohort: '4th Year (B.Tech)',
      cgpa: 8.0,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'vikram_joshi_data_cv.pdf',
    },
    {
      name: 'Kavita Rao',
      code: '2022EC055',
      department: 'Electronics & Communication Engineering',
      cohort: '4th Year (B.Tech)',
      cgpa: 7.9,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'kavita_rao_engineering_resume.pdf',
    },
    {
      name: 'Aarav Patel',
      code: '2022CS012',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year (B.Tech)',
      cgpa: 7.6,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'aarav_patel_robotics_cv.pdf',
    },
    {
      name: 'Sneha Kulkarni',
      code: '2022IT044',
      department: 'Information Technology',
      cohort: '4th Year (B.Tech)',
      cgpa: 8.1,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'sneha_kulkarni_telemetry_cv.pdf',
    },
    {
      name: 'Neha Gupta',
      code: '2022CS088',
      department: 'Computer Science & Engineering',
      cohort: '4th Year (B.Tech)',
      cgpa: 8.5,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'neha_gupta_quant_ai_resume.pdf',
    },
    {
      name: 'Rahul Deshmukh',
      code: '2022CS142',
      department: 'Computer Science & Engineering',
      cohort: '3rd Year (B.Tech)',
      cgpa: 7.5,
      college: studentProfile.collegeName || 'Sagar Institute Of Science & Technology',
      resume: 'rahul_deshmukh_fullstack_cv.pdf',
    },
  ];

  const companyPrefix = (companyName.replace(/[^A-Za-z]/g, '').slice(0, 2) || 'DS').toUpperCase();

  // Derive candidate applications from real applications store with clean institutional sync
  const candidates: CandidateDisplay[] = applications.map((app, index) => {
    const meta = cohortApplicantMeta[index % cohortApplicantMeta.length];
    const name = app.studentName || meta.name;
    const code = app.studentRoll || meta.code;
    const department = app.studentDept || meta.department;
    const cgpa = app.studentCgpa || meta.cgpa;
    const initials = name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    // Map status category cleanly:
    const isInterview = app.status === 'INTERVIEW';
    const isShortlisted = app.statusLabel?.toLowerCase().includes('shortlist');
    const category: 'interview' | 'under_review' | 'shortlisted' =
      isInterview ? 'interview' : isShortlisted ? 'shortlisted' : 'under_review';

    const statusTitle =
      isInterview
        ? 'Interview Scheduled'
        : isShortlisted
          ? 'Shortlisted'
          : 'Under Review';

    // Format clear, consistent status detail without messy overlong strings
    const statusDetail = isInterview
      ? (app.interviewDetails ? `Round: ${app.interviewDetails.date} · CS Lab 4B` : 'Interview Round Confirmed')
      : isShortlisted
        ? 'Priority Dossier Shortlisted'
        : 'Dossier Under Technical Review';

    // Map role consistently to the company's active opportunities or realistic role titles
    const assignedOpp = displayOpportunities[index % displayOpportunities.length];
    const candidateRole = assignedOpp ? assignedOpp.title : 'Junior Full-Stack Software Engineer (Intern to Associate)';
    const refCode = `SB-2026-${companyPrefix}-${String(921 + index).padStart(4, '0')}`;

    return {
      id: app.id,
      appRef: refCode,
      name,
      initials,
      code: meta.code,
      department: meta.department,
      cohort: meta.cohort,
      cgpa: meta.cgpa,
      college: meta.college,
      role: candidateRole,
      appliedDate: app.appliedDate || `Oct 0${Math.min(9, index * 3 + 2)}, 2026`,
      note: app.sharedSummary || 'Consented profile attributes and placement resume attached',
      status: statusTitle,
      statusDetail,
      category,
      matchScore: app.matchScore || (86 - index * 3),
      resumeAttached:
        index === 0 && app.resumeAttached && !app.resumeAttached.toLowerCase().includes('aarav')
          ? app.resumeAttached
          : meta.resume,
      originalApp: app,
    };
  });

  const filteredCandidates = candidates.filter((c) => {
    if (candidateFilter === 'all') return true;
    return c.category === candidateFilter;
  });

  const interviewCandidates = candidates.filter((c) => c.category === 'interview');
  const underReviewCandidates = candidates.filter((c) => c.category === 'under_review');
  const shortlistedCandidates = candidates.filter((c) => c.category === 'shortlisted');
  const underReviewCount = underReviewCandidates.length;
  const shortlistedCount = shortlistedCandidates.length;

  const companyCollabEOIs = collabEOIs.filter(
    (e) =>
      e.companyName.toLowerCase().includes(companyName.toLowerCase()) ||
      companyName.toLowerCase().includes(e.companyName.toLowerCase())
  );

  const handlePostOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;

    const formattedComp = compensation.trim()
      ? compensation.trim().startsWith('₹')
        ? compensation.trim()
        : `₹${compensation.trim()} / mo`
      : '₹35,000 / mo';

    createOpportunity({
      title: jobTitle.trim(),
      companyName,
      companyInitials: (companyName.replace(/[^A-Za-z]/g, '').slice(0, 2) || 'DS').toUpperCase(),
      type: engagementType,
      deadline: deadline || 'Nov 30, 2026',
      mode: workMode,
      compensation: formattedComp,
      location: companyLocation,
      skills: postSkills.length > 0 ? postSkills : ['Full-Stack Development', 'Problem Solving'],
      description: 'Active campus hiring requisition created via Employer Recruitment Portal.',
      status: 'PENDING',
      statusLabel: 'Pending TPO Review',
    });

    setIsPostModalOpen(false);
    const createdTitle = jobTitle.trim();
    setJobTitle('');
    setCompensation('');
    setDeadline('');
    setPostSkills(['React.js', 'Node.js']);
    setSkillInput('');
    setPostSuccessNotice(createdTitle);
    setTimeout(() => setPostSuccessNotice(null), 8000);
  };

  const handleSaveProfileQuickly = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      companyName: editCompanyName,
      recruiterName: editRecruiterName,
      industry: editIndustry,
      location: editLocation,
    });
    setIsEditProfileOpen(false);
    setProfileSuccessNotice(true);
    setTimeout(() => setProfileSuccessNotice(false), 4000);
  };

  const handleAdvanceToInterview = (candidate: CandidateDisplay) => {
    addOrUpdate({
      ...candidate.originalApp,
      status: 'INTERVIEW',
      statusLabel: 'Interview Scheduled',
      interviewDetails: {
        date: 'Tomorrow',
        time: '02:30 PM IST',
        location: 'CS Lab 4B (SISTec Tech Wing) / Video Node',
      },
    });
    setSelectedCandidate(null);
  };

  const handleAdvanceToShortlist = (candidate: CandidateDisplay) => {
    addOrUpdate({
      ...candidate.originalApp,
      status: 'UNDER_REVIEW',
      statusLabel: 'Shortlisted',
    });
    setSelectedCandidate(null);
  };

  const handleAdvanceToUnderReview = (candidate: CandidateDisplay) => {
    addOrUpdate({
      ...candidate.originalApp,
      status: 'UNDER_REVIEW',
      statusLabel: 'Under Review',
    });
    setSelectedCandidate(null);
  };

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col font-sans">
      {/* Interactive Simulator Bar */}
      <div className="w-full bg-[#020e21] border-b border-[#132033] px-4 sm:px-6 lg:px-8 py-2.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-pulse"></span>
            <span className="text-[11px] uppercase tracking-wider text-[#c2c6d6] font-bold">
              Company Portal Environment:
            </span>
            <span className="text-xs text-[#4fdbc8] font-semibold">
              {previewMode === 'active' && 'Active Recruitment Workspace'}
              {previewMode === 'pending' && 'Pending Verification Standing'}
              {previewMode === 'action_req' && 'Profile Action Required'}
              {previewMode === 'empty' && 'Empty State Simulation'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#132033] border border-[#1d2a3e]">
            <button
              type="button"
              onClick={() => setPreviewMode('active')}
              className={`px-3 py-1 rounded text-xs transition-all ${previewMode === 'active'
                ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
                }`}
            >
              Active View
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('pending')}
              className={`px-3 py-1 rounded text-xs transition-all ${previewMode === 'pending'
                ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
                }`}
            >
              Pending
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('action_req')}
              className={`px-3 py-1 rounded text-xs transition-all ${previewMode === 'action_req'
                ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
                }`}
            >
              Action Req
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('empty')}
              className={`px-3 py-1 rounded text-xs transition-all ${previewMode === 'empty'
                ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                : 'text-[#c2c6d6] hover:text-white'
                }`}
            >
              Empty State
            </button>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[#c2c6d6] text-xs">
            <ShieldCheck className="w-4 h-4 text-[#cebdff]" />
            <span>Single-Campus Sandbox · SISTec Placement Board</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 flex-1">
        {/* Success Notifications */}
        {postSuccessNotice && (
          <div className="p-4 rounded-xl bg-[#0e2749] border border-[#1d4ed8]/50 text-white text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#4fdbc8] mt-0.5" />
              <div>
                <span className="font-bold text-white block">
                  Opportunity "{postSuccessNotice}" Successfully Created!
                </span>
                <span className="text-xs text-[#c2c6d6]">
                  Status: <strong className="text-amber-300">Pending College Admin Verification</strong>. Once approved in the Placement Governance queue, it will be published live to students in real-time.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              <Link
                to="/admin/opportunities"
                className="px-3 py-1.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] font-bold text-xs transition-colors whitespace-nowrap"
              >
                Go to Admin Approval →
              </Link>
              <button onClick={() => setPostSuccessNotice(null)} className="text-[#8c909f] hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {profileSuccessNotice && (
          <div className="p-3.5 rounded-xl bg-teal-950/60 border border-teal-500/40 text-[#4fdbc8] text-xs flex items-center justify-between shadow-lg animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-medium text-white">
                Company profile updated &amp; synchronized across all dashboards!
              </span>
            </div>
            <button onClick={() => setProfileSuccessNotice(false)} className="text-[#4fdbc8] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {collabSuccessNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between shadow-lg animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="font-medium text-white">
                {collabSuccessNotice}
              </span>
            </div>
            <button onClick={() => setCollabSuccessNotice(null)} className="text-emerald-300 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section 1: Greeting & Master Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display">
                Welcome back, {recruiterName}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] text-[10px] uppercase font-bold tracking-wider border border-[#04b4a2]/30">
                Verified Recruiter
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditCompanyName(companyName);
                  setEditRecruiterName(recruiterName);
                  setEditIndustry(companyIndustry);
                  setEditLocation(companyLocation);
                  setIsEditProfileOpen(true);
                }}
                className="p-1 rounded bg-[#132033] hover:bg-[#1d2f47] text-[#4d8eff] border border-[#4d8eff]/30 transition-colors"
                title="Edit Recruiter & Company Details"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              <strong className="text-white">{companyName}</strong> · {companyIndustry} · {companyLocation}
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            <Link
              to="/company/opportunities/create"
              className="px-4 py-2.5 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] transition-all text-[#00285d] text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg hover:shadow-[#4d8eff]/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post an Opportunity</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-[#132033] hover:bg-[#1d2a3e] transition-all text-[#adc6ff] hover:text-white text-xs sm:text-sm font-medium flex items-center gap-1.5 border border-[#1b304c]"
              title="Quickly post a new role via quick form"
            >
              <Plus className="w-3.5 h-3.5 text-[#4fdbc8]" />
              <span>Quick Post</span>
            </button>

            <Link
              to="/company/applicants"
              className="px-4 py-2.5 rounded-xl bg-[#1d2a3e] hover:bg-[#28354a] transition-all text-white text-xs sm:text-sm font-medium flex items-center gap-2 border border-[#132033]"
            >
              <Users className="w-4 h-4 text-[#adc6ff]" />
              <span>View Applicants ({candidates.length})</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setEditCompanyName(companyName);
                setEditRecruiterName(recruiterName);
                setEditIndustry(companyIndustry);
                setEditLocation(companyLocation);
                setIsEditProfileOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs sm:text-sm transition-all flex items-center gap-2 border border-[#1d2a3e]"
            >
              <Building2 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>

        {/* Section 2: Verification Status Banner */}
        <div className="rounded-xl p-4 sm:p-5 bg-[#0e1c2f] border border-[#1d2a3e] shadow-sm">
          {previewMode === 'active' && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#4fdbc8]/15 border border-[#4fdbc8]/30 flex items-center justify-center shrink-0 text-[#4fdbc8]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base text-white font-bold">
                      Institutional Employer Status: Verified &amp; Approved
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#4fdbc8]/10 text-[#4fdbc8] text-xs font-semibold flex items-center gap-1.5 border border-[#4fdbc8]/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8]"></span>
                      Active Campus Drive
                    </span>
                  </div>
                  <p className="text-xs text-[#c2c6d6] mt-1 max-w-4xl">
                    Authorized campus recruitment partner for Sagar Institute Of Science & Technology Fall 2026 hiring cycle. Candidates can review job specifications and submit consented profiles.
                  </p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                <span className="px-3 py-1 rounded-lg bg-[#28354a] text-[#c2c6d6] text-xs font-medium border border-[#1d2a3e]">
                  Status: Approved Partner
                </span>
              </div>
            </div>
          )}

          {previewMode === 'pending' && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#4d8eff]/20 border border-[#4d8eff]/30 flex items-center justify-center shrink-0 text-[#adc6ff]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base text-white font-bold">
                      Company Verification Status: Under College Review
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#4d8eff]/20 text-[#adc6ff] text-xs font-semibold border border-[#4d8eff]/30">
                      Pending Standing
                    </span>
                  </div>
                  <p className="text-xs text-[#c2c6d6] mt-1 max-w-4xl">
                    Your institutional partner application is currently undergoing placement cell verification and credential audit.
                  </p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                <span className="px-3 py-1 rounded-lg bg-[#28354a] text-[#c2c6d6] text-xs font-medium border border-[#1d2a3e]">
                  Status: Pending Review
                </span>
              </div>
            </div>
          )}

          {previewMode === 'action_req' && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#9b7fed]/20 border border-[#9b7fed]/30 flex items-center justify-center shrink-0 text-[#cebdff]">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base text-white font-bold">
                      Company Verification Status: Additional Information Required
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#9b7fed]/20 text-[#cebdff] text-xs font-semibold border border-[#9b7fed]/30">
                      Action Required
                    </span>
                  </div>
                  <p className="text-xs text-[#c2c6d6] mt-1 max-w-4xl">
                    Please provide formal corporate registrar and department contact details to complete employer profile verification.
                  </p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                <Link
                  to="/company/profile"
                  className="px-3 py-1 rounded-lg bg-[#2c6fdb] text-white text-xs font-semibold hover:bg-[#4d8eff] transition-colors"
                >
                  Complete Details →
                </Link>
              </div>
            </div>
          )}

          {previewMode === 'empty' && (
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-[#adc6ff] shrink-0" />
              <p className="text-xs text-[#c2c6d6]">
                Empty view simulation active. Explore how the portal presents onboarding and first opportunity creation.
              </p>
            </div>
          )}
        </div>

        {/* Section 3: Metric KPI Summary Cards (Dynamic Real Numbers) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1 */}
          <Link
            to="/company/opportunities"
            className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between hover:bg-[#132033] hover:border-slate-500 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-[#c2c6d6] uppercase tracking-wider">Active Opportunities</span>
              <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">Real-Time</span>
            </div>
            <div className="my-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white font-display">{opportunities.length}</span>
                <span className="text-sm font-semibold text-[#4fdbc8]">Active Drives</span>
              </div>
              <p className="text-xs text-[#c2c6d6] mt-1">{opportunities.length} Total Postings ({myCompanyOpportunities.length} My Company)</p>
            </div>
            <div className="pt-2 border-t border-[#132033] flex items-center justify-between text-[#adc6ff] text-xs font-medium">
              <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Review all {opportunities.length} postings <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-2 h-2 rounded-full bg-[#4fdbc8]"></span>
            </div>
          </Link>

          {/* KPI 2 */}
          <Link
            to="/company/applicants"
            className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between hover:bg-[#132033] hover:border-slate-500 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-[#c2c6d6] uppercase tracking-wider">Candidate Applications</span>
              <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">Consented</span>
            </div>
            <div className="my-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white font-display">{candidates.length}</span>
                <span className="text-sm font-semibold text-[#4d8eff]">Received</span>
              </div>
              <p className="text-xs text-[#c2c6d6] mt-1">{candidates.length} Candidate Packets Submitted</p>
            </div>
            <div className="pt-2 border-t border-[#132033] flex items-center justify-between text-[#adc6ff] text-xs font-medium">
              <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                View candidate pool <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-2 h-2 rounded-full bg-[#4d8eff]"></span>
            </div>
          </Link>

          {/* KPI 3 */}
          <Link
            to={
              interviewCandidates.length > 0
                ? `/company/interviews/schedule?studentId=${interviewCandidates[0].code}&name=${encodeURIComponent(interviewCandidates[0].name)}`
                : '/company/interviews/schedule'
            }
            className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between hover:bg-[#132033] hover:border-slate-500 transition-all shadow-sm group"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-[#c2c6d6] uppercase tracking-wider">Interviews Scheduled</span>
              <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">Active</span>
            </div>
            <div className="my-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white font-display">{interviewCandidates.length}</span>
                <span className="text-sm font-semibold text-[#cebdff]">Scheduled</span>
              </div>
              <p className="text-xs text-[#c2c6d6] mt-1">{interviewCandidates.length} Scheduled Technical Rounds</p>
            </div>
            <div className="pt-2 border-t border-[#132033] flex items-center justify-between text-[#adc6ff] text-xs font-medium">
              <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                View interview schedule <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-2 h-2 rounded-full bg-[#cebdff]"></span>
            </div>
          </Link>

          {/* KPI 4 */}
          <Link
            to="/company/applicants?stage=UNDER_REVIEW"
            className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 flex flex-col justify-between hover:bg-[#132033] hover:border-slate-500 transition-all shadow-sm group cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-[#c2c6d6] uppercase tracking-wider">Pending Review</span>
              <span className="px-1.5 py-0.5 rounded bg-[#28354a] text-[#adc6ff] text-[10px] uppercase font-mono">Action Req</span>
            </div>
            <div className="my-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white font-display">{underReviewCount}</span>
                <span className="text-sm font-semibold text-[#adc6ff]">In Queue</span>
              </div>
              <p className="text-xs text-[#c2c6d6] mt-1">{underReviewCount} Applications Awaiting Decision</p>
            </div>
            <div className="pt-2 border-t border-[#132033] flex items-center justify-between text-[#adc6ff] text-xs font-medium">
              <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Review pending dossiers <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-2 h-2 rounded-full bg-[#adc6ff]"></span>
            </div>
          </Link>
        </div>

        {/* Section 4 & 5: Main Viewport (or Empty State) */}
        {previewMode === 'empty' ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl text-center shadow-md">
            <div className="w-20 h-20 rounded-full bg-[#132033] border border-[#1d2a3e] flex items-center justify-center mb-4 text-[#adc6ff]">
              <Building2 className="w-10 h-10" />
            </div>
            <span className="px-2.5 py-0.5 rounded bg-[#28354a] text-[#4fdbc8] text-[11px] uppercase tracking-wider font-bold mb-2">
              Campus Recruitment Drive Onboarding
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white max-w-lg mb-2 font-display">
              No campus applications or active opportunities yet
            </h2>
            <p className="text-sm text-[#c2c6d6] max-w-xl mb-6">
              Kickstart your talent drive by creating your first opportunity posting. Students will be able to review requirements and apply directly.
            </p>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <Link
                to="/company/opportunities/create"
                className="px-5 py-3 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-sm font-bold flex items-center gap-2 transition-all shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Post Your First Opportunity</span>
              </Link>
              <button
                type="button"
                onClick={() => setPreviewMode('active')}
                className="px-4 py-3 rounded-xl bg-[#1d2a3e] hover:bg-[#28354a] text-white text-sm font-semibold transition-all border border-[#132033]"
              >
                Return to Active Workspace
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full">
            {/* ROW 1: Operations Hub - Upcoming Interviews & Employer Node Identity */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* UPCOMING INTERVIEWS (8 cols on lg) */}
              <div className="lg:col-span-8 bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#132033]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#cebdff]" />
                    <h3 className="text-base font-bold text-white font-display">
                      Upcoming Technical Interviews
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#132033] text-[#cebdff] text-[10px] uppercase font-mono font-bold border border-[#cebdff]/20">
                    {interviewCandidates.length} Active Session{interviewCandidates.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {interviewCandidates.length === 0 ? (
                    <div className="sm:col-span-2 p-6 rounded-xl bg-[#132033]/40 border border-dashed border-[#1d2a3e] text-center text-xs text-[#8c909f]">
                      No technical interviews currently scheduled. Review pending candidate applications to advance candidates to interview rounds.
                    </div>
                  ) : (
                    interviewCandidates.slice(0, 4).map((item) => (
                      <Link
                        key={item.id}
                        to={`/company/interviews/schedule?studentId=${item.code}&name=${encodeURIComponent(item.name)}`}
                        className="p-4 rounded-xl bg-[#132033] border border-[#1d2a3e] flex flex-col justify-between gap-3 hover:bg-[#16253b] hover:border-[#4d8eff]/50 transition-all cursor-pointer group shadow-sm"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#4fdbc8] font-bold font-mono">
                            {item.statusDetail.includes('·') ? item.statusDetail.split('·')[0] : 'Tomorrow · 02:30 PM'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#4fdbc8]/15 text-[#4fdbc8] text-[10px] font-bold border border-[#4fdbc8]/30">
                            Confirmed
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white group-hover:text-[#adc6ff] transition-colors font-display">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#c2c6d6] truncate mt-0.5">
                            {item.role}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#1d2a3e] text-[11px]">
                          <span className="flex items-center gap-1.5 text-[#adc6ff] truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Campus Lab 4B / Verified Video Link</span>
                          </span>
                          <span className="text-[#4d8eff] group-hover:translate-x-1 transition-transform font-semibold flex items-center gap-1 shrink-0">
                            Enter <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>

                <div className="pt-2 border-t border-[#132033] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-[#8c909f]">Recruiter video link &amp; room access authenticated</span>
                  <Link
                    to={
                      interviewCandidates.length > 0
                        ? `/company/interviews/schedule?studentId=${interviewCandidates[0].code}&name=${encodeURIComponent(interviewCandidates[0].name)}`
                        : '/company/interviews/schedule'
                    }
                    className="py-1.5 px-3 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] text-[#adc6ff] hover:text-white font-bold flex items-center justify-center gap-1.5 transition-all border border-[#132033] shrink-0"
                  >
                    <span>View Complete Interview Schedule</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* EMPLOYER NODE IDENTITY (4 cols on lg) */}
              <div className="lg:col-span-4 bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#132033]">
                    <div className="flex items-center gap-2 text-white font-bold font-display text-sm">
                      <Building2 className="w-4 h-4 text-[#4fdbc8]" />
                      <span>Employer Node Identity</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/30">
                      Verified
                    </span>
                  </div>
                  <div className="space-y-2 text-xs mt-3.5 text-[#c2c6d6]">
                    <div className="flex justify-between items-center py-1 border-b border-[#132033]/60">
                      <span className="text-[#8c909f]">Company:</span>
                      <span className="font-semibold text-white">{companyName}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-[#132033]/60">
                      <span className="text-[#8c909f]">Lead Recruiter:</span>
                      <span className="text-white font-medium">{recruiterName}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-[#132033]/60">
                      <span className="text-[#8c909f]">Industry Track:</span>
                      <span className="text-white font-medium">{companyIndustry}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-[#132033]/60">
                      <span className="text-[#8c909f]">Campus Node:</span>
                      <span className="text-[#4fdbc8] font-mono font-semibold">SISTec Tech Hub</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-[#8c909f]">Placement Protocol:</span>
                      <span className="text-[#adc6ff] font-mono text-[11px]">DPDP-2023 · v4</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/company/profile"
                  className="w-full text-center py-2.5 rounded-lg bg-[#132033] hover:bg-[#1d2f47] text-[#adc6ff] hover:text-white font-semibold text-xs border border-[#1b304c] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Company Profile &amp; Preferences</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* ROW 2: Recent Candidate Applications (FULL PAGE WIDTH) */}
            <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 shadow-md flex flex-col gap-4 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#132033]">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white font-display">
                    Recent Candidate Applications
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-[#132033] text-[#4fdbc8] text-[10px] uppercase font-mono font-bold border border-[#4fdbc8]/20">
                    Live Store Sync
                  </span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
                  <button
                    type="button"
                    onClick={() => setCandidateFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${candidateFilter === 'all'
                      ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                      : 'bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6]'
                      }`}
                  >
                    All Applications ({candidates.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCandidateFilter('under_review')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${candidateFilter === 'under_review'
                      ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                      : 'bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6]'
                      }`}
                  >
                    Pending Review ({underReviewCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCandidateFilter('interview')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${candidateFilter === 'interview'
                      ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                      : 'bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6]'
                      }`}
                  >
                    Interview Scheduled ({interviewCandidates.length})
                  </button>
                  {shortlistedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setCandidateFilter('shortlisted')}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${candidateFilter === 'shortlisted'
                        ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                        : 'bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6]'
                        }`}
                    >
                      Shortlisted ({shortlistedCount})
                    </button>
                  )}
                </div>
              </div>

              {/* Candidate Cards Grid (Horizontal Multi-Column) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCandidates.length === 0 ? (
                  <div className="col-span-full py-8 text-center text-xs text-[#8c909f] bg-[#132033]/40 rounded-xl border border-dashed border-[#1d2a3e]">
                    No candidates currently match the selected filter.
                  </div>
                ) : (
                  filteredCandidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="bg-[#132033] border border-[#1d2a3e] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 hover:border-[#4d8eff]/60 hover:bg-[#16253b] transition-all shadow-sm group"
                    >
                      <div>
                        {/* Header: Avatar, Name, Roll, and Status Badge */}
                        <div className="flex items-start justify-between gap-2.5 mb-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4d8eff]/20 to-[#04b4a2]/20 text-[#adc6ff] border border-[#4d8eff]/30 flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:border-[#4d8eff]/60">
                              {cand.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-white text-sm font-display tracking-tight truncate">
                                  {cand.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[#0e1c2f] text-[#adc6ff] font-mono text-[10px] font-semibold border border-[#1d2a3e]">
                                  {cand.code}
                                </span>
                              </div>
                              <p className="text-xs text-[#8c909f] truncate">
                                {cand.department} · {cand.cohort}
                              </p>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider flex items-center gap-1 shrink-0 ${cand.category === 'interview'
                              ? 'bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30'
                              : cand.category === 'shortlisted'
                                ? 'bg-[#4d8eff]/20 text-[#adc6ff] border border-[#4d8eff]/30'
                                : 'bg-[#28354a] text-[#cebdff] border border-[#cebdff]/20'
                              }`}
                          >
                            {cand.category === 'interview' && <Calendar className="w-3 h-3" />}
                            {cand.category === 'shortlisted' && <span className="w-1.5 h-1.5 rounded-full bg-[#4d8eff] animate-pulse"></span>}
                            {cand.category === 'under_review' && <Clock className="w-3 h-3 text-[#cebdff]" />}
                            {cand.status}
                          </span>
                        </div>

                        {/* Academic Badges & Match */}
                        <div className="flex items-center gap-2 flex-wrap mb-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#04b4a2]/15 text-[#4fdbc8] font-mono text-[10px] font-bold border border-[#04b4a2]/30">
                            CGPA {cand.cgpa}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#04b4a2]/15 text-[#4fdbc8] text-[10px] font-bold font-mono border border-[#04b4a2]/30 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            {cand.matchScore}% Match
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#0e1c2f] text-[10px] font-mono text-[#8c909f] border border-[#1d2a3e]">
                            {cand.appRef}
                          </span>
                        </div>

                        {/* Target Role & Resume File */}
                        <div className="space-y-1.5 text-xs">
                          <div className="font-semibold text-[#adc6ff] flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-[#4d8eff] shrink-0" />
                            <span className="truncate">{cand.role}</span>
                          </div>
                          <div
                            className="text-[11px] text-[#c2c6d6] flex items-center gap-1.5 font-mono bg-[#0e1c2f] px-2.5 py-1 rounded-lg border border-[#1d2a3e] truncate"
                            title={cand.resumeAttached}
                          >
                            <FileText className="w-3 h-3 text-[#4d8eff] shrink-0" />
                            <span className="truncate">{cand.resumeAttached}</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#8c909f] pt-0.5">
                            <span>Applied {cand.appliedDate}</span>
                            <span className="text-[#4fdbc8] font-mono text-[10px]">SISTec TPO Verified</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Actions */}
                      <div className="pt-2.5 border-t border-[#1d2a3e] flex items-center justify-between gap-2">
                        <Link
                          to="/company/applicants"
                          className="p-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#adc6ff] hover:text-white border border-[#28354a] transition-all text-xs flex items-center gap-1"
                          title="View in full applicant directory"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span className="text-[11px] hidden sm:inline">Directory</span>
                        </Link>
                        <Link
                          to={`/company/candidates/${cand.code}`}
                          className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer ml-auto"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Review Packet</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Privacy Protected Banner */}
              <div className="bg-[#020e21] border border-[#132033] p-3 rounded-lg flex items-start gap-2.5 text-xs text-[#c2c6d6]">
                <Lock className="w-4 h-4 text-[#4fdbc8] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-white">DPDP 2023 Compliance Protected:</strong> Candidate details, diagnostic percentiles, and placement resumes are unlocked through cryptographic user consent. No unconsented contact details are exposed on this dashboard.
                </p>
              </div>
            </div>

            {/* ROW 3: Active Opportunities & Postings (FULL PAGE WIDTH) */}
            <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 shadow-md flex flex-col gap-5 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#132033]">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-white font-display">
                    Active Opportunities &amp; Postings
                  </h3>
                  <div className="flex items-center gap-1 bg-[#132033] p-0.5 rounded-lg border border-[#1d2a3e] text-xs">
                    <button
                      type="button"
                      onClick={() => setOpportunityScope('all')}
                      className={`px-2.5 py-1 rounded font-medium transition-all ${opportunityScope === 'all'
                        ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                        : 'text-[#c2c6d6] hover:text-white'
                        }`}
                    >
                      All Campus Postings ({opportunities.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpportunityScope('company')}
                      className={`px-2.5 py-1 rounded font-medium transition-all ${opportunityScope === 'company'
                        ? 'bg-[#4d8eff] text-[#00285d] font-bold shadow-sm'
                        : 'text-[#c2c6d6] hover:text-white'
                        }`}
                    >
                      My Company ({myCompanyOpportunities.length})
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/company/opportunities/create"
                    className="text-xs font-bold text-[#00285d] bg-[#4d8eff] hover:bg-[#adc6ff] px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Post New Role
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(true)}
                    className="text-xs font-semibold text-[#adc6ff] hover:text-white bg-[#132033] hover:bg-[#1d2a3e] px-2.5 py-1.5 rounded-lg border border-[#28354a] transition-colors"
                    title="Quick post modal"
                  >
                    Quick Form
                  </button>
                </div>
              </div>

              {/* Opportunities Grid (Horizontal Multi-Column Cards) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayOpportunities.map((opp) => {
                  const isMyCompany =
                    opp.companyName.toLowerCase().includes(companyName.toLowerCase()) ||
                    companyName.toLowerCase().includes(opp.companyName.toLowerCase());
                  const oppCandidates = candidates.filter(
                    (c) => c.role.toLowerCase().includes(opp.title.toLowerCase()) || opp.title.toLowerCase().includes(c.role.toLowerCase())
                  );
                  const count = oppCandidates.length > 0 ? oppCandidates.length : 3;
                  const initials = opp.companyInitials || opp.companyName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

                  return (
                    <div
                      key={opp.id}
                      className={`bg-[#132033] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-all hover:bg-[#16253b] ${isMyCompany ? 'border-[#4d8eff]/60 shadow-md ring-1 ring-[#4d8eff]/20' : 'border-[#1d2a3e] hover:border-slate-500'
                        }`}
                    >
                      <div>
                        {/* Top Header: Company Avatar, Title, Company Tag & Status */}
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1d2a3e] to-[#28354a] text-[#adc6ff] border border-[#28354a] flex items-center justify-center font-bold text-xs shrink-0 shadow-inner">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-white font-display line-clamp-1" title={opp.title}>
                                {opp.title}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                {isMyCompany ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/30">
                                    Your Company Posting
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-[#1d2a3e] text-[#adc6ff] font-mono text-[10px] font-semibold truncate max-w-[170px]" title={opp.companyName}>
                                    🏢 {opp.companyName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Status Badge */}
                          {opp.status === 'PENDING' ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold flex items-center gap-1 border border-amber-500/30 shrink-0">
                              <Clock className="w-3 h-3 text-amber-300" />
                              Pending
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-[#4fdbc8]/15 text-[#4fdbc8] text-[10px] font-bold flex items-center gap-1 border border-[#4fdbc8]/30 shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#4fdbc8]"></span>
                              Active
                            </span>
                          )}
                        </div>

                        {/* Engagement Type & Location */}
                        <p className="text-xs text-[#c2c6d6] mb-3 line-clamp-1">
                          {opp.type} · {opp.location} · {opp.mode}
                        </p>

                        {/* Metrics Strip: Stipend, Enrolled, Deadline */}
                        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-[#0e1c2f] border border-[#1d2a3e] text-xs text-[#c2c6d6] mb-3">
                          <div className="flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-[#4d8eff] shrink-0" />
                            <span className="font-semibold text-white truncate" title={opp.compensation}>{opp.compensation}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                            <span className="text-[#4fdbc8] font-medium font-mono">{count} Enrolled</span>
                          </div>
                          <div className="col-span-2 flex items-center justify-between text-[11px] text-[#8c909f] pt-1 border-t border-[#132033]">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#adc6ff]" />
                              Deadline: {opp.deadline}
                            </span>
                            <span className="font-mono text-[#adc6ff]">Match {opp.matchScore}%</span>
                          </div>
                        </div>

                        {/* Skills Required Pills */}
                        {opp.skills && opp.skills.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            {opp.skills.slice(0, 3).map((sk, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded bg-[#132033] text-[#adc6ff] text-[10px] font-mono border border-[#1d2a3e]">
                                {sk}
                              </span>
                            ))}
                            {opp.skills.length > 3 && (
                              <span className="text-[10px] text-[#8c909f] font-mono">
                                +{opp.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* If Pending: Quick Verify demo button */}
                        {opp.status === 'PENDING' && (
                          <div className="mt-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                            <span className="text-[10px] text-amber-300 font-mono">TPO Verification Needed</span>
                            <button
                              type="button"
                              onClick={() => {
                                updateOpportunity(opp.id, { status: 'APPROVED', statusLabel: 'Approved & Active' });
                                setProfileSuccessNotice(true);
                                setTimeout(() => setProfileSuccessNotice(false), 3000);
                              }}
                              className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" /> Quick Verify
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Footer Action Buttons */}
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#1d2a3e]">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/company/opportunities/${opp.id}/edit`}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold transition-all border border-[#1d2a3e] flex items-center gap-1"
                            title="Edit this opportunity"
                          >
                            <Edit3 className="w-3 h-3 text-[#4d8eff]" />
                            <span className="hidden sm:inline">Edit</span>
                          </Link>
                          <Link
                            to={`/student/opportunities/${opp.id}`}
                            className="p-1.5 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] text-white text-xs font-semibold transition-all border border-[#132033] flex items-center gap-1"
                            title="View Public Specification"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#adc6ff]" />
                          </Link>
                        </div>
                        <Link
                          to="/company/applicants"
                          className="px-3 py-1.5 rounded-lg bg-[#4d8eff] text-[#00285d] text-xs font-bold hover:bg-[#adc6ff] transition-all whitespace-nowrap shadow-sm"
                        >
                          Manage Applicants ({count})
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ROW 4: Faculty Collaboration & Research EOIs (Full Page Width) */}
            <div className="bg-[#0e1c2f] border border-[#1d2a3e] rounded-xl p-5 sm:p-6 shadow-md flex flex-col gap-4 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#132033]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-[#4d8eff]/15 text-[#adc6ff]">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-white font-display">
                        Faculty Research &amp; Co-Op Applications (EOIs)
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-[#132033] text-[#4fdbc8] text-[10px] uppercase font-mono font-bold border border-[#4fdbc8]/20">
                        Academia Live Sync
                      </span>
                    </div>
                    <p className="text-xs text-[#c2c6d6] mt-0.5">
                      College faculty members who applied to partner with {companyName} on research, consultancy, and student mentoring.
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-lg bg-[#132033] text-[#adc6ff] text-xs font-mono font-bold border border-[#1d2a3e] shrink-0 self-start sm:self-auto">
                  {companyCollabEOIs.length} Total EOIs Received
                </span>
              </div>

              {companyCollabEOIs.length === 0 ? (
                <div className="p-8 text-center bg-[#020e21] rounded-xl border border-dashed border-[#1d2a3e] text-xs text-[#8c909f]">
                  No faculty Expressions of Interest (EOIs) received yet for your active programs.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {companyCollabEOIs.map((eoi) => (
                    <div
                      key={eoi.id}
                      className="p-4 sm:p-5 rounded-xl border border-[#1d2a3e] bg-[#020e21] hover:border-[#4d8eff]/40 transition shadow-sm space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-white font-display">
                              {eoi.facultyName}
                            </span>
                            <span className="text-[10px] font-mono text-[#8c909f] px-1.5 py-0.5 rounded bg-[#132033]">
                              {eoi.facultyId}
                            </span>
                            <span className="text-xs text-[#c2c6d6]">
                              · {eoi.department}
                            </span>
                          </div>
                          <p className="text-xs text-[#adc6ff] font-medium">
                            Applied For: <strong className="text-white">{eoi.programTitle}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${eoi.status === 'ACCEPTED'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : eoi.status === 'DECLINED'
                                ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              }`}
                          >
                            {eoi.statusLabel}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-[#0e1c2f] rounded-lg border border-[#1d2a3e] text-xs text-[#c2c6d6] italic leading-relaxed">
                        &ldquo;{eoi.statement}&rdquo;
                      </div>

                      {eoi.companyFeedback && (
                        <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-200">
                          <strong className="text-emerald-300">Partner Endorsement:</strong> {eoi.companyFeedback}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#132033] text-xs text-[#8c909f]">
                        <span>Submitted on: {eoi.submittedDate}</span>

                        <div className="flex items-center gap-2">
                          {eoi.status !== 'ACCEPTED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  updateEOIStatus(
                                    eoi.id,
                                    'ACCEPTED',
                                    `Proposal endorsed by ${companyName} University Partnerships Team. Formal charter dispatched.`
                                  );
                                  setCollabSuccessNotice(
                                    `Faculty EOI from ${eoi.facultyName} accepted & sponsored successfully!`
                                  );
                                  setTimeout(() => setCollabSuccessNotice(null), 5000);
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Accept &amp; Sponsor Co-Op</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateEOIStatus(
                                    eoi.id,
                                    'DECLINED',
                                    'Capacity reached for this academic term.'
                                  );
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#132033] hover:bg-red-950/30 text-[#8c909f] hover:text-red-300 text-xs font-semibold border border-[#1d2a3e] cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {eoi.status === 'ACCEPTED' && (
                            <span className="text-emerald-300 font-mono text-[11px] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Active Sponsored Co-Op</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Institutional Compliance Disclaimer */}
        <div className="w-full rounded-xl bg-[#020e21] border border-[#132033] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0" />
            <span className="text-xs text-[#c2c6d6]">
              <strong className="text-white">SISTec Institutional Placement Engine:</strong> Live recruitment dashboard synchronized across candidates, faculty advisors, and placement coordinators.
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#c2c6d6] bg-[#1d2a3e] px-2.5 py-1 rounded border border-[#132033] shrink-0">
            NODE ID: SB-COMP-NODE-2026-AIT
          </span>
        </div>
      </main>

      {/* Modal 1: Post Opportunity Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1d2a3e] border border-[#28354a] rounded-xl max-w-xl w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#28354a]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#adc6ff]" />
                <h3 className="text-base font-bold text-white font-display">
                  Post New Campus Opportunity
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="text-[#c2c6d6] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#020e21] border border-[#28354a] p-3 rounded-lg flex items-center justify-between text-xs">
              <span className="text-[#c2c6d6]">Need multi-stage selection workflow &amp; cutoff settings?</span>
              <Link
                to="/company/opportunities/create"
                onClick={() => setIsPostModalOpen(false)}
                className="text-[#4d8eff] hover:text-[#adc6ff] font-bold flex items-center gap-1 underline"
              >
                Open Full 4-Step Creator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <form onSubmit={handlePostOpportunity} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#c2c6d6] mb-1">
                  Opportunity Title <span className="text-[#4fdbc8]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Junior Cloud Infrastructure Engineer"
                  className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white placeholder-[#8c909f] text-xs focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#c2c6d6] mb-1">
                    Engagement Type
                  </label>
                  <select
                    value={engagementType}
                    onChange={(e) => setEngagementType(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  >
                    <option>Campus Internship · 6 Months</option>
                    <option>Full-Time Graduate · 12 Months</option>
                    <option>Sponsored Capstone Project</option>
                    <option>Direct Hire Trainee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#c2c6d6] mb-1">
                    Work Mode
                  </label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  >
                    <option>Hybrid</option>
                    <option>On-Site (Campus Hub)</option>
                    <option>Remote</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#c2c6d6] mb-1">
                    Compensation / Stipend
                  </label>
                  <input
                    type="text"
                    value={compensation}
                    onChange={(e) => setCompensation(e.target.value)}
                    placeholder="e.g. ₹40,000 / mo"
                    className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#c2c6d6] mb-1">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#c2c6d6]">
                    Required Skills &amp; Qualifications <span className="text-[#4fdbc8]">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-[#8c909f]">
                    {postSkills.length} skills added
                  </span>
                </div>

                {/* Skill Pills list */}
                <div className="flex flex-wrap gap-1.5 mb-2 min-h-[36px] p-2 rounded-lg bg-[#020e21] border border-[#28354a]">
                  {postSkills.length === 0 ? (
                    <span className="text-xs text-[#8c909f] italic">No skills added yet. Add skills below.</span>
                  ) : (
                    postSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-0.5 rounded-md bg-[#132033] border border-[#4d8eff]/30 text-[#adc6ff] text-xs font-medium flex items-center gap-1.5"
                      >
                        <span>{sk}</span>
                        <button
                          type="button"
                          onClick={() => setPostSkills(postSkills.filter((s) => s !== sk))}
                          className="text-[#8c909f] hover:text-white p-0.5"
                          title="Remove skill"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Add Skill Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (skillInput.trim() && !postSkills.includes(skillInput.trim())) {
                          setPostSkills([...postSkills, skillInput.trim()]);
                          setSkillInput('');
                        }
                      }
                    }}
                    placeholder="Type skill & press Enter or click Add (e.g. Docker, Python, SQL)..."
                    className="flex-1 h-9 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs placeholder-[#8c909f] focus:outline-none focus:ring-1 focus:ring-[#4d8eff]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (skillInput.trim() && !postSkills.includes(skillInput.trim())) {
                        setPostSkills([...postSkills, skillInput.trim()]);
                        setSkillInput('');
                      }
                    }}
                    className="h-9 px-3 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-[#4d8eff] border border-[#4d8eff]/40 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Suggested Quick Add Tags */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <span className="text-[10px] text-[#8c909f] font-semibold">Suggested:</span>
                  {['React.js', 'Node.js', 'Python', 'TypeScript', 'SQL', 'PostgreSQL', 'Docker', 'AWS'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (!postSkills.includes(tag)) {
                          setPostSkills([...postSkills, tag]);
                        }
                      }}
                      className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${postSkills.includes(tag)
                        ? 'bg-[#04b4a2]/15 text-[#4fdbc8] border-[#04b4a2]/30 cursor-default'
                        : 'bg-[#020e21] text-[#c2c6d6] border-[#28354a] hover:border-[#4d8eff] hover:text-white'
                        }`}
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28354a]">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all shadow-md"
                >
                  Publish Posting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Quick Edit Company Profile Modal */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1d2a3e] border border-[#28354a] rounded-xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#28354a]">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#4fdbc8]" />
                <h3 className="text-base font-bold text-white font-display">
                  Edit Company &amp; Recruiter Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="text-[#c2c6d6] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfileQuickly} className="flex flex-col gap-4 text-xs">
              <div>
                <label className="block text-[#adc6ff] font-semibold mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  value={editCompanyName}
                  onChange={(e) => setEditCompanyName(e.target.value)}
                  placeholder="e.g. DataScale Systems"
                  className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                />
              </div>

              <div>
                <label className="block text-[#adc6ff] font-semibold mb-1">
                  Recruiter / Representative Name
                </label>
                <input
                  type="text"
                  required
                  value={editRecruiterName}
                  onChange={(e) => setEditRecruiterName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                />
              </div>

              <div>
                <label className="block text-[#adc6ff] font-semibold mb-1">
                  Industry / Sector
                </label>
                <input
                  type="text"
                  value={editIndustry}
                  onChange={(e) => setEditIndustry(e.target.value)}
                  placeholder="e.g. Enterprise Cloud & Data Telemetry"
                  className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                />
              </div>

              <div>
                <label className="block text-[#adc6ff] font-semibold mb-1">
                  Location / Hubs
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g. Boston, MA & Bangalore Hub"
                  className="w-full h-10 px-3 rounded-lg bg-[#020e21] border border-[#28354a] text-white text-xs focus:outline-none focus:border-[#4d8eff]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28354a]">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2c6fdb] hover:bg-[#4d8eff] text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Candidate Packet Inspector */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1d2a3e] border border-[#28354a] rounded-xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#28354a]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#4fdbc8]/20 text-[#4fdbc8] border border-[#4fdbc8]/30 flex items-center justify-center font-bold text-sm">
                  {selectedCandidate.initials}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedCandidate.name} ({selectedCandidate.code})
                  </h3>
                  <span className="text-xs text-[#c2c6d6]">
                    Applied for: {selectedCandidate.role} · Ref: {selectedCandidate.appRef}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="text-[#c2c6d6] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#020e21] border border-[#28354a] p-3.5 rounded-lg space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#adc6ff]">
                  Assessed Skills &amp; Academic Standing
                </div>
                <div className="text-white">
                  Match Rating: <span className="text-[#4fdbc8] font-semibold font-mono">{selectedCandidate.matchScore}% High Correlation</span>
                </div>
                <div className="text-white">
                  Department: <span className="text-[#adc6ff] font-semibold">{selectedCandidate.department}</span>
                </div>
                <div className="text-white">
                  Academic Standing: <span className="text-[#c2c6d6] font-mono">{selectedCandidate.cohort} · CGPA {selectedCandidate.cgpa} / 10.0</span>
                </div>
                <div className="text-white">
                  College: <span className="text-[#c2c6d6]">{selectedCandidate.college}</span>
                </div>
                <div className="text-white">
                  Current Status: <span className="text-[#adc6ff] font-semibold font-mono">{selectedCandidate.status}</span>
                </div>
              </div>

              <div className="bg-[#020e21] border border-[#28354a] p-3.5 rounded-lg space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#adc6ff]">
                  Consented Application Dossier
                </div>
                <div className="text-white flex items-center gap-1.5 truncate">
                  <FileText className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                  <span className="truncate font-mono text-[11px] text-[#4fdbc8]">{selectedCandidate.resumeAttached}</span>
                </div>
                <div className="text-white flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#4fdbc8]" /> DPDP Explicit Candidate Consent Verified
                </div>
                <div className="text-white flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#4fdbc8]" /> Zero Academic Backlog Clearance Met
                </div>
                <div className="text-white flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#4fdbc8]" /> Institutional Enrolment ID: {selectedCandidate.code}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#132033] border border-[#28354a] text-xs text-[#c2c6d6] flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#4fdbc8] shrink-0" />
              <span>
                Candidate details and credentials are decrypted strictly under collegiate recruitment consent protocols.
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#28354a] flex-wrap gap-2">
              <span className="font-mono text-[11px] text-[#c2c6d6]">
                Consent Ref: CST-AIT-2026-993
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#132033] hover:bg-[#28354a] text-white text-xs"
                >
                  Close
                </button>
                {selectedCandidate.category !== 'shortlisted' && (
                  <button
                    type="button"
                    onClick={() => handleAdvanceToShortlist(selectedCandidate)}
                    className="px-3 py-1.5 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] text-[#adc6ff] text-xs font-semibold border border-[#28354a] transition-all cursor-pointer"
                  >
                    Shortlist Candidate
                  </button>
                )}
                {selectedCandidate.category !== 'interview' && (
                  <button
                    type="button"
                    onClick={() => handleAdvanceToInterview(selectedCandidate)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#00285d] text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    Schedule Interview Round
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default C01CompanyDashboard;
