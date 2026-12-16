import type {
  DailyChallengeState,
  DictationItem,
  ExamAnswerRecord,
  ExamQuestion,
  SrsCardState,
  VocabItem,
} from '../types';
import { isSrsDue } from './srsEngine';

export type ChallengeItem =
  | { uid: string; kind: 'listen'; question: ExamQuestion }
  | { uid: string; kind: 'dictation'; dictation: DictationItem }
  | { uid: string; kind: 'read'; question: ExamQuestion }
  | { uid: string; kind: 'quiz'; vocab: VocabItem }
  | { uid: string; kind: 'sentence'; vocab: VocabItem };

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function updateDailyStreak(
  prev: DailyChallengeState,
  now = new Date()
): DailyChallengeState {
  const today = getLocalDateKey(now);
  if (prev.lastCompletedDate === today) {
    return {
      ...prev,
      totalCompleted: prev.totalCompleted + 1,
    };
  }

  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);

  const nextStreak = prev.lastCompletedDate === yesterday ? prev.dailyStreak + 1 : 1;

  return {
    dailyStreak: nextStreak,
    lastCompletedDate: today,
    totalCompleted: prev.totalCompleted + 1,
  };
}

/**
 * Builds an adaptive 10-exercise 5-minute sprint session:
 * - 2 Listening questions (prioritizing saved errors & unanswered)
 * - 2 Audio Dictation 2x exercises (when dictationBank is provided)
 * - 2 Vocab quizzes (prioritizing overdue SRS cards & saved errors)
 * - 2 Sentence Builder exercises (prioritizing errors & unmastered)
 * - 2 Reading questions (prioritizing errors & unanswered)
 */
export function buildAdaptiveFiveMinuteChallenge(params: {
  examBank: ExamQuestion[];
  vocabList: VocabItem[];
  dictationBank?: DictationItem[];
  errorIds: string[];
  masteredIds: string[];
  examAnswers: Record<string, ExamAnswerRecord>;
  srsCards: Record<string, SrsCardState>;
}): ChallengeItem[] {
  const {
    examBank,
    vocabList,
    dictationBank = [],
    errorIds,
    masteredIds,
    examAnswers,
    srsCards,
  } = params;
  const now = Date.now();
  const errSet = new Set(errorIds);
  const masteredSet = new Set(masteredIds);

  const hasDictation = dictationBank.length >= 2;

  const pickExam = (section: 'listen' | 'read', count: number): ExamQuestion[] => {
    const pool = examBank.filter((q) => q.section === section);
    const errors = shuffleArray(pool.filter((q) => errSet.has(q.id)));
    const unanswered = shuffleArray(pool.filter((q) => !errSet.has(q.id) && !examAnswers[q.id]));
    const rest = shuffleArray(pool.filter((q) => !errSet.has(q.id) && Boolean(examAnswers[q.id])));
    return [...errors, ...unanswered, ...rest].slice(0, count);
  };

  const listenPicked = pickExam('listen', hasDictation ? 2 : 3);
  const readPicked = pickExam('read', 2);

  const dictPicked = hasDictation ? shuffleArray(dictationBank).slice(0, 2) : [];

  // Pick vocab quiz items prioritizing errors -> due SRS -> rest
  const quizTarget = hasDictation ? 2 : 3;
  const vocabErrors = shuffleArray(vocabList.filter((v) => errSet.has(v.id)));
  const vocabDue = shuffleArray(
    vocabList.filter((v) => !errSet.has(v.id) && isSrsDue(srsCards[v.id], now))
  );
  const vocabRest = shuffleArray(
    vocabList.filter((v) => !errSet.has(v.id) && !isSrsDue(srsCards[v.id], now))
  );
  const quizPicked = [...vocabErrors, ...vocabDue, ...vocabRest].slice(0, quizTarget);
  const quizIds = new Set(quizPicked.map((v) => v.id));

  // Pick 2 distinct sentence builder items
  const sbRemaining = vocabList.filter((v) => !quizIds.has(v.id));
  const sbErrors = shuffleArray(sbRemaining.filter((v) => errSet.has(v.id)));
  const sbUnmastered = shuffleArray(
    sbRemaining.filter((v) => !errSet.has(v.id) && !masteredSet.has(v.id))
  );
  const sbRest = shuffleArray(
    sbRemaining.filter((v) => !errSet.has(v.id) && masteredSet.has(v.id))
  );
  const sentencePicked = [...sbErrors, ...sbUnmastered, ...sbRest].slice(0, 2);

  const combined: ChallengeItem[] = [
    ...listenPicked.map((q, idx) => ({
      uid: `ch_l_${idx}_${q.id}`,
      kind: 'listen' as const,
      question: q,
    })),
    ...dictPicked.map((d, idx) => ({
      uid: `ch_d_${idx}_${d.id}`,
      kind: 'dictation' as const,
      dictation: d,
    })),
    ...quizPicked.map((v, idx) => ({
      uid: `ch_q_${idx}_${v.id}`,
      kind: 'quiz' as const,
      vocab: v,
    })),
    ...sentencePicked.map((v, idx) => ({
      uid: `ch_s_${idx}_${v.id}`,
      kind: 'sentence' as const,
      vocab: v,
    })),
    ...readPicked.map((q, idx) => ({
      uid: `ch_r_${idx}_${q.id}`,
      kind: 'read' as const,
      question: q,
    })),
  ];

  // Interleave smoothly (listen -> dictation -> quiz -> sentence -> read...)
  const interleaved: ChallengeItem[] = [];
  const buckets = [
    combined.filter((c) => c.kind === 'listen'),
    combined.filter((c) => c.kind === 'dictation'),
    combined.filter((c) => c.kind === 'quiz'),
    combined.filter((c) => c.kind === 'sentence'),
    combined.filter((c) => c.kind === 'read'),
  ];
  let safety = 0;
  while (interleaved.length < combined.length && safety < 24) {
    for (const b of buckets) {
      const next = b.shift();
      if (next) interleaved.push(next);
    }
    safety += 1;
  }

  return interleaved;
}
