import { Memory, Track, SecretNote, Milestone } from '../types';

export const INITIAL_MEMORIES: Memory[] = [];

export const HERO_POLAROID_MEMORY: Memory = {
  id: 'empty-cover',
  title: '',
  date: '',
  category: 'Foto favorita',
  location: '',
  imageUrl: '',
  caption: '',
  sender: 'Sofía',
  timestamp: '',
  likes: 0,
  likedByMe: false,
  isHeroDailyPhoto: true,
};

export const TRACKS: Track[] = [
  {
    id: 'dogs-track-1',
    number: 1,
    title: 'Hecho para ti',
    subtitle: 'LATIN MAFIA & Omar Apollo',
    duration: '0:00',
    durationSec: 0,
    coverUrl: '',
    author: 'Sofía',
    dedicatedMessage: 'La canción fija para acompañar sus recuerdos.',
    audioUrl: '/assets/audio/tema-principal.m4a',
  },
];

export const INITIAL_SECRET_NOTES: SecretNote[] = [];

export const INITIAL_MILESTONES: Milestone[] = [];
