const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function formatShortDate(date: Date): string {
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "Hoy" si es del mismo día; si no, "20 Oct". */
export function memoryDateLabel(createdAt: string | undefined, fallback: string): string {
  if (!createdAt) return fallback;
  const d = new Date(createdAt);
  return isSameDay(d, new Date()) ? 'Hoy' : formatShortDate(d);
}

export function timeAgo(iso: string | undefined, now = Date.now()): string {
  if (!iso) return 'hace un momento';
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  const d = Math.floor(h / 24);
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`;
}

export function formatClock(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const s = Math.floor(totalSeconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Próximo 14 de Noviembre (este año si aún no pasó, si no el siguiente). */
export function nextAnniversary(month = 10, day = 14, now = new Date()): Date {
  const thisYear = new Date(now.getFullYear(), month, day, 0, 0, 0);
  return thisYear.getTime() > now.getTime() ? thisYear : new Date(now.getFullYear() + 1, month, day, 0, 0, 0);
}
