<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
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

const props = defineProps({
  imageDataUrl: String,
  textElements: Array,
  cropState: Object,
  motifState: Object,
  swooshState: Object,
  gridVisible: Boolean,
  draftStamp: Boolean,
  logoImg: Object, // HTMLImageElement
  onlyImage: Boolean,
});

const emit = defineEmits(['textDrag', 'motifWindowChange']);

const canvasRef = ref(null);
const imageRef = ref(null);
const dragRef = ref({ type: null, active: false });

const HANDLE = 24; // px in canvas-space for resize corner hit area

const drawAll = () => {
  const canvas = canvasRef.value;
  const img = imageRef.value;
  if (!canvas || !img) return;
  const ctx = canvas.getContext('2d');
  canvas.width = ECOMMS_CONFIG.width;
  canvas.height = ECOMMS_CONFIG.height;
  const imgAdj = { contrast: props.motifState?.contrast || 100, saturation: props.motifState?.saturation || 100 };
  
  drawImageCover(ctx, img, canvas.width, canvas.height, props.cropState, imgAdj);
  drawWindowMotif(ctx, canvas.width, canvas.height, props.motifState, props.onlyImage);
  drawSwoosh(ctx, canvas, props.motifState, props.swooshState);
  if (props.logoImg && !props.onlyImage) drawLogo(ctx, props.logoImg);
  if (props.draftStamp) drawDraftStamp(ctx, canvas.width);
  if (props.gridVisible) drawGrid(ctx, canvas.width, canvas.height, props.motifState?.windowRatio || '7:10');
  if (!props.onlyImage && props.textElements) drawTextElements(ctx, props.textElements);
};

// Re-draw on any prop change
watch(
  () => [props.cropState, props.motifState, props.swooshState, props.gridVisible, props.draftStamp, props.textElements, props.logoImg, props.onlyImage],
  () => drawAll(),
  { deep: true }
);

watch(() => props.imageDataUrl, (newUrl) => {
  if (!newUrl) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imageRef.value = img;
    drawAll();
    if (document.fonts) {
      document.fonts.ready.then(() => drawAll());
    }
  };
  img.src = newUrl;
}, { immediate: true });

const getPos = (e) => {
  const canvas = canvasRef.value;
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height),
  };
};

const handleDown = (e) => {
  const pos = getPos(e);
  const win = props.motifState?.window;
  
  if (props.motifState?.enabled && win) {
    const { x, y, width, height } = win;
    if (Math.abs(pos.x - (x + width)) < HANDLE && Math.abs(pos.y - (y + height)) < HANDLE) {
      dragRef.value = { type: 'motif-resize', active: true, startX: pos.x, startY: pos.y, origW: width, origH: height, winX: x, winY: y };
      return;
    }
    if (pos.x >= x && pos.x <= x + width && pos.y >= y && pos.y <= y + height) {
      dragRef.value = { type: 'motif-move', active: true, offsetX: pos.x - x, offsetY: pos.y - y };
      return;
    }
  }
  
  if (!props.onlyImage && props.textElements) {
    for (let i = props.textElements.length - 1; i >= 0; i--) {
      const el = props.textElements[i];
      if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
        dragRef.value = { type: 'text', active: true, id: el.id, offsetX: pos.x - el.x, offsetY: pos.y - el.y };
        return;
      }
    }
  }
};

const handleMove = (e) => {
  if (!dragRef.value.active) return;
  const pos = getPos(e);
  const cw = canvasRef.value.width;
  const ch = canvasRef.value.height;
  
  if (dragRef.value.type === 'text') {
    emit('textDrag', dragRef.value.id, pos.x - dragRef.value.offsetX, pos.y - dragRef.value.offsetY);
  } else if (dragRef.value.type === 'motif-move') {
    const win = props.motifState.window;
    const PADDING = 10;
    const nx = Math.max(PADDING, Math.min(cw - win.width - PADDING, pos.x - dragRef.value.offsetX));
    const ny = Math.max(PADDING, Math.min(ch - win.height - PADDING, pos.y - dragRef.value.offsetY));
    emit('motifWindowChange', { ...win, x: nx, y: ny });
  } else if (dragRef.value.type === 'motif-resize') {
    const { winX, winY, origW, startX } = dragRef.value;
    const dx = pos.x - startX;
    const PADDING = 10;
    const is710 = props.motifState.windowRatio === '7:10';
    const ratio = is710 ? 7 / 10 : 10 / 7;
    let nw = Math.max(40, Math.min(cw - winX - PADDING, origW + dx));
    let nh = nw / ratio;
    if (winY + nh > ch - PADDING) { nh = ch - PADDING - winY; nw = nh * ratio; }
    emit('motifWindowChange', { x: winX, y: winY, width: nw, height: nh });
  }
};

const handleUp = () => {
  dragRef.value.active = false;
};

const handleCursorMove = (e) => {
  if (dragRef.value.active) return;
  const pos = getPos(e);
  const win = props.motifState?.window;
  const canvas = canvasRef.value;
  let isText = false;
  
  if (!props.onlyImage && props.textElements) {
    for (let i = props.textElements.length - 1; i >= 0; i--) {
      const el = props.textElements[i];
      if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
        isText = true; break;
      }
    }
  }
  
  if (isText) {
    canvas.style.cursor = 'grab';
  } else if (props.motifState?.enabled && win) {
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

onMounted(() => {
  window.addEventListener('mouseup', handleUp);
});

onUnmounted(() => {
  window.removeEventListener('mouseup', handleUp);
});

</script>

<template>
  <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center;">
    <div :style="`width: 100%; position: relative; aspect-ratio: ${ECOMMS_CONFIG.width} / ${ECOMMS_CONFIG.height};`">
      <canvas
        ref="canvasRef"
        @mousedown="handleDown"
        @mousemove="e => { handleMove(e); handleCursorMove(e); }"
        style="width: 100%; height: 100%; display: block; box-shadow: 0 8px 40px rgba(0,0,0,0.5); background: #0f172a;"
      ></canvas>
    </div>
  </div>
</template>
