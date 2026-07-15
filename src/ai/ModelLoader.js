// Owns the single AI Worker instance. The worker is created lazily on first
// load() call and reused for every subsequent inference - the model is never
// reloaded once it's in memory.

let worker = null;
let configPromise = null;
let loadPromise = null;

const MISSING_MODEL_ERROR = `AI model not found.

Please place the following files inside:
public/models/
- lama_fp32.onnx
- outpaint-config.json`;

function fetchConfig() {
  if (!configPromise) {
    configPromise = fetch('/models/outpaint-config.json')
      .then(async (res) => {
        if (!res.ok) throw new Error(MISSING_MODEL_ERROR);
        
        try {
          const modelRes = await fetch('/models/lama_fp32.onnx', { method: 'HEAD' });
          if (!modelRes.ok && modelRes.status !== 405) {
            throw new Error(MISSING_MODEL_ERROR);
          }
        } catch (err) {
          throw new Error(MISSING_MODEL_ERROR);
        }
        
        return res.json();
      });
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

  loadPromise = fetchConfig()
    .then((config) => {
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
    })
    .catch((err) => {
      // Clear promises so user can retry after placing files
      configPromise = null;
      loadPromise = null;
      
      // If it's our custom error, throw it. Otherwise wrap in generic error.
      if (err.message === MISSING_MODEL_ERROR) {
        throw err;
      }
      throw new Error(`AI initialization failed: ${err.message}`);
    });

  return loadPromise;
}

export function getWorker() {
  return worker;
}

const ModelLoader = { load, getWorker };
export default ModelLoader;
