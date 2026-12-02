import type { ArtCell, ArtGridResult, ArtSettings } from '../types/editor';
import type { ProcessedImageGrid } from './imageProcessor';

export const SYMBOL_PRESETS: { name: string; symbols: string }[] = [
  { name: 'Geometrik', symbols: '◆●▲■★◇○△□☆· ' },
  { name: 'Daireler', symbols: '●◉◎○◌· ' },
  { name: 'Kare & Piksel', symbols: '█▓▒░▪▫· ' },
  { name: 'Yıldız & Parıltı', symbols: '★✦✧✩✫✬✭· ' },
  { name: 'İskambil', symbols: '♠♣♥♦♤♧♡♢· ' },
];

/**
 * Emoji ve çok baytlı Unicode sembolleri doğru bölmek için Array.from kullanır.
 * Yoğunluk sırası: Sol (Yoğun/Dolu sembol) -> Sağ (Seyrek/Boşluk).
 */
export function generateSymbolGrid(
  grid: ProcessedImageGrid,
  settings: ArtSettings
): ArtGridResult {
  const symbolArray = Array.from(
    settings.customSymbols.length > 0 ? settings.customSymbols : '◆◇▲△●○■□★☆· '
  );
  const orderedSymbols = symbolArray.reverse();
  const maxIndex = orderedSymbols.length - 1;

  const densityExponent = 1 / Math.max(0.2, settings.characterDensity);
  const cells: ArtCell[][] = [];

  for (let y = 0; y < grid.rows; y++) {
    const rowCells: ArtCell[] = [];
    for (let x = 0; x < grid.cols; x++) {
      const pixel = grid.pixels[y][x];
      const normLum = Math.pow(pixel.luminance / 255, densityExponent);
      const index = Math.min(
        maxIndex,
        Math.max(0, Math.round(normLum * maxIndex))
      );

      rowCells.push({
        char: orderedSymbols[index],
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