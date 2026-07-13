# Ecomm Banner Creator — Vue 3 Integration Guide

> **Branch:** `ecomm-banner-vue`
> This branch contains a **self-contained, portable Ecomm Banner Creator** tool that can be dropped into any Vue 3 project (built with the Composition API). The core feature lives entirely inside `src/ecomms-banner/` and exposes a single component — `<EcommsBannerModal>` — triggered by a button in your app's nav or UI.

---

## What It Does

- Upload a photo (JPG / PNG / WebP) and compose a **600 × 250 px** KPMG Ecomms banner
- Apply a draggable & resizable **Window Motif** gradient overlay
- Add a **Swoosh** effect from the motif edge
- Place and drag **Title & Subtitle** text elements with branded fonts
- **Crop / zoom / rotate / flip** the source image (powered by `vue-advanced-cropper`)
- Toggle **White / Blue KPMG logo**, grid overlay, draft stamp, and image-only mode
- **Download** the final banner as a PNG
- Work is **auto-saved to browser localStorage** — reopening the tool restores the last session
- **Start New** clears the session and resets to upload

---

## File Structure

```
src/
└── ecomms-banner/              ← copy this entire folder into your project
    ├── index.js                ← public API (import from here)
    ├── constants.js            ← canvas dimensions, font config, defaults
    ├── canvasHelpers.js        ← pure JS canvas drawing functions
    ├── EcommsBannerModal.vue   ← top-level modal (the drop-in component)
    ├── EcommsEditorView.vue    ← full editor layout (canvas + side panel)
    ├── EcommsEditorCanvas.vue  ← interactive canvas with drag/resize
    ├── EcommsMotifPanel.vue    ← window motif + swoosh controls
    ├── EcommsTextPanel.vue     ← title/subtitle text controls
    ├── EcommsImageCropModal.vue← crop/flip/rotate modal
    └── EcommsUploadStep.vue    ← image upload / drag-drop screen

public/
└── assets/                     ← copy these logo + font files into your project
    ├── KPMG_white_logo.svg
    ├── KPMG_blue_logo.svg
    ├── CondeSans-Bold.otf
    ├── UniversLTStd.otf
    └── UniversLTStd-Bold.otf
```

---

## Integration Steps

### Step 1 — Install the required npm package

The tool uses `vue-advanced-cropper` for the image crop modal. Run this in your target project:

```bash
npm install vue-advanced-cropper
```

> **Vue version requirement:** Vue 3 (Composition API / `<script setup>` used).

---

### Step 2 — Copy the files

**Copy the feature folder:**
```
src/ecomms-banner/   →   your-project/src/ecomms-banner/
```

**Copy the public assets** (logos + fonts) into your project's `public/assets/` folder:
```
public/assets/KPMG_white_logo.svg
public/assets/KPMG_blue_logo.svg
public/assets/CondeSans-Bold.otf
public/assets/UniversLTStd.otf
public/assets/UniversLTStd-Bold.otf
```

> The tool loads fonts and logos via URL paths (`/assets/...`), so they must be in `public/assets/`. No imports needed — they are fetched at runtime.

---

### Step 3 — Register the custom fonts

Add the `@font-face` declarations to your project's global CSS file (e.g. `style.css`, `main.css`, or `App.vue` global style):

```css
@font-face {
  font-family: 'CondeSansBold';
  src: url('/assets/CondeSans-Bold.otf') format('opentype');
  font-weight: bold;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'UniversLTStd';
  src: url('/assets/UniversLTStd.otf') format('opentype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'UniversLTStdBold';
  src: url('/assets/UniversLTStd-Bold.otf') format('opentype');
  font-weight: bold;
  font-style: normal;
  font-display: swap;
}
```

---

### Step 4 — Add the modal to your component

Import `EcommsBannerModal` and wire it to a reactive boolean. Here is the minimal integration using Vue 3 `<script setup>`:

```vue
<script setup>
import { ref } from 'vue';
import { EcommsBannerModal } from './ecomms-banner'; // adjust path as needed

const showBanner = ref(false);
</script>

<template>
  <div>
    <!-- Trigger button — place anywhere in your UI -->
    <button @click="showBanner = true">
      Ecomm Banner
    </button>

    <!-- Modal — renders as a full-screen overlay -->
    <EcommsBannerModal
      :is-open="showBanner"
      @close="showBanner = false"
    />
  </div>
</template>
```

That's it. The modal is self-contained — no additional providers or global stores required.

---

### Step 5 — (Optional) Adjust configuration

All dimensions, font names, logo paths, and default values are centralized in one place:

```
src/ecomms-banner/constants.js
```

Key values you may want to change:

| Setting | Location in `constants.js` | Default |
|---|---|---|
| Canvas size | `ECOMMS_CONFIG.width / height` | `600 × 250` |
| Logo path (white) | `ECOMMS_CONFIG.logo.paths.white` | `/assets/KPMG_white_logo.svg` |
| Logo path (blue) | `ECOMMS_CONFIG.logo.paths.blue` | `/assets/KPMG_blue_logo.svg` |
| Title font | `ECOMMS_CONFIG.fonts.title` | `CondeSansBold` |
| Subtitle font | `ECOMMS_CONFIG.fonts.subtitle` | `UniversLTStd` |
| Font colors (swatches) | `ECOMMS_CONFIG.fontColors` | `['#FFFFFF', '#ACEAFF']` |

---

## API Reference

### `<EcommsBannerModal>`

The primary drop-in component.

| Prop / Event | Type | Required | Description |
|---|---|---|---|
| `is-open` (Prop) | `Boolean` | ✅ | Controls whether the modal is visible |
| `@close` (Event) | `Function` | ✅ | Emitted when the user clicks the close (×) button |

**Behaviour notes:**
- Closing via × **does not** lose work — the session is auto-saved to `localStorage` under the key `ecomms_banner_work`
- The **Start New** button (next to ×) clears the saved session and resets to the upload screen
- A green **"Work saved"** indicator appears in the header when there is an active session

### Other available exports (for advanced composition)

```javascript
import {
  EcommsBannerModal,       // recommended — full workflow in one modal
  EcommsEditorView,        // editor only (no upload step, no modal chrome)
  EcommsUploadStep,        // upload step only
  ECOMMS_CONFIG,           // configuration object
  MOTIF_GRADIENTS,         // gradient presets
  createDefaultTextElements, // factory for default title/subtitle elements
  DEFAULT_EDITOR_STATE,    // default state shape
} from './ecomms-banner';
```

---

## localStorage Persistence

The tool auto-saves the full session (original image, cropped image, all editor settings) to:

```
localStorage key: "ecomms_banner_work"
```

This means:
- Closing the modal → work is preserved for the next open
- Closing the browser tab → work is restored when the page is reopened
- Clicking **Start New** → clears `localStorage` and resets everything

> **Note:** The session stores base64-encoded image data. For very large source images (>3 MB), the `localStorage` save may fail silently (5 MB limit). A console warning is shown in that case.

---

## Development (this repo)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
# → http://localhost:5173

# Production build
npm run build
```
