'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import toast from 'react-hot-toast';

function FormInput({
  label, name, type = 'text', value, onChange,
  placeholder, error, icon, required, hint,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{
        fontSize: 13,
        fontWeight: 600,
        color: 'var(--text-secondary)',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
      }}>
        {label}
        {required && (
          <span style={{ color: 'var(--accent-primary)', fontSize: 12 }}>*</span>
        )}
      </label>

      <div style={{ position: 'relative' }}>
        {icon && (
          <div style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: error ? '#ef4444' : 'var(--text-muted)',
            fontSize: 13,
            zIndex: 1,
            transition: 'color 0.2s',
          }}>
            <i className={icon}></i>
          </div>
        )}

        <input
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: `13px ${isPassword ? '44px' : '14px'} 13px ${icon ? '40px' : '14px'}`,
            background: 'var(--fill-2)',
            border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'var(--border-strong)'}`,
            borderRadius: 10,
            color: 'var(--text-primary)',
            fontSize: 14,
            outline: 'none',
            transition: 'all 0.2s ease',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = error
              ? 'rgba(239,68,68,0.6)'
              : 'rgba(201,168,76,0.5)';
            e.currentTarget.style.background = 'var(--border-subtle)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error
              ? 'rgba(239,68,68,0.5)'
              : 'var(--border-strong)';
            e.currentTarget.style.background = 'var(--fill-2)';
          }}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: 13,
              padding: 0,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-primary)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <i className={showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'}></i>
          </button>
        )}
      </div>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12,
          color: '#ef4444',
        }}>
          <i className="fas fa-circle-exclamation" style={{ fontSize: 11 }}></i>
          {error}
        </div>
      )}

      {hint && !error && (
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{hint}</div>
      )}
    </div>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const pageRef = useRef(null);
  const cardRef = useRef(null);
  const formRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState({});
  const [step, setStep] = useState(token ? 'form' : 'invalid'); // 'form' | 'invalid' | 'success'
  const hasSubmitted = useRef(false);

  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  });

  useGSAP(() => {
    gsap.fromTo(cardRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
    );
    gsap.fromTo(
      formRef.current?.querySelectorAll('.form-field') || [],
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: 'power2.out', delay: 0.3 }
    );
  }, { scope: pageRef });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.password) e.password = 'New password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password must contain at least one uppercase letter';
    else if (!/[0-9]/.test(form.password)) e.password = 'Password must contain at least one number';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const shakeCard = () => {
    gsap.fromTo(cardRef.current,
      { x: -8 },
      { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (hasSubmitted.current) return;
    hasSubmitted.current = true;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      shakeCard();
      hasSubmitted.current = false;
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, ...form }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          shakeCard();
        } else {
          toast.error(data.error || 'Something went wrong');
          shakeCard();
        }
        hasSubmitted.current = false;
        return;
      }

      setStep('success');
      toast.success(data.message);

    } catch (err) {
      toast.error('Network error. Please try again.');
      hasSubmitted.current = false;
    } finally {
      setLoading(false);
    }
  };

  if (step === 'invalid') {
    return (
      <div
        ref={pageRef}
        style={{
          minHeight: '100vh',
          background: 'var(--bg-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div
            ref={cardRef}
            style={{
              background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 98%, transparent), color-mix(in srgb, var(--bg-surface) 99%, transparent))',
              border: '1px solid rgba(239,68,68,0.15)',
              borderRadius: '4px 24px 24px 24px',
              padding: '40px 36px',
              position: 'relative',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ margin: '0 auto 20px', width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#ef4444' }}>✕</div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>Invalid Reset Link</h1>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>This password reset link is missing or invalid. Please request a new one.</p>
              <Link href="/forgot-password" style={{
                display: 'inline-block', marginTop: 24,
                padding: '15px 32px', borderRadius: 10,
                fontSize: 15, fontWeight: 700,
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#0a0a0f', textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(201,168,76,0.3)',
              }}>
                Request New Link
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div
        ref={pageRef}
        style={{
          minHeight: '100vh',
          background: 'var(--bg-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div
            ref={cardRef}
            style={{
              background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 98%, transparent), color-mix(in srgb, var(--bg-surface) 99%, transparent))',
              border: '1px solid rgba(16,185,129,0.15)',
              borderRadius: '4px 24px 24px 24px',
              padding: '40px 36px',
              position: 'relative',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ margin: '0 auto 20px', width: 56, height: 56, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#10b981' }}>✓</div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>Password Reset!</h1>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>Your password has been updated successfully. You can now log in with your new password.</p>
              <Link href="/login" style={{
                display: 'inline-block',
                padding: '15px 32px', borderRadius: 10,
                fontSize: 15, fontWeight: 700,
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#0a0a0f', textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(201,168,76,0.3)',
              }}>
                Go to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{
        position: 'fixed',
        top: '20%', left: '50%',
        transform: 'translateX(-50%)',
        width: 600, height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(201,168,76,0.3)',
            }}>
              <i className="fas fa-chart-line" style={{ color: '#0a0a0f', fontSize: 14 }}></i>
            </div>
            <span style={{
              fontSize: 20, fontWeight: 900, letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-primary) 60%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              VAULTEX
            </span>
          </Link>
        </div>

        <div
          ref={cardRef}
          style={{
            background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 98%, transparent), color-mix(in srgb, var(--bg-surface) 99%, transparent))',
            border: '1px solid rgba(201,168,76,0.15)',
            borderRadius: '4px 24px 24px 24px',
            padding: '40px 36px',
            position: 'relative',
            opacity: 0,
          }}
        >
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, height: 2,
            borderRadius: '4px 24px 0 0',
            overflow: 'hidden',
            background: 'linear-gradient(90deg, transparent, var(--accent-primary), transparent)',
          }} />

          <div style={{ marginBottom: 32 }}>
            <h1 style={{
              fontSize: 24, fontWeight: 800,
              color: 'var(--text-primary)', marginBottom: 6,
              letterSpacing: '-0.02em',
            }}>
              Set new password
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              Your reset link is valid. Please enter your new password below.
            </p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              <div className="form-field">
                <FormInput
                  label="New Password" name="password" type="password" required
                  value={form.password} onChange={handleChange}
                  placeholder="Enter new password" icon="fas fa-lock"
                  error={errors.password}
                  hint="Min 8 chars, 1 uppercase, 1 number"
                />
              </div>

              <div className="form-field">
                <FormInput
                  label="Confirm Password" name="confirmPassword" type="password" required
                  value={form.confirmPassword} onChange={handleChange}
                  placeholder="Confirm new password" icon="fas fa-lock"
                  error={errors.confirmPassword}
                />
              </div>

              <div className="form-field">
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '15px',
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    background: loading
                      ? 'rgba(201,168,76,0.4)'
                      : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    color: '#0a0a0f',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    transition: 'all 0.25s ease',
                    boxShadow: loading ? 'none' : '0 4px 20px rgba(201,168,76,0.3)',
                    letterSpacing: '0.01em',
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 10px 32px rgba(201,168,76,0.45)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = loading ? 'none' : '0 4px 20px rgba(201,168,76,0.3)';
                  }}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Updating...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <i className="fas fa-key" style={{ fontSize: 13 }}></i>
                    </>
                  )}
                </button>
              </div>

            </div>
          </form>
        </div>

        <p style={{
          textAlign: 'center', fontSize: 12,
          color: 'var(--text-muted)', marginTop: 20,
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 6,
        }}>
          <i className="fas fa-shield-alt" style={{ color: 'var(--accent-primary)' }}></i>
          Your data is encrypted and secure
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}