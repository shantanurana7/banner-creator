<script setup>
import { ECOMMS_CONFIG, MOTIF_GRADIENTS } from './constants';

const props = defineProps({
  motifState: { type: Object, required: true },
  swooshState: { type: Object, required: true },
  draftStamp: { type: Boolean, required: true }
});

const emit = defineEmits(['motifChange', 'swooshChange', 'draftStampToggle']);

const updateMotif = (updates) => {
  emit('motifChange', { ...props.motifState, ...updates });
};

const updateSwoosh = (updates) => {
  emit('swooshChange', { ...props.swooshState, ...updates });
};
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 14px;">

    <!-- Window Motif Toggle -->
    <div style="display: flex; justify-content: space-between; align-items: center; color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
      <span>Window Motif</span>
      <input 
        type="checkbox" 
        :checked="motifState.enabled" 
        @change="e => updateMotif({ enabled: e.target.checked })" 
      />
    </div>

    <div v-if="motifState.enabled" style="display: flex; flex-direction: column; gap: 10px;">
      <!-- Gradient swatches -->
      <div style="display: flex; gap: 3px;">
        <button
          v-for="(g, k) in MOTIF_GRADIENTS"
          :key="k"
          :title="g.label"
          @click="updateMotif({ gradientKey: k })"
          style="flex: 1; height: 22px; border-radius: 4px; cursor: pointer; padding: 0;"
          :style="{
            background: g.from,
            border: motifState.gradientKey === k ? '2px solid #fff' : '2px solid transparent'
          }"
        ></button>
      </div>

      <!-- Ratio -->
      <div style="display: flex; gap: 6px;">
        <button 
          v-for="r in ['7:10', '10:7']" 
          :key="r" 
          @click="updateMotif({ windowRatio: r })" 
          style="padding: 3px 10px; font-size: 11px; border-radius: 6px; cursor: pointer; border: none; font-weight: 600;"
          :style="{
            background: motifState.windowRatio === r ? '#3b82f6' : '#334155',
            color: motifState.windowRatio === r ? '#fff' : '#94a3b8'
          }"
        >
          {{ r }}
        </button>
      </div>

      <!-- Opacity -->
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Opacity</span>
          <span>{{ (motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity).toFixed(2) }}</span>
        </div>
        <input type="range" min="0" max="1" step="0.05"
          :value="motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity"
          @input="e => updateMotif({ gradientOpacity: +e.target.value })"
          style="width: 100%;"
        />
      </div>

      <!-- Contrast -->
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Contrast</span><span>{{ motifState.contrast || 100 }}%</span>
        </div>
        <input type="range" min="50" max="200"
          :value="motifState.contrast || 100"
          @input="e => updateMotif({ contrast: +e.target.value })"
          style="width: 100%;"
        />
      </div>

      <!-- Saturation -->
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Saturation</span><span>{{ motifState.saturation || 100 }}%</span>
        </div>
        <input type="range" min="0" max="200"
          :value="motifState.saturation || 100"
          @input="e => updateMotif({ saturation: +e.target.value })"
          style="width: 100%;"
        />
      </div>
    </div>

    <div style="border-top: 1px solid #334155; margin: 4px 0;"></div>

    <!-- Swoosh -->
    <div style="display: flex; justify-content: space-between; align-items: center; color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
      <span>Swoosh</span>
      <input
        type="checkbox"
        :checked="swooshState.enabled"
        :disabled="!motifState.enabled"
        @change="e => updateSwoosh({ enabled: e.target.checked })"
      />
    </div>

    <div v-if="swooshState.enabled && motifState.enabled" style="display: flex; flex-direction: column; gap: 10px;">
      <div style="display: flex; gap: 6px;">
        <button 
          v-for="s in ['left', 'right']" 
          :key="s" 
          @click="updateSwoosh({ side: s })" 
          style="padding: 3px 10px; font-size: 11px; border-radius: 6px; cursor: pointer; border: none; font-weight: 600;"
          :style="{
            background: swooshState.side === s ? '#3b82f6' : '#334155',
            color: swooshState.side === s ? '#fff' : '#94a3b8'
          }"
        >
          {{ s }}
        </button>
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Width</span><span>{{ swooshState.width || 120 }}px</span>
        </div>
        <input type="range" min="50" max="300"
          :value="swooshState.width || 120"
          @input="e => updateSwoosh({ width: +e.target.value })"
          style="width: 100%;"
        />
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Height</span><span>{{ swooshState.height || 80 }}px</span>
        </div>
        <input type="range" min="30" max="200"
          :value="swooshState.height || 80"
          @input="e => updateSwoosh({ height: +e.target.value })"
          style="width: 100%;"
        />
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 4px;">
          <span>Vertical Pos</span>
          <span>{{ swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2 }}px</span>
        </div>
        <input type="range" min="0" max="300"
          :value="swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2"
          @input="e => updateSwoosh({ offsetY: +e.target.value })"
          style="width: 100%;"
        />
      </div>
    </div>

    <div style="border-top: 1px solid #334155; margin: 4px 0;"></div>

    <!-- Draft Stamp -->
    <div style="display: flex; justify-content: space-between; align-items: center; color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
      <span>Draft Stamp</span>
      <input 
        type="checkbox" 
        :checked="draftStamp" 
        @change="e => emit('draftStampToggle', e.target.checked)" 
      />
    </div>
  </div>
</template>
