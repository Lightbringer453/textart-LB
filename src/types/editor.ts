export type ArtMode = 'ascii' | 'text' | 'symbol' | 'color';

export type FontFamilyOption = 'mono' | 'sans' | 'serif' | 'display';

export type ColorPaletteId =
  | 'original'
  | 'cyberpunk'
  | 'matrix'
  | 'amber'
  | 'synthwave'
  | 'gameboy'
  | 'sepia';

export type AspectCropPreset = 'original' | '1:1' | '4:3' | '16:9' | '3:4';

export interface CropSettings {
  aspectPreset: AspectCropPreset;
  zoomCrop: number; // 1.0 - 2.5 arası merkeze yakınlaşma kırpması
  offsetX: number;  // -50 ile +50 arası yatay kaydırma (%)
  offsetY: number;  // -50 ile +50 arası dikey kaydırma (%)
}

export interface ImageAdjustments {
  brightness: number; // -100 ile +100 arası
  contrast: number;   // -100 ile +100 arası
  gamma: number;      // 0.1 ile 3.0 arası
  saturation: number; // -100 ile +100 arası
  invert: boolean;
  grayscale: boolean;
}

export interface ArtSettings {
  mode: ArtMode;
  resolution: number;        // Yatay karakter sayısı
  characterDensity: number;  // 0.2 - 2.0
  fontSize: number;          // px cinsinden
  letterSpacing: number;     // px cinsinden
  fontFamily: FontFamilyOption;
  backgroundColor: string;
  characterColor: string;
  useOriginalColor: boolean;
  customCharset: string;
  customText: string;
  customSymbols: string;
  textMinScale: number;
  colorPalette: ColorPaletteId;
  colorIntensity: number;    // 0.5 - 2.0
}

export interface ExportSettings {
  scale: 1 | 2 | 3;
  transparentBg: boolean;
}

export interface ArtCell {
  char: string;
  r: number;
  g: number;
  b: number;
  scale?: number;
  opacity?: number;
}

export interface ArtGridResult {
  cols: number;
  rows: number;
  cells: ArtCell[][];
}

export interface EditorState {
  imageSrc: string | null;
  imageDimensions: { width: number; height: number } | null;
  crop: CropSettings;
  adjustments: ImageAdjustments;
  settings: ArtSettings;
  exportSettings: ExportSettings;
  zoom: number;

  setImage: (src: string | null, dimensions?: { width: number; height: number } | null) => void;
  updateCrop: (partial: Partial<CropSettings>) => void;
  updateAdjustments: (partial: Partial<ImageAdjustments>) => void;
  updateSettings: (partial: Partial<ArtSettings>) => void;
  updateExportSettings: (partial: Partial<ExportSettings>) => void;
  setZoom: (zoom: number) => void;
  resetAll: () => void;
}