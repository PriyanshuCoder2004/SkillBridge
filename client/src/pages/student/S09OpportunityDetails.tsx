import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronRight,
  Terminal,
  Cpu,
  Database,
  Layers,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Info,
  Calendar,
  UserCheck,
  Award
} from 'lucide-react';
import { api } from '../../api/client';
import { getOpportunityById, mapBackendOpportunity, Opportunity } from '../../data/opportunitiesData';
import { useStudentProfile } from '../../data/studentProfileData';

export const S09OpportunityDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: studentProfile } = useStudentProfile();
  const [liveOpp, setLiveOpp] = useState<Opportunity | undefined>(() =>
    id ? getOpportunityById(id) : undefined
  );
  const [isBookmarked, setIsBookmarked] = useState(Boolean(liveOpp?.isBookmarked));

  useEffect(() => {
    if (!id) return;
    api
      .get<{ opportunity: any }>(`/opportunities/${id}`)
      .then((res) => {
        if (res.success && res.data?.opportunity) {
          const mapped = mapBackendOpportunity(res.data.opportunity);
          setLiveOpp(mapped);
          setIsBookmarked(Boolean(mapped.isBookmarked));
        }
      })
      .catch(() => {});
  }, [id]);

  const matched = liveOpp || (id ? getOpportunityById(id) : undefined);

  const title = matched?.title || 'Junior Full-Stack Software Engineer (Intern to Associate)';
  const company = matched?.companyName || 'DataScale Systems';
  const initials = matched?.companyInitials || 'DS';
  const matchScore = matched?.matchScore || (studentProfile.readinessScore ? Math.round(studentProfile.readinessScore) : 80);
  const deadline = matched?.deadline || 'November 15, 2026';
  const comp = matched?.compensation || '₹35,000 / mo (Demo)';
  const mode = matched ? `${matched.mode} · ${matched.location}` : 'Hybrid · Campus Recruitment Drive (Demo)';
  const type = matched?.type || 'Campus Internship · 6 Months';
  const skills = matched?.skills || ['React.js', 'Node.js', 'PostgreSQL', 'RESTful APIs', 'Git'];
  const description = matched?.description || 'Focuses on responsive dashboard surfaces, internal telemetry APIs, and reactive data tables for institutional data processing.';

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-20">
      {/* Top Breadcrumb & Status Bar */}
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
            <span className="text-white font-medium truncate max-w-[240px] sm:max-w-none">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#132033] text-secondary font-mono text-[10px] font-bold tracking-wider uppercase border border-secondary/20">
              CAMPUS RECRUITMENT SPEC
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Main Opportunity Hero Header Card */}
        <div className="bg-[#132033] rounded-xl p-6 sm:p-8 mb-8 border border-[#1b304c] shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#1b304c]/60">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#020e21] border border-[#1b304c] flex items-center justify-center shrink-0 shadow-inner">
                <span className="font-display text-2xl font-bold text-primary tracking-tighter">
                  {initials}
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-base sm:text-lg font-bold text-white">{company}</span>
                  <span className="bg-[#020e21] px-2 py-0.5 rounded text-[#8c909f] text-[10px] uppercase font-bold font-mono">
                    Fictional Company Demo
                  </span>
                  <span className="bg-secondary/10 text-secondary border border-secondary/20 px-2 py-0.5 rounded text-[10px] uppercase font-bold font-mono">
                    Campus Drive Active
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-display font-bold text-white tracking-tight">
                  {title}
                </h1>
              </div>
            </div>

            {/* Right Quick Badges */}
            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/10 border border-secondary/25 text-secondary text-sm font-bold font-mono shadow-sm">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                <span>{matchScore}% Skill Match</span>
                <span className="text-[#8c909f] text-[10px] font-normal uppercase">(Illustrative)</span>
              </div>
              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium border transition-colors ${
                  isBookmarked
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-[#1b304c] text-[#8c909f] hover:text-white'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 fill-primary" />
                    <span>Saved in Postings</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Save Posting</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Key Facts Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0e1c2f] border border-[#1b304c] flex items-center justify-center text-primary">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#8c909f] block uppercase tracking-wider">
                  Role Type
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  6-Month Internship
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0e1c2f] border border-[#1b304c] flex items-center justify-center text-secondary">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#8c909f] block uppercase tracking-wider">
                  Work Mode
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white truncate max-w-[150px]">
                  {mode}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0e1c2f] border border-[#1b304c] flex items-center justify-center text-tertiary">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#8c909f] block uppercase tracking-wider">
                  Deadline
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  {deadline}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0e1c2f] border border-[#1b304c] flex items-center justify-center text-secondary">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#8c909f] block uppercase tracking-wider">
                  Compensation
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  {comp}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Two-Column Layout (8 cols left, 4 cols right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Detailed Spec, Duties, Skills, Protocols */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Role Overview & Project Scope */}
            <div className="bg-[#132033] rounded-xl p-6 sm:p-7 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 mb-4 text-primary">
                <Terminal className="w-5 h-5" />
                <h2 className="text-lg font-bold text-white font-display">
                  Role Overview &amp; Project Scope
                </h2>
              </div>
              <div className="space-y-3 text-sm text-[#c2c6d6] leading-relaxed">
                <p>
                  {company} is a fictional company profile designed for campus recruitment simulation. In this illustrative project scenario, a Junior Full-Stack Software Engineer intern contributes to prototype telemetry instrumentation panels, transforming high-velocity node signals into structured institutional analytics.
                </p>
                <p>
                  You will bridge our modern front-end presentation layer with distributed microservice endpoints. The primary charter involves crafting performant web clients with low latency metrics rendering, developing real-time reactive tables, and participating in system architectural reviews alongside principal college platform mentors.
                </p>
              </div>

              {/* Mini Inline Visualization: System Stack Architecture */}
              <div className="mt-6 p-4 bg-[#020e21] rounded-xl border border-[#1b304c]/60">
                <div className="flex items-center justify-between mb-3 text-xs">
                  <span className="font-bold text-[#8c909f] uppercase tracking-wider font-mono">
                    Architecture Pipeline Footprint
                  </span>
                  <span className="text-secondary font-semibold font-mono">Demo Architecture</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="bg-[#132033] p-3 rounded-lg border border-[#1b304c]/60">
                    <Layers className="w-5 h-5 text-primary mx-auto mb-1" />
                    <p className="text-xs font-bold text-white">Client Layer</p>
                    <p className="text-[11px] text-[#8c909f]">React 18 · TypeScript</p>
                  </div>
                  <div className="bg-[#132033] p-3 rounded-lg border border-[#1b304c]/60">
                    <Cpu className="w-5 h-5 text-secondary mx-auto mb-1" />
                    <p className="text-xs font-bold text-white">API Dispatch</p>
                    <p className="text-[11px] text-[#8c909f]">Node.js · REST / gRPC</p>
                  </div>
                  <div className="bg-[#132033] p-3 rounded-lg border border-[#1b304c]/60">
                    <Database className="w-5 h-5 text-tertiary mx-auto mb-1" />
                    <p className="text-xs font-bold text-white">Persistence</p>
                    <p className="text-[11px] text-[#8c909f]">PostgreSQL · Redis</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Core Responsibilities */}
            <div className="bg-[#132033] rounded-xl p-6 sm:p-7 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 mb-4 text-primary">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-lg font-bold text-white font-display">
                  Core Responsibilities
                </h2>
              </div>
              <ul className="space-y-3 text-sm text-[#c2c6d6]">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-2"></span>
                  <span>
                    Develop and maintain full-stack telemetry dashboards utilizing{' '}
                    <strong className="text-white">React 18, TypeScript, and modern Tailwind CSS</strong> with optimized bundle trees.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-2"></span>
                  <span>
                    Build reliable, documented{' '}
                    <strong className="text-white">Node.js / Express microservice APIs</strong> interfacing seamlessly with collegiate PostgreSQL cluster databases.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-2"></span>
                  <span>
                    Implement strict accessibility compliance (<strong className="text-white">WCAG 2.1 AA</strong>) and responsive, high-density views designed for campus computer workstation laboratories.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-2"></span>
                  <span>
                    Collaborate with senior technical architects in bi-weekly code reviews, schema migrations, and CI/CD workflow automation sessions.
                  </span>
                </li>
              </ul>
            </div>

            {/* Section 3: Required & Preferred Skills */}
            <div className="bg-[#132033] rounded-xl p-6 sm:p-7 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2.5 text-primary">
                  <Sparkles className="w-5 h-5" />
                  <h2 className="text-lg font-bold text-white font-display">
                    Required &amp; Preferred Skills
                  </h2>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-[#1d2a3e] text-secondary font-mono">
                  {studentProfile.fullName} Profile Match
                </span>
              </div>

              <div className="space-y-4">
                {/* Group A: Required Assessed Skills */}
                <div>
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-primary uppercase tracking-wider">
                    <span>Required Assessed Skills (Completed Skill Assessment)</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  </div>
                  <div className="space-y-2">
                    <div className="p-3 rounded-lg bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                      <div>
                        <span className="text-xs font-bold text-white block">React.js Component Architecture</span>
                        <span className="text-[11px] text-[#8c909f]">Benchmark Threshold: 80%</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-secondary font-mono">73% (Near Benchmark)</span>
                        <span className="block text-[10px] text-[#8c909f]">Assessed S06</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                      <div>
                        <span className="text-xs font-bold text-white block">SQL Schema Design &amp; Optimizations</span>
                        <span className="text-[11px] text-[#8c909f]">Benchmark Threshold: 75%</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-secondary font-mono">88% (Exceeds Benchmark)</span>
                        <span className="block text-[10px] text-[#8c909f]">Assessed S06</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                      <div>
                        <span className="text-xs font-bold text-white block">Node.js Runtime &amp; Event Loop</span>
                        <span className="text-[11px] text-[#8c909f]">Benchmark Threshold: 75%</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-secondary font-mono">76% (Meets Benchmark)</span>
                        <span className="block text-[10px] text-[#8c909f]">Assessed S06</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Group B: Student-Reported Skills */}
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#c2c6d6] uppercase tracking-wider">
                    <span>Self-Reported Coursework &amp; Capstone Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['Git & Branching Workflow', 'REST API Integration', 'Docker Basics', 'Microservice Telemetry', 'Jest Unit Tests'].map((sk, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded bg-[#1d2a3e] text-[#c2c6d6] text-xs font-medium border border-[#1b304c]/60"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 4: Campus Recruitment Protocol Stepper */}
            <div className="bg-[#132033] rounded-xl p-6 sm:p-7 shadow-lg border border-[#1b304c]">
              <div className="flex items-center gap-2.5 mb-4 text-secondary">
                <Calendar className="w-5 h-5" />
                <h2 className="text-lg font-bold text-white font-display">
                  Campus Recruitment Protocol
                </h2>
              </div>
              <p className="text-xs text-[#c2c6d6] mb-5">
                Standard single-college recruitment workflow managed transparently through the Sagar Institute Of Science & Technology placement cell:
              </p>

              <div className="space-y-4">
                {[
                  { stage: '1', title: 'Application Packet Submission', desc: 'Candidate configures data disclosure packet and submits explicit DPDP-compliant consent.', status: 'Ready to Apply' },
                  { stage: '2', title: 'Placement Cell Advisory Clearance', desc: 'Academic records, enrollment verification, and zero conduct violation verified.', status: 'Automatic via Sandbox' },
                  { stage: '3', title: 'Department Evaluation & Shortlisting', desc: 'Recruiter reviews verified assessed competency scores and project dossier.', status: 'Within 5 Working Days' },
                  { stage: '4', title: 'Simulated Technical Demonstration Interview', desc: 'Live hands-on system demonstration and coding interview in campus labs.', status: 'Scheduled via Portal' },
                  { stage: '5', title: 'Final Placement Outcome Notice', desc: 'Offer release or transparent competency feedback recommendation.', status: 'Final Stage' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <div className="w-7 h-7 rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center shrink-0 font-bold text-xs font-mono">
                      {item.stage}
                    </div>
                    <div className="flex-1 pb-3 border-b border-[#1b304c]/40 last:border-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-white">{item.title}</span>
                        <span className="text-[10px] text-secondary font-mono">{item.status}</span>
                      </div>
                      <p className="text-xs text-[#c2c6d6]">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Gate 1 Clearance, Gate 2 Breakdown & Apply Action */}
          <div className="lg:col-span-4 space-y-6">
            {/* Academic Eligibility Gate (Gate 1 Clearance) */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border-t-2 border-t-secondary border-x border-b border-[#1b304c]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-secondary">
                  <ShieldCheck className="w-5 h-5" />
                  <h3 className="text-base font-bold text-white font-display">
                    Academic Eligibility Gate
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] font-bold uppercase font-mono border border-secondary/30">
                  Gate 1 Cleared
                </span>
              </div>

              <p className="text-xs text-[#c2c6d6] mb-4">
                Verified criteria enforced by college placement governance before recruiter dispatch:
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                  <div>
                    <span className="text-[#8c909f] block text-[10px] uppercase font-bold">Minimum CGPA Required</span>
                    <span className="text-white font-semibold">Min 7.0 / 10.0</span>
                  </div>
                  <div className="text-right">
                    <span className="text-secondary font-bold font-mono">Your CGPA: 7.8</span>
                    <span className="block text-[10px] text-secondary">✓ Cleared</span>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                  <div>
                    <span className="text-[#8c909f] block text-[10px] uppercase font-bold">Eligible Department</span>
                    <span className="text-white font-semibold">CSE / IT / AI</span>
                  </div>
                  <div className="text-right">
                    <span className="text-secondary font-bold font-mono">B.Tech CSE</span>
                    <span className="block text-[10px] text-secondary">✓ Cleared</span>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-[#020e21] flex items-center justify-between border border-[#1b304c]/60">
                  <div>
                    <span className="text-[#8c909f] block text-[10px] uppercase font-bold">Conduct &amp; Backlogs</span>
                    <span className="text-white font-semibold">0 Active Backlogs</span>
                  </div>
                  <div className="text-right">
                    <span className="text-secondary font-bold font-mono">0 Backlogs</span>
                    <span className="block text-[10px] text-secondary">✓ Cleared</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Match Decomposition Card (Gate 2) */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <h3 className="text-base font-bold text-white font-display">
                    Match Decomposition (Gate 2)
                  </h3>
                </div>
                <span className="text-secondary text-sm font-bold font-mono">
                  {matchScore}% Total
                </span>
              </div>

              <div className="space-y-2.5 text-xs mb-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#c2c6d6]">Skill Overlap (50% weight):</span>
                    <span className="text-white font-mono font-bold">80% → 40.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-secondary rounded-full" style={{ width: '80%' }}></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#c2c6d6]">Diagnostic Alignment (30% weight):</span>
                    <span className="text-white font-mono font-bold">70% → 21.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#c2c6d6]">Academic Eligibility (20% weight):</span>
                    <span className="text-white font-mono font-bold">85% → 17.0%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#020e21] rounded-full overflow-hidden">
                    <div className="h-full bg-tertiary rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-[#0e1c2f] rounded text-[11px] text-[#8c909f] leading-tight">
                Sum: 40% + 21% + 17% = <strong className="text-secondary">{matchScore}% Total Match Score</strong>
              </div>
            </div>

            {/* Apply Action Card */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-xl border border-primary/40 bg-gradient-to-b from-[#132033] to-[#0e1c2f]">
              <h3 className="text-base font-bold text-white mb-2 font-display">
                Ready to Submit Application?
              </h3>
              <p className="text-xs text-[#c2c6d6] mb-4 leading-relaxed">
                Configure your data sharing package, review academic disclosures, and grant explicit DPDP consent before simulated dispatch.
              </p>
              <Link
                to={`/student/opportunities/${id || 'opp-ds-01'}/apply`}
                className="w-full py-3 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <span>Simulated Apply (Demo)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Placement Office Contact */}
            <div className="bg-[#132033] rounded-xl p-4 shadow-md border border-[#1b304c] text-xs text-[#8c909f]">
              <div className="flex items-center gap-2 text-white font-bold mb-1">
                <Building2 className="w-4 h-4 text-secondary" />
                <span>SISTec Placement Coordination Cell</span>
              </div>
              <p>Contact: Dr. M. Roy · Room 204 Admin Wing</p>
              <p className="mt-1 text-primary">placement-cell@apex.edu (Demo)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
