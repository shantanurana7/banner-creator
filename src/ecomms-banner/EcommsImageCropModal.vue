<script setup>
import { ref, computed } from 'vue';
import { Cropper } from 'vue-advanced-cropper';
import 'vue-advanced-cropper/dist/style.css';
import { ECOMMS_CONFIG } from './constants';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  imageUrl: {
    type: String,
    default: null
  }
});

const emit = defineEmits(['save', 'close']);

const cropperRef = ref(null);
const flipH = ref(false);
const flipV = ref(false);

const aspectRatio = ECOMMS_CONFIG.width / ECOMMS_CONFIG.height;

const handleApply = () => {
  const cropper = cropperRef.value;
  if (!cropper) return;
  const { canvas } = cropper.getResult({
    width: ECOMMS_CONFIG.width,
    height: ECOMMS_CONFIG.height
  });
  if (canvas) {
    emit('save', canvas.toDataURL('image/png'));
  }
  emit('close');
};

const handleZoomOut = () => cropperRef.value?.zoom(0.9);
const handleZoomIn = () => cropperRef.value?.zoom(1.1);
const handleRotate = () => cropperRef.value?.rotate(90);
const handleFlipH = () => {
  cropperRef.value?.flip(true, false);
  flipH.value = !flipH.value;
};
const handleFlipV = () => {
  cropperRef.value?.flip(false, true);
  flipV.value = !flipV.value;
};

</script>

<template>
  <div v-if="isOpen" style="position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column;">
    <!-- Backdrop -->
    <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.9);"></div>

    <!-- Top bar -->
    <div style="
      position: relative; z-index: 10; display: flex; align-items: center;
      justify-content: space-between; padding: 10px 24px;
      background: rgba(30,41,59,0.95); border-bottom: 1px solid rgba(255,255,255,0.1);
    ">
      <h3 style="margin: 0; font-size: 13px; font-weight: 600; color: #fff;">
        Edit Image — Ecomms ({{ ECOMMS_CONFIG.width }}×{{ ECOMMS_CONFIG.height }})
      </h3>
      <div style="display: flex; gap: 8px;">
        <button @click="emit('close')" style="padding: 6px 16px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: #334155; color: #cbd5e1;">Cancel</button>
        <button @click="handleApply" style="padding: 6px 16px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: #3b82f6; color: #fff;">Apply</button>
      </div>
    </div>

    <!-- Cropper -->
    <div style="position: relative; flex: 1; z-index: 10; overflow: hidden; background: #0d1117;">
      <Cropper
        ref="cropperRef"
        :src="imageUrl"
        :stencil-props="{ aspectRatio }"
        style="height: 100%;"
      />
    </div>

    <!-- Bottom bar -->
    <div style="
      position: relative; z-index: 10; display: flex; align-items: center;
      justify-content: center; gap: 24px; padding: 10px 24px;
      background: rgba(30,41,59,0.95); border-top: 1px solid rgba(255,255,255,0.1);
    ">
      <button @click="handleZoomOut" style="background: none; border: none; color: #cbd5e1; cursor: pointer; font-size: 13px;">Zoom Out</button>
      <button @click="handleZoomIn" style="background: none; border: none; color: #cbd5e1; cursor: pointer; font-size: 13px;">Zoom In</button>
      
      <div style="width: 1px; height: 24px; background: #334155;"></div>
      
      <button @click="handleRotate" style="background: none; border: none; color: #cbd5e1; cursor: pointer; font-size: 12px;">Rotate 90°</button>
      <button
        @click="handleFlipH"
        style="background: none; border: none; cursor: pointer; font-size: 12px;"
        :style="{ color: flipH ? '#60a5fa' : '#cbd5e1' }"
      >Flip H</button>
      <button
        @click="handleFlipV"
        style="background: none; border: none; cursor: pointer; font-size: 12px;"
        :style="{ color: flipV ? '#60a5fa' : '#cbd5e1' }"
      >Flip V</button>
    </div>
  </div>
</template>
