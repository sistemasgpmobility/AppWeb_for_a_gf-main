import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Memory, Track, UserName } from '../types';
import { soundEngine } from '../utils/audio';
import { formatClock, memoryDateLabel, timeAgo } from '../utils/format';
import { TrackPlayer } from '../hooks/useTrackPlayer';

interface SharedMomentsViewProps {
  heroMemory: Memory;
  memories: Memory[];
  tracks: Track[];
  player: TrackPlayer;
  currentUser: UserName;
  onOpenUploadModal: () => void;
  onSelectMemory: (mem: Memory) => void;
  onToggleMemoryLike: (id: string) => void;
  onLoveTap: () => void;
  loveCount: number;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  scale: number;
}

export const SharedMomentsView: React.FC<SharedMomentsViewProps> = ({
  heroMemory,
  memories,
  tracks,
  player,
  currentUser,
  onOpenUploadModal,
  onSelectMemory,
  onToggleMemoryLike,
  onLoveTap,
  loveCount,
}) => {
  const { currentTrack, currentIndex: currentTrackIndex, isPlaying, progress } = player;
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const nextHeartId = useRef(0);
  const vinylRotation = useRef(0);
  const [rotationDeg, setRotationDeg] = useState(0);

  // Giro suave del vinilo mientras suena
  useEffect(() => {
    let animFrame: number;
    if (isPlaying) {
      const updateRotation = () => {
        vinylRotation.current = (vinylRotation.current + 1.2) % 360;
        setRotationDeg(vinylRotation.current);
        animFrame = requestAnimationFrame(updateRotation);
      };
      animFrame = requestAnimationFrame(updateRotation);
    }
    return () => cancelAnimationFrame(animFrame);
  }, [isPlaying]);

  const formattedTime = formatClock(player.currentTime);
  const totalLabel = player.duration > 0 ? formatClock(player.duration) : currentTrack.duration;

  const handleHeartPulse = () => {
    void soundEngine.unlock();
    onLoveTap();
    soundEngine.playHeartbeat();
    soundEngine.playLoveChime();
    soundEngine.haptic([40, 30, 40]);

    const newHeart: FloatingHeart = {
      id: nextHeartId.current++,
      x: (Math.random() - 0.5) * 60,
      y: -40 - Math.random() * 50,
      scale: 0.8 + Math.random() * 0.8,
    };

    setFloatingHearts((prev) => [...prev, newHeart]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 850);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    player.seek(((e.clientX - rect.left) / rect.width) * 100);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Glowing Ambient Accents Behind Layout */}
      <div className="relative w-full max-w-[1140px] mx-auto">
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ffb2b9]/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        <div className="absolute top-96 -right-24 w-80 h-80 bg-[#7f301b]/20 rounded-full blur-[100px] pointer-events-none -z-10"></div>

        {/* 1. HEADER COMPACTO & METADATOS NFC */}
        <section className="w-full pt-1 sm:pt-4 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#1b1b1d]/70 backdrop-blur-2xl p-3.5 sm:p-5 md:p-6 rounded-2xl shadow-xl relative overflow-hidden border border-[#2a2a2c]/60">
            {/* Live NFC Connection Badge & Identity */}
            <div className="flex flex-col gap-1">
              <div className="inline-flex items-center gap-1.5 self-start px-3 py-0.5 sm:py-1 rounded-full bg-[#353437]/60 backdrop-blur-md border border-white/5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fb7185] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#fb7185]"></span>
                </span>
                <span className="material-symbols-filled text-[15px] sm:text-[16px] text-[#ffb2b9]">
                  sensors
                </span>
                <span className="text-[11px] sm:text-[12px] font-medium text-[#e5e1e4] tracking-wide">
                  Enlace NFC Verificado ✓
                </span>
              </div>

              <div className="flex items-center gap-2 mt-0.5 sm:mt-1">
                <h1 className="text-[22px] sm:text-[28px] md:text-[32px] leading-tight text-[#e5e1e4] font-semibold tracking-tight">
                  Nuestros Momentos
                </h1>
                <span className="material-symbols-outlined text-[#ffb2b9] text-[20px] sm:text-[24px] animate-pulse">
                  arrow_back_ios_new
                </span>
              </div>

              {/* Bracelet Metadata */}
              <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-0.5 text-[#debfc1] text-[11px] sm:text-[12px] font-medium">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-filled text-[14px] text-[#ffb2b9]">favorite</span>
                  Pulsera activa de {currentUser}
                </span>
                <span className="text-[#c8c6c4]/40">•</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-emerald-400">sync</span>
                  Sincronizado en tiempo real
                </span>
              </div>
            </div>

            {/* Quick Upload Action Button (+) */}
            <div className="flex items-center gap-2 self-stretch sm:self-center">
              <button
                onClick={onOpenUploadModal}
                className="group w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 min-h-[44px] bg-[#fb7185] text-[#6f0122] hover:bg-[#ffb2b9] transition-all duration-300 rounded-full shadow-lg shadow-[#fb7185]/20 active:scale-95 cursor-pointer font-semibold"
                id="open-upload-modal"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-300 group-hover:rotate-90">
                  add
                </span>
                <span className="text-[13px] tracking-wide">Nueva Foto</span>
              </button>
            </div>
          </div>
        </section>

        {/* MAIN TWO-COLUMN RESPONSIVE LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: FOTO DEL DÍA POLAROID (5 cols) */}
          <section className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full bg-[#1b1b1d]/90 backdrop-blur-xl p-4 rounded-2xl shadow-2xl relative transition-transform duration-500 hover:-translate-y-1 border border-[#2a2a2c]/60">
              {/* Section Tag */}
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#ffb2b9] text-[18px]">
                    photo_camera
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#debfc1] font-semibold">
                    Foto del Día • Tiempo Real
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ffb2b9]/10 text-[#ffb2b9] text-[10px] font-semibold">
                  Sincronizada
                </span>
              </div>

              {/* Polaroid: al cambiar la Foto del Día la anterior sale y entra la nueva */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={heroMemory.id}
                  onClick={() => onSelectMemory(heroMemory)}
                  className="w-full bg-[#FAF8F5] text-[#1e1e20] p-3 pb-7 rounded-xl shadow-xl cursor-pointer group"
                  initial={{ opacity: 0, y: 36, rotate: -7, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, rotate: -1, scale: 1 }}
                  exit={{ opacity: 0, y: -28, rotate: 6, scale: 0.94 }}
                  whileHover={{ rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                >
                  <div className="relative w-full aspect-[4/5] rounded-sm overflow-hidden bg-[#353437]">
                    <img
                      className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-105"
                      alt="Foto del día de la pareja"
                      src={heroMemory.imageUrl}
                    />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0e0e10]/80 backdrop-blur-md text-[#e5e1e4]">
                      <span className="w-2 h-2 rounded-full bg-[#fb7185] animate-ping"></span>
                      <span className="text-[10px] font-medium">Subida {timeAgo(heroMemory.createdAt)}</span>
                    </div>

                    <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-[#0e0e10]/70 backdrop-blur-md text-[#e5e1e4] text-[10px] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-[#ffb2b9]">location_on</span>
                      <span>{heroMemory.location}</span>
                    </div>
                  </div>

                  <div className="mt-4 px-1 flex flex-col gap-1 text-center">
                    <p className="text-[17px] text-[#2a2a2c] italic tracking-tight font-medium font-sans">
                      {heroMemory.caption}
                    </p>
                    <span className="text-[11px] font-mono tracking-widest uppercase text-[#737375]">
                      {heroMemory.timestamp}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Love Reaction Bar */}
              <div className="mt-4 w-full flex items-center justify-between px-2 bg-[#201f21]/60 p-2 rounded-full backdrop-blur-sm border border-[#2a2a2c]/40">
                <div className="flex items-center gap-2 pl-2">
                  <span className="material-symbols-filled text-[#ffb2b9] text-[20px]">
                    favorite
                  </span>
                  <span className="text-[12px] font-semibold text-[#e5e1e4]">
                    {loveCount} toques de amor
                  </span>
                </div>

                {/* Interactive Heart Pulse Button */}
                <button
                  onClick={handleHeartPulse}
                  className="relative group flex items-center justify-center w-12 h-12 rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] shadow-md shadow-[#fb7185]/30 active:scale-90 transition-transform cursor-pointer"
                  id="tap-love-btn"
                  title="Enviar toque de amor"
                >
                  <span className="material-symbols-filled text-[24px] transition-transform group-hover:scale-125">
                    favorite
                  </span>

                  {/* Corazones flotantes */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    {floatingHearts.map((h) => (
                      <motion.span
                        key={h.id}
                        className="material-symbols-filled absolute text-[#ffb2b9] text-[22px] pointer-events-none select-none"
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                        animate={{ x: h.x, y: h.y, opacity: 0, scale: h.scale }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      >
                        favorite
                      </motion.span>
                    ))}
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: REPRODUCTOR DE MÚSICA & RECUERDOS (7 cols) */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* 3. REPRODUCTOR DE MÚSICA INTEGRADO (APPLE MUSIC / GLASSMORPHISM) */}
            <div className="w-full bg-[#1b1b1d]/80 backdrop-blur-2xl p-5 md:p-6 rounded-2xl shadow-2xl relative overflow-hidden border border-[#2a2a2c]/60">
              {/* Soft Artwork Glow Spill */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#fb7185]/15 rounded-full blur-[80px] pointer-events-none"></div>

              {/* Player Header Title */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ffb4a1] text-[20px]">
                    graphic_eq
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#debfc1] font-semibold">
                    Sintonía de la Pareja
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2a2a2c] text-[#debfc1] text-[10px] font-medium border border-white/5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-[#ffb2b9] animate-pulse' : 'bg-zinc-500'}`}></span>
                  <span>{currentTrack.audioUrl ? 'Audio real' : 'Sintonía en vivo'}</span>
                </div>
              </div>

              {/* Main Player Display Area */}
              <div className="flex flex-col sm:flex-row items-center gap-5 md:gap-6">
                {/* Vinyl Turntable Mockup with Spinning Animation */}
                <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
                  {/* Vinyl Disc Body */}
                  <div
                    className="w-36 h-36 rounded-full shadow-2xl relative flex items-center justify-center transition-transform ease-out"
                    style={{
                      transform: `rotate(${rotationDeg}deg)`,
                      background:
                        'radial-gradient(circle, #222 20%, #111 25%, #2a2a2c 40%, #151518 55%, #252528 70%, #0d0d0f 90%)',
                    }}
                  >
                    {/* Vinyl Grooves Illusion */}
                    <div className="absolute inset-1 rounded-full border border-white/5 opacity-50"></div>
                    <div className="absolute inset-3 rounded-full border border-white/5 opacity-40"></div>
                    <div className="absolute inset-6 rounded-full border border-white/5 opacity-30"></div>

                    {/* Vinyl Center Label Art */}
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#353437] shadow-inner relative flex items-center justify-center">
                      <img
                        className="w-full h-full object-cover select-none"
                        alt="Album artwork"
                        src={currentTrack.coverUrl}
                      />
                      {/* Spindle hole */}
                      <div className="absolute w-3 h-3 rounded-full bg-[#FAF8F5] border border-black/50"></div>
                    </div>
                  </div>
                </div>

                {/* Song Info & Time Controls */}
                <div className="flex flex-col w-full min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="min-w-0">
                      <h3 className="text-[20px] text-[#e5e1e4] font-semibold truncate leading-tight">
                        {currentTrack.title}
                      </h3>
                      <p className="text-[13px] text-[#debfc1] truncate">
                        {currentTrack.subtitle}
                      </p>
                    </div>
                    <button
                      onClick={onLoveTap}
                      className="w-9 h-9 rounded-full bg-[#2a2a2c]/80 hover:bg-[#353437] flex items-center justify-center text-[#ffb2b9] transition-colors cursor-pointer"
                      title="Guardar en favoritas"
                    >
                      <span className="material-symbols-filled text-[18px]">favorite</span>
                    </button>
                  </div>

                  {/* Interactive Progress Bar with touch target padding */}
                  <div className="w-full mt-2">
                    <div
                      onClick={handleSeek}
                      className="w-full py-2 -my-1 cursor-pointer relative group"
                    >
                      <div className="w-full h-2.5 sm:h-2 rounded-full bg-[#353437]/80 relative overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#ffb4a1] to-[#fb7185] rounded-full transition-all duration-150"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[#debfc1] text-[10px] mt-0.5 font-mono">
                      <span>{formattedTime}</span>
                      <span>{totalLabel}</span>
                    </div>
                  </div>

                  {/* Control Disc Buttons with min-h 44px */}
                  <div className="flex items-center justify-center sm:justify-start gap-3 sm:gap-4 mt-2">
                    <button
                      onClick={player.prev}
                      className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-all active:scale-90 cursor-pointer min-h-[44px] min-w-[44px]"
                      title="Canción anterior"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        skip_previous
                      </span>
                    </button>

                    {/* Center Highlighted Play/Pause */}
                    <button
                      onClick={player.togglePlay}
                      className="w-14 h-14 rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] shadow-xl flex items-center justify-center transition-all active:scale-95 shadow-[#fb7185]/30 cursor-pointer min-h-[56px] min-w-[56px]"
                      title={isPlaying ? 'Pausar' : 'Reproducir'}
                    >
                      <span className="material-symbols-filled text-[30px]">
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>

                    <button
                      onClick={player.next}
                      className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-all active:scale-90 cursor-pointer min-h-[44px] min-w-[44px]"
                      title="Siguiente canción"
                    >
                      <span className="material-symbols-outlined text-[20px]">skip_next</span>
                    </button>

                    <button
                      onClick={player.restart}
                      className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] hover:text-[#e5e1e4] flex items-center justify-center transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
                      title="Reiniciar pista"
                    >
                      <span className="material-symbols-outlined text-[18px]">repeat</span>
                    </button>
                  </div>
                </div>
              </div>

              {player.error && (
                <p className="mt-3 text-[11px] text-amber-300 bg-amber-950/30 border border-amber-800/40 rounded-lg px-3 py-1.5" role="alert">
                  {player.error}
                </p>
              )}

              {/* Tracklist / Pistas Especiales Seleccionadas */}
              <div className="mt-5 pt-3 bg-[#0e0e10]/40 rounded-xl p-2 flex flex-col gap-1 border border-[#2a2a2c]/30">
                <span className="px-2 text-[10px] uppercase tracking-wider text-[#debfc1] mb-1 font-semibold">
                  Pistas dedicadas para ti
                </span>

                {tracks.map((track, idx) => {
                  const isActive = idx === currentTrackIndex;
                  return (
                    <div
                      key={track.id}
                      onClick={() => player.selectTrack(idx, { autoplay: true })}
                      className={`flex items-center justify-between p-2 px-3 rounded-full cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#2a2a2c]/80 text-[#e5e1e4] font-medium border border-[#353437]'
                          : 'hover:bg-[#201f21]/60 text-[#e5e1e4]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {track.isVoiceNote ? (
                          <span className="material-symbols-outlined text-[#ffb4a1] text-[18px] flex-shrink-0">
                            mic
                          </span>
                        ) : isActive && isPlaying ? (
                          <span className="material-symbols-outlined text-[#ffb2b9] text-[18px] flex-shrink-0 animate-pulse">
                            volume_up
                          </span>
                        ) : (
                          <span className="material-symbols-outlined text-[#debfc1] text-[18px] flex-shrink-0">
                            music_note
                          </span>
                        )}

                        <div className="truncate text-[13px]">
                          <span className={isActive ? 'font-semibold text-[#e5e1e4]' : 'text-[#e5e1e4]'}>
                            {track.number}. {track.title}
                          </span>
                          <span className="text-[#debfc1] text-[12px] block sm:inline sm:ml-2 truncate">
                            • {track.subtitle}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span
                          className={`text-[12px] ${
                            isActive ? 'text-[#ffb2b9] font-semibold' : 'text-[#debfc1]'
                          }`}
                        >
                          {track.duration}
                        </span>
                        {track.isVoiceNote && (
                          <span className="px-2 py-0.5 rounded-full bg-[#7f301b]/60 text-[#ffdbd2] text-[10px] font-semibold">
                            Voz
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. GALERÍA DE RECUERDOS (BENTO GRID) */}
            <div className="w-full flex flex-col gap-4">
              {/* Bento Header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ffb2b9] text-[22px]">
                    auto_stories
                  </span>
                  <h2 className="text-[20px] text-[#e5e1e4] font-semibold">
                    Nuestros Recuerdos
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2a2a2c]/80 text-[#e5e1e4] text-[11px] border border-white/5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#ffb2b9] animate-pulse"></span>
                  <span>Galería en vivo</span>
                </div>
              </div>

              {/* Dynamic 2-Column Bento Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AnimatePresence initial={false}>
                {memories.map((mem) => (
                  <motion.div
                    layout
                    key={mem.id}
                    initial={{ opacity: 0, scale: 0.88, y: -16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                    onClick={() => onSelectMemory(mem)}
                    className="group relative bg-[#1b1b1d]/90 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl p-3 flex flex-col justify-between transition-all duration-300 hover:border-[#ffb2b9]/40 border border-[#2a2a2c]/60 cursor-pointer"
                  >
                    <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#201f21]">
                      <img
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                        alt={mem.title}
                        src={mem.imageUrl}
                      />

                      {/* Frosted Date Pill */}
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0e0e10]/80 backdrop-blur-md text-[10px] text-[#e5e1e4] flex items-center gap-1 border border-white/10 font-medium">
                        <span className="material-symbols-outlined text-[13px] text-[#ffb2b9]">
                          calendar_today
                        </span>
                        <span>{memoryDateLabel(mem.createdAt, mem.date)}</span>
                      </div>

                      {/* Interactive Mini Heart Action */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playHeartbeat();
                          onToggleMemoryLike(mem.id);
                        }}
                        className={`absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#0e0e10]/80 backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer ${
                          mem.likedByMe ? 'text-[#ffb2b9]' : 'text-zinc-400 hover:text-[#ffb2b9]'
                        }`}
                        title="Me encanta"
                      >
                        <span className="material-symbols-filled text-[16px]">favorite</span>
                      </button>
                    </div>

                    <div className="mt-3 px-1 flex items-center justify-between">
                      <p className="text-[14px] text-[#e5e1e4] font-medium truncate">
                        {mem.title}
                      </p>
                      <span className="text-[#debfc1] text-[11px] flex-shrink-0 ml-2">
                        {mem.category}
                      </span>
                    </div>
                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
