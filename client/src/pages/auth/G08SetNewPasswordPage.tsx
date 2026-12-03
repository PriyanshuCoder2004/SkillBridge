import React, { useState } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, KeyRound, Mail } from 'lucide-react';
import { api } from '../../api/client';

export const G08SetNewPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const locState = (location.state as any) || {};

  const tokenParam = searchParams.get('token') || '';
  const emailParam = searchParams.get('email') || locState.email || '';

  const [email, setEmail] = useState(emailParam);
  const [token, setToken] = useState(tokenParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password strength indicators
  const hasMinLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let resolvedToken = token.trim();
    let resolvedEmail = email.trim().toLowerCase();

    if (resolvedToken.includes('://') || resolvedToken.includes('token=')) {
      try {
        const normalized = resolvedToken.includes('://')
          ? resolvedToken
          : `https://placeholder.local/?${resolvedToken.replace(/^\?/, '')}`;
        const url = new URL(normalized);
        const urlToken = url.searchParams.get('token');
        const urlEmail = url.searchParams.get('email');
        if (urlToken) resolvedToken = urlToken.trim();
        if (!resolvedEmail && urlEmail) resolvedEmail = urlEmail.trim().toLowerCase();
      } catch {
        const match = resolvedToken.match(/[?&]?token=([^&\s]+)/i);
        if (match?.[1]) resolvedToken = decodeURIComponent(match[1]).trim();
      }
    }

    if (!resolvedToken) {
      setError('Please enter the 6-digit recovery code sent to your email.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!hasMinLength || !hasUpper || !hasNumber) {
      setError('Password must be at least 8 characters with 1 uppercase letter and 1 number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', {
        token: resolvedToken,
        ...(resolvedEmail ? { email: resolvedEmail } : {}),
        newPassword,
      });

      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.error?.message || 'Password reset failed. The code may be invalid or expired.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error encountered during password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-cobalt mb-3">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Credential Recovery</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Set New Password
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText">
            Enter the 6-digit recovery code from your email and choose a strong new password.
          </p>
        </div>

        <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl shadow-card-3d p-6 sm:p-8 subtle-glass">
          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">Password Successfully Reset</h2>
              <p className="text-xs text-brand-slateText mb-6">
                Your new password has been saved. Existing active sessions across other devices have been terminated for security.
              </p>
              <Link
                to="/login"
                state={{ email: email.trim() }}
                className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl font-semibold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white transition-all shadow-md shadow-brand-cobalt/30"
              >
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {!emailParam && (
                  <div>
                    <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                      Registered Account Email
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
                        className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                      />
                    </div>
                  </div>
                )}

                {!tokenParam && (
                  <div>
                    <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                      6-Digit Reset Code
                    </label>
                    <input
                      type="text"
                      required
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      placeholder="Enter 6-digit code from email (e.g. 482915)"
                      className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm font-mono tracking-wider text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                    New Password
                  </label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="block w-full pl-10 pr-11 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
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

                <div>
                  <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                    />
                  </div>
                </div>

                <div className="p-3 bg-brand-navy rounded-xl border border-brand-border space-y-1.5 text-[11px]">
                  <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-brand-teal' : 'text-brand-slateText'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>At least 8 characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasUpper ? 'text-brand-teal' : 'text-brand-slateText'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Contains at least one uppercase letter</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-brand-teal' : 'text-brand-slateText'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Contains at least one number</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white shadow-md shadow-brand-cobalt/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <span>Update Password & Terminate Old Sessions</span>
                  )}
                </button>
              </form>
            </>
          )}

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-brand-border text-center">
            <Link to="/login" className="text-xs font-semibold text-brand-slateText hover:text-white transition-colors">
              Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
