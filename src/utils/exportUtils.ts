import type { ArtGridResult, ArtSettings, ExportSettings, FontFamilyOption } from '../types/editor';
import { renderArtToCanvas } from '../engine/canvasRenderer';

const HTML_FONT_MAP: Record<FontFamilyOption, string> = {
  mono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
  sans: "'Inter', 'Segoe UI', Arial, sans-serif",
  serif: "'Georgia', 'Times New Roman', serif",
  display: "'Impact', 'Arial Black', sans-serif",
};

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(char: string): string {
  switch (char) {
    case '&':
      return '&amp;';
    case '<':
      return '&lt;';
    case '>':
      return '&gt;';
    case '"':
      return '&quot;';
    case "'":
      return '&#39;';
    case ' ':
      return '&nbsp;';
    default:
      return char;
  }
}

/**
 * 1. Yüksek Çözünürlüklü PNG İndirme (1x, 2x, 3x ve Şeffaf Arka Plan destekli)
 */
export function exportAsPng(
  artGrid: ArtGridResult,
  settings: ArtSettings,
  exportSettings: ExportSettings
): Promise<void> {
  return new Promise((resolve, reject) => {
    const offscreenCanvas = document.createElement('canvas');
    const scaledSettings: ArtSettings = {
      ...settings,
      fontSize: settings.fontSize * exportSettings.scale,
      letterSpacing: settings.letterSpacing * exportSettings.scale,
    };

    renderArtToCanvas(
      offscreenCanvas,
      artGrid,
      scaledSettings,
      exportSettings.transparentBg
    );

    offscreenCanvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('PNG çıktısı oluşturulamadı.'));
        return;
      }
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      triggerBlobDownload(blob, `textart-${settings.mode}-${timestamp}.png`);
      resolve();
    }, 'image/png');
  });
}

/**
 * 2. Düz Metin (TXT) İndirme
 */
export function exportAsTxt(artGrid: ArtGridResult, settings: ArtSettings): void {
  const lines = artGrid.cells.map((row) =>
    row.map((cell) => (cell.scale === 0 ? ' ' : cell.char)).join('')
  );
  const content = lines.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  triggerBlobDownload(blob, `textart-${settings.mode}-${timestamp}.txt`);
}

/**
 * 3. Bağımsız Renkli HTML Dosyası İndirme
 */
export function exportAsHtml(artGrid: ArtGridResult, settings: ArtSettings): void {
  const fontFamily = HTML_FONT_MAP[settings.fontFamily] || HTML_FONT_MAP.mono;
  const useOriginalColor = settings.useOriginalColor || settings.mode === 'color';
  const lineHeight = settings.mode === 'symbol' ? 1.1 : 1.15;

  const rowsHtml = artGrid.cells
    .map((row) => {
      const spans = row
        .map((cell) => {
          if (cell.char === ' ' || cell.scale === 0) {
            return '<span>&nbsp;</span>';
          }

          const color = useOriginalColor
            ? `rgb(${cell.r},${cell.g},${cell.b})`
            : settings.characterColor;

          const styles: string[] = [`color:${color}`];

          if (cell.scale && cell.scale !== 1) {
            styles.push(`font-size:${(settings.fontSize * cell.scale).toFixed(1)}px`);
          }
          if (cell.opacity !== undefined && cell.opacity < 1) {
            styles.push(`opacity:${cell.opacity.toFixed(2)}`);
          }

          return `<span style="${styles.join(';')}">${escapeHtml(cell.char)}</span>`;
        })
        .join('');
      return `<div class="row">${spans}</div>`;
    })
    .join('\n');

  const htmlDocument = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TextArt Studio - ${settings.mode.toUpperCase()} Export</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: ${settings.backgroundColor};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 24px;
      overflow: auto;
    }
    .art-container {
      font-family: ${fontFamily};
      font-size: ${settings.fontSize}px;
      font-weight: bold;
      letter-spacing: ${settings.letterSpacing}px;
      line-height: ${lineHeight};
      white-space: pre;
      user-select: all;
    }
    .row {
      display: block;
      height: ${Math.ceil(settings.fontSize * lineHeight)}px;
    }
  </style>
</head>
<body>
  <div class="art-container">
${rowsHtml}
  </div>
</body>
</html>`;

  const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  triggerBlobDownload(blob, `textart-${settings.mode}-${timestamp}.html`);
}