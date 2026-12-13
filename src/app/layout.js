import { Inter } from 'next/font/google';
import './globals.css';
import SmoothScrollProvider from './providers/SmoothScrollProvider';
import ChatWidgets from '../components/layout/ChatWidgets';
import ScrollUI from '../components/layout/ScrollUI';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/lib/themeContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'VAULTEX — Premium Investment Platform',
  description: 'Grow your wealth with professional investment plans. Secure, transparent, and rewarding.',
  keywords: 'investment, crypto, BTC, returns, wealth management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Font Awesome for icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased overflow-x-hidden">
        <ThemeProvider>
          <SmoothScrollProvider>
            {children}
            <ChatWidgets />
            <ScrollUI />
          </SmoothScrollProvider>
        </ThemeProvider>
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-strong)',
              borderRadius: '10px',
              fontSize: '13px',
            },
            success: {
              iconTheme: { primary: '#16c784', secondary: 'var(--bg-primary)' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
            },
          }}
        />
      </body>
    </html>
  );
}