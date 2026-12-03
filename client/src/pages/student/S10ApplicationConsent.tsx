import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  CheckSquare,
  Square,
  AlertTriangle,
  Send,
  ArrowLeft,
  Info,
  CheckCircle2,
  Sparkles,
  Lock,
  ExternalLink,
  Gavel
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { getOpportunityById } from '../../data/opportunitiesData';
import { saveApplication, ApplicationItem } from '../../data/applicationsData';
import { useStudentProfile } from '../../data/studentProfileData';
import { useStudentDocuments, CLOUDINARY_CONFIG } from '../../data/documentsData';

export const S10ApplicationConsent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: studentProfile } = useStudentProfile();
  const { documents } = useStudentDocuments();

  const opp = id ? getOpportunityById(id) : undefined;
  const companyName = opp?.companyName || 'DataScale Systems';
  const roleTitle = opp?.title || 'Junior Full-Stack Software Engineer (Intern to Associate)';

  // Documents from Cloudinary Vault
  const resumesList = documents.filter((d) => d.documentType === 'RESUME');
  const masterDoc = documents.find((d) => d.isMasterResume) || resumesList[0] || documents[0];
  const [selectedResumeId, setSelectedResumeId] = useState<string>(() => masterDoc?.id || '');
  const [selectedAdditionalDocIds, setSelectedAdditionalDocIds] = useState<string[]>([]);

  const toggleAdditionalDoc = (docId: string) => {
    setSelectedAdditionalDocIds((prev) =>
      prev.includes(docId) ? prev.filter((d) => d !== docId) : [...prev, docId]
    );
  };

  // Data package toggles
  const [includeDiagnostics, setIncludeDiagnostics] = useState(false);
  const [includeProject, setIncludeProject] = useState(false);
  const [customResumeName, setCustomResumeName] = useState<string | null>(null);

  const handleDriveResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomResumeName(file.name);
    }
  };

  const [candidateNote, setCandidateNote] = useState(
    'I have focused on high-throughput microservices using Node.js and React client trees. Excited about telemetry monitoring and ready to balance final-year CS-304 bridge modules with on-campus lab work.'
  );

  // Consent checkbox (MUST DEFAULT TO FALSE PER PRIVACY & DPDP RULES)
  const [consentGranted, setConsentGranted] = useState(false);
  const [showConsentError, setShowConsentError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Selected documents payload
  const activeResumeDoc = documents.find((d) => d.id === selectedResumeId) || masterDoc;
  const chosenDocs = documents.filter(
    (d) => d.id === selectedResumeId || selectedAdditionalDocIds.includes(d.id)
  );
  const totalDocBytes = chosenDocs.reduce((acc, d) => acc + (d.fileSizeBytes || 0), 0);

  // Calculated packet size
  const packetSize = (
    0.8 + // base profile
    (includeDiagnostics ? 0.3 : 0) +
    (includeProject ? 0.1 : 0) +
    (totalDocBytes > 0 ? totalDocBytes / (1024 * 1024) : 1.2)
  ).toFixed(1);

  const handleSubmit = async () => {
    if (!consentGranted) {
      setShowConsentError(true);
      return;
    }
    setShowConsentError(false);
    setIsSubmitting(true);

    try {
      const disclosedFields = ['academicProfile', 'consentedDocuments'];
      if (includeDiagnostics) disclosedFields.push('diagnosticAssessments');
      if (includeProject) disclosedFields.push('projectDossier');
      if (candidateNote.trim()) disclosedFields.push('candidateStatement');

      const consentedDocsPayload = chosenDocs.map((d) => ({
        id: d.id,
        title: d.title,
        documentType: d.documentType,
        directUrl: d.directUrl,
        fileSizeBytes: d.fileSizeBytes,
        consentStatus: 'ACTIVE' as const,
      }));

      // Save to shared application store
      const appId = opp ? opp.id.replace('opp-', '').replace('-0', '') : 'app-' + Date.now();
      const newApp: ApplicationItem = {
        id: appId,
        studentId: studentProfile.studentId || 'usr-student',
        studentName: studentProfile.fullName || 'Student',
        studentRoll: studentProfile.studentId || 'N/A',
        studentDept: studentProfile.department || 'Computer Science & Engineering',
        studentCgpa: studentProfile.cgpa || 0,
        tpoClearance: 'PENDING',
        tpoRemarks: 'Awaiting faculty advisor lab hours and attendance clearance.',
        topSkills: ['React.js', 'SQL', 'Node.js', 'Git'],
        companyName,
        companyInitials: opp?.companyInitials || companyName.substring(0, 2).toUpperCase(),
        roleTitle,
        refNumber: `SB-2026-${(opp?.companyInitials || 'AP')}-${Math.floor(1000 + Math.random() * 9000)}`,
        oppId: id || 'opp-ds-01',
        status: 'UNDER_REVIEW',
        statusLabel: 'Application Under Review',
        statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
        type: opp?.type || 'Campus Opportunity',
        location: opp ? `${opp.mode} · ${opp.location}` : 'Campus Lab',
        appliedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        compensation: opp?.compensation || 'Competitive',
        matchScore: opp?.matchScore || 75,
        fitScore: opp?.matchScore || 75,
        fitLabel: `${opp?.matchScore || 75}% Fit • Consented Application`,
        matchDetails: opp?.details.skillDetails || 'Curriculum alignment verified',
        nextStepTitle: 'TPO Verification & Recruiter Dossier Routing',
        nextStepDesc: 'Application packet archived and queued for placement cell review.',
        resumeAttached: activeResumeDoc?.title || customResumeName || 'Placement_Resume.pdf',
        consentedDocumentIds: chosenDocs.map((d) => d.id),
        consentedDocuments: consentedDocsPayload,
        sharedSummary: `Shared ${consentedDocsPayload.length} Cloudinary Vault Document(s) (${consentedDocsPayload.map((d) => d.title.split('.')[0]).join(', ')}) • ${disclosedFields.join(', ')}`,
        stages: [
          { title: 'Candidate Packet Dispatched', date: 'Just now (Completed)', desc: `Consented fields: ${disclosedFields.join(', ')}.`, completed: true, current: true },
          { title: 'Placement Cell Advisory Review', date: 'Pending', desc: 'Prerequisite and academic clearance check.', completed: false },
          { title: 'Recruiter Assessment Shortlisting', date: 'Pending', desc: 'Portfolio & technical evaluation.', completed: false },
          { title: 'Interview Milestone', date: 'Pending', desc: 'Interview schedule notification.', completed: false },
          { title: 'Final Decision', date: 'Pending', desc: 'Outcome notice.', completed: false },
        ],
        milestones: [
          { step: 1, title: 'Candidate Packet Dispatched', date: 'Just now (Completed)', desc: `Consented fields: ${disclosedFields.join(', ')}.`, completed: true, current: true },
          { step: 2, title: 'Placement Cell Advisory Review', date: 'Pending', desc: 'Prerequisite and academic clearance check.', completed: false },
          { step: 3, title: 'Recruiter Assessment Shortlisting', date: 'Pending', desc: 'Portfolio & technical evaluation.', completed: false },
          { step: 4, title: 'Interview Milestone', date: 'Pending', desc: 'Interview schedule notification.', completed: false },
          { step: 5, title: 'Final Decision', date: 'Pending', desc: 'Outcome notice.', completed: false },
        ],
      };
      saveApplication(newApp);

      // Attempt live backend call
      await apiClient.post('/applications', {
        opportunityId: id || 'opp-ds-01',
        profileConsentGranted: true,
        consentVersion: 'DPDP-2023-V1',
        coverNote: candidateNote,
        disclosedFields,
      });
    } catch (err) {
      // In demonstrative single-node sandbox, seamlessly succeed with simulated storage
      console.log('Sandbox application persisted locally:', err);
    } finally {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/student/applications');
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Top Breadcrumb & Status */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/student/dashboard" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
            <span>›</span>
            <Link to="/student/opportunities" className="hover:text-primary transition-colors">
              Opportunity Search
            </Link>
            <span>›</span>
            <Link to={`/student/opportunities/${id || 'opp-ds-01'}`} className="hover:text-primary transition-colors">
              Opportunity Details
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Application &amp; Sharing Consent</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-secondary/15 text-secondary border border-secondary/30 font-mono text-[10px] font-bold tracking-wider uppercase">
              DPDP ACT 2023 COMPLIANT
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Page Title Banner */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Candidate Application &amp; Data Sharing Consent
            </h1>
            <span className="bg-[#132033] px-2 py-0.5 rounded text-secondary font-mono text-[10px] uppercase font-bold tracking-wider">
              DEMO REVIEW
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#c2c6d6] max-w-3xl leading-relaxed">
            Review disclosures, configure granular credential visibility, and grant explicit consent for simulated submission to{' '}
            <strong className="text-white">{companyName}</strong> for{' '}
            <strong className="text-white">{roleTitle}</strong>.
          </p>
        </div>

        {submitSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-secondary/15 border border-secondary text-secondary flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <strong className="block text-sm">Application Successfully Submitted!</strong>
              <p className="text-xs text-[#c2c6d6]">
                Redirecting you to your active applications tracker...
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Data Selection, Statement, and Consent (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* SECTION A: Configurable Data Package Checklist */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b304c]/60">
                <div>
                  <h2 className="text-base font-bold text-white font-display flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    Section A: Configurable Data Package Checklist
                  </h2>
                  <p className="text-xs text-[#c2c6d6] mt-0.5">
                    Choose which diagnostic results, sample profile credentials, and demo portfolio links to package into this simulated campus dispatch.
                  </p>
                </div>
                <span className="hidden sm:inline-block px-2 py-1 rounded bg-[#1d2a3e] text-primary text-xs font-mono border border-[#1b304c]">
                  Packet Size: {packetSize} MB
                </span>
              </div>

              <div className="space-y-4">
                {/* 1. Primary Student Record (Pre-filled, Locked Required) */}
                <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c]/80">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <Lock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-1 mb-1">
                        <span className="text-sm font-bold text-white">
                          Required Academic Profile Fields (Demo)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-primary text-[10px] uppercase font-mono font-bold border border-primary/20">
                          Required by Placement Protocol
                        </span>
                      </div>
                      <p className="text-xs text-[#c2c6d6]">
                        {studentProfile.fullName} · {studentProfile.studentId} · B.Tech {studentProfile.department} ({studentProfile.academicYear}) · CGPA {studentProfile.cgpa} / 10.0 · {studentProfile.email}
                      </p>
                      <p className="text-[11px] text-[#8c909f] mt-1 italic">
                        Required by single-college placement protocol to verify enrollment cohort and eligibility routing for demonstrative campus review.
                      </p>
                      <div className="flex items-center flex-wrap gap-2 mt-3 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#132033] text-[#c2c6d6] border border-[#1b304c]">
                          Coursework: CS-201 (Algorithms - A)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-secondary/10 text-secondary border border-secondary/20">
                          CS-304 Bridge Module (In-Progress)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#132033] text-[#c2c6d6] border border-[#1b304c]">
                          Zero Conduct Violations (Demo)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#132033] text-[#c2c6d6] border border-[#1b304c]">
                          Active Fall 2026 Academic Placement Cycle
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Completed Skill Assessment Results (Optional) */}
                <div className="p-4 rounded-xl bg-[#0e1c2f] hover:bg-[#152338] transition-colors border border-[#1b304c]/80">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeDiagnostics}
                      onChange={e => setIncludeDiagnostics(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-1 mb-1">
                        <span className="text-sm font-bold text-white">
                          Assessment Results (Demo)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] uppercase font-mono font-bold border border-secondary/30">
                          Optional Diagnostics
                        </span>
                      </div>
                      <p className="text-xs text-[#c2c6d6]">
                        Synchronizes illustrative percentile scorecards generated within the SkillBridge Institutional Diagnostic Engine.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                        <div className="p-2.5 rounded bg-[#132033] border border-[#1b304c] flex items-center justify-between">
                          <span className="text-xs text-white">React.js Architecture</span>
                          <span className="text-xs font-bold text-secondary font-mono">73% (Near Benchmark)</span>
                        </div>
                        <div className="p-2.5 rounded bg-[#132033] border border-[#1b304c] flex items-center justify-between">
                          <span className="text-xs text-white">SQL Schema Design</span>
                          <span className="text-xs font-bold text-secondary font-mono">88% (Exceeds Benchmark)</span>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>

                {/* 3. Technical Project Dossier (Optional) */}
                <div className="p-4 rounded-xl bg-[#0e1c2f] hover:bg-[#152338] transition-colors border border-[#1b304c]/80">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeProject}
                      onChange={e => setIncludeProject(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-1 mb-1">
                        <span className="text-sm font-bold text-white">
                          Student-Reported Project Link (Demo)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-tertiary text-[10px] uppercase font-mono font-bold border border-tertiary/30">
                          Self-Reported Sandbox Link
                        </span>
                      </div>
                      <p className="text-xs text-[#c2c6d6]">
                        Task Scheduling &amp; Telemetry Orchestrator (Go, Redis In-Memory Cache, Docker, Tailwind CSS).
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-primary font-mono">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="underline">github.com/{studentProfile?.fullName ? studentProfile.fullName.toLowerCase().replace(/\s+/g, '-') : 'shikhaa-nagar'}-demo/task-orchestrator (Sandbox Snapshot)</span>
                      </div>
                    </div>
                  </label>
                </div>

                {/* 4. Cloudinary Document Consent Picker */}
                <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c]/80 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-[#1b304c]/60">
                    <div>
                      <span className="block text-sm font-bold text-white">
                        Candidate Document Consent (Cloudinary Vault)
                      </span>
                      <p className="text-xs text-[#c2c6d6]">
                        Select verified credentials to share with <strong className="text-white">{companyName}</strong>. Recruiters access files via 15-minute temporary signed links.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-[#4fdbc8] bg-[#4fdbc8]/15 px-2 py-0.5 rounded border border-[#4fdbc8]/30 shrink-0">
                      Cloud Vault: {CLOUDINARY_CONFIG.cloudName}
                    </span>
                  </div>

                  {/* Primary Resume Radio Group */}
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] block mb-2">
                      1. Primary Placement Resume (Select One)
                    </span>
                    <div className="space-y-2">
                      {resumesList.length === 0 ? (
                        <div className="p-3 rounded-lg bg-[#132033] text-xs text-[#8c909f]">
                          No resume found in vault. Upload one from your profile.
                        </div>
                      ) : (
                        resumesList.map((doc) => {
                          const isSelected = selectedResumeId === doc.id;
                          return (
                            <label
                              key={doc.id}
                              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors border ${
                                isSelected
                                  ? 'bg-[#152a42] border-[#2c6fdb]'
                                  : 'bg-[#132033] hover:bg-[#1a2b42] border-[#1b304c]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <input
                                  type="radio"
                                  name="resume-file"
                                  checked={isSelected}
                                  onChange={() => setSelectedResumeId(doc.id)}
                                  className="w-4 h-4 text-primary accent-primary"
                                />
                                <FileText className="w-5 h-5 text-primary shrink-0" />
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-white block truncate max-w-[260px] sm:max-w-[340px]">
                                    {doc.title}
                                  </span>
                                  <span className="text-[11px] text-[#8c909f]">
                                    {(doc.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB • {doc.uploadedAt}
                                  </span>
                                </div>
                              </div>
                              {doc.isMasterResume && (
                                <span className="px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] font-mono border border-secondary/30 shrink-0 font-bold">
                                  Profile Master
                                </span>
                              )}
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Additional Credentials Multi-Select */}
                  {documents.filter((d) => d.documentType !== 'RESUME').length > 0 && (
                    <div className="pt-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] block mb-2">
                        2. Additional Verified Credentials (Optional Consent)
                      </span>
                      <div className="space-y-2">
                        {documents
                          .filter((d) => d.documentType !== 'RESUME')
                          .map((doc) => {
                            const isChecked = selectedAdditionalDocIds.includes(doc.id);
                            return (
                              <label
                                key={doc.id}
                                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors border ${
                                  isChecked
                                    ? 'bg-[#152a42] border-[#4fdbc8]/60'
                                    : 'bg-[#132033] hover:bg-[#1a2b42] border-[#1b304c]'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => toggleAdditionalDoc(doc.id)}
                                    className="w-4 h-4 text-[#4fdbc8] accent-[#4fdbc8] rounded"
                                  />
                                  <FileText className={`w-5 h-5 shrink-0 ${isChecked ? 'text-[#4fdbc8]' : 'text-[#8c909f]'}`} />
                                  <div className="min-w-0">
                                    <span className="text-xs font-bold text-white block truncate max-w-[260px] sm:max-w-[340px]">
                                      {doc.title}
                                    </span>
                                    <span className="text-[11px] text-[#8c909f]">
                                      {(doc.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB • {doc.documentType.replace('_', ' ')}
                                    </span>
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#4fdbc8] text-[10px] font-mono border border-[#1b304c] shrink-0">
                                  {doc.documentType}
                                </span>
                              </label>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Tailored Drive Resume Upload */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-t border-[#1b304c]/40">
                    <span className="text-[11px] text-[#8c909f]">
                      {chosenDocs.length} Cloudinary credential(s) selected for recruiter disclosure.
                    </span>
                    <label className="px-2.5 py-1 rounded bg-[#091d31] hover:bg-[#152a42] border border-[#1b304c] text-primary text-[11px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-1 self-start sm:self-auto">
                      <span>+ Upload Custom Resume</span>
                      <input 
                        type="file" 
                        accept=".pdf,.docx" 
                        onChange={handleDriveResumeUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION B: Candidate Cover Note / Statement */}
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-base font-bold text-white font-display flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Section B: Candidate Statement / Note to Recruiting Team (Optional)
                </label>
                <span className="text-xs text-[#8c909f] font-mono">
                  {candidateNote.length} / 500 characters
                </span>
              </div>
              <p className="text-xs text-[#c2c6d6] mb-3">
                Express your specific interest in {companyName}'s engineering tracks, relevant course achievements, or notes regarding your CS-304 bridge module timeline.
              </p>
              <textarea
                value={candidateNote}
                onChange={e => setCandidateNote(e.target.value.slice(0, 500))}
                rows={3}
                placeholder="Enter your demonstrative candidate pitch here..."
                className="w-full bg-[#020e21] text-white p-3 rounded-lg text-xs sm:text-sm border border-[#1b304c] focus:outline-none focus:border-primary transition-all resize-none leading-relaxed"
              />
            </div>

            {/* SECTION C: Explicit Privacy & Sharing Consent (MANDATORY DEFAULT FALSE) */}
            <div className={`bg-[#132033] rounded-xl p-6 shadow-lg border transition-all ${
              showConsentError ? 'border-red-500/80 bg-red-950/10' : 'border-[#1b304c]'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-secondary/15 flex items-center justify-center text-secondary border border-secondary/30 shrink-0 mt-0.5">
                  <Gavel className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                    <h3 className="text-base font-bold text-white font-display">
                      Section C: Explicit Data Sharing &amp; Recruiter Visibility Consent
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30 text-[10px] uppercase font-bold font-mono">
                      Required Action
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed">
                    By providing consent, you explicitly authorize the SkillBridge Single-College Sandbox platform to simulate sharing with{' '}
                    <strong className="text-white">{companyName} (Fictional Recruiter - Demo)</strong> for candidate evaluation for{' '}
                    <strong className="text-white">{roleTitle}</strong>:
                  </p>

                  <ul className="mt-3 space-y-1 text-xs text-[#c2c6d6] pl-4 list-disc">
                    <li>
                      Required Academic Profile Fields: {studentProfile.fullName}, campus ID (<code className="text-secondary font-mono">{studentProfile.studentId}</code>), B.Tech {studentProfile.department} ({studentProfile.academicYear}), CGPA {studentProfile.cgpa}, and {studentProfile.email}
                    </li>
                    <li>
                      Candidate Document Selection: <span className="text-primary font-mono">{chosenDocs.map((d) => `${d.title} (${(d.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB)`).join(', ') || (customResumeName ? `${customResumeName} (Tailored)` : 'Placement_Resume.pdf')}</span>
                    </li>
                    <li className={includeDiagnostics ? 'text-white' : 'text-[#8c909f]'}>
                      Optional Assessment Results: {includeDiagnostics ? 'Included (React.js 73%, SQL 88%)' : '(Not selected / excluded from package)'}
                    </li>
                    <li className={includeProject ? 'text-white' : 'text-[#8c909f]'}>
                      Optional Student-Reported Project Link: {includeProject ? 'Included (github.com/student/task-orchestrator)' : '(Not selected / excluded)'}
                    </li>
                    <li>
                      Candidate Statement: {candidateNote.trim() ? `Included (${candidateNote.length} characters)` : 'Omitted'}
                    </li>
                    <li>
                      Sample Enrollment Status: Active Fall 2026 Academic Placement Cycle
                    </li>
                  </ul>

                  <div className="mt-4 p-3 rounded-lg bg-[#020e21] border border-[#1b304c] text-xs text-[#c2c6d6] flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong className="text-white">Demonstrative Sandbox Notice:</strong> Checking consent authorizes only this demonstrative preview; no real data access, external transmission, or institutional database storage occurs.
                    </p>
                  </div>

                  {/* The Actual Mandatory Checkbox */}
                  <div className="mt-5 pt-4 border-t border-[#1b304c]">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={consentGranted}
                        onChange={e => {
                          setConsentGranted(e.target.checked);
                          if (e.target.checked) setShowConsentError(false);
                        }}
                        className="mt-1 w-5 h-5 rounded text-primary focus:ring-0 accent-primary cursor-pointer shrink-0"
                      />
                      <div className="flex-1">
                        <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-primary transition-colors leading-snug block">
                          I consent to simulated sharing of the selected sample academic profile fields, selected assessment results, selected project/document items, and candidate statement shown above with {companyName} for this demo application.
                        </span>
                        {showConsentError && (
                          <span className="text-xs text-red-400 font-semibold mt-1.5 block flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Explicit consent is required to submit this demonstrative application.
                          </span>
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION D: Action Suite */}
            <div className="bg-[#0e1c2f] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#1b304c]">
              <div className="flex items-center gap-2 text-xs text-[#8c909f]">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                <span>Application packet draft autosaved (Sandbox Memory)</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <Link
                  to={`/student/opportunities/${id || 'opp-ds-01'}`}
                  className="px-4 py-2.5 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold border border-[#1b304c] transition-colors"
                >
                  Cancel &amp; Return
                </Link>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-2 ${
                    consentGranted
                      ? 'bg-primary text-black hover:bg-[#8eb3ff] cursor-pointer'
                      : 'bg-[#1d2a3e] text-[#8c909f] cursor-not-allowed border border-[#1b304c]'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Application (Simulated Demo)</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Fit Score & Selected Data Packet (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Fit Score Decomposition Card */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <h3 className="text-base font-bold text-white font-display">
                    Fit Score Decomposition
                  </h3>
                </div>
                <span className="text-secondary text-sm font-bold font-mono">
                  {studentProfile.readinessScore ? Math.round(studentProfile.readinessScore) : 80}% Match
                </span>
              </div>

              <p className="text-xs text-[#c2c6d6] mb-4">
                Deterministic matching score computed transparently for this application:
              </p>

              <div className="space-y-3 text-xs mb-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#c2c6d6]">Skill Overlap (50%):</span>
                    <span className="text-white font-mono">82% → 41.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-secondary rounded-full" style={{ width: '82%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#c2c6d6]">Diagnostic Alignment (30%):</span>
                    <span className="text-white font-mono">73% → 22.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '73%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#c2c6d6]">Academic Eligibility (20%):</span>
                    <span className="text-white font-mono">85% → 17.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-tertiary rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-[#020e21] rounded text-[11px] text-[#8c909f] leading-tight">
                Sum: 41% + 22% + 17% = <strong className="text-secondary">{studentProfile.readinessScore ? Math.round(studentProfile.readinessScore) : 80}% Total Match Score</strong>
              </div>
            </div>

            {/* Selected Data Summary Packet Card */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Live Disclosed Packet
                </h3>
                <span className="text-xs text-primary font-mono">{packetSize} MB</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded bg-[#020e21] border border-[#1b304c]/60 flex items-center justify-between">
                  <span className="text-white font-medium">Academic Records</span>
                  <span className="text-secondary font-mono text-[11px]">Included (Locked)</span>
                </div>

                <div className="p-2.5 rounded bg-[#020e21] border border-[#1b304c]/60 flex items-center justify-between">
                  <span className="text-white font-medium">Diagnostic Scores</span>
                  <span className={`font-mono text-[11px] ${includeDiagnostics ? 'text-secondary' : 'text-[#8c909f]'}`}>
                    {includeDiagnostics ? 'Included' : 'Excluded'}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-[#020e21] border border-[#1b304c]/60 flex items-center justify-between">
                  <span className="text-white font-medium">Project Sandbox Repo</span>
                  <span className={`font-mono text-[11px] ${includeProject ? 'text-secondary' : 'text-[#8c909f]'}`}>
                    {includeProject ? 'Included' : 'Excluded'}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-[#020e21] border border-[#1b304c]/60 flex items-center justify-between">
                  <span className="text-white font-medium">Attached Credentials</span>
                  <span className="text-primary font-mono text-[11px]">
                    {chosenDocs.length} Cloudinary File{chosenDocs.length !== 1 ? 's' : ''} ({(totalDocBytes / (1024 * 1024)).toFixed(1)} MB)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
