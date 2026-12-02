import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../stores/editorStore';
import { loadImageElement } from '../utils/imageUtils';
import { extractSampledImageData } from '../engine/imageProcessor';
import type { ArtGridResult } from '../types/editor';
import type { WorkerRequest, WorkerResponse } from '../workers/image.worker';

export function useArtGenerator() {
  const { imageSrc, crop, adjustments, settings } = useEditorStore();
  const [artGrid, setArtGrid] = useState<ArtGridResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const cachedImgRef = useRef<{ src: string; element: HTMLImageElement } | null>(null);

  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/image.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      if (e.data.id === requestIdRef.current) {
        setArtGrid(e.data.artGrid);
        setIsProcessing(false);
      }
    };

    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!imageSrc) {
      setArtGrid(null);
      cachedImgRef.current = null;
      return;
    }

    let cancelled = false;
    const currentId = ++requestIdRef.current;
    setIsProcessing(true);

    const runPipeline = async () => {
      try {
        let img: HTMLImageElement;
        if (cachedImgRef.current && cachedImgRef.current.src === imageSrc) {
          img = cachedImgRef.current.element;
        } else {
          img = await loadImageElement(imageSrc);
          if (cancelled) return;
          cachedImgRef.current = { src: imageSrc, element: img };
        }

        const aspectFactor = settings.mode === 'symbol' ? 0.85 : 0.55;
        const sampled = extractSampledImageData(
          img,
          settings.resolution,
          crop,
          aspectFactor
        );

        if (cancelled || !workerRef.current) return;

        const arrayBuffer = sampled.buffer.buffer.slice(0) as ArrayBuffer;
        const payload: WorkerRequest = {
          id: currentId,
          buffer: arrayBuffer,
          cols: sampled.cols,
          rows: sampled.rows,
          adjustments,
          settings,
        };

        workerRef.current.postMessage(payload, [arrayBuffer]);
      } catch (err) {
        if (!cancelled) {
          console.error('Worker pipeline hatası:', err);
          setIsProcessing(false);
        }
      }
    };

    runPipeline();

    return () => {
      cancelled = true;
    };
  }, [imageSrc, crop, adjustments, settings]);

  return { artGrid, isProcessing };
}