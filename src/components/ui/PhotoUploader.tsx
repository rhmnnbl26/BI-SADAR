import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { validateImageFile } from '../../utils/businessLogic';
import { cn } from '../../utils/cn';

interface PhotoUploaderProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
  required?: boolean;
  helperText?: string;
  presetOptions?: { label: string; value: string }[];
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  label,
  value,
  onChange,
  error,
  required = true,
  helperText = 'Format JPEG, PNG, atau WebP, maksimal 5 MB.',
  presetOptions,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setLocalError(validationError);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setLocalError(null);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const displayError = localError || error;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-rose-600">*</span>}
      </label>

      <div
        className={cn(
          'rounded-lg border p-4 transition-colors duration-150 bg-white',
          displayError ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
        )}
      >
        {value ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <img
              src={value}
              alt="Preview foto"
              className="h-28 w-40 rounded-lg border border-slate-200 object-cover bg-slate-50"
            />
            <div className="flex-1 space-y-2">
              <p className="text-xs font-medium text-slate-600">
                {fileName ? `Berkas dipilih: ${fileName}` : 'Foto siap disimpan.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
                >
                  <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  Ganti Foto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setFileName(null);
                    setLocalError(null);
                    if (inputRef.current) inputRef.current.value = '';
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors duration-150"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus Foto
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center hover:border-brand-primary/50 hover:bg-slate-100/70 transition-colors duration-150"
          >
            <ImagePlus className="h-6 w-6 text-slate-400" aria-hidden="true" />
            <span className="mt-2 text-sm font-medium text-slate-700">
              Pilih Foto dari Perangkat
            </span>
            <span className="mt-0.5 text-xs text-slate-500">
              JPEG, PNG, atau WebP • Maksimal 5 MB
            </span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {presetOptions && presetOptions.length > 0 && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1.5 text-xs font-medium text-slate-500">
              Atau pilih gambar standar kategori aset:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {presetOptions.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setLocalError(null);
                    setFileName(null);
                    onChange(opt.value);
                  }}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    value === opt.value
                      ? 'border-brand-primary bg-brand-tint text-brand-navy'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500">{helperText}</p>
      {displayError && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {displayError}
        </p>
      )}
    </div>
  );
};
