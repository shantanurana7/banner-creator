import { useState } from 'react';
import { EcommsBannerModal } from './ecomms-banner';

export default function App() {
  const [showBanner, setShowBanner] = useState(false);

  return (
    <>
      {/* ── Top Navigation ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'linear-gradient(135deg, #00338D 0%, #005EB8 100%)',
        boxShadow: '0 2px 16px rgba(0,51,141,0.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', height: 56,
        fontFamily: 'Inter, system-ui, Arial, sans-serif',
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/assets/KPMG_white_logo.svg"
            alt="KPMG"
            style={{ height: 24, display: 'block' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
          <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 18, fontWeight: 300 }}>|</span>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: 500, letterSpacing: '0.02em' }}>
            Design Tools
          </span>
        </div>

        {/* Nav items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            id="ecomm-banner-btn"
            onClick={() => setShowBanner(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '7px 18px', borderRadius: 8,
              background: 'rgba(255,255,255,0.15)',
              border: '1.5px solid rgba(255,255,255,0.3)',
              color: '#fff', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.15s',
              letterSpacing: '0.01em',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
            }}
          >
            {/* Image icon */}
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            Ecomm Banner
          </button>
        </div>
      </nav>

      {/* ── Page Content ── */}
      <main style={{
        paddingTop: 56, minHeight: '100vh',
        background: 'linear-gradient(180deg, #f0f4f8 0%, #e8eef6 100%)',
        fontFamily: 'Inter, system-ui, Arial, sans-serif',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center', padding: '0 24px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 80, height: 80, borderRadius: 20,
            background: 'linear-gradient(135deg, #00338D, #005EB8)',
            marginBottom: 24, boxShadow: '0 8px 32px rgba(0,51,141,0.2)',
          }}>
            <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#00338D', margin: '0 0 12px', letterSpacing: '-0.02em' }}>
            Ecomm Banner Creator
          </h1>
          <p style={{ fontSize: 15, color: '#64748b', margin: '0 0 32px', maxWidth: 440, lineHeight: 1.6 }}>
            Create professional KPMG ecomms banners with window motif, swoosh effects, and custom text overlays. Export at 600×250px.
          </p>
          <button
            onClick={() => setShowBanner(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 28px', borderRadius: 10,
              background: 'linear-gradient(135deg, #00338D 0%, #005EB8 100%)',
              border: 'none', color: '#fff', fontSize: 15, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,51,141,0.35)',
              fontFamily: 'inherit', letterSpacing: '0.01em',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,51,141,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,51,141,0.35)'; }}
          >
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            Open Banner Creator
          </button>
        </div>
      </main>

      {/* ── Ecomm Banner Modal ── */}
      <EcommsBannerModal isOpen={showBanner} onClose={() => setShowBanner(false)} />
    </>
  );
}