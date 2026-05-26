import { useState, useEffect } from 'react';
import EcommsUploadStep from './EcommsUploadStep';
import EcommsEditorView from './EcommsEditorView';
import { createDefaultTextElements } from './constants';

const STORAGE_KEY = 'ecomms_banner_work';

const saveWork = (imageDataUrl, editorState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ imageDataUrl, editorState }));
  } catch (e) {
    console.warn('Could not save work to localStorage:', e);
  }
};

const loadWork = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
};

const clearWork = () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
};

/**
 * EcommsBannerModal
 * ─────────────────
 * Drop-in integration point. Renders a full-screen modal with the
 * Ecomms Banner Creator workflow (upload → editor → download).
 *
 * Work is auto-saved to localStorage. Closing and reopening restores
 * the previous session. "Start New" clears saved work.
 *
 * Props:
 *   isOpen  {boolean}  — controls visibility
 *   onClose {function} — called when the user dismisses the modal
 *
 * Usage:
 *   import { EcommsBannerModal } from './ecomms-banner';
 *   <EcommsBannerModal isOpen={showBanner} onClose={() => setShowBanner(false)} />
 */
const EcommsBannerModal = ({ isOpen, onClose }) => {
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [editorState, setEditorState] = useState(null);

  // Restore from localStorage on mount (once)
  useEffect(() => {
    const saved = loadWork();
    if (saved?.imageDataUrl) {
      setImageDataUrl(saved.imageDataUrl);
      setEditorState(saved.editorState || null);
    }
  }, []);

  // Auto-save whenever image or editor state changes
  useEffect(() => {
    if (imageDataUrl) {
      saveWork(imageDataUrl, editorState);
    }
  }, [imageDataUrl, editorState]);

  // Close without clearing — work persists for next open
  const handleClose = () => onClose();

  // Start fresh — clear storage + reset state
  const handleStartNew = () => {
    clearWork();
    setImageDataUrl(null);
    setEditorState(null);
  };

  if (!isOpen) return null;

  const iconBtn = (onClick, title, children, accent = false) => (
    <button
      onClick={onClick}
      title={title}
      style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: '5px 12px', borderRadius: 7, cursor: 'pointer',
        fontSize: 12, fontWeight: 600,
        background: accent ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.07)',
        border: `1px solid ${accent ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.12)'}`,
        color: accent ? '#f87171' : '#94a3b8',
      }}
    >
      {children}
    </button>
  );

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', flexDirection: 'column',
        background: '#0f172a',
        fontFamily: 'Inter, system-ui, Arial, sans-serif',
      }}
    >
      {/* ── Modal Header ── */}
      <div style={{
        flexShrink: 0, background: '#1e293b',
        borderBottom: '1px solid #334155',
        padding: '10px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Left: Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', letterSpacing: '-0.01em' }}>
            Ecomm Banner Creator
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700, color: '#60a5fa',
            background: 'rgba(59,130,246,0.15)', borderRadius: 20,
            padding: '2px 8px', letterSpacing: '0.05em',
          }}>
            600 × 250
          </span>
          {/* Saved indicator */}
          {imageDataUrl && (
            <span style={{ fontSize: 10, color: '#4ade80', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
              Work saved
            </span>
          )}
        </div>

        {/* Right: Start New + Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {iconBtn(handleStartNew, 'Start from scratch — clears saved work', (
            <>
              {/* Refresh icon */}
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Start New
            </>
          ), true)}

          {iconBtn(handleClose, 'Close (work is saved)', (
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {!imageDataUrl ? (
          <div style={{ height: '100%', overflowY: 'auto', background: '#f8fafc', display: 'flex', alignItems: 'center' }}>
            <EcommsUploadStep
              onImageUpload={(url) => {
                setImageDataUrl(url);
                setEditorState({ textElements: createDefaultTextElements() });
              }}
              uploadedImageUrl={imageDataUrl}
            />
          </div>
        ) : (
          <div style={{ height: '100%' }}>
            <EcommsEditorView
              imageDataUrl={imageDataUrl}
              editorState={editorState}
              onEditorStateChange={setEditorState}
              onBack={() => {
                // Going back to upload — keep image URL in storage but clear from state
                setImageDataUrl(null);
                setEditorState(null);
                clearWork();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EcommsBannerModal;
