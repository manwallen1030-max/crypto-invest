'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

// Resend Verification Form Component
function ResendVerificationForm({ email }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleResend = async () => {
    if (!email) {
      setError('Email not found in link. Please go back to login and request a new verification.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.errors?.email || data.error || 'Failed to resend');
        return;
      }
      setSent(true);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, marginBottom: 16 }}>
        <p style={{ color: '#10b981', fontSize: 14 }}>Verification email sent! Check your inbox.</p>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', marginBottom: 16 }}>
      <button
        onClick={handleResend}
        disabled={loading}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '12px 24px', borderRadius: 8,
          fontSize: 13, fontWeight: 600,
          background: loading ? 'rgba(201,168,76,0.4)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          color: '#0a0a0f', border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? (
          <>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: 12 }}></i>
            Sending...
          </>
        ) : (
          <>
            <i className="fas fa-paper-plane" style={{ fontSize: 12 }}></i>
            Resend Verification Email
          </>
        )}
      </button>
      {error && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>{error}</p>}
    </div>
  );
}


function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  // 'loading' | 'success' | 'error' | 'expired'
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const [expiredEmail, setExpiredEmail] = useState('');

  // Strict Mode runs effects twice in development, which would otherwise
  // fire this fetch twice — the second call then fails because the token
  // was already marked used by the first. This ref makes sure the actual
  // request only ever goes out once per page load.
  const hasVerified = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('This verification link is missing a token. Please use the exact link from your email.');
      return;
    }

    if (hasVerified.current) return;
    hasVerified.current = true;

    const verify = async () => {
      try {
        const res = await fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`);
        const data = await res.json();

        if (!res.ok) {
          if (data.expired && data.email) {
            setExpiredEmail(data.email);
            setStatus('expired');
          } else {
            setStatus('error');
            setMessage(data.error || 'Something went wrong verifying your email.');
          }
          return;
        }

        setStatus('success');
        setMessage(data.message || 'Email verified successfully! You can now log in.');
      } catch (err) {
        setStatus('error');
        setMessage('Could not reach the server. Please check your connection and try again.');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 px-4">
      <div className="w-full max-w-md bg-navy-700 border border-white/5 rounded-xl overflow-hidden">
        <div className="bg-gradient-to-br from-navy-700 to-navy-800 border-b border-gold/15 px-8 py-8 text-center">
          <div className="text-2xl font-black tracking-tight">
            <span className="text-gold">VAULT</span>
            <span className="text-white">EX</span>
          </div>
          <div className="text-[11px] tracking-widest text-white/40 mt-1.5">
            PREMIUM INVESTMENT PLATFORM
          </div>
        </div>

        <div className="px-8 py-10 text-center">
          {status === 'loading' && (
            <>
              <div className="mx-auto mb-5 h-10 w-10 rounded-full border-2 border-gold/20 border-t-gold animate-spin" />
              <h2 className="text-white text-lg font-bold mb-2">Verifying your email…</h2>
              <p className="text-white/50 text-sm">Hang tight, this only takes a second.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mx-auto mb-5 h-14 w-14 rounded-full bg-success/10 border border-success/30 flex items-center justify-center text-success text-2xl">
                ✓
              </div>
              <h2 className="text-white text-lg font-bold mb-2">You're verified! 🎉</h2>
              <p className="text-white/50 text-sm mb-6">{message}</p>
              <Link
                href="/login"
                className="inline-block px-8 py-3 rounded-[10px] font-bold text-sm text-navy-900 bg-gradient-to-br from-gold to-gold-dark hover:opacity-90 transition-opacity"
              >
                Go to Login
              </Link>
            </>
          )}

               {status === 'error' && (
            <>
              <div className="mx-auto mb-5 h-14 w-14 rounded-full bg-danger/10 border border-danger/30 flex items-center justify-center text-danger text-2xl">
                ✕
              </div>
              <h2 className="text-white text-lg font-bold mb-2">Verification failed</h2>
              <p className="text-white/50 text-sm mb-6">{message}</p>
              <Link
                href="/login"
                className="inline-block px-8 py-3 rounded-[10px] font-bold text-sm text-white/80 border border-white/10 hover:border-white/20 transition-colors"
              >
                Back to Login
              </Link>
            </>
          )}

          {status === 'expired' && (
            <>
              <div className="mx-auto mb-5 h-14 w-14 rounded-full bg-warning/10 border border-warning/30 flex items-center justify-center text-warning text-2xl">
                ⏱
              </div>
              <h2 className="text-white text-lg font-bold mb-2">Link Expired</h2>
              <p className="text-white/50 text-sm mb-6">This verification link has expired (older than 24 hours).</p>

              <ResendVerificationForm email={expiredEmail} />

              <Link
                href="/login"
                className="inline-block px-8 py-3 rounded-[10px] font-bold text-sm text-white/80 border border-white/10 hover:border-white/20 transition-colors"
              >
                Back to Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}