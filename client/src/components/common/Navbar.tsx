import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, LogOut, User as UserIcon, Menu, X, ChevronRight } from 'lucide-react';
import { useStudentProfile } from '../../data/studentProfileData';
import { useCompanyProfile } from '../../data/companyProfileData';
import { useFacultyProfile } from '../../data/facultyProfileData';
import { useAdminProfile } from '../../data/adminProfileData';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { profile: studentProfile } = useStudentProfile();
  const { profile: companyProfile, getInitials: getCompanyInitials } = useCompanyProfile();
  const { profile: facultyProfile } = useFacultyProfile();
  const { profile: adminProfile } = useAdminProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { state: { loggedOut: true } });
  };

  const isRouteActive = (path: string) => {
    if (
      path === '/student/dashboard' || 
      path === '/company/dashboard' || 
      path === '/academician/dashboard' || 
      path === '/admin/dashboard'
    ) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const publicNavItems = [
    { id: 'assess', label: 'Assess', path: '/?section=assess#lifecycle' },
    { id: 'analyze', label: 'Analyze', path: '/?section=analyze#lifecycle' },
    { id: 'learn', label: 'Learn', path: '/?section=learn#lifecycle' },
    { id: 'match', label: 'Match', path: '/?section=match#lifecycle' },
  ];

  const activePublicSection = (() => {
    if (location.pathname !== '/') return '';
    const params = new URLSearchParams(location.search);
    const sec = params.get('section');
    if (sec) return sec;
    if (location.hash) return location.hash.replace('#', '');
    return '';
  })();

  const handlePublicNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    navigate(`/?section=${sectionId}#lifecycle`);
    requestAnimationFrame(() => {
      const el = document.getElementById('lifecycle');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const studentNavItems = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Assessments', path: '/student/assessments' },
    { label: 'Jobs & Drives', path: '/student/opportunities' },
    { label: 'Applications', path: '/student/applications' },
    { label: 'Roadmap', path: '/student/roadmap' },
    { label: 'AI Assistant', path: '/student/career-assistant' },
    { label: 'Profile', path: '/student/profile' },
  ];

  const companyNavItems = [
    { label: 'Dashboard', path: '/company/dashboard' },
    { label: 'Postings', path: '/company/opportunities' },
    { label: 'Applicants', path: '/company/applicants' },
    { label: 'Pipeline', path: '/company/pipeline' },
    { label: 'Company Profile', path: '/company/profile' },
  ];

  const academicianNavItems = [
    { label: 'Dashboard', path: '/academician/dashboard' },
    { label: 'Advisees', path: '/academician/students' },
    { label: 'Milestones', path: '/academician/milestones' },
    { label: 'Collaborations', path: '/academician/collaborations' },
    { label: 'Mentorship', path: '/academician/mentorship' },
    { label: 'Faculty Profile', path: '/academician/profile' },
  ];

  const adminNavItems = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Users', path: '/admin/users' },
    { label: 'Partners', path: '/admin/partners' },
    { label: 'Opportunities', path: '/admin/opportunities' },
    { label: 'Programs', path: '/admin/collaborations' },
    { label: 'Analytics', path: '/admin/analytics' },
    { label: 'Settings', path: '/admin/settings' },
  ];

  const activeStudentDisplayName =
    user?.role === 'STUDENT'
      ? user.studentProfile?.fullName ||
        user.fullName ||
        (studentProfile.userId === user.id ? studentProfile.fullName : '') ||
        'Student'
      : studentProfile.fullName || 'Student';

  const studentInitials = activeStudentDisplayName
    ? activeStudentDisplayName
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'ST';

  const facultyInitials = facultyProfile.fullName
    ? facultyProfile.fullName
        .replace(/^Dr\.\s*/i, '')
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'AT';

  return (
    <header className="w-full border-b border-[#1b304c] bg-[#020813]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* 1. Left Brand Identity */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#2dd4bf] flex items-center justify-center p-0.5 shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#38bdf8]" />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base tracking-tight text-white leading-tight">
                SkillBridge
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#132033] text-[9px] font-mono font-semibold text-[#4fdbc8] border border-[#1b304c]">
                Sagar Institute Of Science & Technology
              </span>
            </div>
            <span className="text-[9px] tracking-wider uppercase font-semibold text-[#8c909f] font-mono leading-none mt-0.5">
              Academia-Industry Convergence
            </span>
          </div>
        </Link>

        {/* 2. Center Primary Navigation (Single Uniform Horizontal Row) */}
        <nav className="hidden md:flex items-center gap-1.5 shrink-0">
          {isAuthenticated && user?.role === 'STUDENT' ? (
            studentNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`h-8 px-3 rounded-lg text-xs whitespace-nowrap flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] border border-[#4fdbc8]/35 font-semibold shadow-[0_0_12px_rgba(79,219,200,0.15)]'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'COMPANY' ? (
            companyNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`h-8 px-3 rounded-lg text-xs whitespace-nowrap flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] border border-[#4fdbc8]/35 font-semibold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'ACADEMICIAN' ? (
            academicianNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`h-8 px-3 rounded-lg text-xs whitespace-nowrap flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] border border-[#4fdbc8]/35 font-semibold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'COLLEGE_ADMIN' ? (
            adminNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`h-8 px-3 rounded-lg text-xs whitespace-nowrap flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] border border-[#4fdbc8]/35 font-semibold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#94a3b8]">
              {publicNavItems.map((item) => {
                const isActive = activePublicSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePublicNavClick(item.id)}
                    className={`h-8 px-3 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#2563eb]/20 text-[#4fdbc8] border border-[#4fdbc8]/35 font-semibold shadow-[0_0_12px_rgba(79,219,200,0.15)]'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        {/* 3. Right Actions (Profile Pill & Sign Out - No Redundant Dashboard Button) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {/* User Identity Pill linking to profile */}
              <Link
                to={
                  user.role === 'STUDENT'
                    ? '/student/profile'
                    : user.role === 'COMPANY'
                    ? '/company/profile'
                    : user.role === 'ACADEMICIAN'
                    ? '/academician/profile'
                    : user.role === 'COLLEGE_ADMIN'
                    ? '/admin/settings'
                    : '/login'
                }
                className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0e1c2f] hover:bg-[#14253d] border border-[#1b304c] hover:border-[#4d8eff]/40 transition-all group"
                title={
                  user.role === 'STUDENT'
                    ? 'View Student Profile'
                    : user.role === 'COMPANY'
                    ? 'View Company Profile'
                    : user.role === 'ACADEMICIAN'
                    ? 'View Faculty Profile'
                    : 'College Administration & Settings'
                }
              >
                <div className="w-7 h-7 rounded-md bg-[#132033] border border-[#4d8eff]/30 text-[#4d8eff] flex items-center justify-center text-xs font-bold font-display group-hover:border-[#4d8eff] group-hover:text-white transition-colors">
                  {user.role === 'STUDENT'
                    ? studentInitials
                    : user.role === 'COMPANY'
                    ? getCompanyInitials()
                    : user.role === 'ACADEMICIAN'
                    ? facultyInitials
                    : 'AD'}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-white leading-tight truncate max-w-[140px]">
                    {user.role === 'STUDENT'
                      ? activeStudentDisplayName
                      : user.role === 'COMPANY'
                      ? (companyProfile.companyName || user.companyProfile?.companyName || 'DataScale Systems')
                      : user.role === 'ACADEMICIAN'
                      ? (facultyProfile.fullName || user.academicianProfile?.fullName || 'Dr. Aris Thorne')
                      : (adminProfile.fullName || user.collegeAdminProfile?.fullName || 'Dean Dr. M. Roy')}
                  </span>
                  <span className="text-[10px] font-mono text-[#4fdbc8] font-semibold leading-tight">
                    {user.role === 'COMPANY'
                      ? (companyProfile.recruiterName || 'Company')
                      : user.role === 'ACADEMICIAN'
                      ? 'Faculty Advisor'
                      : user.role === 'COLLEGE_ADMIN'
                      ? 'College Admin'
                      : user.role}
                  </span>
                </div>
              </Link>

              {/* Sign Out Button */}
              <button
                onClick={handleLogout}
                className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium text-red-400 hover:text-white hover:bg-red-500/20 border border-red-500/30 transition-all cursor-pointer"
                title="Sign out of current campus session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>

              {/* Mobile Menu Hamburger Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden h-8 w-8 flex items-center justify-center rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-[#94a3b8] hover:text-white transition-colors"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0e1c2f] hover:bg-[#14253d] border border-[#1b304c] px-3 py-1.5 rounded-lg transition-colors shadow-sm h-8"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#4d8eff]" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2c6fdb] hover:bg-[#4d8eff] text-white shadow-md shadow-blue-500/25 transition-all h-8"
              >
                <span>Register</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden h-8 w-8 flex items-center justify-center rounded-lg bg-[#0e1c2f] border border-[#1b304c] text-[#94a3b8] hover:text-white transition-colors"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4. Mobile Navigation Dropdown Menu (Guarantees responsive access on smaller viewports) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1b304c] bg-[#051329] px-4 py-3 space-y-1 animate-in fade-in duration-150">
          {isAuthenticated && user?.role === 'STUDENT' ? (
            studentNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] font-semibold border border-[#4fdbc8]/30'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#64748b]" />
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'COMPANY' ? (
            companyNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] font-semibold border border-[#4fdbc8]/30'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#64748b]" />
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'ACADEMICIAN' ? (
            academicianNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] font-semibold border border-[#4fdbc8]/30'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#64748b]" />
                </Link>
              );
            })
          ) : isAuthenticated && user?.role === 'COLLEGE_ADMIN' ? (
            adminNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] font-semibold border border-[#4fdbc8]/30'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#64748b]" />
                </Link>
              );
            })
          ) : (
            publicNavItems.map((item) => {
              const active = activePublicSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePublicNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-[#2563eb]/20 text-[#4fdbc8] font-semibold border border-[#4fdbc8]/30'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#64748b]" />
                </button>
              );
            })
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
