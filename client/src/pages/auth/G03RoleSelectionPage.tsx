import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Building2, 
  BookOpen, 
  ShieldCheck, 
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Lock
} from 'lucide-react';

export const G03RoleSelectionPage: React.FC = () => {
  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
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
            to="/login"
            className="text-xs text-[#94a3b8] hover:text-white transition-colors"
          >
            Already have an account? <span className="text-[#4d8eff] font-semibold underline">Sign In</span>
          </Link>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-slateText mb-3">
            <Sparkles className="w-3.5 h-3.5 text-brand-teal" />
            <span>Campus Onboarding Gateway</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Choose Your Registration Role
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText max-w-md mx-auto">
            Select your campus or industry stakeholder category to begin your dedicated onboarding workflow.
          </p>
        </div>

        {/* 3 Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Student */}
          <Link
            to="/register/student"
            className="group bg-brand-surfaceElevated border border-brand-border hover:border-brand-cobalt/60 rounded-2xl p-6 transition-all duration-300 hover:shadow-card-3d hover:-translate-y-1 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-brand-cobalt/10 border border-brand-cobalt/20 text-brand-cobalt flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-white mb-2">Student</h2>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Take skill assessments, track readiness, access learning paths, and apply to vetted jobs and internships.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs font-semibold text-brand-cobalt">
              <span>Register as Student</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Academician */}
          <Link
            to="/register/academician"
            className="group bg-brand-surfaceElevated border border-brand-border hover:border-brand-violet/60 rounded-2xl p-6 transition-all duration-300 hover:shadow-card-3d hover:-translate-y-1 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-brand-violet/10 border border-brand-violet/20 text-brand-violet flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-white mb-2">Academician</h2>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Guide advisee progress, grade milestone projects, log mentoring sessions, and participate in industry research.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs font-semibold text-brand-violet">
              <span>Register as Faculty</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Company Partner */}
          <Link
            to="/register/company"
            className="group bg-brand-surfaceElevated border border-brand-border hover:border-brand-teal/60 rounded-2xl p-6 transition-all duration-300 hover:shadow-card-3d hover:-translate-y-1 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-white mb-2">Company Partner</h2>
              <p className="text-xs text-brand-slateText leading-relaxed">
                Post job and internship listings, screen candidate skill profiles, and conduct structured campus interviews.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs font-semibold text-brand-teal">
              <span>Register as Recruiter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Institution Provisioning Policy Notice */}
        <div className="bg-brand-surfaceCard border border-brand-border rounded-xl p-4 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <div className="font-semibold text-white mb-1">
              Looking for College Administrator Access?
            </div>
            <p className="text-brand-slateText leading-relaxed">
              Institutional Admin accounts are provisioned exclusively through college IT governance. Public self-registration is disabled. If you have been issued credentials, please use the standard{' '}
              <Link to="/login" className="text-brand-cobalt hover:underline font-semibold">
                Sign In Portal
              </Link>.
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <span className="text-xs text-brand-slateText">
            Already registered?{' '}
            <Link to="/login" className="text-brand-cobalt hover:underline font-semibold">
              Sign In to your account
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};
