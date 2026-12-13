'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

// Reusable header for inner pages: breadcrumb, icon, title, subtitle and an
// optional meta pill (e.g. "Last updated …").
//
// Pass backgroundImage (a path under /public, e.g. "/images/about-hero.jpg") to
// turn the header into a photo hero: the picture sits behind a dark overlay so
// the text stays readable. Pages that don't pass it look exactly as before.
export default function PageHero({ eyebrow, title, subtitle, icon, breadcrumb = [], meta, backgroundImage, backgroundPosition = 'center', children }) {
  const ref = useRef(null);
  const bgRef = useRef(null);
  const hasPhoto = !!backgroundImage;

  useGSAP(() => {
    gsap.fromTo(
      ref.current.querySelectorAll('.hero-item'),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out', delay: 0.1 }
    );

    // The photo settles in with a slow zoom-out (skipped for reduced motion).
    if (bgRef.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(bgRef.current, { scale: 1.12 }, { scale: 1, duration: 2.8, ease: 'power2.out' });
    }
  }, { scope: ref });

  return (
    <section
      ref={ref}
      {...(hasPhoto ? { 'data-theme': 'dark', 'data-photo-hero': '' } : {})} 
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: hasPhoto ? 'clamp(150px, 22vw, 210px) 24px clamp(90px, 12vw, 130px)' : '150px 24px 64px',
        background: 'var(--bg-primary)',
        borderBottom: '1px solid rgba(201,168,76,0.08)',
      }}
    >
      {hasPhoto && (
        <>
          <div ref={bgRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, transformOrigin: 'center', willChange: 'transform' }}>
            <Image
              src={backgroundImage}
              alt=""
              fill
              priority
              sizes="100vw"
              style={{ objectFit: 'cover', objectPosition: backgroundPosition }}
            />
          </div>
          {/* Dark overlay: keeps the white text readable and fades into the page below */}
          <div aria-hidden="true" style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg-primary) 72%, transparent) 0%, color-mix(in srgb, var(--bg-primary) 50%, transparent) 45%, color-mix(in srgb, var(--bg-primary) 92%, transparent) 100%)',
          }} />
        </>
      )}

      <div style={{
        position: 'absolute', top: -180, left: '50%', transform: 'translateX(-50%)',
        width: 900, height: 520, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,168,76,0.09) 0%, transparent 65%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 860, margin: '0 auto', position: 'relative', textAlign: 'center' }}>
        {breadcrumb.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="hero-item"
            style={{
              opacity: 0, display: 'flex', justifyContent: 'center', alignItems: 'center',
              gap: 8, fontSize: 12.5, color: hasPhoto ? '#b4b4cc' : 'var(--text-muted)', marginBottom: 28, flexWrap: 'wrap',
            }}
          >
            {breadcrumb.map((crumb, i) => (
              <span key={crumb.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {crumb.href ? (
                  <Link href={crumb.href} style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>{crumb.label}</Link>
                ) : (
                  <span style={{ color: 'var(--accent-primary)' }}>{crumb.label}</span>
                )}
                {i < breadcrumb.length - 1 && <i className="fas fa-chevron-right" style={{ fontSize: 8 }}></i>}
              </span>
            ))}
          </nav>
        )}

        {icon && (
          <div className="hero-item" style={{
            opacity: 0, width: 64, height: 64, borderRadius: 18, margin: '0 auto 22px',
            background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(201,168,76,0.12)',
          }}>
            <i className={icon} style={{ color: 'var(--accent-primary)', fontSize: 24 }}></i>
          </div>
        )}

        {eyebrow && (
          <div className="hero-item" style={{
            opacity: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.14em',
            textTransform: 'uppercase', color: 'var(--accent-primary)', marginBottom: 14,
          }}>
            {eyebrow}
          </div>
        )}

        <h1 className="hero-item" style={{
          opacity: 0, fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 800,
          letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 18,
          background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-primary) 85%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          filter: hasPhoto ? 'drop-shadow(0 2px 16px rgba(0,0,0,0.55))' : undefined,
        }}>
          {title}
        </h1>

        {subtitle && (
          <p className="hero-item" style={{
            opacity: 0, fontSize: 16.5, color: hasPhoto ? 'var(--text-primary)' : 'var(--text-secondary)', lineHeight: 1.75,
            maxWidth: 640, margin: '0 auto',
            textShadow: hasPhoto ? '0 1px 12px rgba(0,0,0,0.7)' : undefined,
          }}>
            {subtitle}
          </p>
        )}

        {meta && (
          <div className="hero-item" style={{
            opacity: 0, display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 26,
            padding: '7px 16px', borderRadius: 999, fontSize: 12.5, color: 'var(--text-secondary)',
            background: 'var(--fill-1)', border: '1px solid var(--border-strong)',
          }}>
            <i className="far fa-clock" style={{ fontSize: 11, color: 'var(--accent-primary)' }}></i>
            {meta}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}