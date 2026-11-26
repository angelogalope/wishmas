import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { validateImageFile } from '../../lib/imageUtils';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';

export function ImageUploader({ file, onFileChange, existingUrl, removeExisting, onRemoveExistingChange }) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function openPicker() {
    inputRef.current?.click();
  }

  function handleChange(event) {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;

    const problem = validateImageFile(selected);
    setError(problem);
    if (problem) return;

    onFileChange(selected);
    onRemoveExistingChange?.(false);
  }

  const showExisting = !file && existingUrl && !removeExisting;
  const imageSrc = previewUrl ?? (showExisting ? existingUrl : null);

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />

      {imageSrc ? (
        <div className="overflow-hidden rounded-2xl border border-forest/10 bg-cream">
          <img src={imageSrc} alt="Wish preview" className="max-h-72 w-full object-contain" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 bg-white px-4 py-3">
            <span className="text-xs font-medium text-forest/65">
              {file ? `New image: ${file.name}` : 'Current image'}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={openPicker}>
                <RefreshCw size={14} /> Replace
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  if (file) onFileChange(null);
                  else onRemoveExistingChange?.(true);
                }}
              >
                <Trash2 size={14} /> Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-forest/20 bg-cream/60 px-6 py-10 text-center transition hover:border-christmas/50 hover:bg-cream"
        >
          <ImagePlus size={28} className="text-christmas" />
          <span className="text-sm font-semibold text-forest">Add a reference photo</span>
          <span className="text-xs text-forest/60">JPG, PNG or WEBP · up to 5 MB</span>
        </button>
      )}

      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}
