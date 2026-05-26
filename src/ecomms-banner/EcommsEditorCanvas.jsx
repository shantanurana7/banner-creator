import { useRef, useCallback, useEffect } from 'react';
import { ECOMMS_CONFIG } from './constants';
import {
  drawImageCover,
  drawWindowMotif,
  drawSwoosh,
  drawLogo,
  drawDraftStamp,
  drawGrid,
  drawTextElements,
} from './canvasHelpers';

const HANDLE = 24; // px in canvas-space for resize corner hit area

const EcommsEditorCanvas = ({
  imageDataUrl,
  textElements,
  cropState,
  motifState,
  swooshState,
  gridVisible,
  draftStamp,
  logoImg,
  onlyImage,
  onTextDrag,
  onMotifWindowChange,
}) => {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef({ type: null, active: false });

  const drawAll = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    canvas.width = ECOMMS_CONFIG.width;
    canvas.height = ECOMMS_CONFIG.height;
    const imgAdj = { contrast: motifState?.contrast || 100, saturation: motifState?.saturation || 100 };
    drawImageCover(ctx, img, canvas.width, canvas.height, cropState, imgAdj);
    drawWindowMotif(ctx, canvas.width, canvas.height, motifState, onlyImage);
    drawSwoosh(ctx, canvas, motifState, swooshState);
    if (logoImg && !onlyImage) drawLogo(ctx, logoImg);
    if (draftStamp) drawDraftStamp(ctx, canvas.width);
    if (gridVisible) drawGrid(ctx, canvas.width, canvas.height, motifState?.windowRatio || '7:10');
    if (!onlyImage) drawTextElements(ctx, textElements);
  }, [cropState, motifState, swooshState, gridVisible, draftStamp, textElements, logoImg, onlyImage]);

  useEffect(() => {
    if (!imageDataUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      drawAll();
      // Re-draw once custom fonts are confirmed loaded so font styles apply correctly
      document.fonts.ready.then(() => drawAll());
    };
    img.src = imageDataUrl;
  }, [imageDataUrl, drawAll]);

  useEffect(() => { drawAll(); }, [drawAll]);

  // Interaction: drag text / move+resize motif window
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    };

    const down = (e) => {
      const pos = getPos(e);
      const win = motifState?.window;
      // 1. Motif interaction
      if (motifState?.enabled && win) {
        const { x, y, width, height } = win;
        // Corner resize (bottom-right handle)
        if (Math.abs(pos.x - (x + width)) < HANDLE && Math.abs(pos.y - (y + height)) < HANDLE) {
          dragRef.current = { type: 'motif-resize', active: true, startX: pos.x, startY: pos.y, origW: width, origH: height, winX: x, winY: y };
          return;
        }
        // Move (inside window rect)
        if (pos.x >= x && pos.x <= x + width && pos.y >= y && pos.y <= y + height) {
          dragRef.current = { type: 'motif-move', active: true, offsetX: pos.x - x, offsetY: pos.y - y };
          return;
        }
      }
      // 2. Text drag
      if (!onlyImage) {
        for (let i = textElements.length - 1; i >= 0; i--) {
          const el = textElements[i];
          if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
            dragRef.current = { type: 'text', active: true, id: el.id, offsetX: pos.x - el.x, offsetY: pos.y - el.y };
            return;
          }
        }
      }
    };

    const move = (e) => {
      if (!dragRef.current.active) return;
      const pos = getPos(e);
      const cw = canvas.width;
      const ch = canvas.height;
      if (dragRef.current.type === 'text') {
        onTextDrag(dragRef.current.id, pos.x - dragRef.current.offsetX, pos.y - dragRef.current.offsetY);
      } else if (dragRef.current.type === 'motif-move') {
        const win = motifState.window;
        const PADDING = 10;
        const nx = Math.max(PADDING, Math.min(cw - win.width - PADDING, pos.x - dragRef.current.offsetX));
        const ny = Math.max(PADDING, Math.min(ch - win.height - PADDING, pos.y - dragRef.current.offsetY));
        onMotifWindowChange({ ...win, x: nx, y: ny });
      } else if (dragRef.current.type === 'motif-resize') {
        const { winX, winY, origW, startX } = dragRef.current;
        const dx = pos.x - startX;
        const PADDING = 10;
        const is710 = motifState.windowRatio === '7:10';
        const ratio = is710 ? 7 / 10 : 10 / 7;
        let nw = Math.max(40, Math.min(cw - winX - PADDING, origW + dx));
        let nh = nw / ratio;
        if (winY + nh > ch - PADDING) { nh = ch - PADDING - winY; nw = nh * ratio; }
        onMotifWindowChange({ x: winX, y: winY, width: nw, height: nh });
      }
    };

    const up = () => { dragRef.current.active = false; };

    const cursorMove = (e) => {
      if (dragRef.current.active) return;
      const pos = getPos(e);
      const win = motifState?.window;
      let isText = false;
      if (!onlyImage) {
        for (let i = textElements.length - 1; i >= 0; i--) {
          const el = textElements[i];
          if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
            isText = true; break;
          }
        }
      }
      if (isText) {
        canvas.style.cursor = 'grab';
      } else if (motifState?.enabled && win) {
        const { x, y, width, height } = win;
        if (Math.abs(pos.x - (x + width)) < HANDLE && Math.abs(pos.y - (y + height)) < HANDLE) {
          canvas.style.cursor = 'nwse-resize';
        } else if (pos.x >= x && pos.x <= x + width && pos.y >= y && pos.y <= y + height) {
          canvas.style.cursor = 'move';
        } else {
          canvas.style.cursor = 'default';
        }
      } else {
        canvas.style.cursor = 'default';
      }
    };

    canvas.addEventListener('mousedown', down);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('mousemove', cursorMove);
    document.addEventListener('mouseup', up);
    return () => {
      canvas.removeEventListener('mousedown', down);
      canvas.removeEventListener('mousemove', move);
      canvas.removeEventListener('mousemove', cursorMove);
      document.removeEventListener('mouseup', up);
    };
  }, [textElements, onlyImage, onTextDrag, motifState, onMotifWindowChange]);

  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', position: 'relative', aspectRatio: `${ECOMMS_CONFIG.width} / ${ECOMMS_CONFIG.height}` }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block', boxShadow: '0 8px 40px rgba(0,0,0,0.5)', background: '#0f172a' }}
        />
      </div>
    </div>
  );
};

export default EcommsEditorCanvas;
