import React from 'react';
import { Sparkles, AlertCircle, Loader2, Zap, Cpu } from 'lucide-react';

/**
 * Small badge showing which ONNX Runtime execution provider is active.
 * Reflects the provider chosen when the model was loaded (see useOutpainting).
 */
const ProviderBadge = ({ provider }) => {
  if (!provider) return null;
  const isGpu = provider === 'webgpu';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
        isGpu ? 'bg-accent-light/20 text-accent-ice' : 'bg-surface-300 text-gray-400'
      }`}
      title={`ONNX Runtime provider: ${provider}`}
    >
      {isGpu ? <Zap size={10} /> : <Cpu size={10} />}
      {isGpu ? 'GPU' : 'WASM'}
    </span>
  );
};

// Shows which sides the user dragged out of bounds and by how much.
const PaddingSummary = ({ padding }) => {
  if (!padding) return null;
  const sides = [
    ['Top', padding.top],
    ['Right', padding.right],
    ['Bottom', padding.bottom],
    ['Left', padding.left],
  ].filter(([, value]) => value > 0);

  if (!sides.length) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {sides.map(([label, value]) => (
        <span
          key={label}
          className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-300 text-gray-300"
        >
          {label} +{Math.round(value)}px
        </span>
      ))}
    </div>
  );
};

/**
 * AI Expand panel shown inside the crop workflow (ImageCropModal) once the
 * user has dragged the crop box outside the image bounds. Not relevant, and
 * not rendered, while the crop box stays within the image.
 */
const OutpaintPanel = ({ onGenerate, isGenerating, error, statusText, provider, padding }) => (
  <div className="glass rounded-xl p-4 space-y-3 animate-fade-in">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Sparkles size={14} className="text-accent-ice" />
        <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
          AI Expand Background
        </span>
      </div>
      <ProviderBadge provider={provider} />
    </div>

    <p className="text-[10px] text-gray-500 leading-tight">
      You've dragged the crop box outside the photo. AI Expand generates a matching
      background for the empty edges below, then replaces the current image with it.
    </p>

    <PaddingSummary padding={padding} />

    <button
      onClick={onGenerate}
      disabled={isGenerating}
      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium
                 text-white bg-accent-light rounded-xl hover:bg-accent
                 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isGenerating ? (
        <>
          <Loader2 size={14} className="animate-spin" />
          {statusText || 'Working...'}
        </>
      ) : (
        <>
          <Sparkles size={14} />
          AI Expand Background
        </>
      )}
    </button>

    {error && (
      <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-600/10 border border-red-600/20">
        <AlertCircle size={12} className="mt-0.5 flex-shrink-0 text-red-400" />
        <span className="text-[11px] text-red-400">{error}</span>
      </div>
    )}
  </div>
);

export default OutpaintPanel;
