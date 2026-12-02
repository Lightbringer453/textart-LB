import type { CropSettings } from '../types/editor';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function isValidImageFile(file: File): boolean {
  return ALLOWED_TYPES.includes(file.type);
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Seçili en-boy oranına ve yakınlaşma/kaydırma değerlerine göre kaynak görsel üzerindeki kırpma alanını hesaplar.
 */
export function calculateCropRect(
  imgWidth: number,
  imgHeight: number,
  crop: CropSettings
): CropRect {
  let targetRatio = imgWidth / imgHeight;

  if (crop.aspectPreset === '1:1') targetRatio = 1;
  else if (crop.aspectPreset === '4:3') targetRatio = 4 / 3;
  else if (crop.aspectPreset === '16:9') targetRatio = 16 / 9;
  else if (crop.aspectPreset === '3:4') targetRatio = 3 / 4;

  let baseW = imgWidth;
  let baseH = imgHeight;

  if (imgWidth / imgHeight > targetRatio) {
    baseW = imgHeight * targetRatio;
  } else {
    baseH = imgWidth / targetRatio;
  }

  const zoom = Math.max(1, crop.zoomCrop);
  const sw = baseW / zoom;
  const sh = baseH / zoom;

  const maxOffsetX = (imgWidth - sw) / 2;
  const maxOffsetY = (imgHeight - sh) / 2;

  const centerX = imgWidth / 2 + (crop.offsetX / 50) * maxOffsetX;
  const centerY = imgHeight / 2 + (crop.offsetY / 50) * maxOffsetY;

  const sx = Math.max(0, Math.min(imgWidth - sw, centerX - sw / 2));
  const sy = Math.max(0, Math.min(imgHeight - sh, centerY - sh / 2));

  return { sx, sy, sw, sh };
}

export function calculateTargetGrid(
  croppedWidth: number,
  croppedHeight: number,
  targetCols: number,
  charAspectRatio = 0.55
): { cols: number; rows: number } {
  const aspectRatio = croppedHeight / croppedWidth;
  const cols = Math.max(10, Math.round(targetCols));
  const rows = Math.max(5, Math.round(cols * aspectRatio * charAspectRatio));
  return { cols, rows };
}