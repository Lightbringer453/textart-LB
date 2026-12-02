import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Eye, Loader2 } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { useArtGenerator } from '../../hooks/useArtGenerator';
import { renderArtToCanvas } from '../../engine/canvasRenderer';

export const PreviewCanvas: React.FC = () => {
  const { zoom, setZoom, imageSrc, settings } = useEditorStore();
  const { artGrid, isProcessing } = useArtGenerator();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    if (!artGrid || !canvasRef.current || showOriginal) return;
    renderArtToCanvas(canvasRef.current, artGrid, settings, false);
  }, [artGrid, settings, showOriginal]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom(zoom + delta);
    }
  };

  return (
    <main className="flex-1 bg-zinc-950 relative flex flex-col overflow-hidden min-h-[420px]">
      <div className="h-10 border-b border-zinc-800/80 bg-zinc-900/30 px-4 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-3">
          <span>Canlı Önizleme</span>
          {artGrid && (
            <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
              {artGrid.cols} × {artGrid.rows} hücre
            </span>
          )}
          {isProcessing && (
            <span className="flex items-center gap-1 text-[11px] text-zinc-400">
              <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
              <span>İşleniyor...</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {imageSrc && (
            <button
              onMouseDown={() => setShowOriginal(true)}
              onMouseUp={() => setShowOriginal(false)}
              onMouseLeave={() => setShowOriginal(false)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-[11px] transition-colors cursor-pointer select-none"
              title="Basılı tutarak orijinal fotoğrafı görün"
            >
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Orijinal (Basılı Tut)</span>
            </button>
          )}

          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-md p-0.5">
            <button
              onClick={() => setZoom(zoom - 0.1)}
              className="p-1 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              title="Uzaklaştır"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-zinc-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(zoom + 0.1)}
              className="p-1 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              title="Yakınlaştır"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1 hover:text-white hover:bg-zinc-800 rounded transition-colors border-l border-zinc-800 ml-0.5 pl-1.5 cursor-pointer"
              title="Sıfırla"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div
        onWheel={handleWheel}
        className="flex-1 overflow-auto flex items-center justify-center p-8 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px]"
      >
        {!imageSrc ? (
          <div className="text-center max-w-sm p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 backdrop-blur-sm">
            <p className="text-sm font-medium text-zinc-200 mb-1">
              Stüdyo Hazır
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Başlamak için sol panelden bir fotoğraf yükleyin. Tüm işlemler tarayıcınızda Web Worker üzerinde yerel olarak gerçekleştirilir.
            </p>
          </div>
        ) : (
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
            className="transition-transform duration-75 shadow-2xl border border-zinc-800"
          >
            {showOriginal ? (
              <img
                src={imageSrc}
                alt="Orijinal karşılaştırma"
                className="max-h-[70vh] w-auto block"
              />
            ) : (
              <canvas ref={canvasRef} className="block" />
            )}
          </div>
        )}
      </div>
    </main>
  );
};