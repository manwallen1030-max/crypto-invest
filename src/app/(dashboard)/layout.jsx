'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import DashboardNavbar from '@/components/dashboard/DashboardNavbar';
import DashboardFooter from '@/components/dashboard/DashboardFooter';
import BottomNav from '@/components/dashboard/BottomNav';
import MarketTicker from '@/components/market/MarketTicker';
import AuthSession from '@/components/shared/AuthSession';
import { NotificationBadgesProvider } from '@/lib/notificationBadges';
import { MarketProvider } from '@/lib/market';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    const stored = localStorage.getItem('vaultex_user');
    const token = localStorage.getItem('vaultex_token');
    if (!stored || !token) {
      router.replace('/login');
      return;
    }
    setUser(JSON.parse(stored));
    setLoading(false);
  }, [router]);

  useEffect(() => {
    // The Settings page and refreshUser() update localStorage directly and then
    // dispatch this event so the navbar, drawer wallet and balance chip — which
    // hold their own copy of `user` here — update without a reload.
    const onUserUpdated = () => {
      const stored = localStorage.getItem('vaultex_user');
      if (stored) setUser(JSON.parse(stored));
    };
    window.addEventListener('vaultex:user-updated', onUserUpdated);
    return () => window.removeEventListener('vaultex:user-updated', onUserUpdated);
  }, []);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16,
      }}>
         <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16,
    }}>
      <Logo size={64} />
      <div className="dash-spin" style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(201,168,76,0.25)', borderTopColor: 'var(--accent-primary)' }} />
    </div>
        <div className="dash-spin" style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(201,168,76,0.25)', borderTopColor: 'var(--accent-primary)' }} />
      </div>
    );
  }

  return (
    <NotificationBadgesProvider>
      <MarketProvider>
        <div className="dash-root">
          <DashboardSidebar user={user} isOpen={sidebarOpen} onClose={closeSidebar} />

          <div className="dash-shell">
            <DashboardNavbar user={user} onMenuClick={() => setSidebarOpen(true)} />
            <MarketTicker />
            <main className="dash-main">{children}</main>
            <AuthSession />
            <DashboardFooter />
          </div>

          <BottomNav />
        </div>
      </MarketProvider>
    </NotificationBadgesProvider>
  );
}
