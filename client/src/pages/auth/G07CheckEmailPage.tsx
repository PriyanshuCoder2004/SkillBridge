import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { MailCheck, ArrowLeft, RefreshCw, AlertCircle, CheckCircle2, KeyRound, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';

function parseVerificationInput(rawInput: string, fallbackEmail?: string): { token: string; email?: string } {
  let token = rawInput.trim();
  let email = fallbackEmail?.trim().toLowerCase() || undefined;

  if (token.includes('://') || token.includes('token=')) {
    try {
      const normalized = token.includes('://')
        ? token
        : `https://placeholder.local/?${token.replace(/^\?/, '')}`;
      const parsedUrl = new URL(normalized);
      const urlToken = parsedUrl.searchParams.get('token');
      const urlEmail = parsedUrl.searchParams.get('email');
      if (urlToken) token = urlToken.trim();
      if (!email && urlEmail) email = urlEmail.trim().toLowerCase();
    } catch {
      const match = token.match(/[?&]?token=([^&\s]+)/i);
      if (match?.[1]) token = decodeURIComponent(match[1]).trim();
    }
  }

  return { token, email };
}

export const G07CheckEmailPage: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = (location.state as any) || {};

  const queryToken = searchParams.get('token') || '';
  const queryEmail = searchParams.get('email') || '';
  const initialEmail = (state.email || queryEmail || '').trim();
  const context = state.context || 'verification';
  const message =
    state.message ||
    (context === 'reset'
      ? 'We sent a 6-digit password reset code and recovery link to your email inbox.'
      : 'We sent a 6-digit verification code and confirmation link to your email inbox.');

  const [emailInput, setEmailInput] = useState(initialEmail);
  const [cooldown, setCooldown] = useState<number>(0);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [isResending, setIsResending] = useState<boolean>(false);

  // 6-digit passcode (or pasted URL/token) verification input
  const [manualToken, setManualToken] = useState(queryToken);
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const autoVerifiedKeyRef = useRef<string | null>(null);

  const verifyToken = useCallback(async (rawToken: string, emailOverride?: string) => {
    const parsed = parseVerificationInput(rawToken, emailOverride || emailInput);
    if (!parsed.token) return;

    setIsVerifying(true);
    setVerifyStatus(null);
    try {
      const res = await api.post('/auth/verify-email', {
        token: parsed.token,
        ...(parsed.email ? { email: parsed.email } : {}),
      });
      if (res.success) {
        setVerifyStatus('success');
      } else {
        setVerifyStatus(res.error?.message || 'Invalid or expired verification code.');
      }
    } catch {
      setVerifyStatus('Network error verifying code.');
    } finally {
      setIsVerifying(false);
    }
  }, [emailInput]);

  // Auto-verify once if ?token=... is present in URL (guarded against React StrictMode double-fire)
  useEffect(() => {
    if (!queryToken) return;
    const key = `${queryEmail}:${queryToken}`;
    if (autoVerifiedKeyRef.current === key) return;
    autoVerifiedKeyRef.current = key;
    verifyToken(queryToken, queryEmail);
  }, [queryToken, queryEmail, verifyToken]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    const targetEmail = emailInput.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setResendStatus('Please enter a valid email address first.');
      return;
    }

    setIsResending(true);
    setResendStatus(null);

    try {
      if (context === 'reset') {
        await api.post('/auth/forgot-password', { email: targetEmail });
      } else {
        await api.post('/auth/resend-verification', { email: targetEmail });
      }
      setResendStatus('A fresh 6-digit code has been dispatched to your email inbox.');
      setCooldown(60);
    } catch {
      setResendStatus('Unable to resend code at this moment. Please try again shortly.');
    } finally {
      setIsResending(false);
    }
  };

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) return;
    await verifyToken(manualToken, emailInput);
  };

  const effectiveEmail = emailInput.trim();

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl shadow-card-3d p-6 sm:p-8 subtle-glass text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center mx-auto mb-6 shadow-glow-teal">
            <MailCheck className="w-8 h-8" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
            Check Your Email
          </h1>

          <p className="text-xs sm:text-sm text-brand-slateText leading-relaxed mb-6">
            {message}
          </p>

          <div className="inline-block px-4 py-2 rounded-xl bg-brand-navy border border-brand-border text-xs font-mono text-brand-lightText mb-6 break-all">
            {effectiveEmail || 'your account email'}
          </div>

          {resendStatus && (
            <div className="mb-5 p-3 rounded-xl bg-brand-surface border border-brand-teal/30 text-brand-teal text-xs flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{resendStatus}</span>
            </div>
          )}

          <div className="mb-6">
            <button
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className="inline-flex items-center gap-2 text-xs font-semibold text-brand-cobalt hover:text-brand-cobaltHover disabled:text-brand-slateText disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
              <span>
                {cooldown > 0
                  ? `Resend available in ${cooldown}s`
                  : 'Didn’t receive the email? Resend 6-digit code'}
              </span>
            </button>
          </div>

          {context === 'reset' ? (
            <div className="mt-4 pt-5 border-t border-brand-border/60">
              <Link
                to={`/reset-password${effectiveEmail ? `?email=${encodeURIComponent(effectiveEmail)}` : ''}`}
                state={{ email: effectiveEmail }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white transition-all shadow-md shadow-brand-cobalt/30"
              >
                <KeyRound className="w-4 h-4" />
                <span>Enter 6-Digit Code & Set New Password</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 pt-5 border-t border-brand-border/60 text-left">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-brand-slateText uppercase tracking-wider flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-brand-teal" />
                  <span>Enter Verification Code</span>
                </span>
                <span className="text-[10px] text-brand-teal font-mono">6-Digit Passcode</span>
              </div>
              <p className="text-[11px] text-brand-slateText mb-3 leading-relaxed">
                Apne email inbox me aaya <strong className="text-white">6-digit verification code</strong> yahan enter karein (ya email me diya link open/paste karein):
              </p>

              <form onSubmit={handleManualVerify} className="space-y-2.5">
                {!initialEmail && (
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full px-3 py-2 text-xs bg-brand-navy border border-brand-border rounded-lg text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-1 focus:ring-brand-teal"
                  />
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Enter 6-digit code (e.g. 482915)"
                    className="flex-grow px-3 py-2 text-xs sm:text-sm bg-brand-navy border border-brand-border rounded-lg text-white font-mono tracking-wider placeholder-brand-slateText/50 focus:outline-none focus:ring-1 focus:ring-brand-teal"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || !manualToken.trim()}
                    className="px-4 py-2 text-xs font-semibold bg-brand-teal hover:bg-brand-tealHover text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isVerifying ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </form>

              {verifyStatus === 'success' && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-300 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Email verified successfully! You may now sign in.</span>
                  </div>
                  <Link
                    to="/login"
                    state={{ email: effectiveEmail }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>Sign In Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
              {verifyStatus && verifyStatus !== 'success' && (
                <div className="mt-2.5 text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{verifyStatus}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-brand-border">
            <Link
              to="/login"
              state={{ email: effectiveEmail }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-slateText hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Proceed to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
