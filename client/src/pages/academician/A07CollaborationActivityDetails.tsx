import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Sparkles,
  Award,
  CheckCircle2,
  ArrowLeft,
  Send,
  FileText,
  MapPin,
  Mail,
  Users,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useCollaborationPrograms, CollaborationProgram } from '../../data/collaborationData';
import { useFacultyProfile } from '../../data/facultyProfileData';

export const A07CollaborationActivityDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { programs, eois, submitEOI } = useCollaborationPrograms();
  const { profile: facultyProfile } = useFacultyProfile();

  const program = programs.find(p => p.id === id) || programs[0];
  const existingEOI = eois.find(e => e.programId === program.id);

  const [statement, setStatement] = useState(
    `As Chair of Systems & Concurrency Curriculum Cell and course coordinator for CS-304, I wish to partner with ${program.companyName} to co-develop laboratory streaming telemetry benchmarks and advise undergraduate researchers.`
  );
  const [showToast, setShowToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  const handleEOISubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) {
      triggerToast('Please provide a statement of interest.');
      return;
    }

    submitEOI({
      programId: program.id,
      statement: statement.trim(),
      facultyId: facultyProfile.employeeCode,
      facultyName: facultyProfile.fullName,
      department: facultyProfile.department,
    });

    triggerToast(`Expression of Interest submitted to ${program.companyName}!`);
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-secondary/20 text-secondary font-mono text-[10px] font-bold">
              INDUSTRY SPECIFICATION SHEET
            </span>
            <span>Faculty Expression of Interest Portal · {program.companyName}</span>
          </div>
          <span className="font-mono text-primary text-xs hidden sm:inline">{program.typeLabel}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/academician/dashboard" className="hover:text-primary transition-colors">
              Faculty Portal
            </Link>
            <span>›</span>
            <Link to="/academician/collaborations" className="hover:text-primary transition-colors">
              Collaborations
            </Link>
            <span>›</span>
            <span className="text-white font-medium truncate max-w-xs">{program.title}</span>
          </div>

          <Link
            to="/academician/collaborations"
            className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Collaborations</span>
          </Link>
        </div>

        {/* HERO PROGRAM HEADER */}
        <div className="bg-[#132033] rounded-2xl p-6 sm:p-8 border border-[#1b304c] shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
                {program.typeLabel}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#020e21] text-white text-xs font-mono border border-[#1b304c]">
                Ref: {program.companyRef}
              </span>
            </div>
            <span className="text-sm font-bold font-mono text-secondary">
              {program.stipendOrHonorarium}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              {program.title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-[#8c909f] mt-1.5">
              <Building2 className="w-4 h-4 text-secondary shrink-0" />
              <strong className="text-white">{program.companyName}</strong>
              <span>· {program.location}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#1b304c]/60 text-xs">
            <div className="bg-[#020e21] p-3 rounded-xl border border-[#1b304c]">
              <span className="text-[10px] text-[#8c909f] uppercase block font-mono">Duration</span>
              <span className="font-semibold text-white">{program.duration}</span>
            </div>
            <div className="bg-[#020e21] p-3 rounded-xl border border-[#1b304c]">
              <span className="text-[10px] text-[#8c909f] uppercase block font-mono">Department</span>
              <span className="font-semibold text-white">{program.department}</span>
            </div>
            <div className="bg-[#020e21] p-3 rounded-xl border border-[#1b304c]">
              <span className="text-[10px] text-[#8c909f] uppercase block font-mono">Capacity</span>
              <span className="font-semibold text-[#4fdbc8]">{program.seatsFilled} of {program.seatsTotal} Confirmed</span>
            </div>
            <div className="bg-[#020e21] p-3 rounded-xl border border-[#1b304c]">
              <span className="text-[10px] text-[#8c909f] uppercase block font-mono">Application Deadline</span>
              <span className="font-semibold text-amber-300 font-mono">{program.deadline}</span>
            </div>
          </div>
        </div>

        {/* 2-COLUMN MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Specification & Objectives (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Overview */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Initiative Overview &amp; Curriculum Context
              </h2>
              <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed">
                {program.overview}
              </p>
            </div>

            {/* Key Deliverables & Objectives */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                Core Objectives &amp; Faculty Deliverables
              </h2>
              <div className="space-y-2.5 text-xs">
                {program.objectives.map((obj, i) => (
                  <div key={i} className="p-3 bg-[#020e21] rounded-xl border border-[#1b304c] flex items-start gap-2.5 text-white">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Eligibility & Prerequisites */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-tertiary" />
                Academic Prerequisites &amp; Faculty Eligibility
              </h2>
              <div className="space-y-2 text-xs">
                {program.prerequisites.map((pre, i) => (
                  <div key={i} className="p-3 bg-[#020e21] rounded-xl border border-[#1b304c] flex items-start gap-2.5 text-[#c2c6d6]">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0"></span>
                    <span>{pre}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Expression of Interest (EOI) Submission (5 cols sticky) */}
          <div className="lg:col-span-5 sticky top-28 space-y-6">
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h3 className="text-base font-bold text-white font-display">
                  Expression of Interest (EOI)
                </h3>
                <span className="text-xs text-[#8c909f] font-mono">Faculty Submission</span>
              </div>

              {existingEOI ? (
                /* Already Submitted State */
                <div className="space-y-4 text-xs">
                  <div className="p-3.5 bg-[#020e21] rounded-xl border border-secondary/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold">Status: {existingEOI.statusLabel}</span>
                      <span className="font-mono text-[10px] text-secondary">
                        Submitted {existingEOI.submittedDate}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#c2c6d6] italic">
                      “{existingEOI.statement}”
                    </p>
                  </div>

                  {existingEOI.companyFeedback && (
                    <div className="p-3 bg-secondary/10 border border-secondary/30 rounded-xl space-y-1">
                      <span className="text-[11px] font-bold text-secondary uppercase font-mono block">
                        Partner Sponsor Feedback
                      </span>
                      <p className="text-white text-xs leading-relaxed">
                        {existingEOI.companyFeedback}
                      </p>
                    </div>
                  )}

                  <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] text-[11px] text-[#8c909f]">
                    Co-op agreement recorded with Sagar Institute Placement &amp; Research Cell.
                  </div>
                </div>
              ) : (
                /* Form to Submit New EOI */
                <form onSubmit={handleEOISubmit} className="space-y-4 text-xs">
                  <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-1 text-slate-300">
                    <span className="text-white font-semibold block">
                      Submitting as: {facultyProfile.fullName}
                    </span>
                    <span className="text-[11px] text-[#8c909f] block">
                      {facultyProfile.title} · {facultyProfile.department}
                    </span>
                  </div>

                  <div>
                    <label className="block text-white font-semibold mb-1">
                      Statement of Interest &amp; Laboratory Alignment *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={statement}
                      onChange={e => setStatement(e.target.value)}
                      placeholder="Outline your research expertise, course teaching relevance, and proposed laboratory milestones..."
                      className="w-full p-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs leading-relaxed"
                    />
                  </div>

                  <p className="text-[11px] text-[#8c909f] leading-relaxed">
                    By submitting, your faculty academic profile and research domains are disclosed to {program.companyName}'s University Talent Team.
                  </p>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Expression of Interest</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
