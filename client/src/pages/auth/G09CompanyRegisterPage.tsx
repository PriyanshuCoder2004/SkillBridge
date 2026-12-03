import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Mail, 
  Lock, 
  User, 
  Globe, 
  MapPin, 
  Briefcase, 
  ArrowRight, 
  AlertCircle, 
  Loader2,
  ShieldCheck 
} from 'lucide-react';
import { api } from '../../api/client';

export const G09CompanyRegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Software & Cloud Computing');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [location, setLocation] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter (A-Z).');
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number (0-9).');
      return;
    }

    // Normalize URL
    let formattedWebsite = websiteUrl.trim();
    if (!formattedWebsite.startsWith('http://') && !formattedWebsite.startsWith('https://')) {
      formattedWebsite = `https://${formattedWebsite}`;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/auth/register/company', {
        companyName: companyName.trim(),
        industrySector: industry.trim(),
        industry: industry.trim(),
        websiteUrl: formattedWebsite,
        headquarters: location.trim(),
        location: location.trim(),
        recruiterName: recruiterName.trim(),
        recruiterEmail: recruiterEmail.trim().toLowerCase(),
        password,
      });

      if (res.success) {
        navigate('/check-email', {
          state: {
            email: recruiterEmail,
            context: 'verification',
            message:
              'Corporate registration submitted! Please verify your corporate email. Following email confirmation, your account will be reviewed by the College Placement Administration.',
          },
        });
      } else {
        if (res.error?.details && Array.isArray(res.error.details) && res.error.details.length > 0) {
          const detailedMsg = res.error.details
            .map((d: any) => `${d.field ? d.field + ': ' : ''}${d.issue}`)
            .join(' | ');
          setError(detailedMsg);
        } else {
          setError(res.error?.message || 'Company registration failed.');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Network error encountered during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-teal mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>Employer Onboarding</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Industry Partner Registration
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText">
            Register your company to post verified opportunities, review assessed candidate dossiers, and hire top campus talent.
          </p>
        </div>

        {/* Card */}
        <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl shadow-card-3d p-6 sm:p-8 subtle-glass">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Company Legal Name */}
            <div>
              <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                Company Legal Name
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                  <Building2 className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. TechCorp Solutions Ltd"
                  className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                />
              </div>
            </div>

            {/* Industry & Website */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Industry Sector
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                >
                  <option value="Software & Cloud Computing">Software & Cloud Computing</option>
                  <option value="Financial Technology">Financial Technology</option>
                  <option value="Semiconductor & Hardware">Semiconductor & Hardware</option>
                  <option value="Healthcare & BioTech">Healthcare & BioTech</option>
                  <option value="Consulting & Analytics">Consulting & Analytics</option>
                  <option value="Automotive & Mobility">Automotive & Mobility</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Official Website URL
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Globe className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    required
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://company.com"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Headquarters / Location */}
            <div>
              <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                Headquarters / Office Location
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bangalore, India"
                  className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                />
              </div>
            </div>

            {/* Recruiter Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Recruiter Full Name
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Corporate Work Email
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={recruiterEmail}
                    onChange={(e) => setRecruiterEmail(e.target.value)}
                    placeholder="recruiter@techcorp.com"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Password & Confirm */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-teal transition-all"
                />
              </div>
            </div>

            {/* Verification Gate Notice */}
            <div className="p-3 bg-brand-navy rounded-xl border border-brand-border flex items-start gap-2.5 text-[11px] text-brand-slateText">
              <ShieldCheck className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
              <span>
                To preserve campus placement integrity, new industry partner accounts require both corporate email confirmation and manual approval by the College Placement Cell.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-brand-teal hover:bg-brand-tealHover text-white shadow-md shadow-brand-teal/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Corporate Profile...</span>
                </>
              ) : (
                <>
                  <span>Complete Corporate Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-brand-border text-center text-xs text-brand-slateText">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-brand-teal hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
