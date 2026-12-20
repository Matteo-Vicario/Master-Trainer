import React, { useEffect, useState } from 'react';
import { X, Volume2, BookOpen } from 'lucide-react';
import type { AppLanguage, AudioSpeed, HskLevel } from '../types';
import { speakSingleText } from '../utils/audioEngine';
import { getGrammarRules } from '../utils/i18n';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse } from '../utils/pinyinProse';

interface GrammarGuideModalProps {
  open: boolean;
  onClose: () => void;
  toneColors: boolean;
  showHanzi?: boolean;
  lang: AppLanguage;
  level: HskLevel;
  audioSpeed?: AudioSpeed;
}

export const GrammarGuideModal: React.FC<GrammarGuideModalProps> = ({
  open,
  onClose,
  toneColors,
  showHanzi: globalShowHanzi = true,
  lang,
  level,
  audioSpeed = 1,
}) => {
  const [displayMode, setDisplayMode] = useState<'both' | 'pinyin'>(
    globalShowHanzi ? 'both' : 'pinyin'
  );

  useEffect(() => {
    setDisplayMode(globalShowHanzi ? 'both' : 'pinyin');
  }, [globalShowHanzi, open]);

  if (!open) return null;

  const isEn = lang === 'en';
  const levelLabel = level === 'hsk3' ? 'HSK 3' : level === 'hsk2' ? 'HSK 2' : 'HSK 1';
  const rules = getGrammarRules(lang, level);
  const showHanzi = displayMode === 'both';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="grammar-guide-title"
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-light)] text-[var(--gold)]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 id="grammar-guide-title" className="text-lg font-extrabold text-[var(--ink)]">
                {isEn
                  ? `${levelLabel} Golden Rules — Quick Guide with Audio`
                  : `Regole d’Oro ${levelLabel} — Guida Rapida con Audio`}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {isEn
                  ? `${rules.length} core ${levelLabel} structures with Pinyin front and center. Click any example to hear pronunciation.`
                  : `${rules.length} strutture essenziali ${levelLabel} con Pinyin in primo piano. Clicca sugli esempi per ascoltare la pronuncia.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-0.5">
              <button
                type="button"
                onClick={() => setDisplayMode('both')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                  displayMode === 'both'
                    ? 'bg-[var(--slate-teal)] text-white shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? 'Pinyin + Characters' : 'Pinyin + Caratteri'}
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('pinyin')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                  displayMode === 'pinyin'
                    ? 'bg-[var(--hsk-red)] text-white shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? 'Pinyin Only' : 'Solo Pinyin'}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
              aria-label={isEn ? 'Close grammar guide' : 'Chiudi guida grammaticale'}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {rules.map((rule) => (
            <article
              key={rule.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[var(--ink)]">
                  <PinyinProse text={rule.title} toneColors={toneColors} showHanzi={showHanzi} />
                </h3>
                <div className="mt-1.5 rounded-lg border border-[#C3DFE3] bg-[var(--slate-teal-light)] px-2.5 py-1.5 text-xs font-extrabold text-[var(--slate-teal-dark)]">
                  <PinyinProse text={rule.pattern} toneColors={toneColors} showHanzi={showHanzi} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink)]">
                  <PinyinProse text={rule.summary} toneColors={toneColors} showHanzi={showHanzi} />
                </p>
                <div className="mt-2 rounded-[4px] border border-[var(--border)] bg-[var(--bg-sand)]/60 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink)]">
                  <PinyinProse text={rule.watchOut} toneColors={toneColors} showHanzi={showHanzi} />
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-2.5">
                {rule.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] bg-white px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[var(--ink)]">
                        <PinyinText text={ex.py} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-xs font-medium text-[var(--muted)]">
                          {ex.zh}
                        </div>
                      )}
                      <div className="text-[11px] italic text-[var(--muted)] mt-0.5">{ex.it}</div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => speakSingleText(ex.zh, audioSpeed * 0.94)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white cursor-pointer"
                        title={isEn ? 'Normal speed' : 'Ascolta velocità attiva'}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speakSingleText(ex.zh, 0.66)}
                        className="flex h-7 px-1.5 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] text-[10px] font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
                        title={isEn ? 'Slow speed (0.7x)' : 'Ascolta lento (0.7x)'}
                      >
                        0.7x
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 flex justify-end border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--ink)] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#30353C] cursor-pointer"
          >
            {isEn ? 'Back to Study' : 'Torna allo studio'}
          </button>
        </div>
      </div>
    </div>
  );
};
