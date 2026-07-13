import { useState, useCallback } from 'react';
import AIService from '../ai/AIService';
import ModelLoader from '../ai/ModelLoader';

async function loadImageBitmapFromUrl(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return createImageBitmap(blob);
}

/**
 * UI-facing hook for the "AI Expand Background" transformation.
 *
 * The crop workflow (ImageCropModal) lets the user drag the crop box outside
 * the image and derives the exact Top/Right/Bottom/Left padding from that.
 * generate() loads the original image as an ImageBitmap, hands it plus that
 * padding to AIService.generate() (which does the actual high-res
 * compositing), and returns the resulting data URL for the modal to save.
 */
export default function useOutpainting() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [statusText, setStatusText] = useState('');
  const [provider, setProvider] = useState(null);

  // generate(imageUrl, padding) -> Promise<string | null> (a data URL, or
  // null on failure). imageUrl is the original high-res source image.
  const generate = useCallback(async (imageUrl, padding) => {
    setError(null);
    setIsGenerating(true);
    setStatusText('Loading AI Model...');

    let imageBitmap = null;
    try {
      // Cached after the first call - only actually fetches/compiles once.
      const { provider: loadedProvider } = await ModelLoader.load();
      setProvider(loadedProvider);

      imageBitmap = await loadImageBitmapFromUrl(imageUrl);

      setStatusText('Generating Image...');
      return await AIService.generate({ imageBitmap, padding });
    } catch (err) {
      setError(err.message || 'AI Expand failed');
      return null;
    } finally {
      if (imageBitmap) {
        imageBitmap.close();
      }
      setStatusText('');
      setIsGenerating(false);
    }
  }, []);

  return { generate, isGenerating, error, statusText, provider };
}
