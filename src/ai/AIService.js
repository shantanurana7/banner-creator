// Public AI interface. The rest of the app only ever calls AIService.generate() -
// it never touches ONNX, tensors, or the worker directly.
import ModelLoader from './ModelLoader';

const SIZE = 512;
const MAX_EXPANSION_FACTOR = 3;

function highQualityContext(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

// Downscales an arbitrary-size canvas to the model's fixed 512x512 input and
// returns its raw RGBA pixels.
function downscaleToRgba(sourceCanvas) {
  const canvas = new OffscreenCanvas(SIZE, SIZE);
  const ctx = highQualityContext(canvas);
  ctx.drawImage(sourceCanvas, 0, 0, SIZE, SIZE);
  return ctx.getImageData(0, 0, SIZE, SIZE).data;
}

function rgbaToImageTensor(rgba) {
  const pixelCount = SIZE * SIZE;
  const tensorData = new Float32Array(3 * pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const offset = i * 4;
    tensorData[i] = rgba[offset] / 255; // R
    tensorData[pixelCount + i] = rgba[offset + 1] / 255; // G
    tensorData[2 * pixelCount + i] = rgba[offset + 2] / 255; // B
  }
  return tensorData;
}

// White = area to inpaint (hole), black = keep original pixels.
function rgbaToMaskTensor(rgba) {
  const pixelCount = SIZE * SIZE;
  const tensorData = new Float32Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    tensorData[i] = rgba[i * 4] > 127 ? 1 : 0;
  }
  return tensorData;
}

function runOnWorker(worker, payload, transferList) {
  return new Promise((resolve, reject) => {
    const handleMessage = (event) => {
      const { type, rgba, width, height, error } = event.data;
      if (type === 'INFERENCE_DONE') {
        worker.removeEventListener('message', handleMessage);
        resolve({ rgba, width, height });
      } else if (type === 'ERROR') {
        worker.removeEventListener('message', handleMessage);
        reject(new Error(error));
      }
    };

    worker.addEventListener('message', handleMessage);
    worker.postMessage({ type: 'RUN_INFERENCE', payload }, transferList);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// generate({ imageBitmap, padding }) -> Promise<string> (a data URL)
//
// imageBitmap is the original, full-resolution photo. padding is
// { top, right, bottom, left } in that image's own pixels - the empty space
// the user dragged the crop box into. The model only ever sees a downscaled
// 512x512 view; the original pixels are stamped back at full resolution
// afterwards so the subject never passes through the model's blur.
async function generate({ imageBitmap, padding }) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = padding || {};
  const originalWidth = imageBitmap.width;
  const originalHeight = imageBitmap.height;
  const targetWidth = originalWidth + left + right;
  const targetHeight = originalHeight + top + bottom;

  if (targetWidth > originalWidth * MAX_EXPANSION_FACTOR || targetHeight > originalHeight * MAX_EXPANSION_FACTOR) {
    throw new Error('Expansion too large, please reduce crop area');
  }

  await ModelLoader.load();
  const worker = ModelLoader.getWorker();

  // Full-resolution composite: the original image stamped at its offset
  // inside the expanded canvas. Everything else is empty (the hole).
  const compositeCanvas = new OffscreenCanvas(targetWidth, targetHeight);
  compositeCanvas.getContext('2d').drawImage(imageBitmap, left, top);

  // Full-resolution mask at the same offset: white = new area to fill in.
  const maskCanvas = new OffscreenCanvas(targetWidth, targetHeight);
  const maskCtx = maskCanvas.getContext('2d');
  maskCtx.fillStyle = '#ffffff';
  maskCtx.fillRect(0, 0, targetWidth, targetHeight);
  maskCtx.fillStyle = '#000000';
  maskCtx.fillRect(left, top, originalWidth, originalHeight);

  const imageData = rgbaToImageTensor(downscaleToRgba(compositeCanvas));
  const maskData = rgbaToMaskTensor(downscaleToRgba(maskCanvas));

  let result = await runOnWorker(
    worker,
    { imageData, maskData, width: SIZE, height: SIZE },
    [imageData.buffer, maskData.buffer]
  );

  const aiImageData = new ImageData(result.rgba, result.width, result.height);
  result = null;
  const aiBitmap = await createImageBitmap(aiImageData);

  // Upscale the AI-generated 512x512 background to the full expanded canvas.
  const finalCanvas = new OffscreenCanvas(targetWidth, targetHeight);
  const finalCtx = highQualityContext(finalCanvas);
  finalCtx.drawImage(aiBitmap, 0, 0, targetWidth, targetHeight);
  aiBitmap.close();

  // Critical step: stamp the original, full-resolution image back over its
  // exact position. The subject keeps 100% of its original pixels - only
  // the padded borders show the (upscaled) AI background.
  finalCtx.drawImage(imageBitmap, left, top);

  const finalBlob = await finalCanvas.convertToBlob({ type: 'image/png' });
  return blobToDataUrl(finalBlob);
}

const AIService = { generate };
export default AIService;
