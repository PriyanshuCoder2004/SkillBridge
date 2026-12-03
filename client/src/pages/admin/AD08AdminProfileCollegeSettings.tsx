import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Server,
  Database,
  Mail,
  Key,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Save,
  Check,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminProfile } from '../../data/adminProfileData';
import { useManagedUsers } from '../../data/usersData';

export const AD08AdminProfileCollegeSettings: React.FC = () => {
  const { user } = useAuth();
  const { profile: adminProfile, updateProfile: updateAdminProfile } = useAdminProfile();
  const { users, studentCount: totalStudents, facultyCount: totalFaculty } = useManagedUsers();

  const [collegeName, setCollegeName] = useState(adminProfile.collegeName || 'Sagar Institute Of Science & Technology');
  const [collegeCode, setCollegeCode] = useState(adminProfile.collegeCode || 'AIT-UP-2026');
  const [adminName, setAdminName] = useState(adminProfile.fullName || user?.collegeAdminProfile?.fullName || 'Dean Dr. M. Roy');
  const [adminEmail, setAdminEmail] = useState(adminProfile.email || user?.email || 'admin.placement@apex.edu');
  const [academicTerm, setAcademicTerm] = useState(adminProfile.academicTerm || 'Fall 2026');
  const [showToast, setShowToast] = useState<string | null>(null);

  useEffect(() => {
    if (adminProfile) {
      setCollegeName(adminProfile.collegeName);
      setCollegeCode(adminProfile.collegeCode);
      setAdminName(adminProfile.fullName);
      setAdminEmail(adminProfile.email);
      setAcademicTerm(adminProfile.academicTerm);
    }
  }, [adminProfile]);

  const departmentConfigs = [
    {
      code: 'CSE',
      name: 'Computer Science & Engineering',
      head: 'Dr. Aris Thorne',
      headRole: 'Advisee Chair & Associate Professor',
      matchDepts: ['computer science', 'cse'],
    },
    {
      code: 'IT',
      name: 'Information Technology',
      head: 'Dr. Emily Watson',
      headRole: 'Systems Lead & Assistant Professor',
      matchDepts: ['information technology', 'it', 'data systems'],
    },
    {
      code: 'AI-DS',
      name: 'Artificial Intelligence & Data Science',
      head: 'Dr. Shikha',
      headRole: 'AI Lead & Assistant Professor',
      matchDepts: ['artificial intelligence', 'ai & ds', 'ai-ds', 'ai & concurrency'],
    },
    {
      code: 'ECE',
      name: 'Electronics & Communication',
      head: 'Prof. Rajesh Nambiar',
      headRole: 'Associate Professor & Robotics Lead',
      matchDepts: ['electronics & communication', 'ece', 'electronics & robotics'],
    },
    {
      code: 'ME',
      name: 'Mechanical & Mechatronics',
      head: 'Dr. S. K. Raman',
      headRole: 'Senior Department Advisor',
      matchDepts: ['mechanical', 'mechatronics', 'me'],
    },
  ];

  const departments = departmentConfigs.map((config) => {
    const deptStudents = users.filter(
      (u) =>
        u.role === 'STUDENT' &&
        config.matchDepts.some((d) => u.departmentOrCompany?.toLowerCase().includes(d))
    );

    const deptFaculty = users.filter(
      (u) =>
        u.role === 'ACADEMICIAN' &&
        config.matchDepts.some((d) => u.departmentOrCompany?.toLowerCase().includes(d))
    );

    return {
      code: config.code,
      name: config.name,
      head: config.head,
      headRole: config.headRole,
      studentCount: deptStudents.length,
      facultyCount: deptFaculty.length,
    };
  });

  const auditLogs = [
    { id: 'aud-01', action: 'INDUSTRY_PARTNER_APPROVED', actor: adminName, target: 'CloudSphere Technologies (PRT-2026-044)', time: 'Today, 17:10' },
    { id: 'aud-02', action: 'OPPORTUNITY_PUBLISHED', actor: adminName, target: 'Junior Full-Stack Software Engineer (opp-ds-01)', time: 'Today, 16:30' },
    { id: 'aud-03', action: 'FACULTY_EOI_FORWARDED', actor: adminName, target: 'Dr. Aris Thorne -> DataScale Systems Co-Op', time: 'Yesterday, 14:15' },
    { id: 'aud-04', action: 'CATALOGUE_SKILL_VERIFIED', actor: 'Placement Committee', target: 'PostgreSQL & SQL Schema Modeling (70% Benchmark)', time: 'Oct 22, 2026' },
  ];

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile({
      collegeName,
      collegeCode,
      fullName: adminName,
      email: adminEmail,
      academicTerm,
    });
    triggerToast('Institutional parameters and college settings saved successfully!');
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">
              COLLEGE ADMIN
            </span>
            <span>Institutional Governance &amp; College Configuration (AD08)</span>
          </div>
          <span className="font-mono text-[#4fdbc8] text-xs">Node Monolith Online</span>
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
            <span className="text-white font-medium">College Settings &amp; Governance (AD08)</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/dashboard"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c]"
            >
              Console Dashboard
            </Link>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Institutional Settings &amp; Platform Governance
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Configure collegiate institutional metadata, academic term parameters, departmental structures, system health telemetry, and tamper-evident audit logs.
            </p>
          </div>
        </div>

        {/* 2-COLUMN MAIN SETTINGS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: College Metadata & Departments (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* College Metadata Form */}
            <form onSubmit={handleSaveSettings} className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  College Institutional Identity
                </h2>
                <span className="text-xs text-secondary font-mono">Single-College Node</span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-white font-semibold mb-1">Institution Name</label>
                    <input
                      type="text"
                      value={collegeName}
                      onChange={e => setCollegeName(e.target.value)}
                      className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-semibold mb-1">Institutional Code</label>
                    <input
                      type="text"
                      value={collegeCode}
                      onChange={e => setCollegeCode(e.target.value)}
                      className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-white font-semibold mb-1">Placement Cell Dean / Head</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={e => setAdminName(e.target.value)}
                      className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-semibold mb-1">Official Placement Email</label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)}
                      className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-1">Current Academic Term</label>
                  <input
                    type="text"
                    value={academicTerm}
                    onChange={e => setAcademicTerm(e.target.value)}
                    className="w-full h-9 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Institutional Settings</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Department Structure (Live Grounded Enrolments) */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#1b304c] gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Layers className="w-4 h-4 text-secondary" />
                    Academic Departments &amp; Live Enrolments
                  </h2>
                  <p className="text-xs text-[#8c909f] mt-0.5">
                    Real-time academic governance synchronized with registered student &amp; faculty profiles.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#4fdbc8] px-2.5 py-1 rounded bg-[#020e21] border border-[#1b304c] self-start sm:self-center font-bold">
                  {departments.length} Departments · {totalStudents} Students · {totalFaculty} Faculty
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {departments.map((dept, i) => (
                  <div
                    key={i}
                    className="p-3.5 bg-[#020e21] rounded-xl border border-[#1b304c] hover:border-slate-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[11px] font-bold">
                          {dept.code}
                        </span>
                        <span className="font-bold text-white">{dept.name}</span>
                      </div>
                      <span className="text-[#8c909f] text-[11px] mt-0.5 block">
                        Head: <strong className="text-slate-200">{dept.head}</strong> ({dept.headRole})
                      </span>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end justify-between text-xs shrink-0 gap-1">
                      <Link
                        to="/admin/users?role=STUDENT"
                        className="font-mono text-white font-bold hover:text-primary transition-colors flex items-center gap-1"
                        title="View students in directory"
                      >
                        <span>{dept.studentCount} Enrolled Students</span>
                        <span className="text-slate-500 text-[10px]">→</span>
                      </Link>
                      <Link
                        to="/admin/users?role=ACADEMICIAN"
                        className="text-[11px] text-[#4fdbc8] font-medium hover:underline"
                        title="View faculty in directory"
                      >
                        {dept.facultyCount} Faculty Member{dept.facultyCount === 1 ? '' : 's'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Service Health & Audit Logs (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* External Service Health Probes */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary" />
                  Service Health Probes
                </h2>
                <span className="text-[10px] text-secondary font-mono">Status 200 OK</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-secondary" />
                    <span className="text-white">PostgreSQL Monolith Database</span>
                  </div>
                  <span className="text-secondary font-mono text-[11px]">Healthy · 2ms</span>
                </div>

                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    <span className="text-white">Node.js Express Process</span>
                  </div>
                  <span className="text-primary font-mono text-[11px]">PM2 Cluster 0</span>
                </div>

                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-tertiary" />
                    <span className="text-white">Stateless JWT Auth Engine</span>
                  </div>
                  <span className="text-tertiary font-mono text-[11px]">24h / 7d Rotational</span>
                </div>

                <div className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-amber-400" />
                    <span className="text-white">Transactional Email Delivery</span>
                  </div>
                  <span className="text-amber-300 font-mono text-[10px]">Dev Console Fallback</span>
                </div>
              </div>
            </div>

            {/* Tamper-Evident Administrative Audit Log */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-secondary" />
                  Administrative Audit Stream
                </h2>
                <span className="text-[10px] text-[#8c909f] font-mono">Immutable Log</span>
              </div>

              <div className="space-y-2.5 text-xs">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-primary font-bold">{log.action}</span>
                      <span className="text-[10px] text-[#8c909f] font-mono">{log.time}</span>
                    </div>
                    <span className="text-white block font-medium">{log.target}</span>
                    <span className="text-[10px] text-[#8c909f]">Actor: {log.actor}</span>
                  </div>
                ))}
              </div>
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
