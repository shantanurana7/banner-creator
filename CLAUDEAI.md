# CLAUDEAI.md

## Project

Image Content Factory

---

# Purpose

This document defines the implementation rules for AI Generative Expand.

Treat these decisions as finalized for Version 1.

Do not redesign the architecture unless explicitly requested.

---

# Philosophy

The AI feature is **not** the application.

It is an optional enhancement to an already complete image editor.

The existing editor must continue working exactly as it does today.

AI should be removable without affecting the rest of the project.

---

# Design Philosophy

AI Expand is a **one-time image transformation**.

Workflow:

Upload

↓

Crop

↓

(Optional) AI Expand

↓

Continue Editing

↓

Download

After generation finishes, the generated image simply becomes the current working image.

The remainder of the application should never know whether the image originated from the user or from AI.

---

# Technical Goals

* 100% client-side
* Completely offline
* No cloud inference
* No API calls
* No analytics
* No telemetry
* No model downloads after deployment
* Local GPU acceleration
* WebGPU preferred
* WASM fallback

---

# Runtime

Use:

* ONNX Runtime Web

Execution order:

1. WebGPU
2. WASM

Do not introduce other runtimes unless requested.

---

# AI Model

Version 1 model:

LaMa

Recommended export:

Carve/LaMa-ONNX

Model file:

lama_fp32.onnx

Reason:

* Single ONNX model
* Lightweight
* Browser tested
* ONNX Runtime Web compatible
* Commercially usable
* Excellent for marketing backgrounds
* Excellent for sky, walls, studio backgrounds, grass, landscapes

Version 1 intentionally avoids diffusion models.

---

# Current Scope

The feature is intended for:

* Sky expansion
* Background extension
* Product photography
* Marketing banners
* Studio backgrounds
* Walls
* Indoor scenes
* Landscapes
* Simple environmental continuation

It is **not** intended for:

* Object generation
* Person generation
* Creative scene generation
* Text-to-image
* Photoshop replacement

---

# Plugin Architecture

Keep AI isolated.

Create only these new files.

```
src/

ai/
    AIService.js
    ModelLoader.js
    ai.worker.js

hooks/
    useOutpainting.js

components/
    OutpaintPanel.js

public/

models/
    lama_fp32.onnx
    outpaint-config.json
```

Modify only:

EditorView.js

EditorCanvas.js must remain unchanged.

---

# Public AI Interface

React components should never know about:

* ONNX
* tensors
* inference sessions
* diffusion
* FFT
* model internals

React should only communicate with:

AIService.generate(...)

---

# Worker

Use one Worker.

Create it lazily.

Load the model once.

Reuse the ONNX session.

Do not reload the model every generation.

---

# Image Pipeline

Current workflow:

Upload

↓

Crop

↓

Editor

↓

Download

Version 1 workflow:

Upload

↓

Crop

↓

Optional AI Expand

↓

Replace current working image

↓

Continue Editing

↓

Download

AI does not become another rendering layer.

---

# Performance

Prefer:

ImageBitmap

↓

OffscreenCanvas

↓

Blob

↓

Blob URL

Avoid unnecessary Base64 Data URLs where possible.

---

# Loading

Model loads only when AI Expand is used.

Show:

Loading AI model...

Then:

Generating...

No progress bar required in Version 1.

---

# Error Handling

Keep it simple.

Use plain error strings.

Do not introduce complex error hierarchies.

---

# Capability Detection

Check:

navigator.gpu

If available:

Use WebGPU.

Otherwise:

Automatically fall back to WASM.

Do not benchmark hardware.

---

# Deferred Features

Not part of Version 1:

* Multiple models
* Prompt input
* Seed control
* Progress reporting
* Cancellation
* Plugin registry
* Manifest architecture
* Multiple schedulers
* Enterprise abstractions
* Advanced optimization

---

# Development Order

Follow this sequence.

## Step 1

# Verified Assets

The following assets have been manually verified.

Model:

lama_fp32.onnx

Source:

Carve/LaMa-ONNX

Status:

Production approved

Verified:

✓ Loads successfully

✓ Dummy inference passes

✓ Tensor names confirmed

✓ Output shape confirmed

✓ Browser-compatible export

Do not suggest alternative models unless explicitly requested.
---

## Step 2

Build a minimal proof of concept (Completed).

Outside React.

Verified:

✓ Model loads in browser via `onnxruntime-web`
✓ WebGPU fallback to WASM handles inference-time kernel failures gracefully
✓ Dummy input tensor preprocessing is correct
✓ Output tensor produces unnormalized values (0-255 range), requiring direct pixel mapping without multiplication.

Status:

PoC validated. Move to architecture integration.


---

## Step 3

Integrate ONNX Runtime Web (Completed).

Created:

* `src/ai/AIService.js`
* `src/ai/ModelLoader.js`
* `src/ai/ai.worker.js`

Status:
Core AI architecture is implemented and fully isolated. Ready for UI integration.

---

## Step 4

Integrate with React (Completed).

Created:

* `src/hooks/useOutpainting.js`
* `src/components/OutpaintPanel.js`

Modified:

* `src/components/EditorView.js`

Status:
UI state is wired. AI image successfully replaces `croppedImageUrl` for the active platform without modifying the canvas rendering pipeline. Ready for Polish.

---

## Step 5

Polish (Completed).

* Granular loading states implemented
* Hardware provider badge (GPU/WASM) added
* Spinner and error UI match existing application styling
* Zero changes to core AI services

Status:
Feature is fully functional and user-ready. Ready for final Optimization pass.

---

## Step 6

Optimize (Completed).

* Canvas scaling quality: `imageSmoothingQuality = 'high'` applied to prevent AI artifacts on downscaled edges.
* Zero-copy Optimization: Unnecessary 1MB Uint8ClampedArray allocation removed when converting worker results to ImageData.
* Garbage Collection: Intermediate `ImageBitmap`s explicitly closed to prevent texture memory leaks between generations.

Status:
Version 1 of AI Generative Expand is completely finished and fully optimized for production!

---


# Rule

If implementation becomes difficult,

prefer simplifying the implementation over redesigning the architecture.

Architecture changes require explicit approval.

Default to the simplest solution that satisfies the Version 1 goals.
