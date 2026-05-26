// ─── Ecomms Banner Creator — Public API ──────────────────────────────────────
// Drop this folder into any React project and import from here.
//
// Minimal usage:
//   import { EcommsBannerModal } from './ecomms-banner';
//   <EcommsBannerModal isOpen={open} onClose={() => setOpen(false)} />
//
// Also export sub-components if a project needs to compose them differently.
export { default as EcommsBannerModal } from './EcommsBannerModal';
export { default as EcommsEditorView } from './EcommsEditorView';
export { default as EcommsUploadStep } from './EcommsUploadStep';
export { ECOMMS_CONFIG, MOTIF_GRADIENTS, createDefaultTextElements, DEFAULT_EDITOR_STATE } from './constants';
