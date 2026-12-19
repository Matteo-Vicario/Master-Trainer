import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  RotateCcw,
  Target,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  DiagnosticEvent,
  ExamOption,
  FocusedReviewItem,
  HskLevel,
  TokenDiffResult,
  VocabItem,
} from '../types';
import { getTokenPinyin } from '../data/vocabData';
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
import { PinyinText } from '../utils/toneColor';
import { PinyinProse, hanziToPinyin } from '../utils/pinyinProse';
import { ExamImageChoiceGrid, type ExamImageChoiceItem } from './ExamSceneIllustration';

interface FocusedReviewViewProps {
  level: HskLevel;
  lang: AppLanguage;
  items: FocusedReviewItem[];
  allVocab: VocabItem[];
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showPinyin: boolean;
  showHanzi?: boolean;
  focusTitle: string;
  onRecordEvent?: (event: DiagnosticEvent) => void;
  onFinishZeroErrors?: (clearedCount: number, retriesCount: number) => void;
  onBackDashboard: () => void;
  onStartNewSprint?: () => void;
}

interface QueuedReviewEntry {
  item: FocusedReviewItem;
  attempts: number;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const FocusedReviewView: React.FC<FocusedReviewViewProps> = ({
  level,
  lang,
  items,
  allVocab,
  audioSpeed,
  toneColors,
  showPinyin,
  showHanzi = true,
  focusTitle,
  onRecordEvent,
  onFinishZeroErrors,
  onBackDashboard,
  onStartNewSprint,
}) => {
  const isEn = lang === 'en';
  const batchKey = useMemo(() => items.map((i) => i.uid).join('|'), [items]);

  const [queue, setQueue] = useState<QueuedReviewEntry[]>(() =>
    items.map((item) => ({ item, attempts: 0 }))
  );
  const [clearedCount, setClearedCount] = useState(0);
  const [retriesCount, setRetriesCount] = useState(0);
  const [stepVersion, setStepVersion] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Audio state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listeningPhase, setListeningPhase] = useState<ListeningPhase | null>(null);

  // Per-item interactive state
  const [resolved, setResolved] = useState(false);
  const [lastIsOk, setLastIsOk] = useState<boolean | null>(null);
  const [tokenDiff, setTokenDiff] = useState<TokenDiffResult | null>(null);
  const [showTilePy, setShowTilePy] = useState(true);

  const [bankTiles, setBankTiles] = useState<
    { uid: number; text: string; py: string; used: boolean }[]
  >([]);
  const [answerTiles, setAnswerTiles] = useState<{ uid: number; text: string; py: string }[]>([]);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [pickedTrapSide, setPickedTrapSide] = useState<'A' | 'B' | null>(null);
  const [examOpts, setExamOpts] = useState<(ExamOption & { isCorrect: boolean })[]>([]);
  const [vocabOpts, setVocabOpts] = useState<VocabItem[]>([]);
  const [selectedVocabId, setSelectedVocabId] = useState<string | null>(null);

  // Re-initialize when batch changes
  useEffect(() => {
    setQueue(items.map((item) => ({ item, attempts: 0 })));
    setClearedCount(0);
    setRetriesCount(0);
    setStepVersion((v) => v + 1);
    setCompleted(false);
  }, [batchKey, items]);

  const activeEntry = queue[0] ?? null;
  const activeItem = activeEntry?.item ?? null;
  const initialTotal = Math.max(1, items.length);

  // Setup interactive state & 2x audio for current item
  useEffect(() => {
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    setResolved(false);
    setLastIsOk(null);
    setTokenDiff(null);
    setAnswerTiles([]);
    setSelectedChoiceIdx(null);
    setPickedTrapSide(null);
    setSelectedVocabId(null);

    if (!activeItem || completed) return;

    let timerId: number | null = null;

    if (activeItem.kind === 'dictation_tiles') {
      const d = activeItem.item;
      const allTokens = shuffle([...d.tokens, ...d.distractorTokens]);
      setBankTiles(
        allTokens.map((text, i) => ({
          uid: i,
          text,
          py: d.tokenPinyins[text] || getTokenPinyin(text),
          used: false,
        }))
      );
      timerId = window.setTimeout(() => {
        playExamListening2x(
          [{ role: 'm', text: d.hanzi }],
          0.92 * audioSpeed,
          2,
          setIsSpeaking,
          { onPhaseChange: setListeningPhase }
        );
      }, 180);
    } else if (activeItem.kind === 'dictation_pinyin') {
      const d = activeItem.item;
      timerId = window.setTimeout(() => {
        playExamListening2x(
          [{ role: 'm', text: d.hanzi }],
          0.92 * audioSpeed,
          2,
          setIsSpeaking,
          { onPhaseChange: setListeningPhase }
        );
      }, 180);
    } else if (activeItem.kind === 'trap_quiz') {
      timerId = window.setTimeout(() => {
        playExamListening2x(
          [{ role: 'm', text: activeItem.quizItem.audioZh }],
          0.92 * audioSpeed,
          2,
          setIsSpeaking,
          { onPhaseChange: setListeningPhase }
        );
      }, 180);
    } else if (activeItem.kind === 'exam_mcq') {
      const q = activeItem.question;
      if (q.visualPrompt?.format === 'image_choice') {
        const mapped = q.visualPrompt.choices.map((c) => ({
          sceneId: c.sceneId,
          zh: c.captionZh,
          py: c.captionPy,
          it: c.captionIt,
          en: c.captionEn,
          isCorrect: c.isCorrect,
        }));
        setExamOpts(q.visualPrompt.layout === 'grid3' ? shuffle(mapped) : mapped);
      } else {
        setExamOpts(
          shuffle(
            q.options.map((o, i) => ({
              ...o,
              isCorrect: i === q.correctIndex,
            }))
          )
        );
      }
      if (q.section === 'listen' && q.segments) {
        const segs = q.segments;
        timerId = window.setTimeout(() => {
          playExamListening2x(segs, 0.92 * audioSpeed, 2, setIsSpeaking, {
            subPart: q.subPart,
            onPhaseChange: setListeningPhase,
          });
        }, 180);
      }
    } else if (activeItem.kind === 'sentence') {
      const v = activeItem.vocab;
      const clean = v.sentenceTokens.filter((t) => !['，', '。', '？', '！'].includes(t));
      const dist = (v.distractors || []).filter((d) => !clean.includes(d));
      const combined = shuffle([...clean, ...dist]);
      setBankTiles(
        combined.map((text, i) => ({
          uid: i,
          text,
          py: getTokenPinyin(text),
          used: false,
        }))
      );
    } else if (activeItem.kind === 'vocab_quiz') {
      const v = activeItem.vocab;
      const dist = shuffle(
        allVocab.filter((w) => w.id !== v.id && w.meaning !== v.meaning)
      ).slice(0, 3);
      setVocabOpts(shuffle([v, ...dist]));
      timerId = window.setTimeout(() => {
        speakSingleText(v.hanzi, 0.92 * audioSpeed);
      }, 180);
    }

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      stopAudio(() => {
        setIsSpeaking(false);
        setListeningPhase(null);
      });
    };
  }, [activeItem, stepVersion, completed, allVocab, audioSpeed]);

  const emitDiagnostic = (params: {
    isCorrect: boolean;
    zh: string;
    category?: string;
    mistakeType?: DiagnosticEvent['mistakeType'];
    missedWords?: string[];
    itemId: string;
    forceTones?: boolean;
  }) => {
    if (!onRecordEvent) return;
    onRecordEvent(
      createDiagnosticEvent({
        level,
        source: 'focused_review',
        isCorrect: params.isCorrect,
        topic: detectTopicFromText(params.zh, params.category, params.forceTones),
        mistakeType: params.isCorrect ? undefined : params.mistakeType,
        missedWords: params.isCorrect ? undefined : params.missedWords,
        itemId: params.itemId,
        sampleZh: params.zh,
      })
    );
  };

  const replayActiveAudio = (slow = false) => {
    if (!activeItem) return;
    if (activeItem.kind === 'dictation_tiles' || activeItem.kind === 'dictation_pinyin') {
      if (slow) {
        setListeningPhase(null);
        speakSingleText(activeItem.item.hanzi, 0.68);
      } else {
        playExamListening2x(
          [{ role: 'm', text: activeItem.item.hanzi }],
          0.92 * audioSpeed,
          2,
          setIsSpeaking,
          { onPhaseChange: setListeningPhase }
        );
      }
    } else if (activeItem.kind === 'trap_quiz') {
      if (slow) {
        setListeningPhase(null);
        speakSingleText(activeItem.quizItem.audioZh, 0.68);
      } else {
        playExamListening2x(
          [{ role: 'm', text: activeItem.quizItem.audioZh }],
          0.92 * audioSpeed,
          2,
          setIsSpeaking,
          { onPhaseChange: setListeningPhase }
        );
      }
    } else if (activeItem.kind === 'exam_mcq' && activeItem.question.segments) {
      playExamListening2x(
        activeItem.question.segments,
        slow ? 0.68 : 0.92 * audioSpeed,
        slow ? 1 : 2,
        setIsSpeaking,
        { subPart: activeItem.question.subPart, onPhaseChange: setListeningPhase }
      );
    } else if (activeItem.kind === 'vocab_quiz') {
      speakSingleText(activeItem.vocab.hanzi, slow ? 0.68 : 0.92 * audioSpeed);
    }
  };

  const handleVerifyTilesOrSentence = () => {
    if (!activeItem || resolved || answerTiles.length === 0) return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    const userTokens = answerTiles.map((t) => t.text);

    if (activeItem.kind === 'dictation_tiles') {
      const d = activeItem.item;
      const diff = analyzeTokenDiff(d.tokens, userTokens, d.distractorTokens, d.tokenPinyins);
      setTokenDiff(diff);
      setResolved(true);
      setLastIsOk(diff.isExact);
      emitDiagnostic({
        isCorrect: diff.isExact,
        zh: d.hanzi,
        mistakeType: diff.mistakeType,
        missedWords: diff.missedWords,
        itemId: d.id,
      });
    } else if (activeItem.kind === 'sentence') {
      const v = activeItem.vocab;
      const diff = analyzeTokenDiff(v.sentenceTokens, userTokens, v.distractors || []);
      setTokenDiff(diff);
      setResolved(true);
      setLastIsOk(diff.isExact);
      emitDiagnostic({
        isCorrect: diff.isExact,
        zh: v.exampleHanzi,
        category: v.category,
        mistakeType: diff.mistakeType,
        missedWords: diff.missedWords,
        itemId: v.id,
      });
      speakSingleText(v.sentenceTokens.join(''), 0.9 * audioSpeed);
    }
  };

  const handlePickDictationPinyin = (cIdx: number) => {
    if (!activeItem || activeItem.kind !== 'dictation_pinyin' || resolved) return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    const isOk = cIdx === activeItem.item.correctPinyinIndex;
    setSelectedChoiceIdx(cIdx);
    setResolved(true);
    setLastIsOk(isOk);
    emitDiagnostic({
      isCorrect: isOk,
      zh: activeItem.item.hanzi,
      mistakeType: 'tone_pinyin',
      itemId: activeItem.item.id,
      forceTones: true,
    });
  };

  const handlePickTrapSide = (side: 'A' | 'B') => {
    if (!activeItem || activeItem.kind !== 'trap_quiz' || resolved) return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    const isOk = side === activeItem.quizItem.correctSide;
    setPickedTrapSide(side);
    setResolved(true);
    setLastIsOk(isOk);
    emitDiagnostic({
      isCorrect: isOk,
      zh: activeItem.quizItem.audioZh,
      mistakeType: 'distractor_pick',
      itemId: activeItem.quizItem.id,
    });
  };

  const handlePickExamOpt = (optIdx: number) => {
    if (!activeItem || activeItem.kind !== 'exam_mcq' || resolved) return;
    const chosen = examOpts[optIdx];
    if (!chosen) return;
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    setSelectedChoiceIdx(optIdx);
    setResolved(true);
    setLastIsOk(chosen.isCorrect);
    const q = activeItem.question;
    emitDiagnostic({
      isCorrect: chosen.isCorrect,
      zh: `${q.scriptZh || ''}${q.passageZh || ''}${q.questionZh || ''}`,
      mistakeType: 'comprehension',
      itemId: q.id,
    });
  };

  const handlePickVocab = (opt: VocabItem) => {
    if (!activeItem || activeItem.kind !== 'vocab_quiz' || resolved) return;
    const isOk = opt.id === activeItem.vocab.id;
    setSelectedVocabId(opt.id);
    setResolved(true);
    setLastIsOk(isOk);
    emitDiagnostic({
      isCorrect: isOk,
      zh: activeItem.vocab.hanzi,
      category: activeItem.vocab.category,
      mistakeType: 'comprehension',
      missedWords: isOk ? undefined : [activeItem.vocab.hanzi],
      itemId: activeItem.vocab.id,
    });
  };

  // Zero-Error Queue Advancement
  const handleContinueQueue = () => {
    if (!activeEntry || !resolved) return;

    if (lastIsOk) {
      const nextQueue = queue.slice(1);
      const nextCleared = clearedCount + 1;
      setClearedCount(nextCleared);
      setQueue(nextQueue);
      setStepVersion((v) => v + 1);
      if (nextQueue.length === 0) {
        setCompleted(true);
        onFinishZeroErrors?.(nextCleared, retriesCount);
      }
    } else {
      // Push missed item to the back of the queue until mastered!
      const requeued: QueuedReviewEntry = {
        item: activeEntry.item,
        attempts: activeEntry.attempts + 1,
      };
      const nextQueue = [...queue.slice(1), requeued];
      setRetriesCount((r) => r + 1);
      setQueue(nextQueue);
      setStepVersion((v) => v + 1);
    }
  };

  if (completed) {
    return (
      <section className="w-full max-w-[680px] mx-auto rounded-[6px] border border-[#86EFAC] bg-white p-6 sm:p-7 text-center flex flex-col items-center gap-4 shadow-xs">
        <div className="flex h-14 w-14 items-center justify-center rounded-[6px] bg-[var(--forest-green-light)] text-[var(--forest-green)] border border-[#86EFAC]">
          <Trophy className="h-7 w-7" />
        </div>
        <div>
          <div className="text-xs font-extrabold text-[var(--forest-green)]">
            {level.toUpperCase()} · {isEn ? 'Zero-Error Mastery Reached' : 'Sfida Zero Errori Completata'}
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
            {isEn
              ? 'All Weak Spots Locked In!'
              : 'Tutti i punti deboli del round sono stati fissati!'}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{focusTitle}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full">
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-xs font-bold text-[var(--muted)]">
              {isEn ? 'Mastered' : 'Fissati'}
            </div>
            <div className="mt-0.5 text-2xl font-extrabold text-[var(--forest-green)] tabular-nums">
              {clearedCount}/{initialTotal}
            </div>
          </div>
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-xs font-bold text-[var(--muted)]">
              {isEn ? 'Retries' : 'Riprove'}
            </div>
            <div className="mt-0.5 text-2xl font-extrabold text-[var(--slate-teal-dark)] tabular-nums">
              {retriesCount}
            </div>
          </div>
          <div className="rounded-[4px] border border-[#86EFAC] bg-[var(--forest-green-light)] p-3.5">
            <div className="text-xs font-bold text-[var(--forest-green)]">
              {isEn ? 'Remaining' : 'Errori residui'}
            </div>
            <div className="mt-0.5 text-2xl font-extrabold text-[var(--forest-green)] tabular-nums">
              0
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          {onStartNewSprint && (
            <button
              type="button"
              onClick={onStartNewSprint}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{isEn ? 'Start New 5-Min Sprint' : 'Nuova Sfida 5 Minuti'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackDashboard}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isEn ? 'Back to Dashboard' : 'Torna alla Dashboard'}</span>
          </button>
        </div>
      </section>
    );
  }

  if (!activeItem || !activeEntry) return null;

  const progressPct = Math.round((clearedCount / initialTotal) * 100);
  const needsAudioBar =
    activeItem.kind === 'dictation_tiles' ||
    activeItem.kind === 'dictation_pinyin' ||
    activeItem.kind === 'trap_quiz' ||
    (activeItem.kind === 'exam_mcq' && activeItem.question.section === 'listen');

  return (
    <div className="w-full max-w-[780px] mx-auto flex flex-col gap-4">
      {/* Header Strip */}
      <section className="rounded-[6px] border border-[var(--border)] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--muted)]">
              <button
                type="button"
                onClick={onBackDashboard}
                className="inline-flex items-center gap-1 font-extrabold text-[var(--ink)] hover:text-[var(--hsk-red)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--hsk-red)] font-extrabold">
                {isEn ? 'Zero-Error Mastery Round' : 'Ripasso Finale · Sfida Zero Errori'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[var(--forest-green)] font-extrabold">
                {isEn ? 'Cleared' : 'Fissati'} {clearedCount}/{initialTotal}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEn ? 'Left' : 'In coda'}: {queue.length}
              </span>
            </div>
            <h2 className="mt-1 text-base sm:text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
              <span className="truncate">
                {isEn ? activeItem.focusReasonEn : activeItem.focusReasonIt}
              </span>
            </h2>
          </div>
          {activeEntry.attempts > 0 && (
            <div className="text-xs font-extrabold text-[var(--hsk-red)] tabular-nums">
              {isEn
                ? `Retry #${activeEntry.attempts} — nail it to clear`
                : `Riprova #${activeEntry.attempts} · rispondi bene per chiuderlo`}
            </div>
          )}
        </div>

        {/* Mastery Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-[#E2DACD] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--forest-green)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Main Interactive Card */}
      <article className="rounded-[6px] border border-[var(--border)] bg-white p-5 sm:p-6 shadow-xs flex flex-col gap-4">
        {/* Shared 2x Audio Prompt Box when audio item */}
        {needsAudioBar && (
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`h-11 w-11 rounded-[4px] text-white flex items-center justify-center shrink-0 transition-colors ${
                  isSpeaking ? 'bg-[var(--hsk-red)]' : 'bg-[var(--slate-teal)]'
                }`}
              >
                <Headphones className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
                  <span>
                    {activeItem.kind === 'dictation_tiles'
                      ? isEn
                        ? '2x Dictation · Rebuild the sentence'
                        : 'Dettato 2x · Ricostruisci la frase'
                      : activeItem.kind === 'dictation_pinyin'
                      ? isEn
                        ? '2x Audio · Pick exact Pinyin & tones'
                        : 'Audio 2x · Scegli Pinyin e toni esatti'
                      : activeItem.kind === 'trap_quiz'
                      ? isEn
                        ? '2x Trap Audio · Distinguish A vs B'
                        : 'Audio Trappola 2x · Distingui A o B'
                      : isEn
                      ? '2x Listening · Choose the exact answer'
                      : 'Ascolto 2x · Scegli la risposta esatta'}
                  </span>
                  {listeningPhase && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--hsk-red)] tabular-nums">
                        {isEn ? 'Pass' : 'Passata'} {listeningPhase.pass}/{listeningPhase.totalPasses}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-xs text-[var(--muted)] mt-0.5">
                  {activeItem.kind === 'dictation_tiles' && activeItem.highlightWord
                    ? isEn
                      ? `Watch carefully for "${hanziToPinyin(activeItem.highlightWord)}"${showHanzi ? ` (${activeItem.highlightWord})` : ''} during the 2 passes.`
                      : `Fai attenzione alla parola "${hanziToPinyin(activeItem.highlightWord)}"${showHanzi ? ` (${activeItem.highlightWord})` : ''} durante le 2 passate.`
                    : isEn
                    ? 'Plays twice automatically (Male → Female).'
                    : 'Riproduce 2 volte in automatico (voce maschile → femminile).'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => replayActiveAudio(false)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] px-3.5 py-2 text-xs font-extrabold text-white transition cursor-pointer whitespace-nowrap shrink-0 ${
                  isSpeaking
                    ? 'bg-[var(--hsk-red)] hover:bg-[var(--hsk-red-dark)]'
                    : 'bg-[var(--slate-teal)] hover:bg-[var(--slate-teal-dark)]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                <span className="tabular-nums">
                  {listeningPhase
                    ? `${listeningPhase.pass}/${listeningPhase.totalPasses}`
                    : isEn
                    ? 'Listen 2x'
                    : 'Ascolta 2x'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => replayActiveAudio(true)}
                className="min-h-[42px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer whitespace-nowrap shrink-0"
              >
                {isEn ? 'Slow 0.7x' : 'Lento 0.7x'}
              </button>
              {activeItem.kind === 'dictation_tiles' && (
                <button
                  type="button"
                  onClick={() => setShowTilePy((v) => !v)}
                  className="min-h-[42px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-bold text-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0"
                >
                  {showTilePy ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  Pinyin
                </button>
              )}
            </div>
          </div>
        )}

        {/* 1) DICTATION TILES OR SENTENCE BUILDER */}
        {(activeItem.kind === 'dictation_tiles' || activeItem.kind === 'sentence') && (
          <div className="flex flex-col gap-4">
            {activeItem.kind === 'sentence' && (
              <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-4">
                <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                  {isEn ? 'Build the Chinese sentence in order' : 'Ricostruisci la frase nell’ordine esatto'}
                </div>
                <div className="mt-1 text-base font-extrabold text-[var(--ink)]">
                  {activeItem.vocab.sentenceIt}
                </div>
                <div className="mt-1 text-xs text-[var(--muted)]">
                  {activeItem.vocab.pinyin}
                  {showHanzi ? ` (${activeItem.vocab.hanzi})` : ''} — {activeItem.vocab.meaning}
                </div>
              </div>
            )}

            <div
              className={`min-h-[72px] rounded-[6px] border-2 border-dashed p-3 flex flex-wrap items-center gap-2 ${
                resolved
                  ? lastIsOk
                    ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)]/40'
                    : 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]/40'
                  : 'border-[var(--border)] bg-[var(--bg-cream)]/45'
              }`}
            >
              {answerTiles.length === 0 ? (
                <span className="text-xs font-semibold text-[var(--muted)]">
                  {isEn ? 'Tap the tiles below in order…' : 'Tocca le tessere qui sotto nell’ordine giusto…'}
                </span>
              ) : (
                answerTiles.map((t) => (
                  <button
                    key={t.uid}
                    type="button"
                    disabled={resolved}
                    onClick={() => {
                      if (resolved) return;
                      setAnswerTiles((prev) => prev.filter((x) => x.uid !== t.uid));
                      setBankTiles((prev) =>
                        prev.map((x) => (x.uid === t.uid ? { ...x, used: false } : x))
                      );
                    }}
                    className="min-h-[46px] rounded-[4px] border border-[var(--slate-teal)] bg-white px-3 py-1.5 text-center cursor-pointer disabled:cursor-default"
                  >
                    {((activeItem.kind === 'dictation_tiles' ? showTilePy : showPinyin || resolved) ||
                      !showHanzi) && (
                      <div className="text-base font-extrabold text-[var(--ink)]">
                        <PinyinText text={t.py || hanziToPinyin(t.text)} toneColors={toneColors} />
                      </div>
                    )}
                    {showHanzi && (
                      <div
                        className={
                          (activeItem.kind === 'dictation_tiles' ? showTilePy : showPinyin || resolved)
                            ? 'hanzi-text text-xs font-medium text-[var(--muted)]'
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

            <div className="flex flex-wrap gap-2">
              {bankTiles.map((t) => (
                <button
                  key={t.uid}
                  type="button"
                  disabled={t.used || resolved}
                  onClick={() => {
                    if (t.used || resolved) return;
                    setBankTiles((prev) =>
                      prev.map((x) => (x.uid === t.uid ? { ...x, used: true } : x))
                    );
                    setAnswerTiles((prev) => [...prev, { uid: t.uid, text: t.text, py: t.py }]);
                  }}
                  className={`min-h-[50px] rounded-[4px] border px-3.5 py-1.5 text-center transition ${
                    t.used
                      ? 'border-[var(--border)] bg-[var(--bg-sand)]/50 opacity-35 cursor-default'
                      : 'border-[var(--border)] bg-white hover:border-[var(--slate-teal)] cursor-pointer'
                  }`}
                >
                  {((activeItem.kind === 'dictation_tiles' ? showTilePy : showPinyin || resolved) ||
                    !showHanzi) && (
                    <div className="text-base font-extrabold text-[var(--ink)]">
                      <PinyinText text={t.py || hanziToPinyin(t.text)} toneColors={toneColors} />
                    </div>
                  )}
                  {showHanzi && (
                    <div
                      className={
                        (activeItem.kind === 'dictation_tiles' ? showTilePy : showPinyin || resolved)
                          ? 'hanzi-text text-xs font-medium text-[var(--muted)]'
                          : 'hanzi-text text-lg font-extrabold text-[var(--ink)]'
                      }
                    >
                      {t.text}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {!resolved && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={answerTiles.length === 0}
                  onClick={() => {
                    setAnswerTiles([]);
                    setBankTiles((prev) => prev.map((x) => ({ ...x, used: false })));
                  }}
                  className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2 text-xs font-extrabold text-[var(--ink)] disabled:opacity-40 cursor-pointer"
                >
                  {isEn ? 'Clear' : 'Svuota'}
                </button>
                <button
                  type="button"
                  disabled={answerTiles.length === 0}
                  onClick={handleVerifyTilesOrSentence}
                  className="min-h-[44px] rounded-[4px] bg-[var(--ink)] px-5 py-2 text-sm font-extrabold text-white hover:bg-[#2C3138] disabled:opacity-40 cursor-pointer"
                >
                  {isEn ? 'Check Answer' : 'Verifica Risposta'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2) DICTATION PINYIN */}
        {activeItem.kind === 'dictation_pinyin' && (
          <div className="grid grid-cols-1 gap-2.5">
            {activeItem.item.pinyinChoices.map((choice, cIdx) => {
              const isCorrectChoice = cIdx === activeItem.item.correctPinyinIndex;
              const isPicked = selectedChoiceIdx === cIdx;
              let cls =
                'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--slate-teal)]';
              if (resolved) {
                if (isCorrectChoice)
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[#064E3B]';
                else if (isPicked)
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[#7F1D1D]';
                else cls = 'border-[var(--border)] bg-white/70 opacity-60';
              }
              return (
                <button
                  key={cIdx}
                  type="button"
                  disabled={resolved}
                  onClick={() => handlePickDictationPinyin(cIdx)}
                  className={`min-h-[52px] rounded-[4px] border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="text-base font-bold">
                    <PinyinText text={choice} toneColors={toneColors} />
                  </span>
                  <span className="text-xs font-extrabold shrink-0">
                    {resolved && isCorrectChoice ? '✓' : resolved && isPicked ? '✗' : ['A', 'B', 'C'][cIdx]}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 3) TRAP PAIR QUIZ */}
        {activeItem.kind === 'trap_quiz' && (
          <div className="flex flex-col gap-3">
            <div className="text-xs font-bold text-[var(--muted)]">
              <PinyinProse
                text={isEn ? activeItem.pair.ruleEn : activeItem.pair.ruleIt}
                toneColors={toneColors}
                showHanzi={showHanzi}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['A', 'B'] as const).map((side) => {
                const sideObj = side === 'A' ? activeItem.pair.sideA : activeItem.pair.sideB;
                const isRight = activeItem.quizItem.correctSide === side;
                const isPicked = pickedTrapSide === side;
                let cls = 'border-[var(--border)] bg-white hover:border-[var(--slate-teal)]';
                if (resolved) {
                  if (isRight) cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                  else if (isPicked) cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                  else cls = 'border-[var(--border)] opacity-60';
                }
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={resolved}
                    onClick={() => handlePickTrapSide(side)}
                    className={`min-h-[82px] rounded-[4px] border-2 p-4 text-left transition cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <div className="text-xl font-extrabold text-[var(--ink)]">
                      <PinyinText text={sideObj.py} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="hanzi-text text-sm font-medium text-[var(--muted)]">
                        {sideObj.zh}
                      </div>
                    )}
                    <div className="text-xs font-semibold text-[var(--muted)] mt-0.5">
                      {isEn ? sideObj.en : sideObj.it}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4) EXAM MCQ (LISTENING 2x OR READING) */}
        {activeItem.kind === 'exam_mcq' && (
          <div className="flex flex-col gap-4">
            {activeItem.question.section === 'read' && (
              <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-4">
                {(showPinyin || resolved || !showHanzi) && (
                  <div className="pinyin-reading-main">
                    <PinyinText
                      text={
                        activeItem.question.passagePy ||
                        hanziToPinyin(activeItem.question.passageZh || '')
                      }
                      toneColors={toneColors}
                    />
                  </div>
                )}
                {showHanzi && activeItem.question.passageZh && (
                  <div
                    className={
                      showPinyin || resolved ? 'hanzi-reading-sub' : 'hanzi-reading-main'
                    }
                  >
                    {activeItem.question.passageZh}
                  </div>
                )}
                {(activeItem.question.questionPy || activeItem.question.questionZh) && (
                  <div className="mt-2 pt-2 border-t border-[var(--border)]">
                    <div className="text-sm font-extrabold text-[var(--ink)]">
                      <PinyinText
                        text={
                          activeItem.question.questionPy ||
                          hanziToPinyin(activeItem.question.questionZh || '')
                        }
                        toneColors={toneColors}
                      />
                    </div>
                    {showHanzi && activeItem.question.questionZh && (
                      <div className="hanzi-text text-xs text-[var(--muted)] mt-0.5">
                        {activeItem.question.questionZh}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeItem.question.visualPrompt?.format === 'image_choice' ? (
              <ExamImageChoiceGrid
                layout={activeItem.question.visualPrompt.layout}
                options={examOpts.filter(
                  (o): o is typeof o & ExamImageChoiceItem => Boolean(o.sceneId)
                )}
                resolved={resolved}
                selectedIdx={selectedChoiceIdx}
                lang={lang}
                toneColors={toneColors}
                onSelect={handlePickExamOpt}
              />
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {examOpts.map((opt, oIdx) => {
                  const isPicked = selectedChoiceIdx === oIdx;
                  let cls = 'border-[var(--border)] bg-white hover:border-[var(--slate-teal)]';
                  if (resolved) {
                    if (opt.isCorrect)
                      cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    else if (isPicked) cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    else cls = 'border-[var(--border)] opacity-60';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={resolved}
                      onClick={() => handlePickExamOpt(oIdx)}
                      className={`min-h-[52px] rounded-[4px] border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-extrabold text-[var(--ink)]">
                          {opt.py ? <PinyinText text={opt.py} toneColors={toneColors} /> : opt.it}
                        </div>
                        {resolved && (
                          <div className="text-xs text-[var(--muted)] mt-0.5">
                            {showHanzi && opt.zh ? `${opt.zh} · ` : ''}
                            {isEn ? opt.en || opt.it : opt.it}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-extrabold shrink-0">
                        {resolved && opt.isCorrect
                          ? '✓'
                          : resolved && isPicked
                          ? '✗'
                          : ['A', 'B', 'C'][oIdx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 5) VOCAB QUIZ */}
        {activeItem.kind === 'vocab_quiz' && (
          <div className="flex flex-col items-center gap-2">
            {(showPinyin || resolved || !showHanzi) && (
              <div className="pinyin-hero">
                <PinyinText text={activeItem.vocab.pinyin} toneColors={toneColors} />
              </div>
            )}
            {showHanzi && (
              <div className={showPinyin || resolved ? 'hanzi-sub-hero' : 'hanzi-hero'}>
                {activeItem.vocab.hanzi}
              </div>
            )}
            <button
              type="button"
              onClick={() => replayActiveAudio(false)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--ink)] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              {isEn ? 'Listen' : 'Ascolta'}
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-1">
              {vocabOpts.map((opt) => {
                const isRight = opt.id === activeItem.vocab.id;
                const isPicked = selectedVocabId === opt.id;
                let cls = 'border-[var(--border)] bg-white hover:border-[var(--slate-teal)]';
                if (resolved) {
                  if (isRight) cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                  else if (isPicked) cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                  else cls = 'border-[var(--border)] opacity-60';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={resolved}
                    onClick={() => handlePickVocab(opt)}
                    className={`min-h-[50px] rounded-[4px] border-2 px-4 py-3 text-left text-sm font-bold text-[var(--ink)] transition cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    {opt.meaning}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Resolution Feedback Panel */}
        {resolved && (
          <div
            className={`rounded-[6px] border p-4 sm:p-5 ${
              lastIsOk
                ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/75'
                : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/70'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {lastIsOk ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 text-[var(--hsk-red)] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[var(--ink)]">
                  {lastIsOk
                    ? isEn
                      ? 'Locked in! Removed from your weakness queue.'
                      : 'Fissato! Rimosso dalla coda dei punti deboli.'
                    : tokenDiff && !tokenDiff.isExact
                    ? isEn
                      ? tokenDiff.summaryEn
                      : tokenDiff.summaryIt
                    : isEn
                    ? 'Not yet — we will bring this one back at the end of the round.'
                    : 'Non ancora — lo riproporremo in fondo al round finché non è perfetto.'}
                </div>

                {(activeItem.kind === 'dictation_tiles' ||
                  activeItem.kind === 'dictation_pinyin') && (
                  <div className="mt-1.5">
                    <div className="text-base font-extrabold text-[var(--ink)]">
                      <PinyinText text={activeItem.item.pinyin} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="hanzi-text text-xs font-medium text-[var(--muted)]">
                        {activeItem.item.hanzi}
                      </div>
                    )}
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {isEn ? activeItem.item.meaningEn : activeItem.item.meaningIt} ·{' '}
                      <PinyinProse
                        text={isEn ? activeItem.item.tipEn : activeItem.item.tipIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </div>
                  </div>
                )}

                {activeItem.kind === 'trap_quiz' && (
                  <div className="mt-1.5 text-xs text-[var(--ink)]">
                    <span className="font-extrabold">
                      <PinyinText
                        text={hanziToPinyin(activeItem.quizItem.audioZh)}
                        toneColors={toneColors}
                      />
                    </span>
                    {showHanzi && (
                      <span className="hanzi-text text-[var(--muted)] ml-1.5">
                        ({activeItem.quizItem.audioZh})
                      </span>
                    )}{' '}
                    — {isEn ? activeItem.quizItem.translationEn : activeItem.quizItem.translationIt}
                    <div className="text-[var(--muted)] mt-0.5">
                      <PinyinProse
                        text={isEn ? activeItem.quizItem.hintEn : activeItem.quizItem.hintIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </div>
                  </div>
                )}

                {activeItem.kind === 'exam_mcq' && (
                  <div className="mt-1.5 text-xs text-[var(--ink)]">
                    <div className="text-sm font-extrabold">
                      <PinyinText
                        text={
                          activeItem.question.scriptPinyin ||
                          activeItem.question.passagePy ||
                          hanziToPinyin(
                            activeItem.question.scriptZh || activeItem.question.passageZh || ''
                          )
                        }
                        toneColors={toneColors}
                      />
                    </div>
                    {showHanzi && (activeItem.question.scriptZh || activeItem.question.passageZh) && (
                      <div className="hanzi-text text-[var(--muted)]">
                        {activeItem.question.scriptZh || activeItem.question.passageZh}
                      </div>
                    )}
                    {activeItem.question.note && (
                      <div className="text-[var(--muted)] mt-0.5">
                        <PinyinProse
                          text={activeItem.question.note}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </div>
                    )}
                  </div>
                )}

                {(activeItem.kind === 'sentence' || activeItem.kind === 'vocab_quiz') && (
                  <div className="mt-1.5 text-xs text-[var(--ink)]">
                    <div className="text-sm font-extrabold">
                      <PinyinText
                        text={activeItem.vocab.examplePinyin}
                        toneColors={toneColors}
                      />
                    </div>
                    {showHanzi && (
                      <div className="hanzi-text text-[var(--muted)]">
                        {activeItem.vocab.exampleHanzi}
                      </div>
                    )}
                    <div className="text-[var(--muted)] mt-0.5">
                      {activeItem.vocab.exampleIt} ·{' '}
                      <PinyinProse
                        text={activeItem.vocab.trapNote}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleContinueQueue}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
              >
                <span>
                  {lastIsOk
                    ? queue.length <= 1
                      ? isEn
                        ? 'Finish with 0 Errors'
                        : 'Chiudi con 0 Errori'
                      : isEn
                      ? 'Next Focus Item'
                      : 'Prossimo Focus'
                    : isEn
                    ? 'Retry Later in Round'
                    : 'Riprova a Fine Round'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
