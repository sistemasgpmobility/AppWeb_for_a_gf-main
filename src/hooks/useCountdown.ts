import { useEffect, useState } from 'react';

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

/** Cuenta regresiva hacia `targetISO`. `nowOverride` permite simular fechas en pruebas. */
export function useCountdown(targetISO: string | undefined, nowOverride?: number | null): Countdown {
  const compute = (): Countdown => {
    if (!targetISO) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
    const now = nowOverride ?? Date.now();
    const diff = new Date(targetISO).getTime() - now;
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
    const total = Math.floor(diff / 1000);
    return {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60,
      done: false,
    };
  };

  const [value, setValue] = useState<Countdown>(compute);

  useEffect(() => {
    setValue(compute());
    const id = window.setInterval(() => setValue(compute()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetISO, nowOverride]);

  return value;
}
