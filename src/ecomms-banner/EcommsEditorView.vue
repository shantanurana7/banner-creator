<script setup>
import { ref, computed, watch } from 'vue';
import { ECOMMS_CONFIG, createDefaultTextElements, DEFAULT_EDITOR_STATE } from './constants';
import { drawImageCover, drawWindowMotif, drawSwoosh, drawLogo, drawDraftStamp, drawTextElements } from './canvasHelpers';

import EcommsEditorCanvas from './EcommsEditorCanvas.vue';
import EcommsMotifPanel from './EcommsMotifPanel.vue';
import EcommsTextPanel from './EcommsTextPanel.vue';
import EcommsImageCropModal from './EcommsImageCropModal.vue';

const props = defineProps({
  imageDataUrl: { type: String, required: true },
  editorState: { type: Object, default: null }
});

const emit = defineEmits(['editorStateChange', 'back']);

const logoImg = ref(null);
const isCropModalOpen = ref(false);

const state = computed(() => {
  return {
    ...DEFAULT_EDITOR_STATE,
    textElements: createDefaultTextElements(),
    croppedImageUrl: props.imageDataUrl,
    ...(props.editorState || {})
  };
});

const croppedImageUrl = computed(() => state.value.croppedImageUrl || props.imageDataUrl);

const updateState = (updates) => {
  emit('editorStateChange', { ...(props.editorState || state.value), ...updates });
};

watch(() => state.value.logoColor, (newColor) => {
  const img = new Image();
  img.src = newColor === 'blue' ? ECOMMS_CONFIG.logo.paths.blue : ECOMMS_CONFIG.logo.paths.white;
  img.onload = () => {
    logoImg.value = img;
  };
}, { immediate: true });

const handleDownload = () => {
  const canvas = document.createElement('canvas');
  canvas.width = ECOMMS_CONFIG.width;
  canvas.height = ECOMMS_CONFIG.height;
  const ctx = canvas.getContext('2d');
  const mainImg = new Image();
  mainImg.crossOrigin = 'anonymous';
  mainImg.onload = () => {
    drawImageCover(ctx, mainImg, canvas.width, canvas.height, state.value.cropState, { contrast: state.value.motifState.contrast, saturation: state.value.motifState.saturation });
    drawWindowMotif(ctx, canvas.width, canvas.height, state.value.motifState, state.value.onlyImage);
    drawSwoosh(ctx, canvas, state.value.motifState, state.value.swooshState);
    if (logoImg.value && !state.value.onlyImage) drawLogo(ctx, logoImg.value);
    if (state.value.draftStamp) drawDraftStamp(ctx, canvas.width);
    if (!state.value.onlyImage) drawTextElements(ctx, state.value.textElements);
    
    const link = document.createElement('a');
    link.download = 'ecomms-banner.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };
  mainImg.src = croppedImageUrl.value;
};

const handleTextDrag = (id, x, y) => {
  const updated = state.value.textElements.map(el => el.id === id ? { ...el, x, y } : el);
  updateState({ textElements: updated });
};

const handleMotifWindowChange = (w) => {
  updateState({ motifState: { ...state.value.motifState, window: w } });
};
</script>

<template>
  <div style="height: 100%; display: flex; flex-direction: column; background: #0f172a;">
    
    <!-- Toolbar -->
    <div style="
      flex-shrink: 0; background: #1e293b; border-bottom: 1px solid #334155;
      padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    ">
      <button
        @click="emit('back')"
        style="background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 6px;"
      >
        ← Back
      </button>

      <div style="display: flex; gap: 8px; align-items: center;">
        <button
          @click="isCropModalOpen = true"
          style="padding: 7px 16px; border-radius: 7px; border: none; cursor: pointer; font-size: 12px; font-weight: 600; background: #334155; color: #fff;"
        >
          Crop Image
        </button>
        <button
          @click="handleDownload"
          style="padding: 7px 16px; border-radius: 7px; border: none; cursor: pointer; font-size: 12px; font-weight: 600; background: #3b82f6; color: #fff;"
        >
          Download PNG
        </button>
      </div>
    </div>

    <!-- Body -->
    <div style="flex: 1; display: flex; overflow: hidden;">
      
      <!-- Canvas Area -->
      <div style="flex: 1; overflow-y: auto; padding: 32px; display: flex; justify-content: center; background: #090c15;">
        <div style="width: 100%; max-width: 640px;">
          <EcommsEditorCanvas
            :image-data-url="croppedImageUrl"
            :text-elements="state.textElements"
            :crop-state="state.cropState"
            :motif-state="state.motifState"
            :swoosh-state="state.swooshState"
            :grid-visible="state.gridVisible"
            :draft-stamp="state.draftStamp"
            :logo-img="logoImg"
            :only-image="state.onlyImage"
            @text-drag="handleTextDrag"
            @motif-window-change="handleMotifWindowChange"
          />
        </div>
      </div>

      <!-- Side Panel -->
      <div style="
        width: 340px; flex-shrink: 0; background: #1e293b; border-left: 1px solid #334155;
        overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 20px;
      ">
        
        <!-- All Elements / Image Only toggle -->
        <div style="display: flex; background: #0f172a; border-radius: 8px; padding: 3px;">
          <button
            @click="updateState({ onlyImage: false })"
            style="flex: 1; padding: 5px 0; font-size: 11px; font-weight: 600; border-radius: 6px; border: none; cursor: pointer;"
            :style="{ background: !state.onlyImage ? '#3b82f6' : 'transparent', color: !state.onlyImage ? '#fff' : '#64748b' }"
          >All Elements</button>
          <button
            @click="updateState({ onlyImage: true })"
            style="flex: 1; padding: 5px 0; font-size: 11px; font-weight: 600; border-radius: 6px; border: none; cursor: pointer;"
            :style="{ background: state.onlyImage ? '#3b82f6' : 'transparent', color: state.onlyImage ? '#fff' : '#64748b' }"
          >Image Only</button>
        </div>

        <!-- Grid toggle -->
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;">Grid</span>
          <input type="checkbox" :checked="state.gridVisible" @change="e => updateState({ gridVisible: e.target.checked })" />
        </div>

        <!-- Logo Colour -->
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;">Logo</span>
          <select
            :value="state.logoColor"
            @change="e => updateState({ logoColor: e.target.value })"
            style="background: #334155; color: #f1f5f9; font-size: 11px; padding: 3px 6px; border-radius: 6px; border: none;"
          >
            <option value="white">White Logo</option>
            <option value="blue">Blue Logo</option>
          </select>
        </div>

        <template v-if="!state.onlyImage">
          <div style="border-top: 1px solid #334155;"></div>
          
          <EcommsMotifPanel
            :motif-state="state.motifState"
            :swoosh-state="state.swooshState"
            :draft-stamp="state.draftStamp"
            @motif-change="m => {
              let updated = { ...m };
              if (m.windowRatio !== state.motifState.windowRatio && m.window) {
                const ratio = m.windowRatio === '7:10' ? 7 / 10 : 10 / 7;
                updated.window = { ...m.window, width: m.window.height * ratio };
              }
              updateState({ motifState: updated });
            }"
            @swoosh-change="s => updateState({ swooshState: s })"
            @draft-stamp-toggle="d => updateState({ draftStamp: d })"
          />

          <div style="border-top: 1px solid #334155;"></div>
          
          <EcommsTextPanel
            :text-elements="state.textElements"
            @update-element="(id, k, v) => updateState({ textElements: state.textElements.map(el => el.id === id ? { ...el, [k]: v } : el) })"
            @add-element="type => {
              const base = type === 'title'
                ? { ...state.textElements.find(t => t.isTitle) }
                : { ...state.textElements.find(t => !t.isTitle) };
              updateState({ textElements: [...state.textElements, { ...base, id: `${type[0]}${Date.now()}`, text: `New ${type === 'title' ? 'Title' : 'Subtitle'}` }] });
            }"
            @remove-element="id => updateState({ textElements: state.textElements.filter(el => el.id !== id) })"
          />
        </template>
      </div>
    </div>

    <EcommsImageCropModal
      :is-open="isCropModalOpen"
      :image-url="imageDataUrl"
      @save="url => updateState({ croppedImageUrl: url })"
      @close="isCropModalOpen = false"
    />
  </div>
</template>
