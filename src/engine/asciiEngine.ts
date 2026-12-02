import type { ArtCell, ArtGridResult, ArtSettings } from '../types/editor';
import type { ProcessedImageGrid } from './imageProcessor';

export const ASCII_PRESETS: { name: string; chars: string }[] = [
  { name: 'Standart', chars: '@#$%&8BMW*+=-:. ' },
  { name: 'Yüksek Detay', chars: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ' },
  { name: 'Bloklar', chars: '█▓▒░ ' },
  { name: 'Minimal', chars: '#+:. ' },
  { name: 'Matrix / Kod', chars: '01{}[]<>/*+-=. ' },
];

/**
 * Piksel matrisini parlaklık ve yoğunluk ayarlarına göre ASCII karakter matrisine dönüştürür.
 * Not: Varsayılan olarak koyu arka plan üzerinde parlak karakterler daha görünür olduğu için
 * yüksek parlaklık (255) yoğun karakterlere (@, #), düşük parlaklık (0) boşluğa eşlenir.
 */
export function generateAsciiGrid(
  grid: ProcessedImageGrid,
  settings: ArtSettings
): ArtGridResult {
  const rawCharset = settings.customCharset.length > 0 ? settings.customCharset : '@#+-:. ';
  // Soldan sağa: Yoğun karakterden -> Seyrek karaktere (boşluk) sıralı kabul edilir.
  // Parlak piksellerin (luminance -> 255) yoğun karakter alması için diziyi ters çeviriyoruz:
  const orderedChars = rawCharset.split('').reverse();
  const maxIndex = orderedChars.length - 1;

  // Karakter yoğunluğu eğrisi (1.0 nötr, >1 daha dolgun, <1 daha seyrek)
  const densityExponent = 1 / Math.max(0.2, settings.characterDensity);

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

      rowCells.push({
        char: orderedChars[charIndex],
        r: pixel.r,
        g: pixel.g,
        b: pixel.b,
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