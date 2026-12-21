import { useCallback, useEffect, useRef, useState } from 'react';
import { Track } from '../types';
import { soundEngine } from '../utils/audio';

export interface TrackPlayer {
  currentIndex: number;
  currentTrack: Track;
  isPlaying: boolean;
  /** 0 a 100 */
  progress: number;
  currentTime: number;
  /** Duración real del audio, o la declarada si la pista es sintética. */
  duration: number;
  error: string | null;
  togglePlay: () => void;
  selectTrack: (index: number, opts?: { autoplay?: boolean }) => void;
  next: () => void;
  prev: () => void;
  seek: (percent: number) => void;
  restart: () => void;
}

/**
 * Un solo reproductor para toda la app.
 * - Si la pista tiene `audioUrl` (MP3 real o nota de voz grabada) usa un <audio> HTML5.
 * - Si no la tiene, usa el sonido sintético de Web Audio como antes.
 * Las llamadas a play() se hacen dentro del manejador del clic para cumplir las reglas de iOS/Android.
 */
export function useTrackPlayer(tracks: Track[]): TrackPlayer {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [realDuration, setRealDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tracksRef = useRef(tracks);
  tracksRef.current = tracks;
  const indexRef = useRef(0);
  // isPlaying en ref para leerlo dentro de callbacks sin recrearlos
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;

  const safeIndex = Math.min(currentIndex, Math.max(0, tracks.length - 1));
  const currentTrack = tracks[safeIndex] ?? tracks[0];

  if (!audioRef.current && typeof Audio !== 'undefined') {
    const el = new Audio();
    el.preload = 'metadata';
    audioRef.current = el;
  }

  const stopSynth = useCallback(() => soundEngine.stopMusic(), []);

  /** Arranca la pista indicada. Se llama de forma síncrona desde un gesto del usuario. */
  const startTrack = useCallback(
    (index: number) => {
      const track = tracksRef.current[index];
      const el = audioRef.current;
      if (!track || !el) return;
      setError(null);
      void soundEngine.unlock();

      if (track.audioUrl) {
        stopSynth();
        if (el.src !== track.audioUrl) {
          el.src = track.audioUrl;
        }
        el.play().then(
          () => setIsPlaying(true),
          () => {
            setIsPlaying(false);
            setError('No se pudo reproducir este audio. Revisa el enlace o toca de nuevo.');
          }
        );
      } else {
        el.pause();
        if (track.isVoiceNote) soundEngine.playVoiceNoteSample();
        else soundEngine.startMusic(index);
        setIsPlaying(true);
      }
    },
    [stopSynth]
  );

  const pauseAll = useCallback(() => {
    audioRef.current?.pause();
    stopSynth();
    setIsPlaying(false);
  }, [stopSynth]);

  const selectTrack = useCallback(
    (index: number, opts?: { autoplay?: boolean }) => {
      const list = tracksRef.current;
      if (!list.length) return;
      const i = ((index % list.length) + list.length) % list.length;
      const changed = i !== indexRef.current;
      indexRef.current = i;
      setCurrentIndex(i);
      if (changed) {
        setProgress(0);
        setCurrentTime(0);
        setRealDuration(0);
        audioRef.current?.pause();
        stopSynth();
      }
      const shouldPlay = opts?.autoplay ?? isPlayingRef.current;
      if (shouldPlay) startTrack(i);
      else if (changed) setIsPlaying(false);
    },
    [startTrack, stopSynth]
  );

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) pauseAll();
    else startTrack(indexRef.current);
  }, [pauseAll, startTrack]);

  const next = useCallback(() => selectTrack(indexRef.current + 1), [selectTrack]);
  const prev = useCallback(() => selectTrack(indexRef.current - 1), [selectTrack]);

  const seek = useCallback((percent: number) => {
    const pct = Math.max(0, Math.min(100, percent));
    const el = audioRef.current;
    const track = tracksRef.current[indexRef.current];
    if (track?.audioUrl && el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = (pct / 100) * el.duration;
    }
    setProgress(pct);
  }, []);

  const restart = useCallback(() => seek(0), [seek]);

  // Eventos del <audio> real
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => {
      if (!el.duration || !Number.isFinite(el.duration)) return;
      setCurrentTime(el.currentTime);
      setProgress((el.currentTime / el.duration) * 100);
    };
    const onMeta = () => setRealDuration(Number.isFinite(el.duration) ? el.duration : 0);
    const onEnded = () => selectTrack(indexRef.current + 1, { autoplay: true });
    const onErr = () => {
      if (el.src) {
        setIsPlaying(false);
        setError('No se pudo cargar el audio. Revisa el enlace.');
      }
    };
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onErr);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onErr);
    };
  }, [selectTrack]);

  // Progreso simulado para pistas sintéticas
  useEffect(() => {
    if (!isPlaying || currentTrack?.audioUrl) return;
    const total = currentTrack?.durationSec || 180;
    const id = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + (0.5 / total) * 100));
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack?.id, currentTrack?.audioUrl, currentTrack?.durationSec]);

  // Si se borra la pista actual o cambia la lista
  useEffect(() => {
    if (currentIndex > tracks.length - 1) {
      indexRef.current = 0;
      setCurrentIndex(0);
    }
  }, [tracks.length, currentIndex]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      soundEngine.stopMusic();
    };
  }, []);

  const duration = currentTrack?.audioUrl ? realDuration : currentTrack?.durationSec ?? 0;
  const shownTime = currentTrack?.audioUrl ? currentTime : (progress / 100) * duration;

  return {
    currentIndex: safeIndex,
    currentTrack,
    isPlaying,
    progress,
    currentTime: shownTime,
    duration,
    error,
    togglePlay,
    selectTrack,
    next,
    prev,
    seek,
    restart,
  };
}
