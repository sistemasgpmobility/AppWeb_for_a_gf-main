export type UserName = 'Mateo' | 'Sofía';

export interface Memory {
  id: string;
  title: string;
  /** Texto corto para mostrar (ej. "14 Mar"). Si existe `createdAt`, la UI lo calcula. */
  date: string;
  /** Fecha real de creación en ISO. Permite mostrar "Hoy" y "Subida hace X" correctamente tras recargar. */
  createdAt?: string;
  category: string;
  location: string;
  /** URL remota o data URL (Base64) comprimida. */
  imageUrl: string;
  caption?: string;
  sender: UserName;
  timestamp?: string;
  likes: number;
  likedByMe: boolean;
  notes?: string;
  isHeroDailyPhoto?: boolean;
}

export interface Track {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  duration: string;
  durationSec: number;
  coverUrl: string;
  isVoiceNote?: boolean;
  author: UserName;
  dedicatedMessage?: string;
  /** URL de un MP3 real, o data URL de una nota de voz grabada. Sin este campo se usa el sonido sintético. */
  audioUrl?: string;
  /** Tipo MIME del audio grabado (audio/webm, audio/mp4...). */
  audioMime?: string;
}

/**
 * none     -> se abre con un toque (o con la fecha, si tiene una).
 * dual     -> requiere que ambos usuarios hayan escaneado su pulsera en un lapso cercano.
 */
export type UnlockMode = 'none' | 'dual';

export interface SecretNote {
  id: string;
  title: string;
  author: UserName;
  recipient: UserName;
  createdAt: string;
  locked: boolean;
  unlockCondition: string;
  content: string;
  themeColor?: string;
  unlockMode: UnlockMode;
  /** Fecha límite en ISO. Antes de esta fecha la carta permanece cerrada con cuenta regresiva. */
  unlockDate?: string;
  /** Momento real en que se desbloqueó (ISO). */
  unlockedAt?: string;
}

/** Última vez que cada usuario escaneó su pulsera o abrió la web (timestamp en ms). */
export type PresenceMap = Partial<Record<UserName, number>>;

export interface Milestone {
  id: string;
  date: string;
  title: string;
  description: string;
  location: string;
  imageUrl: string;
  icon: string;
}

export type ActiveTab = 'shared-moments' | 'soundtrack' | 'secret-notes' | 'timeline';
