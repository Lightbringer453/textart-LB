import React from 'react';
import { ImagePlus, Sliders } from 'lucide-react';
import { ImageUploader } from '../upload/ImageUploader';
import { CropControls } from '../controls/CropControls';
import { ImageControls } from '../controls/ImageControls';

export const LeftPanel: React.FC = () => {
  return (
    <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-zinc-800 bg-zinc-900/40 flex flex-col shrink-0 lg:overflow-y-auto">
      <div className="p-4 border-b border-zinc-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-2">
          <ImagePlus className="w-3.5 h-3.5 text-indigo-400" />
          Kaynak Görsel
        </h2>
        <ImageUploader />
      </div>

      <CropControls />

      <div className="p-4 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          Görüntü Ayarları
        </h2>
        <ImageControls />
      </div>
    </aside>
  );
};