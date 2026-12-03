import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Building2,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  Edit3,
  Save,
  CheckCircle2,
  ExternalLink,
  Award,
  Users,
  Briefcase,
  Layers,
  ChevronRight,
  ShieldCheck,
  Plus,
  X
} from 'lucide-react';
import { useFacultyProfile } from '../../data/facultyProfileData';

export const A02FacultyProfile: React.FC = () => {
  const { profile, updateProfile } = useFacultyProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Form states for editing
  const [bio, setBio] = useState(profile.bio);
  const [officeLocation, setOfficeLocation] = useState(profile.officeLocation);
  const [advisingHours, setAdvisingHours] = useState(profile.advisingHours);
  const [newCluster, setNewCluster] = useState('');
  const [researchClusters, setResearchClusters] = useState<string[]>(profile.researchClusters);
  const [collabPrefs, setCollabPrefs] = useState(profile.collaborationPreferences);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      bio,
      officeLocation,
      advisingHours,
      researchClusters,
      collaborationPreferences: collabPrefs,
    });
    setIsEditing(false);
    triggerToast('Faculty profile and academic expertise updated successfully!');
  };

  const handleAddCluster = () => {
    if (newCluster.trim() && !researchClusters.includes(newCluster.trim())) {
      setResearchClusters([...researchClusters, newCluster.trim()]);
      setNewCluster('');
    }
  };

  const handleRemoveCluster = (cluster: string) => {
    setResearchClusters(researchClusters.filter(c => c !== cluster));
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Top Banner / Sandboxed Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#9b7fed]/20 text-[#cebdff] font-mono text-[10px] font-bold">
              FACULTY PORTAL
            </span>
            <span>Single-College Verification · Sagar Institute Of Science & Technology</span>
          </div>
          <span className="font-mono text-[#4fdbc8] hidden sm:inline">Fall 2026 Academic Term</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/academician/dashboard" className="hover:text-primary transition-colors">
              Faculty Portal
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Faculty Profile &amp; Academic Expertise</span>
            <span className="px-1.5 py-0.5 rounded bg-[#132033] text-[#4fdbc8] font-mono text-[10px] border border-[#1b304c]">
              {profile.employeeCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/academician/students"
              className="px-3.5 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all"
            >
              My Students &amp; Advisees
            </Link>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                isEditing
                  ? 'bg-[#132033] text-white hover:bg-[#1d2a3e] border border-[#1b304c]'
                  : 'bg-primary text-black hover:bg-[#8eb3ff]'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {/* HERO IDENTITY CARD */}
        <div className="bg-[#132033] rounded-2xl p-6 sm:p-8 border border-[#1b304c] shadow-xl relative overflow-hidden flex flex-col lg:flex-row gap-6 items-start justify-between">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-[#4d8eff]/30 to-[#04b4a2]/30 border-2 border-primary/40 flex items-center justify-center font-display text-3xl font-bold text-primary shadow-inner shrink-0">
              AT
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                  {profile.fullName}
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/30 font-mono text-[11px] font-bold">
                  {profile.tenuredStatus}
                </span>
              </div>
              <p className="text-sm font-semibold text-primary">{profile.title}</p>
              <p className="text-xs text-[#c2c6d6]">{profile.department} · {profile.collegeName}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-xs">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-secondary shrink-0" />
                  <span className="text-white font-mono text-[11px] truncate">{profile.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-[#c2c6d6] truncate">{profile.officeLocation}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-tertiary shrink-0" />
                  <span className="text-[#c2c6d6] truncate">{profile.advisingHours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Completeness Gauge */}
          <div className="w-full lg:w-72 bg-[#0e1c2f] rounded-xl p-4 border border-[#1b304c] shrink-0 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Profile Completeness</span>
              <span className="text-lg font-bold font-mono text-secondary">{profile.profileCompleteness}%</span>
            </div>
            <div className="w-full h-2 bg-[#020e21] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" style={{ width: `${profile.profileCompleteness}%` }}></div>
            </div>
            <p className="text-[11px] text-[#8c909f] leading-relaxed">
              Verified faculty standing, course curriculum mappings &amp; active research clusters logged for Fall 2026.
            </p>
          </div>
        </div>

        {/* EDIT FORM (Visible when editing) */}
        {isEditing && (
          <form onSubmit={handleSave} className="bg-[#132033] rounded-2xl p-6 border border-primary/50 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
              <h2 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-primary" />
                Edit Academic Profile &amp; Preferences
              </h2>
              <span className="text-xs text-[#8c909f]">Updates persist to browser &amp; college portal</span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-white font-semibold mb-1">Academic Bio &amp; Research Focus</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-semibold mb-1">Office Location</label>
                  <input
                    type="text"
                    value={officeLocation}
                    onChange={e => setOfficeLocation(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-1">Office Advising Hours</label>
                  <input
                    type="text"
                    value={advisingHours}
                    onChange={e => setAdvisingHours(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                </div>
              </div>

              {/* Research Clusters Editor */}
              <div>
                <label className="block text-white font-semibold mb-1">Research Clusters &amp; Domains</label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newCluster}
                    onChange={e => setNewCluster(e.target.value)}
                    placeholder="e.g. Quantum Computing, Zero-Knowledge Proofs"
                    className="flex-1 h-9 px-3 rounded-lg bg-[#020e21] text-white border border-[#1b304c] focus:outline-none focus:border-primary text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddCluster}
                    className="px-3.5 py-2 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white font-semibold border border-[#1b304c]"
                  >
                    Add Cluster
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {researchClusters.map((c, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded bg-[#020e21] text-primary text-xs border border-primary/30 flex items-center gap-1.5"
                    >
                      {c}
                      <button type="button" onClick={() => handleRemoveCluster(c)} className="hover:text-red-400">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Industry Collaboration Toggles */}
              <div>
                <label className="block text-white font-semibold mb-2">Industry Engagement Preferences</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'facultyDevelopment', label: 'Faculty Development Programs (FDP)' },
                    { key: 'jointResearch', label: 'Sponsored Joint Research' },
                    { key: 'industryConsultancy', label: 'Technical Corporate Consultancy' },
                    { key: 'guestLectures', label: 'Industry Guest Lectures' },
                    { key: 'studentCapstoneCoAdvising', label: 'Student Capstone Co-Advising' },
                  ].map(pref => (
                    <label key={pref.key} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#020e21] border border-[#1b304c] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(collabPrefs as any)[pref.key]}
                        onChange={e =>
                          setCollabPrefs({ ...collabPrefs, [pref.key]: e.target.checked })
                        }
                        className="rounded accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs text-white">{pref.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1b304c]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg bg-[#020e21] hover:bg-[#1d2a3e] text-[#c2c6d6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-black hover:bg-secondary/90 font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile Updates</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 2-COLUMN DETAILS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Academic Portfolio, Research & Courses (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Bio Section */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Academic Background &amp; Research Focus
              </h2>
              <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed">
                {profile.bio}
              </p>

              <div className="pt-3 border-t border-[#1b304c]/60">
                <span className="text-[11px] font-bold text-[#8c909f] uppercase font-mono block mb-2">
                  Active Research Clusters
                </span>
                <div className="flex flex-wrap gap-2">
                  {profile.researchClusters.map((cluster, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded bg-[#020e21] text-primary text-xs font-mono border border-primary/25"
                    >
                      {cluster}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Courses Taught & Curriculum Mapping */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-secondary" />
                  Teaching Portfolio &amp; Syllabus Mappings
                </h2>
                <span className="text-xs text-[#8c909f] font-mono">
                  {profile.coursesTaught.length} Courses Active
                </span>
              </div>

              <div className="space-y-3">
                {profile.coursesTaught.map((course, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-[#020e21] border border-[#1b304c] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
                          {course.code}
                        </span>
                        <h3 className="text-sm font-bold text-white">{course.name}</h3>
                      </div>
                      <p className="text-xs text-[#8c909f] mt-1">
                        {course.term} · {course.credits} Credits · {course.enrolledStudents} Students Enrolled
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary text-[11px] font-mono font-semibold border border-secondary/30 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Syllabus Mapped
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Qualifications, Preferences & External Links (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Industry Collaboration Preferences */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#4fdbc8]" />
                Industry Engagement Preferences
              </h2>

              <div className="space-y-2 text-xs">
                {[
                  { key: 'facultyDevelopment', label: 'Faculty Development Programs (FDP)', active: profile.collaborationPreferences.facultyDevelopment },
                  { key: 'jointResearch', label: 'Sponsored Joint Research', active: profile.collaborationPreferences.jointResearch },
                  { key: 'industryConsultancy', label: 'Corporate Technical Consultancy', active: profile.collaborationPreferences.industryConsultancy },
                  { key: 'guestLectures', label: 'Industry Guest Lectures', active: profile.collaborationPreferences.guestLectures },
                  { key: 'studentCapstoneCoAdvising', label: 'Student Capstone Co-Advising', active: profile.collaborationPreferences.studentCapstoneCoAdvising },
                ].map(pref => (
                  <div
                    key={pref.key}
                    className="p-3 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-between"
                  >
                    <span className="text-[#c2c6d6] font-medium">{pref.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        pref.active
                          ? 'bg-secondary/15 text-secondary border border-secondary/30'
                          : 'bg-[#1d2a3e] text-[#8c909f]'
                      }`}
                    >
                      {pref.active ? 'Available' : 'Paused'}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to="/academician/collaborations"
                className="w-full py-2.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all flex items-center justify-center gap-1.5"
              >
                <span>Browse Corporate Collaboration Board</span>
                <ChevronRight className="w-3.5 h-3.5 text-secondary" />
              </Link>
            </div>

            {/* Academic Qualifications */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Award className="w-4 h-4 text-tertiary" />
                Verified Qualifications &amp; Pedigree
              </h2>

              <div className="space-y-3">
                {profile.qualifications.map((qual, i) => (
                  <div key={i} className="p-3 bg-[#020e21] rounded-lg border border-[#1b304c] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{qual.degree}</span>
                      <span className="text-[10px] text-tertiary font-mono">{qual.year}</span>
                    </div>
                    <p className="text-[11px] text-[#c2c6d6]">{qual.institution}</p>
                    <p className="text-[10px] text-[#8c909f] font-mono">Specialization: {qual.specialization}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* External Research Portals */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-primary" />
                Academic Repositories &amp; Profiles
              </h2>

              <div className="space-y-2 text-xs">
                {profile.externalProfiles.googleScholar && (
                  <a
                    href={`https://${profile.externalProfiles.googleScholar}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between hover:border-primary/50 text-[#c2c6d6] hover:text-white transition-colors"
                  >
                    <span>Google Scholar Citations</span>
                    <ExternalLink className="w-3.5 h-3.5 text-primary" />
                  </a>
                )}
                {profile.externalProfiles.orcid && (
                  <div className="p-2.5 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between text-[#c2c6d6]">
                    <span>ORCID Registry</span>
                    <span className="font-mono text-primary text-[11px]">{profile.externalProfiles.orcid}</span>
                  </div>
                )}
                {profile.externalProfiles.github && (
                  <a
                    href={`https://${profile.externalProfiles.github}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 bg-[#020e21] rounded-lg border border-[#1b304c] flex items-center justify-between hover:border-primary/50 text-[#c2c6d6] hover:text-white transition-colors"
                  >
                    <span>GitHub Research Sandbox</span>
                    <ExternalLink className="w-3.5 h-3.5 text-secondary" />
                  </a>
                )}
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
