import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  PracticalDrillCategory,
  PracticalDrillStat,
} from '../types';
import { PRACTICAL_DRILLS, PRACTICAL_DRILL_META } from '../data/practicalDrillsData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinProse } from '../utils/pinyinProse';
import { PinyinText } from '../utils/toneColor';

interface PracticalDrillsViewProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  stats: Partial<Record<PracticalDrillCategory, PracticalDrillStat>>;
  onRecordResult: (category: PracticalDrillCategory, isCorrect: boolean) => void;
  onBack: () => void;
}

const CATEGORIES: PracticalDrillCategory[] = ['classifiers', 'numbers', 'time_dates', 'prices'];

export const PracticalDrillsView: React.FC<PracticalDrillsViewProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  stats,
  onRecordResult,
  onBack,
}) => {
  const isEn = lang === 'en';
  const [activeCat, setActiveCat] = useState<PracticalDrillCategory>('classifiers');
  const [idxByCat, setIdxByCat] = useState<Record<PracticalDrillCategory, number>>({
    classifiers: 0,
    numbers: 0,
    time_dates: 0,
    prices: 0,
  });
  const [picked, setPicked] = useState<number | null>(null);
  const [sessionOk, setSessionOk] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);

  const items = useMemo(
    () => PRACTICAL_DRILLS.filter((q) => q.category === activeCat),
    [activeCat]
  );

  const currentIdx = idxByCat[activeCat] % Math.max(1, items.length);
  const current = items[currentIdx];

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  useEffect(() => {
    setPicked(null);
    if (current?.audioOnly) {
      const id = window.setTimeout(() => {
        speakSingleText(current.audioZh, 0.9 * audioSpeed, 'n');
      }, 150);
      return () => window.clearTimeout(id);
    }
  }, [activeCat, currentIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePick = (optIdx: number) => {
    if (picked !== null || !current) return;
    setPicked(optIdx);
    const ok = optIdx === current.correctIndex;
    setSessionTotal((n) => n + 1);
    if (ok) setSessionOk((n) => n + 1);
    onRecordResult(activeCat, ok);
    // Play full phrase on answer so ear reinforces the rule
    speakSingleText(current.audioZh, 0.92 * audioSpeed, 'f');
  };

  const handleNext = () => {
    stopAudio();
    setPicked(null);
    setIdxByCat((prev) => ({
      ...prev,
      [activeCat]: prev[activeCat] + 1,
    }));
  };

  const meta = PRACTICAL_DRILL_META[activeCat];

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBack();
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Back to Practice' : 'Torna ad Allenamento'}</span>
        </button>

        <div className="text-[13px] text-[var(--muted)] tabular-nums">
          {isEn ? 'Session:' : 'Sessione:'}{' '}
          <strong className="text-[var(--ink)]">
            {sessionOk}/{sessionTotal}
          </strong>
        </div>
      </div>

      {/* Header + 4 Category Tabs */}
      <header className="space-y-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            HSK 1–2 · {isEn ? 'Everyday Precision Drills' : 'Palestra Pratica Rapida'}
          </div>
          <h1 className="mt-1 font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
            {isEn
              ? 'Classifiers, Numbers, Time & Prices'
              : 'Classificatori, Numeri, Orari e Prezzi'}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)] max-w-2xl">
            {isEn ? meta.descEn : meta.descIt}
          </p>
        </div>

        <div
          className="flex flex-wrap sm:inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-1 gap-1 max-w-full"
          role="tablist"
        >
          {CATEGORIES.map((cat) => {
            const st = stats[cat];
            const pct = st && st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCat === cat}
                onClick={() => {
                  stopAudio();
                  setActiveCat(cat);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-[13px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  activeCat === cat
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? PRACTICAL_DRILL_META[cat].shortEn : PRACTICAL_DRILL_META[cat].shortIt}
                {pct !== null ? ` · ${pct}%` : ''}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Two-Zone Stage */}
      {current && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] tabular-nums">
                {isEn ? meta.titleEn : meta.titleIt} · {currentIdx + 1}/{items.length} ·{' '}
                {current.level.toUpperCase()}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakSingleText(current.audioZh, 0.92 * audioSpeed, 'n')}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--slate-teal)] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[var(--slate-teal-dark)] cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                  <span>{isEn ? 'Listen' : 'Ascolta'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakSingleText(current.audioZh, 0.7, 'n')}
                  className="min-h-[38px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
                >
                  0.7×
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-editorial text-[20px] sm:text-[22px] font-semibold text-[var(--ink)] leading-snug">
                {isEn ? current.promptEn : current.promptIt}
              </h2>

              {current.contextPy && (
                <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 text-center">
                  <div className="text-[22px] sm:text-[26px] font-extrabold text-[var(--ink)]">
                    <PinyinText text={current.contextPy} toneColors={toneColors} />
                  </div>
                  {showHanzi && current.contextZh && (
                    <div className="font-chinese text-[15px] text-[var(--muted)] mt-0.5">
                      {current.contextZh}
                    </div>
                  )}
                </div>
              )}

              {current.audioOnly && picked === null && (
                <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 text-center text-[13px] text-[var(--muted)]">
                  {isEn
                    ? 'Audio-only prompt — tap Listen or 0.7× and pick the matching value below.'
                    : 'Esercizio d’ascolto rapido — tocca Ascolta o 0.7× e scegli subito il valore corretto.'}
                </div>
              )}

              {picked !== null && (
                <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[18px] font-extrabold text-[var(--ink)]">
                      <PinyinText text={current.audioPy} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="font-chinese text-[13px] text-[var(--muted)]">
                        {current.audioZh}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakSingleText(current.audioZh, 0.88 * audioSpeed, 'f')}
                    className="h-9 w-9 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] flex items-center justify-center text-[var(--slate-teal-dark)] cursor-pointer shrink-0"
                    aria-label={isEn ? 'Replay audio' : 'Riascolta'}
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              )}
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt, idx) => {
                const resolved = picked !== null;
                const isCorrect = idx === current.correctIndex;
                const isChosen = idx === picked;
                let cls =
                  'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)] text-[var(--ink)]';
                if (resolved) {
                  if (isCorrect) {
                    cls =
                      'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[#064E3B]';
                  } else if (isChosen) {
                    cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[#7F1D1D]';
                  } else {
                    cls = 'border-[var(--border)] bg-[var(--card-white)] opacity-60 text-[var(--muted)]';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={resolved}
                    onClick={() => handlePick(idx)}
                    className={`min-h-[52px] rounded-[5px] border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <div>
                      {opt.labelPy ? (
                        <>
                          <div className="text-[16px] font-extrabold">
                            <PinyinText text={opt.labelPy} toneColors={toneColors} />
                            {showHanzi && opt.labelZh && (
                              <span className="font-chinese text-[13px] font-normal opacity-75 ml-2">
                                ({opt.labelZh})
                              </span>
                            )}
                          </div>
                          <div className="text-[12px] opacity-80 mt-0.5">
                            {isEn ? opt.labelEn : opt.labelIt}
                          </div>
                        </>
                      ) : (
                        <div className="text-[16px] font-bold">
                          {isEn ? opt.labelEn : opt.labelIt}
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-extrabold shrink-0">
                      {resolved && isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)]" strokeWidth={1.9} />
                      ) : resolved && isChosen ? (
                        <XCircle className="h-5 w-5 text-[var(--hsk-red)]" strokeWidth={1.9} />
                      ) : (
                        ['A', 'B', 'C'][idx]
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Explanation + Next */}
            {picked !== null && (
              <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[13px] text-[var(--ink)] leading-relaxed">
                  <PinyinProse
                    text={isEn ? current.ruleEn : current.ruleIt}
                    toneColors={toneColors}
                    showHanzi={showHanzi}
                  />
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer shrink-0"
                >
                  <span>{isEn ? 'Next drill' : 'Prossimo esercizio'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            )}
          </section>

          {/* Right: Accuracy Breakdown across all 4 Practical Areas */}
          <aside className="lg:col-span-4 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] pb-2 border-b border-[var(--border)]">
              {isEn ? 'Your accuracy by skill' : 'Precisione per area pratica'}
            </div>

            <div className="space-y-3">
              {CATEGORIES.map((cat) => {
                const st = stats[cat];
                const total = st?.total || 0;
                const correct = st?.correct || 0;
                const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-semibold text-[var(--ink)]">
                        {isEn ? PRACTICAL_DRILL_META[cat].shortEn : PRACTICAL_DRILL_META[cat].shortIt}
                      </span>
                      <span className="text-[var(--muted)] tabular-nums">
                        {total > 0 ? `${pct}% (${correct}/${total})` : '—'}
                      </span>
                    </div>
                    <div className="h-[4px] w-full rounded-[2px] bg-[var(--border)] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          pct >= 75
                            ? 'bg-[var(--forest-green)]'
                            : pct >= 50
                            ? 'bg-[var(--gold)]'
                            : 'bg-[var(--hsk-red)]'
                        }`}
                        style={{ width: `${total > 0 ? pct : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
