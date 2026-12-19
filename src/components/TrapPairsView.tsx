import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  DiagnosticEvent,
  HskLevel,
  TrapPairItem,
  TrapPairQuizItem,
} from '../types';
import { getTrapPairsByLevel } from '../data/trapPairsData';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse } from '../utils/pinyinProse';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { createDiagnosticEvent, detectTopicFromText } from '../utils/diagnosticEngine';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface TrapPairsViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  isMobileView: boolean;
  connectedEmail?: string | null;
  onBackToDashboard: () => void;
  onRecordAnswer: (isCorrect: boolean, event?: DiagnosticEvent) => void;
  onSubscribed?: (email: string) => void;
}

interface FlattenedQuizEntry {
  pair: TrapPairItem;
  item: TrapPairQuizItem;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const TrapPairsView: React.FC<TrapPairsViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  isMobileView,
  connectedEmail = null,
  onBackToDashboard,
  onRecordAnswer,
  onSubscribed,
}) => {
  const isEn = lang === 'en';
  const pairs = useMemo(() => getTrapPairsByLevel(level), [level]);
  const [tab, setTab] = useState<'compare' | 'quiz'>('compare');
  const [activePairIdx, setActivePairIdx] = useState(0);

  // Ear Quiz state
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedSide, setPickedSide] = useState<'A' | 'B' | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const quizQueue: FlattenedQuizEntry[] = useMemo(() => {
    const all: FlattenedQuizEntry[] = [];
    for (const pair of pairs) {
      for (const item of pair.quiz) {
        all.push({ pair, item });
      }
    }
    return shuffleArr(all).slice(0, Math.min(10, all.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairs, quizSeed]);

  // Reset indices on level change
  useEffect(() => {
    setActivePairIdx(0);
    setQuizIdx(0);
    setPickedSide(null);
    setQuizCorrect(0);
    setQuizAnswered(0);
    setQuizFinished(false);
    stopAudio();
  }, [level]);

  const currentPair = pairs[Math.min(activePairIdx, Math.max(0, pairs.length - 1))];
  const currentQuiz = quizQueue[Math.min(quizIdx, Math.max(0, quizQueue.length - 1))];

  useEffect(() => {
    stopAudio();
    if (tab !== 'quiz' || quizFinished || !currentQuiz) return;
    setPickedSide(null);
    const t = window.setTimeout(() => {
      speakSingleText(currentQuiz.item.audioZh, 0.92 * audioSpeed);
    }, 180);
    return () => {
      window.clearTimeout(t);
      stopAudio();
    };
  }, [tab, quizIdx, quizFinished, currentQuiz, audioSpeed]);

  const speak = (zh: string, slow = false) => {
    speakSingleText(zh, slow ? 0.68 : 0.92 * audioSpeed);
  };

  const restartQuiz = () => {
    setQuizSeed((s) => s + 1);
    setQuizIdx(0);
    setPickedSide(null);
    setQuizCorrect(0);
    setQuizAnswered(0);
    setQuizFinished(false);
  };

  const handleChooseSide = (side: 'A' | 'B') => {
    if (!currentQuiz || pickedSide !== null) return;
    const isOk = side === currentQuiz.item.correctSide;
    setPickedSide(side);
    setQuizAnswered((n) => n + 1);
    if (isOk) setQuizCorrect((n) => n + 1);
    const isToneTrap = /ton/i.test(currentQuiz.pair.categoryIt) || /ton/i.test(currentQuiz.pair.categoryEn);
    const combinedZh = `${currentQuiz.pair.sideA.zh}${currentQuiz.pair.sideB.zh}${currentQuiz.item.audioZh}`;
    const expectedSide = currentQuiz.item.correctSide === 'A' ? currentQuiz.pair.sideA : currentQuiz.pair.sideB;
    const pickedObj = side === 'A' ? currentQuiz.pair.sideA : currentQuiz.pair.sideB;
    const ev = createDiagnosticEvent({
      level,
      source: 'traps',
      isCorrect: isOk,
      topic: detectTopicFromText(combinedZh, undefined, isToneTrap),
      mistakeType: isOk ? undefined : isToneTrap ? 'tone_pinyin' : 'distractor_pick',
      missedWords: isOk ? undefined : [expectedSide.zh],
      wrongWords: isOk ? undefined : [pickedObj.zh],
      itemId: currentQuiz.item.id,
      sampleZh: currentQuiz.item.audioZh,
    });
    onRecordAnswer(isOk, ev);
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 >= quizQueue.length) {
      setQuizFinished(true);
    } else {
      setQuizIdx((i) => i + 1);
    }
  };

  if (!currentPair) return null;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header & Tabs */}
      <section className="rounded-[6px] border border-[var(--border)] bg-white p-4 shadow-xs">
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
              <span className="tabular-nums">
                {pairs.length} {isEn ? 'Trap Pairs' : 'Coppie Trappola'}
              </span>
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)]">
              {isEn ? 'False Friends & Minimal Pairs Lab' : 'Falsi Amici & Coppie Trappola'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('compare')}
              className={`min-h-[40px] rounded-[4px] px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                tab === 'compare'
                  ? 'bg-[var(--ink)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? '1. Audio Compare A vs B' : '1. Confronto Audio A vs B'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('quiz');
                if (quizFinished) restartQuiz();
              }}
              className={`min-h-[40px] rounded-[4px] px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                tab === 'quiz'
                  ? 'bg-[var(--ink)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? '2. Ear Quiz (10)' : '2. Quiz Orecchio (10)'}
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: SIDE-BY-SIDE COMPARE */}
      {tab === 'compare' && (
        <div className="flex flex-col gap-3.5">
          {/* Quick Pair Selector Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {pairs.map((p, i) => {
              const active = i === activePairIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePairIdx(i)}
                  className={`min-h-[38px] rounded-[4px] px-3 py-1.5 text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--hsk-red)] text-white'
                      : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-cream)]'
                  }`}
                >
                  {p.sideA.py} / {p.sideB.py}
                </button>
              );
            })}
          </div>

          <article
            className={`rounded-[6px] border border-[var(--border)] bg-white shadow-xs ${
              isMobileView ? 'p-4' : 'p-5 sm:p-6'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-[var(--slate-teal-dark)] tabular-nums">
                  {activePairIdx + 1}/{pairs.length} · {isEn ? currentPair.categoryEn : currentPair.categoryIt}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] mt-0.5">
                  <PinyinProse
                    text={isEn ? currentPair.titleEn : currentPair.titleIt}
                    toneColors={toneColors}
                    showHanzi={showHanzi}
                  />
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activePairIdx <= 0}
                  onClick={() => setActivePairIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-extrabold text-[var(--ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  ←
                </button>
                <button
                  type="button"
                  disabled={activePairIdx >= pairs.length - 1}
                  onClick={() => setActivePairIdx((i) => Math.min(pairs.length - 1, i + 1))}
                  className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-extrabold text-[var(--ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  →
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs sm:text-sm font-semibold text-[var(--ink)]/85 leading-relaxed">
              <PinyinProse
                text={isEn ? currentPair.ruleEn : currentPair.ruleIt}
                toneColors={toneColors}
                showHanzi={showHanzi}
              />
            </p>

            {/* Side-by-Side A vs B Cards */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(['A', 'B'] as const).map((letter) => {
                const side = letter === 'A' ? currentPair.sideA : currentPair.sideB;
                const accentBg = letter === 'A' ? 'bg-[#EEF7F8]/70 border-[#B5D7DC]' : 'bg-[#FDF2F2]/70 border-[#F2C6C6]';
                const labelColor = letter === 'A' ? 'text-[var(--slate-teal-dark)]' : 'text-[var(--hsk-red)]';
                return (
                  <div key={letter} className={`rounded-[6px] border p-4 flex flex-col justify-between gap-3 ${accentBg}`}>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-extrabold ${labelColor}`}>
                          {isEn ? `Option ${letter}` : `Opzione ${letter}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => speak(side.zh, false)}
                            className="h-9 px-3 rounded-lg bg-white border border-[var(--border)] text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-[var(--slate-teal)]" />
                            {isEn ? 'Word' : 'Parola'}
                          </button>
                          <button
                            type="button"
                            onClick={() => speak(side.zh, true)}
                            className="h-9 px-2.5 rounded-lg bg-white border border-[var(--border)] text-[11px] font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer"
                          >
                            0.7x
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                        <span className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                          <PinyinText text={side.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="hanzi-text text-sm font-medium text-[var(--muted)]">
                            ({side.zh})
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-[var(--ink)] mt-1">
                        {isEn ? side.en : side.it}
                      </div>
                    </div>

                    {/* Real Example Sentence (Pinyin-first) */}
                    <button
                      type="button"
                      onClick={() => speak(side.exampleZh, false)}
                      className="rounded-[4px] border border-[var(--border)] bg-white p-3 text-left hover:border-[var(--slate-teal)] transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-[var(--ink)]">
                          <PinyinText text={side.examplePy} toneColors={toneColors} />
                        </span>
                        <Volume2 className="h-4 w-4 text-[var(--slate-teal)] shrink-0" />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-xs font-medium text-[var(--muted)] mt-0.5">
                          {side.exampleZh}
                        </div>
                      )}
                      <div className="text-xs text-[var(--muted)] mt-0.5">
                        {isEn ? side.exampleEn : side.exampleIt}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Italian Trap Box */}
            <div className="mt-4 rounded-[4px] border border-[#E8D2AC] bg-[var(--gold-light)] p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-[var(--gold)] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-semibold text-[#5C3D0A] leading-relaxed m-0">
                <PinyinProse
                  text={isEn ? currentPair.italianTrapEn : currentPair.italianTrapIt}
                  toneColors={toneColors}
                  showHanzi={showHanzi}
                />
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]/70">
              <button
                type="button"
                onClick={() => {
                  setTab('quiz');
                  restartQuiz();
                }}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--slate-teal)] px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer"
              >
                <Headphones className="h-4 w-4" />
                {isEn ? 'Test Your Ear Now (10 Questions) →' : 'Metti alla prova l’orecchio (10 domande) →'}
              </button>
            </div>
          </article>
        </div>
      )}

      {/* TAB 2: EAR QUIZ */}
      {tab === 'quiz' && (
        <>
          {quizFinished ? (
            <section className="rounded-[6px] border border-[var(--border)] bg-white p-5 sm:p-7 shadow-xs">
              <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                {level.toUpperCase()} · {isEn ? 'Ear Quiz Complete' : 'Quiz Orecchio Completato'}
              </div>
              <h3 className="mt-1 text-2xl font-extrabold text-[var(--ink)]">
                {quizCorrect}/{quizAnswered}{' '}
                {isEn ? 'trap pairs nailed!' : 'coppie trappola riconosciute!'}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                {isEn
                  ? 'Every time you train minimal pairs by ear, real HSK listening becomes noticeably clearer.'
                  : 'Allenare le coppie trappola a orecchio rende gli ascolti ufficiali HSK subito molto più chiari.'}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isEn ? 'Play Again (10 Questions)' : 'Nuovo Quiz (10 domande)'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('compare')}
                  className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5 text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
                >
                  {isEn ? 'Review All Pairs' : 'Rivedi le Coppie'}
                </button>
              </div>

              <UpdatesSignupBox
                lang={lang}
                sourceScreen={`traps_quiz_${level}`}
                connectedEmail={connectedEmail}
                onSubscribed={onSubscribed}
              />
            </section>
          ) : currentQuiz ? (
            <article
              className={`rounded-[6px] border border-[var(--border)] bg-white shadow-xs ${
                isMobileView ? 'p-4' : 'p-5 sm:p-7'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-extrabold text-[var(--muted)] tabular-nums">
                <span>
                  {isEn ? `Question ${quizIdx + 1} of ${quizQueue.length}` : `Domanda ${quizIdx + 1} di ${quizQueue.length}`}
                </span>
                <span className="text-[var(--forest-green)]">{quizCorrect} ✓</span>
              </div>

              <div className="mt-3 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                    {isEn
                      ? 'Which word did you hear in the sentence?'
                      : 'Quale delle due parole hai sentito nella frase?'}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    <PinyinProse
                      text={isEn ? currentQuiz.pair.titleEn : currentQuiz.pair.titleIt}
                      toneColors={toneColors}
                      showHanzi={showHanzi}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speak(currentQuiz.item.audioZh, false)}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--slate-teal)] px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    {isEn ? 'Play Audio' : 'Ascolta'}
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(currentQuiz.item.audioZh, true)}
                    className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
                  >
                    0.7x
                  </button>
                </div>
              </div>

              {/* A vs B Choice Buttons */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['A', 'B'] as const).map((sideKey) => {
                  const side = sideKey === 'A' ? currentQuiz.pair.sideA : currentQuiz.pair.sideB;
                  const resolved = pickedSide !== null;
                  const isCorrect = sideKey === currentQuiz.item.correctSide;
                  const isPicked = pickedSide === sideKey;
                  let cls =
                    'border-[var(--border)] bg-white hover:border-[var(--slate-teal)] hover:bg-[var(--bg-cream)]/50';
                  if (resolved) {
                    if (isCorrect) {
                      cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    } else if (isPicked) {
                      cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    } else {
                      cls = 'border-[var(--border)] bg-white/60 opacity-55';
                    }
                  }
                  return (
                    <button
                      key={sideKey}
                      type="button"
                      disabled={resolved}
                      onClick={() => handleChooseSide(sideKey)}
                      className={`min-h-[96px] rounded-[6px] border-2 p-4 text-left transition flex flex-col justify-between cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                          <PinyinText text={side.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="hanzi-text text-sm font-medium text-[var(--muted)]">
                            {side.zh}
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[var(--muted)] mt-1">
                        {isEn ? side.en : side.it}
                      </div>
                    </button>
                  );
                })}
              </div>

              {pickedSide !== null && (
                <div
                  className={`mt-5 rounded-[6px] border p-4 ${
                    pickedSide === currentQuiz.item.correctSide
                      ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/75'
                      : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/70'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {pickedSide === currentQuiz.item.correctSide ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[var(--hsk-red)] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-base sm:text-lg font-extrabold text-[var(--ink)]">
                        <PinyinText text={currentQuiz.item.audioPy} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-xs font-medium text-[var(--muted)]">
                          {currentQuiz.item.audioZh}
                        </div>
                      )}
                      <div className="text-xs sm:text-sm text-[var(--ink)]/85 mt-0.5">
                        {isEn ? currentQuiz.item.translationEn : currentQuiz.item.translationIt}
                      </div>
                      <div className="text-xs text-[var(--muted)] mt-1">
                        <PinyinProse
                          text={isEn ? currentQuiz.item.hintEn : currentQuiz.item.hintIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
                    >
                      {quizIdx + 1 >= quizQueue.length
                        ? isEn
                          ? 'Finish Quiz'
                          : 'Vedi Risultato'
                        : isEn
                        ? 'Next'
                        : 'Prossima'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </article>
          ) : null}
        </>
      )}
    </div>
  );
};
