import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Users,
  Eye,
  Edit,
  PauseCircle,
  PlayCircle,
  SlidersHorizontal,
  Clock,
  Sparkles,
  Building2,
  CheckCircle2,
  AlertTriangle,
  X
} from 'lucide-react';
import { useOpportunities, syncOpportunitiesFromBackend } from '../../data/opportunitiesData';
import { useCompanyProfile } from '../../data/companyProfileData';
import { api, tokenStore } from '../../api/client';

interface CompanyOpp {
  id: string;
  title: string;
  companyName: string;
  ref: string;
  type: string;
  status: 'APPROVED' | 'PENDING_APPROVAL' | 'DRAFT' | 'CLOSED';
  statusLabel: string;
  applicantsCount: number;
  matchRange: string;
  deadline: string;
  stipend: string;
}

export const C03CompanyOpportunityList: React.FC = () => {
  const navigate = useNavigate();
  const { opportunities } = useOpportunities('COMPANY');
  const { profile: companyProfile } = useCompanyProfile();

  // Design review filter state
  const [filterState, setFilterState] = useState<'all' | 'pending' | 'active' | 'draft' | 'empty'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState<'all' | 'mine'>('all');

  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [pauseModalOpp, setPauseModalOpp] = useState<CompanyOpp | null>(null);

  // Map real dynamic opportunities from shared store
  const allOpps: CompanyOpp[] = opportunities.map((opp, index) => {
    const isPaused = pausedIds.includes(opp.id);
    const refCode = `SB-2026-${opp.companyInitials}-${String(920 + index * 45)}`;
    return {
      id: opp.id,
      title: opp.title,
      companyName: opp.companyName,
      ref: refCode,
      type: opp.type,
      status: isPaused ? 'CLOSED' : opp.status === 'PENDING' ? 'PENDING_APPROVAL' : 'APPROVED',
      statusLabel: isPaused ? 'Paused / Closed' : opp.status === 'PENDING' ? 'Pending TPO Approval' : 'Active / Approved',
      applicantsCount: opp.applicantsCount ?? 0,
      matchRange: `${Math.max(opp.matchScore - 6, 65)}% – ${Math.min(opp.matchScore + 8, 96)}%`,
      deadline: opp.deadline,
      stipend: opp.compensation,
    };
  });

  // Filter logic
  const filtered = allOpps.filter(opp => {
    if (filterState === 'empty') return false;
    if (filterState === 'pending' && opp.status !== 'PENDING_APPROVAL') return false;
    if (filterState === 'active' && opp.status !== 'APPROVED') return false;
    if (filterState === 'draft' && opp.status !== 'DRAFT') return false;

    if (companyFilter === 'mine') {
      const myName = companyProfile.companyName.toLowerCase();
      if (!opp.companyName.toLowerCase().includes(myName) && !myName.includes(opp.companyName.toLowerCase())) {
        return false;
      }
    }

    if (typeFilter !== 'all' && !opp.type.toLowerCase().includes(typeFilter.toLowerCase())) {
      return false;
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.companyName.toLowerCase().includes(q) ||
        opp.ref.toLowerCase().includes(q) ||
        opp.type.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const togglePause = (opp: CompanyOpp) => {
    const nextPaused = !pausedIds.includes(opp.id);
    setPausedIds(prev =>
      prev.includes(opp.id) ? prev.filter(id => id !== opp.id) : [...prev, opp.id]
    );
    setPauseModalOpp(null);
    if (tokenStore.get()) {
      api
        .patch(`/opportunities/${opp.id}/status`, {
          status: nextPaused ? 'CLOSED' : 'APPROVED',
        })
        .then(() => syncOpportunitiesFromBackend('COMPANY'))
        .catch((err) => console.warn('Opportunity pause/reopen PostgreSQL update error:', err));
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
              Review Filter State:
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {(['all', 'active', 'pending', 'draft', 'empty'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilterState(s)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  filterState === s
                    ? 'bg-primary text-black'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                }`}
              >
                {s === 'all'
                  ? `All Postings (${opportunities.length})`
                  : s === 'active'
                  ? 'Active / Approved'
                  : s === 'pending'
                  ? 'Pending Review'
                  : s === 'draft'
                  ? 'Drafts'
                  : 'Empty State'}
              </button>
            ))}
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
            <span className="text-white font-medium">Opportunities Management</span>
            <span className="ml-2 px-2 py-0.5 rounded bg-[#132033] text-secondary font-mono text-[10px] font-bold tracking-wider uppercase">
              RECRUITER SUITE
            </span>
          </div>

          <Link
            to="/company/opportunities/create"
            className="px-4 py-2 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Opportunity</span>
          </Link>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Active Campus Opportunities &amp; Drives
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1 max-w-3xl">
              Publish and monitor college placement listings, benchmark match requirements, and access candidate application queues.
            </p>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 sm:p-5 mb-6 border border-[#1b304c] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by role title, ref ID..."
              className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="all">All Role Types</option>
              <option value="internship">Campus Internship</option>
              <option value="full-time">Graduate Full-Time</option>
              <option value="capstone">Sponsored Capstone</option>
            </select>

            <span className="text-xs text-[#8c909f] font-mono whitespace-nowrap">
              Showing <strong className="text-white">{filtered.length}</strong> listings
            </span>
          </div>
        </div>

        {/* Listings Cards */}
        {filtered.length === 0 ? (
          <div className="bg-[#132033] rounded-xl p-12 text-center border border-[#1b304c] shadow-md">
            <Briefcase className="w-12 h-12 text-[#8c909f] mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white font-display">No opportunities found</h3>
            <p className="text-xs text-[#c2c6d6] mt-1 max-w-sm mx-auto mb-4">
              There are no listings matching your current filter selection.
            </p>
            <button
              onClick={() => {
                setFilterState('all');
                setSearchQuery('');
                setTypeFilter('all');
              }}
              className="px-4 py-2 rounded bg-primary text-black text-xs font-bold hover:bg-[#8eb3ff]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(opp => (
              <div
                key={opp.id}
                className="bg-[#132033] rounded-xl p-5 sm:p-6 border border-[#1b304c] shadow-lg hover:border-primary/40 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs text-primary font-mono font-semibold">
                        Ref: {opp.ref}
                      </span>
                      <span className="text-[#8c909f]">•</span>
                      <span className="text-xs text-[#c2c6d6]">{opp.type}</span>
                      <span
                        className={`ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                          opp.status === 'APPROVED'
                            ? 'bg-secondary/15 text-secondary border border-secondary/30'
                            : opp.status === 'PENDING_APPROVAL'
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : opp.status === 'CLOSED'
                            ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                            : 'bg-[#1d2a3e] text-[#8c909f] border border-[#1b304c]'
                        }`}
                      >
                        {opp.status === 'CLOSED' ? 'Paused / Closed' : opp.statusLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-white font-display">
                        {opp.title}
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-[#020e21] text-[#adc6ff] text-[11px] font-semibold border border-[#1b304c]">
                        🏢 {opp.companyName}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-[#c2c6d6]">
                      <span>Stipend: <strong className="text-white">{opp.stipend}</strong></span>
                      <span>•</span>
                      <span>Deadline: <strong className="text-white">{opp.deadline}</strong></span>
                      <span>•</span>
                      <span>Match Range: <strong className="text-secondary font-mono">{opp.matchRange}</strong></span>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 lg:pt-0">
                    <Link
                      to={`/company/opportunities/${opp.id}/applicants`}
                      className="px-3.5 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5 transition-colors"
                    >
                      <Users className="w-3.5 h-3.5 text-primary" />
                      <span>Applicants ({opp.applicantsCount})</span>
                    </Link>

                    <Link
                      to={`/company/opportunities/${opp.id}`}
                      className="px-3 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1"
                      title="View Opportunity Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </Link>

                    <Link
                      to={`/company/opportunities/${opp.id}/edit`}
                      className="px-3 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6] hover:text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1"
                      title="Edit Posting"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>

                    <button
                      onClick={() => setPauseModalOpp(opp)}
                      className="p-2 rounded-lg bg-[#020e21] hover:bg-red-950/20 text-[#8c909f] hover:text-red-400 border border-[#1b304c] transition-colors"
                      title="Pause or Resume Posting"
                    >
                      <PauseCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pause Confirmation Modal */}
      {pauseModalOpp && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#132033] rounded-xl p-6 max-w-md w-full border border-[#1b304c] shadow-2xl space-y-4">
            <div className="flex items-start gap-3 text-amber-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  Pause Campus Opportunity
                </h3>
                <p className="text-xs text-[#c2c6d6] mt-1">
                  Pausing <strong className="text-white">{pauseModalOpp.title}</strong> hides it from active student discovery in the SISTec portal.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setPauseModalOpp(null)}
                className="px-4 py-2 rounded bg-[#0e1c2f] text-white text-xs font-semibold hover:bg-[#1d2a3e]"
              >
                Cancel
              </button>
              <button
                onClick={() => togglePause(pauseModalOpp)}
                className="px-4 py-2 rounded bg-amber-500 text-black text-xs font-bold hover:bg-amber-400"
              >
                Confirm Pause
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
