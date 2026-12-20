import type { ArcadeGameId, ArcadeGameResult } from '../components/ArcadeGamesPart1';

const ARCADE_RECORDS_KEY = 'hsk1_arcade_records_v1';
const ARCADE_MISTAKES_KEY = 'hsk1_arcade_mistakes_v1';
const ARCADE_DAILY_KEY = 'hsk1_arcade_daily_v1';

export interface GameRecordEntry {
  bestScore: number;
  bestCombo: number;
  bestAccuracy: number;
  plays: number;
}

export type ArcadeRecordsMap = Partial<Record<ArcadeGameId, GameRecordEntry>>;

export interface ArcadeStoredMistake {
  key: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  gameIds: ArcadeGameId[];
  missCount: number;
  lastMissedAt: number;
}

export interface DailyArcadeState {
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  totalCompletedDays: number;
  todayBestScore: number;
  todayDate: string | null;
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getTodayDateKey(prev);
}

// ============================================================================
// RECORDS STORAGE
// ============================================================================

export function loadArcadeRecords(): ArcadeRecordsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ARCADE_RECORDS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ArcadeRecordsMap;
  } catch {
    return {};
  }
}

export function saveArcadeRecords(records: ArcadeRecordsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ARCADE_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

// ============================================================================
// ARCADE MISTAKES / SRS ERROR POOL STORAGE
// ============================================================================

export function normalizeErrorKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function loadArcadeMistakes(): ArcadeStoredMistake[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ARCADE_MISTAKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArcadeStoredMistake[]) : [];
  } catch {
    return [];
  }
}

export function saveArcadeMistakes(items: ArcadeStoredMistake[]): void {
  if (typeof window === 'undefined') return;
  try {
    // Keep up to 140 most frequent / recent mistakes
    const trimmed = [...items]
      .sort((a, b) => b.missCount - a.missCount || b.lastMissedAt - a.lastMissedAt)
      .slice(0, 140);
    window.localStorage.setItem(ARCADE_MISTAKES_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordArcadeMistakes(
  current: ArcadeStoredMistake[],
  result: ArcadeGameResult
): ArcadeStoredMistake[] {
  if (!result.mistakes.length) return current;
  const now = Date.now();
  const map = new Map<string, ArcadeStoredMistake>();
  for (const item of current) {
    map.set(item.key, { ...item, gameIds: [...item.gameIds] });
  }

  for (const m of result.mistakes) {
    const rawKey = (m.hanzi || m.pinyin || '').trim();
    if (!rawKey) continue;
    const key = normalizeErrorKey(rawKey);
    const existing = map.get(key);
    if (existing) {
      existing.missCount += 1;
      existing.lastMissedAt = now;
      if (!existing.gameIds.includes(result.gameId)) {
        existing.gameIds.push(result.gameId);
      }
      if (!existing.pinyin && m.pinyin) existing.pinyin = m.pinyin;
      if (!existing.meaning && m.meaning) existing.meaning = m.meaning;
    } else {
      map.set(key, {
        key,
        hanzi: (m.hanzi || '').trim(),
        pinyin: (m.pinyin || '').trim(),
        meaning: (m.meaning || '').trim(),
        gameIds: [result.gameId],
        missCount: 1,
        lastMissedAt: now,
      });
    }
  }

  const next = Array.from(map.values());
  saveArcadeMistakes(next);
  return next;
}

/**
 * Builds a unified lookup set of normalized hanzi & pinyin strings from both
 * Arcade mistake history and optional global app SRS weak texts.
 */
export function buildErrorLookupSet(
  storedMistakes: ArcadeStoredMistake[],
  extraSrsTexts: string[] = []
): Set<string> {
  const set = new Set<string>();
  for (const m of storedMistakes) {
    if (m.hanzi) set.add(normalizeErrorKey(m.hanzi));
    if (m.pinyin) set.add(normalizeErrorKey(m.pinyin));
    if (m.key) set.add(normalizeErrorKey(m.key));
  }
  for (const txt of extraSrsTexts) {
    if (txt && txt.trim()) {
      set.add(normalizeErrorKey(txt));
    }
  }
  return set;
}

// ============================================================================
// DAILY ARCADE CHALLENGE (3-STAGE ROTATING MIX + STREAK)
// ============================================================================

export function loadDailyArcadeState(): DailyArcadeState {
  const fallback: DailyArcadeState = {
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    totalCompletedDays: 0,
    todayBestScore: 0,
    todayDate: null,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(ARCADE_DAILY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DailyArcadeState>;
    const today = getTodayDateKey();
    const yesterday = getYesterdayDateKey();
    const isAlive =
      parsed.lastCompletedDate === today || parsed.lastCompletedDate === yesterday;

    return {
      streak: isAlive ? parsed.streak || 0 : 0,
      bestStreak: parsed.bestStreak || 0,
      lastCompletedDate: parsed.lastCompletedDate || null,
      totalCompletedDays: parsed.totalCompletedDays || 0,
      todayBestScore: parsed.todayDate === today ? parsed.todayBestScore || 0 : 0,
      todayDate: parsed.todayDate === today ? today : null,
    };
  } catch {
    return fallback;
  }
}

export function completeDailyArcadeRun(
  prev: DailyArcadeState,
  totalScore: number
): DailyArcadeState {
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();
  const alreadyDoneToday = prev.lastCompletedDate === today;

  let nextStreak = prev.streak;
  if (!alreadyDoneToday) {
    nextStreak = prev.lastCompletedDate === yesterday ? prev.streak + 1 : 1;
  }

  const next: DailyArcadeState = {
    streak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    lastCompletedDate: today,
    totalCompletedDays: alreadyDoneToday
      ? prev.totalCompletedDays
      : prev.totalCompletedDays + 1,
    todayBestScore:
      prev.todayDate === today
        ? Math.max(prev.todayBestScore, totalScore)
        : totalScore,
    todayDate: today,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ARCADE_DAILY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

const DAILY_LINEUPS: [ArcadeGameId, ArcadeGameId, ArcadeGameId][] = [
  ['match_blitz', 'tone_drop', 'spatial_compass'],
  ['audio_sniper', 'market_sprint', 'spatial_compass'],
  ['tone_drop', 'syntax_train', 'market_sprint'],
  ['spatial_compass', 'audio_sniper', 'syntax_train'],
  ['match_blitz', 'spatial_compass', 'market_sprint'],
  ['syntax_train', 'match_blitz', 'tone_drop'],
  ['market_sprint', 'spatial_compass', 'tone_drop'],
];

/**
 * Deterministic 3-game sequence for the current calendar day.
 */
export function getTodayDailyLineup(date = new Date()): [ArcadeGameId, ArcadeGameId, ArcadeGameId] {
  const dayIndex = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  return DAILY_LINEUPS[Math.abs(dayIndex) % DAILY_LINEUPS.length];
}
