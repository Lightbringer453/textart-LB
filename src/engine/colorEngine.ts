import type { ArtCell, ArtGridResult, ArtSettings, ColorPaletteId } from '../types/editor';
import type { ProcessedImageGrid } from './imageProcessor';
import { clampByte } from './brightnessAnalyzer';

export interface PaletteDefinition {
  id: ColorPaletteId;
  name: string;
  colors: [number, number, number][]; // RGB üçlüleri
  suggestedBg: string;
}

export const COLOR_PALETTES: PaletteDefinition[] = [
  {
    id: 'original',
    name: 'Orijinal RGB',
    colors: [],
    suggestedBg: '#09090b',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    colors: [
      [13, 2, 33],
      [84, 13, 110],
      [255, 0, 127],
      [0, 240, 255],
      [254, 228, 64],
    ],
    suggestedBg: '#090114',
  },
  {
    id: 'matrix',
    name: 'Matrix Terminal',
    colors: [
      [0, 25, 8],
      [0, 85, 25],
      [0, 165, 50],
      [35, 230, 85],
      [180, 255, 195],
    ],
    suggestedBg: '#020a04',
  },
  {
    id: 'amber',
    name: 'Amber CRT',
    colors: [
      [35, 15, 0],
      [110, 48, 0],
      [195, 95, 0],
      [255, 165, 15],
      [255, 225, 130],
    ],
    suggestedBg: '#0d0600',
  },
  {
    id: 'synthwave',
    name: 'Synthwave 80s',
    colors: [
      [26, 11, 46],
      [114, 9, 183],
      [247, 37, 133],
      [76, 201, 240],
      [255, 255, 255],
    ],
    suggestedBg: '#100621',
  },
  {
    id: 'gameboy',
    name: 'Retro Handheld',
    colors: [
      [15, 56, 15],
      [48, 98, 48],
      [139, 172, 15],
      [155, 188, 15],
    ],
    suggestedBg: '#0f380f',
  },
  {
    id: 'sepia',
    name: 'Nostaljik Sepya',
    colors: [
      [38, 24, 14],
      [94, 62, 38],
      [156, 114, 76],
      [212, 175, 132],
      [247, 232, 208],
    ],
    suggestedBg: '#170f09',
  },
];

function findNearestPaletteColor(
  r: number,
  g: number,
  b: number,
  palette: [number, number, number][]
): [number, number, number] {
  let minDist = Infinity;
  let best = palette[0];

  for (let i = 0; i < palette.length; i++) {
    const [pr, pg, pb] = palette[i];
    // İnsan gözü duyarlılığına ağırlıklı RGB mesafesi
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const dist = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (dist < minDist) {
      minDist = dist;
      best = palette[i];
    }
  }
  return best;
}

/**
 * Fotoğrafı renkli karakter sanatına dönüştürür.
 * Orijinal RGB renklerini koruyabilir veya seçilen sanatsal palete eşleyebilir.
 */
export function generateColorArtGrid(
  grid: ProcessedImageGrid,
  settings: ArtSettings
): ArtGridResult {
  const rawCharset = settings.customCharset.length > 0 ? settings.customCharset : '@#%&*+=-:. ';
  const orderedChars = rawCharset.split('').reverse();
  const maxIndex = orderedChars.length - 1;

  const densityExponent = 1 / Math.max(0.2, settings.characterDensity);
  const intensity = settings.colorIntensity;

  const selectedPalette = COLOR_PALETTES.find((p) => p.id === settings.colorPalette);
  const paletteColors = selectedPalette?.colors ?? [];

  const cells: ArtCell[][] = [];

  for (let y = 0; y < grid.rows; y++) {
    const rowCells: ArtCell[] = [];
    for (let x = 0; x < grid.cols; x++) {
      const pixel = grid.pixels[y][x];
      const normalizedLum = Math.pow(pixel.luminance / 255, densityExponent);
      const charIndex = Math.min(
        maxIndex,
        Math.max(0, Math.round(normalizedLum * maxIndex))
      );

      // Renk canlılığı (intensity) uygula
      const lum = pixel.luminance;
      let r = clampByte(lum + (pixel.r - lum) * intensity);
      let g = clampByte(lum + (pixel.g - lum) * intensity);
      let b = clampByte(lum + (pixel.b - lum) * intensity);

      // Eğer özel palet seçiliyse en yakın palet rengine dönüştür
      if (paletteColors.length > 0) {
        [r, g, b] = findNearestPaletteColor(r, g, b, paletteColors);
      }

      rowCells.push({
        char: orderedChars[charIndex],
        r,
        g,
        b,
      });
    }
    cells.push(rowCells);
  }

  return {
    cols: grid.cols,
    rows: grid.rows,
    cells,
  };
}