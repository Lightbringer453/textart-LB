import React from 'react';
import { Type, Hash, Sparkles, Palette } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import type { ArtMode } from '../../types/editor';
import { AsciiControls } from './AsciiControls';
import { TextControls } from './TextControls';
import { SymbolControls } from './SymbolControls';
import { ColorControls } from './ColorControls';
import { ExportPanel } from './ExportPanel';

const MODES: { id: ArtMode; label: string; icon: React.ReactNode }[] = [
  { id: 'ascii', label: 'ASCII', icon: <Hash className="w-3.5 h-3.5" /> },
  { id: 'text', label: 'Text', icon: <Type className="w-3.5 h-3.5" /> },
  { id: 'symbol', label: 'Symbol', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'color', label: 'Color', icon: <Palette className="w-3.5 h-3.5" /> },
];

export const RightPanel: React.FC = () => {
  const { settings, updateSettings } = useEditorStore();

  return (
    <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-900/40 flex flex-col shrink-0 lg:overflow-y-auto pb-6 lg:pb-0">
      <div className="p-4 border-b border-zinc-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block mb-2.5">
          Dönüşüm Modu
        </label>
        <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
          {MODES.map((m) => {
            const active = settings.mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => updateSettings({ mode: m.id })}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-md text-[11px] font-medium transition-all cursor-pointer gap-1 ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 lg:flex-1 lg:overflow-y-auto">
        {settings.mode === 'ascii' && <AsciiControls />}
        {settings.mode === 'text' && <TextControls />}
        {settings.mode === 'symbol' && <SymbolControls />}
        {settings.mode === 'color' && <ColorControls />}
      </div>

      <ExportPanel />
    </aside>
  );
};