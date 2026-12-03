import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Search,
  Filter,
  Building2,
  Calendar,
  Clock,
  Sparkles,
  Award,
  ChevronRight,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Users,
  FileText
} from 'lucide-react';
import { useCollaborationPrograms, CollaborationProgram } from '../../data/collaborationData';

export const A06IndustryCollaborationOpportunities: React.FC = () => {
  const { programs, eois } = useCollaborationPrograms();

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'FDP' | 'JOINT_RESEARCH' | 'CONSULTANCY' | 'WORKSHOP'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = programs.filter(prog => {
    if (activeFilter !== 'ALL' && prog.type !== activeFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        prog.title.toLowerCase().includes(q) ||
        prog.companyName.toLowerCase().includes(q) ||
        prog.department.toLowerCase().includes(q) ||
        prog.overview.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-secondary/20 text-secondary font-mono text-[10px] font-bold">
              INDUSTRY-ACADEMIA ALLIANCE
            </span>
            <span>Corporate Sponsored Programs &amp; Faculty Co-Ops · Sagar Institute Of Science & Technology</span>
          </div>
          <span className="font-mono text-primary text-xs hidden sm:inline">{programs.length} Active Initiatives</span>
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
            <span className="text-white font-medium">Industry Collaboration Opportunities</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8c909f]">
            <span>Active EOIs Submitted:</span>
            <span className="text-secondary font-mono font-bold">{eois.length}</span>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Corporate Collaboration &amp; Faculty Programs
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Explore industry-sponsored faculty development programs (FDPs), joint research grants, consultancy retainers, and curriculum alignment workshops.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: 'All Opportunities', count: programs.length },
              { key: 'FDP', label: 'Faculty Development (FDP)', count: programs.filter(p => p.type === 'FDP').length },
              { key: 'JOINT_RESEARCH', label: 'Joint Sponsored Research', count: programs.filter(p => p.type === 'JOINT_RESEARCH').length },
              { key: 'CONSULTANCY', label: 'Industry Consultancy', count: programs.filter(p => p.type === 'CONSULTANCY').length },
              { key: 'WORKSHOP', label: 'Curriculum Workshops', count: programs.filter(p => p.type === 'WORKSHOP').length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeFilter === tab.key
                    ? 'bg-primary text-black'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#020e21] text-[10px] font-mono">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search partner, program, or domain..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(prog => {
            const hasSubmittedEOI = eois.some(e => e.programId === prog.id);
            const myEOI = eois.find(e => e.programId === prog.id);

            return (
              <div
                key={prog.id}
                className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg hover:border-primary/50 transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded bg-primary/20 text-primary font-mono text-[11px] font-bold border border-primary/30">
                        {prog.typeLabel}
                      </span>
                      {hasSubmittedEOI && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            myEOI?.status === 'ACCEPTED'
                              ? 'bg-secondary/15 text-secondary border border-secondary/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {myEOI?.statusLabel}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-secondary font-bold shrink-0">
                      {prog.stipendOrHonorarium}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white font-display group-hover:text-primary transition-colors">
                      {prog.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#8c909f] mt-1">
                      <Building2 className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <strong className="text-white">{prog.companyName}</strong>
                      <span>({prog.companyRef})</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#c2c6d6] leading-relaxed line-clamp-3">
                    {prog.overview}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-[#1b304c]/60 text-xs">
                    <div className="flex items-center justify-between text-[#8c909f]">
                      <span>Duration:</span>
                      <span className="text-white font-mono">{prog.duration}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#8c909f]">
                      <span>Department:</span>
                      <span className="text-white">{prog.department}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#8c909f]">
                      <span>Faculty Seats:</span>
                      <span className="text-[#4fdbc8] font-mono font-bold">
                        {prog.seatsFilled} of {prog.seatsTotal} Confirmed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1b304c] flex items-center justify-between">
                  <span className="text-[11px] text-[#8c909f]">Deadline: {prog.deadline}</span>
                  <Link
                    to={`/academician/collaborations/${prog.id}`}
                    className="px-4 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                  >
                    <span>{hasSubmittedEOI ? 'View EOI Details' : 'Review Spec & Apply'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-2 p-12 text-center bg-[#132033] rounded-2xl border border-dashed border-[#1b304c] text-xs text-[#8c909f]">
              No collaboration opportunities match your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
