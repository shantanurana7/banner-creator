import { useState, useCallback } from 'react';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EcommsUploadStep = ({ onImageUpload, uploadedImageUrl }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');

  const processFile = useCallback((file) => {
    setError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => onImageUpload(e.target.result);
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 32 }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600, color: '#1e293b', margin: '0 0 8px' }}>
          Upload Your Ecomms Image
        </h2>
        <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>
          Supported formats: JPG, PNG, WebP
        </p>
      </div>

      {!uploadedImageUrl ? (
        <label
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', width: '100%', height: 288,
            borderRadius: 16, border: `2px dashed ${isDragOver ? '#3b82f6' : '#cbd5e1'}`,
            background: isDragOver ? '#eff6ff' : '#f8fafc',
            cursor: 'pointer', transition: 'all 0.2s',
            transform: isDragOver ? 'scale(1.01)' : 'scale(1)',
          }}
          onDrop={(e) => { e.preventDefault(); setIsDragOver(false); processFile(e.dataTransfer.files[0]); }}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
        >
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => processFile(e.target.files[0])} style={{ display: 'none' }} />
          <div style={{ fontSize: 40, marginBottom: 12 }}>🖼️</div>
          <p style={{ color: '#475569', fontWeight: 500, margin: 0 }}>
            {isDragOver ? 'Drop image here' : 'Drag & drop image here'}
          </p>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>or click to browse</p>
        </label>
      ) : (
        <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
          <img src={uploadedImageUrl} alt="Preview" style={{ width: '100%', maxHeight: 400, objectFit: 'contain', display: 'block' }} />
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}
          >
            <button
              onClick={() => onImageUpload(null)}
              style={{
                padding: '8px 18px', background: '#dc2626', color: '#fff',
                border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Remove Image
            </button>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          marginTop: 16, padding: '10px 14px', background: '#fee2e2',
          border: '1px solid #fca5a5', borderRadius: 8, color: '#b91c1c',
          fontSize: 13, textAlign: 'center',
        }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default EcommsUploadStep;
