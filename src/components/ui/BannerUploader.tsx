'use client';

import { useState, useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';

interface BannerUploaderProps {
  value: string;
  onChange: (url: string) => void;
}

export default function BannerUploader({ value, onChange }: BannerUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('files', file);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro no upload');
        return;
      }

      onChange(data.paths[0]);
    } catch {
      setError('Erro de conexão ao enviar imagem');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => onChange('');

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative group w-full h-48 rounded-xl overflow-hidden border border-gray-200">
          <img src={value} alt="Banner" className="w-full h-full object-cover" />
          {/* Replace overlay */}
          <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors cursor-pointer">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-1">
              <Upload className="w-6 h-6 text-white drop-shadow" />
              <span className="text-xs text-white font-medium drop-shadow">Trocar foto</span>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          {/* Remove button */}
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Remover banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <label className="block cursor-pointer">
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              uploading
                ? 'border-teal-300 bg-teal-50'
                : 'border-gray-200 hover:border-teal-300 hover:bg-teal-50/50'
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
                <p className="text-sm text-teal-600">Enviando...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <ImageIcon className="w-10 h-10 text-gray-300" />
                <p className="text-sm text-gray-500">Clique para enviar o banner</p>
                <p className="text-xs text-gray-400">JPG, PNG até 5MB • Recomendado: 1200×800px</p>
              </div>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
