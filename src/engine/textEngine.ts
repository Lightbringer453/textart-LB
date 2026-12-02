import type { ArtCell, ArtGridResult, ArtSettings } from '../types/editor';
import type { ProcessedImageGrid } from './imageProcessor';

/**
 * Kullanıcının girdiği metni ızgara boyunca tekrarlayarak yerleştirir.
 * Her harfin boyutu (scale) ve parlaklık yoğunluğu (opacity) altındaki pikselin
 * ışık şiddetine (luminance) göre modüle edilir.
 */
export function generateTextPortraitGrid(
  grid: ProcessedImageGrid,
  settings: ArtSettings
): ArtGridResult {
  // Boş metin girilirse varsayılan kelimeye düş
  const rawText = settings.customText.trim().length > 0 ? settings.customText : 'TEXTART ';
  // Kelimeler birbirine yapışmasın diye sonuna boşluk ekle (eğer yoksa)
  const phrase = rawText.endsWith(' ') ? rawText : `${rawText} `;
  const phraseLen = phrase.length;

  const densityExponent = 1 / Math.max(0.2, settings.characterDensity);
  const minScale = settings.textMinScale;

  const cells: ArtCell[][] = [];
  let charPointer = 0;

  for (let y = 0; y < grid.rows; y++) {
    const rowCells: ArtCell[] = [];
    for (let x = 0; x < grid.cols; x++) {
      const pixel = grid.pixels[y][x];
      const char = phrase[charPointer % phraseLen];
      charPointer++;

      // Normalize parlaklık (0.0 - 1.0)
      const normLum = Math.pow(pixel.luminance / 255, densityExponent);

      // Çok karanlık alanlarda karakteri gizle veya minimum boyuta çek
      const scale = normLum < 0.06 ? 0 : minScale + normLum * (1.15 - minScale);
      const opacity = normLum < 0.06 ? 0 : Math.min(1, 0.2 + normLum * 0.9);

      rowCells.push({
        char,
        r: pixel.r,
        g: pixel.g,
        b: pixel.b,
        scale,
        opacity,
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