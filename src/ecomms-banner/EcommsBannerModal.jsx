import { useState } from 'react';
import EcommsUploadStep from './EcommsUploadStep';
import EcommsEditorView from './EcommsEditorView';
import { createDefaultTextElements } from './constants';

/**
 * EcommsBannerModal
 * ─────────────────
 * Drop-in integration point. Renders a full-screen modal with the
 * Ecomms Banner Creator workflow (upload → editor → download).
 *
 * Props:
 *   isOpen  {boolean}  — controls visibility
 *   onClose {function} — called when the user dismisses the modal
 *
 * Usage in any project:
 *   import { EcommsBannerModal } from './ecomms-banner';
 *   <EcommsBannerModal isOpen={showBanner} onClose={() => setShowBanner(false)} />
 */
const EcommsBannerModal = ({ isOpen, onClose }) => {
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [editorState, setEditorState] = useState(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setImageDataUrl(null);
    setEditorState(null);
    onClose();
  };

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
        padding: '12px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Image icon */}
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', letterSpacing: '-0.01em' }}>
            Ecomm Banner Creator
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700, color: '#60a5fa',
            background: 'rgba(59,130,246,0.15)', borderRadius: 20,
            padding: '2px 8px', letterSpacing: '0.05em',
          }}>
            600 × 250
          </span>
        </div>

        <button
          onClick={handleClose}
          title="Close"
          style={{
            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
            color: '#94a3b8', cursor: 'pointer', borderRadius: 7,
            width: 30, height: 30, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          ×
        </button>
      </div>

      {/* ── Content ── */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {!imageDataUrl ? (
          // Upload step — centered on dark bg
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
          // Editor
          <div style={{ height: '100%' }}>
            <EcommsEditorView
              imageDataUrl={imageDataUrl}
              editorState={editorState}
              onEditorStateChange={setEditorState}
              onBack={() => setImageDataUrl(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EcommsBannerModal;
