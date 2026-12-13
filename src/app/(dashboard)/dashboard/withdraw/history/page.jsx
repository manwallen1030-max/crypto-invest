'use client';


import FaIcon from '@/components/ui/FaIcon';
import HistoryShell from '@/components/dashboard/HistoryShell';
import StatusPill from '@/components/dashboard/StatusPill';
import { WITHDRAWAL_STATUS } from '@/lib/statusMeta';
import { PAYMENT_METHODS } from '@/lib/paymentMethods';
import { formatCurrency } from '@/lib/currency';

function shorten(value) {
  if (!value || value.length <= 22) return value;
  return `${value.slice(0, 10)}…${value.slice(-8)}`;
}

function WithdrawalRow({ w }) {
  const method = PAYMENT_METHODS[w.method];
  const color = method?.color || 'var(--text-secondary)';
  return (
    <>
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: `color-mix(in srgb, ${color} 8%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 19%, transparent)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <FaIcon className={method?.icon || 'fas fa-coins'} style={{ fontSize: 14, color }} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
          {formatCurrency(w.amount)}
          <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--text-muted)', marginLeft: 8 }}>
            you receive {formatCurrency(w.netAmount)} after {formatCurrency(w.networkFee)} fee
          </span>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
          {method?.label || w.method} · {new Date(w.createdAt).toLocaleString()}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'monospace' }}>
          To: {shorten(w.walletAddress)}
        </div>
        {w.status === 'APPROVED' && w.txHash && (
          <div style={{ fontSize: 11, color: '#16c784', marginTop: 4, fontFamily: 'monospace' }}>
            <FaIcon className="fas fa-circle-check" style={{ marginRight: 6 }} />TX: {shorten(w.txHash)}
          </div>
        )}
        {w.status === 'REJECTED' && (
          <div style={{ fontSize: 11.5, color: '#ea3943', marginTop: 4 }}>
            <FaIcon className="fas fa-circle-xmark" style={{ marginRight: 6 }} />
            {w.adminNote ? `${w.adminNote} · ` : ''}Refunded to your balance
          </div>
        )}
      </div>

      <StatusPill status={w.status} meta={WITHDRAWAL_STATUS} />
    </>
  );
}

export default function WithdrawalHistoryPage() {
  return (
    <HistoryShell
      title="Withdrawal History"
      subtitle="Every withdrawal you've requested and where it stands."
      badgeType="WITHDRAWAL"
      endpoint="/api/user/withdrawals"
      dataKey="withdrawals"
      statusMeta={WITHDRAWAL_STATUS}
      noun="withdrawals"
      icon="fas fa-circle-arrow-up"
      actionHref="/dashboard/withdraw/new"
      actionLabel="Withdraw Now"
      renderItem={(w) => <WithdrawalRow w={w} />}
    />
  );
}
