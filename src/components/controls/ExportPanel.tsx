import React, { useState } from 'react';
import { Image, FileText, FileCode, Loader2 } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { loadImageElement } from '../../utils/imageUtils';
import { extractSampledImageData, processBufferToGrid } from '../../engine/imageProcessor';
import { generateAsciiGrid } from '../../engine/asciiEngine';
import { generateTextPortraitGrid } from '../../engine/textEngine';
import { generateSymbolGrid } from '../../engine/symbolEngine';
import { generateColorArtGrid } from '../../engine/colorEngine';
import { exportAsPng, exportAsTxt, exportAsHtml } from '../../utils/exportUtils';

export const ExportPanel: React.FC = () => {
  const {
    imageSrc,
    crop,
    adjustments,
    settings,
    exportSettings,
    updateExportSettings,
  } = useEditorStore();
  const [isExporting, setIsExporting] = useState(false);

  const buildCurrentArtGrid = async () => {
    if (!imageSrc) return null;
    const img = await loadImageElement(imageSrc);
    const aspectFactor = settings.mode === 'symbol' ? 0.85 : 0.55;
    const sampled = extractSampledImageData(
      img,
      settings.resolution,
      crop,
      aspectFactor
    );
    const processedGrid = processBufferToGrid(
      sampled.buffer,
      sampled.cols,
      sampled.rows,
      adjustments
    );

    if (settings.mode === 'text') {
      return generateTextPortraitGrid(processedGrid, settings);
    }
    if (settings.mode === 'symbol') {
      return generateSymbolGrid(processedGrid, settings);
    }
    if (settings.mode === 'color') {
      return generateColorArtGrid(processedGrid, settings);
    }
    return generateAsciiGrid(processedGrid, settings);
  };

  const handleExport = async (format: 'png' | 'txt' | 'html') => {
    if (!imageSrc || isExporting) return;
    setIsExporting(true);
    try {
      const artGrid = await buildCurrentArtGrid();
      if (!artGrid) return;

      if (format === 'png') {
        await exportAsPng(artGrid, settings, exportSettings);
      } else if (format === 'txt') {
        exportAsTxt(artGrid, settings);
      } else if (format === 'html') {
        exportAsHtml(artGrid, settings);
      }
    } catch (err) {
      console.error('Dışa aktarma hatası:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-4 border-t border-zinc-800 bg-zinc-900/70 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Dışa Aktar
        </span>

        <div className="flex items-center gap-1 bg-zinc-950 p-0.5 rounded-md border border-zinc-800">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              onClick={() => updateExportSettings({ scale: s })}
              className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                exportSettings.scale === s
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title={`${s}x PNG Çözünürlüğü`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={exportSettings.transparentBg}
          onChange={(e) => updateExportSettings({ transparentBg: e.target.checked })}
          className="accent-indigo-500 rounded"
        />
        <span>Şeffaf Arka Plan (Yalnızca PNG)</span>
      </label>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          disabled={!imageSrc || isExporting}
          onClick={() => handleExport('png')}
          className="py-2 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Yüksek kaliteli PNG görsel olarak indir"
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Image className="w-3.5 h-3.5" />
          )}
          <span>PNG</span>
        </button>

        <button
          disabled={!imageSrc || isExporting}
          onClick={() => handleExport('txt')}
          className="py-2 px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 border border-zinc-700/80 transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Düz metin (.txt) olarak indir"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>TXT</span>
        </button>

        <button
          disabled={!imageSrc || isExporting}
          onClick={() => handleExport('html')}
          className="py-2 px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 border border-zinc-700/80 transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Renkli bağımsız HTML sayfası olarak indir"
        >
          <FileCode className="w-3.5 h-3.5" />
          <span>HTML</span>
        </button>
      </div>
    </div>
  );
};