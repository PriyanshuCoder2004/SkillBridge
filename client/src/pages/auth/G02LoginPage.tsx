import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle, 
  Loader2,
  GraduationCap,
  Building2,
  BookOpen,
  Shield
} from 'lucide-react';

export const G02LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const stateLocation = location.state as any;
  const loggedOutNotice = stateLocation?.loggedOut;
  const registrationSuccess = stateLocation?.registrationSuccess;
  const successMessage = stateLocation?.message;

  const [email, setEmail] = useState(stateLocation?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick preset helper for development and demo testing
  const setPreset = (presetEmail: string, presetPass: string) => {
    setEmail(presetEmail);
    setPassword(presetPass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please provide both institutional email and account password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success && result.user) {
      const from = (location.state as any)?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        const roleMap: Record<string, string> = {
          STUDENT: '/student/dashboard',
          COMPANY: '/company/dashboard',
          ACADEMICIAN: '/academician/dashboard',
          COLLEGE_ADMIN: '/admin/dashboard',
        };
        navigate(roleMap[result.user.role] || '/student/dashboard', { replace: true });
      }
    } else {
      setError(result.error || 'Failed to authenticate. Please verify your credentials.');
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Navigation back to landing page */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#94a3b8] hover:text-[#4fdbc8] transition-colors group px-2.5 py-1.5 rounded-lg hover:bg-white/[0.04]"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-[#4fdbc8]" />
            <span>Back to Home / Landing Page</span>
          </Link>
          <Link
            to="/"
            className="text-[11px] font-mono text-[#64748b] hover:text-[#adc6ff] transition-colors"
          >
            SkillBridge Portal
          </Link>
        </div>

        {loggedOutNotice && (
          <div className="mb-5 p-3.5 rounded-xl bg-teal-950/40 border border-[#4fdbc8]/40 text-xs text-[#4fdbc8] flex items-center justify-between shadow-lg animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#4fdbc8]" />
              <span className="font-medium text-white">Signed out successfully.</span>
            </div>
            <Link to="/" className="text-[#4fdbc8] hover:underline font-semibold text-[11px] flex items-center gap-1">
              Go to Landing Page →
            </Link>
          </div>
        )}

        {registrationSuccess && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-400 flex items-center gap-2.5 shadow-lg animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium text-white leading-relaxed">
              {successMessage || 'Faculty account created and activated successfully! Please enter your password to sign in.'}
            </span>
          </div>
        )}

        {/* Header Above Card */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-slateText mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-cobalt" />
            <span>Single Institutional Gateway</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Account Access Hub
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText">
            Authenticate using your campus profile credentials.
          </p>
        </div>

        {/* Demo Fast-Switch Buttons */}
        <div className="mb-4 bg-brand-surfaceCard border border-brand-border rounded-xl p-2.5">
          <div className="text-[11px] font-semibold text-brand-slateText uppercase tracking-wider mb-2 text-center">
            Seeded Test Accounts (One-Click Autofill)
          </div>
          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => setPreset('shikhaa.nagar@apex.edu', 'Student@2026!')}
              className="text-[10px] font-medium py-1 px-1.5 rounded bg-brand-surface hover:bg-brand-cobalt/20 text-brand-lightText text-center border border-brand-border hover:border-brand-cobalt transition-colors"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setPreset('priyanshu@gmail.com', 'Priyanshu@2004')}
              className="text-[10px] font-medium py-1 px-1.5 rounded bg-brand-surface hover:bg-brand-violet/20 text-brand-lightText text-center border border-brand-border hover:border-brand-violet transition-colors"
            >
              Faculty
            </button>
            <button
              type="button"
              onClick={() => setPreset('priya.nair@innotech.io', 'Recruiter@2026!')}
              className="text-[10px] font-medium py-1 px-1.5 rounded bg-brand-surface hover:bg-brand-teal/20 text-brand-lightText text-center border border-brand-border hover:border-brand-teal transition-colors"
            >
              Company
            </button>
            <button
              type="button"
              onClick={() => setPreset('admin.placement@apex.edu', 'Admin@SkillBridge2026!')}
              className="text-[10px] font-medium py-1 px-1.5 rounded bg-brand-surface hover:bg-amber-500/20 text-brand-lightText text-center border border-brand-border hover:border-amber-500 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        {/* 3D Raised Login Card */}
        <div className="relative group">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-brand-cobalt/20 via-brand-teal/15 to-brand-violet/20 blur-xl opacity-70 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative bg-brand-surfaceElevated border border-brand-border rounded-2xl shadow-card-3d p-6 sm:p-8 subtle-glass">
            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Campus Email */}
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Campus or Corporate Email
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.edu"
                    className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt focus:border-brand-cobalt transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-brand-lightText">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-brand-cobalt hover:text-brand-cobaltHover transition-colors hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="block w-full pl-10 pr-11 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt focus:border-brand-cobalt transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-brand-slateText hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white shadow-md shadow-brand-cobalt/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to SkillBridge</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Footer Route Links */}
            <div className="mt-6 pt-5 border-t border-brand-border flex flex-col gap-2.5 text-center">
              <span className="text-xs text-brand-slateText">
                Don't have an account yet?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-brand-cobalt hover:text-brand-cobaltHover hover:underline"
                >
                  Create one now
                </Link>
              </span>
              <Link
                to="/"
                className="text-xs text-[#8c909f] hover:text-[#4fdbc8] flex items-center justify-center gap-1.5 transition-colors font-medium mt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to SkillBridge Landing Page</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
