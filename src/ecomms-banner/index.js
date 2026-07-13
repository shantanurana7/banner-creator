// ─── Ecomms Banner Creator — Public API (Vue 3) ──────────────────────────────
// Drop this folder into any Vue 3 project and import from here.
//
// Minimal usage:
//   import { EcommsBannerModal } from './ecomms-banner';
//   <EcommsBannerModal :is-open="open" @close="open = false" />
//
// Also export sub-components if a project needs to compose them differently.
export { default as EcommsBannerModal } from './EcommsBannerModal.vue';
export { default as EcommsEditorView } from './EcommsEditorView.vue';
export { default as EcommsUploadStep } from './EcommsUploadStep.vue';
export { ECOMMS_CONFIG, MOTIF_GRADIENTS, createDefaultTextElements, DEFAULT_EDITOR_STATE } from './constants';
