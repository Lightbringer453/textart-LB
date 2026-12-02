/**
 * ITU-R BT.601 standardına göre algılanan parlaklığı (0 - 255) hesaplar.
 */
export function calculateLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}