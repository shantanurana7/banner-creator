// ─── ECOMMS BANNER — CONSTANTS & CONFIG ──────────────────────────────────────
// Self-contained. No external project dependencies.

export const ECOMMS_CONFIG = {
  width: 600,
  height: 250,
  fonts: {
    title: 'CondeSansBold',
    subtitle: 'UniversLTStd',
    subtitleBold: 'UniversLTStdBold',
  },
  fontColors: ['#FFFFFF', '#ACEAFF'],
  textSettings: {
    title: { size: 48, minSize: 24, maxSize: 80, wrapWidthFraction: 0.80 },
    subtitle: { size: 16, minSize: 10, maxSize: 40, wrapWidthFraction: 0.80 },
  },
  logo: {
    paths: {
      white: '/assets/KPMG_white_logo.svg',
      blue: '/assets/KPMG_blue_logo.svg',
    },
    defaultColor: 'white',
    width: 80,
    estimatedHeight: 22, // approx height for layout calculations
    x: 30,
    y: 30,
  },
  swoosh: {
    sampleBandSize: 30,
    opaqueFraction: 0.6,
    defaultSide: 'left',
    width: { default: 120, min: 100, max: 150 },
    height: { default: 80, min: 50, max: 100 },
  },
  draftStamp: {
    width: 150,
    height: 70,
    bgColor: '#FEFCBF',
    textColor: '#EF4444',
    text: 'Draft Version',
    fontSize: 16,
    fontFamily: 'Inter, Arial, sans-serif',
    padding: 15,
    cornerRadius: 6,
  },
  grid: {
    density: 15,
    color: 'rgba(255, 255, 255, 0.3)',
    lineWidth: 1,
  },
  windowMotifDefaults: {
    initialWidthFraction: 0.4,
    initialHeightFraction: 0.5,
    minCoverFraction: 0.10,
    aspectRatio: '7:10',
    defaultGradient: 'dark',
  },
};

export const MOTIF_GRADIENTS = {
  dark:        { label: 'Dark Blue',   from: '#0c233c', to: '#00338d', opacity: 0.8 },
  medium:      { label: 'Medium Blue', from: '#00338d', to: '#1e49e2', opacity: 0.8 },
  light:       { label: 'Light Blue',  from: '#1e49e2', to: '#00b8f5', opacity: 0.8 },
  solidDark:   { label: 'Solid Dark',  from: '#00338d', to: '#00338d', opacity: 0.8 },
  solidMedium: { label: 'Solid Med',   from: '#1e49e2', to: '#1e49e2', opacity: 0.8 },
  solidLight:  { label: 'Solid Light', from: '#00b8f5', to: '#00b8f5', opacity: 0.8 },
};

export const createDefaultTextElements = () => {
  const ts = ECOMMS_CONFIG.textSettings;
  const { x: logoX, y: logoY, estimatedHeight: logoH } = ECOMMS_CONFIG.logo;
  const anchorX = logoX;
  const maxWrap = ECOMMS_CONFIG.width - anchorX - 20;

  // Title: baseline = logo bottom + one logo-height gap + font ascent
  const titleY = logoY + logoH + logoH + ts.title.size * 0.8;
  // Subtitle: baseline = title baseline + title descender + one logo-height gap + subtitle ascent
  const titleBottom = titleY + ts.title.size * 0.25;
  const subtitleY = titleBottom + logoH + ts.subtitle.size * 0.8;

  const titleWrap = Math.min(ECOMMS_CONFIG.width * ts.title.wrapWidthFraction, maxWrap);
  const subWrap   = Math.min(ECOMMS_CONFIG.width * ts.subtitle.wrapWidthFraction, maxWrap);

  return [
    {
      id: 'title1', text: 'Title 1',
      x: anchorX, y: titleY,
      size: ts.title.size, minSize: ts.title.minSize, maxSize: ts.title.maxSize,
      color: '#FFFFFF', isTitle: true, maxLength: 60, font: ECOMMS_CONFIG.fonts.title,
      isBold: true, wrapWidth: titleWrap, textAlign: 'left',
    },
    {
      id: 'subtitle1', text: 'Subtitle 1',
      x: anchorX, y: subtitleY,
      size: ts.subtitle.size, minSize: ts.subtitle.minSize, maxSize: ts.subtitle.maxSize,
      color: '#FFFFFF', isTitle: false, maxLength: 90, font: ECOMMS_CONFIG.fonts.subtitle,
      isBold: false, wrapWidth: subWrap, textAlign: 'left',
    },
  ];
};

export const DEFAULT_EDITOR_STATE = {
  textElements: null, // initialized lazily via createDefaultTextElements()
  cropState: { zoom: 1, panX: 0, panY: 0 },
  motifState: {
    enabled: false,
    gradientKey: 'dark',
    gradientOpacity: MOTIF_GRADIENTS.dark.opacity,
    windowRatio: '7:10',
    contrast: 100,
    saturation: 100,
    window: {
      x: ECOMMS_CONFIG.width * 0.1,
      y: 25,
      width: 140,
      height: 200,
    },
  },
  swooshState: {
    enabled: false,
    side: 'left',
    opacity: 1,
    width: 120,
    height: 80,
    offsetY: ECOMMS_CONFIG.height * 0.2,
  },
  gridVisible: false,
  draftStamp: false,
  onlyImage: false,
  logoColor: 'white',
};
