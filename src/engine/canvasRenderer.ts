import type { ArtGridResult, ArtSettings, FontFamilyOption } from '../types/editor';

const FONT_MAP: Record<FontFamilyOption, string> = {
  mono: '"JetBrains Mono", "Fira Code", "Consolas", monospace',
  sans: '"Inter", "Segoe UI", Arial, sans-serif',
  serif: '"Georgia", "Times New Roman", serif',
  display: '"Impact", "Arial Black", sans-serif',
};

/**
 * Üretilen karakter/metin/sembol matrisini gerçek font ölçüleriyle Canvas üzerine çizer.
 */
export function renderArtToCanvas(
  canvas: HTMLCanvasElement,
  artGrid: ArtGridResult,
  settings: ArtSettings,
  transparentBg = false
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const baseFontSize = settings.fontSize;
  const fontFamily = FONT_MAP[settings.fontFamily] || FONT_MAP.mono;
  ctx.font = `bold ${baseFontSize}px ${fontFamily}`;

  // Sembol modunda karakterler kareye daha yakındır, diğer modlarda 'M' genişliği referans alınır
  const referenceChar = settings.mode === 'symbol' ? '◆' : 'M';
  const metrics = ctx.measureText(referenceChar);
  const charWidth = Math.max(4, metrics.width + settings.letterSpacing);
  const lineHeight =
    settings.mode === 'symbol'
      ? Math.max(6, baseFontSize * 1.1)
      : Math.max(6, baseFontSize * 1.15);

  const totalWidth = Math.ceil(artGrid.cols * charWidth);
  const totalHeight = Math.ceil(artGrid.rows * lineHeight);

  canvas.width = totalWidth;
  canvas.height = totalHeight;

  if (!transparentBg) {
    ctx.fillStyle = settings.backgroundColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  } else {
    ctx.clearRect(0, 0, totalWidth, totalHeight);
  }

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const defaultColor = settings.characterColor;
  const useOriginalColor = settings.useOriginalColor || settings.mode === 'color';

  for (let y = 0; y < artGrid.rows; y++) {
    const centerY = y * lineHeight + lineHeight / 2;
    for (let x = 0; x < artGrid.cols; x++) {
      const cell = artGrid.cells[y][x];
      if (cell.char === ' ' || cell.scale === 0) continue;

      const centerX = x * charWidth + charWidth / 2;
      const cellScale = cell.scale ?? 1;
      const cellOpacity = cell.opacity ?? 1;

      ctx.globalAlpha = cellOpacity;

      if (useOriginalColor) {
        ctx.fillStyle = `rgb(${cell.r}, ${cell.g}, ${cell.b})`;
      } else {
        ctx.fillStyle = defaultColor;
      }

      if (cellScale !== 1) {
        const scaledSize = Math.max(2, baseFontSize * cellScale);
        ctx.font = `bold ${scaledSize}px ${fontFamily}`;
      } else {
        ctx.font = `bold ${baseFontSize}px ${fontFamily}`;
      }

      ctx.fillText(cell.char, centerX, centerY);
    }
  }

  ctx.globalAlpha = 1;
}