import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Layers,
  RotateCcw,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  DiagnosticEvent,
  DictationItem,
  HskLevel,
  TokenDiffResult,
} from '../types';
import { getDictationByLevel } from '../data/dictationData';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse, hanziToPinyin } from '../utils/pinyinProse';
import {
  playExamListening2x,
  speakSingleText,
  stopAudio,
  type ListeningPhase,
} from '../utils/audioEngine';
import {
  analyzeTokenDiff,
  createDiagnosticEvent,
  detectTopicFromText,
} from '../utils/diagnosticEngine';
import { UpdatesSignupBox } from './UpdatesSignupBox';

type DictationSubMode = 'tiles' | 'pinyin';

interface DictationViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  isMobileView: boolean;
  connectedEmail?: string | null;
  onBackToDashboard: () => void;
  onRecordAnswer: (isCorrect: boolean, event?: DiagnosticEvent) => void;
  onLaunchFocusedReview?: (sessionEvents?: DiagnosticEvent[]) => void;
  onQueueWordsToSrs?: (texts: string[]) => void;
  onSubscribed?: (email: string) => void;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const SESSION_SIZE = 10;

export const DictationView: React.FC<DictationViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  isMobileView,
  connectedEmail = null,
  onBackToDashboard,
  onRecordAnswer,
  onLaunchFocusedReview,
  onQueueWordsToSrs,
  onSubscribed,
}) => {
  const isEn = lang === 'en';
  const [subMode, setSubMode] = useState<DictationSubMode>('tiles');
  const [showTilePinyin, setShowTilePinyin] = useState(true);
  const [showHanziHintInPinyin, setShowHanziHintInPinyin] = useState(false);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [idx, setIdx] = useState(0);

  // Audio 2x live state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listeningPhase, setListeningPhase] = useState<ListeningPhase | null>(null);

  // Tile reconstruction state
  const [bankTiles, setBankTiles] = useState<
    { uid: number; text: string; py: string; used: boolean }[]
  >([]);
  const [answerTiles, setAnswerTiles] = useState<{ uid: number; text: string; py: string }[]>([]);
  const [tokenDiff, setTokenDiff] = useState<TokenDiffResult | null>(null);

  // Pinyin challenge state
  const [selectedPinyinIdx, setSelectedPinyinIdx] = useState<number | null>(null);

  // Resolution + session stats + diagnostic events
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [sessionEvents, setSessionEvents] = useState<DiagnosticEvent[]>([]);
  const [finished, setFinished] = useState(false);

  const sessionItems: DictationItem[] = useMemo(() => {
    const pool = getDictationByLevel(level);
    return shuffleArr(pool).slice(0, Math.min(SESSION_SIZE, pool.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, sessionSeed]);

  const current = sessionItems[Math.min(idx, Math.max(0, sessionItems.length - 1))];

  const play2xExamStyle = (hanzi: string) => {
    playExamListening2x(
      [{ role: 'm', text: hanzi }],
      0.94 * audioSpeed,
      2,
      setIsSpeaking,
      { onPhaseChange: setListeningPhase }
    );
  };

  // Reset per-question state and automatically play 2 alternating passes (Male -> Female)
  useEffect(() => {
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    setStatus('idle');
    setTokenDiff(null);
    setSelectedPinyinIdx(null);
    setAnswerTiles([]);

    if (!current || finished) return;

    const allTokens = shuffleArr([...current.tokens, ...current.distractorTokens]);
    setBankTiles(
      allTokens.map((text, i) => ({
        uid: i,
        text,
        py: current.tokenPinyins[text] || '',
        used: false,
      }))
    );

    const timer = window.setTimeout(() => {
      playExamListening2x(
        [{ role: 'm', text: current.hanzi }],
        0.94 * audioSpeed,
        2,
        setIsSpeaking,
        { onPhaseChange: setListeningPhase }
      );
    }, 180);

    return () => {
      window.clearTimeout(timer);
      stopAudio(() => {
        setIsSpeaking(false);
        setListeningPhase(null);
      });
    };
  }, [current, subMode, finished, audioSpeed]);

  const playAudio = (slow = false) => {
    if (!current) return;
    if (slow) {
      setListeningPhase(null);
      setIsSpeaking(false);
      speakSingleText(current.hanzi, 0.68);
    } else {
      play2xExamStyle(current.hanzi);
    }
  };

  const restartSession = (nextMode?: DictationSubMode) => {
    if (nextMode) setSubMode(nextMode);
    setSessionSeed((s) => s + 1);
    setIdx(0);
    setSessionCorrect(0);
    setSessionAnswered(0);
    setSessionEvents([]);
    setFinished(false);
    setStatus('idle');
    setTokenDiff(null);
  };

  const handleAddTile = (uid: number) => {
    if (status !== 'idle') return;
    const tile = bankTiles.find((t) => t.uid === uid && !t.used);
    if (!tile) return;
    setBankTiles((prev) => prev.map((t) => (t.uid === uid ? { ...t, used: true } : t)));
    setAnswerTiles((prev) => [...prev, { uid: tile.uid, text: tile.text, py: tile.py }]);
  };

  const handleRemoveTile = (uid: number) => {
    if (status !== 'idle') return;
    setAnswerTiles((prev) => prev.filter((t) => t.uid !== uid));
    setBankTiles((prev) => prev.map((t) => (t.uid === uid ? { ...t, used: false } : t)));
  };

  const handleClearTiles = () => {
    if (status !== 'idle') return;
    setAnswerTiles([]);
    setBankTiles((prev) => prev.map((t) => ({ ...t, used: false })));
  };

  const handleVerifyTiles = () => {
    if (!current || status !== 'idle' || answerTiles.length === 0) return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });

    const userTexts = answerTiles.map((t) => t.text);
    const diff = analyzeTokenDiff(
      current.tokens,
      userTexts,
      current.distractorTokens,
      current.tokenPinyins
    );
    const isOk = diff.isExact;
    setTokenDiff(diff);
    setStatus(isOk ? 'correct' : 'wrong');
    setSessionAnswered((n) => n + 1);
    if (isOk) setSessionCorrect((n) => n + 1);

    const diagEvent = createDiagnosticEvent({
      level,
      source: 'dictation',
      isCorrect: isOk,
      topic: detectTopicFromText(
        diff.missedWords.length > 0 ? diff.missedWords.join('') + current.hanzi : current.hanzi
      ),
      mistakeType: diff.mistakeType,
      missedWords: diff.missedWords,
      wrongWords: diff.extraWords,
      itemId: current.id,
      sampleZh: current.hanzi,
    });
    setSessionEvents((prev) => [...prev, diagEvent]);
    onRecordAnswer(isOk, diagEvent);
  };

  const handleSelectPinyinChoice = (choiceIdx: number) => {
    if (!current || status !== 'idle') return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    const isOk = choiceIdx === current.correctPinyinIndex;
    setSelectedPinyinIdx(choiceIdx);
    setStatus(isOk ? 'correct' : 'wrong');
    setSessionAnswered((n) => n + 1);
    if (isOk) setSessionCorrect((n) => n + 1);

    const diagEvent = createDiagnosticEvent({
      level,
      source: 'dictation',
      isCorrect: isOk,
      topic: 'tones_pinyin',
      mistakeType: isOk ? undefined : 'tone_pinyin',
      itemId: current.id,
      sampleZh: current.hanzi,
    });
    setSessionEvents((prev) => [...prev, diagEvent]);
    onRecordAnswer(isOk, diagEvent);
  };

  const handleNext = () => {
    if (idx + 1 >= sessionItems.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (finished) {
    const accuracy = sessionAnswered > 0 ? Math.round((sessionCorrect / sessionAnswered) * 100) : 0;
    const missedWordsSummary = Array.from(
      new Set(sessionEvents.flatMap((e) => e.missedWords || []))
    ).slice(0, 6);
    const hasMistakes = sessionEvents.some((e) => !e.isCorrect);

    return (
      <section className="rounded-[6px] border border-[var(--border)] bg-white p-5 sm:p-7 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
          <span>{level.toUpperCase()}</span>
          <span aria-hidden="true">·</span>
          <span>{isEn ? '2x Audio Dictation Complete' : 'Sessione Dettato 2x Completata'}</span>
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-[var(--ink)]">
          {accuracy >= 80
            ? isEn
              ? 'Sharp Ears! Excellent Dictation'
              : 'Orecchio allenatissimo! Ottimo risultato'
            : isEn
            ? 'Good Practice — Keep Training Your Ear'
            : 'Buon allenamento! Continua ad affinare l’orecchio'}
        </h2>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-xs font-bold text-[var(--muted)]">{isEn ? 'Correct' : 'Corrette'}</div>
            <div className="text-2xl font-extrabold text-[var(--forest-green)] tabular-nums mt-0.5">
              {sessionCorrect}/{sessionAnswered}
            </div>
          </div>
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-xs font-bold text-[var(--muted)]">{isEn ? 'Accuracy' : 'Precisione'}</div>
            <div className="text-2xl font-extrabold text-[var(--ink)] tabular-nums mt-0.5">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5 col-span-2 sm:col-span-1">
            <div className="text-xs font-bold text-[var(--muted)]">{isEn ? 'Mode' : 'Modalità'}</div>
            <div className="text-sm font-extrabold text-[var(--slate-teal-dark)] mt-1.5">
              {subMode === 'tiles'
                ? isEn
                  ? 'Tiles + Pinyin'
                  : 'Tessere + Pinyin'
                : isEn
                ? 'Pinyin & Tones'
                : 'Sfida Pinyin e Toni'}
            </div>
          </div>
        </div>

        {missedWordsSummary.length > 0 && (
          <div className="mt-4 rounded-[4px] border border-[#F2C6C6] bg-[var(--hsk-red-light)]/55 p-4">
            <div className="text-xs font-extrabold text-[var(--hsk-red-dark)]">
              {isEn
                ? 'Words you skipped in this session'
                : 'Parole dimenticate in questa sessione'}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-3 text-sm font-extrabold text-[var(--ink)]">
              {missedWordsSummary.map((w) => (
                <span key={w} className="inline-flex items-baseline gap-1">
                  <PinyinText text={hanziToPinyin(w)} toneColors={toneColors} />
                  {showHanzi && (
                    <span className="hanzi-text text-xs font-medium text-[var(--muted)]">
                      ({w})
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5">
          {hasMistakes && onLaunchFocusedReview && (
            <button
              type="button"
              onClick={() => onLaunchFocusedReview(sessionEvents)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer whitespace-nowrap"
            >
              <Target className="h-4 w-4" />
              {isEn
                ? 'Start Targeted Zero-Error Review'
                : 'Avvia Ripasso Mirato (Zero Errori)'}
            </button>
          )}
          {hasMistakes && onQueueWordsToSrs && (
            <button
              type="button"
              onClick={() => {
                const wrongTexts = [
                  ...missedWordsSummary,
                  ...sessionEvents
                    .filter((ev) => !ev.isCorrect)
                    .map((ev) => ev.sampleZh || ''),
                ].filter(Boolean);
                onQueueWordsToSrs(wrongTexts);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[var(--ink)] bg-[var(--bg-cream)] px-4 py-2.5 text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FAF7F1] transition cursor-pointer whitespace-nowrap"
            >
              <Layers className="h-4 w-4" />
              {isEn ? 'Send mistakes to SRS queue' : 'Invia errori in SRS prioritario'}
            </button>
          )}
          <button
            type="button"
            onClick={() => restartSession()}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-[4px] px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
              hasMistakes && onLaunchFocusedReview
                ? 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                : 'bg-[var(--hsk-red)] text-white hover:bg-[var(--hsk-red-dark)]'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            {isEn ? 'New 10-Sentence Session' : 'Nuova Sessione (10 frasi)'}
          </button>
          <button
            type="button"
            onClick={() => restartSession(subMode === 'tiles' ? 'pinyin' : 'tiles')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5 text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
          >
            {subMode === 'tiles'
              ? isEn
                ? 'Try Pinyin & Tones Challenge →'
                : 'Prova Sfida Pinyin e Toni →'
              : isEn
              ? 'Try Clickable Tiles Mode →'
              : 'Prova Modalità Tessere →'}
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
        </div>

        <UpdatesSignupBox
          lang={lang}
          sourceScreen={`dictation_${level}_${subMode}`}
          connectedEmail={connectedEmail}
          onSubscribed={onSubscribed}
        />
      </section>
    );
  }

  if (!current) return null;

  const voiceTag =
    listeningPhase?.role === 'm'
      ? isEn
        ? 'Male voice'
        : 'Voce maschile · 男'
      : listeningPhase?.role === 'f'
      ? isEn
        ? 'Female voice'
        : 'Voce femminile · 女'
      : '';

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header & Mode Switcher */}
      <section className="rounded-[6px] border border-[var(--border)] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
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
                {idx + 1}/{sessionItems.length} ({sessionCorrect} ✓)
              </span>
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)]">
              {isEn ? 'Audio Dictation with Pinyin (2x Exam Audio)' : 'Dettato Audio con Pinyin (2x Stile Esame)'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => restartSession('tiles')}
              className={`min-h-[40px] rounded-[4px] px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                subMode === 'tiles'
                  ? 'bg-[var(--ink)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? '1. Word Tiles + Pinyin' : '1. Tessere + Pinyin'}
            </button>
            <button
              type="button"
              onClick={() => restartSession('pinyin')}
              className={`min-h-[40px] rounded-[4px] px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                subMode === 'pinyin'
                  ? 'bg-[var(--ink)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? '2. Pinyin & Tones Challenge' : '2. Sfida Pinyin & Toni'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Dictation Stage */}
      <article
        className={`rounded-[6px] border border-[var(--border)] bg-white shadow-xs ${
          isMobileView ? 'p-4' : 'p-5 sm:p-7'
        }`}
      >
        {/* Audio Prompt Focal Box */}
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`h-12 w-12 rounded-[4px] text-white flex items-center justify-center shrink-0 transition-colors ${
                isSpeaking ? 'bg-[var(--hsk-red)]' : 'bg-[var(--slate-teal)]'
              }`}
            >
              <Headphones className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
                <span>
                  {subMode === 'tiles'
                    ? isEn
                      ? '2x Exam Audio · Rebuild in order'
                      : 'Audio 2x automatico · Ricostruisci la frase'
                    : isEn
                    ? '2x Exam Audio · Pick exact Pinyin & tones'
                    : 'Audio 2x automatico · Scegli Pinyin e toni esatti'}
                </span>
                {listeningPhase && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--hsk-red)] tabular-nums">
                      {isEn ? 'Pass' : 'Passata'} {listeningPhase.pass}/{listeningPhase.totalPasses}
                      {voiceTag ? ` (${voiceTag})` : ''}
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-[var(--muted)] mt-0.5">
                {status !== 'idle' || (subMode === 'pinyin' && showHanziHintInPinyin)
                  ? isEn
                    ? current.meaningEn
                    : current.meaningIt
                  : isEn
                  ? 'Plays twice automatically (Male → Female). Meaning appears after checking.'
                  : 'Riproduce 2 volte in automatico (voce maschile → femminile). Traduzione dopo la verifica.'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => playAudio(false)}
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-[4px] px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition cursor-pointer whitespace-nowrap shrink-0 ${
                isSpeaking
                  ? 'bg-[var(--hsk-red)] hover:bg-[var(--hsk-red-dark)]'
                  : 'bg-[var(--slate-teal)] hover:bg-[var(--slate-teal-dark)]'
              }`}
            >
              <Volume2 className="h-4 w-4" />
              <span className="tabular-nums">
                {listeningPhase
                  ? `${isEn ? 'Playing' : 'Passata'} ${listeningPhase.pass}/${listeningPhase.totalPasses}`
                  : isEn
                  ? 'Listen 2x'
                  : 'Ascolta 2x'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => playAudio(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              {isEn ? 'Slow 0.7x' : 'Lento 0.7x'}
            </button>
            {subMode === 'tiles' ? (
              showHanzi ? (
                <button
                  type="button"
                  onClick={() => setShowTilePinyin((v) => !v)}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    showTilePinyin
                      ? 'border-[var(--slate-teal)] bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]'
                      : 'border-[var(--border)] bg-white text-[var(--muted)]'
                  }`}
                >
                  {showTilePinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  Pinyin {showTilePinyin ? 'ON' : 'OFF'}
                </button>
              ) : null
            ) : (
              <button
                type="button"
                onClick={() => setShowHanziHintInPinyin((v) => !v)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  showHanziHintInPinyin
                    ? 'border-[var(--slate-teal)] bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]'
                    : 'border-[var(--border)] bg-white text-[var(--muted)]'
                }`}
              >
                {showHanziHintInPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {showHanzi
                  ? isEn
                    ? 'Hanzi Hint'
                    : 'Aiuto Hanzi'
                  : isEn
                  ? 'Meaning Hint'
                  : 'Aiuto Significato'}
              </button>
            )}
          </div>
        </div>

        {/* MODE A: CLICKABLE WORD TILES + PINYIN */}
        {subMode === 'tiles' && (
          <div className="mt-5 flex flex-col gap-4">
            {/* Answer Drop Zone */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)] mb-2">
                <span>{isEn ? 'Your reconstructed sentence' : 'La tua frase'}</span>
                {answerTiles.length > 0 && status === 'idle' && (
                  <button
                    type="button"
                    onClick={handleClearTiles}
                    className="text-xs font-extrabold text-[var(--hsk-red)] hover:underline cursor-pointer"
                  >
                    {isEn ? 'Clear' : 'Svuota'}
                  </button>
                )}
              </div>
              <div
                className={`min-h-[76px] rounded-[6px] border-2 border-dashed p-3 flex flex-wrap items-center gap-2 transition ${
                  status === 'correct'
                    ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)]/45'
                    : status === 'wrong'
                    ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]/45'
                    : 'border-[var(--border)] bg-[var(--bg-cream)]/50'
                }`}
              >
                {answerTiles.length === 0 ? (
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {isEn
                      ? 'Tap the word tiles below in the order you hear them…'
                      : 'Tocca le tessere qui sotto nell’ordine che ascolti…'}
                  </span>
                ) : (
                  answerTiles.map((t) => (
                    <button
                      key={t.uid}
                      type="button"
                      disabled={status !== 'idle'}
                      onClick={() => handleRemoveTile(t.uid)}
                      className="min-h-[48px] rounded-[4px] border border-[var(--slate-teal)] bg-white px-3.5 py-2 text-center shadow-2xs hover:bg-[var(--hsk-red-light)]/40 transition cursor-pointer disabled:cursor-default"
                    >
                      {(showTilePinyin || !showHanzi) && (
                        <div className="text-base font-extrabold text-[var(--ink)]">
                          <PinyinText text={t.py || hanziToPinyin(t.text)} toneColors={toneColors} />
                        </div>
                      )}
                      {showHanzi && (
                        <div
                          className={
                            showTilePinyin
                              ? 'hanzi-text text-xs font-medium text-[var(--muted)] mt-0.5'
                              : 'hanzi-text text-lg font-extrabold text-[var(--ink)]'
                          }
                        >
                          {t.text}
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Tile Bank */}
            <div className="flex flex-wrap gap-2">
              {bankTiles.map((t) => (
                <button
                  key={t.uid}
                  type="button"
                  disabled={t.used || status !== 'idle'}
                  onClick={() => handleAddTile(t.uid)}
                  className={`min-h-[52px] rounded-[4px] border px-3.5 py-2 text-center transition ${
                    t.used
                      ? 'border-[var(--border)] bg-[var(--bg-sand)]/50 opacity-35 cursor-default'
                      : 'border-[var(--border)] bg-white hover:border-[var(--slate-teal)] hover:bg-[var(--slate-teal-light)]/35 cursor-pointer'
                  }`}
                >
                  {(showTilePinyin || !showHanzi) && (
                    <div className="text-base font-extrabold text-[var(--ink)]">
                      <PinyinText text={t.py || hanziToPinyin(t.text)} toneColors={toneColors} />
                    </div>
                  )}
                  {showHanzi && (
                    <div
                      className={
                        showTilePinyin
                          ? 'hanzi-text text-xs font-medium text-[var(--muted)] mt-0.5'
                          : 'hanzi-text text-lg font-extrabold text-[var(--ink)]'
                      }
                    >
                      {t.text}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {status === 'idle' && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={answerTiles.length === 0}
                  onClick={handleVerifyTiles}
                  className="min-h-[44px] rounded-[4px] bg-[var(--ink)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#2C3138] disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed"
                >
                  {isEn ? 'Check Dictation' : 'Verifica Dettato'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE B: PINYIN & TONES CHALLENGE */}
        {subMode === 'pinyin' && (
          <div className="mt-5 flex flex-col gap-3">
            {showHanziHintInPinyin && showHanzi && (
              <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/60 px-4 py-3 text-center">
                <div className="hanzi-text text-2xl font-extrabold text-[var(--ink)]">{current.hanzi}</div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {current.pinyinChoices.map((choice, cIdx) => {
                const resolved = status !== 'idle';
                const isCorrectChoice = cIdx === current.correctPinyinIndex;
                const isPicked = selectedPinyinIdx === cIdx;
                let cls =
                  'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--slate-teal)] hover:bg-[var(--bg-cream)]/50';
                if (resolved) {
                  if (isCorrectChoice) {
                    cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[#064E3B]';
                  } else if (isPicked) {
                    cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[#7F1D1D]';
                  } else {
                    cls = 'border-[var(--border)] bg-white/70 text-[var(--muted)] opacity-60';
                  }
                }
                return (
                  <button
                    key={cIdx}
                    type="button"
                    disabled={resolved}
                    onClick={() => handleSelectPinyinChoice(cIdx)}
                    className={`min-h-[54px] rounded-[4px] border-2 px-4 py-3 text-left transition flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="text-base sm:text-lg font-bold">
                      <PinyinText text={choice} toneColors={toneColors} />
                    </span>
                    <span className="text-xs font-extrabold shrink-0">
                      {resolved && isCorrectChoice
                        ? '✓'
                        : resolved && isPicked
                        ? '✗'
                        : ['A', 'B', 'C'][cIdx]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Instant Feedback & Word-Level Diagnostic Reveal */}
        {status !== 'idle' && (
          <div
            className={`mt-5 rounded-[6px] border p-4 sm:p-5 ${
              status === 'correct'
                ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/75'
                : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/70'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {status === 'correct' ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 text-[var(--hsk-red)] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[var(--ink)]">
                  {status === 'correct'
                    ? isEn
                      ? 'Exact match!'
                      : 'Esatto! Ottimo ascolto.'
                    : tokenDiff && !tokenDiff.isExact
                    ? isEn
                      ? tokenDiff.summaryEn
                      : tokenDiff.summaryIt
                    : isEn
                    ? 'Almost! Here is the exact phrase:'
                    : 'Quasi! Ecco la frase esatta:'}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-[var(--ink)] mt-1">
                  <PinyinText text={current.pinyin} toneColors={toneColors} />
                </div>
                {showHanzi && (
                  <div className="hanzi-text text-sm font-medium text-[var(--muted)]">
                    {current.hanzi}
                  </div>
                )}
                <div className="text-xs sm:text-sm font-semibold text-[var(--ink)]/85 mt-1">
                  {isEn ? current.meaningEn : current.meaningIt}
                </div>
                <div className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                  <PinyinProse
                    text={isEn ? current.tipEn : current.tipIt}
                    toneColors={toneColors}
                    showHanzi={showHanzi}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
              >
                {idx + 1 >= sessionItems.length
                  ? isEn
                    ? 'See Summary'
                    : 'Vedi Riepilogo'
                  : isEn
                  ? 'Next Sentence'
                  : 'Prossima Frase'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
