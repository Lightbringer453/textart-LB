import React from 'react';
import { Terminal, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

export const Header: React.FC = () => {
  const resetAll = useEditorStore((state) => state.resetAll);

  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-md px-4 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Terminal className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide text-zinc-100">
          TEXTART <span className="text-indigo-400">LB</span>
          </h1>
          <p className="text-[10px] text-zinc-400 leading-none">
            Client-Side Visual Engine
          </p>
        </div>
      </div>

      <button
        onClick={resetAll}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors cursor-pointer"
        title="Tüm ayarları sıfırla"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Sıfırla</span>
      </button>
    </header>
  );
};