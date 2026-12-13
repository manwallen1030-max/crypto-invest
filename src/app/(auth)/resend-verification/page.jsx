'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import toast from 'react-hot-toast';

function FormInput({ label, name, type = 'text', value, onChange, placeholder, error, icon, required }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
        {label}
        {required && <span style={{ color: 'var(--accent-primary)', fontSize: 12 }}>*</span>}
      </label>
      <div style={{ position: 'relative' }}>
        {icon && <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: error ? '#ef4444' : 'var(--text-muted)', fontSize: 13, zIndex: 1 }}><i className={icon}></i></div>}
        <input
          type={inputType} name={name} value={value} onChange={onChange} placeholder={placeholder}
          style={{ width: '100%', padding: `13px ${isPassword ? '44px' : '14px'} 13px ${icon ? '40px' : '14px'}`, background: 'var(--fill-2)', border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'var(--border-strong)'}`, borderRadius: 10, color: 'var(--text-primary)', fontSize: 14, outline: 'none', transition: 'all 0.2s ease' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = error ? 'rgba(239,68,68,0.6)' : 'rgba(201,168,76,0.5)'; e.currentTarget.style.background = 'var(--border-subtle)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'var(--border-strong)'; e.currentTarget.style.background = 'var(--fill-2)'; }}
        />
      </div>
      {error && <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#ef4444' }}><i className="fas fa-circle-exclamation" style={{ fontSize: 11 }}></i>{error}</div>}
    </div>
  );
}

export default function ResendVerificationPage() {
  const pageRef = useRef(null);
  const cardRef = useRef(null);
  const formRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('request');
  const [form, setForm] = useState({ email: '' });

  useGSAP(() => {
    gsap.fromTo(cardRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' });
    gsap.fromTo(formRef.current?.querySelectorAll('.form-field') || [], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: 'power2.out', delay: 0.3 });
  }, { scope: pageRef });

  const handleChange = (e) => { setForm(prev => ({ ...prev, [e.target.name]: e.target.value })); setErrors(prev => ({ ...prev, [e.target.name]: '' })); };
  const validate = () => { const e = {}; if (!form.email.trim()) e.email = 'Email is required'; else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'; return e; };
  const shakeCard = () => gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); shakeCard(); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/resend-verification', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { if (data.errors) { setErrors(data.errors); shakeCard(); } else { toast.error(data.error); shakeCard(); } return; }
      setStep('sent'); toast.success(data.message);
    } catch { toast.error('Network error. Please try again.'); }
    finally { setLoading(false); }
  };

  if (step === 'sent') {
    return (
      <div ref={pageRef} style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div ref={cardRef} style={{ background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 98%, transparent), color-mix(in srgb, var(--bg-surface) 99%, transparent))', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '4px 24px 24px 24px', padding: '40px 36px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ margin: '0 auto 20px', width: 56, height: 56, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#10b981' }}>✓</div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>Check your email</h1>
              <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>If an account exists for <strong style={{color: 'var(--accent-primary)'}}>{form.email}</strong>, we've sent a new verification link (valid 24 hours).</p>
              <Link href="/login" style={{ display: 'inline-block', marginTop: 24, padding: '15px 32px', borderRadius: 10, fontSize: 15, fontWeight: 700, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', color: '#0a0a0f', textDecoration: 'none' }}>Go to Login</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div ref={cardRef} style={{ background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 98%, transparent), color-mix(in srgb, var(--bg-surface) 99%, transparent))', border: '1px solid rgba(201,168,76,0.15)', borderRadius: '4px 24px 24px 24px', padding: '40px 36px' }}>
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Resend verification email</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Enter your email to receive a new verification link.</p>
          </div>
          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-field"><FormInput label="Email Address" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" icon="fas fa-envelope" error={errors.email} /></div>
              <div className="form-field"><button type="submit" disabled={loading} style={{ width: '100%', padding: '15px', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', background: loading ? 'rgba(201,168,76,0.4)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', color: '#0a0a0f', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>{loading ? <> <i className="fas fa-spinner fa-spin"></i> Sending... </> : <> Send Verification Email <i className="fas fa-paper-plane" style={{ fontSize: 13 }}></i> </>}</button></div>
            </div>
          </form>
          <div style={{ textAlign: 'center', marginTop: 24 }}><Link href="/login" style={{ fontSize: 13, color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>← Back to Login</Link></div>
        </div>
      </div>
    </div>
  );
}