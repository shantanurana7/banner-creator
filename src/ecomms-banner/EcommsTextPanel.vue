<script setup>
import { computed } from 'vue';
import { ECOMMS_CONFIG } from './constants';

const props = defineProps({
  textElements: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['updateElement', 'addElement', 'removeElement']);

const titles = computed(() => props.textElements.filter(el => el.isTitle));
const subtitles = computed(() => props.textElements.filter(el => !el.isTitle));

const updateElement = (id, key, value) => {
  emit('updateElement', id, key, value);
};

const addElement = (type) => {
  emit('addElement', type);
};

const removeElement = (id) => {
  emit('removeElement', id);
};
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 14px;">
    <!-- Header -->
    <div style="
      display: flex; justify-content: space-between; align-items: center;
      color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
    ">
      <span>Text Elements</span>
      <span style="font-size: 10px; color: #64748b; font-weight: 400; text-transform: none;">
        ↔ Drag on canvas to move
      </span>
    </div>

    <!-- Titles -->
    <div 
      v-for="(el, idx) in titles" 
      :key="el.id" 
      style="background: #1e293b; border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 8px;"
    >
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #f1f5f9;">
        <span>Title {{ idx + 1 }}</span>
        <button v-if="idx > 0" @click="removeElement(el.id)" style="background: none; border: none; color: #f87171; cursor: pointer; font-size: 11px;">Remove</button>
      </div>

      <textarea
        rows="2"
        :value="el.text"
        @input="e => updateElement(el.id, 'text', e.target.value)"
        style="width: 100%; box-sizing: border-box; padding: 6px 8px; background: #0f172a; color: #f1f5f9; border: 1px solid #334155; border-radius: 6px; font-size: 12px; font-family: inherit; resize: vertical;"
      ></textarea>

      <div style="display: flex; align-items: center; gap: 8px;">
        <input
          type="number"
          :value="el.size"
          @input="e => updateElement(el.id, 'size', +e.target.value)"
          style="width: 56px; padding: 4px 6px; background: #0f172a; color: #f1f5f9; border: 1px solid #334155; border-radius: 6px; font-size: 12px;"
        />
        
        <!-- Colour swatches -->
        <div style="display: flex; gap: 4px; margin-left: auto;">
          <button
            v-for="c in ECOMMS_CONFIG.fontColors"
            :key="c"
            @click="updateElement(el.id, 'color', c)"
            :title="c"
            style="width: 18px; height: 18px; border-radius: 50%; cursor: pointer; padding: 0;"
            :style="{
              background: c,
              border: el.color === c ? '2px solid #60a5fa' : '1px solid #475569'
            }"
          ></button>
        </div>
      </div>
    </div>
    
    <button v-if="titles.length < 3" @click="addElement('title')" style="width: 100%; padding: 7px; font-size: 11px; color: #60a5fa; border: 1px dashed #334155; background: transparent; border-radius: 8px; cursor: pointer; font-weight: 600;">
      + Add Title
    </button>

    <div style="border-top: 1px solid #334155;"></div>

    <!-- Subtitles -->
    <div 
      v-for="(el, idx) in subtitles" 
      :key="el.id" 
      style="background: #1e293b; border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 8px;"
    >
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #f1f5f9;">
        <span>Subtitle {{ idx + 1 }}</span>
        <button v-if="idx > 0" @click="removeElement(el.id)" style="background: none; border: none; color: #f87171; cursor: pointer; font-size: 11px;">Remove</button>
      </div>

      <textarea
        rows="2"
        :value="el.text"
        @input="e => updateElement(el.id, 'text', e.target.value)"
        style="width: 100%; box-sizing: border-box; padding: 6px 8px; background: #0f172a; color: #f1f5f9; border: 1px solid #334155; border-radius: 6px; font-size: 12px; font-family: inherit; resize: vertical;"
      ></textarea>

      <div style="display: flex; align-items: center; gap: 8px;">
        <input
          type="number"
          :value="el.size"
          @input="e => updateElement(el.id, 'size', +e.target.value)"
          style="width: 56px; padding: 4px 6px; background: #0f172a; color: #f1f5f9; border: 1px solid #334155; border-radius: 6px; font-size: 12px;"
        />
        
        <!-- Bold toggle (subtitles only) -->
        <button
          @click="updateElement(el.id, 'isBold', !el.isBold)"
          style="padding: 3px 8px; border-radius: 5px; border: none; cursor: pointer; font-weight: 900; font-size: 12px;"
          :style="{
            background: el.isBold ? '#3b82f6' : '#334155',
            color: '#fff'
          }"
        >B</button>

        <!-- Colour swatches -->
        <div style="display: flex; gap: 4px; margin-left: auto;">
          <button
            v-for="c in ECOMMS_CONFIG.fontColors"
            :key="c"
            @click="updateElement(el.id, 'color', c)"
            :title="c"
            style="width: 18px; height: 18px; border-radius: 50%; cursor: pointer; padding: 0;"
            :style="{
              background: c,
              border: el.color === c ? '2px solid #60a5fa' : '1px solid #475569'
            }"
          ></button>
        </div>
      </div>
    </div>
    
    <button v-if="subtitles.length < 3" @click="addElement('subtitle')" style="width: 100%; padding: 7px; font-size: 11px; color: #60a5fa; border: 1px dashed #334155; background: transparent; border-radius: 8px; cursor: pointer; font-weight: 600;">
      + Add Subtitle
    </button>
  </div>
</template>
