import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  UserCheck,
  UserX,
  Plus,
  X,
  Mail,
  Building2,
  GraduationCap,
  ShieldCheck,
  Download,
  Trash2,
  Briefcase,
  RotateCcw
} from 'lucide-react';
import { useManagedUsers, ManagedUser } from '../../data/usersData';

export const AD02StudentUserManagement: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const initialTab: 'ALL' | 'STUDENT' | 'ACADEMICIAN' | 'COMPANY' =
    roleParam === 'STUDENT' || roleParam === 'ACADEMICIAN' || roleParam === 'COMPANY'
      ? roleParam
      : 'ALL';

  const [activeTab, setActiveTab] = useState<'ALL' | 'STUDENT' | 'ACADEMICIAN' | 'COMPANY'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);

  // Live unified managed users store
  const {
    users,
    totalCount,
    studentCount,
    facultyCount,
    companyCount,
    activeCount,
    pendingCount,
    suspendedCount,
    addUser,
    deleteUser,
    toggleStatus,
    resetUsers,
  } = useManagedUsers();

  // Auto-upgrade if browser localStorage still had the old mock users
  useEffect(() => {
    if (totalCount !== 32 && totalCount > 0) {
      resetUsers();
    }
  }, [totalCount]);

  // Keep active tab in sync if search params change
  useEffect(() => {
    const r = searchParams.get('role');
    if (r === 'STUDENT' || r === 'ACADEMICIAN' || r === 'COMPANY') {
      setActiveTab(r);
    } else if (!r) {
      setActiveTab('ALL');
    }
  }, [searchParams]);

  const handleTabSelect = (tab: 'ALL' | 'STUDENT' | 'ACADEMICIAN' | 'COMPANY') => {
    setActiveTab(tab);
    if (tab === 'ALL') {
      searchParams.delete('role');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ role: tab }, { replace: true });
    }
  };

  // Modal for new user manual provisioning
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<ManagedUser['role']>('STUDENT');
  const [newDept, setNewDept] = useState('Computer Science & Engineering');
  const [newCode, setNewCode] = useState('');

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const toggleUserStatus = (userId: string) => {
    const updated = toggleStatus(userId);
    if (updated) {
      const actionMsg =
        updated.status === 'ACTIVE'
          ? `User ${updated.name} has been approved and activated.`
          : `User ${updated.name} has been suspended.`;
      triggerToast(actionMsg);
    }
  };

  const handleDelete = (u: ManagedUser) => {
    if (window.confirm(`Are you sure you want to remove ${u.name} (${u.role}) from the user registry?`)) {
      deleteUser(u.id);
      triggerToast(`User ${u.name} removed from registry.`);
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      triggerToast('Please provide a name and email.');
      return;
    }

    const roleLabel =
      newRole === 'STUDENT'
        ? 'Undergraduate Student'
        : newRole === 'ACADEMICIAN'
        ? 'Faculty Member'
        : newRole === 'COMPANY'
        ? 'Corporate Partner Liaison'
        : 'Institutional Administrator';

    const created = addUser({
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      roleLabel,
      departmentOrCompany: newDept.trim() || (newRole === 'COMPANY' ? 'Corporate Partner' : 'Computer Science & Engineering'),
      codeOrId: newCode.trim() || `${newRole.substring(0, 3)}-${Date.now().toString().slice(-4)}`,
      status: 'ACTIVE',
    });

    setIsModalOpen(false);
    setNewName('');
    setNewEmail('');
    setNewCode('');
    triggerToast(`User account created for ${created.name} (${created.role})!`);
  };

  const filtered = users.filter((u) => {
    if (activeTab !== 'ALL' && u.role !== activeTab) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.departmentOrCompany.toLowerCase().includes(q) ||
        u.codeOrId.toLowerCase().includes(q)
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
            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">
              COLLEGE ADMIN
            </span>
            <span>Student &amp; User Verification Registry · Sagar Institute Of Science & Technology</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[#4fdbc8] text-xs font-semibold">{totalCount} Enrolled Profiles</span>
            {pendingCount > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">
                {pendingCount} Pending Verification
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/admin/dashboard" className="hover:text-primary transition-colors">
              College Admin Console
            </Link>
            <span>›</span>
            <span className="text-white font-medium">User Management &amp; Registry</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                resetUsers();
                triggerToast('User registry resynced to complete 32-user grounded cohort.');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-slate-300 hover:text-white hover:border-slate-400 font-medium text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Resync to full 32-user cohort"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#4fdbc8]" />
              <span>Resync 32 Cohort</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Provision User</span>
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Student &amp; User Provisioning Registry
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Live governance of {totalCount} authenticated accounts across students ({studentCount}), faculty members ({facultyCount}), and corporate partner liaisons ({companyCount}).
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: 'All Users', count: totalCount },
              { key: 'STUDENT', label: 'Students', count: studentCount },
              { key: 'ACADEMICIAN', label: 'Faculty', count: facultyCount },
              { key: 'COMPANY', label: 'Corporate Partners', count: companyCount },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabSelect(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.key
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user name, email, or ID..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-[#132033] rounded-2xl border border-[#1b304c] shadow-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0e1c2f] text-[#8c909f] font-mono uppercase text-[10px] border-b border-[#1b304c]">
              <tr>
                <th className="p-4">User &amp; Contact</th>
                <th className="p-4">Role &amp; Scope</th>
                <th className="p-4">Department / Organization</th>
                <th className="p-4">Enrolment ID</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b304c]/60 text-slate-200">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#16253b] transition-colors">
                  <td className="p-4">
                    <span className="font-bold text-white block text-sm">{u.name}</span>
                    <span className="text-[#8c909f] font-mono text-[11px] flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3 text-secondary" />
                      {u.email}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-[#020e21] text-primary font-mono text-[11px] font-bold border border-primary/25">
                      {u.role}
                    </span>
                    <span className="block text-[11px] text-[#8c909f] mt-0.5">{u.roleLabel}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-white font-medium">{u.departmentOrCompany}</span>
                    <span className="block text-[10px] text-[#8c909f]">Joined {u.joinedDate}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-mono text-secondary font-bold">{u.codeOrId}</span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                        u.status === 'ACTIVE'
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : u.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-red-500/15 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          u.status === 'ACTIVE'
                            ? 'bg-[#020e21] text-red-400 hover:bg-red-950/20 border border-red-500/30'
                            : u.status === 'PENDING_APPROVAL'
                            ? 'bg-emerald-500 text-black hover:bg-emerald-400 font-bold shadow-sm shadow-emerald-500/20'
                            : 'bg-secondary text-black hover:bg-secondary/90 font-bold'
                        }`}
                      >
                        {u.status === 'ACTIVE'
                          ? 'Suspend'
                          : u.status === 'PENDING_APPROVAL'
                          ? 'Approve & Activate'
                          : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-all cursor-pointer"
                        title="Delete User Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No users found matching current filter or search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PROVISION USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <h3 className="text-base font-bold text-white font-display">
                Provision New User Account
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#8c909f] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-white font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Rahul Mehta"
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Institutional Email *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. rahul.mehta@apex.edu"
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">Role *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="ACADEMICIAN">Academician (Faculty)</option>
                    <option value="COMPANY">Company Recruiter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Enrolment Code / ID</label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="e.g. 2022CS145"
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">Department / Organization</label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="e.g. Computer Science & Engineering"
                  className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold transition-all shadow-md cursor-pointer"
                >
                  Create &amp; Provision User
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
