import type {
  ExamAnswerRecord,
  HskLevel,
  ListeningDifficulty,
  ListeningGymQuestion,
} from '../types';
import { HSK1_LISTENING_GYM as HSK1_LISTENING_BASE } from './listeningGymHsk1';
import { HSK1_LISTENING_GYM_EASY_EXT } from './listeningGymHsk1EasyExt';
import { HSK1_LISTENING_GYM_MED_HARD_EXT } from './listeningGymHsk1MedHardExt';
import { HSK1_LISTENING_GYM_CONV_EXT } from './listeningGymHsk1ConvExt';
import { HSK2_LISTENING_GYM as HSK2_LISTENING_BASE } from './listeningGymHsk2';
import { HSK2_LISTENING_GYM_EASY_EXT } from './listeningGymHsk2EasyExt';
import { HSK2_LISTENING_GYM_MED_HARD_EXT } from './listeningGymHsk2MedHardExt';
import { HSK2_LISTENING_GYM_CONV_EXT } from './listeningGymHsk2ConvExt';
import { HSK3_LISTENING_GYM as HSK3_LISTENING_BASE } from './listeningGymHsk3';
import { HSK3_LISTENING_GYM_EXTRA } from './listeningGymHsk3Extra';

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
  ...HSK1_LISTENING_GYM_CONV_EXT,
]);

export const HSK2_LISTENING_GYM: ListeningGymQuestion[] = sortByDifficultyAndNum(
  [
    ...HSK2_LISTENING_BASE,
    ...HSK2_LISTENING_GYM_EASY_EXT,
    ...HSK2_LISTENING_GYM_MED_HARD_EXT,
    ...HSK2_LISTENING_GYM_CONV_EXT,
  ].map((q) => (q.subPart === 'L4' ? { ...q, subPart: 'L3' } : q))
);

export const HSK3_LISTENING_GYM: ListeningGymQuestion[] = sortByDifficultyAndNum([
  ...HSK3_LISTENING_BASE,
  ...HSK3_LISTENING_GYM_EXTRA,
]);

export const ALL_LISTENING_GYM: ListeningGymQuestion[] = [
  ...HSK1_LISTENING_GYM,
  ...HSK2_LISTENING_GYM,
  ...HSK3_LISTENING_GYM,
];

export type ListeningSessionSize = 10 | 20 | 'all';

export function getListeningGymByLevel(level: HskLevel): ListeningGymQuestion[] {
  if (level === 'hsk3') return HSK3_LISTENING_GYM;
  if (level === 'hsk2') return HSK2_LISTENING_GYM;
  return HSK1_LISTENING_GYM;
}

export function getListeningGymPool(
  level: HskLevel,
  difficulty: ListeningDifficulty
): ListeningGymQuestion[] {
  return getListeningGymByLevel(level).filter((q) => q.difficulty === difficulty);
}

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Selects a balanced, interleaved smart-random listening session of 10, 20, or all items from `pool`.
 * Prioritizes unanswered exercises first, then previously missed ones, then completed ones,
 * shuffles randomly within each priority tier so daily sessions never repeat the same flow,
 * balances across available L1–L4 formats, and interleaves formats for stronger auditory discrimination.
 */
export function pickListeningSessionIds(
  pool: ListeningGymQuestion[],
  size: ListeningSessionSize,
  answers: Record<string, ExamAnswerRecord>,
  excludeIds: ReadonlySet<string> = new Set()
): string[] {
  const priorityScore = (q: ListeningGymQuestion): number => {
    const ans = answers[q.id];
    const recentlyShownPenalty = excludeIds.has(q.id) ? 10 : 0;
    if (!ans) return 0 + recentlyShownPenalty;
    if (!ans.isCorrect) return 1 + recentlyShownPenalty;
    return 2 + recentlyShownPenalty;
  };

  if (size === 'all' || pool.length <= size) {
    // Group by priority tier and shuffle each tier randomly so even full-pool practice stays fresh
    const tiers = new Map<number, ListeningGymQuestion[]>();
    for (const q of pool) {
      const p = priorityScore(q);
      const list = tiers.get(p) || [];
      list.push(q);
      tiers.set(p, list);
    }
    const sortedKeys = Array.from(tiers.keys()).sort((a, b) => a - b);
    const out: string[] = [];
    for (const k of sortedKeys) {
      for (const item of shuffleItems(tiers.get(k) || [])) {
        out.push(item.id);
      }
    }
    return out;
  }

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

  const orderedSubParts = shuffleItems(
    (['L1', 'L2', 'L3', 'L4'] as const).filter((sp) => buckets[sp].length > 0)
  );

  // Shuffle within each priority tier inside every subPart bucket
  for (const sp of orderedSubParts) {
    const shuffled = shuffleItems(buckets[sp]);
    const tieOrder = new Map<string, number>(shuffled.map((q, idx) => [q.id, idx]));
    buckets[sp] = shuffled.sort(
      (a, b) => priorityScore(a) - priorityScore(b) || (tieOrder.get(a.id) ?? 0) - (tieOrder.get(b.id) ?? 0)
    );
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

  // Interleave formats randomly across the session for optimal auditory discrimination
  return shuffleItems(picked).map((q) => q.id);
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
    shortDescIt: 'Frasi brevi e dialoghi originali, ritmo disteso · 120 esercizi',
    shortDescEn: 'Short sentences & original dialogues at a relaxed pace · 120 drills',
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
    shortDescIt: 'Conversazioni originali a velocità naturale · 90 esercizi',
    shortDescEn: 'Original dialogues at natural speed · 90 drills',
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
    shortDescIt: 'Trappole d’esame, numeri, negazioni e cambi piano · 55 esercizi',
    shortDescEn: 'Exam traps, numbers, negations & plan changes · 55 drills',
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
