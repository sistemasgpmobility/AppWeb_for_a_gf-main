import React, { useState } from 'react';
import { KeyRound, LoaderCircle, LockKeyhole, X } from 'lucide-react';

export type UploaderAccess = 'signed-out' | 'checking' | 'allowed' | 'denied' | 'error';

interface OwnerLoginModalProps {
  isOpen: boolean;
  access: UploaderAccess;
  email: string | null;
  error: string | null;
  isSigningIn: boolean;
  isRequestingPasswordRecovery: boolean;
  isPasswordRecovery: boolean;
  isUpdatingPassword: boolean;
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onRequestPasswordRecovery: (email: string) => Promise<boolean>;
  onSetPassword: (password: string) => Promise<void>;
  onSignOut: () => void;
}

export const OwnerLoginModal: React.FC<OwnerLoginModalProps> = ({
  isOpen,
  access,
  email: signedInEmail,
  error,
  isSigningIn,
  isRequestingPasswordRecovery,
  isPasswordRecovery,
  isUpdatingPassword,
  onClose,
  onSignIn,
  onRequestPasswordRecovery,
  onSetPassword,
  onSignOut,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void onSignIn(email.trim(), password);
  };

  const handlePasswordRecovery = async () => {
    setFormError(null);
    setRecoverySent(false);
    if (!email.trim()) {
      setFormError('Escribe primero el correo de la cuenta autorizada.');
      return;
    }
    if (await onRequestPasswordRecovery(email.trim())) setRecoverySent(true);
  };

  const handleSetPassword = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (password.length < 8) {
      setFormError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== passwordConfirmation) {
      setFormError('Las contraseñas no coinciden.');
      return;
    }
    void onSetPassword(password);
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

        {isPasswordRecovery ? (
          <form onSubmit={handleSetPassword} className="mt-5 space-y-4">
            <p className="text-sm leading-6 text-[#788476]">Ya verificaste el enlace de recuperación. Crea una contraseña nueva para esta cuenta.</p>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#667365]">Nueva contraseña</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none focus:border-[#9cac91]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#667365]">Repite la contraseña</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none focus:border-[#9cac91]"
              />
            </label>
            {(formError || error) && <p role="alert" className="text-sm text-[#a14636]">{formError || error}</p>}
            <button type="submit" disabled={isUpdatingPassword} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#315d48] px-5 text-sm font-semibold text-white transition hover:bg-[#244b38] disabled:opacity-70">
              {isUpdatingPassword && <LoaderCircle size={17} className="animate-spin" />}
              {isUpdatingPassword ? 'Guardando...' : 'Guardar contraseña'}
            </button>
          </form>
        ) : access === 'signed-out' ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-sm leading-6 text-[#788476]">Entra con el correo y la contraseña de la cuenta autorizada.</p>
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
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#667365]">Contraseña</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tu contraseña de Supabase"
                className="w-full rounded-xl border border-[#e4e1d6] bg-white px-4 py-3 text-sm text-[#334337] outline-none placeholder:text-[#a4aa9c] focus:border-[#9cac91]"
              />
            </label>
            {(formError || error) && <p role="alert" className="text-sm text-[#a14636]">{formError || error}</p>}
            <button type="submit" disabled={isSigningIn} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#315d48] px-5 text-sm font-semibold text-white transition hover:bg-[#244b38] disabled:opacity-70">
              {isSigningIn ? <LoaderCircle size={17} className="animate-spin" /> : <LockKeyhole size={17} />}
              {isSigningIn ? 'Validando acceso...' : 'Iniciar sesión'}
            </button>
            <button
              type="button"
              onClick={() => void handlePasswordRecovery()}
              disabled={isRequestingPasswordRecovery}
              className="flex min-h-10 w-full items-center justify-center gap-2 text-sm font-semibold text-[#315d48] underline-offset-4 hover:underline disabled:opacity-70"
            >
              {isRequestingPasswordRecovery && <LoaderCircle size={15} className="animate-spin" />}
              {isRequestingPasswordRecovery ? 'Enviando correo...' : 'No tengo contraseña: crear o restablecer'}
            </button>
            {recoverySent && <p role="status" className="text-sm leading-6 text-[#315d48]">Correo enviado. Ábrelo y sigue el enlace; volverás aquí para crear tu contraseña.</p>}
            <p className="text-xs leading-5 text-[#8a9385]">El correo debe existir y estar autorizado en Supabase. No se envía un enlace por correo para iniciar sesión.</p>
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
