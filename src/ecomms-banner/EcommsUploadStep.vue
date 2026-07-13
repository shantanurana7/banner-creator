<script setup>
import { ref } from 'vue';

const props = defineProps({
  uploadedImageUrl: {
    type: String,
    default: null
  }
});

const emit = defineEmits(['imageUpload']);

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const isDragOver = ref(false);
const error = ref('');
const isHovering = ref(false);

const processFile = (file) => {
  error.value = '';
  if (!file) return;
  if (!ACCEPTED_TYPES.includes(file.type)) {
    error.value = 'Please upload a JPG, PNG, or WebP image.';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    emit('imageUpload', e.target.result);
  };
  reader.readAsDataURL(file);
};

const handleDrop = (e) => {
  e.preventDefault();
  isDragOver.value = false;
  processFile(e.dataTransfer.files[0]);
};

const handleDragOver = (e) => {
  e.preventDefault();
  isDragOver.value = true;
};

const handleDragLeave = () => {
  isDragOver.value = false;
};

const handleFileChange = (e) => {
  processFile(e.target.files[0]);
};
</script>

<template>
  <div style="max-width: 600px; margin: 0 auto; padding: 32px; width: 100%; box-sizing: border-box;">
    <div style="text-align: center; margin-bottom: 32px;">
      <h2 style="font-size: 22px; font-weight: 600; color: #1e293b; margin: 0 0 8px;">
        Upload Your Ecomms Image
      </h2>
      <p style="color: #64748b; font-size: 14px; margin: 0;">
        Supported formats: JPG, PNG, WebP
      </p>
    </div>

    <div v-if="!uploadedImageUrl">
      <label
        style="
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; width: 100%; height: 288px;
          border-radius: 16px; transition: all 0.2s; box-sizing: border-box;
        "
        :style="{
          border: `2px dashed ${isDragOver ? '#3b82f6' : '#cbd5e1'}`,
          background: isDragOver ? '#eff6ff' : '#f8fafc',
          cursor: 'pointer',
          transform: isDragOver ? 'scale(1.01)' : 'scale(1)'
        }"
        @drop="handleDrop"
        @dragover="handleDragOver"
        @dragleave="handleDragLeave"
      >
        <input 
          type="file" 
          accept=".jpg,.jpeg,.png,.webp" 
          style="display: none;" 
          @change="handleFileChange" 
        />
        <div style="font-size: 40px; margin-bottom: 12px;">🖼️</div>
        <p style="color: #475569; font-weight: 500; margin: 0;">
          {{ isDragOver ? 'Drop image here' : 'Drag & drop image here' }}
        </p>
        <p style="color: #94a3b8; font-size: 13px; margin: 4px 0 0;">or click to browse</p>
      </label>
    </div>

    <div v-else style="position: relative; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; background: #f1f5f9;">
      <img 
        :src="uploadedImageUrl" 
        alt="Preview" 
        style="width: 100%; max-height: 400px; object-fit: contain; display: block;" 
      />
      <!-- Overlaid remove button on hover -->
      <div 
        style="
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s;
        "
        :style="{ background: isHovering ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0)' }"
        @mouseenter="isHovering = true"
        @mouseleave="isHovering = false"
      >
        <button
          style="
            padding: 8px 18px; background: #dc2626; color: #fff;
            border: none; border-radius: 8px; font-size: 13px; cursor: pointer;
            font-weight: 600; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
          "
          @click="emit('imageUpload', null)"
        >
          Remove Image
        </button>
      </div>
    </div>

    <div v-if="error" style="
      margin-top: 16px; padding: 10px 14px; background: #fee2e2;
      border: 1px solid #fca5a5; border-radius: 8px; color: #b91c1c;
      font-size: 13px; text-align: center;
    ">
      {{ error }}
    </div>
  </div>
</template>
