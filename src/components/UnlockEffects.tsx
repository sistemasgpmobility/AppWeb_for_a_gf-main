import React, { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { soundEngine } from '../utils/audio';

const COLORS = ['#ffb2b9', '#fb7185', '#ffdbd2', '#fbbf24', '#ffffff'];

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
}

function makeParticles(count: number, radius: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = radius * (0.5 + Math.random() * 0.8);
    return {
      id: i,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: 4 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      delay: Math.random() * 0.12,
    };
  });
}

interface LockBreakOverlayProps {
  /** Se llama cuando termina la animación y hay que mostrar la carta. */
  onDone: () => void;
}

/** Candado que tiembla, se rompe con un destello y suelta partículas. Dura unos 2 segundos. */
export const LockBreakOverlay: React.FC<LockBreakOverlayProps> = ({ onDone }) => {
  const reduce = useReducedMotion();
  const particles = useMemo(() => makeParticles(30, 170), []);
  // onDone en ref: así los re-renders del padre no reinician los temporizadores.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    soundEngine.playNfcTap();
    soundEngine.haptic([60, 40, 60]);
    const chime = window.setTimeout(() => {
      soundEngine.playLoveChime();
      soundEngine.playHeartbeat();
      soundEngine.haptic([120, 60, 120]);
    }, reduce ? 100 : 800);
    const done = window.setTimeout(() => doneRef.current(), reduce ? 600 : 2100);
    return () => {
      window.clearTimeout(chime);
      window.clearTimeout(done);
    };
  }, [reduce]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center w-40 h-40">
        {/* Aura */}
        <motion.div
          className="absolute inset-0 rounded-full bg-[#fb7185]/30 blur-2xl"
          animate={reduce ? undefined : { scale: [1, 1.3, 1, 2.2], opacity: [0.4, 0.7, 0.5, 0] }}
          transition={{ duration: 1.9, times: [0, 0.3, 0.6, 1] }}
        />

        {/* Candado cerrado: tiembla y se desvanece */}
        <motion.span
          className="material-symbols-filled absolute text-[#ffb2b9] text-[84px]"
          initial={{ scale: 1, opacity: 1 }}
          animate={
            reduce
              ? { opacity: 0 }
              : { rotate: [0, -10, 10, -8, 8, -4, 0, 0], scale: [1, 1, 1, 1, 1, 1.1, 1.25, 0.6], opacity: [1, 1, 1, 1, 1, 1, 1, 0] }
          }
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        >
          lock
        </motion.span>

        {/* Candado abierto: aparece con el destello */}
        <motion.span
          className="material-symbols-filled absolute text-[#ffdbd2] text-[84px]"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.3, 1], opacity: [0, 1, 1] }}
          transition={{ delay: reduce ? 0 : 0.8, duration: 0.6, ease: 'easeOut' }}
        >
          lock_open
        </motion.span>

        {/* Destello blanco */}
        {!reduce && (
          <motion.div
            className="absolute w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,178,185,0.5) 40%, transparent 70%)' }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 0.95, 0], scale: [0.2, 1.1, 1.6] }}
            transition={{ delay: 0.8, duration: 0.7, ease: 'easeOut' }}
          />
        )}

        {/* Partículas */}
        {!reduce &&
          particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full"
              style={{ width: p.size, height: p.size, backgroundColor: p.color }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
              animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0.5, 1.2, 0.4] }}
              transition={{ delay: 0.8 + p.delay, duration: 1.1, ease: 'easeOut' }}
            />
          ))}
      </div>

      <motion.p
        className="absolute bottom-[22%] text-[14px] text-[#ffdbd2] font-medium"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 0.9 }}
      >
        Las dos pulseras se encontraron
      </motion.p>
    </motion.div>
  );
};

/** Corazones que suben desde abajo. Se coloca dentro de un contenedor con position: relative. */
export const CelebrationBurst: React.FC<{ count?: number }> = ({ count = 18 }) => {
  const reduce = useReducedMotion();
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: 5 + Math.random() * 90,
        size: 14 + Math.random() * 18,
        delay: Math.random() * 0.8,
        duration: 2 + Math.random() * 1.5,
        drift: (Math.random() - 0.5) * 80,
        color: COLORS[i % COLORS.length],
      })),
    [count]
  );

  if (reduce) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden="true">
      {hearts.map((h) => (
        <motion.span
          key={h.id}
          className="material-symbols-filled absolute bottom-0"
          style={{ left: `${h.left}%`, fontSize: h.size, color: h.color }}
          initial={{ y: 40, opacity: 0, x: 0 }}
          animate={{ y: -window.innerHeight * 0.9, opacity: [0, 1, 1, 0], x: h.drift }}
          transition={{ delay: h.delay, duration: h.duration, ease: 'easeOut' }}
        >
          favorite
        </motion.span>
      ))}
    </div>
  );
};
