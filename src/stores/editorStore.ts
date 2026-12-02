import { create } from 'zustand';
import type {
  EditorState,
  ImageAdjustments,
  ArtSettings,
  ExportSettings,
  CropSettings,
} from '../types/editor';

const DEFAULT_CROP: CropSettings = {
  aspectPreset: 'original',
  zoomCrop: 1.0,
  offsetX: 0,
  offsetY: 0,
};

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  gamma: 1.0,
  saturation: 0,
  invert: false,
  grayscale: false,
};

const DEFAULT_SETTINGS: ArtSettings = {
  mode: 'ascii',
  resolution: 120,
  characterDensity: 1.0,
  fontSize: 10,
  letterSpacing: 0,
  fontFamily: 'mono',
  backgroundColor: '#09090b',
  characterColor: '#e4e4e7',
  useOriginalColor: false,
  customCharset: '@#$%&8BMW*+=-:. ',
  customText: 'TEXTART STUDIO ',
  customSymbols: '█▓◆●▲■★◇○△□☆· ',
  textMinScale: 0.25,
  colorPalette: 'original',
  colorIntensity: 1.2,
};

const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  scale: 2,
  transparentBg: false,
};

export const useEditorStore = create<EditorState>((set) => ({
  imageSrc: null,
  imageDimensions: null,
  crop: { ...DEFAULT_CROP },
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  settings: { ...DEFAULT_SETTINGS },
  exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
  zoom: 1,

  setImage: (src, dimensions = null) =>
    set({
      imageSrc: src,
      imageDimensions: dimensions,
      crop: { ...DEFAULT_CROP },
      zoom: 1,
    }),

  updateCrop: (partial) =>
    set((state) => ({
      crop: { ...state.crop, ...partial },
    })),

  updateAdjustments: (partial) =>
    set((state) => ({
      adjustments: { ...state.adjustments, ...partial },
    })),

  updateSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),

  updateExportSettings: (partial) =>
    set((state) => ({
      exportSettings: { ...state.exportSettings, ...partial },
    })),

  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),

  resetAll: () =>
    set({
      crop: { ...DEFAULT_CROP },
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      settings: { ...DEFAULT_SETTINGS },
      exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
      zoom: 1,
    }),
}));