import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Building2,
  Users,
  Send,
  Award,
  ChevronRight,
  ShieldCheck,
  Plus,
  X,
  Trash2,
  Calendar,
  MapPin
} from 'lucide-react';
import { useCollaborationPrograms, CollaborationProgram } from '../../data/collaborationData';

export const AD07CollaborationProgramManagement: React.FC = () => {
  const { programs, eois, addProgram, deleteProgram, updateProgramStatus, updateEOIStatus } = useCollaborationPrograms();

  const [activeTab, setActiveTab] = useState<'PROGRAMS' | 'EOIS'>('PROGRAMS');
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);

  // Modal State for Onboarding New Collaboration Program
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('DataScale Systems');
  const [newCompanyRef, setNewCompanyRef] = useState('PRT-2026-072');
  const [newType, setNewType] = useState<CollaborationProgram['type']>('FDP');
  const [newDepartment, setNewDepartment] = useState('Computer Science & Engineering');
  const [newDuration, setNewDuration] = useState('4 Weeks · Hybrid');
  const [newHonorarium, setNewHonorarium] = useState('₹50,000 Academic Honorarium');
  const [newSeats, setNewSeats] = useState(4);
  const [newLocation, setNewLocation] = useState('SISTec CS Lab 4B & Virtual');
  const [newOverview, setNewOverview] = useState('');
  const [newDeadline, setNewDeadline] = useState('Dec 31, 2026');

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleApproveProgram = (pId: string) => {
    updateProgramStatus(pId, 'APPROVED');
    triggerToast('Collaboration program approved and published to faculty board!');
  };

  const handleArchiveProgram = (pId: string) => {
    updateProgramStatus(pId, 'ARCHIVED');
    triggerToast('Collaboration program archived.');
  };

  const handleDeleteProgram = (pId: string, title: string) => {
    deleteProgram(pId);
    triggerToast(`Removed initiative "${title}" from collaboration registry.`);
  };

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      triggerToast('Please provide an initiative title.');
      return;
    }

    const typeLabels: Record<CollaborationProgram['type'], string> = {
      FDP: 'Faculty Development Program (FDP)',
      JOINT_RESEARCH: 'Joint Sponsored Research',
      CONSULTANCY: 'Industry Consultancy & Retainer',
      WORKSHOP: 'Curriculum Alignment Workshop',
    };

    addProgram({
      title: newTitle.trim(),
      companyName: newCompany,
      companyRef: newCompanyRef,
      type: newType,
      typeLabel: typeLabels[newType],
      department: newDepartment,
      duration: newDuration,
      stipendOrHonorarium: newHonorarium,
      seatsTotal: Number(newSeats) || 4,
      seatsFilled: 0,
      deadline: newDeadline,
      status: 'APPROVED',
      location: newLocation,
      overview:
        newOverview.trim() ||
        `${newCompany} campus collaboration track providing faculty fellowships, student capstone integration, and modern curriculum mapping.`,
      objectives: [
        'Curriculum co-design with industry mentors',
        'Laboratory module development for undergraduate practicals',
        'Student capstone project mentoring and placement pipeline',
      ],
      prerequisites: [
        'Faculty appointment in Engineering or Computing',
        'Commitment to collaborative research & industry workshops',
      ],
      contactEmail: 'partnerships@skillbridge.edu',
    });

    setIsAddModalOpen(false);
    setNewTitle('');
    setNewOverview('');
    triggerToast(`Created & published "${newTitle.trim()}" successfully!`);
  };

  const handleAcceptEOI = (eoiId: string) => {
    updateEOIStatus(eoiId, 'ACCEPTED', 'Approved by College Administration Placement Cell.');
    triggerToast('Faculty Expression of Interest endorsed and forwarded to company.');
  };

  const filteredPrograms = programs.filter(p => {
    if (searchQuery.trim() === '') return true;
    const q = searchQuery.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.companyName.toLowerCase().includes(q);
  });

  const filteredEOIs = eois.filter(e => {
    if (searchQuery.trim() === '') return true;
    const q = searchQuery.toLowerCase();
    return (
      e.facultyName.toLowerCase().includes(q) ||
      e.programTitle.toLowerCase().includes(q) ||
      e.companyName.toLowerCase().includes(q)
    );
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
            <span>Collaboration &amp; Program Governance · Sagar Institute Of Science & Technology</span>
          </div>
          <span className="font-mono text-[#4fdbc8] text-xs">{programs.length} Programs Registered</span>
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
            <span className="text-white font-medium">Collaboration &amp; Program Governance</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Onboard Initiative</span>
            </button>
            <Link
              to="/admin/partners"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all"
            >
              Industry Partners
            </Link>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Corporate Programs &amp; Faculty EOIs
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Administer Faculty Development Programs (FDPs), industry research sponsorships, and faculty Expressions of Interest (EOIs) submitted to campus partners.
            </p>
          </div>
        </div>

        {/* Tab Switcher & Search */}
        <div className="bg-[#132033] rounded-xl p-4 border border-[#1b304c] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('PROGRAMS')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'PROGRAMS'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              <span>Corporate Programs</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#020e21] text-[10px] font-mono">
                {programs.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('EOIS')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'EOIS'
                  ? 'bg-primary text-black'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              <span>Faculty EOIs</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#020e21] text-[10px] font-mono">
                {eois.length}
              </span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search program, partner, or faculty..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Tab 1: Programs List */}
        {activeTab === 'PROGRAMS' ? (
          <div className="space-y-4">
            {filteredPrograms.map(p => (
              <div
                key={p.id}
                className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg hover:border-primary/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
                      {p.typeLabel}
                    </span>
                    <h3 className="text-base font-bold text-white font-display">{p.title}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                        p.status === 'APPROVED'
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#c2c6d6] leading-relaxed">
                    {p.overview}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-[#8c909f] flex-wrap">
                    <span>Sponsoring Partner: <strong className="text-white">{p.companyName}</strong> ({p.companyRef})</span>
                    <span>•</span>
                    <span>Duration: <strong className="text-white font-mono">{p.duration}</strong></span>
                    <span>•</span>
                    <span>Honorarium: <strong className="text-[#4fdbc8] font-mono">{p.stipendOrHonorarium}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start lg:self-auto shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#1b304c]">
                  {p.status !== 'APPROVED' ? (
                    <button
                      type="button"
                      onClick={() => handleApproveProgram(p.id)}
                      className="px-4 py-2 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve &amp; Publish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleArchiveProgram(p.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#8c909f] hover:text-white text-xs font-semibold border border-[#1b304c] cursor-pointer"
                    >
                      Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteProgram(p.id, p.title)}
                    className="p-2 rounded-lg bg-[#020e21] hover:bg-red-950/30 text-[#8c909f] hover:text-red-400 border border-[#1b304c] hover:border-red-500/40 transition-colors cursor-pointer"
                    title="Remove collaboration track from registry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Tab 2: Faculty EOIs Monitoring */
          <div className="space-y-4">
            {filteredEOIs.map(e => (
              <div
                key={e.id}
                className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b304c]">
                  <div>
                    <h3 className="text-base font-bold text-white font-display">
                      {e.programTitle}
                    </h3>
                    <p className="text-xs text-[#8c909f]">
                      Faculty Applicant: <strong className="text-white">{e.facultyName}</strong> ({e.facultyId}) · {e.department}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold self-start sm:self-auto ${
                      e.status === 'ACCEPTED'
                        ? 'bg-secondary/15 text-secondary border border-secondary/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {e.statusLabel}
                  </span>
                </div>

                <div className="p-3 bg-[#020e21] rounded-xl border border-[#1b304c] text-xs text-[#c2c6d6] italic">
                  “{e.statement}”
                </div>

                <div className="flex items-center justify-between pt-2 text-xs text-[#8c909f]">
                  <span>Sponsoring Company: <strong className="text-white">{e.companyName}</strong> · Submitted: {e.submittedDate}</span>
                  {e.status !== 'ACCEPTED' && (
                    <button
                      type="button"
                      onClick={() => handleAcceptEOI(e.id)}
                      className="px-3 py-1.5 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold text-xs"
                    >
                      Endorse Faculty EOI
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Onboard Collaboration Program Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#132033] border border-[#1b304c] rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]/60">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4fdbc8]"></span>
                <h3 className="text-base font-bold text-white font-display">
                  Onboard Corporate Collaboration Initiative
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#8c909f] hover:text-white p-1 rounded hover:bg-[#1d2a3e] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProgram} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#8c909f] font-mono uppercase mb-1">
                  Program Initiative Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Distributed Cloud & Edge AI Laboratory Co-Op"
                  className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Sponsoring Partner
                  </label>
                  <select
                    value={newCompany}
                    onChange={e => {
                      const val = e.target.value;
                      setNewCompany(val);
                      if (val === 'DataScale Systems') setNewCompanyRef('PRT-2026-072');
                      else if (val === 'Nexus Health AI') setNewCompanyRef('PRT-2026-088');
                      else if (val === 'CloudSphere Technologies') setNewCompanyRef('PRT-2026-044');
                      else if (val === 'RoboTech Automation') setNewCompanyRef('PRT-2026-065');
                      else if (val === 'QuantumLeap Robotics') setNewCompanyRef('PRT-2026-091');
                      else setNewCompanyRef('PRT-2026-077');
                    }}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  >
                    <option value="DataScale Systems">DataScale Systems (PRT-2026-072)</option>
                    <option value="Nexus Health AI">Nexus Health AI (PRT-2026-088)</option>
                    <option value="CloudSphere Technologies">CloudSphere Technologies (PRT-2026-044)</option>
                    <option value="RoboTech Automation">RoboTech Automation (PRT-2026-065)</option>
                    <option value="QuantumLeap Robotics">QuantumLeap Robotics (PRT-2026-091)</option>
                    <option value="FinTech Global Systems">FinTech Global Systems (PRT-2026-077)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Collaboration Category
                  </label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  >
                    <option value="FDP">Faculty Development Program (FDP)</option>
                    <option value="JOINT_RESEARCH">Joint Sponsored Research</option>
                    <option value="CONSULTANCY">Industry Consultancy &amp; Retainer</option>
                    <option value="WORKSHOP">Curriculum Alignment Workshop</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Target Department
                  </label>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={e => setNewDepartment(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Duration &amp; Format
                  </label>
                  <input
                    type="text"
                    value={newDuration}
                    onChange={e => setNewDuration(e.target.value)}
                    placeholder="e.g. 6 Weeks · Hybrid"
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Academic Honorarium / Grant
                  </label>
                  <input
                    type="text"
                    value={newHonorarium}
                    onChange={e => setNewHonorarium(e.target.value)}
                    placeholder="e.g. ₹60,000 Academic Fellowship"
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#8c909f] font-mono uppercase mb-1">
                    Total Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={newSeats}
                    onChange={e => setNewSeats(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#8c909f] font-mono uppercase mb-1">
                  On-Campus Lab / Venue Location
                </label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={e => setNewLocation(e.target.value)}
                  placeholder="e.g. SISTec Innovation Lab &amp; Virtual"
                  className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div>
                <label className="block text-[#8c909f] font-mono uppercase mb-1">
                  Initiative Scope &amp; Overview
                </label>
                <textarea
                  rows={3}
                  value={newOverview}
                  onChange={e => setNewOverview(e.target.value)}
                  placeholder="Describe program goals, syllabus alignment, undergraduate co-op integration, and corporate laboratory support..."
                  className="w-full p-2.5 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1b304c]/60">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] text-[#c2c6d6] hover:bg-[#1d2a3e] font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#4fdbc8] text-[#00285d] hover:bg-[#7cf2e1] font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Publish Initiative to Faculty Portal</span>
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
