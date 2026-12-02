import React from 'react';
import { Crop, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import type { AspectCropPreset } from '../../types/editor';

const PRESETS: { id: AspectCropPreset; label: string }[] = [
  { id: 'original', label: 'Orijinal' },
  { id: '1:1', label: '1:1' },
  { id: '4:3', label: '4:3' },
  { id: '16:9', label: '16:9' },
  { id: '3:4', label: '3:4' },
];

export const CropControls: React.FC = () => {
  const { crop, updateCrop, imageSrc } = useEditorStore();

  if (!imageSrc) return null;

  return (
    <div className="p-4 border-b border-zinc-800 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
          <Crop className="w-3.5 h-3.5 text-indigo-400" />
          Kırpma & Kadraj
        </h2>
        <button
          onClick={() =>
            updateCrop({ aspectPreset: 'original', zoomCrop: 1, offsetX: 0, offsetY: 0 })
          }
          className="text-[10px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
          title="Kadrajı sıfırla"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Sıfırla</span>
        </button>
      </div>

      {/* En-Boy Oranı Seçimi */}
      <div className="grid grid-cols-5 gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
        {PRESETS.map((p) => {
          const active = crop.aspectPreset === p.id;
          return (
            <button
              key={p.id}
              onClick={() => updateCrop({ aspectPreset: p.id })}
              className={`py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Kadraj Yakınlaştırma */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Kadraj Yakınlaştırma</span>
          <span className="font-mono text-zinc-400">{crop.zoomCrop.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min={1}
          max={2.5}
          step={0.1}
          value={crop.zoomCrop}
          onChange={(e) => updateCrop({ zoomCrop: parseFloat(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Yatay ve Dikey Kaydırma */}
      {(crop.aspectPreset !== 'original' || crop.zoomCrop > 1) && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span>Yatay (X)</span>
              <span className="font-mono">{crop.offsetX}%</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={1}
              value={crop.offsetX}
              onChange={(e) => updateCrop({ offsetX: Number(e.target.value) })}
              className="w-full accent-indigo-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span>Dikey (Y)</span>
              <span className="font-mono">{crop.offsetY}%</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={1}
              value={crop.offsetY}
              onChange={(e) => updateCrop({ offsetY: Number(e.target.value) })}
              className="w-full accent-indigo-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};