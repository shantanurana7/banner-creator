// Web Worker: owns the ONNX Runtime Web session for lama_fp32.onnx.
// Classic (non-module) worker so importScripts can load the locally hosted ORT build.
/* eslint-disable no-restricted-globals, no-undef */
importScripts('/ort/ort.min.js');

ort.env.wasm.wasmPaths = '/ort/';
ort.env.wasm.numThreads = 1;

let session = null;
let activeProvider = null;
let modelPath = null;
let tensorNames = null;

async function createSession(providers) {
  return ort.InferenceSession.create(modelPath, { executionProviders: providers });
}

async function loadModel(payload) {
  modelPath = payload.modelPath;
  tensorNames = payload.tensorNames;

  if (self.navigator.gpu) {
    try {
      session = await createSession(['webgpu']);
      activeProvider = 'webgpu';
    } catch (err) {
      console.warn('[ai.worker] WebGPU session creation failed, falling back to WASM', err);
    }
  }

  if (!session) {
    session = await createSession(['wasm']);
    activeProvider = 'wasm';
  }

  self.postMessage({ type: 'MODEL_LOADED', provider: activeProvider });
}

// CHW float32 -> flat RGBA Uint8ClampedArray. LaMa's output is already 0-255, not 0-1.
function outputTensorToRgba(data, width, height) {
  const pixelCount = width * height;
  const rgba = new Uint8ClampedArray(pixelCount * 4);
  for (let i = 0; i < pixelCount; i++) {
    const offset = i * 4;
    rgba[offset] = data[i];
    rgba[offset + 1] = data[pixelCount + i];
    rgba[offset + 2] = data[2 * pixelCount + i];
    rgba[offset + 3] = 255;
  }
  return rgba;
}

async function runInference(payload) {
  const { imageData, maskData, width, height } = payload;

  const feeds = {
    [tensorNames.inputImage]: new ort.Tensor('float32', imageData, [1, 3, height, width]),
    [tensorNames.inputMask]: new ort.Tensor('float32', maskData, [1, 1, height, width]),
  };

  let results;
  try {
    results = await session.run(feeds);
  } catch (err) {
    // Session creation on WebGPU can succeed while a specific kernel (LaMa's FFC
    // "Add" node) still fails at run() time. Recreate on WASM and retry once.
    if (activeProvider === 'webgpu') {
      console.warn('[ai.worker] WebGPU inference failed, retrying on WASM', err);
      session = await createSession(['wasm']);
      activeProvider = 'wasm';
      results = await session.run(feeds);
    } else {
      throw err;
    }
  }

  const outputTensor = results[tensorNames.outputImage];
  const rgba = outputTensorToRgba(outputTensor.data, width, height);

  self.postMessage(
    { type: 'INFERENCE_DONE', provider: activeProvider, rgba, width, height },
    [rgba.buffer]
  );
}

self.onmessage = async (event) => {
  const { type, payload } = event.data;
  try {
    if (type === 'LOAD_MODEL') {
      await loadModel(payload);
    } else if (type === 'RUN_INFERENCE') {
      await runInference(payload);
    }
  } catch (err) {
    self.postMessage({ type: 'ERROR', error: err.message });
  }
};
