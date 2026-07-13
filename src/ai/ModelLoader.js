// Owns the single AI Worker instance. The worker is created lazily on first
// load() call and reused for every subsequent inference - the model is never
// reloaded once it's in memory.

let worker = null;
let configPromise = null;
let loadPromise = null;

function fetchConfig() {
  if (!configPromise) {
    configPromise = fetch('/models/outpaint-config.json').then((res) => res.json());
  }
  return configPromise;
}

function getOrCreateWorker() {
  if (!worker) {
    worker = new Worker(new URL('./ai.worker.js', import.meta.url));
  }
  return worker;
}

// Resolves once the model is loaded (WebGPU or WASM). Safe to call repeatedly;
// the underlying worker message is only sent once.
export function load() {
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = fetchConfig().then((config) => {
    const w = getOrCreateWorker();

    return new Promise((resolve, reject) => {
      const handleMessage = (event) => {
        const { type, provider, error } = event.data;
        if (type === 'MODEL_LOADED') {
          w.removeEventListener('message', handleMessage);
          resolve({ config, provider });
        } else if (type === 'ERROR') {
          w.removeEventListener('message', handleMessage);
          reject(new Error(error));
        }
      };

      w.addEventListener('message', handleMessage);
      w.postMessage({
        type: 'LOAD_MODEL',
        payload: {
          modelPath: `/models/${config.modelFile}`,
          tensorNames: {
            inputImage: config.inputImage,
            inputMask: config.inputMask,
            outputImage: config.outputImage,
          },
        },
      });
    });
  });

  return loadPromise;
}

export function getWorker() {
  return worker;
}

const ModelLoader = { load, getWorker };
export default ModelLoader;
