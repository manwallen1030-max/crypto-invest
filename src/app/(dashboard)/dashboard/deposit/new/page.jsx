'use client';


import FaIcon from '@/components/ui/FaIcon';
import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import toast from 'react-hot-toast';
import { PAYMENT_METHODS } from '@/lib/paymentMethods';
import { announceBadgeChange } from '@/lib/notificationBadges';

export default function DepositNowPage() {
  const pageRef = useRef(null);
  const fileRef = useRef(null);

  const [method, setMethod] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proof, setProof] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [paystackLoading, setPaystackLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useGSAP(() => {
    gsap.fromTo(
      pageRef.current?.querySelectorAll('.deposit-section') || [],
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power2.out' }
    );
  }, { scope: pageRef });

  // Load wallet addresses whenever the chosen method changes.
  useEffect(() => {
    if (!method || method === 'PAYSTACK') return; // Paystack uses gateway, not wallet addresses
    let cancelled = false;
    (async () => {
      setLoadingAddresses(true);
      try {
        const res = await fetch(`/api/wallet-addresses?method=${method}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setAddresses(data.addresses);
          setSelectedAddress(data.addresses[0] || null);
        }
      } finally {
        if (!cancelled) setLoadingAddresses(false);
      }
    })();
    return () => { cancelled = true; };
  }, [method]);

  const copyAddress = () => {
    if (!selectedAddress) return;
    navigator.clipboard.writeText(selectedAddress.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handlePaystackDeposit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt < 1) return setErrors({ amount: 'Minimum deposit is $1.00' });

    setPaystackLoading(true);
    try {
      const res = await fetch('/api/user/deposits/initialize-paystack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize payment');

      window.location.href = data.authorizationUrl;
    } catch (err) {
      toast.error(err.message);
      setPaystackLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    if (method === 'PAYSTACK') {
      return handlePaystackDeposit(e);
    }

    e.preventDefault();
    const newErrors = {};
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt < 1) newErrors.amount = 'Minimum deposit is $1.00';
    if (!method) newErrors.method = 'Please select a payment method';
    if (!proof) newErrors.proof = 'Proof of payment is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('amount', amount);
      formData.append('method', method);
      if (selectedAddress) formData.append('walletAddressId', selectedAddress.id);
      if (txHash) formData.append('txHash', txHash);
      formData.append('proof', proof);

      const res = await fetch('/api/user/deposits', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        else toast.error(data.error || 'Submission failed');
        return;
      }

      toast.success('Deposit submitted for review');
      setAmount(''); setTxHash(''); setProof(null); setMethod('');
      setAddresses([]); setSelectedAddress(null);
      if (fileRef.current) fileRef.current.value = '';
      // The new deposit now shows in Deposit History; refresh the sidebar badge.
      announceBadgeChange();
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} style={{ maxWidth: 640 }}>

      <div className="deposit-section" style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4, letterSpacing: '-0.02em' }}>
          Deposit Funds
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          Send funds to the address below, then submit proof for review.
        </p>
      </div>

      <div className="deposit-section" style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16, padding: '26px', marginBottom: 20,
      }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {/* Method selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Payment Method</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
                {Object.entries(PAYMENT_METHODS).map(([key, m]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => { setMethod(key); setErrors((p) => ({ ...p, method: '' })); }}
                    style={{
                      padding: '12px 10px', borderRadius: 10, cursor: 'pointer',
                      background: method === key ? `color-mix(in srgb, ${m.color} 9%, transparent)` : 'var(--fill-1)',
                      border: `1px solid ${method === key ? `color-mix(in srgb, ${m.color} 38%, transparent)` : 'var(--border-strong)'}`,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <FaIcon className={m.icon} style={{ fontSize: 16, color: method === key ? m.color : 'var(--text-secondary)' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: method === key ? m.color : 'var(--text-secondary)' }}>
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
              {errors.method && <span style={{ fontSize: 12, color: '#ea3943' }}>{errors.method}</span>}
            </div>

            {/* Wallet address to send to */}
            {method && method !== 'PAYSTACK' && (
              loadingAddresses ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
                  <FaIcon className="fas fa-spinner fa-spin" style={{ color: 'var(--accent-primary)' }} />
                </div>
              ) : selectedAddress ? (
                <div style={{
                  padding: '14px 16px', borderRadius: 12,
                  background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.2)',
                }}>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Send to this {PAYMENT_METHODS[method].label} address
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <code style={{
                      flex: 1, fontSize: 12.5, color: 'var(--text-primary)', wordBreak: 'break-all',
                      fontFamily: 'monospace',
                    }}>
                      {selectedAddress.address}
                    </code>
                    <button
                      type="button"
                      onClick={copyAddress}
                      style={{
                        flexShrink: 0, padding: '7px 12px', borderRadius: 8, fontSize: 11.5, fontWeight: 700,
                        background: copied ? 'rgba(22,199,132,0.15)' : 'rgba(201,168,76,0.15)',
                        color: copied ? '#16c784' : 'var(--accent-primary)',
                        border: `1px solid ${copied ? 'rgba(22,199,132,0.3)' : 'rgba(201,168,76,0.3)'}`,
                        cursor: 'pointer', whiteSpace: 'nowrap',
                      }}
                    >
                      {copied ? <><FaIcon className="fas fa-check" /> Copied</> : <><FaIcon className="fas fa-copy" /> Copy</>}
                    </button>
                  </div>
                  {selectedAddress.network && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Network: {selectedAddress.network}</div>
                  )}
                  {selectedAddress.instructions && (
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>{selectedAddress.instructions}</div>
                  )}
                </div>
              ) : (
                <div style={{
                  padding: '14px 16px', borderRadius: 12, fontSize: 12.5, color: 'var(--text-secondary)',
                  background: 'var(--fill-1)', border: '1px solid var(--border-subtle)',
                }}>
                  No deposit address is configured for {PAYMENT_METHODS[method].label} yet. Please contact support.
                </div>
              )
            )}

            {/* Amount */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Amount (USD)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>$</span>
                <input
                  type="number" min="1" step="0.01"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setErrors((p) => ({ ...p, amount: '' })); }}
                  placeholder="0.00"
                  style={{
                    width: '100%', padding: '12px 14px 12px 28px', borderRadius: 10,
                    background: 'var(--fill-2)',
                    border: `1px solid ${errors.amount ? 'rgba(234,57,67,0.5)' : 'var(--border-strong)'}`,
                    color: 'var(--text-primary)', fontSize: 14, outline: 'none',
                  }}
                />
              </div>
              {errors.amount && <span style={{ fontSize: 12, color: '#ea3943' }}>{errors.amount}</span>}
            </div>

            {/* Tx hash (optional) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Transaction Hash <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder="0x..."
                style={{
                  padding: '12px 14px', borderRadius: 10,
                  background: 'var(--fill-2)', border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)', fontSize: 13.5, outline: 'none', fontFamily: 'monospace',
                }}
              />
            </div>

            {/* Proof upload */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Proof of Payment</label>
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  border: `1.5px dashed ${errors.proof ? 'rgba(234,57,67,0.5)' : proof ? 'rgba(201,168,76,0.4)' : 'var(--border-strong)'}`,
                  borderRadius: 12, padding: proof ? 12 : '24px 16px', textAlign: 'center', cursor: 'pointer',
                  background: proof ? 'rgba(201,168,76,0.04)' : 'var(--fill-1)',
                }}
              >
                {proof ? (
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <FaIcon className="fas fa-file-check" style={{ color: 'var(--accent-primary)', marginRight: 8 }} />
                    {proof.name}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400, marginTop: 4 }}>Tap to change</div>
                  </div>
                ) : (
                  <>
                    <FaIcon className="fas fa-cloud-arrow-up" style={{ fontSize: 20, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }} />
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Screenshot or receipt of your transaction</div>
                  </>
                )}
                <input
                  ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => { setProof(e.target.files?.[0] || null); setErrors((p) => ({ ...p, proof: '' })); }}
                  style={{ display: 'none' }}
                />
              </div>
              {errors.proof && <span style={{ fontSize: 12, color: '#ea3943' }}>{errors.proof}</span>}
            </div>

            <button
              type="submit"
              disabled={submitting || paystackLoading}
              style={{
                padding: '13px', borderRadius: 10, fontSize: 14, fontWeight: 700,
                background: (submitting || paystackLoading) ? 'rgba(201,168,76,0.4)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#0a0a0f', border: 'none', cursor: (submitting || paystackLoading) ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {paystackLoading
                ? <><FaIcon className="fas fa-spinner fa-spin" /> Redirecting to Paystack...</>
                : submitting
                ? <><FaIcon className="fas fa-spinner fa-spin" /> Submitting...</>
                : <><FaIcon className="fas fa-paper-plane" /> Submit Deposit</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
