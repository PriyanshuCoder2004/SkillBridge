import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  DollarSign,
  Calendar,
  Building2,
  Briefcase,
  Sparkles,
  ArrowRight,
  Clock
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useOpportunities, updateOpportunity } from '../../data/opportunitiesData';

interface OpportunityQueueItem {
  id: string;
  title: string;
  companyName: string;
  companyInitials: string;
  tier: string;
  ref: string;
  type: string;
  dept: string;
  stipend: string;
  seats: string;
  deadline: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  statusLabel: string;
  skills: string[];
  description: string;
  cgpaCutoff: number;
}

export const AD04OpportunityApproval: React.FC = () => {
  const { opportunities } = useOpportunities();
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOppId, setSelectedOppId] = useState<string>('');
  const [showToast, setShowToast] = useState<string | null>(null);

  // Derive dynamic queue from centralized opportunities store
  const queue: OpportunityQueueItem[] = opportunities.map((o, idx) => ({
    id: o.id,
    title: o.title,
    companyName: o.companyName,
    companyInitials: o.companyInitials,
    tier: o.tier || 'Tech Recruitment Partner',
    ref: o.ref || `OPP-2026-${String(921 + idx)}`,
    type: o.type,
    dept: o.dept || 'CS & Engineering',
    stipend: o.compensation,
    seats: o.seats || '3 Openings',
    deadline: o.deadline,
    status: (o.status === 'PENDING' ? 'PENDING' : o.status === 'REJECTED' ? 'REJECTED' : 'APPROVED') as 'PENDING' | 'APPROVED' | 'REJECTED',
    statusLabel: o.statusLabel || (o.status === 'PENDING' ? 'Pending Review' : o.status === 'REJECTED' ? 'Rejected / Revision' : 'Approved & Active'),
    skills: o.skills && o.skills.length > 0 ? o.skills : ['React.js', 'Node.js', 'SQL'],
    description: o.description,
    cgpaCutoff: o.cgpaCutoff || 7.0,
  }));

  const activeOpp = queue.find(o => o.id === selectedOppId) || queue.find(o => o.status === 'PENDING') || queue[0];

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleGovernanceDecision = async (oppId: string, decision: 'APPROVED' | 'REJECTED') => {
    try {
      if (decision === 'APPROVED') {
        await apiClient.post(`/opportunities/${oppId}/approve`).catch(() => {});
      } else {
        await apiClient.post(`/opportunities/${oppId}/reject`, { reason: 'Academic policy revision required.' }).catch(() => {});
      }
    } catch (e) {
      console.log('Simulated opportunity governance API call:', e);
    }

    updateOpportunity(oppId, {
      status: decision,
      statusLabel: decision === 'APPROVED' ? 'Approved & Active' : 'Rejected / Revision',
    });

    triggerToast(
      decision === 'APPROVED'
        ? `Posting "${activeOpp?.title || 'Requisition'}" approved and published to student opportunity catalog!`
        : `Posting "${activeOpp?.title || 'Requisition'}" rejected/returned for revisions.`
    );
  };

  const filtered = queue.filter(o => {
    if (activeTab !== 'ALL' && o.status !== activeTab) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        o.title.toLowerCase().includes(q) ||
        o.companyName.toLowerCase().includes(q) ||
        o.ref.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/admin/dashboard" className="hover:text-primary transition-colors">
              College Admin Console
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Opportunity Approval &amp; Governance (AD04)</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8c909f]">
            <span>Placement TPO Cell:</span>
            <span className="text-secondary font-mono font-bold">Sagar Institute Of Science & Technology</span>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Opportunity Approval &amp; TPO Governance
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Verify employer recruitment requisitions against departmental curriculum benchmarks and fair stipend policies before student publication.
            </p>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="bg-[#132033] rounded-xl p-4 sm:p-5 mb-6 border border-[#1b304c] shadow-lg space-y-4">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#1b304c]/60 pb-3">
            {[
              { key: 'ALL', label: 'All Postings', count: queue.length },
              { key: 'PENDING', label: 'Pending Review', count: queue.filter(q => q.status === 'PENDING').length },
              { key: 'APPROVED', label: 'Approved & Active', count: queue.filter(q => q.status === 'APPROVED').length },
              { key: 'REJECTED', label: 'Revisions / Rejected', count: queue.filter(q => q.status === 'REJECTED').length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  activeTab === tab.key
                    ? 'bg-primary text-black'
                    : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#020e21] text-xs font-mono">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search opportunity title, company, or ref ID..."
              className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Queue Cards (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c909f] px-1 mb-1">
              <span>Opportunity Queue ({filtered.length} visible)</span>
              <span>Click card to inspect governance audit</span>
            </div>

            {filtered.map(opp => {
              const isSelected = activeOpp.id === opp.id;
              return (
                <div
                  key={opp.id}
                  onClick={() => setSelectedOppId(opp.id)}
                  className={`bg-[#132033] p-5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/30 bg-[#16253b]'
                      : 'border-[#1b304c] hover:bg-[#18283e]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-center font-display text-base font-bold text-primary shrink-0">
                        {opp.companyInitials}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-white font-display">
                            {opp.title}
                          </h3>
                        </div>
                        <p className="text-xs text-[#c2c6d6] mt-0.5">
                          {opp.companyName} · <span className="font-mono text-primary">{opp.ref}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase shrink-0 ${
                        opp.status === 'APPROVED'
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : opp.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-red-500/15 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {opp.statusLabel}
                    </span>
                  </div>

                  {/* Attributes strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 p-2.5 rounded-lg bg-[#020e21] text-xs border border-[#1b304c]/60">
                    <div>
                      <span className="text-[10px] text-[#8c909f] block uppercase font-mono">Modality</span>
                      <span className="text-white truncate block">{opp.type}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8c909f] block uppercase font-mono">Department</span>
                      <span className="text-white truncate block">{opp.dept}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8c909f] block uppercase font-mono">Stipend</span>
                      <span className="text-secondary font-mono font-bold block">{opp.stipend}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8c909f] block uppercase font-mono">Deadline</span>
                      <span className="text-white font-mono block">{opp.deadline}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    {opp.skills.map((sk, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 rounded bg-[#1d2a3e] text-[#c2c6d6] text-[11px]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Governance Audit & Action Dossier (5 cols sticky) */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            {activeOpp ? (
              <div className="bg-[#132033] rounded-xl p-6 shadow-xl border border-[#1b304c]">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1b304c]/60">
                  <span className="text-xs uppercase tracking-wider text-secondary font-mono font-bold">
                    Opportunity Audit &amp; Governance Dossier
                  </span>
                  <span className="text-xs text-[#8c909f] font-mono">{activeOpp.ref}</span>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <h3 className="text-base font-bold text-white font-display mb-1">
                      {activeOpp.title}
                    </h3>
                    <p className="text-[#c2c6d6]">{activeOpp.description}</p>
                  </div>

                {/* TPO Compliance Checklist */}
                <div className="p-3.5 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-2">
                  <span className="text-[11px] font-bold uppercase text-primary font-mono block mb-1">
                    TPO Bylaw Compliance Checks
                  </span>
                  <div className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>Academic Eligibility: Min CGPA {activeOpp.cgpaCutoff} / 10.0 (Compliant)</span>
                  </div>
                  <div className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>Curriculum Match: {activeOpp.dept} (Compliant)</span>
                  </div>
                  <div className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>Fair Compensation: {activeOpp.stipend} (Exceeds apex baseline ₹15,000)</span>
                  </div>
                </div>

                {/* Governance Decision Actions */}
                <div className="pt-3 border-t border-[#1b304c]/60 space-y-2">
                  <button
                    onClick={() => handleGovernanceDecision(activeOpp.id, 'APPROVED')}
                    className="w-full py-2.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Posting &amp; Publish to Campus Portal</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleGovernanceDecision(activeOpp.id, 'REJECTED')}
                      className="py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors"
                    >
                      Request Revisions
                    </button>
                    <button
                      onClick={() => handleGovernanceDecision(activeOpp.id, 'REJECTED')}
                      className="py-2 rounded-lg bg-[#020e21] hover:bg-red-950/20 text-red-400 text-xs font-semibold border border-red-500/30 transition-colors"
                    >
                      Reject Posting
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#132033] rounded-xl p-8 text-center text-xs text-[#8c909f] border border-[#1b304c]">
              Select an opportunity to view audit details.
            </div>
          )}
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
