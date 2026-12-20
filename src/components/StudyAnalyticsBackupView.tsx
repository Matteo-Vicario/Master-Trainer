import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Flame,
  HardDrive,
  ShieldCheck,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type {
  AppLanguage,
  AppState,
  DiagnosticReport,
  DiagnosticTopic,
  HskLevel,
  VocabCategoryKey,
  VocabItem,
} from '../types';
import { CONFUSABLE_CHAR_GROUPS } from '../data/confusableCharsData';
import { GRADED_STORIES } from '../data/gradedStoriesData';
import { RADICALS_DATA } from '../data/radicalsData';
import { getCategoryLabelLocalized } from '../utils/i18n';

interface StudyAnalyticsBackupViewProps {
  level: HskLevel;
  lang: AppLanguage;
  state: AppState;
  allLevelVocab: VocabItem[];
  diagnosticReport: DiagnosticReport;
  onBack: () => void;
  onPracticeCategory: (cat: Exclude<VocabCategoryKey, 'all'>) => void;
  onLaunchFocusedReview: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onGetBackupJsonString: () => string;
}

const TOPIC_LABELS: Record<DiagnosticTopic, { it: string; en: string }> = {
  directions_places: { it: 'Luoghi e direzioni', en: 'Places & directions' },
  time_dates: { it: 'Orari, date e durata', en: 'Time, dates & duration' },
  numbers_classifiers: { it: 'Numeri e classificatori', en: 'Numbers & classifiers' },
  negation_modals: { it: 'Negazioni e verbi modali', en: 'Negation & modals' },
  tones_pinyin: { it: 'Toni e pinyin', en: 'Tones & pinyin' },
  verbs_actions: { it: 'Verbi e azioni quotidiane', en: 'Verbs & daily actions' },
  daily_vocab: { it: 'Lessico quotidiano', en: 'Everyday vocabulary' },
};

const ALL_CATEGORIES: Exclude<VocabCategoryKey, 'all'>[] = [
  'verbs',
  'time',
  'places',
  'pronouns',
  'people',
  'objects',
  'adjectives',
  'grammar',
  'proper',
];

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base: Date, delta: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + delta);
  return d;
}

function getMondayBasedWeekday(d: Date): number {
  // 0 = Mon ... 6 = Sun
  return (d.getDay() + 6) % 7;
}

function formatReadableDate(key: string, isEn: boolean): string {
  const [y, m, day] = key.split('-').map(Number);
  if (!y || !m || !day) return key;
  const d = new Date(y, m - 1, day);
  return d.toLocaleDateString(isEn ? 'en-US' : 'it-IT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getHeatCellClass(count: number, isSelected: boolean, isFuture: boolean): string {
  const ring = isSelected ? 'ring-2 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--card-white)]' : '';
  if (isFuture) {
    return `bg-transparent border border-dashed border-[var(--border)]/60 ${ring}`;
  }
  if (count <= 0) {
    return `bg-[var(--bg-sand)]/55 border border-[var(--border)] ${ring}`;
  }
  if (count <= 3) {
    return `bg-[#EFE1C6] border border-[#DFC79C] ${ring}`;
  }
  if (count <= 9) {
    return `bg-[#E2B576] border border-[#CC9852] ${ring}`;
  }
  if (count <= 19) {
    return `bg-[#CE6E57] border border-[#B9563F] ${ring}`;
  }
  return `bg-[var(--hsk-red)] border border-[var(--hsk-red-dark)] ${ring}`;
}

export const StudyAnalyticsBackupView: React.FC<StudyAnalyticsBackupViewProps> = ({
  level,
  lang,
  state,
  allLevelVocab,
  diagnosticReport,
  onBack,
  onPracticeCategory,
  onLaunchFocusedReview,
  onExportBackup,
  onImportBackup,
  onGetBackupJsonString,
}) => {
  const isEn = lang === 'en';
  const levelLabel = level === 'hsk3' ? 'HSK 3' : level === 'hsk2' ? 'HSK 2' : 'HSK 1';

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayKey = useMemo(() => toLocalDateKey(today), [today]);

  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);
  const [categorySort, setCategorySort] = useState<'weakest' | 'default'>('weakest');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Merge explicit studyActivityHistory with historical timestamps (diagnosticEvents, examHistory, hskkHistory, srsCards, dailyActivityLog)
  const dailyActivityMap = useMemo(() => {
    const map: Record<string, number> = {};

    // 1. Persisted daily history
    if (state.studyActivityHistory) {
      for (const [k, v] of Object.entries(state.studyActivityHistory)) {
        if (typeof v === 'number' && v > 0) {
          map[k] = Math.max(map[k] || 0, Math.round(v));
        }
      }
    }

    // 2. Derived timestamps from diagnosticEvents / exams / hskk / srs
    const derived: Record<string, number> = {};
    for (const ev of state.diagnosticEvents || []) {
      if (typeof ev.ts === 'number' && ev.ts > 0) {
        const key = toLocalDateKey(new Date(ev.ts));
        derived[key] = (derived[key] || 0) + 1;
      }
    }
    for (const attempts of Object.values(state.examHistory || {})) {
      for (const a of attempts || []) {
        if (typeof a.ts === 'number' && a.ts > 0) {
          const key = toLocalDateKey(new Date(a.ts));
          derived[key] = (derived[key] || 0) + 12;
        }
      }
    }
    for (const h of state.hskkHistory || []) {
      if (typeof h.ts === 'number' && h.ts > 0) {
        const key = toLocalDateKey(new Date(h.ts));
        derived[key] = (derived[key] || 0) + 10;
      }
    }
    for (const card of Object.values(state.srsCards || {})) {
      if (typeof card.lastReviewedAt === 'number' && card.lastReviewedAt > 0) {
        const key = toLocalDateKey(new Date(card.lastReviewedAt));
        derived[key] = (derived[key] || 0) + 1;
      }
    }
    for (const [k, v] of Object.entries(derived)) {
      map[k] = Math.max(map[k] || 0, v);
    }

    // 3. Today's dailyActivityLog sum
    if (state.dailyActivityLog && state.dailyActivityLog.date) {
      const logSum =
        (state.dailyActivityLog.lessonsDone || 0) * 5 +
        (state.dailyActivityLog.listeningDone || 0) +
        (state.dailyActivityLog.dictationDone || 0) +
        (state.dailyActivityLog.trapsDone || 0) +
        (state.dailyActivityLog.writingDone || 0) +
        (state.dailyActivityLog.flashDone || 0) +
        (state.dailyActivityLog.errorsDone || 0);
      if (logSum > 0) {
        map[state.dailyActivityLog.date] = Math.max(map[state.dailyActivityLog.date] || 0, logSum);
      }
    }

    return map;
  }, [
    state.studyActivityHistory,
    state.diagnosticEvents,
    state.examHistory,
    state.hskkHistory,
    state.srsCards,
    state.dailyActivityLog,
  ]);

  // Build 12-week calendar grid ending on the Sunday of the current week
  const heatmapWeeks = useMemo(() => {
    const todayWeekday = getMondayBasedWeekday(today); // 0..6
    const currentWeekMonday = addDays(today, -todayWeekday);
    const startMonday = addDays(currentWeekMonday, -11 * 7);

    const weeks: {
      weekIndex: number;
      monthLabel: string;
      days: { key: string; date: Date; count: number; isFuture: boolean; isToday: boolean }[];
    }[] = [];

    let lastMonth = -1;
    for (let w = 0; w < 12; w++) {
      const weekStart = addDays(startMonday, w * 7);
      const month = weekStart.getMonth();
      const monthLabel =
        month !== lastMonth
          ? weekStart.toLocaleDateString(isEn ? 'en-US' : 'it-IT', { month: 'short' })
          : '';
      lastMonth = month;

      const days = [];
      for (let d = 0; d < 7; d++) {
        const dt = addDays(weekStart, d);
        const key = toLocalDateKey(dt);
        const isFuture = dt.getTime() > today.getTime();
        days.push({
          key,
          date: dt,
          count: isFuture ? 0 : dailyActivityMap[key] || 0,
          isFuture,
          isToday: key === todayKey,
        });
      }
      weeks.push({ weekIndex: w, monthLabel, days });
    }
    return weeks;
  }, [today, todayKey, dailyActivityMap, isEn]);

  // Summary metrics from the 84-day window
  const heatmapMetrics = useMemo(() => {
    let activeDays84 = 0;
    let totalActions84 = 0;
    let bestDayCount = 0;
    let last7Sum = 0;

    for (let i = 0; i < 84; i++) {
      const key = toLocalDateKey(addDays(today, -i));
      const c = dailyActivityMap[key] || 0;
      if (c > 0) {
        activeDays84 += 1;
        totalActions84 += c;
        if (c > bestDayCount) bestDayCount = c;
      }
      if (i < 7) last7Sum += c;
    }

    // Current consecutive day streak (counting today if active, else starting yesterday)
    let currentStreak = 0;
    const todayActive = (dailyActivityMap[todayKey] || 0) > 0;
    let offset = todayActive ? 0 : 1;
    while (offset < 180) {
      const key = toLocalDateKey(addDays(today, -offset));
      if ((dailyActivityMap[key] || 0) > 0) {
        currentStreak += 1;
        offset += 1;
      } else {
        break;
      }
    }

    return {
      activeDays84,
      totalActions84,
      bestDayCount,
      last7Avg: Math.round((last7Sum / 7) * 10) / 10,
      currentStreak,
    };
  }, [dailyActivityMap, today, todayKey]);

  // Per-category vocabulary stats
  const categoryStats = useMemo(() => {
    const masteredSet = new Set(state.masteredIds);
    const errorSet = new Set(state.errorIds);
    const rows = ALL_CATEGORIES.map((cat) => {
      const items = allLevelVocab.filter((v) => v.category === cat);
      const total = items.length;
      let learned = 0;
      let srsReviewed = 0;
      let errors = 0;
      for (const item of items) {
        const card = state.srsCards[item.id];
        if (card && card.repetitions > 0) srsReviewed += 1;
        if (masteredSet.has(item.id) || (card && card.repetitions >= 1)) {
          learned += 1;
        }
        if (errorSet.has(item.id)) {
          errors += 1;
        }
      }
      const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
      return {
        key: cat,
        label: getCategoryLabelLocalized(lang, cat),
        total,
        learned,
        srsReviewed,
        errors,
        pct,
      };
    }).filter((r) => r.total > 0);

    if (categorySort === 'weakest') {
      return [...rows].sort((a, b) => {
        if (a.pct !== b.pct) return a.pct - b.pct;
        return b.errors - a.errors;
      });
    }
    return rows;
  }, [allLevelVocab, state.masteredIds, state.errorIds, state.srsCards, lang, categorySort]);

  const totalLearnedVocab = useMemo(
    () => categoryStats.reduce((acc, r) => acc + r.learned, 0),
    [categoryStats]
  );
  const totalLevelVocab = allLevelVocab.length;
  const vocabPct = totalLevelVocab > 0 ? Math.round((totalLearnedVocab / totalLevelVocab) * 100) : 0;

  // Diagnostic accuracy by topic for active level
  const topicAccuracyRows = useMemo(() => {
    const buckets: Record<DiagnosticTopic, { correct: number; total: number }> = {
      directions_places: { correct: 0, total: 0 },
      time_dates: { correct: 0, total: 0 },
      numbers_classifiers: { correct: 0, total: 0 },
      negation_modals: { correct: 0, total: 0 },
      tones_pinyin: { correct: 0, total: 0 },
      verbs_actions: { correct: 0, total: 0 },
      daily_vocab: { correct: 0, total: 0 },
    };
    for (const ev of state.diagnosticEvents || []) {
      if (ev.level !== level) continue;
      const b = buckets[ev.topic];
      if (!b) continue;
      b.total += 1;
      if (ev.isCorrect) b.correct += 1;
    }

    return (Object.keys(buckets) as DiagnosticTopic[])
      .map((topic) => {
        const { correct, total } = buckets[topic];
        const pct = total > 0 ? Math.round((correct / total) * 100) : null;
        return {
          topic,
          label: isEn ? TOPIC_LABELS[topic].en : TOPIC_LABELS[topic].it,
          correct,
          total,
          pct,
        };
      })
      .sort((a, b) => {
        if (a.total === 0 && b.total === 0) return 0;
        if (a.total === 0) return 1;
        if (b.total === 0) return -1;
        return (a.pct ?? 100) - (b.pct ?? 100);
      });
  }, [state.diagnosticEvents, level, isEn]);

  const selectedDayCount = dailyActivityMap[selectedDayKey] || 0;
  const weekdayLabels = isEn
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setImportStatus({
        ok: false,
        message: isEn
          ? 'File too large (max 2 MB).'
          : 'File troppo grande (massimo 2 MB).',
      });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportBackup(text);
      setImportStatus(res);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyJson = async () => {
    try {
      const jsonStr = onGetBackupJsonString();
      await navigator.clipboard.writeText(jsonStr);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2400);
    } catch {
      setImportStatus({
        ok: false,
        message: isEn
          ? 'Clipboard unavailable — use Download JSON instead.'
          : 'Appunti non disponibili: usa il pulsante Scarica Backup JSON.',
      });
    }
  };

  const backupInventory = [
    {
      label: isEn ? 'SRS vocabulary cards' : 'Carte SRS vocabolario',
      value: Object.keys(state.srsCards || {}).length,
    },
    {
      label: isEn ? 'Exam & listening answers' : 'Risposte esami e ascolto',
      value:
        Object.keys(state.examAnswers || {}).length +
        Object.keys(state.listeningGymAnswers || {}).length,
    },
    {
      label: isEn ? 'Completed lessons & stories' : 'Lezioni e storie completate',
      value:
        (state.completedLessonIds || []).length + (state.completedStoryIds || []).length,
    },
    {
      label: isEn ? 'Radicals & confusables' : 'Radicali e confusabili',
      value: `${(state.masteredRadicalIds || []).length}/${RADICALS_DATA.length} · ${
        (state.masteredConfusableIds || []).length
      }/${CONFUSABLE_CHAR_GROUPS.length}`,
    },
    {
      label: isEn ? 'Favorites & personal notes' : 'Preferiti e note personali',
      value: `${(state.favoriteVocabIds || []).length} · ${
        Object.keys(state.vocabNotes || {}).length
      }`,
    },
    {
      label: isEn ? 'Stories catalog progress' : 'Storie lette (HSK 1–2)',
      value: `${(state.completedStoryIds || []).length}/${GRADED_STORIES.length}`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <header className="pb-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
            <span>{isEn ? 'Back to Home' : 'Torna alla Home'}</span>
          </button>
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] pt-1">
            {levelLabel} · {isEn ? 'Progress & local data' : 'Progressi e dati locali'}
          </div>
          <h1 className="font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
            {isEn ? 'Study Heatmap, Analytics & Backup' : 'Heatmap di Studio, Statistiche e Backup'}
          </h1>
          <p className="text-[14px] text-[var(--muted)] max-w-2xl">
            {isEn
              ? 'Track your 12-week study consistency, spot weak vocabulary categories, and export or restore your local JSON backup anytime.'
              : 'Monitora la costanza nelle ultime 12 settimane, individua le categorie lessicali più deboli ed esporta o ripristina il backup locale JSON in un clic.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onExportBackup}
          className="min-h-[42px] shrink-0 inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" strokeWidth={1.8} />
          <span>{isEn ? 'Export JSON backup' : 'Esporta Backup JSON'}</span>
        </button>
      </header>

      {/* TOP KPI STRIP */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--border)] rounded-[6px] bg-[var(--card-white)] divide-y lg:divide-y-0 divide-x divide-[var(--border)]">
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            <Flame className="h-3.5 w-3.5 text-[var(--hsk-red)]" strokeWidth={1.8} />
            <span>{isEn ? 'Active streak' : 'Serie attiva'}</span>
          </div>
          <div className="mt-1.5 font-editorial text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {heatmapMetrics.currentStreak}
            <span className="text-sm font-sans font-medium text-[var(--muted)] ml-1.5">
              {isEn ? (heatmapMetrics.currentStreak === 1 ? 'day' : 'days') : heatmapMetrics.currentStreak === 1 ? 'giorno' : 'giorni'}
            </span>
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted)] tabular-nums">
            {isEn
              ? `${heatmapMetrics.activeDays84}/84 active days`
              : `${heatmapMetrics.activeDays84}/84 giorni attivi`}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            <CalendarDays className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.8} />
            <span>{isEn ? '12-week actions' : 'Azioni (12 sett.)'}</span>
          </div>
          <div className="mt-1.5 font-editorial text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {heatmapMetrics.totalActions84}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted)] tabular-nums">
            {isEn
              ? `7-day avg: ${heatmapMetrics.last7Avg}/day`
              : `Media 7 gg: ${heatmapMetrics.last7Avg}/giorno`}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.8} />
            <span>{isEn ? `${levelLabel} vocabulary` : `Lessico ${levelLabel}`}</span>
          </div>
          <div className="mt-1.5 font-editorial text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {vocabPct}%
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted)] tabular-nums">
            {totalLearnedVocab}/{totalLevelVocab}{' '}
            {isEn ? 'words practiced' : 'parole consolidate'}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1F7A4C]" strokeWidth={1.8} />
            <span>{isEn ? 'Local accuracy' : 'Precisione globale'}</span>
          </div>
          <div className="mt-1.5 font-editorial text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {state.answered > 0 ? `${Math.round((state.correct / state.answered) * 100)}%` : '—'}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted)] tabular-nums">
            {state.correct}/{state.answered} {isEn ? 'correct answers' : 'risposte corrette'}
          </div>
        </div>
      </section>

      {/* 12-WEEK HEATMAP */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Study consistency' : 'Costanza quotidiana'}
            </div>
            <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? '12-Week Study Heatmap' : 'Heatmap di studio — Ultime 12 settimane'}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-[12px] text-[var(--muted)]">
            <span>{isEn ? 'Less' : 'Meno'}</span>
            <span className="h-3.5 w-3.5 rounded-[3px] bg-[var(--bg-sand)]/55 border border-[var(--border)] inline-block" />
            <span className="h-3.5 w-3.5 rounded-[3px] bg-[#EFE1C6] border border-[#DFC79C] inline-block" />
            <span className="h-3.5 w-3.5 rounded-[3px] bg-[#E2B576] border border-[#CC9852] inline-block" />
            <span className="h-3.5 w-3.5 rounded-[3px] bg-[#CE6E57] border border-[#B9563F] inline-block" />
            <span className="h-3.5 w-3.5 rounded-[3px] bg-[var(--hsk-red)] border border-[var(--hsk-red-dark)] inline-block" />
            <span>{isEn ? 'More' : 'Più'}</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-2 min-w-max">
            {/* Weekday labels column */}
            <div className="flex flex-col gap-1.5 pt-5 pr-1">
              {weekdayLabels.map((lbl, idx) => (
                <div
                  key={lbl}
                  className="h-6 sm:h-7 flex items-center text-[11px] font-medium text-[var(--muted)]"
                >
                  {idx % 2 === 0 ? lbl : ''}
                </div>
              ))}
            </div>

            {/* 12 Week columns */}
            {heatmapWeeks.map((week) => (
              <div key={week.weekIndex} className="flex flex-col gap-1.5">
                <div className="h-4 text-[11px] font-semibold text-[var(--muted)] capitalize">
                  {week.monthLabel}
                </div>
                {week.days.map((day) => {
                  const isSelected = day.key === selectedDayKey;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      disabled={day.isFuture}
                      onClick={() => setSelectedDayKey(day.key)}
                      title={`${formatReadableDate(day.key, isEn)}: ${day.count}`}
                      aria-label={`${formatReadableDate(day.key, isEn)}: ${day.count} ${
                        isEn ? 'actions' : 'azioni'
                      }`}
                      className={`h-6 w-6 sm:h-7 sm:w-7 rounded-[4px] transition-transform ${
                        day.isFuture ? 'cursor-default' : 'cursor-pointer hover:scale-105'
                      } ${getHeatCellClass(day.count, isSelected, day.isFuture)}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Selected day readout bar */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]">
          <div className="flex items-center gap-2 text-[var(--ink)]">
            <span className="font-semibold capitalize">
              {formatReadableDate(selectedDayKey, isEn)}
              {selectedDayKey === todayKey ? (isEn ? ' (Today)' : ' (Oggi)') : ''}
            </span>
            <span className="text-[var(--muted)]">·</span>
            <span className="tabular-nums font-semibold text-[var(--hsk-red)]">
              {selectedDayCount}{' '}
              {isEn
                ? selectedDayCount === 1
                  ? 'completed action'
                  : 'completed actions'
                : selectedDayCount === 1
                ? 'azione completata'
                : 'azioni completate'}
            </span>
          </div>
          <div className="text-[12px] text-[var(--muted)] tabular-nums">
            {isEn
              ? `Best day (12 wks): ${heatmapMetrics.bestDayCount} actions`
              : `Giorno migliore (12 sett.): ${heatmapMetrics.bestDayCount} azioni`}
          </div>
        </div>
      </section>

      {/* CATEGORY MASTERY + DIAGNOSTIC TOPICS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* VOCABULARY CATEGORIES BREAKDOWN */}
        <section className="lg:col-span-7 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {levelLabel} · {isEn ? 'By category' : 'Per categoria'}
              </div>
              <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
                {isEn ? 'Vocabulary mastery by category' : 'Padronanza lessicale per categoria'}
              </h2>
            </div>

            <div className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--bg-sand)]/50 p-0.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setCategorySort('weakest')}
                className={`min-h-[34px] px-3 text-[12px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                  categorySort === 'weakest'
                    ? 'bg-[var(--card-white)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? 'Weakest first' : 'Da rafforzare'}
              </button>
              <button
                type="button"
                onClick={() => setCategorySort('default')}
                className={`min-h-[34px] px-3 text-[12px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                  categorySort === 'default'
                    ? 'bg-[var(--card-white)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? 'Standard order' : 'Ordine standard'}
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {categoryStats.map((cat) => {
              const statusLabel =
                cat.pct >= 80
                  ? isEn
                    ? 'Solid'
                    : 'Solida'
                  : cat.pct >= 40
                  ? isEn
                    ? 'In progress'
                    : 'In corso'
                  : isEn
                  ? 'Priority'
                  : 'Priorità';
              return (
                <div
                  key={cat.key}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[15px] font-semibold text-[var(--ink)] truncate">
                        {cat.label}
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[12px] tabular-nums">
                        <span
                          className={`font-semibold ${
                            cat.pct >= 80
                              ? 'text-[#1F7A4C]'
                              : cat.pct >= 40
                              ? 'text-[#9A6310]'
                              : 'text-[var(--hsk-red)]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                        <span className="text-[var(--muted)]">·</span>
                        <span className="font-semibold text-[var(--ink)]">
                          {cat.learned}/{cat.total} ({cat.pct}%)
                        </span>
                      </div>
                    </div>

                    <div className="h-[4px] w-full bg-[var(--border)] rounded-[2px] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          cat.pct >= 80
                            ? 'bg-[#1F7A4C]'
                            : cat.pct >= 40
                            ? 'bg-[#B57B1C]'
                            : 'bg-[var(--hsk-red)]'
                        }`}
                        style={{ width: `${cat.pct}%` }}
                      />
                    </div>

                    {cat.errors > 0 && (
                      <div className="text-[12px] text-[var(--hsk-red)] tabular-nums flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                        <span>
                          {isEn
                            ? `${cat.errors} active errors in this category`
                            : `${cat.errors} errori aperti in questa categoria`}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onPracticeCategory(cat.key)}
                    className="min-h-[38px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{isEn ? 'Practice' : 'Allena'}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* DIAGNOSTIC TOPIC ACCURACY */}
        <section className="lg:col-span-5 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {levelLabel} · {isEn ? 'Diagnostic engine' : 'Motore diagnostico'}
            </div>
            <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Accuracy by exam skill' : 'Precisione per area d’esame'}
            </h2>
            <p className="text-[13px] text-[var(--muted)] mt-1">
              {isEn ? diagnosticReport.recommendedFocusEn : diagnosticReport.recommendedFocusIt}
            </p>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {topicAccuracyRows.map((row) => (
              <div key={row.topic} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--ink)]">{row.label}</div>
                  <div className="text-[12px] text-[var(--muted)] tabular-nums mt-0.5">
                    {row.total === 0
                      ? isEn
                        ? 'No exercises logged yet'
                        : 'Nessun esercizio registrato'
                      : isEn
                      ? `${row.correct}/${row.total} correct`
                      : `${row.correct}/${row.total} corrette`}
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  {row.pct === null ? (
                    <span className="text-[13px] text-[var(--muted)]">—</span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 text-[13px] font-bold ${
                        row.pct >= 80
                          ? 'text-[#1F7A4C]'
                          : row.pct >= 60
                          ? 'text-[#9A6310]'
                          : 'text-[var(--hsk-red)]'
                      }`}
                    >
                      {row.pct >= 80 ? (
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                      <span>{row.pct}%</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onLaunchFocusedReview}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span>{isEn ? 'Start targeted recovery drill' : 'Avvia ripasso mirato sugli errori'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </section>
      </div>

      {/* OFFLINE LOCAL BACKUP & RESTORE STUDIO */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              <HardDrive className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{isEn ? '100% local & offline' : '100% locale e offline'}</span>
            </div>
            <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Local Progress Backup & Restore' : 'Backup Locale Progressi (Esporta / Importa)'}
            </h2>
            <p className="text-[13px] text-[var(--muted)] mt-1 max-w-2xl">
              {isEn
                ? 'Save a portable JSON snapshot of all your HSK 1–2 progress (SRS flashcards, exam scores, listening gym, stories, confusables, favorites, personal notes, and 12-week heatmap) to transfer across devices or browsers.'
                : 'Salva un file JSON portatile con tutti i tuoi progressi HSK 1–2 (flashcard SRS, esami, palestra ascolto, storie, confusabili, preferiti, note personali e heatmap) per trasferirli su un altro dispositivo o browser.'}
            </p>
          </div>
        </div>

        {/* Snapshot Inventory Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {backupInventory.map((item) => (
            <div
              key={item.label}
              className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-sand)]/35 px-3.5 py-3"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)]">
                {item.label}
              </div>
              <div className="mt-1 text-[16px] font-bold text-[var(--ink)] tabular-nums">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" strokeWidth={1.8} />
            <span>{isEn ? 'Download Backup (.json)' : 'Scarica Backup (.json)'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-4 w-4" strokeWidth={1.8} />
            <span>{isEn ? 'Restore from Backup (.json)' : 'Ripristina da Backup (.json)'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedJson ? (
              <>
                <Check className="h-4 w-4 text-[#1F7A4C]" strokeWidth={2} />
                <span className="text-[#1F7A4C]">{isEn ? 'JSON copied' : 'JSON copiato'}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.8} />
                <span>{isEn ? 'Copy JSON' : 'Copia JSON'}</span>
              </>
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {importStatus && (
          <div
            role="status"
            className={`rounded-[5px] border px-4 py-3 text-[13px] font-medium flex items-center gap-2.5 ${
              importStatus.ok
                ? 'border-[#1F7A4C]/40 bg-[#1F7A4C]/8 text-[#175B38]'
                : 'border-[var(--hsk-red)]/40 bg-[var(--hsk-red)]/8 text-[var(--hsk-red-dark)]'
            }`}
          >
            {importStatus.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            )}
            <span>{importStatus.message}</span>
          </div>
        )}
      </section>
    </div>
  );
};
