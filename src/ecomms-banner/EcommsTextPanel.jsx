import { ECOMMS_CONFIG } from './constants';

const EcommsTextPanel = ({ textElements, onUpdateElement, onAddElement, onRemoveElement }) => {
  const titles = textElements.filter(el => el.isTitle);
  const subtitles = textElements.filter(el => !el.isTitle);

  const cardStyle = {
    background: '#1e293b', borderRadius: 10, padding: 12,
    display: 'flex', flexDirection: 'column', gap: 8,
  };
  const labelStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    fontSize: 12, color: '#f1f5f9',
  };
  const inputStyle = {
    width: '100%', boxSizing: 'border-box', padding: '6px 8px',
    background: '#0f172a', color: '#f1f5f9',
    border: '1px solid #334155', borderRadius: 6, fontSize: 12,
    fontFamily: 'inherit', resize: 'vertical',
  };
  const numInputStyle = {
    width: 56, padding: '4px 6px', background: '#0f172a',
    color: '#f1f5f9', border: '1px solid #334155', borderRadius: 6, fontSize: 12,
  };
  const addBtnStyle = {
    width: '100%', padding: '7px', fontSize: 11, color: '#60a5fa',
    border: '1px dashed #334155', background: 'transparent', borderRadius: 8,
    cursor: 'pointer', fontWeight: 600,
  };
  const remBtnStyle = {
    background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 11,
  };

  const renderElements = (elements, type) =>
    elements.map((el, idx) => (
      <div key={el.id} style={cardStyle}>
        <div style={labelStyle}>
          <span>{type === 'title' ? 'Title' : 'Subtitle'} {idx + 1}</span>
          {idx > 0 && <button onClick={() => onRemoveElement(el.id)} style={remBtnStyle}>Remove</button>}
        </div>

        <textarea
          rows={2}
          value={el.text}
          onChange={e => onUpdateElement(el.id, 'text', e.target.value)}
          style={inputStyle}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="number"
            value={el.size}
            onChange={e => onUpdateElement(el.id, 'size', +e.target.value)}
            style={numInputStyle}
          />
          {/* Bold toggle (subtitles only) */}
          {type === 'subtitle' && (
            <button
              onClick={() => onUpdateElement(el.id, 'isBold', !el.isBold)}
              style={{
                padding: '3px 8px', borderRadius: 5, border: 'none', cursor: 'pointer',
                background: el.isBold ? '#3b82f6' : '#334155',
                color: '#fff', fontWeight: 900, fontSize: 12,
              }}
            >B</button>
          )}
          {/* Colour swatches */}
          <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
            {ECOMMS_CONFIG.fontColors.map(c => (
              <button
                key={c}
                onClick={() => onUpdateElement(el.id, 'color', c)}
                title={c}
                style={{
                  width: 18, height: 18, borderRadius: '50%', background: c,
                  border: el.color === c ? '2px solid #60a5fa' : '1px solid #475569',
                  cursor: 'pointer', padding: 0,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        color: '#94a3b8', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
      }}>
        <span>Text Elements</span>
        <span style={{ fontSize: 10, color: '#64748b', fontWeight: 400, textTransform: 'none' }}>
          ↔ Drag on canvas to move
        </span>
      </div>

      {/* Titles */}
      {renderElements(titles, 'title')}
      {titles.length < 3 && (
        <button onClick={() => onAddElement('title')} style={addBtnStyle}>+ Add Title</button>
      )}

      <div style={{ borderTop: '1px solid #334155' }} />

      {/* Subtitles */}
      {renderElements(subtitles, 'subtitle')}
      {subtitles.length < 3 && (
        <button onClick={() => onAddElement('subtitle')} style={addBtnStyle}>+ Add Subtitle</button>
      )}
    </div>
  );
};

export default EcommsTextPanel;
