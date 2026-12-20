import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleDashed,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  ExamAnswerRecord,
  ExamQuestion,
  ExamSubPartKey,
  ExamTrackKey,
  HskLevel,
} from '../types';
import { getLevelExamSpec } from '../data/examBank';
import { playExamListening2x, speakSingleText, stopAudio } from '../utils/audioEngine';
import { getSubPartDesc, getTrackInfo } from '../utils/i18n';
import { PinyinText } from '../utils/toneColor';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface ExamReportModalProps {
  open: boolean;
  onClose: () => void;
  level: HskLevel;
  trackKey: ExamTrackKey;
  questions: ExamQuestion[];
  examAnswers: Record<string, ExamAnswerRecord>;
  lang: AppLanguage;
  toneColors?: boolean;
  audioSpeed?: AudioSpeed;
  initialFilter?: 'all' | 'errors';
  connectedEmail?: string | null;
  onSubscribed?: (email: string) => void;
  onReviewTrackErrors: (track: ExamTrackKey) => void;
  onRetakeTrack?: (track: ExamTrackKey) => void;
  onJumpToSubPart: (
    section: 'listen' | 'read' | 'write',
    subPart: ExamSubPartKey
  ) => void;
}

const PAGE_SIZE = 5;

const HSK1_SUBPART_ORDER: ExamSubPartKey[] = ['L1', 'L2', 'L3', 'L4', 'R1', 'R2', 'R3', 'R4'];
const HSK2_SUBPART_ORDER: ExamSubPartKey[] = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'R4', 'W1', 'W2'];

function getCorrectAnswerDisplay(
  q: ExamQuestion,
  isEn: boolean
): { py: string; zh: string; gloss: string } {
  if (q.visualPrompt?.format === 'image_choice') {
    const correctChoice = q.visualPrompt.choices.find((c) => c.isCorrect);
    if (correctChoice) {
      return {
        py: correctChoice.captionPy || '',
        zh: correctChoice.captionZh || '',
        gloss: isEn
          ? correctChoice.captionEn || correctChoice.captionIt
          : correctChoice.captionIt,
      };
    }
  }
  const allOptions = q.extraOptions ? [...q.options, ...q.extraOptions] : [...q.options];
  const opt = allOptions[q.correctIndex];
  if (!opt) return { py: '', zh: '', gloss: '' };
  return {
    py: opt.py || '',
    zh: opt.zh || '',
    gloss: isEn ? opt.en || opt.it : opt.it,
  };
}

export const ExamReportModal: React.FC<ExamReportModalProps> = ({
  open,
  onClose,
  level,
  trackKey,
  questions,
  examAnswers,
  lang,
  toneColors = true,
  audioSpeed = 1,
  initialFilter = 'all',
  connectedEmail = null,
  onSubscribed,
  onReviewTrackErrors,
  onRetakeTrack,
  onJumpToSubPart,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'errors'>(initialFilter);
  const [pageIndex, setPageIndex] = useState(0);
  const [showSubParts, setShowSubParts] = useState(false);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const isEn = lang === 'en';
  const levelSpec = getLevelExamSpec(level);
  const levelLabel = level === 'hsk3' ? 'HSK 3' : level === 'hsk2' ? 'HSK 2' : 'HSK 1';
  const trackMeta = getTrackInfo(lang, trackKey);
  const subPartOrder = level === 'hsk1' ? HSK1_SUBPART_ORDER : HSK2_SUBPART_ORDER;

  const trackQuestions = useMemo(
    () =>
      questions
        .filter((q) => q.exam === trackKey)
        .sort((a, b) => a.num - b.num),
    [questions, trackKey]
  );

  const stats = useMemo(() => {
    const listenTotal = trackQuestions.filter((q) => q.section === 'listen').length || levelSpec.listenCount;
    const readTotal = trackQuestions.filter((q) => q.section === 'read').length || levelSpec.readCount;
    const writeTotal = trackQuestions.filter((q) => q.section === 'write').length;
    const totalQ = trackQuestions.length || levelSpec.totalQuestions;

    let listenOk = 0;
    let readOk = 0;
    let writeOk = 0;
    let answeredCount = 0;
    let wrongCount = 0;

    trackQuestions.forEach((q) => {
      const rec = examAnswers[q.id];
      if (rec) {
        answeredCount += 1;
        if (rec.isCorrect) {
          if (q.section === 'listen') listenOk += 1;
          else if (q.section === 'write') writeOk += 1;
          else readOk += 1;
        } else {
          wrongCount += 1;
        }
      }
    });

    const listenPts = Math.round((listenOk / Math.max(1, listenTotal)) * 100);
    const readPts = Math.round((readOk / Math.max(1, readTotal)) * 100);
    const writePts = writeTotal > 0 ? Math.round((writeOk / writeTotal) * 100) : 0;
    const totalPts = listenPts + readPts + writePts;
    const maxScore = writeTotal > 0 ? 300 : 200;
    const passScore = writeTotal > 0 ? 180 : 120;
    const passed = totalPts >= passScore;

    return {
      listenTotal,
      readTotal,
      writeTotal,
      totalQ,
      listenOk,
      readOk,
      writeOk,
      answeredCount,
      wrongCount,
      listenPts,
      readPts,
      writePts,
      totalPts,
      maxScore,
      passScore,
      passed,
    };
  }, [trackQuestions, examAnswers, levelSpec]);

  const filteredQuestions = useMemo(() => {
    if (filterMode === 'errors') {
      return trackQuestions.filter((q) => examAnswers[q.id] && !examAnswers[q.id].isCorrect);
    }
    return trackQuestions;
  }, [trackQuestions, examAnswers, filterMode]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(pageIndex, totalPages - 1);
  const pageQuestions = useMemo(
    () => filteredQuestions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE),
    [filteredQuestions, safePage]
  );

  // Stop audio and reset pagination cleanly when modal opens/closes or track changes
  useEffect(() => {
    if (open) {
      setFilterMode(initialFilter);
      setPageIndex(0);
      setShowSubParts(stats.answeredCount === 0);
    } else {
      stopAudio();
      setPlayingKey(null);
    }
    return () => {
      stopAudio();
    };
  }, [open, trackKey, initialFilter, stats.answeredCount]);

  // Stop audio whenever page or filter changes
  const handleChangeFilter = (next: 'all' | 'errors') => {
    stopAudio();
    setPlayingKey(null);
    setFilterMode(next);
    setPageIndex(0);
  };

  const handleChangePage = (nextPage: number) => {
    stopAudio();
    setPlayingKey(null);
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    setPageIndex(clamped);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClose = () => {
    stopAudio();
    setPlayingKey(null);
    onClose();
  };

  const handlePlayAudio = (q: ExamQuestion, speedMode: 'normal' | 'slow') => {
    const key = `${q.id}_${speedMode}`;
    if (playingKey === key) {
      stopAudio();
      setPlayingKey(null);
      return;
    }

    stopAudio();
    setPlayingKey(key);
    const rate = speedMode === 'slow' ? 0.68 : 0.94 * audioSpeed;

    if (q.segments && q.segments.length > 0) {
      playExamListening2x(
        q.segments,
        rate,
        1,
        (speaking) => {
          if (!speaking) {
            setPlayingKey((curr) => (curr === key ? null : curr));
          }
        },
        { subPart: q.subPart }
      );
    } else {
      const text = q.scriptZh || q.passageZh || '';
      if (text) {
        speakSingleText(text, rate);
      }
      window.setTimeout(() => {
        setPlayingKey((curr) => (curr === key ? null : curr));
      }, 2200);
    }
  };

  if (!open) return null;

  const firstOnPage = pageQuestions[0];
  const lastOnPage = pageQuestions[pageQuestions.length - 1];
  const sharedSubPart =
    pageQuestions.length > 0 && pageQuestions.every((q) => q.subPart === pageQuestions[0].subPart)
      ? pageQuestions[0].subPart
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-[2px]"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-report-title"
    >
      <div
        className="flex w-full max-w-3xl max-h-[92vh] flex-col overflow-hidden rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP STICKY HEADER */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-cream)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)]">
              <BarChart3 className="h-4 w-4" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <h2
                id="exam-report-title"
                className="truncate font-editorial text-lg font-semibold text-[var(--ink)]"
              >
                {isEn ? 'Exam Results · 5-by-5 Review' : 'Risultati Esame · Revisione 5 in 5'} ·{' '}
                {levelLabel} — {trackMeta.label}
              </h2>
              <p className="text-[13px] text-[var(--muted)] tabular-nums">
                {isEn
                  ? `Recorded answers: ${stats.answeredCount} / ${stats.totalQ} · Passing score: ${stats.passScore} / ${stats.maxScore} pts`
                  : `Risposte registrate: ${stats.answeredCount} / ${stats.totalQ} · Soglia: ${stats.passScore} / ${stats.maxScore} pt`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close report' : 'Chiudi risultati'}
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-5"
        >
          {/* OFFICIAL SCORE BANNER */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[6px] border p-4 ${
              stats.answeredCount === 0
                ? 'border-[var(--border)] bg-[var(--bg-cream)]'
                : stats.passed
                ? 'border-[#9CC3AE] bg-[var(--forest-green-light)]'
                : 'border-[#E7C2BD] bg-[var(--hsk-red-light)]'
            }`}
          >
            <div className="flex items-center gap-3">
              {stats.answeredCount > 0 && stats.passed ? (
                <CheckCircle2 className="h-6 w-6 text-[var(--forest-green)] shrink-0" strokeWidth={1.6} />
              ) : (
                <AlertCircle
                  className={`h-6 w-6 shrink-0 ${
                    stats.answeredCount === 0 ? 'text-[var(--muted)]' : 'text-[var(--hsk-red)]'
                  }`}
                  strokeWidth={1.6}
                />
              )}
              <div>
                <div className="text-sm sm:text-base font-semibold text-[var(--ink)]">
                  {stats.answeredCount === 0
                    ? isEn
                      ? 'Simulation not submitted yet'
                      : 'Prova non ancora consegnata'
                    : stats.passed
                    ? isEn
                      ? `Result: PASSED (≥ ${stats.passScore}/${stats.maxScore})`
                      : `Esito: Superata (≥ ${stats.passScore}/${stats.maxScore})`
                    : isEn
                    ? `Result: NEEDS PRACTICE (< ${stats.passScore}/${stats.maxScore})`
                    : `Esito: Da consolidare (< ${stats.passScore}/${stats.maxScore})`}
                </div>
                <div className="mt-0.5 text-[13px] text-[var(--muted)] tabular-nums">
                  {isEn ? 'Listening' : 'Ascolto'}: {stats.listenPts}/100 ({stats.listenOk}/
                  {stats.listenTotal}) · {isEn ? 'Reading' : 'Lettura'}: {stats.readPts}/100 (
                  {stats.readOk}/{stats.readTotal})
                  {stats.writeTotal > 0 && (
                    <>
                      {' '}
                      · {isEn ? 'Writing' : 'Scrittura'}: {stats.writePts}/100 ({stats.writeOk}/
                      {stats.writeTotal})
                    </>
                  )}
                  {stats.wrongCount > 0 && (
                    <>
                      {' '}
                      ·{' '}
                      <span className="font-semibold text-[var(--hsk-red)]">
                        {stats.wrongCount} {isEn ? 'errors' : 'errori'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-editorial text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--ink)] leading-none">
                {stats.totalPts}{' '}
                <span className="font-sans text-sm font-normal text-[var(--muted)]">
                  / {stats.maxScore} pt
                </span>
              </div>
            </div>
          </div>

          {/* COLLAPSIBLE SUB-PART BREAKDOWN */}
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60">
            <button
              type="button"
              onClick={() => setShowSubParts((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left cursor-pointer hover:bg-[var(--bg-sand)]/40 transition-colors"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.07em] text-[var(--ink)]">
                {isEn ? 'Breakdown by part' : 'Dettaglio per parte'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                {showSubParts
                  ? isEn
                    ? 'Hide'
                    : 'Nascondi'
                  : isEn
                  ? 'Show parts'
                  : 'Mostra parti'}
                {showSubParts ? (
                  <ChevronUp className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <ChevronDown className="h-4 w-4" strokeWidth={1.6} />
                )}
              </span>
            </button>

            {showSubParts && (
              <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] p-3 sm:grid-cols-2">
                {subPartOrder.map((sp) => {
                  const items = trackQuestions.filter((q) => q.subPart === sp);
                  if (items.length === 0) return null;
                  const done = items.filter((q) => Boolean(examAnswers[q.id])).length;
                  const ok = items.filter((q) => examAnswers[q.id]?.isCorrect).length;
                  const pct = items.length > 0 ? Math.round((ok / items.length) * 100) : 0;
                  const sectionKey: 'listen' | 'read' | 'write' = sp.startsWith('L')
                    ? 'listen'
                    : sp.startsWith('W')
                    ? 'write'
                    : 'read';
                  const secLabel =
                    sectionKey === 'listen'
                      ? isEn
                        ? 'Listening'
                        : 'Ascolto'
                      : sectionKey === 'write'
                      ? isEn
                        ? 'Writing'
                        : 'Scrittura'
                      : isEn
                      ? 'Reading'
                      : 'Lettura';

                  return (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => {
                        onJumpToSubPart(sectionKey, sp);
                        handleClose();
                      }}
                      className="flex flex-col gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-3 text-left transition hover:border-[var(--ink)] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[var(--ink)]">
                          {secLabel} · {sp.replace(/^[LRW]/, isEn ? 'Part ' : 'Parte ')}
                        </span>
                        <span className="text-[13px] font-semibold tabular-nums text-[var(--ink)]">
                          {ok}/{items.length} ({pct}%)
                        </span>
                      </div>
                      <div className="text-[12px] text-[var(--muted)] truncate">
                        {getSubPartDesc(lang, sp as ExamQuestion['subPart'], level)}
                      </div>
                      <div className="h-[3px] w-full overflow-hidden rounded-[2px] bg-[var(--border)]">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor:
                              done === 0
                                ? 'transparent'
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
            )}
          </div>

          {/* 5-BY-5 PAGINATED REVIEW SECTION */}
          <section className="space-y-3.5" aria-label={isEn ? '5-by-5 Question Review' : 'Revisione 5 in 5'}>
            {/* FILTER & GROUP STATUS BAR */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-1">
                <button
                  type="button"
                  onClick={() => handleChangeFilter('all')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition cursor-pointer tabular-nums ${
                    filterMode === 'all'
                      ? 'bg-[var(--slate-teal)] text-white shadow-xs'
                      : 'text-[var(--ink)] hover:bg-white/70'
                  }`}
                >
                  {isEn ? `All (${trackQuestions.length})` : `Tutte (${trackQuestions.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeFilter('errors')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition cursor-pointer tabular-nums ${
                    filterMode === 'errors'
                      ? 'bg-[var(--hsk-red)] text-white shadow-xs'
                      : 'text-[var(--ink)] hover:bg-white/70'
                  }`}
                >
                  {isEn ? `Errors only (${stats.wrongCount})` : `Solo errori (${stats.wrongCount})`}
                </button>
              </div>

              {filteredQuestions.length > 0 && (
                <div className="text-right">
                  <div className="text-xs font-extrabold text-[var(--ink)] tabular-nums">
                    {isEn
                      ? `Group ${safePage + 1} of ${totalPages}`
                      : `Gruppo ${safePage + 1} di ${totalPages}`}
                    {firstOnPage && lastOnPage && (
                      <span className="text-[var(--muted)] font-bold">
                        {' '}
                        ·{' '}
                        {firstOnPage.num === lastOnPage.num
                          ? `Q${firstOnPage.num}`
                          : `Q${firstOnPage.num}–Q${lastOnPage.num}`}
                      </span>
                    )}
                  </div>
                  {sharedSubPart && (
                    <div className="text-[11px] font-semibold text-[var(--slate-teal-dark)]">
                      {sharedSubPart} · {getSubPartDesc(lang, sharedSubPart, level)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* EMPTY STATE FOR "SOLO ERRORI" */}
            {filteredQuestions.length === 0 ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-5 py-8 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-[var(--forest-green)]" />
                <div className="text-sm font-extrabold text-[var(--ink)]">
                  {stats.answeredCount > 0
                    ? isEn
                      ? 'Zero errors recorded in this test!'
                      : 'Zero errori registrati in questa prova!'
                    : isEn
                    ? 'No submitted answers to review yet.'
                    : 'Nessuna risposta consegnata da revisionare.'}
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {stats.answeredCount > 0
                    ? isEn
                      ? 'Switch to "All" to inspect all questions and transcripts.'
                      : 'Passa a "Tutte" per rivedere tutte le domande e le trascrizioni.'
                    : isEn
                    ? 'Complete the questions and press Submit & Grade to see your 5-by-5 review.'
                    : 'Completa le domande e premi "Consegna e Correggi" per vedere la revisione di 5 in 5.'}
                </p>
              </div>
            ) : (
              <>
                {/* 5 QUESTION CARDS */}
                <div className="space-y-3">
                  {pageQuestions.map((q) => {
                    const rec = examAnswers[q.id];
                    const isAnswered = Boolean(rec);
                    const isCorrect = Boolean(rec?.isCorrect);
                    const isWrong = isAnswered && !isCorrect;
                    const isListen = q.section === 'listen';
                    const correctDisplay = getCorrectAnswerDisplay(q, isEn);

                    const promptZh = isListen
                      ? q.scriptZh || ''
                      : [q.passageZh, q.questionZh].filter(Boolean).join('  ');
                    const promptPy = isListen
                      ? q.scriptPinyin || ''
                      : [q.passagePy, q.questionPy].filter(Boolean).join('  ');
                    const promptIt = isListen ? q.scriptIt || '' : q.passageIt || '';

                    const hasUserChoiceText = Boolean(
                      rec && (rec.selectedPy || rec.selectedZh || rec.selectedIt || rec.selectedEn)
                    );
                    const userChoiceGloss = rec
                      ? isEn
                        ? rec.selectedEn || rec.selectedIt || ''
                        : rec.selectedIt || ''
                      : '';

                    const normalKey = `${q.id}_normal`;
                    const slowKey = `${q.id}_slow`;
                    const isPlayingNormal = playingKey === normalKey;
                    const isPlayingSlow = playingKey === slowKey;

                    const cardBorder = isWrong
                      ? 'border-[#FCA5A5] bg-[#FFFDFD]'
                      : isCorrect
                      ? 'border-[#BBF7D0] bg-white'
                      : 'border-[var(--border)] bg-[var(--bg-cream)]/40';

                    return (
                      <article
                        key={q.id}
                        className={`rounded-xl border p-4 transition-colors ${cardBorder}`}
                      >
                        {/* CARD HEADER: Q# · SUBPART · DUAL-CODED STATUS + AUDIO REPLAY */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border)]/70">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span className="font-extrabold text-[var(--ink)] tabular-nums">
                              Q{q.num}
                            </span>
                            <span className="text-[var(--muted)]">·</span>
                            <span className="font-semibold text-[var(--muted)]">
                              {isListen
                                ? isEn
                                  ? 'Listening'
                                  : 'Ascolto'
                                : q.section === 'write'
                                ? isEn
                                  ? 'Writing'
                                  : 'Scrittura'
                                : isEn
                                ? 'Reading'
                                : 'Lettura'}{' '}
                              · {q.subPart.replace(/^[LRW]/, isEn ? 'Part ' : 'Parte ')}
                            </span>
                            <span className="text-[var(--muted)]">·</span>
                            {isCorrect ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--forest-green)]">
                                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                {isEn ? 'Correct' : 'Esatta'}
                              </span>
                            ) : isWrong ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--hsk-red)]">
                                <XCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                                {isEn ? 'Incorrect' : 'Errata'}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-medium text-[var(--muted)]">
                                <CircleDashed className="h-3.5 w-3.5" strokeWidth={1.6} />
                                {isEn ? 'Unanswered' : 'Non risposta'}
                              </span>
                            )}
                          </div>

                          {/* AUDIO REPLAY CONTROLS FOR LISTENING QUESTIONS */}
                          {isListen && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handlePlayAudio(q, 'normal')}
                                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                  isPlayingNormal
                                    ? 'bg-[var(--hsk-red)] text-white'
                                    : isWrong
                                    ? 'bg-[var(--ink)] text-[#FAF7F1] hover:bg-[#312F2C]'
                                    : 'border border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)] hover:border-[var(--ink)]'
                                }`}
                                aria-label={
                                  isEn
                                    ? `Play question ${q.num} at normal speed`
                                    : `Riascolta domanda ${q.num} a velocità normale`
                                }
                              >
                                {isPlayingNormal ? (
                                  <Square className="h-3 w-3 fill-current" />
                                ) : (
                                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                )}
                                <span>{isPlayingNormal ? 'Stop' : isEn ? 'Audio 1x' : 'Ascolta 1x'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePlayAudio(q, 'slow')}
                                className={`inline-flex min-h-[34px] items-center gap-1 rounded-[5px] border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
                                  isPlayingSlow
                                    ? 'border-[var(--hsk-red)] bg-[var(--hsk-red)] text-white'
                                    : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                                }`}
                                aria-label={
                                  isEn
                                    ? `Play question ${q.num} slowly`
                                    : `Riascolta domanda ${q.num} lentamente`
                                }
                              >
                                {isPlayingSlow && <Square className="h-3 w-3 fill-current" />}
                                <span>0.7x</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* TRANSCRIPT / PASSAGE */}
                        <div className="mt-3 space-y-1">
                          {promptZh && (
                            <div className="hanzi-text text-base font-bold leading-relaxed text-[var(--ink)]">
                              {promptZh}
                            </div>
                          )}
                          {promptPy && (
                            <div className="text-xs font-bold leading-relaxed text-[var(--hsk-red)]">
                              <PinyinText text={promptPy} toneColors={toneColors} />
                            </div>
                          )}
                          {promptIt && (
                            <div className="text-xs leading-relaxed text-[var(--muted)]">
                              {promptIt}
                            </div>
                          )}
                        </div>

                        {/* ANSWER COMPARISON */}
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {isWrong && (
                            <div className="rounded-lg border border-[#FCA5A5] bg-[var(--hsk-red-light)]/70 px-3 py-2">
                              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--hsk-red)]">
                                {isEn ? 'Your answer' : 'La tua risposta'}
                              </div>
                              {hasUserChoiceText ? (
                                <div className="mt-0.5 text-xs font-bold text-[var(--ink)]">
                                  {rec?.selectedPy && (
                                    <span className="mr-1.5">
                                      <PinyinText text={rec.selectedPy} toneColors={toneColors} />
                                    </span>
                                  )}
                                  {rec?.selectedZh && (
                                    <span className="hanzi-text mr-1.5 font-bold">
                                      {rec.selectedZh}
                                    </span>
                                  )}
                                  {userChoiceGloss && (
                                    <span className="font-normal text-[var(--muted)]">
                                      — {userChoiceGloss}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="mt-0.5 text-xs font-semibold text-[var(--hsk-red)]">
                                  {isEn ? 'Incorrect choice selected' : 'Opzione errata selezionata'}
                                </div>
                              )}
                            </div>
                          )}

                          <div
                            className={`rounded-lg border border-[#86EFAC] bg-[var(--forest-green-light)]/75 px-3 py-2 ${
                              isWrong ? '' : 'sm:col-span-2'
                            }`}
                          >
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#065F46]">
                              {isEn ? 'Correct answer' : 'Risposta esatta'}
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[var(--ink)]">
                              {correctDisplay.py && (
                                <span className="mr-1.5">
                                  <PinyinText text={correctDisplay.py} toneColors={toneColors} />
                                </span>
                              )}
                              {correctDisplay.zh && (
                                <span className="hanzi-text mr-1.5 font-bold">
                                  {correctDisplay.zh}
                                </span>
                              )}
                              {correctDisplay.gloss && (
                                <span className="font-normal text-[#065F46]">
                                  — {correctDisplay.gloss}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* DIDACTIC NOTE */}
                        {q.note && (
                          <div className="mt-2.5 text-xs leading-relaxed text-[var(--muted)]">
                            <span className="font-extrabold text-[var(--ink)]">
                              {isEn ? 'Note: ' : 'Nota: '}
                            </span>
                            {q.note}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* 5-BY-5 PAGINATION BAR */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3">
                    <button
                      type="button"
                      disabled={safePage === 0}
                      onClick={() => handleChangePage(safePage - 1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] transition hover:border-[var(--slate-teal)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>{isEn ? 'Prev 5' : '5 Precedenti'}</span>
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-1">
                      {Array.from({ length: totalPages }, (_, idx) => {
                        const isActive = idx === safePage;
                        const slice = filteredQuestions.slice(
                          idx * PAGE_SIZE,
                          idx * PAGE_SIZE + PAGE_SIZE
                        );
                        const hasErrorsInGroup = slice.some(
                          (q) => examAnswers[q.id] && !examAnswers[q.id].isCorrect
                        );
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleChangePage(idx)}
                            title={
                              slice.length > 0
                                ? `Q${slice[0].num}–Q${slice[slice.length - 1].num}`
                                : undefined
                            }
                            className={`relative flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2 text-xs font-extrabold tabular-nums transition cursor-pointer ${
                              isActive
                                ? 'bg-[var(--slate-teal)] text-white shadow-xs'
                                : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--slate-teal)]'
                            }`}
                          >
                            {idx + 1}
                            {hasErrorsInGroup && !isActive && (
                              <span
                                className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--hsk-red)]"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={safePage >= totalPages - 1}
                      onClick={() => handleChangePage(safePage + 1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[var(--slate-teal-dark)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>{isEn ? 'Next 5' : '5 Successive'}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {stats.answeredCount > 0 && (
            <UpdatesSignupBox
              lang={lang}
              sourceScreen={`exam_report_${level}_${trackKey}`}
              connectedEmail={connectedEmail}
              onSubscribed={onSubscribed}
            />
          )}
        </div>

        {/* STICKY FOOTER ACTIONS */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-white px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {stats.wrongCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onReviewTrackErrors(trackKey);
                  handleClose();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--hsk-red)] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[var(--hsk-red-dark)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isEn
                  ? `Practice errors (${stats.wrongCount})`
                  : `Ripassa solo gli errori (${stats.wrongCount})`}
              </button>
            )}
            {onRetakeTrack && stats.answeredCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setPlayingKey(null);
                  onRetakeTrack(trackKey);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:border-[var(--slate-teal)] hover:bg-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isEn ? 'Retake test' : 'Rifai questa prova'}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
          >
            {isEn ? 'Close' : 'Chiudi'}
          </button>
        </div>
      </div>
    </div>
  );
};
