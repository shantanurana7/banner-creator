import { useRef, useCallback, useState } from 'react';
import { Cropper } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import { ECOMMS_CONFIG } from './constants';

const EcommsImageCropModal = ({ isOpen, imageUrl, onSave, onClose }) => {
  const cropperRef = useRef(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const aspectRatio = ECOMMS_CONFIG.width / ECOMMS_CONFIG.height;

  const handleApply = useCallback(() => {
    const cropper = cropperRef.current;
    if (!cropper) return;
    const canvas = cropper.getCanvas({ width: ECOMMS_CONFIG.width, height: ECOMMS_CONFIG.height });
    if (canvas) onSave(canvas.toDataURL('image/png'));
    onClose();
  }, [onSave, onClose]);

  if (!isOpen) return null;

  const btnBase = {
    padding: '6px 16px', borderRadius: 8, fontSize: 12,
    fontWeight: 600, cursor: 'pointer', border: 'none',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', flexDirection: 'column' }}>
      {/* Backdrop */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.9)' }} />

      {/* Top bar */}
      <div style={{
        position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '10px 24px',
        background: 'rgba(30,41,59,0.95)', borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}>
        <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#fff' }}>
          Edit Image — Ecomms ({ECOMMS_CONFIG.width}×{ECOMMS_CONFIG.height})
        </h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{ ...btnBase, background: '#334155', color: '#cbd5e1' }}>Cancel</button>
          <button onClick={handleApply} style={{ ...btnBase, background: '#3b82f6', color: '#fff' }}>Apply</button>
        </div>
      </div>

      {/* Cropper */}
      <div style={{ position: 'relative', flex: 1, zIndex: 10, overflow: 'hidden', background: '#0d1117' }}>
        <Cropper
          ref={cropperRef}
          src={imageUrl}
          stencilProps={{ aspectRatio }}
          style={{ height: '100%' }}
        />
      </div>

      {/* Bottom bar */}
      <div style={{
        position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 24, padding: '10px 24px',
        background: 'rgba(30,41,59,0.95)', borderTop: '1px solid rgba(255,255,255,0.1)',
      }}>
        {[
          { label: 'Zoom Out', action: () => cropperRef.current?.zoomImage(0.9) },
          { label: 'Zoom In',  action: () => cropperRef.current?.zoomImage(1.1) },
        ].map(({ label, action }) => (
          <button key={label} onClick={action} style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: 13 }}>
            {label}
          </button>
        ))}
        <div style={{ width: 1, height: 24, background: '#334155' }} />
        <button onClick={() => cropperRef.current?.rotateImage(90)} style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: 12 }}>Rotate 90°</button>
        <button
          onClick={() => { cropperRef.current?.flipImage(true, false); setFlipH(!flipH); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: flipH ? '#60a5fa' : '#cbd5e1' }}
        >Flip H</button>
        <button
          onClick={() => { cropperRef.current?.flipImage(false, true); setFlipV(!flipV); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: flipV ? '#60a5fa' : '#cbd5e1' }}
        >Flip V</button>
      </div>
    </div>
  );
};

export default EcommsImageCropModal;
