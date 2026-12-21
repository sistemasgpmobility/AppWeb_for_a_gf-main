import React, { useEffect, useState } from 'react';
import { Track, UserName } from '../types';
import { soundEngine } from '../utils/audio';
import { formatClock } from '../utils/format';
import { TrackPlayer } from '../hooks/useTrackPlayer';
import { RecordedClip, useVoiceRecorder } from '../hooks/useVoiceRecorder';

interface SoundtrackViewProps {
  tracks: Track[];
  player: TrackPlayer;
  onAddTrack: (track: Track) => void;
  currentUser: UserName;
}

export const SoundtrackView: React.FC<SoundtrackViewProps> = ({ tracks, player, onAddTrack, currentUser }) => {
  const { currentTrack, currentIndex: currentTrackIndex, isPlaying } = player;
  const [rotation, setRotation] = useState(0);
  const [showDedicateModal, setShowDedicateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDedication, setNewDedication] = useState('');
  const [newAudioUrl, setNewAudioUrl] = useState('');

  const handleClipReady = (clip: RecordedClip) => {
    soundEngine.playLoveChime();
    const newTrack: Track = {
      id: `track-${Date.now()}`,
      number: tracks.length + 1,
      title: `Nota de voz de ${currentUser}`,
      subtitle: 'Grabado con amor para tu pareja',
      duration: formatClock(clip.durationSec),
      durationSec: clip.durationSec,
      coverUrl: currentTrack.coverUrl,
      isVoiceNote: true,
      author: currentUser,
      dedicatedMessage: 'Grabado desde el micrófono del teléfono.',
      audioUrl: clip.dataUrl,
      audioMime: clip.mime,
    };
    onAddTrack(newTrack);
  };

  const recorder = useVoiceRecorder(handleClipReady);
  const { isRecording, seconds: recordingSeconds } = recorder;

  useEffect(() => {
    let anim: number;
    if (isPlaying) {
      const step = () => {
        setRotation((prev) => (prev + 1.2) % 360);
        anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(anim);
  }, [isPlaying]);

  const toggleRecording = async () => {
    void soundEngine.unlock();
    if (isRecording) {
      recorder.stop();
    } else {
      // Pausa la música para que no se grabe en la nota
      if (isPlaying) player.togglePlay();
      const ok = await recorder.start();
      if (ok) {
        soundEngine.playNfcTap();
        soundEngine.haptic(40);
      }
    }
  };

  const handleCreateDedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    soundEngine.playLoveChime();
    const newTrack: Track = {
      id: `track-${Date.now()}`,
      number: tracks.length + 1,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || `Dedicado por ${currentUser}`,
      duration: newAudioUrl.trim() ? '--:--' : '3:15',
      durationSec: newAudioUrl.trim() ? 0 : 195,
      coverUrl: currentTrack.coverUrl,
      author: currentUser,
      dedicatedMessage: newDedication.trim() || 'Nuestra melodía especial.',
      audioUrl: newAudioUrl.trim() || undefined,
    };

    onAddTrack(newTrack);
    setNewTitle('');
    setNewSubtitle('');
    setNewDedication('');
    setNewAudioUrl('');
    setShowDedicateModal(false);
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto pt-4 pb-12">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#1b1b1d]/70 backdrop-blur-2xl p-4 sm:p-5 md:p-6 rounded-2xl shadow-xl mb-5 sm:mb-6 border border-[#2a2a2c]/60">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#2a2a2c] text-[#ffb2b9] text-[10px] sm:text-[11px] font-semibold mb-1.5 sm:mb-2">
            <span className="material-symbols-outlined text-[14px]">graphic_eq</span>
            <span>Banda Sonora Compartida • Sincronizada</span>
          </div>
          <h1 className="text-[22px] sm:text-[26px] md:text-[28px] font-semibold text-[#e5e1e4]">
            Sintonía de Sofía y Mateo
          </h1>
          <p className="text-[12px] sm:text-[13px] text-[#debfc1] mt-0.5">
            Las canciones y notas de voz que resuenan en vuestras pulseras Between Us.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 sm:pt-0">
          <button
            onClick={() => setShowDedicateModal(true)}
            className="flex-1 sm:flex-initial px-3.5 py-2 min-h-[44px] bg-[#201f21] hover:bg-[#2a2a2c] border border-[#353437] text-[#e5e1e4] rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#ffb2b9]">add</span>
            <span>Dedicar Canción</span>
          </button>

          <button
            onClick={toggleRecording}
            className={`flex-1 sm:flex-initial px-3.5 py-2 min-h-[44px] rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg active:scale-95 ${
              isRecording
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] shadow-[#fb7185]/20'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isRecording ? 'stop' : 'mic'}
            </span>
            <span>
              {isRecording
                ? `Grabando (${formatClock(recordingSeconds)})`
                : 'Grabar Nota'}
            </span>
          </button>
        </div>
      </div>

      {(recorder.error || player.error) && (
        <p className="mb-4 text-[12px] text-amber-300 bg-amber-950/30 border border-amber-800/40 rounded-xl px-4 py-2" role="alert">
          {recorder.error || player.error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Big Turntable Deck (5 cols) */}
        <div className="lg:col-span-5 bg-[#1b1b1d]/80 backdrop-blur-xl p-6 rounded-2xl border border-[#2a2a2c]/60 shadow-2xl flex flex-col items-center text-center">
          <span className="text-[11px] uppercase tracking-wider text-[#debfc1] font-semibold mb-4">
            Tornamesa Analógica NFC
          </span>

          {/* Turntable Platter */}
          <div className="w-56 h-56 rounded-full p-2 bg-[#0d0d0f] shadow-[inset_0_4px_12px_rgba(0,0,0,0.8)] border border-[#2a2a2c] flex items-center justify-center relative">
            {/* Vinyl */}
            <div
              className="w-52 h-52 rounded-full shadow-2xl relative flex items-center justify-center transition-transform ease-out"
              style={{
                transform: `rotate(${rotation}deg)`,
                background:
                  'radial-gradient(circle, #242426 15%, #111 25%, #2a2a2c 40%, #151518 55%, #252528 70%, #0d0d0f 92%)',
              }}
            >
              <div className="absolute inset-2 rounded-full border border-white/5"></div>
              <div className="absolute inset-5 rounded-full border border-white/5"></div>
              <div className="absolute inset-8 rounded-full border border-white/5"></div>

              {/* Center art */}
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#353437] relative flex items-center justify-center shadow-lg">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover select-none"
                />
                <div className="absolute w-4 h-4 rounded-full bg-[#FAF8F5] border-2 border-black/60"></div>
              </div>
            </div>

            {/* Simulated Tone Arm */}
            <div
              className={`absolute -top-3 right-3 w-16 h-28 border-r-4 border-t-4 border-[#debfc1]/60 rounded-tr-2xl origin-top-right transition-transform duration-700 pointer-events-none ${
                isPlaying ? 'rotate-12' : '-rotate-6'
              }`}
            ></div>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-end justify-center gap-1.5 h-8 my-5">
            {[40, 75, 30, 90, 60, 85, 45, 100, 70, 50, 80, 35].map((h, i) => (
              <span
                key={i}
                className="w-1.5 bg-[#fb7185] rounded-full transition-all duration-200"
                style={{
                  height: isPlaying ? `${Math.max(15, (h * (Math.sin(Date.now() / 200 + i) + 1.2)) / 2)}%` : '20%',
                  opacity: isPlaying ? 0.9 : 0.3,
                }}
              ></span>
            ))}
          </div>

          <h3 className="text-[20px] font-semibold text-[#e5e1e4] leading-snug">
            {currentTrack.title}
          </h3>
          <p className="text-[13px] text-[#debfc1] mt-0.5">
            {currentTrack.subtitle}
          </p>

          {currentTrack.dedicatedMessage && (
            <div className="mt-4 p-3 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[12px] text-[#debfc1] italic max-w-xs">
              “{currentTrack.dedicatedMessage}”
            </div>
          )}

          {/* Progreso */}
          <div className="w-full max-w-xs mt-4">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                player.seek(((e.clientX - rect.left) / rect.width) * 100);
              }}
              className="w-full py-2 -my-1 cursor-pointer"
            >
              <div className="w-full h-2 rounded-full bg-[#353437]/80 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ffb4a1] to-[#fb7185] rounded-full"
                  style={{ width: `${player.progress}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-[#debfc1] text-[10px] mt-0.5 font-mono">
              <span>{formatClock(player.currentTime)}</span>
              <span>{player.duration > 0 ? formatClock(player.duration) : currentTrack.duration}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-4">
            <button
              onClick={player.prev}
              className="w-10 h-10 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">skip_previous</span>
            </button>

            <button
              onClick={player.togglePlay}
              className="w-14 h-14 rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] flex items-center justify-center shadow-xl shadow-[#fb7185]/30 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-filled text-[32px]">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            <button
              onClick={player.next}
              className="w-10 h-10 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">skip_next</span>
            </button>
          </div>
        </div>

        {/* Playlist & Voice Notes List (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-[#1b1b1d]/80 backdrop-blur-xl p-5 md:p-6 rounded-2xl border border-[#2a2a2c]/60 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[18px] font-semibold text-[#e5e1e4] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ffb2b9]">queue_music</span>
                <span>Mixtape de Nuestra Relación ({tracks.length})</span>
              </h2>
              <span className="text-[11px] text-[#debfc1]">
                Sincronizado en tiempo real
              </span>
            </div>

            <div className="space-y-2">
              {tracks.map((t, idx) => {
                const isActive = idx === currentTrackIndex;
                return (
                  <div
                    key={t.id}
                    onClick={() => player.selectTrack(idx, { autoplay: true })}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#2a2a2c] border-[#ffb2b9]/40 text-[#e5e1e4]'
                        : 'bg-[#201f21]/60 hover:bg-[#201f21] border-[#2a2a2c]/50 text-[#debfc1]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[#0e0e10]">
                        <img src={t.coverUrl} alt={t.title} className="w-full h-full object-cover" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[13px] font-medium truncate ${isActive ? 'text-[#ffb2b9]' : 'text-[#e5e1e4]'}`}>
                            {t.number}. {t.title}
                          </span>
                          {t.isVoiceNote && (
                            <span className="px-1.5 py-0.2 rounded bg-[#7f301b]/50 text-[#ffdbd2] text-[9px] uppercase font-bold">
                              Voz
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#debfc1] truncate block">
                          {t.subtitle} • Por {t.author}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[12px] font-mono text-[#debfc1]">{isActive && player.duration > 0 ? formatClock(player.duration) : t.duration}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isActive) player.togglePlay();
                          else player.selectTrack(idx, { autoplay: true });
                        }}
                        className="w-8 h-8 rounded-full bg-[#1b1b1d] hover:bg-[#353437] flex items-center justify-center text-[#ffb2b9] transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-filled text-[18px]">
                          {isActive && isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Dedicate Song Modal */}
      {showDedicateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#1b1b1d] border-t sm:border border-[#2a2a2c] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto pb-safe">
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 bg-[#353437] rounded-full mx-auto mb-3 sm:hidden"></div>

            <button
              onClick={() => setShowDedicateModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] flex items-center justify-center cursor-pointer min-h-[44px] min-w-[44px]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            <h3 className="text-[18px] font-semibold text-[#e5e1e4] mb-3">
              Dedicar Canción a la Pulsera
            </h3>

            <form onSubmit={handleCreateDedication} className="flex flex-col gap-3">
              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Título de la Canción</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Perfect - Ed Sheeran"
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Subtítulo o Momento</label>
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Ej: La que bailamos en la boda de Laura"
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Enlace del audio MP3 (opcional)</label>
                <input
                  type="url"
                  value={newAudioUrl}
                  onChange={(e) => setNewAudioUrl(e.target.value)}
                  placeholder="https://.../cancion.mp3"
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
                <span className="text-[10px] text-[#debfc1]/60 mt-1 block">Sin enlace, la canción suena con la melodía sintética.</span>
              </div>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Mensaje de Amor</label>
                <textarea
                  rows={2}
                  value={newDedication}
                  onChange={(e) => setNewDedication(e.target.value)}
                  placeholder="Escribe unas palabras para cuando suene en su pulsera..."
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDedicateModal(false)}
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#201f21] text-[#e5e1e4]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] font-semibold"
                >
                  Guardar en Mixtape
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
