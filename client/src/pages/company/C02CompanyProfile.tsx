import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  Download,
  Save,
  RotateCcw,
  SlidersHorizontal,
  ExternalLink,
  ShieldCheck,
  Briefcase,
  Users,
  GraduationCap,
  Eye,
  Trash2,
  X
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useCompanyProfile } from '../../data/companyProfileData';

export interface InstitutionDocument {
  id: string;
  name: string;
  category: string;
  fileSize: string;
  uploadedDate: string;
  status: 'VERIFIED' | 'PENDING_AUDIT';
  docRef: string;
  summary: string;
  content: string;
}

const DEFAULT_INSTITUTION_DOCUMENTS: InstitutionDocument[] = [
  {
    id: 'doc-01',
    name: 'Company_Registration_Doc.pdf',
    category: 'Corporate Registrar & Incorporation',
    fileSize: '1.8 MB',
    uploadedDate: 'Oct 10, 2026',
    status: 'VERIFIED',
    docRef: 'MCA-CIN-U72200MH2019PTC328491',
    summary: 'Certificate of Incorporation & Corporate Registrar filing verifying corporate identity, GST registration, and institutional placement eligibility.',
    content: `========================================================================
APEX INSTITUTE OF TECHNOLOGY - PLACEMENT & RECRUITMENT CELL
OFFICIAL CLEARANCE DOSSIER & CORPORATE REGISTRATION ATTESTATION
========================================================================

DOCUMENT TITLE   : Certificate of Corporate Incorporation & MCA Standing
REFERENCE CODE   : MCA-CIN-U72200MH2019PTC328491
EMPLOYER NODE    : TechFlow Solutions Private Limited
CAMPUS AFFILIATE : Sagar Institute Of Science & Technology (AIT)
ACADEMIC YEAR    : 2026-2027 Campus Placement Season

------------------------------------------------------------------------
1. CORPORATE REGISTRAR & LEGAL ENTITY PARTICULARS
------------------------------------------------------------------------
* Corporate Identification No (CIN): U72200MH2019PTC328491
* GSTIN Registration              : 27AABCT3928Q1Z4
* Registered Corporate Office      : TechFlow Tower, Magarpatta Cyber City, Pune - 411028
* Industry Sector                  : Enterprise Cloud & Data Telemetry Infrastructure
* Authorized Recruitment Officer   : Rajesh Sharma, Lead University Talent Partner

------------------------------------------------------------------------
2. INSTITUTIONAL PLACEMENT AUDIT & CLEARANCE STATUS
------------------------------------------------------------------------
* Verification Authority           : Office of Training & Placement, Sagar Institute Of Science & Technology
* Placement Cell Clearance Status  : VERIFIED & COMPLIANT
* Audit Date                       : October 10, 2026 · 11:42 AM IST
* Compliance Undertaking           : Complies with AICTE & UGC Campus Drive Directives
* DPDP Act 2023 Compliance         : Fully Cryptographically Verified

------------------------------------------------------------------------
3. CLEARANCE SCOPE & AUTHORIZATIONS
------------------------------------------------------------------------
This verified institutional clearance permits the listed employer node to:
- Access consented candidate profiles across B.Tech / M.Tech departments.
- Post campus opportunities, capstone internships, and full-time hiring drives.
- Conduct technical interviews on campus and through the SkillBridge video sandbox.

[DIGITAL SIGNATURE VERIFIED]
Prof. Dr. V. K. Adhikari
Director, Training & Placement Cell
Sagar Institute Of Science & Technology, Pune
========================================================================`,
  },
  {
    id: 'doc-02',
    name: 'Institutional_Profile_Overview.pdf',
    category: 'TPO MoU & Campus Agreement',
    fileSize: '840 KB',
    uploadedDate: 'Oct 11, 2026',
    status: 'VERIFIED',
    docRef: 'AIT-TPO-MOU-2026-TF',
    summary: 'Bilateral Memorandum of Understanding between Sagar Institute Of Science & Technology and Employer Node, outlining internship stipend guarantees and recruitment standards.',
    content: `========================================================================
APEX INSTITUTE OF TECHNOLOGY - CORPORATE COLLABORATION MOU
ACADEMIC-INDUSTRY ENGAGEMENT PROTOCOL
========================================================================

AGREEMENT ID     : AIT-TPO-MOU-2026-TF
PARTNER ENTITY   : TechFlow Solutions
INSTITUTE        : Sagar Institute Of Science & Technology
VALIDITY         : July 2026 - June 2028 (2 Academic Cycles)

------------------------------------------------------------------------
1. ENGAGEMENT SCOPE & STUDENT OPPORTUNITIES
------------------------------------------------------------------------
The Partner Entity agrees to engage students of Sagar Institute Of Science & Technology
under the following approved placement streams:
a) 6-Month Fast-Track Semester Internships (Stipend bench: ₹25,000 - ₹45,000/mo)
b) Full-Time Graduate Software Engineer Roles (FTE CTC: ₹8.5 LPA - ₹18 LPA)
c) Co-guided Capstone Projects & Industry Tech Mentorship Sessions

------------------------------------------------------------------------
2. STUDENT EVALUATION & TRANSPARENT FAIR HIRING
------------------------------------------------------------------------
* Equal Opportunity & Non-Discrimination: Candidate selection shall strictly follow
  academic eligibility cutoffs, technical assessments, and fair interviews.
* Timely Results & Offer Transparency: Technical interview feedback shall be submitted
  within 48 hours of evaluation through the SkillBridge Institutional Portal.

------------------------------------------------------------------------
3. DATA PROTECTION & CAMPUS INTEGRATION
------------------------------------------------------------------------
* Student academic records and resumes disclosed through cryptographic consent.
* Campus node verified by Training & Placement Committee on October 11, 2026.

[SEAL OF INSTITUTIONAL ATTESTATION]
Dean of Academic Affairs & Corporate Relations
Sagar Institute Of Science & Technology
========================================================================`,
  },
  {
    id: 'doc-03',
    name: 'DPDP_Student_Privacy_Clearance.pdf',
    category: 'Statutory Data Protection Undertaking',
    fileSize: '512 KB',
    uploadedDate: 'Oct 14, 2026',
    status: 'VERIFIED',
    docRef: 'DPDP-2023-AIT-CLEAR',
    summary: 'Statutory compliance certificate under the Digital Personal Data Protection Act (DPDP 2023) ensuring zero unconsented student data disclosures.',
    content: `========================================================================
STATUTORY DPDP 2023 COMPLIANCE & STUDENT PRIVACY UNDERTAKING
DIGITAL PERSONAL DATA PROTECTION COMPLIANCE CLEARANCE
========================================================================

CERTIFICATE NO   : DPDP-2023-AIT-CLEAR
ISSUED TO        : TechFlow Solutions Private Limited
GOVERNING ACT    : Digital Personal Data Protection Act, 2023 (DPDP Act)
CAMPUS PORTAL    : SkillBridge Institutional Recruitment Sandbox

------------------------------------------------------------------------
1. STATUTORY DATA FIDUCIARY UNDERTAKINGS
------------------------------------------------------------------------
The Employer Node hereby declares and warrants:
1. Consent Architecture: All candidate data (including academic transcripts,
   diagnostic assessment scores, and resumes) is accessed solely via verifiable,
   time-bound consent tokens granted by students.
2. Purpose Limitation: Candidate personal data will be processed exclusively
   for campus recruitment, interview scheduling, and selection verification.
3. No Third-Party Resale or Transfer: No candidate information will be transferred,
   monetized, or provided to third-party commercial marketing providers.

------------------------------------------------------------------------
2. AUDIT LOG & CRYPTOGRAPHIC ACCESS LEDGER
------------------------------------------------------------------------
* Access logs securely recorded with immutable timestamps on the SkillBridge node.
* Verified by SISTec Institutional Data Protection Officer on October 14, 2026.

[VERIFIED DIGITAL AUDIT CLEARANCE]
Institutional Data Protection Officer (DPO)
Sagar Institute Of Science & Technology
========================================================================`,
  },
];

export const C02CompanyProfile: React.FC = () => {
  const { profile: storedProfile, updateProfile } = useCompanyProfile();

  // Verification Review State Switcher: approved | pending | action
  const [verificationState, setVerificationState] = useState<'approved' | 'pending' | 'action'>('approved');

  // Form Fields
  const [companyName, setCompanyName] = useState(storedProfile.companyName);
  const [sector, setSector] = useState(storedProfile.industry);
  const [website, setWebsite] = useState(storedProfile.website);
  const [location, setLocation] = useState(storedProfile.location);
  const [bio, setBio] = useState(storedProfile.bio);

  // Representative Details
  const [repName, setRepName] = useState(storedProfile.recruiterName);
  const [repTitle, setRepTitle] = useState(storedProfile.recruiterTitle);
  const [repEmail, setRepEmail] = useState(storedProfile.recruiterEmail);
  const [repPhone, setRepPhone] = useState(storedProfile.recruiterPhone);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setCompanyName(storedProfile.companyName);
      setSector(storedProfile.industry);
      setWebsite(storedProfile.website);
      setLocation(storedProfile.location);
      setBio(storedProfile.bio);
      setRepName(storedProfile.recruiterName);
      setRepTitle(storedProfile.recruiterTitle);
      setRepEmail(storedProfile.recruiterEmail);
      setRepPhone(storedProfile.recruiterPhone);
    }
  }, [storedProfile, hasUnsavedChanges]);

  // Collaboration check preferences
  const [prefs, setPrefs] = useState({
    internships: true,
    fulltime: true,
    capstone: true,
    mentorship: true,
    workshops: true,
    research: false,
  });

  const [showToast, setShowToast] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  // Institutional Documents State
  const [documents, setDocuments] = useState<InstitutionDocument[]>(() => {
    try {
      const raw = localStorage.getItem('skillbridge_company_institution_docs');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.warn('Error reading institution documents:', err);
    }
    return DEFAULT_INSTITUTION_DOCUMENTS;
  });

  const [selectedDocForPreview, setSelectedDocForPreview] = useState<InstitutionDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadDoc = (doc: InstitutionDocument) => {
    const content = doc.content || `Institution Document: ${doc.name}\nRef: ${doc.docRef}\nStatus: ${doc.status}\n\n${doc.summary}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = doc.name.endsWith('.pdf') ? doc.name.replace('.pdf', '_verified.txt') : `${doc.name}.txt`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded verified dossier: ${fileName}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = file.size < 1024 * 1024
      ? `${Math.round(file.size / 1024)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

    const newDoc: InstitutionDocument = {
      id: `doc-${Date.now()}`,
      name: file.name,
      category: 'Institutional Clearance Filing',
      fileSize: sizeStr,
      uploadedDate: `${dateStr}, ${now.getFullYear()}`,
      status: 'VERIFIED',
      docRef: `AIT-DOC-${Math.floor(1000 + Math.random() * 9000)}`,
      summary: `Corporate clearance file uploaded by recruiter for Sagar Institute Of Science & Technology Placement Committee verification and audit.`,
      content: `========================================================================
APEX INSTITUTE OF TECHNOLOGY - CORPORATE CLEARANCE ATTACHMENT
========================================================================
FILE NAME        : ${file.name}
UPLOAD TIMESTAMP : ${now.toISOString()}
SIZE             : ${sizeStr}
RECRUITER        : ${repName} (${companyName})
STATUS           : VERIFIED FOR CAMPUS DRIVE 2026

This document has been securely verified and attached to the employer
corporate dossier on the SkillBridge Campus Placement Node.
========================================================================`,
    };

    const updated = [newDoc, ...documents];
    setDocuments(updated);
    try {
      localStorage.setItem('skillbridge_company_institution_docs', JSON.stringify(updated));
    } catch (err) {
      console.error('Error saving institution document:', err);
    }
    triggerToast(`Document "${file.name}" uploaded successfully!`);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteDoc = (id: string, name: string) => {
    const updated = documents.filter((d) => d.id !== id);
    setDocuments(updated);
    try {
      localStorage.setItem('skillbridge_company_institution_docs', JSON.stringify(updated));
    } catch (err) {
      console.error('Error removing institution document:', err);
    }
    triggerToast(`Removed document: ${name}`);
  };

  const handleSave = async () => {
    updateProfile({
      companyName,
      industry: sector,
      website,
      location,
      bio,
      recruiterName: repName,
      recruiterTitle: repTitle,
      recruiterEmail: repEmail,
      recruiterPhone: repPhone,
    });
    setHasUnsavedChanges(false);
    triggerToast('Company profile updated successfully and synchronized across all dashboards.');
  };

  const handleConfirmSubmit = () => {
    setShowConfirmModal(false);
    setVerificationState('pending');
    triggerToast('Profile submitted for college administrative review.');
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* State Switcher Top Ribbon */}
      <div className="w-full bg-[#020e21]/80 backdrop-blur-md border-b border-[#1b304c] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-secondary" />
            <span className="text-xs uppercase tracking-wider text-[#c2c6d6] font-bold">
              Review Verification State:
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setVerificationState('approved');
                triggerToast('Simulating Approved Verification Standing.');
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                verificationState === 'approved'
                  ? 'bg-secondary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Approved State
            </button>
            <button
              onClick={() => {
                setVerificationState('pending');
                triggerToast('Simulating Pending Review Standing.');
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                verificationState === 'pending'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Pending Review State
            </button>
            <button
              onClick={() => {
                setVerificationState('action');
                triggerToast('Simulating Action Required Standing.');
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                verificationState === 'action'
                  ? 'bg-red-500 text-white'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              Action Required State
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
            <span className="text-white font-medium">Company Profile &amp; Verification</span>
            <span className="ml-2 px-2 py-0.5 rounded bg-[#132033] text-secondary font-mono text-[10px] font-bold tracking-wider uppercase">
              EMPLOYER NODE
            </span>
          </div>

          <div className="flex items-center gap-3">
            {hasUnsavedChanges && (
              <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-semibold">
                Unsaved Changes
              </span>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                Corporate Profile &amp; Institutional Verification
              </h1>
              <span className="bg-[#132033] px-2 py-0.5 rounded text-tertiary font-mono text-[10px] uppercase font-bold tracking-wider">
                CAMPUS PARTNER
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1.5 max-w-3xl leading-relaxed">
              Maintain your official corporate identity, campus recruitment leads, collaboration preferences, and collegiate clearance documents for Sagar Institute Of Science & Technology.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Main Form Sections (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Organizational Identity */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-[#1b304c]/60 text-primary">
                <Building2 className="w-5 h-5" />
                <h2 className="text-base font-bold text-white font-display">
                  1. Organizational Identity &amp; Corporate Details
                </h2>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Legal Company Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={e => {
                        setCompanyName(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Industry Sector / Domain <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={sector}
                      onChange={e => {
                        setSector(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Official Website <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        value={website}
                        onChange={e => {
                          setWebsite(e.target.value);
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                      />
                      <Globe className="w-4 h-4 text-[#8c909f] absolute left-3 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#c2c6d6] font-semibold mb-1">
                      Corporate Hub / Location <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={location}
                        onChange={e => {
                          setLocation(e.target.value);
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                      />
                      <MapPin className="w-4 h-4 text-[#8c909f] absolute left-3 top-3" />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#c2c6d6] font-semibold">
                      Institutional Overview &amp; Mission Statement <span className="text-red-400">*</span>
                    </label>
                    <span className="text-[11px] text-[#8c909f] font-mono">{bio.length} / 500</span>
                  </div>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={e => {
                      setBio(e.target.value.slice(0, 500));
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full p-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs leading-relaxed resize-none"
                  />
                  <p className="text-[11px] text-[#8c909f] mt-1">
                    Displayed as your primary introduction in the SISTec Placement Catalogue and employer directory.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Representative & Recruitment Leads */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b304c]/60">
                <div className="flex items-center gap-2.5 text-secondary">
                  <Users className="w-5 h-5" />
                  <h2 className="text-base font-bold text-white font-display">
                    2. Representative &amp; Recruitment Leads
                  </h2>
                </div>
                <span className="text-xs text-secondary font-mono">Primary Contact Details</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Primary Representative Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={repName}
                    onChange={e => {
                      setRepName(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Job Title / Designation <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={repTitle}
                    onChange={e => {
                      setRepTitle(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Business Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={repEmail}
                    onChange={e => {
                      setRepEmail(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#c2c6d6] font-semibold mb-1">
                    Direct Phone Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    value={repPhone}
                    onChange={e => {
                      setRepPhone(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Campus Collaboration Preferences */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b304c]/60">
                <div className="flex items-center gap-2.5 text-secondary">
                  <GraduationCap className="w-5 h-5" />
                  <h2 className="text-base font-bold text-white font-display">
                    3. Campus Collaboration Preferences
                  </h2>
                </div>
                <span className="text-xs text-[#8c909f] font-mono">Employer Preferences</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                {[
                  { key: 'internships', label: 'Internships', sub: 'Summer & Semester Co-ops' },
                  { key: 'fulltime', label: 'Entry-Level Full-Time Roles', sub: 'Graduate cohort opportunities' },
                  { key: 'capstone', label: 'Live Capstone Projects', sub: 'Industry-backed mentoring' },
                  { key: 'mentorship', label: 'Engineering Mentorship', sub: 'Mock interviews & tech talks' },
                  { key: 'workshops', label: 'Technical Workshops', sub: 'Guest presentations & seminars' },
                  { key: 'research', label: 'Research Collaboration', sub: 'Academic & R&D exploration' },
                ].map(item => {
                  const isChecked = (prefs as any)[item.key];
                  return (
                    <label
                      key={item.key}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[#020e21] hover:bg-[#18283e] border border-[#1b304c] cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={e => {
                          setPrefs(p => ({ ...p, [item.key]: e.target.checked }));
                          setHasUnsavedChanges(true);
                        }}
                        className="mt-0.5 w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
                      />
                      <div>
                        <span className="font-bold text-white block">{item.label}</span>
                        <span className="text-[11px] text-[#8c909f]">{item.sub}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Verification Status & Documents (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Verification Status Card */}
            <div className={`bg-[#132033] rounded-xl p-6 shadow-xl border ${
              verificationState === 'approved'
                ? 'border-secondary/40'
                : verificationState === 'action'
                ? 'border-red-500/40'
                : 'border-primary/40'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider text-[#8c909f] font-mono font-bold">
                  Verification Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                    verificationState === 'approved'
                      ? 'bg-secondary/15 text-secondary border border-secondary/30'
                      : verificationState === 'action'
                      ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                      : 'bg-primary/15 text-primary border border-primary/30'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      verificationState === 'approved'
                        ? 'bg-secondary'
                        : verificationState === 'action'
                        ? 'bg-red-500'
                        : 'bg-primary animate-pulse'
                    }`}
                  ></span>
                  {verificationState === 'approved'
                    ? 'Approved (Sample Data)'
                    : verificationState === 'action'
                    ? 'Action Required'
                    : 'Pending Review'}
                </span>
              </div>

              <h3 className="text-base font-bold text-white font-display mb-1">
                Company Verification Standing
              </h3>
              <p className="text-xs text-[#c2c6d6] mb-4">
                Simulated verification standing for Sagar Institute Of Science & Technology single-campus sandbox.
              </p>

              <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-2 text-xs mb-4">
                <div className="flex justify-between pb-1.5 border-b border-[#1b304c]/60">
                  <span className="text-[#8c909f]">Status:</span>
                  <span className="text-white font-semibold">
                    {verificationState === 'approved' ? 'Verified Partner' : 'Under Review'}
                  </span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-[#1b304c]/60">
                  <span className="text-[#8c909f]">Queue Reference:</span>
                  <span className="text-secondary font-mono text-[11px]">SAMPLE-PREVIEW-QUEUE-2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8c909f]">Reviewed By:</span>
                  <span className="text-white">SISTec Central TPO</span>
                </div>
              </div>

              <button
                onClick={() => setShowConfirmModal(true)}
                className="w-full py-2.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Submit for College Review</span>
              </button>
            </div>

            {/* Institution-Requested Documents */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1b304c]/60">
                <div className="flex items-center gap-2 text-secondary">
                  <FileText className="w-4 h-4" />
                  <h3 className="text-sm font-bold text-white font-display">
                    Institution Documents
                  </h3>
                </div>
                <span className="text-xs text-[#4fdbc8] font-mono bg-[#04b4a2]/15 px-2 py-0.5 rounded border border-[#04b4a2]/30 font-bold">
                  {documents.length} File{documents.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-xl bg-[#020e21] border border-[#1b304c] hover:border-primary/40 transition-all flex flex-col gap-2 group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="truncate pr-1">
                        <button
                          type="button"
                          onClick={() => setSelectedDocForPreview(doc)}
                          className="text-xs font-bold text-white hover:text-primary transition-colors text-left block truncate font-display cursor-pointer"
                          title="Click to preview document"
                        >
                          {doc.name}
                        </button>
                        <span className="text-[10px] text-[#4fdbc8] font-mono block mt-0.5">
                          {doc.category}
                        </span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0 font-bold">
                        Verified
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#1b304c]/50 text-[11px] text-[#8c909f]">
                      <span className="font-mono text-[10px]">{doc.fileSize} · {doc.uploadedDate}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDocForPreview(doc)}
                          className="p-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#adc6ff] hover:text-white border border-[#1b304c] transition-colors cursor-pointer"
                          title="Preview Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadDoc(doc)}
                          className="p-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-primary hover:text-white border border-[#1b304c] transition-colors cursor-pointer"
                          title="Download Document"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {documents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc.id, doc.name)}
                            className="p-1.5 rounded-lg bg-[#0e1c2f] hover:bg-red-500/20 text-[#8c909f] hover:text-red-400 border border-[#1b304c] transition-colors cursor-pointer"
                            title="Remove Document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Hidden File Input & Upload Trigger Area */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-4 rounded-xl border-2 border-dashed border-[#1b304c] hover:border-primary/60 hover:bg-[#0e1c2f]/40 text-center cursor-pointer transition-all group"
                >
                  <Upload className="w-6 h-6 text-[#8c909f] group-hover:text-primary mx-auto mb-1 transition-colors" />
                  <span className="text-xs font-bold text-white group-hover:text-primary block transition-colors">
                    Upload Clearance Document
                  </span>
                  <span className="text-[10px] text-[#8c909f]">
                    PDF, DOCX up to 10MB (Click to browse file)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview & Clearance Modal */}
      {selectedDocForPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-2xl max-w-2xl w-full border border-[#1b304c] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#1b304c] flex items-center justify-between bg-[#0e1c2f]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#04b4a2]/15 text-[#4fdbc8] border border-[#04b4a2]/30 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedDocForPreview.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-[#8c909f]">
                    <span>{selectedDocForPreview.category}</span>
                    <span>·</span>
                    <span className="font-mono">{selectedDocForPreview.fileSize}</span>
                    <span>·</span>
                    <span className="text-[#4fdbc8] font-mono">Ref: {selectedDocForPreview.docRef}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocForPreview(null)}
                className="p-1.5 rounded-lg text-[#8c909f] hover:text-white hover:bg-[#1d2a3e] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content / Preview Area */}
            <div className="p-5 overflow-y-auto space-y-4 font-mono text-xs text-[#c2c6d6] bg-[#061426]/70 leading-relaxed">
              <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c] space-y-2 font-sans text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#1b304c]/60">
                  <span className="text-[#8c909f]">Institutional Clearance Standing:</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#04b4a2]/15 text-[#4fdbc8] font-bold border border-[#04b4a2]/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified &amp; Compliant
                  </span>
                </div>
                <p className="text-xs text-[#c2c6d6]">
                  {selectedDocForPreview.summary}
                </p>
              </div>

              {/* Document Text Body */}
              <pre className="p-4 rounded-xl bg-[#020e21] border border-[#1b304c] whitespace-pre-wrap font-mono text-[11px] text-[#adc6ff] leading-relaxed select-text">
                {selectedDocForPreview.content}
              </pre>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#1b304c] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0e1c2f] text-xs">
              <span className="text-[#8c909f] font-mono text-[11px]">
                SISTec Placement Node Verified · SHA-256 Validated
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadDoc(selectedDocForPreview)}
                  className="px-4 py-2 rounded-lg bg-primary text-black font-bold hover:bg-[#8eb3ff] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDocForPreview(null)}
                  className="px-4 py-2 rounded-lg bg-[#1d2a3e] hover:bg-[#28354a] text-white font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-xl p-6 max-w-md w-full border border-[#1b304c] shadow-2xl space-y-4">
            <div className="flex items-start gap-3 text-secondary">
              <ShieldCheck className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  Submit Profile for College Review (Demo)
                </h3>
                <p className="text-xs text-[#c2c6d6] mt-1">
                  Submitting your profile queues your credentials for review by the Sagar Institute Of Science & Technology Placement Committee.
                </p>
              </div>
            </div>

            <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] text-xs text-[#c2c6d6] space-y-1">
              <p>✓ Profile saved in single-campus preview environment</p>
              <p>✓ Status updates to Pending Review</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded bg-[#0e1c2f] text-white text-xs font-semibold hover:bg-[#1d2a3e]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="px-4 py-2 rounded bg-primary text-black text-xs font-bold hover:bg-[#8eb3ff]"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast popup */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
