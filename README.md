# Ecomm Banner Creator — Integration Guide

> **Branch:** `ecomm-banner-button`
> This branch contains a **self-contained, portable Ecomm Banner Creator** tool that can be dropped into any React project. The core feature lives entirely inside `src/ecomms-banner/` and exposes a single component — `<EcommsBannerModal>` — triggered by a button in your app's nav or UI.

---

## What It Does

- Upload a photo (JPG / PNG / WebP) and compose a **600 × 250 px** KPMG Ecomms banner
- Apply a draggable & resizable **Window Motif** gradient overlay
- Add a **Swoosh** effect from the motif edge
- Place and drag **Title & Subtitle** text elements with branded fonts
- **Crop / zoom / rotate / flip** the source image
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
    ├── canvasHelpers.js        ← all canvas draw functions
    ├── EcommsBannerModal.jsx   ← top-level modal (the drop-in component)
    ├── EcommsEditorView.jsx    ← full editor layout (canvas + side panel)
    ├── EcommsEditorCanvas.jsx  ← interactive canvas with drag/resize
    ├── EcommsMotifPanel.jsx    ← window motif + swoosh controls
    ├── EcommsTextPanel.jsx     ← title/subtitle text controls
    ├── EcommsImageCropModal.jsx← crop/flip/rotate modal
    └── EcommsUploadStep.jsx    ← image upload / drag-drop screen

public/
└── assets/                    ← copy these logo + font files into your project
    ├── KPMG_white_logo.svg
    ├── KPMG_blue_logo.svg
    ├── CondeSans-Bold.otf
    ├── UniversLTStd.otf
    └── UniversLTStd-Bold.otf
```

---

## Integration Steps

### Step 1 — Install the required npm package

The tool uses `react-advanced-cropper` for the image crop modal. Run this in your target project:

```bash
npm install react-advanced-cropper
```

> **React version requirement:** React 17 or 18 (hooks required).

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

Add the `@font-face` declarations to your project's main entry point (e.g. `index.js` or `main.jsx`) **before** rendering the React root:

```js
// src/index.js (or main.jsx)
const fontStyles = document.createElement('style');
fontStyles.textContent = `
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
`;
document.head.appendChild(fontStyles);
```

> If your project already uses a global CSS file, you can add the `@font-face` rules there instead and skip the JS injection.

---

### Step 4 — Add the modal to your component

Import `EcommsBannerModal` and wire it to a button. Here is the minimal integration:

```jsx
// In any component (e.g. App.jsx, Navbar.jsx, Header.jsx, etc.)
import { useState } from 'react';
import { EcommsBannerModal } from './ecomms-banner'; // adjust path as needed

function MyComponent() {
  const [showBanner, setShowBanner] = useState(false);

  return (
    <>
      {/* Trigger button — place anywhere in your UI */}
      <button onClick={() => setShowBanner(true)}>
        Ecomm Banner
      </button>

      {/* Modal — renders as a full-screen overlay, portal-style */}
      <EcommsBannerModal
        isOpen={showBanner}
        onClose={() => setShowBanner(false)}
      />
    </>
  );
}
```

That's it. The modal is self-contained — no additional providers, contexts, or stores required.

---

### Step 5 — (Optional) Adjust configuration

All dimensions, font names, logo paths, and default values are in one place:

```
src/ecomms-banner/constants.js
```

Key values you may want to change:

| Setting | Location in `constants.js` | Default |
|---|---|---|
| Canvas size | `ECOMMS_CONFIG.width / height` | `600 × 250` |
| Logo path (white) | `ECOMMS_CONFIG.logo.paths.white` | `/assets/KPMG_white_logo.svg` |
| Logo path (blue) | `ECOMMS_CONFIG.logo.paths.blue` | `/assets/KPMG_blue_logo.svg` |
| Logo size & position | `ECOMMS_CONFIG.logo.width / x / y` | `80px, x=30, y=30` |
| Title font | `ECOMMS_CONFIG.fonts.title` | `CondeSansBold` |
| Subtitle font | `ECOMMS_CONFIG.fonts.subtitle` | `UniversLTStd` |
| Default title size | `ECOMMS_CONFIG.textSettings.title.size` | `48px` |
| Default subtitle size | `ECOMMS_CONFIG.textSettings.subtitle.size` | `16px` |
| Font colors (swatches) | `ECOMMS_CONFIG.fontColors` | `['#FFFFFF', '#ACEAFF']` |

---

## API Reference

### `<EcommsBannerModal>`

The primary drop-in component.

| Prop | Type | Required | Description |
|---|---|---|---|
| `isOpen` | `boolean` | ✅ | Controls whether the modal is visible |
| `onClose` | `function` | ✅ | Called when the user clicks the close (×) button |

**Behaviour notes:**
- Closing via × **does not** lose work — the session is auto-saved to `localStorage` under the key `ecomms_banner_work`
- The **Start New** button (next to ×) clears the saved session and resets to the upload screen
- A green **"Work saved"** indicator appears in the header when there is an active session

### Other available exports (for advanced composition)

```js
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
npm start
# → http://localhost:3000

# Production build
npm run build
```

The `ecomm-banner-button` branch contains only:
- The `src/ecomms-banner/` feature module
- A minimal `App.js` with a top nav "Ecomm Banner" button as a demo
- The standard CRA project scaffold

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Fonts not rendering on canvas | `@font-face` not declared, or font files missing from `public/assets/` | Complete Steps 2 & 3 |
| Logo not showing | SVG files missing from `public/assets/` | Copy `KPMG_*.svg` to `public/assets/` |
| `react-advanced-cropper` not found | Package not installed | Run `npm install react-advanced-cropper` |
| Work not persisting after browser close | Image too large for localStorage (>5 MB) | Compress source image before uploading |
| `Cannot read properties of undefined (reading 'enabled')` | Partial `editorState` passed without defaults | Do not pass a custom `editorState` — let the modal manage state internally |
