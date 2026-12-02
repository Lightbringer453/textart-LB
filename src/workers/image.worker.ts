import type { ArtGridResult, ArtSettings, ImageAdjustments } from '../types/editor';
import { processBufferToGrid } from '../engine/imageProcessor';
import { generateAsciiGrid } from '../engine/asciiEngine';
import { generateTextPortraitGrid } from '../engine/textEngine';
import { generateSymbolGrid } from '../engine/symbolEngine';
import { generateColorArtGrid } from '../engine/colorEngine';

export interface WorkerRequest {
  id: number;
  buffer: ArrayBuffer;
  cols: number;
  rows: number;
  adjustments: ImageAdjustments;
  settings: ArtSettings;
}

export interface WorkerResponse {
  id: number;
  artGrid: ArtGridResult;
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { id, buffer, cols, rows, adjustments, settings } = e.data;
  const uint8 = new Uint8ClampedArray(buffer);

  const processedGrid = processBufferToGrid(uint8, cols, rows, adjustments);

  let artGrid: ArtGridResult;
  if (settings.mode === 'text') {
    artGrid = generateTextPortraitGrid(processedGrid, settings);
  } else if (settings.mode === 'symbol') {
    artGrid = generateSymbolGrid(processedGrid, settings);
  } else if (settings.mode === 'color') {
    artGrid = generateColorArtGrid(processedGrid, settings);
  } else {
    artGrid = generateAsciiGrid(processedGrid, settings);
  }

  const response: WorkerResponse = { id, artGrid };
  self.postMessage(response);
};