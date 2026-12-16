import type { HskLevel, ListeningDifficulty, ListeningGymQuestion } from '../types';
import { HSK1_LISTENING_GYM } from './listeningGymHsk1';
import { HSK2_LISTENING_GYM } from './listeningGymHsk2';

export { HSK1_LISTENING_GYM, HSK2_LISTENING_GYM };

export const ALL_LISTENING_GYM: ListeningGymQuestion[] = [
  ...HSK1_LISTENING_GYM,
  ...HSK2_LISTENING_GYM,
];

export function getListeningGymByLevel(level: HskLevel): ListeningGymQuestion[] {
  return level === 'hsk2' ? HSK2_LISTENING_GYM : HSK1_LISTENING_GYM;
}

export function getListeningGymPool(
  level: HskLevel,
  difficulty: ListeningDifficulty
): ListeningGymQuestion[] {
  return getListeningGymByLevel(level).filter((q) => q.difficulty === difficulty);
}

export interface ListeningDifficultyMeta {
  key: ListeningDifficulty;
  labelIt: string;
  labelEn: string;
  shortDescIt: string;
  shortDescEn: string;
  speedLabel: string;
  recommendedSpeed: 0.8 | 1 | 1.15;
  badgeColor: string;
  accentBg: string;
  accentBorder: string;
}

export const LISTENING_DIFFICULTY_LIST: ListeningDifficultyMeta[] = [
  {
    key: 'easy',
    labelIt: 'Facile',
    labelEn: 'Easy',
    shortDescIt: 'Frasi brevi e chiare, ritmo disteso · 20 esercizi (L1–L4)',
    shortDescEn: 'Short, crisp sentences at a relaxed pace · 20 drills (L1–L4)',
    speedLabel: '0.8x–0.9x',
    recommendedSpeed: 0.8,
    badgeColor: '#0F766E',
    accentBg: '#ECFDF5',
    accentBorder: '#A7F3D0',
  },
  {
    key: 'medium',
    labelIt: 'Medio',
    labelEn: 'Medium',
    shortDescIt: 'Dialoghi d’esame standard, velocità naturale · 20 esercizi (L1–L4)',
    shortDescEn: 'Standard exam dialogues at natural speed · 20 drills (L1–L4)',
    speedLabel: '1.0x',
    recommendedSpeed: 1,
    badgeColor: '#B45309',
    accentBg: '#FFFBEB',
    accentBorder: '#FDE68A',
  },
  {
    key: 'hard',
    labelIt: 'Difficile',
    labelEn: 'Hard',
    shortDescIt: 'Trappole d’esame, numeri, negazioni e cambi piano · 20 esercizi (L1–L4)',
    shortDescEn: 'Exam traps, numbers, negations & plan changes · 20 drills (L1–L4)',
    speedLabel: '1.15x',
    recommendedSpeed: 1.15,
    badgeColor: '#B91C1C',
    accentBg: '#FEF2F2',
    accentBorder: '#FECACA',
  },
];

export const LISTENING_DIFFICULTY_MAP: Record<ListeningDifficulty, ListeningDifficultyMeta> = {
  easy: LISTENING_DIFFICULTY_LIST[0],
  medium: LISTENING_DIFFICULTY_LIST[1],
  hard: LISTENING_DIFFICULTY_LIST[2],
};
