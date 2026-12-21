import React, { useState } from 'react';
import { KeyRound, LoaderCircle, Mail, X } from 'lucide-react';

export type UploaderAccess = 'signed-out' | 'checking' | 'allowed' | 'denied' | 'error';

interface OwnerLoginModalProps {
  isOpen: boolean;
  access: UploaderAccess;
  email: string | null;
  error: string | null;
  linkSent: boolean;
  isSending: boolean;
  onClose: () => void;
  onSendLink: (email: string) => Promise<void>;
  onSignOut: () => void;
}

export const OwnerLoginModal: React.FC<OwnerLoginModalProps> = ({
  isOpen,
  access,
  email: signedInEmail,
  error,
  linkSent,
  isSending,
  onClose,
  onSendLink,
  onSignOut,
}) => {
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void onSendLink(email.trim());
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#17231b]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-login-title"
        className="w-full max-w-md rounded-t-[1.75rem] bg-[#faf8f2] p-6 shadow-2xl sm:rounded-[1.75rem] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e9eee4] text-[#315d48]">
              <KeyRound size={20} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#cb8054]">Acceso de quien sube fotos</p>
              <h2 id="owner-login-title" className="mt-1 font-serif text-2xl text-[#26352c]">Iniciar sesión</h2>
            </div>
          </div>
          {access === 'allowed' && (
            <button onClick={onClose} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eeece3] text-[#536450]">
              <X size={18} />
            </button>
          )}
        </div>

        {access === 'signed-out' ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-sm leading-6 text-[#788476]">Escribe el correo autorizado y te enviaremos un enlace seguro para iniciar sesión.</p>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#667365]">Correo electrónico</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none placeholder:text-[#a4aa9c] focus:border-[#9cac91]"
              />
            </label>
            {error && <p role="alert" className="text-sm text-[#a14636]">{error}</p>}
            {linkSent && <p role="status" className="text-sm text-[#315d48]">Enlace enviado. Revisa tu correo y vuelve a abrir esta página desde el enlace recibido.</p>}
            <button type="submit" disabled={isSending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#315d48] px-5 text-sm font-semibold text-white transition hover:bg-[#244b38] disabled:opacity-70">
              {isSending ? <LoaderCircle size={17} className="animate-spin" /> : <Mail size={17} />}
              {isSending ? 'Enviando enlace...' : 'Enviar enlace de acceso'}
            </button>
            <p className="text-xs leading-5 text-[#8a9385]">El correo debe estar autorizado en la configuración de Supabase. También agrega el dominio de la app en Auth → URL Configuration.</p>
          </form>
        ) : access === 'checking' ? (
          <div className="py-8 text-center">
            <LoaderCircle size={23} className="mx-auto animate-spin text-[#315d48]" />
            <p className="mt-3 text-sm text-[#788476]">Verificando acceso...</p>
          </div>
        ) : access === 'allowed' ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#536450]">Sesión iniciada como <strong>{signedInEmail}</strong>.</p>
            <button onClick={onSignOut} className="rounded-full border border-[#e2ded1] bg-white px-5 py-3 text-sm font-semibold text-[#536450]">Cerrar sesión</button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <p role="alert" className="text-sm leading-6 text-[#a14636]">
              {error || 'Esta cuenta no está autorizada para subir fotos. Confirma el correo permitido en Supabase.'}
            </p>
            {signedInEmail && <p className="text-xs text-[#8a9385]">Sesión: {signedInEmail}</p>}
            {signedInEmail && <button onClick={onSignOut} className="rounded-full border border-[#e2ded1] bg-white px-5 py-3 text-sm font-semibold text-[#536450]">Cerrar sesión</button>}
          </div>
        )}
      </section>
    </div>
  );
};
