'use client';

import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

const ACTION_COLORS = {
  KYC_APPROVED: '#22c55e', KYC_REJECTED: '#ef4444', KYC_RESUBMIT_REQUESTED: '#f97316',
  USER_UPDATED: '#818cf8',
  PLAN_CREATED: '#22c55e', PLAN_UPDATED: 'var(--accent-primary)', PLAN_ACTIVATED: '#22c55e', PLAN_DEACTIVATED: '#f97316', PLAN_DELETED: '#ef4444',
  TICKET_REPLIED: '#818cf8', TICKET_STATUS_CHANGED: 'var(--accent-primary)',
};

function actionColor(action) {
  return ACTION_COLORS[action] || 'var(--text-muted)';
}

function formatAction(action) {
  return action.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export default function AuditLogsPage() {
  const pageRef = useRef(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [availableActions, setAvailableActions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  useGSAP(() => {
    gsap.fromTo(
      pageRef.current?.querySelectorAll('.log-row') || [],
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.03, ease: 'power2.out' }
    );
  }, { scope: pageRef, dependencies: [logs] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/audit-logs?action=${actionFilter}&page=${page}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setLogs(data.logs);
          setTotalPages(data.totalPages);
          setAvailableActions(data.availableActions);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [actionFilter, page]);

  return (
    <div ref={pageRef}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4, letterSpacing: '-0.02em' }}>
          Audit Logs
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          A complete trail of every admin action taken on the platform.
        </p>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {['ALL', ...availableActions].map((a) => {
          const active = actionFilter === a;
          const color = a === 'ALL' ? 'var(--accent-primary)' : actionColor(a);
          return (
            <button
              key={a}
              onClick={() => { setActionFilter(a); setPage(1); }}
              style={{
                flexShrink: 0, padding: '8px 14px', borderRadius: 100, fontSize: 12, fontWeight: 600,
                background: active ? `color-mix(in srgb, ${color} 9%, transparent)` : 'var(--fill-1)',
                border: `1px solid ${active ? `color-mix(in srgb, ${color} 31%, transparent)` : 'var(--border-strong)'}`,
                color: active ? color : 'var(--text-secondary)', cursor: 'pointer', whiteSpace: 'nowrap',
              }}
            >
              {a === 'ALL' ? 'All Actions' : formatAction(a)}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <i className="fas fa-spinner fa-spin" style={{ color: 'var(--accent-primary)', fontSize: 20 }}></i>
        </div>
      ) : logs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--fill-1)', border: '1px solid var(--border-subtle)', borderRadius: 16 }}>
          <i className="fas fa-scroll" style={{ fontSize: 28, color: 'var(--text-faint)', marginBottom: 12, display: 'block' }}></i>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>No audit log entries yet</div>
        </div>
      ) : (
        <>
          <div style={{
            background: 'linear-gradient(145deg, color-mix(in srgb, var(--bg-card) 85%, transparent), color-mix(in srgb, var(--bg-surface) 90%, transparent))',
            border: '1px solid var(--border-subtle)', borderRadius: 16, overflow: 'hidden',
          }}>
            {logs.map((log, i) => {
              const color = actionColor(log.action);
              const isExpanded = expandedId === log.id;
              return (
                <div key={log.id} className="log-row" style={{ borderBottom: i < logs.length - 1 ? '1px solid var(--fill-2)' : 'none' }}>
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : log.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                      background: `color-mix(in srgb, ${color} 8%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 19%, transparent)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                    }}>
                      {log.admin.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={log.admin.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <i className="fas fa-user-shield" style={{ fontSize: 13, color }}></i>
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, color: 'var(--text-primary)' }}>
                        <strong>{log.admin.firstName} {log.admin.lastName}</strong>
                        <span style={{ color: 'var(--text-secondary)' }}> — </span>
                        <span style={{ color, fontWeight: 600 }}>{formatAction(log.action)}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {log.targetType} · {log.targetId.slice(0, 8)}... · {new Date(log.createdAt).toLocaleString()}
                        {log.ipAddress && ` · ${log.ipAddress}`}
                      </div>
                    </div>

                    <i className={`fas fa-chevron-${isExpanded ? 'up' : 'down'}`} style={{ fontSize: 11, color: 'var(--text-muted)' }}></i>
                  </div>

                  {isExpanded && log.details && (
                    <div style={{
                      padding: '0 20px 16px 68px',
                    }}>
                      <pre style={{
                        margin: 0, padding: '12px 14px', borderRadius: 10,
                        background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-subtle)',
                        fontSize: 11.5, color: 'var(--text-secondary)', overflowX: 'auto', fontFamily: 'monospace',
                      }}>
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: '8px 16px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                  background: 'var(--fill-2)', border: '1px solid var(--border-strong)',
                  color: page === 1 ? 'var(--text-faint)' : 'var(--text-secondary)', cursor: page === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                Previous
              </button>
              <span style={{ padding: '8px 14px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  padding: '8px 16px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                  background: 'var(--fill-2)', border: '1px solid var(--border-strong)',
                  color: page === totalPages ? 'var(--text-faint)' : 'var(--text-secondary)', cursor: page === totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
