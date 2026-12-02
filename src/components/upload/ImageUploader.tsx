import React, { useRef, useState } from 'react';
import { Upload, X, RefreshCw } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { isValidImageFile, loadImageElement } from '../../utils/imageUtils';

export const ImageUploader: React.FC = () => {
  const { imageSrc, imageDimensions, setImage } = useEditorStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (!isValidImageFile(file)) {
      setError('Lütfen JPG, PNG veya WebP formatında bir görsel seçin.');
      return;
    }

    // Önceki Object URL varsa bellek sızıntısını önlemek için temizle
    if (imageSrc && imageSrc.startsWith('blob:')) {
      URL.revokeObjectURL(imageSrc);
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(objectUrl);
      setImage(objectUrl, {
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    } catch {
      URL.revokeObjectURL(objectUrl);
      setError('Görsel yüklenirken bir hata oluştu.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    if (imageSrc && imageSrc.startsWith('blob:')) {
      URL.revokeObjectURL(imageSrc);
    }
    setImage(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-2.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {!imageSrc ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-zinc-700/80 hover:border-zinc-500 bg-zinc-900/50'
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-2.5">
            <Upload className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-xs font-medium text-zinc-200">
            Fotoğrafı sürükleyin veya seçin
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">
            JPG, PNG, WebP desteklenir
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
          <div className="relative group aspect-video bg-zinc-950 flex items-center justify-center overflow-hidden">
            <img
              src={imageSrc}
              alt="Yüklenen kaynak"
              className="max-h-full max-w-full object-contain"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs flex items-center gap-1.5 cursor-pointer"
                title="Fotoğrafı Değiştir"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Değiştir</span>
              </button>
              <button
                onClick={handleRemove}
                className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-300 text-xs flex items-center gap-1.5 cursor-pointer"
                title="Fotoğrafı Kaldır"
              >
                <X className="w-3.5 h-3.5" />
                <span>Kaldır</span>
              </button>
            </div>
          </div>
          {imageDimensions && (
            <div className="px-3 py-1.5 bg-zinc-950/60 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
              <span>Çözünürlük</span>
              <span>
                {imageDimensions.width} × {imageDimensions.height} px
              </span>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-[11px] text-red-400 bg-red-950/40 border border-red-900/50 rounded-md px-2.5 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
};