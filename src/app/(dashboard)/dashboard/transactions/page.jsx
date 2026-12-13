'use client';


import FaIcon from '@/components/ui/FaIcon';
import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import toast from 'react-hot-toast';
import { formatCurrency } from '@/lib/currency';

const TYPE_META = {
  DEPOSIT:              { label: 'Deposit',      icon: 'fas fa-arrow-down',       color: '#16c784' },
  WITHDRAWAL:           { label: 'Withdrawal',    icon: 'fas fa-arrow-up',          color: '#ea3943' },
  INVESTMENT:           { label: 'Investment',      icon: 'fas fa-seedling',           color: '#34b8a6' },
  PROFIT:               { label: 'Profit',            icon: 'fas fa-chart-line',           color: 'var(--accent-primary)' },
  REFERRAL_COMMISSION:  { label: 'Referral Bonus',      icon: 'fas fa-user-plus',              color: '#f97316' },
  REFUND:               { label: 'Refund',                icon: 'fas fa-rotate-left',              color: '#eab308' },
  ADJUSTMENT:            { label: 'Adjustment',              icon: 'fas fa-sliders',                    color: 'var(--text-muted)' },
};

const FILTERS = ['ALL', 'DEPOSIT', 'WITHDRAWAL', 'INVESTMENT', 'PROFIT', 'REFERRAL_COMMISSION', 'REFUND', 'ADJUSTMENT'];

export default function TransactionsPage() {
  const pageRef = useRef(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useGSAP(() => {
    gsap.fromTo(
      pageRef.current?.querySelectorAll('.tx-section') || [],
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' }
    );
  }, { scope: pageRef, dependencies: [loading] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/user/transactions?type=${filter}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) setTransactions(data.transactions);
        else toast.error(data.error || 'Could not load transactions');
      } catch {
        if (!cancelled) toast.error('Network error loading transactions');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [filter]);

  return (
    <div ref={pageRef} style={{ maxWidth: 760 }}>

      <div className="tx-section" style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4, letterSpacing: '-0.02em' }}>
          Transaction History
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          A complete record of everything that&apos;s happened on your account.
        </p>
      </div>

      {/* Filters */}
      <div className="tx-section" style={{
        display: 'flex', gap: 8, marginBottom: 18, overflowX: 'auto', paddingBottom: 4,
      }}>
        {FILTERS.map((f) => {
          const meta = f === 'ALL' ? { label: 'All', color: 'var(--accent-primary)' } : TYPE_META[f];
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                flexShrink: 0, padding: '8px 14px', borderRadius: 100, fontSize: 12.5, fontWeight: 600,
                background: active ? `color-mix(in srgb, ${meta.color} 9%, transparent)` : 'var(--fill-1)',
                border: `1px solid ${active ? `color-mix(in srgb, ${meta.color} 31%, transparent)` : 'var(--border-strong)'}`,
                color: active ? meta.color : 'var(--text-secondary)',
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s ease',
              }}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* List */}
      <div className="tx-section">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <FaIcon className="fas fa-spinner fa-spin" style={{ color: 'var(--accent-primary)', fontSize: 18 }} />
          </div>
        ) : transactions.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '48px 20px',
            background: 'var(--fill-1)', border: '1px solid var(--border-subtle)', borderRadius: 16,
          }}>
            <FaIcon className="fas fa-receipt" style={{ fontSize: 26, color: 'var(--text-faint)', marginBottom: 12, display: 'block' }} />
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>No transactions to show</div>
          </div>
        ) : (
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)', borderRadius: 16, overflow: 'hidden',
          }}>
            {transactions.map((tx, i) => {
              const meta = TYPE_META[tx.type] || TYPE_META.ADJUSTMENT;
              const isPositive = tx.amount >= 0;
              return (
                <div key={tx.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px',
                  borderBottom: i < transactions.length - 1 ? '1px solid var(--fill-2)' : 'none',
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                    background: `color-mix(in srgb, ${meta.color} 8%, transparent)`, border: `1px solid color-mix(in srgb, ${meta.color} 19%, transparent)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <FaIcon className={meta.icon} style={{ fontSize: 14, color: meta.color }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {tx.description || meta.label}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {new Date(tx.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: isPositive ? '#16c784' : '#ea3943' }}>
                      {isPositive ? '+' : ''}{formatCurrency(tx.amount)}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      Bal: {formatCurrency(tx.balanceAfter)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
