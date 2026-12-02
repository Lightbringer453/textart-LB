import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px]">
      <span className="text-zinc-300">{label}</span>
      <span className="font-mono text-zinc-400">{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
    />
  </div>
);

export const ImageControls: React.FC = () => {
  const { adjustments, updateAdjustments } = useEditorStore();

  const resetAdjustments = () => {
    updateAdjustments({
      brightness: 0,
      contrast: 0,
      gamma: 1.0,
      saturation: 0,
      invert: false,
      grayscale: false,
    });
  };

  return (
    <div className="space-y-4">
      <SliderRow
        label="Parlaklık (Brightness)"
        value={adjustments.brightness}
        min={-100}
        max={100}
        onChange={(brightness) => updateAdjustments({ brightness })}
      />
      <SliderRow
        label="Kontrast (Contrast)"
        value={adjustments.contrast}
        min={-100}
        max={100}
        onChange={(contrast) => updateAdjustments({ contrast })}
      />
      <SliderRow
        label="Gamma"
        value={adjustments.gamma}
        min={0.2}
        max={2.5}
        step={0.1}
        onChange={(gamma) => updateAdjustments({ gamma })}
      />
      <SliderRow
        label="Doygunluk (Saturation)"
        value={adjustments.saturation}
        min={-100}
        max={100}
        onChange={(saturation) => updateAdjustments({ saturation })}
      />

      <div className="pt-2 border-t border-zinc-800/80 grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 cursor-pointer hover:border-zinc-700">
          <input
            type="checkbox"
            checked={adjustments.invert}
            onChange={(e) => updateAdjustments({ invert: e.target.checked })}
            className="accent-indigo-500 rounded"
          />
          <span>Ters Çevir</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 cursor-pointer hover:border-zinc-700">
          <input
            type="checkbox"
            checked={adjustments.grayscale}
            onChange={(e) => updateAdjustments({ grayscale: e.target.checked })}
            className="accent-indigo-500 rounded"
          />
          <span>Gri Ton</span>
        </label>
      </div>

      <button
        onClick={resetAdjustments}
        className="w-full py-1.5 text-[11px] text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Görüntü Ayarlarını Sıfırla</span>
      </button>
    </div>
  );
};