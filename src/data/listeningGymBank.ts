import type {
  ExamAnswerRecord,
  HskLevel,
  ListeningDifficulty,
  ListeningGymQuestion,
} from '../types';
import { HSK1_LISTENING_GYM as HSK1_LISTENING_BASE } from './listeningGymHsk1';
import { HSK1_LISTENING_GYM_EASY_EXT } from './listeningGymHsk1EasyExt';
import { HSK1_LISTENING_GYM_MED_HARD_EXT } from './listeningGymHsk1MedHardExt';
import { HSK2_LISTENING_GYM as HSK2_LISTENING_BASE } from './listeningGymHsk2';
import { HSK2_LISTENING_GYM_EASY_EXT } from './listeningGymHsk2EasyExt';
import { HSK2_LISTENING_GYM_MED_HARD_EXT } from './listeningGymHsk2MedHardExt';

const DIFF_ORDER: Record<ListeningDifficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

function sortByDifficultyAndNum(list: ListeningGymQuestion[]): ListeningGymQuestion[] {
  return [...list].sort(
    (a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || a.num - b.num
  );
}

export const HSK1_LISTENING_GYM: ListeningGymQuestion[] = sortByDifficultyAndNum([
  ...HSK1_LISTENING_BASE,
  ...HSK1_LISTENING_GYM_EASY_EXT,
  ...HSK1_LISTENING_GYM_MED_HARD_EXT,
]);

export const HSK2_LISTENING_GYM: ListeningGymQuestion[] = sortByDifficultyAndNum(
  [
    ...HSK2_LISTENING_BASE,
    ...HSK2_LISTENING_GYM_EASY_EXT,
    ...HSK2_LISTENING_GYM_MED_HARD_EXT,
  ].map((q) => (q.subPart === 'L4' ? { ...q, subPart: 'L3' } : q))
);

export const ALL_LISTENING_GYM: ListeningGymQuestion[] = [
  ...HSK1_LISTENING_GYM,
  ...HSK2_LISTENING_GYM,
];

export type ListeningSessionSize = 10 | 20 | 'all';

export function getListeningGymByLevel(level: HskLevel): ListeningGymQuestion[] {
  return level === 'hsk2' ? HSK2_LISTENING_GYM : HSK1_LISTENING_GYM;
}

export function getListeningGymPool(
  level: HskLevel,
  difficulty: ListeningDifficulty
): ListeningGymQuestion[] {
  return getListeningGymByLevel(level).filter((q) => q.difficulty === difficulty);
}

/**
 * Selects a balanced listening session of 10, 20, or all items from `pool`.
 * Prioritizes unanswered exercises first, then previously missed ones, then completed ones,
 * while distributing selections evenly across available L1–L4 formats and avoiding `excludeIds`
 * whenever fresh items remain.
 */
export function pickListeningSessionIds(
  pool: ListeningGymQuestion[],
  size: ListeningSessionSize,
  answers: Record<string, ExamAnswerRecord>,
  excludeIds: ReadonlySet<string> = new Set()
): string[] {
  if (size === 'all' || pool.length <= size) {
    return pool.map((q) => q.id);
  }

  const priorityScore = (q: ListeningGymQuestion): number => {
    const ans = answers[q.id];
    const recentlyShownPenalty = excludeIds.has(q.id) ? 10 : 0;
    if (!ans) return 0 + recentlyShownPenalty;
    if (!ans.isCorrect) return 1 + recentlyShownPenalty;
    return 2 + recentlyShownPenalty;
  };

  // Group by subPart so sessions stay balanced across L1, L2, L3, L4 when all formats are active
  const buckets: Record<'L1' | 'L2' | 'L3' | 'L4', ListeningGymQuestion[]> = {
    L1: [],
    L2: [],
    L3: [],
    L4: [],
  };

  for (const q of pool) {
    if (q.subPart === 'L1' || q.subPart === 'L2' || q.subPart === 'L3' || q.subPart === 'L4') {
      buckets[q.subPart].push(q);
    }
  }

  const orderedSubParts = (['L1', 'L2', 'L3', 'L4'] as const).filter(
    (sp) => buckets[sp].length > 0
  );

  for (const sp of orderedSubParts) {
    buckets[sp].sort((a, b) => priorityScore(a) - priorityScore(b) || a.num - b.num);
  }

  const picked: ListeningGymQuestion[] = [];
  const cursors: Record<string, number> = { L1: 0, L2: 0, L3: 0, L4: 0 };

  while (picked.length < size) {
    let addedInRound = false;
    for (const sp of orderedSubParts) {
      if (picked.length >= size) break;
      const idx = cursors[sp];
      if (idx < buckets[sp].length) {
        picked.push(buckets[sp][idx]);
        cursors[sp] = idx + 1;
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
  }

  // Keep natural format progression L1 -> L2 -> L3 -> L4 inside the session
  const spOrder: Record<string, number> = { L1: 0, L2: 1, L3: 2, L4: 3 };
  picked.sort((a, b) => (spOrder[a.subPart] ?? 9) - (spOrder[b.subPart] ?? 9) || a.num - b.num);
  return picked.map((q) => q.id);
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
    shortDescIt: 'Frasi brevi e chiare, ritmo disteso · 90 esercizi',
    shortDescEn: 'Short, crisp sentences at a relaxed pace · 90 drills',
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
    shortDescIt: 'Dialoghi d’esame standard, velocità naturale · 50 esercizi',
    shortDescEn: 'Standard exam dialogues at natural speed · 50 drills',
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
    shortDescIt: 'Trappole d’esame, numeri, negazioni e cambi piano · 25 esercizi',
    shortDescEn: 'Exam traps, numbers, negations & plan changes · 25 drills',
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
