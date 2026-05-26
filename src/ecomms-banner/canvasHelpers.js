// ─── ECOMMS BANNER — CANVAS HELPERS ──────────────────────────────────────────
import { ECOMMS_CONFIG, MOTIF_GRADIENTS } from './constants';

// ── Text wrapping utility ──────────────────────────────────────────────────────
export const wrapText = (ctx, text, x, y, maxWidth, lineHeight, align = 'center') => {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  lines.forEach((l, i) => {
    let drawX = x;
    if (align === 'center') {
      const textWidth = ctx.measureText(l).width;
      drawX = x - textWidth / 2;
    }
    ctx.fillText(l, drawX, y + i * lineHeight);
  });
  return lines.length;
};

// ── Grid ───────────────────────────────────────────────────────────────────────
export const drawGrid = (ctx, canvasWidth, canvasHeight, gridRatio = '7:10') => {
  const density = ECOMMS_CONFIG.grid.density;
  const [wR, hR] = gridRatio.split(':').map(Number);
  const cellWidth = canvasWidth / density;
  const cellHeight = cellWidth * (hR / wR);
  ctx.save();
  ctx.strokeStyle = ECOMMS_CONFIG.grid.color;
  ctx.lineWidth = ECOMMS_CONFIG.grid.lineWidth;
  ctx.beginPath();
  for (let x = cellWidth; x < canvasWidth; x += cellWidth) { ctx.moveTo(x, 0); ctx.lineTo(x, canvasHeight); }
  for (let y = cellHeight; y < canvasHeight; y += cellHeight) { ctx.moveTo(0, y); ctx.lineTo(canvasWidth, y); }
  ctx.stroke();
  ctx.restore();
};

// ── Logo ───────────────────────────────────────────────────────────────────────
export const drawLogo = (ctx, logoImg) => {
  if (!logoImg) return;
  const pos = { x: ECOMMS_CONFIG.logo.x, y: ECOMMS_CONFIG.logo.y };
  const aspectRatio = logoImg.naturalHeight / logoImg.naturalWidth;
  const drawWidth = ECOMMS_CONFIG.logo.width;
  const drawHeight = drawWidth * aspectRatio;
  ctx.drawImage(logoImg, pos.x, pos.y, drawWidth, drawHeight);
};

// ── Rounded rect helper ────────────────────────────────────────────────────────
export const roundRect = (ctx, x, y, w, h, r) => {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

// ── Draft Stamp ────────────────────────────────────────────────────────────────
export const drawDraftStamp = (ctx, canvasWidth) => {
  const cfg = ECOMMS_CONFIG.draftStamp;
  const x = canvasWidth - cfg.width - cfg.padding;
  const y = cfg.padding;
  ctx.save();
  ctx.fillStyle = cfg.bgColor;
  ctx.beginPath();
  roundRect(ctx, x, y, cfg.width, cfg.height, cfg.cornerRadius);
  ctx.fill();
  ctx.strokeStyle = cfg.textColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  roundRect(ctx, x, y, cfg.width, cfg.height, cfg.cornerRadius);
  ctx.stroke();
  ctx.fillStyle = cfg.textColor;
  ctx.font = `bold ${cfg.fontSize}px ${cfg.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.text, x + cfg.width / 2, y + cfg.height / 2);
  ctx.restore();
};

// ── Window Motif ───────────────────────────────────────────────────────────────
export const drawWindowMotif = (ctx, canvasWidth, canvasHeight, motifState, onlyImage) => {
  if (!motifState || !motifState.enabled) return;
  const gradient = MOTIF_GRADIENTS[motifState.gradientKey] || MOTIF_GRADIENTS.dark;
  const win = motifState.window;
  const opacity = (motifState.gradientOpacity !== undefined) ? motifState.gradientOpacity : gradient.opacity;
  const blendMode = motifState.blendMode || 'source-over';
  ctx.save();
  const offscreen = document.createElement('canvas');
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;
  const offCtx = offscreen.getContext('2d');
  const grad = offCtx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  grad.addColorStop(0, gradient.from);
  grad.addColorStop(1, gradient.to);
  offCtx.fillStyle = grad;
  offCtx.fillRect(0, 0, canvasWidth, canvasHeight);
  offCtx.clearRect(win.x, win.y, win.width, win.height);
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = blendMode;
  ctx.drawImage(offscreen, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
  if (!onlyImage) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(win.x, win.y, win.width, win.height);
    ctx.setLineDash([]);
    // Draw corner resize handle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(win.x + win.width - 8, win.y + win.height - 8, 8, 8);
  }
};

// ── Swoosh ─────────────────────────────────────────────────────────────────────
export const drawSwoosh = (ctx, canvas, motifState, swooshState) => {
  if (!swooshState || !swooshState.enabled || !motifState || !motifState.enabled) return;
  const win = motifState.window;
  const { side, offsetY } = swooshState;
  const swooshW = swooshState.width || ECOMMS_CONFIG.swoosh.width.default;
  const swooshH = swooshState.height || ECOMMS_CONFIG.swoosh.height.default;
  const stripCount = ECOMMS_CONFIG.swoosh.sampleBandSize;
  const opaqueFraction = ECOMMS_CONFIG.swoosh.opaqueFraction;
  let sampleX, swooshX;
  if (side === 'left') {
    sampleX = Math.max(0, win.x + 5);
    swooshX = win.x - swooshW;
  } else {
    sampleX = Math.min(canvas.width - 1, win.x + win.width - 5);
    swooshX = win.x + win.width;
  }
  const swooshY = win.y + (offsetY || win.height / 2) - swooshH / 2;
  const clampedY = Math.max(win.y, Math.min(win.y + win.height - swooshH, swooshY));
  const clampedX = Math.max(0, Math.min(canvas.width - swooshW, swooshX));
  ctx.save();
  const samples = [];
  for (let i = 0; i < stripCount; i++) {
    const t = i / (stripCount - 1);
    const sampleY = Math.min(canvas.height - 1, Math.max(0, clampedY + t * (swooshH - 1)));
    let r = 0, g = 51, b = 141;
    try {
      const pixel = ctx.getImageData(sampleX, sampleY, 1, 1).data;
      r = pixel[0]; g = pixel[1]; b = pixel[2];
    } catch (e) { /* fallback */ }
    samples.push({ r, g, b });
  }
  const totalRows = Math.ceil(swooshH);
  for (let row = 0; row < totalRows; row++) {
    const t = row / Math.max(totalRows - 1, 1);
    const samplePos = t * (stripCount - 1);
    const lo = Math.floor(samplePos);
    const hi = Math.min(lo + 1, stripCount - 1);
    const frac = samplePos - lo;
    const sLo = samples[lo];
    const sHi = samples[hi];
    const r = Math.round(sLo.r + (sHi.r - sLo.r) * frac);
    const g = Math.round(sLo.g + (sHi.g - sLo.g) * frac);
    const b = Math.round(sLo.b + (sHi.b - sLo.b) * frac);
    const currentY = clampedY + row;
    let grad;
    if (side === 'left') {
      grad = ctx.createLinearGradient(clampedX + swooshW, currentY, clampedX, currentY);
    } else {
      grad = ctx.createLinearGradient(clampedX, currentY, clampedX + swooshW, currentY);
    }
    const swooshOpacity = swooshState.opacity !== undefined ? swooshState.opacity : 1;
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${swooshOpacity})`);
    grad.addColorStop(opaqueFraction, `rgba(${r}, ${g}, ${b}, ${swooshOpacity})`);
    const midFade = opaqueFraction + (1 - opaqueFraction) * 0.5;
    grad.addColorStop(midFade, `rgba(${r}, ${g}, ${b}, ${swooshOpacity * 0.35})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(clampedX, currentY, swooshW, 1);
  }
  ctx.restore();
};

// ── Image cover with crop + adjustments ───────────────────────────────────────
export const drawImageCover = (ctx, image, canvasWidth, canvasHeight, cropState, imageAdjust) => {
  if (!image) return;
  const zoom = cropState?.zoom || 1;
  const panX = cropState?.panX || 0;
  const panY = cropState?.panY || 0;
  const imgRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;
  let srcWidth, srcHeight;
  if (imgRatio > canvasRatio) {
    srcHeight = image.naturalHeight / zoom;
    srcWidth = srcHeight * canvasRatio;
  } else {
    srcWidth = image.naturalWidth / zoom;
    srcHeight = srcWidth / canvasRatio;
  }
  let srcX = (image.naturalWidth - srcWidth) / 2 - panX / zoom;
  let srcY = (image.naturalHeight - srcHeight) / 2 - panY / zoom;
  srcX = Math.max(0, Math.min(srcX, image.naturalWidth - srcWidth));
  srcY = Math.max(0, Math.min(srcY, image.naturalHeight - srcHeight));
  if (imageAdjust && (imageAdjust.contrast !== 100 || imageAdjust.saturation !== 100)) {
    ctx.save();
    ctx.filter = `contrast(${imageAdjust.contrast}%) saturate(${imageAdjust.saturation}%)`;
    ctx.drawImage(image, srcX, srcY, srcWidth, srcHeight, 0, 0, canvasWidth, canvasHeight);
    ctx.filter = 'none';
    ctx.restore();
  } else {
    ctx.drawImage(image, srcX, srcY, srcWidth, srcHeight, 0, 0, canvasWidth, canvasHeight);
  }
};

// ── Text elements ──────────────────────────────────────────────────────────────
export const drawTextElements = (ctx, textElements) => {
  textElements.forEach((el) => {
    ctx.save();
    ctx.fillStyle = el.color;
    const fontWeight = el.isBold ? 'bold ' : '';
    const fontFamily = el.isTitle ? el.font : (el.isBold ? ECOMMS_CONFIG.fonts.subtitleBold : el.font);
    ctx.font = `${fontWeight}${el.size}px ${fontFamily}`;
    ctx.textAlign = 'left';
    wrapText(ctx, el.text, el.x, el.y, el.wrapWidth, el.size + 5, el.textAlign || 'center');
    ctx.restore();
  });
};
