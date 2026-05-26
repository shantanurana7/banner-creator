import { ECOMMS_CONFIG, MOTIF_GRADIENTS } from './constants';

const EcommsMotifPanel = ({ motifState, swooshState, draftStamp, onMotifChange, onSwooshChange, onDraftStampToggle }) => {
  const sectionStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    color: '#94a3b8', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
  };
  const sliderLabelStyle = {
    display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginBottom: 4,
  };
  const dividerStyle = { borderTop: '1px solid #334155', margin: '4px 0' };
  const ratioBtn = (r) => ({
    padding: '3px 10px', fontSize: 11, borderRadius: 6, cursor: 'pointer', border: 'none',
    background: motifState.windowRatio === r ? '#3b82f6' : '#334155',
    color: motifState.windowRatio === r ? '#fff' : '#94a3b8', fontWeight: 600,
  });
  const sideBtn = (s) => ({
    padding: '3px 10px', fontSize: 11, borderRadius: 6, cursor: 'pointer', border: 'none',
    background: swooshState.side === s ? '#3b82f6' : '#334155',
    color: swooshState.side === s ? '#fff' : '#94a3b8', fontWeight: 600,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── Window Motif ── */}
      <div style={sectionStyle}>
        <span>Window Motif</span>
        <input type="checkbox" checked={motifState.enabled} onChange={e => onMotifChange({ ...motifState, enabled: e.target.checked })} />
      </div>

      {motifState.enabled && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Gradient swatches */}
          <div style={{ display: 'flex', gap: 3 }}>
            {Object.entries(MOTIF_GRADIENTS).map(([k, g]) => (
              <button
                key={k}
                title={g.label}
                onClick={() => onMotifChange({ ...motifState, gradientKey: k })}
                style={{
                  flex: 1, height: 22, border: motifState.gradientKey === k ? '2px solid #fff' : '2px solid transparent',
                  borderRadius: 4, background: g.from, cursor: 'pointer', padding: 0,
                }}
              />
            ))}
          </div>

          {/* Ratio */}
          <div style={{ display: 'flex', gap: 6 }}>
            {['7:10', '10:7'].map(r => (
              <button key={r} onClick={() => onMotifChange({ ...motifState, windowRatio: r })} style={ratioBtn(r)}>{r}</button>
            ))}
          </div>

          {/* Opacity */}
          <div>
            <div style={sliderLabelStyle}>
              <span>Opacity</span>
              <span>{(motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity).toFixed(2)}</span>
            </div>
            <input type="range" min="0" max="1" step="0.05"
              value={motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity}
              onChange={e => onMotifChange({ ...motifState, gradientOpacity: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>

          {/* Contrast */}
          <div>
            <div style={sliderLabelStyle}>
              <span>Contrast</span><span>{motifState.contrast || 100}%</span>
            </div>
            <input type="range" min="50" max="200"
              value={motifState.contrast || 100}
              onChange={e => onMotifChange({ ...motifState, contrast: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>

          {/* Saturation */}
          <div>
            <div style={sliderLabelStyle}>
              <span>Saturation</span><span>{motifState.saturation || 100}%</span>
            </div>
            <input type="range" min="0" max="200"
              value={motifState.saturation || 100}
              onChange={e => onMotifChange({ ...motifState, saturation: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}

      <div style={dividerStyle} />

      {/* ── Swoosh ── */}
      <div style={sectionStyle}>
        <span>Swoosh</span>
        <input
          type="checkbox"
          checked={swooshState.enabled}
          disabled={!motifState.enabled}
          onChange={e => onSwooshChange({ ...swooshState, enabled: e.target.checked })}
        />
      </div>

      {swooshState.enabled && motifState.enabled && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['left', 'right'].map(s => (
              <button key={s} onClick={() => onSwooshChange({ ...swooshState, side: s })} style={sideBtn(s)}>{s}</button>
            ))}
          </div>

          <div>
            <div style={sliderLabelStyle}><span>Width</span><span>{swooshState.width || 120}px</span></div>
            <input type="range" min="50" max="300"
              value={swooshState.width || 120}
              onChange={e => onSwooshChange({ ...swooshState, width: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={sliderLabelStyle}><span>Height</span><span>{swooshState.height || 80}px</span></div>
            <input type="range" min="30" max="200"
              value={swooshState.height || 80}
              onChange={e => onSwooshChange({ ...swooshState, height: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={sliderLabelStyle}>
              <span>Vertical Pos</span>
              <span>{swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2}px</span>
            </div>
            <input type="range" min="0" max="300"
              value={swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2}
              onChange={e => onSwooshChange({ ...swooshState, offsetY: +e.target.value })}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}

      <div style={dividerStyle} />

      {/* ── Draft Stamp ── */}
      <div style={sectionStyle}>
        <span>Draft Stamp</span>
        <input type="checkbox" checked={draftStamp} onChange={e => onDraftStampToggle(e.target.checked)} />
      </div>
    </div>
  );
};

export default EcommsMotifPanel;
