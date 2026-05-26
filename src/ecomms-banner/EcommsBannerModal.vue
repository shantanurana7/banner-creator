<script setup>
import { ref, watch, onMounted } from 'vue';
import EcommsUploadStep from './EcommsUploadStep.vue';
import EcommsEditorView from './EcommsEditorView.vue';
import { createDefaultTextElements } from './constants';

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['close']);

const STORAGE_KEY = 'ecomms_banner_work';

const imageDataUrl = ref(null);
const editorState = ref(null);

const saveWork = (imgData, stateData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ imageDataUrl: imgData, editorState: stateData }));
  } catch (e) {
    console.warn('Could not save work to localStorage:', e);
  }
};

const loadWork = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
};

const clearWork = () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
};

onMounted(() => {
  const saved = loadWork();
  if (saved?.imageDataUrl) {
    imageDataUrl.value = saved.imageDataUrl;
    editorState.value = saved.editorState || null;
  }
});

watch([imageDataUrl, editorState], ([newImg, newState]) => {
  if (newImg) {
    saveWork(newImg, newState);
  }
}, { deep: true });

const handleStartNew = () => {
  clearWork();
  imageDataUrl.value = null;
  editorState.value = null;
};

const handleImageUpload = (url) => {
  imageDataUrl.value = url;
  if (url) {
    editorState.value = { textElements: createDefaultTextElements() };
  }
};

const handleBack = () => {
  imageDataUrl.value = null;
  editorState.value = null;
  clearWork();
};
</script>

<template>
  <div v-if="isOpen" style="position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; background: #0f172a; font-family: Inter, system-ui, Arial, sans-serif;">
    <!-- Modal Header -->
    <div style="flex-shrink: 0; background: #1e293b; border-bottom: 1px solid #334155; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between;">
      
      <!-- Left: Brand -->
      <div style="display: flex; align-items: center; gap: 10px;">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
        <span style="font-size: 14px; font-weight: 700; color: #f1f5f9; letter-spacing: -0.01em;">
          Ecomm Banner Creator
        </span>
        <span style="font-size: 10px; font-weight: 700; color: #60a5fa; background: rgba(59,130,246,0.15); border-radius: 20px; padding: 2px 8px; letter-spacing: 0.05em;">
          600 × 250
        </span>
        
        <!-- Saved indicator -->
        <span v-if="imageDataUrl" style="font-size: 10px; color: #4ade80; display: flex; align-items: center; gap: 4px;">
          <span style="width: 6px; height: 6px; border-radius: 50%; background: #4ade80; display: inline-block;"></span>
          Work saved
        </span>
      </div>

      <!-- Right: Start New + Close -->
      <div style="display: flex; align-items: center; gap: 8px;">
        <button
          @click="handleStartNew"
          title="Start from scratch — clears saved work"
          style="display: flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 7px; cursor: pointer; font-size: 12px; font-weight: 600; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: #f87171;"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Start New
        </button>

        <button
          @click="emit('close')"
          title="Close (work is saved)"
          style="display: flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 7px; cursor: pointer; font-size: 12px; font-weight: 600; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); color: #94a3b8;"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Content -->
    <div style="flex: 1; overflow: hidden; position: relative;">
      <div v-if="!imageDataUrl" style="height: 100%; overflow-y: auto; background: #f8fafc; display: flex; align-items: center;">
        <EcommsUploadStep
          @image-upload="handleImageUpload"
          :uploaded-image-url="imageDataUrl"
        />
      </div>
      <div v-else style="height: 100%;">
        <EcommsEditorView
          :image-data-url="imageDataUrl"
          :editor-state="editorState"
          @editor-state-change="st => editorState = st"
          @back="handleBack"
        />
      </div>
    </div>
  </div>
</template>
