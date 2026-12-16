import React from 'react';
import { X, RotateCcw, AlertCircle, CheckCircle2, BarChart3 } from 'lucide-react';
import type { AppLanguage, ExamAnswerRecord, ExamQuestion, ExamTrackKey, HskLevel } from '../types';
import { getSubPartDesc, getTrackInfo } from '../utils/i18n';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface ExamReportModalProps {
  open: boolean;
  onClose: () => void;
  level: HskLevel;
  trackKey: ExamTrackKey;
  questions: ExamQuestion[];
  examAnswers: Record<string, ExamAnswerRecord>;
  lang: AppLanguage;
  connectedEmail?: string | null;
  onSubscribed?: (email: string) => void;
  onReviewTrackErrors: (track: ExamTrackKey) => void;
  onJumpToSubPart: (section: 'listen' | 'read', subPart: 'L1' | 'L2' | 'L3' | 'L4' | 'R1' | 'R2' | 'R3' | 'R4') => void;
}

const SUBPART_ORDER: ('L1' | 'L2' | 'L3' | 'L4' | 'R1' | 'R2' | 'R3' | 'R4')[] = [
  'L1',
  'L2',
  'L3',
  'L4',
  'R1',
  'R2',
  'R3',
  'R4',
];

export const ExamReportModal: React.FC<ExamReportModalProps> = ({
  open,
  onClose,
  level,
  trackKey,
  questions,
  examAnswers,
  lang,
  connectedEmail = null,
  onSubscribed,
  onReviewTrackErrors,
  onJumpToSubPart,
}) => {
  if (!open) return null;

  const isEn = lang === 'en';
  const levelLabel = level === 'hsk2' ? 'HSK 2' : 'HSK 1';
  const trackMeta = getTrackInfo(lang, trackKey);
  const trackQuestions = questions.filter((q) => q.exam === trackKey);
  const listenTotal = trackQuestions.filter((q) => q.section === 'listen').length || 20;
  const readTotal = trackQuestions.filter((q) => q.section === 'read').length || 20;
  const totalQ = trackQuestions.length || 40;

  let listenOk = 0;
  let readOk = 0;
  let answeredCount = 0;
  let wrongCount = 0;

  trackQuestions.forEach((q) => {
    const rec = examAnswers[q.id];
    if (rec) {
      answeredCount += 1;
      if (rec.isCorrect) {
        if (q.section === 'listen') listenOk += 1;
        else readOk += 1;
      } else {
        wrongCount += 1;
      }
    }
  });

  const listenPts = Math.round((listenOk / listenTotal) * 100);
  const readPts = Math.round((readOk / readTotal) * 100);
  const totalPts = listenPts + readPts;
  const passed = totalPts >= 120;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-report-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 id="exam-report-title" className="text-lg font-extrabold text-[var(--ink)]">
                {isEn ? 'Diagnostic Report' : 'Report Diagnostico'} · {levelLabel} — {trackMeta.label}
              </h2>
              <p className="text-xs text-[var(--muted)] tabular-nums">
                {isEn
                  ? `Recorded answers: ${answeredCount} / ${totalQ} · Passing threshold: 120 / 200 pts`
                  : `Risposte registrate: ${answeredCount} / ${totalQ} · Soglia superamento: 120 / 200 punti`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close report' : 'Chiudi report'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            answeredCount === 0
              ? 'border-[var(--border)] bg-[var(--bg-cream)]'
              : passed
              ? 'border-[#86EFAC] bg-[var(--forest-green-light)]'
              : 'border-[#FCA5A5] bg-[var(--hsk-red-light)]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {answeredCount > 0 && passed ? (
              <CheckCircle2 className="h-6 w-6 text-[var(--forest-green)] shrink-0" />
            ) : (
              <AlertCircle
                className={`h-6 w-6 shrink-0 ${
                  answeredCount === 0 ? 'text-[var(--muted)]' : 'text-[var(--hsk-red)]'
                }`}
              />
            )}
            <div>
              <div className="text-sm font-extrabold text-[var(--ink)]">
                {answeredCount === 0
                  ? isEn
                    ? 'Simulation not started yet'
                    : 'Simulazione non ancora avviata'
                  : passed
                  ? isEn
                    ? 'Result: PASSED (≥ 120/200)'
                    : 'Esito: SUPERATO (≥ 120/200)'
                  : isEn
                  ? 'Result: NEEDS PRACTICE (< 120/200)'
                  : 'Esito: DA CONSOLIDARE (< 120/200)'}
              </div>
              <div className="text-xs text-[var(--muted)] tabular-nums">
                {isEn ? 'Listening' : 'Ascolto'}: {listenPts}/100 ({listenOk}/{listenTotal}) ·{' '}
                {isEn ? 'Reading' : 'Lettura'}: {readPts}/100 ({readOk}/{readTotal})
              </div>
            </div>
          </div>
          <div className="text-2xl font-extrabold tabular-nums text-[var(--ink)]">
            {totalPts} <span className="text-sm font-bold text-[var(--muted)]">/ 200 pt</span>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
            {isEn
              ? 'Accuracy breakdown by sub-part (click to practice a section)'
              : 'Analisi di precisione per sotto-parte (clicca per allenare una sezione)'}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SUBPART_ORDER.map((sp) => {
              const items = trackQuestions.filter((q) => q.subPart === sp);
              const done = items.filter((q) => Boolean(examAnswers[q.id])).length;
              const ok = items.filter((q) => examAnswers[q.id]?.isCorrect).length;
              const pct = items.length > 0 ? Math.round((ok / items.length) * 100) : 0;
              const isListen = sp.startsWith('L');

              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    onJumpToSubPart(isListen ? 'listen' : 'read', sp);
                    onClose();
                  }}
                  className="flex flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3 text-left transition hover:border-[var(--slate-teal)] hover:bg-white cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[var(--ink)]">
                      {sp} · {isListen ? (isEn ? 'Listening' : 'Ascolto') : isEn ? 'Reading' : 'Lettura'}
                    </span>
                    <span className="text-xs font-extrabold tabular-nums text-[var(--slate-teal-dark)]">
                      {ok}/{items.length} ({pct}%)
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] truncate">
                    {getSubPartDesc(lang, sp, level)}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#DDD5C7]">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          done === 0
                            ? '#CBD5E1'
                            : pct >= 60
                            ? 'var(--forest-green)'
                            : 'var(--hsk-red)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {answeredCount > 0 && (
          <UpdatesSignupBox
            lang={lang}
            sourceScreen={`exam_report_${level}_${trackKey}`}
            connectedEmail={connectedEmail}
            onSubscribed={onSubscribed}
          />
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          {wrongCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                onReviewTrackErrors(trackKey);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--hsk-red)] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[var(--hsk-red-dark)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isEn
                ? `Review mistakes from this test (${wrongCount})`
                : `Ripassa solo gli errori di questa prova (${wrongCount})`}
            </button>
          ) : (
            <span className="text-xs font-semibold text-[var(--muted)]">
              {answeredCount > 0
                ? isEn
                  ? 'No mistakes recorded in this test!'
                  : 'Nessun errore registrato in questa prova!'
                : isEn
                ? 'Answer questions to populate your diagnostics.'
                : 'Rispondi alle domande per popolare la diagnostica.'}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
          >
            {isEn ? 'Close' : 'Chiudi'}
          </button>
        </div>
      </div>
    </div>
  );
};
