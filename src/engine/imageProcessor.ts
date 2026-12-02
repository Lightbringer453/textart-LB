import type { CropSettings, ImageAdjustments } from '../types/editor';
import { calculateLuminance, clampByte } from './brightnessAnalyzer';
import { calculateCropRect, calculateTargetGrid } from '../utils/imageUtils';

export interface ProcessedPixel {
  r: number;
  g: number;
  b: number;
  a: number;
  luminance: number;
}

export interface ProcessedImageGrid {
  cols: number;
  rows: number;
  pixels: ProcessedPixel[][];
}

/**
 * HTMLImageElement üzerinden kırpılmış ve hedef ızgara boyutuna küçültülmüş ham RGBA buffer çıkarır.
 * Bu buffer Transferable olarak Web Worker'a sıfır kopyalama maliyetiyle gönderilebilir.
 */
export function extractSampledImageData(
  img: HTMLImageElement,
  targetCols: number,
  crop: CropSettings,
  charAspectRatio = 0.55
): { cols: number; rows: number; buffer: Uint8ClampedArray } {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const rect = calculateCropRect(natW, natH, crop);

  const { cols, rows } = calculateTargetGrid(
    rect.sw,
    rect.sh,
    targetCols,
    charAspectRatio
  );

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context başlatılamadı.');
  }

  ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, cols, rows);
  const imageData = ctx.getImageData(0, 0, cols, rows);

  return {
    cols,
    rows,
    buffer: imageData.data,
  };
}

/**
 * DOM bağımsız saf piksel matrisi oluşturucu (Web Worker içinde doğrudan çalışabilir).
 */
export function processBufferToGrid(
  buffer: Uint8ClampedArray,
  cols: number,
  rows: number,
  adjustments: ImageAdjustments
): ProcessedImageGrid {
  const brightnessOffset = (adjustments.brightness / 100) * 255;
  const contrastFactor =
    (259 * (adjustments.contrast + 255)) / (255 * (259 - adjustments.contrast));
  const gammaCorrection = 1 / Math.max(0.1, adjustments.gamma);
  const satFactor = 1 + adjustments.saturation / 100;

  const pixels: ProcessedPixel[][] = [];

  for (let y = 0; y < rows; y++) {
    const rowPixels: ProcessedPixel[] = [];
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      let r = buffer[idx];
      let g = buffer[idx + 1];
      let b = buffer[idx + 2];
      const a = buffer[idx + 3];

      r += brightnessOffset;
      g += brightnessOffset;
      b += brightnessOffset;

      r = contrastFactor * (r - 128) + 128;
      g = contrastFactor * (g - 128) + 128;
      b = contrastFactor * (b - 128) + 128;

      r = 255 * Math.pow(Math.max(0, r) / 255, gammaCorrection);
      g = 255 * Math.pow(Math.max(0, g) / 255, gammaCorrection);
      b = 255 * Math.pow(Math.max(0, b) / 255, gammaCorrection);

      const gray = calculateLuminance(r, g, b);
      if (adjustments.grayscale) {
        r = gray;
        g = gray;
        b = gray;
      } else if (adjustments.saturation !== 0) {
        r = gray + satFactor * (r - gray);
        g = gray + satFactor * (g - gray);
        b = gray + satFactor * (b - gray);
      }

      if (adjustments.invert) {
        r = 255 - r;
        g = 255 - g;
        b = 255 - b;
      }

      const finalR = clampByte(r);
      const finalG = clampByte(g);
      const finalB = clampByte(b);
      const luminance = calculateLuminance(finalR, finalG, finalB);

      rowPixels.push({
        r: finalR,
        g: finalG,
        b: finalB,
        a,
        luminance,
      });
    }
    pixels.push(rowPixels);
  }

  return { cols, rows, pixels };
}