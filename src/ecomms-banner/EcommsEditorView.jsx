import { useState, useCallback, useEffect, useMemo } from 'react';
import { ECOMMS_CONFIG, createDefaultTextElements, DEFAULT_EDITOR_STATE } from './constants';
import { drawImageCover, drawWindowMotif, drawSwoosh, drawLogo, drawDraftStamp, drawTextElements } from './canvasHelpers';
import EcommsEditorCanvas from './EcommsEditorCanvas';
import EcommsMotifPanel from './EcommsMotifPanel';
import EcommsTextPanel from './EcommsTextPanel';
import EcommsImageCropModal from './EcommsImageCropModal';

const EcommsEditorView = ({ imageDataUrl, editorState, onEditorStateChange, onBack }) => {
  const [logoImg, setLogoImg] = useState(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  // Always merge with defaults so partial state objects never leave fields undefined.
  // croppedImageUrl defaults to imageDataUrl (the original) until the user crops.
  const state = useMemo(() => ({
    ...DEFAULT_EDITOR_STATE,
    textElements: createDefaultTextElements(),
    croppedImageUrl: imageDataUrl, // default: use original
    ...(editorState || {}),
  }), [editorState, imageDataUrl]);

  // Convenience alias
  const croppedImageUrl = state.croppedImageUrl || imageDataUrl;

  const updateState = useCallback((updates) => {
    onEditorStateChange(prev => ({ ...(prev || state), ...updates }));
  }, [onEditorStateChange, state]);

  useEffect(() => {
    const img = new Image();
    img.src = state.logoColor === 'blue' ? ECOMMS_CONFIG.logo.paths.blue : ECOMMS_CONFIG.logo.paths.white;
    img.onload = () => setLogoImg(img);
  }, [state.logoColor]);

  const handleDownload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = ECOMMS_CONFIG.width;
    canvas.height = ECOMMS_CONFIG.height;
    const ctx = canvas.getContext('2d');
    const mainImg = new Image();
    mainImg.crossOrigin = 'anonymous';
    mainImg.onload = () => {
      drawImageCover(ctx, mainImg, canvas.width, canvas.height, state.cropState, { contrast: state.motifState.contrast, saturation: state.motifState.saturation });
      drawWindowMotif(ctx, canvas.width, canvas.height, state.motifState, true);
      drawSwoosh(ctx, canvas, state.motifState, state.swooshState);
      if (logoImg && !state.onlyImage) drawLogo(ctx, logoImg);
      if (state.draftStamp) drawDraftStamp(ctx, canvas.width);
      if (!state.onlyImage) drawTextElements(ctx, state.textElements);
      const link = document.createElement('a');
      link.download = 'ecomms-banner.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    mainImg.src = croppedImageUrl;
  };

  const navBtn = (label, onClick, primary = false) => (
    <button
      onClick={onClick}
      style={{
        padding: '7px 16px', borderRadius: 7, border: 'none', cursor: 'pointer',
        fontSize: 12, fontWeight: 600,
        background: primary ? '#3b82f6' : '#334155',
        color: '#fff',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#0f172a' }}>

      {/* ── Toolbar ── */}
      <div style={{
        flexShrink: 0, background: '#1e293b', borderBottom: '1px solid #334155',
        padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      }}>
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          ← Back
        </button>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {navBtn('Crop Image', () => setIsCropModalOpen(true))}
          {navBtn('Download PNG', handleDownload, true)}
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Canvas area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 32, display: 'flex', justifyContent: 'center', background: '#090c15' }}>
          <div style={{ width: '100%', maxWidth: 640 }}>
            <EcommsEditorCanvas
              imageDataUrl={croppedImageUrl}
              textElements={state.textElements}
              cropState={state.cropState}
              motifState={state.motifState}
              swooshState={state.swooshState}
              gridVisible={state.gridVisible}
              draftStamp={state.draftStamp}
              logoImg={logoImg}
              onlyImage={state.onlyImage}
              onTextDrag={(id, x, y) => updateState({ textElements: state.textElements.map(el => el.id === id ? { ...el, x, y } : el) })}
              onMotifWindowChange={(w) => updateState({ motifState: { ...state.motifState, window: w } })}
            />
          </div>
        </div>

        {/* Side panel */}
        <div style={{
          width: 340, flexShrink: 0, background: '#1e293b', borderLeft: '1px solid #334155',
          overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 20,
        }}>

          {/* All Elements / Image Only toggle */}
          <div style={{ display: 'flex', background: '#0f172a', borderRadius: 8, padding: 3 }}>
            {['All Elements', 'Image Only'].map((label, i) => (
              <button
                key={label}
                onClick={() => updateState({ onlyImage: i === 1 })}
                style={{
                  flex: 1, padding: '5px 0', fontSize: 11, fontWeight: 600, borderRadius: 6, border: 'none', cursor: 'pointer',
                  background: state.onlyImage === (i === 1) ? (i === 1 ? '#3b82f6' : '#334155') : 'transparent',
                  color: state.onlyImage === (i === 1) ? '#fff' : '#64748b',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Grid toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Grid</span>
            <input type="checkbox" checked={state.gridVisible} onChange={e => updateState({ gridVisible: e.target.checked })} />
          </div>

          {/* Logo colour */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Logo</span>
            <select
              value={state.logoColor}
              onChange={e => updateState({ logoColor: e.target.value })}
              style={{ background: '#334155', color: '#f1f5f9', fontSize: 11, padding: '3px 6px', borderRadius: 6, border: 'none' }}
            >
              <option value="white">White Logo</option>
              <option value="blue">Blue Logo</option>
            </select>
          </div>

          {!state.onlyImage && (
            <>
              <div style={{ borderTop: '1px solid #334155' }} />
              <EcommsMotifPanel
                motifState={state.motifState}
                swooshState={state.swooshState}
                draftStamp={state.draftStamp}
                onMotifChange={m => {
                  if (m.windowRatio !== state.motifState.windowRatio && m.window) {
                    const ratio = m.windowRatio === '7:10' ? 7 / 10 : 10 / 7;
                    m.window = { ...m.window, width: m.window.height * ratio };
                  }
                  updateState({ motifState: m });
                }}
                onSwooshChange={s => updateState({ swooshState: s })}
                onDraftStampToggle={d => updateState({ draftStamp: d })}
              />
              <div style={{ borderTop: '1px solid #334155' }} />
              <EcommsTextPanel
                textElements={state.textElements}
                onUpdateElement={(id, k, v) => updateState({ textElements: state.textElements.map(el => el.id === id ? { ...el, [k]: v } : el) })}
                onAddElement={type => {
                  const base = type === 'title'
                    ? { ...state.textElements.find(t => t.isTitle) }
                    : { ...state.textElements.find(t => !t.isTitle) };
                  updateState({ textElements: [...state.textElements, { ...base, id: `${type[0]}${Date.now()}`, text: `New ${type === 'title' ? 'Title' : 'Subtitle'}` }] });
                }}
                onRemoveElement={id => updateState({ textElements: state.textElements.filter(el => el.id !== id) })}
              />
            </>
          )}
        </div>
      </div>

      <EcommsImageCropModal
        isOpen={isCropModalOpen}
        imageUrl={imageDataUrl}
        onSave={(url) => updateState({ croppedImageUrl: url })}
        onClose={() => setIsCropModalOpen(false)}
      />
    </div>
  );
};

export default EcommsEditorView;
