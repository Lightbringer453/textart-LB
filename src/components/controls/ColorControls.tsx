import React from 'react';
import { useEditorStore } from '../../stores/editorStore';
import { COLOR_PALETTES } from '../../engine/colorEngine';
import { ASCII_PRESETS } from '../../engine/asciiEngine';

export const ColorControls: React.FC = () => {
  const { settings, updateSettings } = useEditorStore();

  return (
    <div className="space-y-4">
      {/* Renk Paleti Seçimi */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-300 block">
          Renk Paleti
        </label>
        <div className="grid grid-cols-1 gap-1.5">
          {COLOR_PALETTES.map((palette) => {
            const active = settings.colorPalette === palette.id;
            return (
              <button
                key={palette.id}
                onClick={() =>
                  updateSettings({
                    colorPalette: palette.id,
                    backgroundColor: palette.suggestedBg,
                  })
                }
                className={`px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors border cursor-pointer ${
                  active
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <span>{palette.name}</span>
                {palette.colors.length > 0 ? (
                  <div className="flex items-center gap-1">
                    {palette.colors.map(([r, g, b], idx) => (
                      <span
                        key={idx}
                        className="w-3 h-3 rounded-full border border-white/10"
                        style={{ backgroundColor: `rgb(${r},${g},${b})` }}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-[10px] font-mono text-zinc-400">FULL RGB</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Renk Canlılığı (Intensity) */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Renk Canlılığı</span>
          <span className="font-mono text-zinc-400">
            {Math.round(settings.colorIntensity * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0.5}
          max={2.0}
          step={0.1}
          value={settings.colorIntensity}
          onChange={(e) => updateSettings({ colorIntensity: parseFloat(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Karakter Seti Seçimi */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-300 block">
          Doku Karakter Seti
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {ASCII_PRESETS.slice(0, 4).map((preset) => {
            const isSelected = settings.customCharset === preset.chars;
            return (
              <button
                key={preset.name}
                onClick={() => updateSettings({ customCharset: preset.chars })}
                className={`px-2.5 py-1.5 rounded-md text-[11px] text-left transition-colors border cursor-pointer truncate ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Çözünürlük ve Font Boyutu */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Çözünürlük (Sütun)</span>
          <span className="font-mono text-zinc-400">{settings.resolution} kar.</span>
        </div>
        <input
          type="range"
          min={40}
          max={240}
          step={5}
          value={settings.resolution}
          onChange={(e) => updateSettings({ resolution: Number(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Font Boyutu</span>
          <span className="font-mono text-zinc-400">{settings.fontSize} px</span>
        </div>
        <input
          type="range"
          min={6}
          max={20}
          step={1}
          value={settings.fontSize}
          onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Arka Plan Rengi */}
      <div className="pt-2 border-t border-zinc-800/80 space-y-1">
        <span className="text-[11px] text-zinc-400 block">Tuval Arka Plan Rengi</span>
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-md px-2.5 py-1.5">
          <input
            type="color"
            value={settings.backgroundColor}
            onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
            className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
          />
          <span className="text-xs font-mono text-zinc-300 uppercase">
            {settings.backgroundColor}
          </span>
        </div>
      </div>
    </div>
  );
};