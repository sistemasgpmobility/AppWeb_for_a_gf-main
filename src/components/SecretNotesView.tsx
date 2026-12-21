import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SecretNote, UserName } from '../types';
import { soundEngine } from '../utils/audio';
import { formatShortDate } from '../utils/format';
import { PRESENCE_WINDOW_MS, partnerOf, usePresence } from '../utils/presence';
import { useCountdown } from '../hooks/useCountdown';
import { CelebrationBurst, LockBreakOverlay } from './UnlockEffects';

interface SecretNotesViewProps {
  notes: SecretNote[];
  onAddNote: (note: SecretNote) => void;
  onUnlockNote: (id: string) => void;
  onRelockNote: (id: string) => void;
  currentUser: UserName;
  onBraceletTap: () => void;
}

type PresenceState = ReturnType<typeof usePresence>;

const pad = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ */
/* Tarjeta de carta                                                    */
/* ------------------------------------------------------------------ */

interface NoteCardProps {
  note: SecretNote;
  currentUser: UserName;
  presence: PresenceState;
  simulateDate: boolean;
  onToggleSimulateDate: () => void;
  onRead: (note: SecretNote) => void;
  onStartUnlock: (note: SecretNote) => void;
  onResetDemo: (note: SecretNote) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  currentUser,
  presence,
  simulateDate,
  onToggleSimulateDate,
  onRead,
  onStartUnlock,
  onResetDemo,
}) => {
  const isFromMe = note.author === currentUser;
  const nowOverride = simulateDate && note.unlockDate ? new Date(note.unlockDate).getTime() : null;
  const countdown = useCountdown(note.unlockDate, nowOverride);

  const dateBlocked = note.locked && !!note.unlockDate && !countdown.done;
  const needsDual = note.locked && note.unlockMode === 'dual' && !dateBlocked;
  const needsTap = note.locked && note.unlockMode !== 'dual' && !dateBlocked;
  const isDualNote = note.unlockMode === 'dual';
  const dateLabel = note.unlockDate
    ? new Date(note.unlockDate).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
    : '';

  // Cuando ambas pulseras coinciden dentro de la ventana, el candado se rompe solo.
  const { bothOnline } = presence;
  useEffect(() => {
    if (needsDual && bothOnline) onStartUnlock(note);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsDual, bothOnline]);

  const handleCardClick = () => {
    if (!note.locked) onRead(note);
    else if (needsTap) onStartUnlock(note);
  };

  const badge = !note.locked
    ? { text: 'Desbloqueada', cls: 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40' }
    : dateBlocked
    ? { text: `Se abre el ${dateLabel}`, cls: 'bg-amber-950/40 text-amber-300 border border-amber-800/40' }
    : isDualNote
    ? { text: 'Cápsula dual', cls: 'bg-rose-950/40 text-rose-300 border border-rose-800/40' }
    : { text: 'Cerrada', cls: 'bg-amber-950/40 text-amber-300 border border-amber-800/40' };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative bg-[#1b1b1d]/90 backdrop-blur-xl border border-[#2a2a2c] rounded-2xl p-5 shadow-xl transition-all duration-300 hover:border-[#ffb2b9]/40 flex flex-col justify-between min-h-[220px] ${
        !note.locked || needsTap ? 'cursor-pointer hover:scale-[1.02]' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#debfc1] mb-2">
          <span className="flex items-center gap-1 font-medium">
            <span className="material-symbols-outlined text-[14px] text-[#ffb2b9]">mail</span>
            {note.createdAt}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badge.cls}`}>{badge.text}</span>
        </div>

        <h3 className="text-[16px] font-semibold text-[#e5e1e4] group-hover:text-[#ffb2b9] transition-colors leading-snug">
          {note.title}
        </h3>
        <p className="text-[11px] text-[#debfc1]/70 mt-1">
          {isFromMe ? `Para ${note.recipient}` : `De ${note.author} para ti`}
        </p>
      </div>

      <div className="my-3">
        {!note.locked && (
          <p className="text-[13px] text-[#e5e1e4]/90 line-clamp-3 italic bg-[#201f21]/40 p-3 rounded-xl border border-[#2a2a2c]/50">
            “{note.content}”
          </p>
        )}

        {/* Bloqueo por fecha: cuenta regresiva */}
        {dateBlocked && (
          <div className="p-3 rounded-xl bg-[#201f21] border border-dashed border-[#574143] text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#ffb4a1] font-medium mb-2">
              <span className="material-symbols-filled text-[14px]">lock_clock</span>
              <span>Cerrada hasta el {dateLabel}</span>
            </div>
            <div className="flex items-start justify-center gap-1.5" aria-label="Cuenta regresiva">
              {[
                { v: countdown.days, l: 'Días' },
                { v: countdown.hours, l: 'Horas' },
                { v: countdown.minutes, l: 'Min' },
              ].map((u, i) => (
                <React.Fragment key={u.l}>
                  {i > 0 && <span className="text-[20px] text-[#ffb2b9]/60 leading-[40px]">:</span>}
                  <div className="flex flex-col items-center">
                    <span className="min-w-[48px] px-1.5 py-1.5 rounded-lg bg-[#131315] border border-[#2a2a2c] text-[22px] font-semibold font-mono text-[#e5e1e4] tabular-nums">
                      {pad(u.v)}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-[#debfc1]/70 mt-1">{u.l}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSimulateDate();
              }}
              className="mt-2 text-[10px] text-[#debfc1]/60 hover:text-[#ffb2b9] underline underline-offset-2 cursor-pointer"
            >
              {simulateDate ? 'Volver a la fecha real' : 'Probar: simular que ya llegó la fecha'}
            </button>
          </div>
        )}

        {/* Bloqueo dual: presencia de ambas pulseras */}
        {needsDual && (
          <div className="p-3 rounded-xl bg-[#201f21] border border-dashed border-[#574143] flex flex-col gap-2">
            <div className="flex items-center gap-2 justify-center">
              <div className="w-9 h-9 rounded-full bg-[#7f301b]/40 border border-[#fb7185]/50 flex items-center justify-center text-[#ffb2b9]">
                <span className="material-symbols-filled text-[18px]">lock</span>
              </div>
              <span className="text-[11px] text-[#ffb4a1] font-medium">Se abre cuando los dos escaneen su pulsera</span>
            </div>

            <div className="flex flex-col gap-1 text-[12px]">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${presence.selfOnline ? 'bg-emerald-400' : 'bg-zinc-500 animate-pulse'}`} />
                <span className={presence.selfOnline ? 'text-emerald-300' : 'text-[#debfc1]'}>
                  Tu pulsera: {presence.selfOnline ? 'Conectada ✓' : 'Esperando escaneo...'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${presence.partnerOnline ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                <span className={presence.partnerOnline ? 'text-emerald-300' : 'text-[#debfc1]'}>
                  Pulsera de tu pareja: {presence.partnerOnline ? 'Conectada ✓' : 'Esperando escaneo...'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void soundEngine.unlock();
                soundEngine.playNfcTap();
                presence.simulatePartnerScan();
              }}
              className="w-full mt-1 px-3 py-2 min-h-[40px] rounded-full bg-[#2a2a2c] hover:bg-[#353437] border border-[#353437] text-[12px] font-medium text-[#e5e1e4] flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[16px] text-[#ffb2b9]">contactless</span>
              Simular escaneo de pareja
            </button>
            <span className="text-[10px] text-[#debfc1]/60 text-center">
              Ambos escaneos deben ocurrir en un lapso de {PRESENCE_WINDOW_MS / 60000} minutos.
            </span>
          </div>
        )}

        {/* Bloqueo simple */}
        {needsTap && (
          <div className="p-3 rounded-xl bg-[#201f21] border border-dashed border-[#574143] text-center flex flex-col items-center gap-1.5 py-4">
            <div className="w-10 h-10 rounded-full bg-[#7f301b]/40 border border-[#fb7185]/50 flex items-center justify-center text-[#ffb2b9]">
              <span className="material-symbols-filled text-[20px]">lock</span>
            </div>
            <span className="text-[11px] text-[#ffb4a1] font-medium">Toca para abrir</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-[#2a2a2c]/60 flex items-center justify-between text-[11px]">
        {isDualNote ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onResetDemo(note);
            }}
            className="text-[#debfc1]/60 hover:text-[#ffb2b9] underline underline-offset-2 cursor-pointer"
          >
            Reiniciar demo
          </button>
        ) : (
          <span className="text-[#debfc1]">{note.locked ? 'Secreto cerrado' : 'Lectura completa'}</span>
        )}
        {!note.locked && (
          <span className="text-[#ffb2b9] font-medium group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
            Ver carta
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </span>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Vista principal                                                     */
/* ------------------------------------------------------------------ */

export const SecretNotesView: React.FC<SecretNotesViewProps> = ({
  notes,
  onAddNote,
  onUnlockNote,
  onRelockNote,
  currentUser,
  onBraceletTap,
}) => {
  const [selectedNote, setSelectedNote] = useState<SecretNote | null>(null);
  const [unlocking, setUnlocking] = useState<SecretNote | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [simulateDate, setSimulateDate] = useState(false);

  const [showComposeModal, setShowComposeModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [dualLock, setDualLock] = useState(true);
  const [newDate, setNewDate] = useState('');

  const partner = partnerOf(currentUser);
  const presence = usePresence(currentUser);

  // Ref para que solo se dispare un desbloqueo a la vez, sin efectos secundarios dentro de updaters de estado.
  const unlockingRef = useRef<SecretNote | null>(null);

  const startUnlock = useCallback((note: SecretNote) => {
    if (unlockingRef.current) return;
    unlockingRef.current = note;
    setUnlocking(note);
  }, []);

  const finishUnlock = useCallback(() => {
    const current = unlockingRef.current;
    if (!current) return;
    unlockingRef.current = null;
    setUnlocking(null);
    onUnlockNote(current.id);
    setSelectedNote({ ...current, locked: false, unlockedAt: new Date().toISOString() });
    setCelebrate(true);
  }, [onUnlockNote]);

  useEffect(() => {
    if (!celebrate) return;
    const id = window.setTimeout(() => setCelebrate(false), 4200);
    return () => window.clearTimeout(id);
  }, [celebrate]);

  const handleResetDemo = (note: SecretNote) => {
    presence.reset();
    setSimulateDate(false);
    setSelectedNote(null);
    onRelockNote(note.id);
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    soundEngine.playLoveChime();
    const unlockDate = newDate ? new Date(`${newDate}T00:00:00`).toISOString() : undefined;
    const dateInFuture = !!unlockDate && new Date(unlockDate).getTime() > Date.now();
    const dateText = unlockDate
      ? new Date(unlockDate).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
      : '';

    const newNote: SecretNote = {
      id: `note-${Date.now()}`,
      title: newTitle.trim(),
      author: currentUser,
      recipient: partner,
      createdAt: formatShortDate(new Date()),
      locked: dualLock || dateInFuture,
      unlockMode: dualLock ? 'dual' : 'none',
      unlockDate,
      unlockCondition: dualLock
        ? dateText
          ? `Se abre el ${dateText}, cuando ambos escaneen su pulsera`
          : 'Se abre cuando ambos escaneen su pulsera'
        : dateText
        ? `Se abre el ${dateText}`
        : 'Sin candado',
      content: newContent.trim(),
      themeColor: 'from-pink-950/40 to-rose-950/20',
    };

    onAddNote(newNote);
    setNewTitle('');
    setNewContent('');
    setNewDate('');
    setDualLock(true);
    setShowComposeModal(false);
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto pt-4 pb-12">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#1b1b1d]/70 backdrop-blur-2xl p-4 sm:p-5 md:p-6 rounded-2xl shadow-xl mb-5 sm:mb-6 border border-[#2a2a2c]/60">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#2a2a2c] text-[#ffb2b9] text-[10px] sm:text-[11px] font-semibold mb-1.5 sm:mb-2">
            <span className="material-symbols-filled text-[14px]">lock</span>
            <span>Cápsulas con desbloqueo de pareja</span>
          </div>
          <h1 className="text-[22px] sm:text-[26px] md:text-[28px] font-semibold text-[#e5e1e4]">Notas Secretas de Amor</h1>
          <p className="text-[12px] sm:text-[13px] text-[#debfc1] mt-0.5">
            Algunas cartas solo se abren cuando los dos escanean su pulsera Between Us. Sesión de {currentUser}.
          </p>
        </div>

        <button
          onClick={() => setShowComposeModal(true)}
          className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-[#fb7185]/20 active:scale-95"
        >
          <span className="material-symbols-outlined text-[18px]">edit_note</span>
          <span>Escribir Carta Secreta</span>
        </button>
      </div>

      {/* Grid of Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            currentUser={currentUser}
            presence={presence}
            simulateDate={simulateDate}
            onToggleSimulateDate={() => setSimulateDate((v) => !v)}
            onRead={setSelectedNote}
            onStartUnlock={startUnlock}
            onResetDemo={handleResetDemo}
          />
        ))}
      </div>

      {/* Animación de candado roto */}
      <AnimatePresence>{unlocking && <LockBreakOverlay key="lock-break" onDone={finishUnlock} />}</AnimatePresence>

      {/* Celebración */}
      {celebrate && <CelebrationBurst />}

      {/* Note Reader Modal */}
      <AnimatePresence>
        {selectedNote && !selectedNote.locked && (
          <motion.div
            key="reader"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-lg bg-[#FAF8F5] text-[#1e1e20] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 md:p-8 shadow-2xl relative border-t-4 sm:border-4 border-[#ffdadc] max-h-[92vh] overflow-y-auto pb-safe"
              initial={{ y: 40, scale: 0.97, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-3 sm:hidden"></div>

              <button
                onClick={() => setSelectedNote(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#1e1e20]/10 hover:bg-[#1e1e20]/20 text-[#1e1e20] flex items-center justify-center cursor-pointer transition-colors min-h-[44px] min-w-[44px]"
                aria-label="Cerrar"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>

              <div className="flex items-center gap-2 mb-2 text-[#737375] text-[11px] sm:text-[12px] font-mono uppercase tracking-widest pr-10">
                <span className="material-symbols-filled text-[16px] text-rose-500">favorite</span>
                <span>
                  De {selectedNote.author} para {selectedNote.recipient} • {selectedNote.createdAt}
                </span>
              </div>

              <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1e1e20] mb-3 sm:mb-4">{selectedNote.title}</h2>

              <div className="text-[15px] sm:text-[16px] leading-relaxed text-[#2a2a2c] font-sans italic bg-white/70 p-4 sm:p-5 rounded-xl shadow-inner border border-stone-200">
                “{selectedNote.content}”
              </div>

              <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-stone-200">
                <div className="flex items-center gap-1.5 text-[11px] text-[#737375]">
                  <span className="material-symbols-outlined text-[14px] text-emerald-600">verified</span>
                  <span>
                    {selectedNote.unlockMode === 'dual'
                      ? 'Abierta con las dos pulseras Between Us'
                      : 'Abierta con Between Us'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    void soundEngine.unlock();
                    soundEngine.playHeartbeat();
                    soundEngine.playLoveChime();
                    setSelectedNote(null);
                  }}
                  className="w-full sm:w-auto px-4 py-2 min-h-[44px] rounded-full bg-rose-500 hover:bg-rose-600 text-white font-semibold text-[13px] transition-colors cursor-pointer text-center"
                >
                  Guardar en el corazón
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compose Note Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#1b1b1d] border-t sm:border border-[#2a2a2c] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto pb-safe">
            <div className="w-10 h-1 bg-[#353437] rounded-full mx-auto mb-3 sm:hidden"></div>

            <button
              onClick={() => setShowComposeModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] flex items-center justify-center cursor-pointer min-h-[44px] min-w-[44px]"
              aria-label="Cerrar"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            <h3 className="text-[18px] font-semibold text-[#e5e1e4] mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ffb2b9]">favorite</span>
              <span>Escribir Carta para {partner}</span>
            </h3>

            <form onSubmit={handleCreateNote} className="flex flex-col gap-3">
              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Título de la carta</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Lo que más me gusta de ti hoy"
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Contenido de tu mensaje</label>
                <textarea
                  rows={4}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Escribe desde el corazón..."
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <label className="flex items-start gap-2 text-[12px] text-[#debfc1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={dualLock}
                  onChange={(e) => setDualLock(e.target.checked)}
                  className="accent-[#fb7185] w-4 h-4 rounded mt-0.5"
                />
                <span>Desbloqueo dual: se abre cuando tú y {partner} escaneen su pulsera</span>
              </label>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Abrir a partir de (opcional)</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9] [color-scheme:dark]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2a2a2c]">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#201f21] text-[#e5e1e4]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] font-semibold"
                >
                  Sellar y Enviar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
