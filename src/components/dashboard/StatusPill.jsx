'use client';

// Coloured status label. `meta` is one of the maps in src/lib/statusMeta.js.
export default function StatusPill({ status, meta }) {
  const m = meta[status] || { label: status, color: 'var(--text-muted)' };
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, color: m.color,
      background: `color-mix(in srgb, ${m.color} 9%, transparent)`, border: `1px solid color-mix(in srgb, ${m.color} 21%, transparent)`,
      padding: '3px 10px', borderRadius: 100, whiteSpace: 'nowrap',
    }}>
      {m.label}
    </span>
  );
}
