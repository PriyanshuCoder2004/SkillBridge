import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Calendar,
  DollarSign,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  Edit,
  ArrowRight,
  TrendingUp,
  FileText,
  SlidersHorizontal
} from 'lucide-react';
import { getOpportunityById } from '../../data/opportunitiesData';
import { useApplications } from '../../data/applicationsData';

export const C05CompanyOpportunityDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const opp = getOpportunityById(id || '');
  const { applications } = useApplications('COMPANY');

  // Opportunity metadata
  const title = opp?.title || 'Junior Full-Stack Software Engineer (Intern to Associate)';
  const companyName = opp?.companyName || 'DataScale Systems';
  const ref = `SB-2026-${opp?.companyInitials || 'DS'}-${(opp?.id || '0921').slice(-4)}`;
  const status = 'APPROVED';
  const stipend = opp?.compensation || '₹35,000 / mo';
  const deadline = opp?.deadline || 'November 15, 2026';
  const mode = `${opp?.mode || 'Hybrid'} · ${opp?.location || 'On-Campus Lab'}`;

  const oppApplicants = applications.filter((a) => a.oppId === id || a.id === id);
  const applicantCount =
    oppApplicants.length > 0
      ? oppApplicants.length
      : applications.filter(
          (a) =>
            a.companyName.toLowerCase().includes(companyName.toLowerCase()) ||
            companyName.toLowerCase().includes(a.companyName.toLowerCase())
        ).length || 4;

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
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
            <span className="text-white font-medium truncate max-w-xs">{title}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/company/opportunities/${id || 'opp-ds-01'}/edit`}
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Posting</span>
            </Link>
            <Link
              to={`/company/opportunities/${id || 'opp-ds-01'}/applicants`}
              className="px-4 py-1.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Screen Applicants ({applicantCount})</span>
            </Link>
          </div>
        </div>

        {/* Opportunity Hero Card */}
        <div className="bg-[#132033] rounded-xl p-6 sm:p-8 mb-8 border border-[#1b304c] shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#1b304c]/60">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs text-primary font-mono font-semibold">Ref: {ref}</span>
                <span className="text-[#8c909f]">•</span>
                <span className="px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] uppercase font-bold font-mono border border-secondary/30">
                  Approved &amp; Active
                </span>
                <span className="px-2 py-0.5 rounded bg-[#020e21] text-[#8c909f] text-[10px] font-mono">
                  Cycle: Fall 2026
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <span className="text-xs text-[#8c909f] block">Total Applicants</span>
                <span className="text-2xl font-bold text-secondary font-mono">{applicantCount} Candidates</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
            <div className="bg-[#020e21] p-3.5 rounded-lg border border-[#1b304c]/60">
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">
                Stipend / Compensation
              </span>
              <span className="text-xl font-bold text-secondary font-mono mt-0.5 block">{stipend}</span>
            </div>
            <div className="bg-[#020e21] p-3.5 rounded-lg border border-[#1b304c]/60">
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">
                Match Rating
              </span>
              <span className="text-xl font-bold text-primary font-mono mt-0.5 block">{opp?.matchScore || 80}% Match</span>
            </div>
            <div className="bg-[#020e21] p-3.5 rounded-lg border border-[#1b304c]/60">
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">
                Engagement Mode
              </span>
              <span className="text-sm font-semibold text-white mt-1 block truncate">{mode}</span>
            </div>
            <div className="bg-[#020e21] p-3.5 rounded-lg border border-[#1b304c]/60">
              <span className="text-[10px] font-bold text-[#8c909f] uppercase block font-mono">
                Application Deadline
              </span>
              <span className="text-sm font-semibold text-white mt-1 block">{deadline}</span>
            </div>
          </div>
        </div>

        {/* Specifications Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <h2 className="text-base font-bold text-white font-display mb-3">
                Role Overview &amp; Specifications
              </h2>
              <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed mb-4">
                {opp?.description ||
                  `${companyName} specializes in technology infrastructure. In this role, students contribute to real-world engineering prototypes and telemetry panels.`}
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c]">
                  <strong className="text-white block mb-1">Core Tech Stack &amp; Skills:</strong>
                  <div className="flex flex-wrap gap-1.5">
                    {(opp?.skills && opp.skills.length > 0
                      ? opp.skills
                      : ['React 18', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Redis']
                    ).map(s => (
                      <span key={s} className="px-2 py-0.5 rounded bg-[#132033] text-primary text-[11px] font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c]">
                  <strong className="text-white block mb-1">Academic Clearance (Gate 1):</strong>
                  <p className="text-[#c2c6d6]">
                    Minimum CGPA: <strong className="text-white">7.0 / 10.0</strong> • Eligible Batches: <strong className="text-white">Class of 2026 (Year 3/4)</strong> • Allowed Backlogs: <strong className="text-white">0</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#132033] rounded-xl p-6 shadow-lg border border-[#1b304c]">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Link
                  to={`/company/opportunities/${id || 'opp-ds-01'}/applicants`}
                  className="w-full py-2.5 rounded bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold text-center block transition-all"
                >
                  Open Screening Directory →
                </Link>
                <Link
                  to="/company/pipeline"
                  className="w-full py-2.5 rounded bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold text-center block border border-[#1b304c] transition-colors"
                >
                  View Kanban Pipeline
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
