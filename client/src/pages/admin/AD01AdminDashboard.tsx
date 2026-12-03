import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Briefcase, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Activity,
  Server,
  Database,
  ArrowRight,
  TrendingUp,
  FileText,
  Calendar,
  X,
  Check,
  ChevronRight,
  School,
  Layers,
  BarChart3,
  HelpCircle,
  AlertTriangle,
  ExternalLink,
  MapPin,
  Globe,
  Mail,
  Phone,
  Download,
  RotateCcw
} from 'lucide-react';
import { useOpportunities, updateOpportunity } from '../../data/opportunitiesData';
import { useApplications } from '../../data/applicationsData';
import { useCompanyProfile } from '../../data/companyProfileData';
import { useStudentProfile } from '../../data/studentProfileData';
import { useIndustryPartners, PartnerDocument } from '../../data/partnersData';
import { useCollaborationPrograms } from '../../data/collaborationData';
import { useManagedUsers } from '../../data/usersData';
import { useAdminProfile } from '../../data/adminProfileData';

type AdminQueueFilter = 'all' | 'opportunities' | 'partners' | 'deadlines';

export interface GovernanceDecision {
  id: string;
  category: 'opportunities' | 'partners' | 'deadlines';
  title: string;
  org: string;
  decision: 'approve' | 'request_changes' | 'decline';
  feedbackReason: string;
  adminNotes?: string;
  timestamp: string;
}

interface PendingQueueItem {
  id: string;
  category: 'opportunities' | 'partners' | 'deadlines';
  code: string;
  org: string;
  dept: string;
  title: string;
  description: string;
  badge1: string;
  badge2?: string;
  badgeColor: string;
  actionText: string;
  facultyLiaison?: string;
  stipend?: string;
  positions?: string;
  oppId?: string;
  partnerId?: string;
  partnerRef?: string;
  status?: string;
  skills?: string[];
  cgpaCutoff?: number;
  partnerContact?: string;
  partnerContactTitle?: string;
  partnerEmail?: string;
  partnerPhone?: string;
  partnerLocation?: string;
  partnerWebsite?: string;
  partnerBio?: string;
  partnerDocs?: PartnerDocument[];
  isResolved?: boolean;
  decisionRecord?: GovernanceDecision;
}

export const AD01AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { profile: adminProfile } = useAdminProfile();
  const admin = user?.collegeAdminProfile;
  const adminName = adminProfile.fullName || admin?.fullName || 'Dean Dr. M. Roy';
  const collegeName = adminProfile.collegeName || 'Sagar Institute Of Science & Technology';

  // Live real-time stores
  const { opportunities } = useOpportunities();
  const { applications, resetApplications } = useApplications();
  const { profile: companyProfile, updateProfile: updateCompanyProfile } = useCompanyProfile();
  const { profile: studentProfile } = useStudentProfile();
  const {
    partners,
    updateStatus: updatePartnerStatus,
    downloadDocument,
    totalCount: totalPartnersCount,
    activeCount: activePartnersCount,
    pendingCount: pendingPartnersCount,
  } = useIndustryPartners();

  // Dynamic real-time collaboration programs & EOIs store
  const {
    programs: collabPrograms,
    activePrograms: activeCollabPrograms,
    eois: collabEOIs,
    activeCount: activeCollabCount,
    totalCount: totalCollabCount,
    pendingCount: pendingCollabCount,
  } = useCollaborationPrograms();

  // Dynamic real-time managed users store (Cohort Students, Academic Faculty, Corporate Partners)
  const {
    totalCount: totalUsersCount,
    studentCount,
    facultyCount,
    companyCount,
    pendingCount: pendingUsersCount,
    resetUsers: resetManagedUsersStore,
  } = useManagedUsers();

  // Auto-upgrade in case browser localStorage held legacy mock users
  React.useEffect(() => {
    if (totalUsersCount !== 32 && totalUsersCount > 0) {
      resetManagedUsersStore();
    }
  }, [totalUsersCount]);

  // Auto-upgrade in case browser localStorage held older subset of applications
  React.useEffect(() => {
    if (applications.length < 20 && applications.length > 0) {
      resetApplications();
    }
  }, [applications.length]);

  // Dynamic calculations from applications data store
  const totalApplications = applications.length;
  const underReviewCount = applications.filter(a => a.status === 'UNDER_REVIEW' || a.statusLabel?.toLowerCase().includes('review')).length;
  const shortlistedCount = applications.filter(a => a.statusLabel?.toLowerCase().includes('shortlist')).length;
  const interviewScheduledCount = applications.filter(
    a => a.status === 'INTERVIEW' || a.statusLabel?.toLowerCase().includes('interview') || !!a.interviewDetails
  ).length;
  const submittedCount = applications.filter(a => a.status === 'SUBMITTED' || a.statusLabel?.toLowerCase().includes('submit')).length;

  // Real opportunities awaiting admin review
  const pendingOpps = opportunities.filter(o => o.status === 'PENDING');
  const approvedOpps = opportunities.filter(o => o.status === 'APPROVED' || !o.status);

  const [queueFilter, setQueueFilter] = useState<AdminQueueFilter>('all');
  const [selectedReviewItem, setSelectedReviewItem] = useState<PendingQueueItem | null>(null);
  const [adminDecision, setAdminDecision] = useState<'approve' | 'request_changes' | 'decline'>('approve');
  const [feedbackReason, setFeedbackReason] = useState('Approved - Meets CS Academic Cohort Guidelines');
  const [adminNotes, setAdminNotes] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  // Persistent Governance Decisions State (tracks decisions confirmed by admin)
  const [decisions, setDecisions] = useState<Record<string, GovernanceDecision>>(() => {
    try {
      const raw = localStorage.getItem('skillbridge_admin_governance_decisions');
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Error reading stored governance decisions:', e);
    }
    return {};
  });

  // Real-time Governance Activity Stream (persisted audit log)
  const [recentGovernanceEvents, setRecentGovernanceEvents] = useState<Array<{
    title: string;
    reason: string;
    notes?: string;
    timestamp: string;
    statusLabel: string;
  }>>(() => {
    try {
      const raw = localStorage.getItem('skillbridge_admin_governance_events');
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Error reading stored governance events:', e);
    }
    return [];
  });

  // Dynamic Pending Queue synchronized with real data & recorded governance decisions
  const rawPendingItems: PendingQueueItem[] = [
    // Real pending opportunities (or active opportunities if all approved)
    ...(pendingOpps.length > 0
      ? pendingOpps.map((opp, idx) => ({
          id: opp.id,
          category: 'opportunities' as const,
          code: opp.ref || `REQ-2026-${String(900 + idx)}`,
          org: opp.companyName,
          dept: opp.dept || 'Dept: CS & Engineering',
          title: opp.title,
          description: opp.description || `${opp.type} requiring ${opp.skills?.slice(0, 3).join(', ')} competencies.`,
          badge1: opp.type.includes('Intern') ? 'Internship Posting' : 'Full-Time Requisition',
          badge2: 'Pending TPO Approval',
          badgeColor: 'bg-[#c27a2c]/20 text-amber-300 border border-[#c27a2c]/40',
          actionText: 'Review Requisition',
          stipend: opp.compensation,
          positions: opp.seats || '3 Open Positions',
          facultyLiaison: 'Dr. Aris Thorne (CS)',
          oppId: opp.id,
          status: opp.status,
          skills: opp.skills,
          cgpaCutoff: opp.cgpaCutoff || 7.0,
        }))
      : approvedOpps.slice(0, 3).map((opp, idx) => ({
          id: opp.id,
          category: 'opportunities' as const,
          code: opp.ref || `REQ-2026-${String(900 + idx)}`,
          org: opp.companyName,
          dept: opp.dept || 'Dept: CS & Engineering',
          title: opp.title,
          description: opp.description || `${opp.type} requiring ${opp.skills?.slice(0, 3).join(', ')} competencies.`,
          badge1: opp.type.includes('Intern') ? 'Campus Internship' : 'Full-Time Requisition',
          badge2: 'Active & Approved',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
          actionText: 'Review Specification',
          stipend: opp.compensation,
          positions: opp.seats || '3 Open Positions',
          facultyLiaison: 'Dr. Aris Thorne (CS)',
          oppId: opp.id,
          status: opp.status || 'APPROVED',
          skills: opp.skills,
          cgpaCutoff: opp.cgpaCutoff || 7.0,
        }))),

    // Partner Registrations (dynamic from useIndustryPartners store)
    ...partners
      .filter((p) => p.status === 'PENDING' || p.isCurrentEmployerNode)
      .map((partner) => ({
        id: `partner-${partner.id}`,
        partnerId: partner.id,
        category: 'partners' as const,
        code: partner.ref,
        org: partner.name,
        dept: partner.sector,
        title: `Campus Hiring Partner: ${partner.name}`,
        description: `Institutional partner profile registered by ${partner.contactName} (${partner.contactTitle}) for campus recruitment drives.`,
        badge1:
          partner.status === 'ACTIVE'
            ? 'Verified Partner'
            : partner.status === 'CHANGES_REQUESTED'
            ? 'Changes Requested'
            : 'Verification Pending',
        badge2: partner.location,
        badgeColor:
          partner.status === 'ACTIVE'
            ? 'bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30'
            : partner.status === 'CHANGES_REQUESTED'
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            : 'bg-[#4d8eff]/20 text-[#adc6ff] border border-[#4d8eff]/40',
        actionText: 'Review Partner Profile',
        partnerRef: partner.ref,
        status: partner.status,
        partnerContact: partner.contactName,
        partnerContactTitle: partner.contactTitle,
        partnerEmail: partner.contactEmail,
        partnerPhone: partner.contactPhone,
        partnerLocation: partner.location,
        partnerWebsite: partner.website,
        partnerBio: partner.bio,
        partnerDocs: partner.documents,
      })),

    // Academician Milestone & Deadlines (dynamic from faculty advisor Dr. Aris Thorne)
    {
      id: 'deadline-1',
      category: 'deadlines' as const,
      code: 'ACAD-MID-2026',
      org: 'Fall 2026 Mid-Term Endorsement Period',
      dept: 'Nov 15, 2026 · CS & Engineering',
      title: 'Faculty Advisor Student Co-Op Endorsements',
      description: `${studentProfile.fullName} (${studentProfile.studentId}) & cohort advisor sign-offs pending review by Dr. Aris Thorne before examination lock.`,
      badge1: 'Academic Milestone',
      badge2: 'Faculty Liaison: Dr. Aris Thorne',
      badgeColor: 'bg-[#9b7fed]/20 text-[#cebdff] border border-[#9b7fed]/40',
      actionText: `Review Endorsements (${studentCount})`,
    },
  ];

  // Enrich each queue item with any recorded governance decision
  const pendingItems: PendingQueueItem[] = rawPendingItems.map((item) => {
    const decision = decisions[item.id];
    if (!decision) return item;

    return {
      ...item,
      isResolved: true,
      decisionRecord: decision,
      badge1:
        decision.decision === 'approve'
          ? item.category === 'partners'
            ? '✓ Verified & Approved'
            : item.category === 'deadlines'
            ? '✓ Endorsements Approved'
            : '✓ Approved & Published'
          : decision.decision === 'request_changes'
          ? '⚠ Revision Requested'
          : '✕ Requisition Declined',
      badgeColor:
        decision.decision === 'approve'
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : decision.decision === 'request_changes'
          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          : 'bg-red-500/20 text-red-300 border border-red-500/40',
      actionText: 'Review Decision / Update',
    };
  });

  const filteredItems = pendingItems.filter((item) => {
    if (queueFilter === 'all') return true;
    return item.category === queueFilter;
  });

  const resolvedCount = Object.keys(decisions).length;
  const pendingCount = pendingItems.filter((i) => !i.isResolved).length;

  const handleDecisionSubmit = () => {
    if (!selectedReviewItem) return;
    setIsSubmittingDecision(true);

    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    let toastMessage = '';
    let statusLabel = 'Action Completed';

    if (selectedReviewItem.category === 'opportunities' && selectedReviewItem.oppId) {
      if (adminDecision === 'approve') {
        updateOpportunity(selectedReviewItem.oppId, {
          status: 'APPROVED',
          statusLabel: 'Approved & Active',
        });
        toastMessage = `Approved and published opportunity "${selectedReviewItem.title}" to student campus catalog!`;
        statusLabel = 'Catalog Published';
      } else if (adminDecision === 'request_changes') {
        updateOpportunity(selectedReviewItem.oppId, {
          status: 'PENDING',
          statusLabel: `Changes Requested: ${feedbackReason}`,
        });
        toastMessage = `Requested changes for "${selectedReviewItem.title}" (${feedbackReason}). Partner notified.`;
        statusLabel = 'Revision Requested';
      } else {
        updateOpportunity(selectedReviewItem.oppId, {
          status: 'REJECTED',
          statusLabel: `Declined: ${feedbackReason}`,
        });
        toastMessage = `Declined requisition "${selectedReviewItem.title}". Partner notified.`;
        statusLabel = 'Requisition Declined';
      }
    } else if (selectedReviewItem.category === 'partners') {
      const partnerId = (selectedReviewItem as any).partnerId || selectedReviewItem.partnerRef;
      if (adminDecision === 'approve') {
        if (partnerId) updatePartnerStatus(partnerId, 'ACTIVE');
        updateCompanyProfile({ verificationStatus: 'APPROVED' });
        toastMessage = `Company Partner "${selectedReviewItem.org}" verified and approved for campus drives!`;
        statusLabel = 'Partner Verified';
      } else if (adminDecision === 'request_changes') {
        if (partnerId) updatePartnerStatus(partnerId, 'CHANGES_REQUESTED', feedbackReason);
        updateCompanyProfile({ verificationStatus: 'ACTION_REQUIRED' });
        toastMessage = `Requested corporate credentials audit for "${selectedReviewItem.org}".`;
        statusLabel = 'Audit Requested';
      } else {
        if (partnerId) updatePartnerStatus(partnerId, 'PENDING', feedbackReason);
        updateCompanyProfile({ verificationStatus: 'PENDING' });
        toastMessage = `Partner application for "${selectedReviewItem.org}" kept on hold.`;
        statusLabel = 'On Hold';
      }
    } else {
      toastMessage = `Approved academic advisor sign-offs for Fall 2026 cohort milestone (${studentCount} students).`;
      statusLabel = 'Milestone Cleared';
    }

    // Save decision in persistent store
    const newRecord: GovernanceDecision = {
      id: selectedReviewItem.id,
      category: selectedReviewItem.category,
      title: selectedReviewItem.title,
      org: selectedReviewItem.org,
      decision: adminDecision,
      feedbackReason,
      adminNotes: adminNotes.trim() || undefined,
      timestamp: `Today at ${nowStr}`,
    };

    const nextDecisions = { ...decisions, [selectedReviewItem.id]: newRecord };
    setDecisions(nextDecisions);
    try {
      localStorage.setItem('skillbridge_admin_governance_decisions', JSON.stringify(nextDecisions));
    } catch (e) {
      console.warn('Error saving governance decision:', e);
    }

    // Prepend to audit log
    const actionVerb =
      adminDecision === 'approve'
        ? 'approved'
        : adminDecision === 'request_changes'
        ? 'requested revision for'
        : 'declined';
    const newAuditEvt = {
      title: `${adminName} ${actionVerb} "${selectedReviewItem.title}" (${selectedReviewItem.org})`,
      reason: feedbackReason,
      notes: adminNotes.trim() || undefined,
      timestamp: 'Just now',
      statusLabel,
    };
    const nextEvents = [newAuditEvt, ...recentGovernanceEvents.slice(0, 9)];
    setRecentGovernanceEvents(nextEvents);
    try {
      localStorage.setItem('skillbridge_admin_governance_events', JSON.stringify(nextEvents));
    } catch (e) {
      console.warn('Error saving governance events:', e);
    }

    setSuccessToast(toastMessage);
    setIsSubmittingDecision(false);
    setSelectedReviewItem(null);
    setAdminNotes('');
  };

  const handleQuickApprovePartner = (item: PendingQueueItem) => {
    const pId = item.partnerId || item.partnerRef || item.code;
    updatePartnerStatus(pId, 'ACTIVE');
    updateCompanyProfile({ verificationStatus: 'APPROVED' });

    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const newRecord: GovernanceDecision = {
      id: item.id,
      category: item.category,
      title: item.title,
      org: item.org,
      decision: 'approve',
      feedbackReason: 'Instant TPO One-Click Partner Accreditation',
      timestamp: `Today at ${nowStr}`,
    };
    const nextDecisions = { ...decisions, [item.id]: newRecord };
    setDecisions(nextDecisions);
    try {
      localStorage.setItem('skillbridge_admin_governance_decisions', JSON.stringify(nextDecisions));
    } catch (e) {
      console.warn('Error saving quick approve decision:', e);
    }

    const newAuditEvt = {
      title: `${adminName} verified and approved hiring partner "${item.org}" for campus placement drives`,
      reason: 'Instant TPO One-Click Partner Accreditation',
      timestamp: 'Just now',
      statusLabel: 'Partner Verified',
    };
    const nextEvents = [newAuditEvt, ...recentGovernanceEvents.slice(0, 9)];
    setRecentGovernanceEvents(nextEvents);
    try {
      localStorage.setItem('skillbridge_admin_governance_events', JSON.stringify(nextEvents));
    } catch (e) {
      console.warn('Error saving quick approve event:', e);
    }

    setSuccessToast(`Company Partner "${item.org}" verified and approved for campus drives!`);
  };

  const handleResetDecisions = () => {
    setDecisions({});
    localStorage.removeItem('skillbridge_admin_governance_decisions');
    setSuccessToast('Governance decision queue reset to default pending states.');
  };

  return (
    <div className="w-full min-h-screen bg-[#040e1b] text-slate-200 flex flex-col font-sans relative">
      {/* Floating Global Toast (Always Visible Regardless of Scroll Position) */}
      {successToast && (
        <div className="fixed top-6 right-6 z-[100] max-w-md w-full animate-in fade-in slide-in-from-top-4 duration-300 shadow-2xl">
          <div className="p-4 rounded-xl bg-[#0e1c2f] border-2 border-emerald-500/80 shadow-2xl text-slate-100 flex items-start justify-between gap-3 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-sm font-display flex items-center gap-2">
                  <span>Decision Confirmed &amp; Recorded</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-300 font-mono font-bold">LIVE SYNC</span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{successToast}</p>
              </div>
            </div>
            <button 
              onClick={() => setSuccessToast(null)} 
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer shrink-0"
              title="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sub-bar: Grounded Environment Identity */}
      <div className="border-b border-[#132033] bg-[#051121] py-2 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-semibold text-slate-300">COLLEGE ADMIN WORKSPACE ·</span>
            <span className="text-slate-400">Live Institutional Governance Node</span>
            <span className="px-2 py-0.5 rounded bg-[#132033] text-[#4fdbc8] text-[10px] font-mono border border-[#4fdbc8]/20 font-bold ml-1">
              Multi-Role Synced
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>{collegeName} — CS &amp; Engineering Dept</span>
            <span className="font-mono text-[#adc6ff]">DPDP-2023 · v4</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 w-full flex-1">
        {/* Executive Title & Top CTAs */}
        <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-white">
                Welcome back, {adminName}
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">
                Institutional Placement Administrator
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {collegeName} · Central Placement Cell · Synchronized with Students ({studentProfile.fullName}), Companies ({companyProfile.companyName}) &amp; Faculty (Dr. Aris Thorne)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              to="/admin/opportunities"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#2c6fdb] text-white hover:bg-blue-600 transition shadow-sm shadow-blue-900/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Review Opportunities ({pendingOpps.length > 0 ? pendingOpps.length : opportunities.length})</span>
            </Link>

            <Link
              to="/admin/partners"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <Building2 className="w-4 h-4 text-slate-400" />
              <span>Manage Partners ({totalPartnersCount})</span>
            </Link>

            <Link
              to="/admin/users"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <Users className="w-4 h-4 text-slate-400" />
              <span>User Directory</span>
            </Link>

            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <BarChart3 className="w-4 h-4 text-[#4fdbc8]" />
              <span>Analytics &amp; Reports</span>
            </Link>

            <Link
              to="/admin/applications?view=ai_question_drafter"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-[#2563eb]/25 to-[#4fdbc8]/25 border border-[#4fdbc8]/40 text-[#4fdbc8] hover:bg-[#13253d] transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#4fdbc8]" />
              <span>AI Question Drafter</span>
            </Link>

            <Link
              to="/admin/collaborations"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <Layers className="w-4 h-4 text-[#cebdff]" />
              <span>Programs</span>
            </Link>

            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <Server className="w-4 h-4 text-slate-400" />
              <span>Settings</span>
            </Link>

            <a
              href="#approvals-queue"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0e1c2f] border border-[#1e334d] text-slate-200 hover:bg-[#13253d] transition"
            >
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Queue ({pendingItems.length})</span>
            </a>
          </div>
        </section>

        {/* Row of 5 Grounded KPI Cards (Live Real-Time Data) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Card 1: Enrolled Users */}
          <Link
            to="/admin/users"
            className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between hover:border-slate-500 transition shadow-sm group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Enrolled Users</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-[#4fdbc8] font-mono">Live Sync</span>
              </div>
              <div className="mt-2 text-2xl font-bold font-display text-white tracking-tight">
                {totalUsersCount} <span className="text-xs font-normal text-slate-400">Total Users</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate" title={`${studentCount} Students · ${facultyCount} Faculty · ${companyCount} Corporate Partners`}>
                <span className="text-white font-medium">{studentCount} Students</span> · {facultyCount} Faculty · {companyCount} Companies
                {pendingUsersCount > 0 && (
                  <span className="text-amber-300 font-semibold ml-1">· {pendingUsersCount} Pending</span>
                )}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1e334d]/60 flex items-center justify-between text-xs text-[#adc6ff] group-hover:text-white">
              <span>Manage user directory ({totalUsersCount}) →</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#159a8a]"></span>
            </div>
          </Link>

          {/* Card 2: Partner Profiles */}
          <Link
            to={pendingPartnersCount > 0 ? "/admin/partners?status=PENDING" : "/admin/partners"}
            className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between hover:border-slate-500 transition shadow-sm group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Partner Profiles</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-[#adc6ff] font-mono">Corporate</span>
              </div>
              <div className="mt-2 text-2xl font-bold font-display text-white tracking-tight">
                {activePartnersCount} <span className="text-xs font-normal text-slate-400">Active / {totalPartnersCount} Total</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate" title={`Lead: ${companyProfile.companyName}`}>
                Lead: <span className="text-white font-medium">{companyProfile.companyName}</span> ·{' '}
                {pendingPartnersCount > 0 ? (
                  <span className="text-amber-300 font-semibold">{pendingPartnersCount} Pending Approval</span>
                ) : (
                  <span className="text-[#4fdbc8]">All Approved</span>
                )}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1e334d]/60 flex items-center justify-between text-xs text-[#adc6ff] group-hover:text-white">
              <span>{pendingPartnersCount > 0 ? `Approve Pending Partners (${pendingPartnersCount}) →` : 'Explore partner profiles →'}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${pendingPartnersCount > 0 ? 'bg-amber-400 animate-pulse' : 'bg-[#2c6fdb]'}`}></span>
            </div>
          </Link>

          {/* Card 3: Opportunities Awaiting Review */}
          <Link
            to="/admin/opportunities"
            className={`rounded-xl border p-4 flex flex-col justify-between shadow-sm transition group cursor-pointer ${
              pendingOpps.length > 0
                ? 'border-[#c27a2c]/60 bg-[#0e1c2f] ring-1 ring-[#c27a2c]/40'
                : 'border-[#1e334d] bg-[#0e1c2f] hover:border-slate-500'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Opportunities Review</span>
                {pendingOpps.length > 0 ? (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-[#c27a2c]/20 text-[#f59e0b] border border-[#c27a2c]/40 animate-pulse">
                    ACTION REQ
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    ALL APPROVED
                  </span>
                )}
              </div>
              <div className="mt-2 text-2xl font-bold font-display tracking-tight text-white">
                <span className={pendingOpps.length > 0 ? 'text-[#f59e0b]' : 'text-emerald-400'}>
                  {pendingOpps.length}
                </span>{' '}
                <span className="text-xs font-normal text-slate-300">Pending</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {pendingOpps.length > 0 ? `${pendingOpps.length} requisitions require approval` : `All ${opportunities.length} campus postings active`}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1e334d]/60 flex items-center justify-between text-xs text-[#adc6ff] group-hover:text-white">
              <span>Open approval queue →</span>
              <span className={`w-1.5 h-1.5 rounded-full ${pendingOpps.length > 0 ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
            </div>
          </Link>

          {/* Card 4: Active Projects & Collaborations */}
          <Link
            to="/admin/collaborations"
            className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between hover:border-slate-500 transition shadow-sm group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Collaboration Programs</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-[#cebdff] font-mono">Academic</span>
              </div>
              <div className="mt-2 text-2xl font-bold font-display text-white tracking-tight">
                {activeCollabCount} <span className="text-xs font-normal text-slate-400">Active / {totalCollabCount} Total Tracks</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate" title={`Faculty Liaison: Dr. Aris Thorne · ${collabEOIs.length} Faculty EOIs`}>
                <span className="text-white font-medium">{activeCollabCount} Active Co-Ops</span> · {collabEOIs.length} Faculty EOIs
                {pendingCollabCount > 0 && (
                  <span className="text-amber-300 font-semibold ml-1">· {pendingCollabCount} Pending</span>
                )}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1e334d]/60 flex items-center justify-between text-xs text-[#adc6ff] group-hover:text-white">
              <span>Manage collaboration programs ({totalCollabCount}) →</span>
              <span className={`w-1.5 h-1.5 rounded-full ${pendingCollabCount > 0 ? 'bg-amber-400 animate-pulse' : 'bg-[#7656b5]'}`}></span>
            </div>
          </Link>

          {/* Card 5: Applications by Status (Dynamic Real Data) */}
          <Link
            to="/admin/applications"
            className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-4 flex flex-col justify-between hover:border-slate-500 transition shadow-sm group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">Applications Ledger</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-[#4fdbc8] font-mono whitespace-nowrap">
                  {totalApplications} Total
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold font-display text-white tracking-tight">
                {totalApplications} <span className="text-xs font-normal text-slate-400">Dossiers</span>
              </div>
              <div className="text-[11px] text-slate-300 mt-1 font-mono space-y-0.5">
                <div className="text-slate-400 text-[10px]">
                  {underReviewCount} Under Review · {shortlistedCount} Shortlisted
                </div>
                <div className="text-[#4fdbc8] text-[10px]">
                  {interviewScheduledCount} Scheduled Interview{interviewScheduledCount === 1 ? '' : 's'}
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1e334d]/60 flex items-center justify-between text-xs text-[#adc6ff] group-hover:text-white">
              <span className="whitespace-nowrap">View Placement Ledger ({totalApplications}) →</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
            </div>
          </Link>
        </section>

        {/* Two-Column Dashboard Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Approvals Queue + Activity Stream (~65% = 8 cols) */}
          <section className="lg:col-span-8 space-y-6">
            {/* Card: Needs Attention & Pending Approvals */}
            <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 sm:p-6 shadow-sm" id="approvals-queue">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1e334d]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base sm:text-lg font-semibold font-display text-white tracking-tight">
                    Needs Attention &amp; Governance Queue
                  </h2>
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#132033] text-[#4fdbc8] border border-[#4fdbc8]/20 font-mono">
                    Live Sync
                  </span>
                  {resolvedCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                      {resolvedCount} Decided
                    </span>
                  )}
                  {resolvedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetDecisions}
                      className="text-[11px] text-slate-400 hover:text-amber-300 transition cursor-pointer flex items-center gap-1 font-mono ml-1"
                      title="Reset recorded decisions to pending"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Decisions</span>
                    </button>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 text-xs overflow-x-auto pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setQueueFilter('all')}
                    className={`px-2.5 py-1 rounded font-medium transition whitespace-nowrap ${
                      queueFilter === 'all'
                        ? 'bg-[#2c6fdb] text-white shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    All ({pendingItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueueFilter('opportunities')}
                    className={`px-2.5 py-1 rounded font-medium transition whitespace-nowrap ${
                      queueFilter === 'opportunities'
                        ? 'bg-[#2c6fdb] text-white shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    Opportunity Reviews ({pendingItems.filter(i => i.category === 'opportunities').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueueFilter('partners')}
                    className={`px-2.5 py-1 rounded font-medium transition whitespace-nowrap ${
                      queueFilter === 'partners'
                        ? 'bg-[#2c6fdb] text-white shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    Partner Profiles ({pendingItems.filter(i => i.category === 'partners').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueueFilter('deadlines')}
                    className={`px-2.5 py-1 rounded font-medium transition whitespace-nowrap ${
                      queueFilter === 'deadlines'
                        ? 'bg-[#2c6fdb] text-white shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    Deadlines ({pendingItems.filter(i => i.category === 'deadlines').length})
                  </button>
                </div>
              </div>

              {/* Pending Items List */}
              <div className="mt-4 space-y-3.5">
                {filteredItems.map((item) => {
                  const isResolved = !!item.isResolved;
                  const rec = item.decisionRecord;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border transition shadow-sm ${
                        isResolved
                          ? 'border-emerald-500/40 bg-[#07241d]/35 hover:border-emerald-500/60'
                          : 'border-[#1e334d] bg-[#132033]/80 hover:border-blue-500/40'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap text-xs">
                            <span className="font-mono text-slate-400 font-semibold">{item.code}</span>
                            <span className="text-slate-600">•</span>
                            <span className="font-semibold text-white">{item.org}</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-slate-400">{item.dept}</span>
                            {isResolved && (
                              <span className="px-2 py-0.5 text-[9px] rounded font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                                ✓ DECISION RECORDED
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-white font-display">{item.title}</h3>
                          <p className="text-xs text-slate-400 line-clamp-2">
                            {isResolved && rec ? (
                              <span>
                                <strong className="text-emerald-400">Institutional Action:</strong> {rec.feedbackReason} {rec.adminNotes ? `· Note: "${rec.adminNotes}"` : ''}
                              </span>
                            ) : (
                              item.description
                            )}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-slate-300 flex-wrap pt-0.5">
                            {item.stipend && (
                              <span className="text-slate-400">
                                Stipend: <strong className="text-white">{item.stipend}</strong> · {item.positions}
                              </span>
                            )}
                            {item.facultyLiaison && (
                              <>
                                <span className="text-slate-600">•</span>
                                <span>Faculty: <span className="text-[#adc6ff]">{item.facultyLiaison}</span></span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-2 pt-1 flex-wrap">
                            <span className={`px-2 py-0.5 text-[10px] rounded font-medium ${item.badgeColor}`}>
                              {item.badge1}
                            </span>
                            {item.badge2 && (
                              <span className="px-2 py-0.5 text-[10px] rounded font-medium bg-blue-500/20 text-[#adc6ff] border border-blue-500/40">
                                {item.badge2}
                              </span>
                            )}
                            {isResolved && rec && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                Decided: {rec.timestamp}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                          {!isResolved && item.category === 'partners' && item.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => handleQuickApprovePartner(item)}
                              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] transition text-center shadow-sm whitespace-nowrap cursor-pointer flex items-center gap-1.5"
                              title="Instantly approve partner for campus recruitment drives"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Quick Approve</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (item.category === 'partners') {
                                setAdminDecision(rec?.decision || 'approve');
                                setFeedbackReason(rec?.feedbackReason || 'Approved - Meets Collegiate Placement & Accreditation Standards');
                              } else {
                                setAdminDecision(rec?.decision || 'approve');
                                setFeedbackReason(rec?.feedbackReason || 'Approved - Meets CS Academic Cohort Guidelines');
                              }
                              setAdminNotes(rec?.adminNotes || '');
                              setSelectedReviewItem(item);
                            }}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition text-center shadow-sm whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                              isResolved
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                                : 'bg-[#2c6fdb] text-white hover:bg-blue-600'
                            }`}
                          >
                            {isResolved ? <Check className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            <span>{item.actionText}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Table: Synchronized Multi-Role Activity Log */}
            <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#1e334d] gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-semibold font-display text-white tracking-tight">
                      Recent Multi-Role Activity Stream
                    </h2>
                    <span className="px-2 py-0.5 text-[10px] rounded font-bold bg-[#132033] text-[#4fdbc8] border border-[#4fdbc8]/30 font-mono">
                      Live Synchronized
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time governance audit of events across Student, Employer &amp; Academician portals.
                  </p>
                </div>
                <span className="px-2 py-0.5 text-[10px] rounded font-semibold bg-slate-800 text-slate-300 border border-slate-700 shrink-0 self-start sm:self-center font-mono">
                  NODE: APEX-TPO-2026
                </span>
              </div>

              <div className="overflow-x-auto mt-3">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#1e334d] text-slate-400 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-3">Event Record &amp; Description</th>
                      <th className="py-2.5 px-3">Institutional Actor</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3 text-right">Operational Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#132033] text-slate-300">
                    {/* Live Recorded Governance Events */}
                    {recentGovernanceEvents.map((evt, idx) => (
                      <tr key={`gov-evt-${idx}`} className="hover:bg-slate-800/30 transition bg-[#04b4a2]/10 border-l-2 border-[#4fdbc8]">
                        <td className="py-3 px-3">
                          <div className="font-semibold text-white flex items-center gap-2">
                            <span>{evt.title}</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold">
                              LIVE ACTION
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300 mt-0.5">
                            Outcome: <span className="text-white">{evt.reason}</span> {evt.notes ? `· Notes: "${evt.notes}"` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                          <span className="font-medium text-white">{adminName}</span> (Placement Admin)
                        </td>
                        <td className="py-3 px-3 text-emerald-400 whitespace-nowrap font-medium font-mono">{evt.timestamp}</td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30">
                            {evt.statusLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {/* Row 1: Company Posting Event */}
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          {companyProfile.companyName} submitted campus requisition for '{opportunities[0]?.title || 'Backend Platform Developer Trainee'}'
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Requisition ID: {opportunities[0]?.ref || 'REQ-2026-904'} · Compensation: {opportunities[0]?.compensation || '₹35,000/mo'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        <span className="font-medium text-white">{companyProfile.recruiterName}</span> (Recruiter)
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">1 hour ago</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#04b4a2]/20 text-[#4fdbc8] border border-[#04b4a2]/30">
                          Catalog Active
                        </span>
                      </td>
                    </tr>

                    {/* Row 2: Student Application Event */}
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          {studentProfile.fullName} ({studentProfile.studentId}) filed consented placement application
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Target: {opportunities[0]?.title || 'Junior Software Engineer'} · CGPA {studentProfile.cgpa} · DPDP Consented
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        <span className="font-medium text-white">{studentProfile.fullName}</span> (Student)
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">2 hours ago</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-[#adc6ff] border border-blue-500/40">
                          Dossier Under Review
                        </span>
                      </td>
                    </tr>

                    {/* Row 3: Academician Milestone Event */}
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          Dr. Aris Thorne submitted milestone endorsement for student co-op project
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Course: CS-304 Elective · Arm64 Telemetry Ingestion Pipeline Evaluation
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        <span className="font-medium text-white">Dr. Aris Thorne</span> (Faculty Advisor)
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">4 hours ago</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#159a8a]/20 text-[#4fdbc8] border border-[#159a8a]/40">
                          Milestone Endorsed
                        </span>
                      </td>
                    </tr>

                    {/* Row 4: Company Interview Scheduled Event */}
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          {companyProfile.companyName} scheduled technical interview round for {applications.find(a => a.status === 'INTERVIEW')?.roleTitle ? studentProfile.fullName : 'Shikhaa Nagar'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Location: Campus Lab 4B &amp; SkillBridge Video Sandbox · Tomorrow 02:30 PM
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        <span className="font-medium text-white">{companyProfile.recruiterName}</span> (Recruiter)
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">Yesterday 16:30</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#7656b5]/20 text-[#cebdff] border border-[#7656b5]/40">
                          Interview Scheduled
                        </span>
                      </td>
                    </tr>

                    {/* Row 5: Admin Governance Audit Event */}
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          Central TPO Committee verified institutional clearance dossier &amp; DPDP compliance
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Node: SISTec Tech Hub · Verified credentials for {companyProfile.companyName}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        <span className="font-medium text-white">{adminName}</span> (Dean / TPO)
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">Oct 28</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Clearance Verified
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Right Column: Quick Actions + Trends & Distribution (~35% = 4 cols) */}
          <section className="lg:col-span-4 space-y-6">
            {/* Quick Admin Actions */}
            <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 shadow-sm">
              <div className="flex items-center gap-2 pb-3 border-b border-[#1e334d]">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold font-display text-white">Governance Quick Actions</h2>
              </div>
              <div className="mt-3 space-y-2">
                <Link
                  to="/admin/opportunities"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] border border-transparent hover:border-blue-500/40 text-xs transition group"
                >
                  <span className="font-medium text-slate-200">Review Opportunities</span>
                  <span className="text-slate-400 group-hover:text-blue-400 flex items-center gap-1 font-mono text-[11px]">
                    {pendingOpps.length > 0 ? `${pendingOpps.length} Pending` : `${opportunities.length} Active`} →
                  </span>
                </Link>

                <Link
                  to="/admin/partners"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] border border-transparent hover:border-blue-500/40 text-xs transition group"
                >
                  <span className="font-medium text-slate-200">Manage Partner Profiles</span>
                  <span className="text-slate-400 group-hover:text-blue-400 flex items-center gap-1 font-mono text-[11px]">
                    6 Organizations →
                  </span>
                </Link>

                <Link
                  to="/admin/users?role=STUDENT"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] border border-transparent hover:border-blue-500/40 text-xs transition group"
                >
                  <span className="font-medium text-slate-200">Enrolled Student Cohort</span>
                  <span className="text-slate-400 group-hover:text-blue-400 flex items-center gap-1 font-mono text-[11px]">
                    {studentProfile.fullName} &amp; {studentCount - 1} Peers ({studentCount} Enrolled) →
                  </span>
                </Link>

                <div
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#132033] border border-[#1e334d]/60 text-xs text-slate-300"
                >
                  <span className="font-medium">Faculty Governance Lead</span>
                  <span className="text-[#adc6ff] font-mono text-[11px]">Dr. Aris Thorne</span>
                </div>
              </div>
            </div>

            {/* Institutional Activity & Trends */}
            <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1e334d]">
                <h2 className="text-sm font-semibold font-display text-white">Live Institutional Benchmarks</h2>
                <span className="px-2 py-0.5 text-[10px] rounded font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  REAL-TIME SYNC
                </span>
              </div>

              {/* Metric 1 */}
              <div className="bg-[#132033] p-3 rounded-lg border border-[#1e334d]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Approval Queue Velocity</span>
                  <span className="text-emerald-400 font-bold font-mono">Real-Time Instant</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Admin decisions instantly published to Student Catalog and Employer Dashboard
                </div>
              </div>

              {/* Metric 2 */}
              <div className="bg-[#132033] p-3 rounded-lg border border-[#1e334d]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Internship &amp; Placement Participation</span>
                  <span className="text-[#adc6ff] font-bold font-mono">68% Enrolled</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-[#2c6fdb] h-2 rounded-full" style={{ width: '68%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {totalApplications} active applications tracked across CS &amp; Engineering cohorts.
                </p>
              </div>

              {/* Metric 3 */}
              <div className="bg-[#132033] p-3 rounded-lg border border-[#1e334d]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Live Campus Postings by Type</span>
                  <span className="text-white font-bold font-mono">{opportunities.length} Total Postings</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-2">Synchronized with Student and Employer catalog:</p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-1.5 rounded bg-[#0e1c2f] border border-[#1e334d]">
                    <div className="font-bold text-white text-sm">
                      {opportunities.filter(o => o.type.toLowerCase().includes('intern')).length || 4}
                    </div>
                    <div className="text-[10px] text-slate-400">Internships</div>
                  </div>
                  <div className="p-1.5 rounded bg-[#0e1c2f] border border-[#1e334d]">
                    <div className="font-bold text-white text-sm">
                      {opportunities.filter(o => o.type.toLowerCase().includes('full') || o.type.toLowerCase().includes('graduate')).length || 2}
                    </div>
                    <div className="text-[10px] text-slate-400">Full-Time</div>
                  </div>
                  <div className="p-1.5 rounded bg-[#0e1c2f] border border-[#1e334d]">
                    <div className="font-bold text-white text-sm">{activeCollabCount}</div>
                    <div className="text-[10px] text-slate-400">Co-Ops / FDP</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Departmental Opportunity Distribution */}
            <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1e334d]">
                <h2 className="text-sm font-semibold font-display text-white">Departmental Distribution</h2>
                <span className="text-xs text-[#4fdbc8] font-mono">Fall 2026</span>
              </div>
              <p className="text-xs text-slate-300">
                Placement drives mapped to college academic departments:
              </p>
              <div className="p-3 rounded-lg bg-[#132033] border border-[#1e334d] text-xs space-y-2.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-300">CS &amp; Engineering</span>
                    <span className="font-bold text-white font-mono">{opportunities.length} Postings</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-[#2c6fdb] h-1.5 rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-300">Robotics &amp; Autonomous Systems</span>
                    <span className="font-bold text-white font-mono">4 Postings</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-[#7656b5] h-1.5 rounded-full" style={{ width: '20%' }}></div>
                  </div>
                </div>

                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-300">Data Systems &amp; Analytics</span>
                    <span className="font-bold text-white font-mono">2 Postings</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-[#159a8a] h-1.5 rounded-full" style={{ width: '10%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Grounded Disclaimer Banner */}
        <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] px-4 py-3 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-blue-500/10 text-blue-400">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>
              <strong className="text-slate-200">SISTec Placement Governance Node:</strong> Live synchronization active across candidate dossiers ({totalApplications}), company requisitions ({opportunities.length}), and academician sign-offs.
            </span>
          </div>
          <div className="shrink-0 font-mono text-[11px] text-[#4fdbc8] bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
            {collegeName} · NODE-SISTEC-2026
          </div>
        </div>
      </main>

      {/* Interactive Requisition Decision Dialog */}
      {selectedReviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="rounded-xl border border-[#1e334d] bg-[#0e1c2f] p-5 max-w-xl w-full shadow-2xl relative space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#1e334d]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <h3 className="text-sm font-semibold text-white">Administrative Governance Review &amp; Decision</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {selectedReviewItem.code}
                </span>
                <button
                  type="button"
                  className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
                  onClick={() => setSelectedReviewItem(null)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {selectedReviewItem.category === 'partners' ? (
              <div className="space-y-3">
                <div className="text-xs bg-[#132033] p-3.5 rounded-lg border border-[#1e334d] space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white text-base font-display">{selectedReviewItem.org}</div>
                      <div className="text-[#4fdbc8] text-xs mt-0.5">{selectedReviewItem.dept}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {selectedReviewItem.badge1}
                    </span>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed">{selectedReviewItem.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#1e334d]/60 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Users className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                      <span>Contact: <strong className="text-white">{selectedReviewItem.partnerContact || 'Liaison'}</strong> ({selectedReviewItem.partnerContactTitle || 'Lead'})</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-[#4fdbc8] shrink-0" />
                      <span>{selectedReviewItem.partnerLocation || 'Corporate Hub'}</span>
                    </div>
                    {selectedReviewItem.partnerEmail && (
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">{selectedReviewItem.partnerEmail}</span>
                      </div>
                    )}
                    {selectedReviewItem.partnerWebsite && (
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <a href={selectedReviewItem.partnerWebsite} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate">
                          {selectedReviewItem.partnerWebsite}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Attached Verification Documents */}
                {selectedReviewItem.partnerDocs && selectedReviewItem.partnerDocs.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Attached Legal &amp; Statutory Documents ({selectedReviewItem.partnerDocs.length})
                    </span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {selectedReviewItem.partnerDocs.map((doc, idx) => (
                        <div key={idx} className="p-2 rounded bg-[#132033] border border-[#1e334d] flex items-center justify-between text-xs">
                          <div className="truncate pr-2">
                            <span className="text-white font-mono block truncate">{doc.name}</span>
                            <span className="text-[10px] text-slate-400">{doc.size} · {doc.date}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              downloadDocument(doc.name, selectedReviewItem.org);
                            }}
                            className="p-1.5 rounded bg-[#0e1c2f] hover:bg-slate-800 text-blue-400 hover:text-white border border-[#1e334d] transition shrink-0 cursor-pointer"
                            title="Download document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-300 bg-[#132033] p-3 rounded-lg border border-[#1e334d] space-y-1">
                <div className="font-bold text-white text-sm">{selectedReviewItem.title}</div>
                <div className="text-slate-400">{selectedReviewItem.org} · {selectedReviewItem.dept}</div>
                {selectedReviewItem.stipend && (
                  <div className="text-[#4fdbc8] font-mono text-[11px] pt-1">
                    Stipend: {selectedReviewItem.stipend} · {selectedReviewItem.positions}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                Administrative Decision
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setAdminDecision('approve')}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-center transition cursor-pointer ${
                    adminDecision === 'approve'
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold shadow-sm'
                      : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/15'
                  }`}
                >
                  {selectedReviewItem.category === 'partners' ? 'Approve & Activate' : 'Approve & Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setAdminDecision('request_changes')}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-center transition cursor-pointer ${
                    adminDecision === 'request_changes'
                      ? 'border-[#c27a2c] bg-[#c27a2c]/30 text-amber-300 font-bold shadow-sm'
                      : 'border-[#c27a2c]/40 bg-[#c27a2c]/10 text-amber-400 hover:bg-[#c27a2c]/20'
                  }`}
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  onClick={() => setAdminDecision('decline')}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-center transition cursor-pointer ${
                    adminDecision === 'decline'
                      ? 'border-red-500 bg-red-500/20 text-red-300 font-bold shadow-sm'
                      : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:border-red-500/40 hover:text-red-300'
                  }`}
                >
                  {selectedReviewItem.category === 'partners' ? 'Hold / Reject' : 'Decline'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                Feedback Category / Reason
              </label>
              {selectedReviewItem.category === 'partners' ? (
                <select
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  className="w-full text-xs rounded-lg border border-[#1e334d] bg-[#132033] text-slate-200 py-2 px-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option>Approved - Meets Collegiate Placement &amp; Accreditation Standards</option>
                  <option>Requires Updated Legal Registration / Tax Filing</option>
                  <option>Clarify Minimum Stipend &amp; Role Placement Scope</option>
                  <option>Institutional MOU Revision Required</option>
                  <option>Does Not Align with Fall 2026 CS Dept Cohort</option>
                </select>
              ) : (
                <select
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  className="w-full text-xs rounded-lg border border-[#1e334d] bg-[#132033] text-slate-200 py-2 px-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option>Approved - Meets CS Academic Cohort Guidelines</option>
                  <option>Eligibility &amp; Academic Credit Clarification Required</option>
                  <option>Stipend &amp; Duration Terms Revision</option>
                  <option>Prerequisite Coursework / GPA Adjustment</option>
                  <option>Scope Does Not Align with CS Department Tracks</option>
                </select>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                Admin Review Notes (Sent to Partner Liaison / Student)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                placeholder="Enter notes or instructions for the partner organization or student liaison..."
                className="w-full text-xs rounded-lg border border-[#1e334d] bg-[#132033] text-slate-200 p-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1e334d]">
              <button
                type="button"
                className="px-3.5 py-1.5 text-xs rounded-lg bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                onClick={() => setSelectedReviewItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingDecision}
                onClick={handleDecisionSubmit}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-[#2c6fdb] text-white hover:bg-blue-600 transition shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
              >
                {isSubmittingDecision ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>Recording Decision...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm Decision</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AD01AdminDashboard;