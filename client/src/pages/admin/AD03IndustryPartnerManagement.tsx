import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Download,
  Users,
  ShieldCheck,
  Globe,
  MapPin,
  Mail,
  Phone,
  ArrowRight,
  Plus,
  X,
  ExternalLink,
  Briefcase
} from 'lucide-react';
import { useIndustryPartners, IndustryPartner } from '../../data/partnersData';
import { useCompanyProfile } from '../../data/companyProfileData';

export const AD03IndustryPartnerManagement: React.FC = () => {
  const {
    partners,
    updateStatus,
    registerPartner,
    downloadDocument,
    activeCount,
    pendingCount,
    changesRequestedCount,
    totalCount
  } = useIndustryPartners();

  const { profile: companyProfile } = useCompanyProfile();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status')?.toUpperCase();
  const partnerIdParam = searchParams.get('partnerId');

  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'CHANGES_REQUESTED'>(
    statusParam && ['ALL', 'PENDING', 'ACTIVE', 'CHANGES_REQUESTED'].includes(statusParam)
      ? (statusParam as any)
      : 'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(partnerIdParam || 'PRT-2026-088');
  const [showToast, setShowToast] = useState<string | null>(null);

  // Sync tab with URL query parameter
  useEffect(() => {
    if (statusParam && ['ALL', 'PENDING', 'ACTIVE', 'CHANGES_REQUESTED'].includes(statusParam)) {
      setActiveTab(statusParam as any);
    }
  }, [statusParam]);

  // Sync selected partner if partnerId query parameter is provided or when filtering pending
  useEffect(() => {
    if (partnerIdParam) {
      setSelectedPartnerId(partnerIdParam);
    } else if (statusParam === 'PENDING') {
      const firstPending = partners.find(p => p.status === 'PENDING');
      if (firstPending) {
        setSelectedPartnerId(firstPending.id);
      }
    }
  }, [partnerIdParam, statusParam, partners]);

  const handleTabChange = (tab: 'ALL' | 'PENDING' | 'ACTIVE' | 'CHANGES_REQUESTED') => {
    setActiveTab(tab);
    setSearchParams(tab === 'ALL' ? {} : { status: tab });
  };

  // Modal for registering new partner
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerSector, setNewPartnerSector] = useState('');
  const [newPartnerContact, setNewPartnerContact] = useState('');
  const [newPartnerTitle, setNewPartnerTitle] = useState('');
  const [newPartnerEmail, setNewPartnerEmail] = useState('');
  const [newPartnerPhone, setNewPartnerPhone] = useState('');
  const [newPartnerLocation, setNewPartnerLocation] = useState('');
  const [newPartnerWebsite, setNewPartnerWebsite] = useState('');
  const [newPartnerBio, setNewPartnerBio] = useState('');
  const [newPartnerStatus, setNewPartnerStatus] = useState<'ACTIVE' | 'PENDING'>('PENDING');

  const activePartner =
    partners.find(p => p.id === selectedPartnerId || p.ref === selectedPartnerId) || partners[0] || {
      id: 'default',
      name: companyProfile.companyName || 'Campus Partner',
      ref: 'PRT-2026-001',
      sector: 'Technology & Enterprise',
      status: 'ACTIVE' as const,
      statusLabel: 'Active Partner',
      contactName: companyProfile.recruiterName,
      contactTitle: companyProfile.recruiterTitle,
      contactEmail: companyProfile.recruiterEmail,
      contactPhone: companyProfile.recruiterPhone,
      location: companyProfile.location,
      website: companyProfile.website,
      postingsCount: 1,
      submittedDate: 'Oct 2026',
      bio: companyProfile.bio,
      documents: [],
    };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  const handleUpdateStatus = (pId: string, newStatus: IndustryPartner['status']) => {
    updateStatus(pId, newStatus);
    const targetPartner = partners.find(p => p.id === pId || p.ref === pId) || activePartner;
    const label =
      newStatus === 'ACTIVE'
        ? 'approved and activated for campus postings'
        : newStatus === 'CHANGES_REQUESTED'
        ? 'marked as Changes Requested'
        : 'held / pending review';
    triggerToast(`Partner "${targetPartner.name}" ${label}!`);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName.trim()) {
      triggerToast('Please provide an organization name.');
      return;
    }

    const created = registerPartner({
      name: newPartnerName.trim(),
      sector: newPartnerSector.trim() || 'Software & Cloud Engineering',
      contactName: newPartnerContact.trim() || 'Campus Recruiter',
      contactTitle: newPartnerTitle.trim() || 'Talent Acquisition Lead',
      contactEmail: newPartnerEmail.trim() || 'recruitment@partner.com',
      contactPhone: newPartnerPhone.trim() || '+91 (0) 555-0100',
      location: newPartnerLocation.trim() || 'Bengaluru & Remote',
      website: newPartnerWebsite.trim() || 'https://partner.com',
      bio: newPartnerBio.trim() || `${newPartnerName.trim()} campus hiring partner for collegiate recruitment and engineering apprenticeships.`,
      status: newPartnerStatus,
      postingsCount: 1,
      documents: [
        {
          name: `${newPartnerName.replace(/\s+/g, '_')}_Statutory_Registration.pdf`,
          size: '1.6 MB',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        },
        {
          name: 'Campus_Placement_Clearance_MOU.pdf',
          size: '980 KB',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        },
      ],
    });

    setSelectedPartnerId(created.id);
    setIsRegisterModalOpen(false);
    setNewPartnerName('');
    setNewPartnerSector('');
    setNewPartnerContact('');
    setNewPartnerTitle('');
    setNewPartnerEmail('');
    setNewPartnerPhone('');
    setNewPartnerLocation('');
    setNewPartnerWebsite('');
    setNewPartnerBio('');
    triggerToast(`Partner ${created.name} (${created.ref}) registered successfully!`);
  };

  const filtered = partners.filter(p => {
    if (activeTab !== 'ALL' && p.status !== activeTab) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q)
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
            <span className="text-white font-medium">Industry Partner Governance &amp; Verification</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#8c909f] hidden sm:inline">Authority:</span>
            <span className="text-secondary font-mono font-bold text-xs">Sagar Institute Of Science & Technology (TPO)</span>
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Onboard Partner</span>
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Industry Partner Verification &amp; Management
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Verify employer legal credentials, approve recruitment access, and manage corporate collaborative agreements for campus drives.
            </p>
          </div>
        </div>

        {/* Filter Tabs & Search Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 sm:p-5 mb-6 border border-[#1b304c] shadow-lg space-y-4">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#1b304c]/60 pb-3">
            {[
              { key: 'ALL', label: 'All Partners', count: totalCount },
              { key: 'PENDING', label: 'Pending Review', count: pendingCount },
              { key: 'ACTIVE', label: 'Active', count: activeCount },
              { key: 'CHANGES_REQUESTED', label: 'Changes Requested', count: changesRequestedCount },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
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
              placeholder="Search by organization name, sector, contact person, or partner ID (e.g. DataScale, PRT-2026)..."
              className="w-full h-10 pl-9 pr-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Partner Register (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c909f] px-1 mb-1">
              <span>Partner Register ({filtered.length} visible)</span>
              <span>Click partner row to inspect dossier</span>
            </div>

            {filtered.map(p => {
              const isSelected = activePartner.id === p.id;
              const initials = p.name
                .split(' ')
                .map(n => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPartnerId(p.id)}
                  className={`bg-[#132033] p-4 sm:p-5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/30 bg-[#16253b]'
                      : 'border-[#1b304c] hover:bg-[#18283e]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-center font-display text-base font-bold text-primary shrink-0">
                        {initials}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-white font-display">{p.name}</h3>
                          {p.isCurrentEmployerNode && (
                            <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-mono font-bold border border-primary/30">
                              Active Employer
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                              p.status === 'ACTIVE'
                                ? 'bg-secondary/15 text-secondary border border-secondary/30'
                                : p.status === 'PENDING'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-red-500/15 text-red-400 border border-red-500/30'
                            }`}
                          >
                            {p.statusLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#c2c6d6] mt-0.5">
                          {p.sector} · <span className="font-mono text-[#8c909f]">{p.ref}</span>
                        </p>
                        <p className="text-[11px] text-[#8c909f] mt-1">
                          Contact: {p.contactName} ({p.contactTitle})
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded bg-[#020e21] text-white text-xs font-mono">
                        {p.postingsCount} {p.postingsCount === 1 ? 'Posting' : 'Postings'}
                      </span>
                      <span className="block text-[10px] text-[#8c909f] mt-1">
                        Submitted {p.submittedDate}
                      </span>
                    </div>
                  </div>

                  {/* Immediate Action Bar on Partner Card */}
                  <div className="mt-3.5 pt-2.5 border-t border-[#1b304c]/70 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8c909f]">
                      <MapPin className="w-3.5 h-3.5 text-[#4fdbc8]/80 shrink-0" />
                      <span className="truncate max-w-[200px] sm:max-w-xs">{p.location}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {p.status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPartnerId(p.id);
                            handleUpdateStatus(p.id, 'ACTIVE');
                          }}
                          className="px-3 py-1 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                          title="Instantly approve partner for campus recruitment drives"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve Partner</span>
                        </button>
                      ) : p.status === 'ACTIVE' ? (
                        <span className="px-2.5 py-0.5 rounded bg-[#4fdbc8]/15 text-[#4fdbc8] border border-[#4fdbc8]/30 text-[11px] font-mono font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Active on Campus</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPartnerId(p.id);
                            handleUpdateStatus(p.id, 'ACTIVE');
                          }}
                          className="px-2.5 py-1 rounded bg-[#020e21] hover:bg-[#1d2a3e] text-amber-300 border border-amber-500/30 text-xs font-semibold cursor-pointer"
                        >
                          Re-approve
                        </button>
                      )}
                      <span className="text-xs text-[#adc6ff] font-medium flex items-center gap-0.5">
                        Inspect Dossier &rarr;
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="p-8 text-center bg-[#132033] rounded-xl border border-dashed border-[#1b304c] text-xs text-[#8c909f]">
                No industry partners found matching your search.
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Partner Verification Dossier (5 cols sticky) */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            <div className="bg-[#132033] rounded-xl p-6 shadow-xl border border-[#1b304c]">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1b304c]/60">
                <span className="text-xs uppercase tracking-wider text-secondary font-mono font-bold">
                  Partner Verification Dossier
                </span>
                <span className="text-xs text-[#8c909f] font-mono">{activePartner.ref}</span>
              </div>

              <div className="space-y-4 text-xs">
                {/* Status Guidance Banner */}
                {activePartner.status === 'PENDING' ? (
                  <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-bold text-amber-300">Pending Institutional Approval</div>
                      <p className="text-[11px] text-amber-200/90 leading-relaxed">
                        This partner profile is awaiting administrative review. Approve their credentials below to unlock campus recruitment drives.
                      </p>
                    </div>
                  </div>
                ) : activePartner.status === 'ACTIVE' ? (
                  <div className="p-3 rounded-lg bg-[#4fdbc8]/10 border border-[#4fdbc8]/30 text-xs text-[#4fdbc8] flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#4fdbc8]" />
                    <span className="font-semibold">
                      Verified Campus Partner — Authorized for all collegiate placements.
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                    <span className="font-semibold">
                      Changes Requested — Organization has been notified for document amendments.
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-white font-display mb-1">
                      {activePartner.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        activePartner.status === 'ACTIVE'
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : activePartner.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-red-500/15 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {activePartner.statusLabel}
                    </span>
                  </div>
                  <p className="text-[#c2c6d6] leading-relaxed mt-1">{activePartner.bio}</p>
                </div>

                <div className="p-3.5 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-secondary shrink-0" />
                    <a
                      href={activePartner.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline font-mono text-[11px] truncate"
                    >
                      {activePartner.website}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                    <span className="text-[#c2c6d6]">{activePartner.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-white truncate">{activePartner.contactEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-white">{activePartner.contactPhone}</span>
                  </div>
                </div>

                {/* Corporate Documents */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-[#8c909f] uppercase font-mono">
                      Institution Verification Documents
                    </span>
                    <span className="text-[10px] text-primary font-mono">
                      {activePartner.documents?.length || 0} Attached
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activePartner.documents && activePartner.documents.length > 0 ? (
                      activePartner.documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between hover:border-primary/40 transition-all"
                        >
                          <div className="truncate pr-2">
                            <span className="text-xs font-bold text-white block truncate font-mono">
                              {doc.name}
                            </span>
                            <span className="text-[10px] text-[#8c909f]">{doc.size} · {doc.date}</span>
                          </div>
                          <button
                            onClick={() => {
                              downloadDocument(doc.name, activePartner.name);
                              triggerToast(`Downloaded verified dossier for ${doc.name}`);
                            }}
                            className="p-1.5 rounded bg-[#132033] hover:bg-[#1d2a3e] text-primary hover:text-white border border-[#1b304c] transition-colors cursor-pointer shrink-0"
                            title="Download verified institutional clearance document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 bg-[#020e21] rounded-lg border border-dashed border-[#1b304c] text-[11px] text-[#8c909f] text-center">
                        No additional legal files uploaded yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Verification Decision Action Buttons */}
                <div className="pt-3 border-t border-[#1b304c]/60 space-y-2">
                  <button
                    onClick={() => handleUpdateStatus(activePartner.id, 'ACTIVE')}
                    className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                      activePartner.status === 'ACTIVE'
                        ? 'bg-[#1b304c] hover:bg-[#223d60] text-[#4fdbc8] border border-[#4fdbc8]/40'
                        : 'bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {activePartner.status === 'ACTIVE'
                        ? 'Re-affirm Partner Clearance (Active)'
                        : 'Approve Partner & Enable Campus Postings'}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleUpdateStatus(activePartner.id, 'CHANGES_REQUESTED')}
                      className="py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors cursor-pointer"
                    >
                      Request Changes
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(activePartner.id, 'PENDING')}
                      className="py-2 rounded-lg bg-[#020e21] hover:bg-red-950/20 text-red-400 text-xs font-semibold border border-red-500/30 transition-colors cursor-pointer"
                    >
                      Hold / Re-audit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Onboard Partner Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-secondary" />
                <h3 className="text-base font-bold text-white font-display">
                  Onboard New Industry Hiring Partner
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-[#8c909f] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Company / Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={newPartnerName}
                    onChange={e => setNewPartnerName(e.target.value)}
                    placeholder="e.g. TerraScale AI Labs"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Industry Sector</label>
                  <input
                    type="text"
                    value={newPartnerSector}
                    onChange={e => setNewPartnerSector(e.target.value)}
                    placeholder="e.g. Autonomous AI, FinTech, Robotics"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Recruiter / Contact Name</label>
                  <input
                    type="text"
                    value={newPartnerContact}
                    onChange={e => setNewPartnerContact(e.target.value)}
                    placeholder="e.g. Ankit Mehra"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Designation / Role Title</label>
                  <input
                    type="text"
                    value={newPartnerTitle}
                    onChange={e => setNewPartnerTitle(e.target.value)}
                    placeholder="e.g. Head of University Relations"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Corporate Email</label>
                  <input
                    type="email"
                    value={newPartnerEmail}
                    onChange={e => setNewPartnerEmail(e.target.value)}
                    placeholder="e.g. ankit@terrascale.ai"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newPartnerPhone}
                    onChange={e => setNewPartnerPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Location / Office Hub</label>
                  <input
                    type="text"
                    value={newPartnerLocation}
                    onChange={e => setNewPartnerLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, Karnataka & Remote"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Website URL</label>
                  <input
                    type="url"
                    value={newPartnerWebsite}
                    onChange={e => setNewPartnerWebsite(e.target.value)}
                    placeholder="e.g. https://terrascale.ai"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Organization Overview / Bio</label>
                <textarea
                  rows={2}
                  value={newPartnerBio}
                  onChange={e => setNewPartnerBio(e.target.value)}
                  placeholder="Brief description of hiring initiatives and student opportunities..."
                  className="w-full p-2.5 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Initial Verification Status</label>
                <select
                  value={newPartnerStatus}
                  onChange={e => setNewPartnerStatus(e.target.value as any)}
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs cursor-pointer"
                >
                  <option value="PENDING">Pending Review (Hold for TPO verification)</option>
                  <option value="ACTIVE">Directly Active (Accredited Campus Recruiter)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Onboard &amp; Register Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
