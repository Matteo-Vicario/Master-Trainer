import type { SrsCardState, SrsRating, VocabItem } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;
const TEN_MIN_MS = 10 * 60 * 1000;

export function createInitialSrsCard(now = Date.now()): SrsCardState {
  return {
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    dueAt: now,
    lastReviewedAt: 0,
  };
}

/**
 * Simplified SM-2 spaced repetition transition.
 */
export function reviewSrsCard(
  existing: SrsCardState | undefined,
  rating: SrsRating,
  now = Date.now()
): SrsCardState {
  const card = existing ? { ...existing } : createInitialSrsCard(now);

  if (rating === 'again') {
    return {
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number((card.easeFactor - 0.2).toFixed(2))),
      repetitions: 0,
      lapses: card.lapses + 1,
      dueAt: now + TEN_MIN_MS,
      lastReviewedAt: now,
    };
  }

  let nextInterval: number;
  let nextEase = card.easeFactor;

  if (rating === 'hard') {
    nextEase = Math.max(1.3, Number((card.easeFactor - 0.15).toFixed(2)));
    if (card.repetitions === 0) {
      nextInterval = 1;
    } else {
      nextInterval = Math.max(1, Math.round(card.intervalDays * 1.2));
    }
  } else if (rating === 'good') {
    if (card.repetitions === 0) {
      nextInterval = 1;
    } else if (card.repetitions === 1) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(2, Math.round(card.intervalDays * card.easeFactor));
    }
  } else {
    // easy
    nextEase = Math.min(3.0, Number((card.easeFactor + 0.15).toFixed(2)));
    if (card.repetitions === 0) {
      nextInterval = 4;
    } else if (card.repetitions === 1) {
      nextInterval = 7;
    } else {
      nextInterval = Math.max(4, Math.round(card.intervalDays * card.easeFactor * 1.3));
    }
  }

  return {
    intervalDays: Math.min(180, nextInterval),
    easeFactor: nextEase,
    repetitions: card.repetitions + 1,
    lapses: card.lapses,
    dueAt: now + Math.min(180, nextInterval) * DAY_MS,
    lastReviewedAt: now,
  };
}

export function formatIntervalLabel(intervalDays: number, isAgain = false): string {
  if (isAgain || intervalDays <= 0) return '< 10 min';
  if (intervalDays === 1) return '1 giorno';
  if (intervalDays < 30) return `${intervalDays} giorni`;
  const months = Math.round(intervalDays / 30);
  return months === 1 ? '1 mese' : `${months} mesi`;
}

export function previewSrsIntervals(
  existing: SrsCardState | undefined,
  now = Date.now()
): Record<SrsRating, string> {
  return {
    again: formatIntervalLabel(0, true),
    hard: formatIntervalLabel(reviewSrsCard(existing, 'hard', now).intervalDays),
    good: formatIntervalLabel(reviewSrsCard(existing, 'good', now).intervalDays),
    easy: formatIntervalLabel(reviewSrsCard(existing, 'easy', now).intervalDays),
  };
}

export function isSrsDue(card: SrsCardState | undefined, now = Date.now()): boolean {
  if (!card) return true; // New cards are ready to learn today
  return card.dueAt <= now;
}

export function getSrsCardStatus(
  card: SrsCardState | undefined,
  now = Date.now()
): { label: string; kind: 'new' | 'due' | 'scheduled' } {
  if (!card || card.lastReviewedAt === 0) {
    return { label: 'Nuova carta', kind: 'new' };
  }
  if (card.dueAt <= now) {
    return { label: 'Da ripassare ora', kind: 'due' };
  }
  const remainingDays = Math.max(1, Math.ceil((card.dueAt - now) / DAY_MS));
  return {
    label: `Prossimo ripasso tra ${remainingDays}g`,
    kind: 'scheduled',
  };
}

export function countSrsDueToday(
  vocabList: VocabItem[],
  srsCards: Record<string, SrsCardState>,
  now = Date.now()
): { dueCount: number; newCount: number; reviewedDueCount: number } {
  let newCount = 0;
  let reviewedDueCount = 0;
  for (const item of vocabList) {
    const c = srsCards[item.id];
    if (!c || c.lastReviewedAt === 0) {
      newCount += 1;
    } else if (c.dueAt <= now) {
      reviewedDueCount += 1;
    }
  }
  return {
    dueCount: newCount + reviewedDueCount,
    newCount,
    reviewedDueCount,
  };
}

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Sorts flashcards for optimal retention:
 * 1. Reviewed cards currently overdue (oldest due first)
 * 2. Never-reviewed new cards (original order)
 * 3. Scheduled future cards (soonest due first)
 */
export function sortVocabBySrsPriority(
  vocabList: VocabItem[],
  srsCards: Record<string, SrsCardState>,
  now = Date.now()
): VocabItem[] {
  return [...vocabList].sort((a, b) => {
    const ca = srsCards[a.id];
    const cb = srsCards[b.id];
    const bucket = (c: SrsCardState | undefined) => {
      if (c && c.lastReviewedAt > 0 && c.dueAt <= now) return 0; // overdue
      if (!c || c.lastReviewedAt === 0) return 1; // new
      return 2; // scheduled in future
    };
    const ba = bucket(ca);
    const bb = bucket(cb);
    if (ba !== bb) return ba - bb;
    if (ba === 0 || ba === 2) {
      return (ca?.dueAt ?? 0) - (cb?.dueAt ?? 0);
    }
    return 0;
  });
}

/**
 * Smart-random ordering for vocabulary drills (Quiz, Sentence Builder, Pronunciation, Flashcards):
 * - Overdue/missed words appear first in random order
 * - Unseen / not-yet-mastered words appear next in random order
 * - Already mastered / future-scheduled words appear last in random order
 */
export function sortVocabSmartRandom(
  vocabList: VocabItem[],
  options: {
    srsCards: Record<string, SrsCardState>;
    errorIds: string[];
    masteredIds: string[];
    srsFirst?: boolean;
    now?: number;
  }
): VocabItem[] {
  const { srsCards, errorIds, masteredIds, srsFirst = false, now = Date.now() } = options;
  const errSet = new Set(errorIds);
  const masteredSet = new Set(masteredIds);

  const tier0: VocabItem[] = [];
  const tier1: VocabItem[] = [];
  const tier2: VocabItem[] = [];

  for (const item of vocabList) {
    const card = srsCards[item.id];
    const isOverdue = Boolean(card && card.lastReviewedAt > 0 && card.dueAt <= now);
    const isScheduledFuture = Boolean(card && card.lastReviewedAt > 0 && card.dueAt > now);

    if (srsFirst) {
      if (isOverdue || errSet.has(item.id)) {
        tier0.push(item);
      } else if (!isScheduledFuture) {
        tier1.push(item);
      } else {
        tier2.push(item);
      }
    } else if (errSet.has(item.id) || isOverdue) {
      tier0.push(item);
    } else if (!masteredSet.has(item.id)) {
      tier1.push(item);
    } else {
      tier2.push(item);
    }
  }

  return [...shuffleList(tier0), ...shuffleList(tier1), ...shuffleList(tier2)];
}

/**
 * Extracts matching vocabulary item IDs from Chinese sentences/dialogues
 * (prioritizing longer multi-character terms and active-level vocabulary first).
 */
export function extractVocabIdsFromChineseTexts(
  texts: string[],
  primaryVocab: VocabItem[],
  fallbackVocab: VocabItem[] = [],
  maxItems = 14
): string[] {
  const joined = texts.filter(Boolean).join(' ');
  if (!joined) return [];

  const picked: string[] = [];
  const seenIds = new Set<string>();

  const scanPool = (pool: VocabItem[]) => {
    const sorted = [...pool].sort((a, b) => b.hanzi.length - a.hanzi.length);
    for (const item of sorted) {
      if (picked.length >= maxItems) return;
      if (seenIds.has(item.id)) continue;
      if (!item.hanzi || item.hanzi.length === 0) continue;
      if (joined.includes(item.hanzi)) {
        seenIds.add(item.id);
        picked.push(item.id);
      }
    }
  };

  // Prefer multi-char words from the active level first, then single-char, then fallback levels
  scanPool(primaryVocab.filter((v) => v.hanzi.length >= 2));
  if (picked.length < maxItems) scanPool(fallbackVocab.filter((v) => v.hanzi.length >= 2));
  if (picked.length < maxItems) scanPool(primaryVocab.filter((v) => v.hanzi.length === 1));
  if (picked.length < maxItems) scanPool(fallbackVocab.filter((v) => v.hanzi.length === 1));

  return picked;
}

/**
 * Marks the given vocabulary IDs as immediately due in SRS (Tier 0 priority queue)
 * so the user's next Flashcards / SRS review surfaces them first.
 */
export function enqueueVocabIdsToPrioritySrs(
  existing: Record<string, SrsCardState>,
  vocabIds: string[],
  now = Date.now()
): Record<string, SrsCardState> {
  if (vocabIds.length === 0) return existing;
  const next: Record<string, SrsCardState> = { ...existing };
  for (let i = 0; i < vocabIds.length; i += 1) {
    const id = vocabIds[i];
    const prev = existing[id];
    next[id] = {
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number(((prev?.easeFactor ?? 2.4) - 0.1).toFixed(2))),
      repetitions: 0,
      lapses: (prev?.lapses ?? 0) + 1,
      dueAt: now - (vocabIds.length - i) * 1000,
      lastReviewedAt: now,
    };
  }
  return next;
}
