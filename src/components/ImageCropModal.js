import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Cropper } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import { X, Check, ZoomIn, ZoomOut, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react';
import OutpaintPanel from './OutpaintPanel';
import useOutpainting from '../hooks/useOutpainting';

// How far outside the image (in source-image pixels) the crop box has been
// dragged on each side. All zero means a normal, fully in-bounds crop.
function calculatePadding(cropper) {
  const state = cropper?.getState?.();
  if (!state || !state.coordinates || !state.imageSize) return null;

  const { coordinates, imageSize, transforms } = state;
  const rotated = Math.abs((transforms?.rotate || 0) % 180) === 90;
  const imageWidth = rotated ? imageSize.height : imageSize.width;
  const imageHeight = rotated ? imageSize.width : imageSize.height;

  return {
    left: Math.max(0, Math.round(-coordinates.left)),
    top: Math.max(0, Math.round(-coordinates.top)),
    right: Math.max(0, Math.round(coordinates.left + coordinates.width - imageWidth)),
    bottom: Math.max(0, Math.round(coordinates.top + coordinates.height - imageHeight)),
  };
}

const hasPadding = (padding) =>
  !!padding && (padding.top > 0 || padding.right > 0 || padding.bottom > 0 || padding.left > 0);

/**
 * ImageCropModal - Full-screen modal with react-advanced-cropper for editing the image.
 * Based on the CodeSandbox reference: react-image-editor-t734x4 by saeedkefayati
 *
 * Features:
 *   - Crop area locked to platform aspect ratio
 *   - Zoom slider
 *   - Rotate (90° increments)
 *   - Flip horizontal / vertical
 *   - Apply / Cancel
 *   - Drag the crop box outside the image to request an AI-expanded background
 *
 * Does NOT include upload or download functionality.
 */
const ImageCropModal = ({ isOpen, imageUrl, platformConfig, onSave, onAiExpandSave, onClose }) => {
  const cropperRef = useRef(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [padding, setPadding] = useState(null);

  const {
    generate: generateOutpaint,
    isGenerating: isOutpainting,
    error: outpaintError,
    statusText: outpaintStatus,
    provider: outpaintProvider,
  } = useOutpainting();

  const aspectRatio = platformConfig.width / platformConfig.height;
  const outOfBounds = hasPadding(padding);

  // The cropper unmounts/remounts on close/reopen (this component doesn't),
  // so drop stale padding immediately rather than waiting for a fresh onReady.
  useEffect(() => {
    if (!isOpen) {
      setPadding(null);
    }
  }, [isOpen]);

  // Fires on every drag/zoom/resize/rotate/flip, and once the cropper is
  // first ready - keeps the AI panel's visibility and numbers live.
  const handleCropperChange = useCallback((cropper) => {
    setPadding(calculatePadding(cropper));
  }, []);

  const handleApply = useCallback(() => {
    const cropper = cropperRef.current;
    if (!cropper || hasPadding(calculatePadding(cropper))) return;

    const canvas = cropper.getCanvas({
      width: platformConfig.width,
      height: platformConfig.height,
    });

    if (canvas) {
      const croppedDataUrl = canvas.toDataURL('image/png');
      onSave(croppedDataUrl);
    }
    onClose();
  }, [onSave, onClose, platformConfig]);

  const handleAIExpand = useCallback(async () => {
    const cropper = cropperRef.current;
    if (!cropper) return;

    const resultDataUrl = await generateOutpaint(imageUrl, calculatePadding(cropper));
    if (resultDataUrl) {
      onAiExpandSave(resultDataUrl);
      onClose();
    }
  }, [generateOutpaint, imageUrl, onAiExpandSave, onClose]);

  const handleRotate = () => {
    const cropper = cropperRef.current;
    if (cropper) {
      cropper.rotateImage(90);
    }
  };

  const handleFlipH = () => {
    const cropper = cropperRef.current;
    if (cropper) {
      cropper.flipImage(true, false);
      setFlipH(!flipH);
    }
  };

  const handleFlipV = () => {
    const cropper = cropperRef.current;
    if (cropper) {
      cropper.flipImage(false, true);
      setFlipV(!flipV);
    }
  };

  const handleZoom = (delta) => {
    const cropper = cropperRef.current;
    if (cropper) {
      cropper.zoomImage(delta);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/90" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 py-3
                      bg-surface-50/95 border-b border-surface-300 backdrop-blur-sm">
        <h3 className="text-sm font-semibold text-white">
          Edit Image — {platformConfig.label} ({platformConfig.width}×{platformConfig.height})
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium
                       text-gray-400 bg-surface-200 rounded-lg hover:text-white
                       hover:bg-surface-300 transition-colors"
          >
            <X size={14} /> Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={outOfBounds}
            title={outOfBounds ? 'Drag the crop box back within the image, or use AI Expand Background below' : undefined}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium
                       text-white bg-accent-light rounded-lg hover:bg-accent transition-colors
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-accent-light"
          >
            <Check size={14} /> Apply
          </button>
        </div>
      </div>

      {/* Cropper Area */}
      <div className="relative flex-1 z-10 overflow-hidden" style={{ background: '#0D1117' }}>
        <Cropper
          ref={cropperRef}
          src={imageUrl}
          imageRestriction="none"
          stencilProps={{
            aspectRatio: aspectRatio,
          }}
          onReady={handleCropperChange}
          onChange={handleCropperChange}
          className="h-full"
          style={{ height: '100%' }}
        />
      </div>

      {/* AI Expand - only relevant once the crop box has left the image */}
      {outOfBounds && (
        <div className="relative z-10 px-6 py-3 bg-surface-50/95 border-t border-surface-300 backdrop-blur-sm">
          <div className="max-w-md mx-auto">
            <OutpaintPanel
              onGenerate={handleAIExpand}
              isGenerating={isOutpainting}
              error={outpaintError}
              statusText={outpaintStatus}
              provider={outpaintProvider}
              padding={padding}
            />
          </div>
        </div>
      )}

      {/* Bottom Toolbar */}
      <div className="relative z-10 flex items-center justify-center gap-6 px-6 py-3
                      bg-surface-50/95 border-t border-surface-300 backdrop-blur-sm">
        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleZoom(0.9)}
            className="p-2 rounded-lg bg-surface-200 text-gray-400 hover:text-white
                       hover:bg-surface-300 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            onClick={() => handleZoom(1.1)}
            className="p-2 rounded-lg bg-surface-200 text-gray-400 hover:text-white
                       hover:bg-surface-300 transition-colors"
            title="Zoom In"
          >
            <ZoomIn size={16} />
          </button>
        </div>

        <div className="w-px h-6 bg-surface-300" />

        {/* Rotate */}
        <button
          onClick={handleRotate}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg
                     bg-surface-200 text-gray-400 hover:text-white hover:bg-surface-300
                     transition-colors"
          title="Rotate 90°"
        >
          <RotateCw size={14} /> Rotate
        </button>

        {/* Flip H */}
        <button
          onClick={handleFlipH}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg
                     transition-colors ${
                       flipH
                         ? 'bg-accent-light/20 text-accent-ice'
                         : 'bg-surface-200 text-gray-400 hover:text-white hover:bg-surface-300'
                     }`}
          title="Flip Horizontal"
        >
          <FlipHorizontal size={14} /> Flip H
        </button>

        {/* Flip V */}
        <button
          onClick={handleFlipV}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg
                     transition-colors ${
                       flipV
                         ? 'bg-accent-light/20 text-accent-ice'
                         : 'bg-surface-200 text-gray-400 hover:text-white hover:bg-surface-300'
                     }`}
          title="Flip Vertical"
        >
          <FlipVertical size={14} /> Flip V
        </button>
      </div>
    </div>
  );
};

export default ImageCropModal;
