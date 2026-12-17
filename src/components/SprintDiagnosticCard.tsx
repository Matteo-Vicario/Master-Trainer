import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Sparkles, Target } from 'lucide-react';
import type { AppLanguage, DiagnosticReport } from '../types';
import { PinyinText } from '../utils/toneColor';

interface SprintDiagnosticCardProps {
  report: DiagnosticReport;
  lang: AppLanguage;
  toneColors: boolean;
  reviewCount: number;
  variant?: 'full' | 'compact';
  highlightReady?: boolean;
  onStartFocusedReview: () => void;
}

export const SprintDiagnosticCard: React.FC<SprintDiagnosticCardProps> = ({
  report,
  lang,
  toneColors,
  reviewCount,
  variant = 'full',
  highlightReady = false,
  onStartFocusedReview,
}) => {
  const isEn = lang === 'en';
  const isCompact = variant === 'compact';

  const hasData = report.totalTracked > 0;
  const hasWeaknesses = report.weaknesses.length > 0;

  return (
    <section
      className={`w-full rounded-[6px] border text-left ${
        highlightReady
          ? 'border-[#9CC3AE] bg-[var(--forest-green-light)]/50'
          : 'border-[var(--border)] bg-[var(--card-white)]'
      } ${isCompact ? 'p-4' : 'p-5 sm:p-6'}`}
    >
      {/* Header row — clean unboxed metadata */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
            <span className="uppercase tracking-[0.06em]">{report.level.toUpperCase()}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isEn ? 'Session + 7-Day Memory' : 'Sessione + ultimi 7 giorni'}
            </span>
            {hasData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[var(--muted)]">
                  {report.weekCount} {isEn ? 'items' : 'risposte'} ({report.weekAccuracy}%)
                </span>
              </>
            )}
          </div>
          <h3
            className={`mt-0.5 font-editorial font-semibold text-[var(--ink)] ${
              isCompact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            }`}
          >
            {highlightReady
              ? isEn
                ? 'Sprint Complete — Strengths & Final Focus'
                : 'Sprint completato — Punti di forza e focus finale'
              : isEn
              ? 'Strengths & Weaknesses'
              : 'Punti di forza e punti deboli'}
          </h3>
        </div>

        {isCompact && (
          <button
            type="button"
            onClick={onStartFocusedReview}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Target className="h-4 w-4" strokeWidth={1.6} />
            <span>
              {isEn
                ? `Final Focus (${reviewCount})`
                : `Ripasso mirato (${reviewCount})`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        )}
      </div>

      {/* Two balanced columns: Strengths vs Weaknesses */}
      <div className={`mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 ${isCompact ? 'text-[13px]' : 'text-sm'}`}>
        {/* Strengths */}
        <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--forest-green)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span>{isEn ? 'Your Strengths' : 'Punti di forza'}</span>
          </div>

          {report.strengths.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2.5">
              {report.strengths.map((s) => (
                <div key={s.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--ink)] truncate">
                      {isEn ? s.labelEn : s.labelIt}
                    </span>
                    <span className="font-extrabold text-[var(--forest-green)] tabular-nums shrink-0">
                      {s.accuracy}% · {s.count}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E2DACD] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--forest-green)]"
                      style={{ width: `${Math.min(100, s.accuracy)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-[var(--muted)] leading-relaxed">
              {isEn
                ? 'Complete a few exercises today to unlock your strongest HSK areas.'
                : 'Completa qualche esercizio oggi per far emergere le tue aree più solide.'}
            </p>
          )}
        </div>

        {/* Weaknesses & Recurring Patterns */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)]/60 p-3.5 sm:p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--hsk-red)]">
            {hasWeaknesses ? (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--forest-green)]" />
            )}
            <span className={hasWeaknesses ? 'text-[var(--hsk-red)]' : 'text-[var(--forest-green)]'}>
              {hasWeaknesses
                ? isEn
                  ? 'Weaknesses to Fix Now'
                  : 'Punti Deboli da Fissare Ora'
                : isEn
                ? 'No Recurring Weaknesses!'
                : 'Nessun punto debole ricorrente!'}
            </span>
          </div>

          {hasWeaknesses ? (
            <div className="mt-3 flex flex-col gap-3">
              {report.weaknesses.map((w) => (
                <div
                  key={w.key}
                  className="border-b border-[var(--border)]/70 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-extrabold text-[var(--ink)]">
                      {isEn ? w.labelEn : w.labelIt}
                    </span>
                    <span className="text-[11px] font-extrabold text-[var(--hsk-red)] tabular-nums shrink-0">
                      {w.accuracy !== undefined
                        ? `${w.accuracy}% · ${w.errorCount} ${w.errorCount === 1 ? (isEn ? 'miss' : 'errore') : isEn ? 'misses' : 'errori'}`
                        : `${w.errorCount}× ${isEn ? 'in 7d' : 'in 7 gg'}`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted)] leading-relaxed">
                    {isEn ? w.detailEn : w.detailIt}
                  </p>
                  {w.highlightedWords && w.highlightedWords.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--ink)]">
                      {w.highlightedWords.map((hw) => (
                        <span key={hw.zh} className="inline-flex items-baseline gap-1">
                          <span className="hanzi-text font-extrabold text-[var(--hsk-red-dark)]">
                            「{hw.zh}」
                          </span>
                          {hw.py && (
                            <span className="text-[11px] text-[var(--muted)]">
                              <PinyinText text={hw.py} toneColors={toneColors} />
                            </span>
                          )}
                          <span className="text-[11px] text-[var(--muted)] tabular-nums">
                            ({hw.count}×)
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-[var(--muted)] leading-relaxed">
              {isEn
                ? 'Clean streak over the last 7 days! You can still run a rapid 3-exercise booster round.'
                : 'Ottima precisione negli ultimi 7 giorni! Puoi comunque fare un mini-round lampo di consolidamento.'}
            </p>
          )}
        </div>
      </div>

      {/* Full-mode primary CTA strip */}
      {!isCompact && (
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
              {isEn ? 'Recommended Final Step' : 'Ripasso Finale Consigliato'}
            </div>
            <div className="text-sm font-bold text-[var(--ink)] truncate">
              {isEn ? report.recommendedFocusEn : report.recommendedFocusIt}
            </div>
          </div>
          <button
            type="button"
            onClick={onStartFocusedReview}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Target className="h-4 w-4" />
            <span>
              {isEn
                ? `Start Final Focus (${reviewCount} · Zero Errors)`
                : `Avvia Ripasso Finale (${reviewCount} · Zero Errori)`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
};
