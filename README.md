# 🎨 Image Content Factory

A high-performance, fully client-side React application for creating branded marketing assets from uploaded images. The application provides advanced image editing, customizable typography, branded overlays, and pixel-perfect exports for multiple social media and marketing platforms—all processed entirely within the browser.

---

## ✨ Highlights

- 🚀 100% Client-Side Processing — Images never leave the user's device.
- 🤖 Local AI Generative Expansion — Outpaint image backgrounds directly in the browser.
- 🎯 Platform-specific templates with fixed export dimensions.
- ✂️ Professional image cropping, zooming, rotating and flipping.
- 🖼️ HTML5 Canvas rendering engine for high-quality exports.
- 🎨 Custom typography with branded fonts.
- 🌈 Adjustable gradient window motif with multiple blend modes.
- 🖌️ Procedural swoosh effect with smooth gradient interpolation.
- 📐 Composition grids and draft watermark support.
- 📦 Export as a standalone offline HTML application.

---

# Demo Workflow

```
Upload Image
      │
      ▼
Crop & Position
      │
      ▼
Customize Layout
      │
      ├── Titles
      ├── Subtitles
      ├── Window Motif
      ├── Gradient
      ├── Swoosh
      ├── Contrast
      ├── Saturation
      ▼
Canvas Rendering
      │
      ▼
Download Final Asset
```

---

# Features

## 📁 Image Upload

- Drag & Drop or file upload
- Supports high-resolution source images
- Client-side image loading
- No server uploads

---

## ✂️ Advanced Cropper

Powered by **react-advanced-cropper**.

Features include:

- Crop
- Pan
- Zoom
- Rotate
- Flip Horizontal
- Flip Vertical

All transformations are performed before rendering onto the final canvas.

---

## 🤖 AI Generative Expand

Outpaint and expand image backgrounds locally without any cloud API calls.

Features:

- **100% Offline AI**: Uses ONNX Runtime Web to run the LaMa model directly in your browser.
- **Privacy First**: Your image never leaves your device.
- **Hardware Accelerated**: Automatically utilizes WebGPU for fast generation, falling back to WASM seamlessly if needed.
- **Visual Cropping**: Drag the cropper box out of bounds to automatically expand the missing edges.
- **High-Res Compositing**: The AI only generates the missing background. The original subject is stamped back perfectly, preserving 100% of your high-resolution details.

---

## 🖼️ Multi-Platform Templates

Generate perfectly sized assets for:

| Platform | Resolution |
|-----------|-----------:|
| Instagram | 1080 × 1080 |
| LinkedIn | 1200 × 627 |
| Twitter / X | 1600 × 900 |
| Email Communications | 600 × 800 |

Each platform has its own optimized layout configuration.

---

## ✍️ Typography Engine

Create branded marketing creatives using custom fonts.

Features:

- Custom corporate fonts
- Editable Titles
- Editable Subtitles
- Adjustable font size
- Precise positioning
- Live canvas preview

---

## 🪟 Window Motif

Create branded layouts using an adjustable gradient window cutout.

Supports:

- 7:10 aspect ratio
- 10:7 aspect ratio
- Borderless resizing
- Corner drag handles
- Fully adjustable dimensions

---

## 🎨 Image Adjustments

Fine tune the background image without leaving the browser.

Supported controls:

- Contrast (50–200%)
- Saturation (0–200%)

Changes are rendered directly onto the HTML5 Canvas.

---

## 🌈 Gradient Engine

Blend the motif naturally into the background image.

Available blend modes:

- Smooth
- Darken
- Multiply
- Linear
- Overlay
- Color
- Lighten
- Saturation

Additional controls:

- Opacity (0–100%)

---

## 🖌️ Dynamic Swoosh Effect

Generate a procedural brush-stroke effect extending from the motif.

Features:

- Multi-color bands
- Smooth interpolation
- Ease-out fade
- Pixel-perfect rendering
- Fully configurable colors

Unlike static PNG assets, the swoosh is generated dynamically for each render.

---

## 📐 Composition Tools

Additional design helpers include:

- Grid overlays
- Draft watermark
- Only Image Mode
- Clean export mode

---

## 🖼️ Canvas Rendering Engine

The application uses the native HTML5 Canvas API to generate the final artwork.

Rendering pipeline:

```
Background Image
        ↓
Image Filters
        ↓
Window Motif
        ↓
Gradient Overlay
        ↓
Swoosh Effect
        ↓
Titles
        ↓
Subtitles
        ↓
Brand Assets
        ↓
Final Export
```

---

# Privacy

All image processing happens **entirely inside the browser**.

No uploaded images are:

- stored
- transmitted
- uploaded
- analyzed by a server

This makes the editor suitable for handling confidential marketing assets.

---

# Standalone Build

The project can generate a completely self-contained HTML application.

```bash
npm run build:client
```

The generated output (`client-version/`) contains:

- `index.html` (All UI, JS, and CSS inlined)
- `assets/` (Fonts and graphics)
- `models/` (AI Models)
- `ort/` (ONNX Runtime WebAssembly files)

### ⚠️ Local `file://` Limitation for AI

While the main application can be opened directly by double-clicking `index.html` (using the `file:///` protocol), **the AI Generative Expand feature will be blocked by browser security rules** if opened this way. Browsers do not allow fetching local WebAssembly `.wasm` files or large `.onnx` models via the `file://` protocol.

**Workaround for Offline AI Use:**
To use the standalone client completely offline with AI features enabled, you must serve the directory via a local web server (so it runs on `http://localhost`).

```bash
cd client-version
npx serve
# OR
python -m http.server 8000
```

---

# Installation

Clone the repository.

```bash
git clone <repository-url>
```

Install dependencies.

```bash
npm install
```

Start the development server.

```bash
npm start
```

Open:

```
http://localhost:3000
```

---

# Production Build

```bash
npm run build
```

---

# Generate Offline Client

```bash
npm run build:client
```

Output:

```
client-version/
    index.html
```

---

# Technology Stack

## Frontend

- React 18
- Tailwind CSS
- HTML5 Canvas API

## Image Processing

- react-advanced-cropper

## AI Inference

- ONNX Runtime Web (`onnxruntime-web`)
- WebGPU / WASM execution providers
- LaMa (Large Mask Inpainting) FP32 Model
- Web Workers for non-blocking UI

## Rendering

- Canvas 2D API
- Native ImageData processing
- Custom gradient generation

## Build

- Create React App
- Custom Node.js packaging script

---

# Why This Project?

Unlike traditional image editors that rely on backend processing, Image Content Factory performs every operation locally inside the browser.

Benefits include:

- Better privacy
- Faster rendering
- No server infrastructure
- Offline compatibility
- Pixel-perfect exports
- Easy deployment

---

# Future Improvements

Potential enhancements include:

- Undo / Redo history
- Layer management
- Keyboard shortcuts
- Smart alignment guides
- Template import/export
- Batch asset generation
- Brand profile presets
- Auto-save
- Additional social media templates
- SVG export support

---

# License

Internal project. All rights reserved.