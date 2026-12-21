import React, { useRef, useState } from 'react';
import { Camera, Check, ImagePlus, LoaderCircle, PawPrint, X } from 'lucide-react';
import { Memory, UserName } from '../types';
import { compressImage } from '../utils/storage';
import { formatShortDate } from '../utils/format';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMemory: (memory: Memory, setAsDailyPhoto: boolean) => Promise<void>;
  currentUser: UserName;
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onAddMemory, currentUser }) => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [asCover, setAsCover] = useState(true);
  const [fileError, setFileError] = useState('');
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileError('');
    try {
      setPreviewUrl(await compressImage(file));
    } catch {
      setFileError('No pudimos abrir esa imagen. Prueba con JPG o PNG.');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!previewUrl || saved || isSubmitting) {
      if (!previewUrl) setFileError('Elige una foto de tus perritas antes de guardarla.');
      return;
    }
    const now = new Date();
    const title = caption.trim() || 'Un momento para recordar';
    const memory: Memory = {
      id: `dog-memory-${Date.now()}`,
      title,
      date: formatShortDate(now),
      createdAt: now.toISOString(),
      category: 'Recuerdo de ellas',
      location: location.trim() || 'Un día juntas',
      imageUrl: previewUrl,
      caption: caption.trim(),
      sender: currentUser,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
      likedByMe: false,
      isHeroDailyPhoto: asCover,
    };
    setIsSubmitting(true);
    setFileError('');
    try {
      await onAddMemory(memory, asCover);
      setSaved(true);
      window.setTimeout(() => {
        setSaved(false);
        setPreviewUrl('');
        setCaption('');
        setLocation('');
        setAsCover(false);
        onClose();
      }, 650);
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'No se pudo guardar la foto. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#17231b]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !isSubmitting && onClose()}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        className="w-full max-w-lg overflow-y-auto rounded-t-[1.75rem] bg-[#faf8f2] p-5 shadow-2xl sm:rounded-[1.75rem] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#cb8054]">
              <PawPrint size={14} /> UN MOMENTO PARA GUARDAR
            </p>
            <h2 id="upload-title" className="mt-2 font-serif text-2xl text-[#26352c]">Añadir una foto</h2>
            <p className="mt-1 text-sm text-[#788476]">Sube una nueva aventura de tus dos compañeras.</p>
          </div>
          <button onClick={onClose} disabled={isSubmitting} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eeece3] text-[#536450] transition hover:bg-[#e4e0d4] disabled:opacity-50">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          {previewUrl ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#e8e2d4]">
              <img src={previewUrl} alt="Vista previa de la foto" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setPreviewUrl('')} className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-[#465744] shadow">
                Cambiar foto
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-[16/8] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d6dcca] bg-[#f2f3eb] text-[#536450] transition hover:border-[#9cac91] hover:bg-[#edf0e7]"
            >
              <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#cb8054] shadow-sm"><ImagePlus size={23} /></span>
              <span className="text-sm font-semibold">Elige una foto de tus perritas</span>
              <span className="mt-1 text-xs text-[#8a9385]">JPG, PNG y otros formatos de imagen</span>
            </button>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#667365]">Un pie de foto (opcional)</span>
            <input
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Ej. Las mejores amigas en el parque"
              className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none placeholder:text-[#a4aa9c] focus:border-[#9cac91]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#667365]">¿Dónde fue? (opcional)</span>
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Ej. Nuestro paseo de la tarde"
              className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none placeholder:text-[#a4aa9c] focus:border-[#9cac91]"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#f0eee5] p-3.5">
            <input type="checkbox" checked={asCover} onChange={(event) => setAsCover(event.target.checked)} className="h-4 w-4 accent-[#315d48]" />
            <span>
              <span className="block text-sm font-semibold text-[#526450]">Poner esta foto en la portada</span>
              <span className="mt-0.5 block text-xs text-[#899184]">La foto actual de portada se guardará en el álbum.</span>
            </span>
          </label>

          {fileError && <p role="alert" className="text-sm text-[#a14636]">{fileError}</p>}

          <div className="flex justify-end gap-2 border-t border-[#e7e5d9] pt-4">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-full px-5 py-3 text-sm font-semibold text-[#718071] hover:bg-[#eeece3] disabled:opacity-50">Cancelar</button>
            <button type="submit" disabled={isSubmitting || saved} className="flex items-center gap-2 rounded-full bg-[#315d48] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244b38] disabled:opacity-70">
              {saved ? <Check size={17} /> : isSubmitting ? <LoaderCircle size={17} className="animate-spin" /> : <Camera size={17} />}
              {saved ? '¡Foto guardada!' : isSubmitting ? 'Subiendo foto...' : 'Guardar recuerdo'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
