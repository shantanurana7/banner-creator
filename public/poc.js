// Disposable PoC for the browser inference pipeline: load model -> build tensors
// -> run inference -> render output. Not reused by the real app (see CLAUDEAI.md Step 2).

let session = null;
let activeProvider = null;

let tensorNames = { inputImage: 'image', inputMask: 'mask', outputImage: 'output' };
let modelPath = '/models/lama_fp32.onnx';

const statusEl = document.getElementById('status');
const btnLoad = document.getElementById('btnLoad');
const btnRun = document.getElementById('btnRun');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function setStatus(text) {
  statusEl.textContent = 'Status: ' + text;
}

// Locally hosted wasm/jsep files copied from node_modules/onnxruntime-web/dist.
ort.env.wasm.wasmPaths = '/ort/';
ort.env.wasm.numThreads = 1;

async function loadConfig() {
  const res = await fetch('/models/outpaint-config.json');
  const config = await res.json();
  modelPath = '/models/' + config.modelFile;
  tensorNames = {
    inputImage: config.inputImage,
    inputMask: config.inputMask,
    outputImage: config.outputImage,
  };
}

async function loadModel() {
  btnLoad.disabled = true;
  setStatus('loading config...');
  await loadConfig();

  if (navigator.gpu) {
    setStatus('loading model (trying WebGPU)...');
    try {
      session = await ort.InferenceSession.create(modelPath, {
        executionProviders: ['webgpu'],
      });
      activeProvider = 'webgpu';
    } catch (err) {
      console.warn('WebGPU session creation failed, falling back to WASM', err);
    }
  }

  if (!session) {
    setStatus('loading model (WASM)...');
    session = await ort.InferenceSession.create(modelPath, {
      executionProviders: ['wasm'],
    });
    activeProvider = 'wasm';
  }

  setStatus(`model loaded (provider: ${activeProvider})`);
  btnRun.disabled = false;
}

function createDummyTensors() {
  const size = 512;
  const pixelCount = size * size;

  // Flat mid-gray 512x512 RGB image, CHW layout, normalized 0..1.
  const imageData = new Float32Array(3 * pixelCount).fill(0.5);

  // 512x512 mask with a square hole in the center marked as 1 (to be inpainted).
  const maskData = new Float32Array(pixelCount);
  const boxStart = Math.floor(size * 0.375);
  const boxEnd = Math.floor(size * 0.625);
  for (let y = boxStart; y < boxEnd; y++) {
    for (let x = boxStart; x < boxEnd; x++) {
      maskData[y * size + x] = 1;
    }
  }

  return {
    imageTensor: new ort.Tensor('float32', imageData, [1, 3, size, size]),
    maskTensor: new ort.Tensor('float32', maskData, [1, 1, size, size]),
  };
}

function logTensor(label, tensor) {
  const data = tensor.data;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < data.length; i++) {
    if (data[i] < min) min = data[i];
    if (data[i] > max) max = data[i];
  }
  console.log(`[tensor] ${label}`, {
    dims: tensor.dims,
    type: tensor.type,
    min,
    max,
    first8: Array.from(data.slice(0, 8)),
  });
}

function renderOutputToCanvas(outputTensor) {
  const size = 512;
  const pixelCount = size * size;
  const data = outputTensor.data;

  const imageData = ctx.createImageData(size, size);
  for (let i = 0; i < pixelCount; i++) {
    const offset = i * 4;
    imageData.data[offset] = Math.max(0, Math.min(255, data[i] * 255));
    imageData.data[offset + 1] = Math.max(0, Math.min(255, data[pixelCount + i] * 255));
    imageData.data[offset + 2] = Math.max(0, Math.min(255, data[2 * pixelCount + i] * 255));
    imageData.data[offset + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);
}

async function runDummyInference() {
  btnRun.disabled = true;
  setStatus('building tensors...');
  const { imageTensor, maskTensor } = createDummyTensors();

  setStatus('running inference...');
  const feeds = {
    [tensorNames.inputImage]: imageTensor,
    [tensorNames.inputMask]: maskTensor,
  };

  console.log('[inference] tensor names', tensorNames);
  logTensor(`input "${tensorNames.inputImage}"`, imageTensor);
  logTensor(`input "${tensorNames.inputMask}"`, maskTensor);

  const start = performance.now();
  let results;
  try {
    results = await session.run(feeds);
  } catch (err) {
    // Session creation succeeding on WebGPU does not guarantee every kernel in the
    // graph executes on WebGPU without error — some ops only fail at run() time.
    // Reuse the project's declared WebGPU -> WASM fallback policy for that case.
    if (activeProvider === 'webgpu') {
      console.warn('WebGPU inference failed, retrying on WASM', err);
      setStatus('WebGPU inference failed, retrying on WASM...');
      session = await ort.InferenceSession.create(modelPath, { executionProviders: ['wasm'] });
      activeProvider = 'wasm';
      results = await session.run(feeds);
    } else {
      throw err;
    }
  }
  const elapsedMs = Math.round(performance.now() - start);

  logTensor(`output "${tensorNames.outputImage}"`, results[tensorNames.outputImage]);
  renderOutputToCanvas(results[tensorNames.outputImage]);

  setStatus(`inference complete in ${elapsedMs}ms (provider: ${activeProvider})`);
  btnRun.disabled = false;
}

btnLoad.addEventListener('click', () => {
  loadModel().catch((err) => {
    console.error(err);
    setStatus('ERROR loading model: ' + err.message);
    btnLoad.disabled = false;
  });
});

btnRun.addEventListener('click', () => {
  runDummyInference().catch((err) => {
    console.error(err);
    setStatus('ERROR during inference: ' + err.message);
    btnRun.disabled = false;
  });
});
