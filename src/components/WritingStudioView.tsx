import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, PenTool } from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  HskLevel,
  VocabCategoryKey,
  VocabItem,
} from '../types';
import { CATEGORIES, RAW_VOCAB } from '../data/vocabData';
import { HSK2_VOCAB } from '../data/hsk2VocabData';
import { HSK3_VOCAB } from '../data/hsk3VocabData';
import { HSK_HANDWRITING_100, type OfficialHandwritingChar } from '../data/hskHandwriting100';
import { HSK3_HANDWRITING_150 } from '../data/hsk3Handwriting150';
import { getCategoryLabelLocalized } from '../utils/i18n';
import { TianzigeWritingCanvas, extractCjkChars } from './TianzigeWritingCanvas';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface WritingStudioViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  isMobileView: boolean;
  practicedChars: string[];
  connectedEmail?: string | null;
  onBackToDashboard: () => void;
  onCharCompleted: (char: string) => void;
  onSubscribed?: (email: string) => void;
}

type WritingPoolMode = 'official100' | 'level_vocab';
type OfficialGroupFilter = 'all' | OfficialHandwritingChar['group'];

const OFFICIAL_GROUP_LABELS: Record<OfficialGroupFilter, { it: string; en: string }> = {
  all: { it: 'Tutti', en: 'All' },
  numbers_time: { it: 'Numeri e tempo', en: 'Numbers & time' },
  people_pronouns: { it: 'Persone', en: 'People' },
  actions: { it: 'Azioni', en: 'Actions' },
  places_things: { it: 'Luoghi e cose', en: 'Places & things' },
  adjectives_grammar: { it: 'Qualità e particelle', en: 'Adjectives & grammar' },
};

export const WritingStudioView: React.FC<WritingStudioViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  isMobileView,
  practicedChars,
  connectedEmail = null,
  onBackToDashboard,
  onCharCompleted,
  onSubscribed,
}) => {
  const isEn = lang === 'en';
  const [poolMode, setPoolMode] = useState<WritingPoolMode>('official100');
  const [officialGroup, setOfficialGroup] = useState<OfficialGroupFilter>('all');
  const [category, setCategory] = useState<VocabCategoryKey>('all');
  const [selectedId, setSelectedId] = useState<string>('');
  const [sessionCharsDone, setSessionCharsDone] = useState<string[]>([]);

  const practicedSet = useMemo(() => new Set(practicedChars), [practicedChars]);

  const activeOfficialList: OfficialHandwritingChar[] = useMemo(
    () => (level === 'hsk3' ? HSK3_HANDWRITING_150 : HSK_HANDWRITING_100),
    [level]
  );

  const officialPracticedCount = useMemo(
    () => activeOfficialList.filter((item) => practicedSet.has(item.char)).length,
    [activeOfficialList, practicedSet]
  );

  const officialPct = Math.round(
    (officialPracticedCount / Math.max(1, activeOfficialList.length)) * 100
  );

  const vocabPool: VocabItem[] = useMemo(
    () => (level === 'hsk3' ? HSK3_VOCAB : level === 'hsk2' ? HSK2_VOCAB : RAW_VOCAB),
    [level]
  );

  const totalUniqueCharsInLevel = useMemo(() => {
    const set = new Set<string>();
    for (const w of vocabPool) {
      for (const ch of extractCjkChars(w.hanzi.split('/')[0])) {
        set.add(ch);
      }
    }
    return set;
  }, [vocabPool]);

  const practicedInLevelCount = useMemo(() => {
    let count = 0;
    totalUniqueCharsInLevel.forEach((ch) => {
      if (practicedSet.has(ch)) count += 1;
    });
    return count;
  }, [totalUniqueCharsInLevel, practicedSet]);

  interface NormalizedEntry {
    id: string;
    zh: string;
    py: string;
    meaning: string;
  }

  const filteredEntries: NormalizedEntry[] = useMemo(() => {
    if (poolMode === 'official100') {
      const list =
        officialGroup === 'all'
          ? activeOfficialList
          : activeOfficialList.filter((c) => c.group === officialGroup);
      return list.map((c) => ({
        id: `off_${c.char}`,
        zh: c.char,
        py: c.pinyin,
        meaning: isEn ? c.en : c.it,
      }));
    }
    const base =
      category === 'all' ? vocabPool : vocabPool.filter((w) => w.category === category);
    return base
      .filter((w) => extractCjkChars(w.hanzi.split('/')[0]).length > 0)
      .map((w) => ({
        id: w.id,
        zh: w.hanzi.split('/')[0].trim(),
        py: w.pinyin.split('/')[0].trim(),
        meaning: w.meaning,
      }));
  }, [poolMode, officialGroup, activeOfficialList, category, vocabPool, isEn]);

  const activeIndex = useMemo(() => {
    const found = filteredEntries.findIndex((e) => e.id === selectedId);
    return found >= 0 ? found : 0;
  }, [filteredEntries, selectedId]);

  const activeEntry = filteredEntries[activeIndex];

  const handleCompleteChar = (char: string) => {
    onCharCompleted(char);
    setSessionCharsDone((prev) => (prev.includes(char) ? prev : [...prev, char]));
  };

  if (!activeEntry) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Studio Header */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--muted)]">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] hover:text-[var(--hsk-red)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
                {isEn ? 'Back' : 'Indietro'}
              </button>
              <span aria-hidden="true">·</span>
              <span>{level.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[var(--ink)] font-semibold">
                {practicedInLevelCount}/{totalUniqueCharsInLevel.size}{' '}
                {isEn ? 'level characters' : 'caratteri del livello'}
              </span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-semibold text-[var(--ink)] flex items-center gap-2">
              <PenTool className="h-5 w-5 text-[var(--hsk-red)] shrink-0" strokeWidth={1.6} />
              {isEn ? 'Writing Studio · Tianzige Grid' : 'Scrittura · Griglia Tianzige'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => setSelectedId(filteredEntries[activeIndex - 1].id)}
              className="min-h-[40px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              {isEn ? 'Prev' : 'Prec.'}
            </button>
            <button
              type="button"
              disabled={activeIndex >= filteredEntries.length - 1}
              onClick={() => setSelectedId(filteredEntries[activeIndex + 1].id)}
              className="min-h-[40px] inline-flex items-center gap-1 rounded-[4px] bg-[var(--hsk-red)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--hsk-red-dark)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {isEn ? 'Next' : 'Prossimo'}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Official Handwriting Characters Progress (100 for HSK 1–2, 150 new for HSK 3 = 250 cumulative) */}
        <div className="mt-4 pt-3.5 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--ink)]">
              {level === 'hsk3'
                ? isEn
                  ? 'Official HSK 3 Handwriting Target (150 new 书写字 · 250 cumulative)'
                  : 'Obiettivo ufficiale scrittura HSK 3 (150 nuovi 书写字 · 250 totali)'
                : isEn
                ? 'Official HSK 1–2 Handwriting Target (100 书写字)'
                : 'Obiettivo ufficiale scrittura HSK 1–2 (100 书写字)'}
            </span>
            <span className="tabular-nums font-semibold text-[var(--muted)]">
              {officialPracticedCount}/{activeOfficialList.length} ({officialPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-[2px] bg-[var(--border)] overflow-hidden">
            {officialPracticedCount > 0 && (
              <div
                className="h-full bg-[var(--hsk-red)] transition-all duration-300"
                style={{ width: `${Math.min(100, officialPct)}%` }}
              />
            )}
          </div>
        </div>

        {/* Mode Switcher: Official 书写字 vs Level Vocabulary */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPoolMode('official100');
              setSelectedId('');
            }}
            className={`min-h-[36px] rounded-[4px] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              poolMode === 'official100'
                ? 'bg-[var(--ink)] text-white'
                : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
            }`}
          >
            {isEn
              ? `${activeOfficialList.length} Official 书写字`
              : `${activeOfficialList.length} Ufficiali 书写字`}{' '}
            ({officialPracticedCount}/{activeOfficialList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setPoolMode('level_vocab');
              setSelectedId('');
            }}
            className={`min-h-[36px] rounded-[4px] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              poolMode === 'level_vocab'
                ? 'bg-[var(--ink)] text-white'
                : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
            }`}
          >
            {isEn ? `${level.toUpperCase()} Vocabulary` : `Lessico ${level.toUpperCase()}`}
          </button>
        </div>

        {/* Sub-filter Strip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {poolMode === 'official100'
            ? (Object.keys(OFFICIAL_GROUP_LABELS) as OfficialGroupFilter[]).map((grp) => {
                const active = officialGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => {
                      setOfficialGroup(grp);
                      setSelectedId('');
                    }}
                    className={`min-h-[34px] rounded-[4px] px-2.5 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red)]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {isEn ? OFFICIAL_GROUP_LABELS[grp].en : OFFICIAL_GROUP_LABELS[grp].it}
                  </button>
                );
              })
            : CATEGORIES.map((cat) => {
                const active = category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setCategory(cat.key);
                      setSelectedId('');
                    }}
                    className={`min-h-[34px] rounded-[4px] px-2.5 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red)]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {getCategoryLabelLocalized(lang, cat.key)}
                  </button>
                );
              })}
        </div>
      </section>

      {/* Two-Zone Lab Layout: Main Canvas Stage + Character Picker Rail */}
      <div
        className={`grid gap-4 ${
          isMobileView ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Main Focal Tianzige Stage */}
        <section className="lg:col-span-7 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <TianzigeWritingCanvas
            target={{
              zh: activeEntry.zh,
              py: activeEntry.py,
              it: activeEntry.meaning,
            }}
            lang={lang}
            audioSpeed={audioSpeed}
            toneColors={toneColors}
            practicedChars={practicedChars}
            onCharCompleted={handleCompleteChar}
          />

          {sessionCharsDone.length >= 3 && (
            <div className="pt-3 border-t border-[var(--border)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--forest-green)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>
                  {isEn
                    ? `${sessionCharsDone.length} characters practiced in this session.`
                    : `${sessionCharsDone.length} caratteri praticati in questa sessione.`}
                </span>
              </div>
              <UpdatesSignupBox
                lang={lang}
                sourceScreen={`writing_studio_${level}`}
                connectedEmail={connectedEmail}
                onSubscribed={onSubscribed}
              />
            </div>
          )}
        </section>

        {/* Character / Word Selector Rail */}
        <aside className="lg:col-span-5 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>
              {poolMode === 'official100'
                ? isEn
                  ? 'Select an official character'
                  : 'Scegli un carattere ufficiale'
                : isEn
                ? 'Choose a word to write'
                : 'Scegli una parola da scrivere'}
            </span>
            <span className="tabular-nums">
              {filteredEntries.length}{' '}
              {poolMode === 'official100'
                ? isEn
                  ? 'chars'
                  : 'caratteri'
                : isEn
                ? 'words'
                : 'parole'}
            </span>
          </div>

          <div
            className={`grid gap-1.5 max-h-[430px] overflow-y-auto pr-1 ${
              poolMode === 'official100'
                ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-2'
            }`}
          >
            {filteredEntries.map((entry) => {
              const wordChars = extractCjkChars(entry.zh);
              const allDone =
                wordChars.length > 0 && wordChars.every((ch) => practicedSet.has(ch));
              const isSelected = entry.id === activeEntry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`rounded-[4px] border p-2 text-left transition cursor-pointer flex flex-col justify-between gap-0.5 ${
                    isSelected
                      ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]'
                      : allDone
                      ? 'border-[var(--forest-green)]/50 bg-[var(--forest-green-light)]/45 hover:border-[var(--forest-green)]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-[var(--card-white)] hover:border-[var(--ink)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="hanzi-text text-lg font-semibold text-[var(--ink)] truncate">
                      {entry.zh}
                    </span>
                    {allDone && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[var(--forest-green)] shrink-0"
                        strokeWidth={1.6}
                      />
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-[var(--muted)] truncate">
                    {entry.meaning}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
