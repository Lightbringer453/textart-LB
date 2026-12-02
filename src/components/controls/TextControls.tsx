import React from 'react';
import { useEditorStore } from '../../stores/editorStore';
import type { FontFamilyOption } from '../../types/editor';

const FONT_OPTIONS: { id: FontFamilyOption; label: string }[] = [
  { id: 'mono', label: 'Monospace' },
  { id: 'sans', label: 'Sans-Serif' },
  { id: 'serif', label: 'Serif' },
  { id: 'display', label: 'Display (Kalın)' },
];

export const TextControls: React.FC = () => {
  const { settings, updateSettings } = useEditorStore();

  return (
    <div className="space-y-4">
      {/* Kullanıcı Metni */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-300 block">
          Portre Metni (Kelime veya Cümle)
        </label>
        <textarea
          rows={2}
          value={settings.customText}
          onChange={(e) => updateSettings({ customText: e.target.value })}
          placeholder="Örn: LIGHTBRINGER veya bir cümle yazın..."
          className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 resize-none"
        />
      </div>

      {/* Font Seçimi */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-300 block">
          Font Tipi
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {FONT_OPTIONS.map((font) => {
            const active = settings.fontFamily === font.id;
            return (
              <button
                key={font.id}
                onClick={() => updateSettings({ fontFamily: font.id })}
                className={`px-2.5 py-1.5 rounded-md text-[11px] text-left transition-colors border cursor-pointer ${
                  active
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {font.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Çözünürlük */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Metin Çözünürlüğü</span>
          <span className="font-mono text-zinc-400">{settings.resolution} sütun</span>
        </div>
        <input
          type="range"
          min={40}
          max={220}
          step={5}
          value={settings.resolution}
          onChange={(e) => updateSettings({ resolution: Number(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Metin Yoğunluğu */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Işık / Yoğunluk Eşleşmesi</span>
          <span className="font-mono text-zinc-400">{settings.characterDensity.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min={0.3}
          max={2.0}
          step={0.1}
          value={settings.characterDensity}
          onChange={(e) => updateSettings({ characterDensity: parseFloat(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Minimum Harf Ölçeği (Gölge Detayı) */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-300">Gölge Harf Boyutu</span>
          <span className="font-mono text-zinc-400">{Math.round(settings.textMinScale * 100)}%</span>
        </div>
        <input
          type="range"
          min={0.1}
          max={0.8}
          step={0.05}
          value={settings.textMinScale}
          onChange={(e) => updateSettings({ textMinScale: parseFloat(e.target.value) })}
          className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Font Boyutu ve Harf Aralığı */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-300">Font</span>
            <span className="font-mono text-zinc-400">{settings.fontSize}px</span>
          </div>
          <input
            type="range"
            min={6}
            max={22}
            step={1}
            value={settings.fontSize}
            onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
            className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-300">Aralık</span>
            <span className="font-mono text-zinc-400">{settings.letterSpacing}px</span>
          </div>
          <input
            type="range"
            min={-2}
            max={8}
            step={0.5}
            value={settings.letterSpacing}
            onChange={(e) => updateSettings({ letterSpacing: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Renk Ayarları */}
      <div className="pt-2 border-t border-zinc-800/80 space-y-2.5">
        <label className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 cursor-pointer hover:border-zinc-700">
          <input
            type="checkbox"
            checked={settings.useOriginalColor}
            onChange={(e) => updateSettings({ useOriginalColor: e.target.checked })}
            className="accent-indigo-500 rounded"
          />
          <span>Orijinal Fotoğraf Renklerini Kullan</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <span className="text-[11px] text-zinc-400 block">Arka Plan</span>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1">
              <input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
                className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
              />
              <span className="text-[11px] font-mono text-zinc-300 uppercase">
                {settings.backgroundColor}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-zinc-400 block">Metin Rengi</span>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1">
              <input
                type="color"
                disabled={settings.useOriginalColor}
                value={settings.characterColor}
                onChange={(e) => updateSettings({ characterColor: e.target.value })}
                className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 disabled:opacity-40"
              />
              <span className="text-[11px] font-mono text-zinc-300 uppercase">
                {settings.characterColor}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};