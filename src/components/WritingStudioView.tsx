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
  const [category, setCategory] = useState<VocabCategoryKey>('all');
  const [selectedWordId, setSelectedWordId] = useState<string>('');
  const [sessionCharsDone, setSessionCharsDone] = useState<string[]>([]);

  const vocabPool: VocabItem[] = useMemo(
    () => (level === 'hsk2' ? HSK2_VOCAB : RAW_VOCAB),
    [level]
  );

  const filteredWords = useMemo(() => {
    const base =
      category === 'all' ? vocabPool : vocabPool.filter((w) => w.category === category);
    return base.filter((w) => extractCjkChars(w.hanzi.split('/')[0]).length > 0);
  }, [vocabPool, category]);

  const practicedSet = useMemo(() => new Set(practicedChars), [practicedChars]);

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

  const activeWordIndex = useMemo(() => {
    const found = filteredWords.findIndex((w) => w.id === selectedWordId);
    return found >= 0 ? found : 0;
  }, [filteredWords, selectedWordId]);

  const activeWord = filteredWords[activeWordIndex];

  const handleCompleteChar = (char: string) => {
    onCharCompleted(char);
    setSessionCharsDone((prev) => (prev.includes(char) ? prev : [...prev, char]));
  };

  if (!activeWord) return null;

  const cleanZh = activeWord.hanzi.split('/')[0].trim();
  const cleanPy = activeWord.pinyin.split('/')[0].trim();

  return (
    <div className="flex flex-col gap-3.5">
      {/* Studio Header */}
      <section className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1 font-extrabold text-[var(--ink)] hover:text-[var(--hsk-red)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <span aria-hidden="true">·</span>
              <span>{level.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[var(--forest-green)] font-extrabold">
                {practicedInLevelCount}/{totalUniqueCharsInLevel.size}{' '}
                {isEn ? 'characters practiced' : 'caratteri praticati'}
              </span>
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)] flex items-center gap-2">
              <PenTool className="h-5 w-5 text-[var(--hsk-red)] shrink-0" />
              {isEn ? 'Character Writing Studio · Tianzige Grid' : 'Laboratorio Scrittura · Griglia Tianzige'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeWordIndex <= 0}
              onClick={() => setSelectedWordId(filteredWords[activeWordIndex - 1].id)}
              className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-extrabold text-[var(--ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isEn ? 'Prev' : 'Prec.'}
            </button>
            <button
              type="button"
              disabled={activeWordIndex >= filteredWords.length - 1}
              onClick={() => setSelectedWordId(filteredWords[activeWordIndex + 1].id)}
              className="min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-[var(--slate-teal)] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {isEn ? 'Next Word' : 'Prossima'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setCategory(cat.key);
                  setSelectedWordId('');
                }}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--ink)] text-white'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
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
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <TianzigeWritingCanvas
            target={{
              zh: cleanZh,
              py: cleanPy,
              it: activeWord.meaning,
            }}
            lang={lang}
            audioSpeed={audioSpeed}
            toneColors={toneColors}
            practicedChars={practicedChars}
            onCharCompleted={handleCompleteChar}
          />

          {sessionCharsDone.length >= 3 && (
            <div className="pt-3 border-t border-[var(--border)]/70">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--forest-green)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {isEn
                    ? `Great calligraphy session! ${sessionCharsDone.length} characters practiced today.`
                    : `Ottima sessione di scrittura! ${sessionCharsDone.length} caratteri praticati adesso.`}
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

        {/* Word Selector Rail */}
        <aside className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-[var(--muted)]">
            <span>{isEn ? 'Choose a word to write' : 'Scegli una parola da scrivere'}</span>
            <span className="tabular-nums">
              {filteredWords.length} {isEn ? 'words' : 'parole'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
            {filteredWords.map((w) => {
              const zh = w.hanzi.split('/')[0].trim();
              const wordChars = extractCjkChars(zh);
              const allDone =
                wordChars.length > 0 && wordChars.every((ch) => practicedSet.has(ch));
              const isSelected = w.id === activeWord.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedWordId(w.id)}
                  className={`rounded-xl border p-2.5 text-left transition cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]/50'
                      : allDone
                      ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/40 hover:bg-[var(--forest-green-light)]/65'
                      : 'border-[var(--border)] bg-[var(--bg-cream)]/55 hover:bg-white hover:border-[var(--slate-teal)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="hanzi-text text-lg font-extrabold text-[var(--ink)] truncate">
                      {zh}
                    </span>
                    {allDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--forest-green)] shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--muted)] truncate">
                    {w.meaning}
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
