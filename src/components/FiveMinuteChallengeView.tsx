import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Headphones, RotateCcw, Timer, Trophy, Volume2 } from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  DiagnosticEvent,
  DictationItem,
  ExamOption,
  ExamQuestion,
  HskLevel,
  TrapPairItem,
  VocabItem,
} from '../types';
import type { ChallengeItem } from '../utils/challengeBuilder';
import { getTokenPinyin } from '../data/vocabData';
import {
  playExamListening2x,
  speakSingleText,
  stopAudio,
  type ListeningPhase,
} from '../utils/audioEngine';
import {
  analyzeTokenDiff,
  buildDiagnosticReport,
  buildFocusedReviewRound,
  createDiagnosticEvent,
  detectTopicFromText,
} from '../utils/diagnosticEngine';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse, hanziToPinyin } from '../utils/pinyinProse';
import { ExamImageChoiceGrid, type ExamImageChoiceItem } from './ExamSceneIllustration';
import { SprintDiagnosticCard } from './SprintDiagnosticCard';
import { FocusedReviewView } from './FocusedReviewView';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface FiveMinuteChallengeViewProps {
  level: HskLevel;
  items: ChallengeItem[];
  allVocab: VocabItem[];
  dictationBank: DictationItem[];
  examBank: ExamQuestion[];
  trapPairs: TrapPairItem[];
  diagnosticHistory: DiagnosticEvent[];
  audioSpeed: AudioSpeed;
  autoAudio: boolean;
  blindMode: boolean;
  showPinyin: boolean;
  showHanzi?: boolean;
  toneColors: boolean;
  dailyStreak: number;
  lang?: AppLanguage;
  connectedEmail?: string | null;
  onSubscribed?: (email: string) => void;
  onRecordResult: (itemId: string, isCorrect: boolean, kind: 'exam' | 'quiz' | 'sentence') => void;
  onRecordDiagnosticEvent?: (event: DiagnosticEvent) => void;
  onCompleteChallenge: (correctCount: number, totalCount: number) => void;
  onRestartChallenge: () => void;
  onReviewErrors: () => void;
  onBackDashboard: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FiveMinuteChallengeView: React.FC<FiveMinuteChallengeViewProps> = ({
  level,
  items,
  allVocab,
  dictationBank,
  examBank,
  trapPairs,
  diagnosticHistory,
  audioSpeed,
  autoAudio,
  blindMode,
  showPinyin,
  showHanzi = true,
  toneColors,
  dailyStreak,
  lang = 'it',
  connectedEmail = null,
  onSubscribed,
  onRecordResult,
  onRecordDiagnosticEvent,
  onCompleteChallenge,
  onRestartChallenge,
  onReviewErrors,
  onBackDashboard,
}) => {
  const isEn = lang === 'en';
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [finished, setFinished] = useState(false);
  const [focusedReviewActive, setFocusedReviewActive] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionEvents, setSessionEvents] = useState<DiagnosticEvent[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listeningPhase, setListeningPhase] = useState<ListeningPhase | null>(null);

  // Per-question state
  const [examOpts, setExamOpts] = useState<(ExamOption & { isCorrect: boolean })[]>([]);
  const [selectedExamIdx, setSelectedExamIdx] = useState<number | null>(null);
  const [quizOpts, setQuizOpts] = useState<VocabItem[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [sbBank, setSbBank] = useState<{ uid: number; text: string; py: string; used: boolean }[]>(
    []
  );
  const [sbAnswer, setSbAnswer] = useState<
    { uid: number; text: string; py: string; bankIdx: number }[]
  >([]);
  const [sbStatus, setSbStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [feedback, setFeedback] = useState<{
    isOk: boolean;
    title: string;
    zh: string;
    py: string;
    it: string;
    note?: string;
  } | null>(null);

  const current = items[stepIdx] ?? null;

  // Reset entire challenge when items batch changes
  const batchSignature = useMemo(() => items.map((i) => i.uid).join('|'), [items]);
  useEffect(() => {
    setStepIdx(0);
    setSecondsLeft(5 * 60);
    setFinished(false);
    setFocusedReviewActive(false);
    setCorrectCount(0);
    setSessionEvents([]);
  }, [batchSignature]);

  // 5-minute countdown
  useEffect(() => {
    if (finished || items.length === 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, items.length]);

  const recordDiag = (ev: DiagnosticEvent) => {
    setSessionEvents((prev) => [...prev, ev]);
    onRecordDiagnosticEvent?.(ev);
  };

  // Prepare each step
  useEffect(() => {
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    setResolved(false);
    setFeedback(null);
    setSelectedExamIdx(null);
    setSelectedQuizId(null);
    setSbStatus('idle');
    setSbAnswer([]);

    if (!current || finished) return;

    if (current.kind === 'listen' || current.kind === 'read') {
      const q = current.question;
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
            q.options.map((o, idx) => ({
              ...o,
              isCorrect: idx === q.correctIndex,
            }))
          )
        );
      }
      if (current.kind === 'listen' && autoAudio && q.segments) {
        const segs = q.segments;
        const tid = window.setTimeout(
          () =>
            playExamListening2x(segs, 0.92 * audioSpeed, 2, setIsSpeaking, {
              questionNum: q.num,
              subPart: q.subPart,
              onPhaseChange: setListeningPhase,
            }),
          160
        );
        return () => window.clearTimeout(tid);
      }
    } else if (current.kind === 'dictation') {
      const d = current.dictation;
      const combined = shuffle([...d.tokens, ...d.distractorTokens]);
      setSbBank(
        combined.map((text, idx) => ({
          uid: idx,
          text,
          py: d.tokenPinyins[text] || getTokenPinyin(text),
          used: false,
        }))
      );
      if (autoAudio) {
        const tid = window.setTimeout(
          () =>
            playExamListening2x(
              [{ role: 'm', text: d.hanzi }],
              0.94 * audioSpeed,
              2,
              setIsSpeaking,
              { onPhaseChange: setListeningPhase }
            ),
          180
        );
        return () => window.clearTimeout(tid);
      }
    } else if (current.kind === 'quiz') {
      const v = current.vocab;
      const distractors = shuffle(
        allVocab.filter((w) => w.id !== v.id && w.meaning !== v.meaning)
      ).slice(0, 3);
      setQuizOpts(shuffle([v, ...distractors]));
      if (autoAudio) {
        const tid = window.setTimeout(() => speakSingleText(v.hanzi, 0.94 * audioSpeed), 160);
        return () => window.clearTimeout(tid);
      }
    } else if (current.kind === 'sentence') {
      const v = current.vocab;
      const clean = v.sentenceTokens.filter((t) => !['，', '。', '？', '！'].includes(t));
      const dist = (v.distractors || []).filter((d) => !clean.includes(d));
      const combined = shuffle([...clean, ...dist]);
      setSbBank(
        combined.map((text, idx) => ({ uid: idx, text, py: getTokenPinyin(text), used: false }))
      );
    }
  }, [current, finished, allVocab, autoAudio, audioSpeed]);

  const handleExamPick = (idx: number) => {
    if (resolved || !current || (current.kind !== 'listen' && current.kind !== 'read')) return;
    const chosen = examOpts[idx];
    if (!chosen) return;
    setResolved(true);
    setSelectedExamIdx(idx);
    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });

    const q = current.question;
    if (chosen.isCorrect) setCorrectCount((c) => c + 1);
    onRecordResult(q.id, chosen.isCorrect, 'exam');

    const fullZh = `${q.scriptZh || ''}${q.passageZh || ''}${q.questionZh || ''}`;
    recordDiag(
      createDiagnosticEvent({
        level,
        source: 'challenge',
        isCorrect: chosen.isCorrect,
        topic: detectTopicFromText(fullZh),
        mistakeType: chosen.isCorrect ? undefined : 'comprehension',
        itemId: q.id,
        sampleZh: q.scriptZh || q.passageZh,
      })
    );

    const correctIdx = examOpts.findIndex((o) => o.isCorrect);
    const correctOpt = correctIdx >= 0 ? examOpts[correctIdx] : undefined;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const correctLetter = correctIdx >= 0 ? letters[correctIdx] || '' : '';
    setFeedback({
      isOk: chosen.isCorrect,
      title: chosen.isCorrect
        ? isEn
          ? 'Correct answer!'
          : 'Risposta esatta!'
        : `${isEn ? 'Correct answer' : 'Risposta corretta'}: ${
            correctLetter ? `${correctLetter} · ` : ''
          }${
            correctOpt?.py
              ? `${correctOpt.py}${showHanzi && correctOpt.zh ? ` · ${correctOpt.zh}` : ''} (${correctOpt.it})`
              : correctOpt?.zh
              ? `${showHanzi ? correctOpt.zh : hanziToPinyin(correctOpt.zh)} (${correctOpt.it})`
              : correctOpt?.it || ''
          }`,
      zh: current.kind === 'listen' ? q.scriptZh || '' : q.passageZh || '',
      py: current.kind === 'listen' ? q.scriptPinyin || '' : q.passagePy || '',
      it: current.kind === 'listen' ? q.scriptIt || '' : q.passageIt || '',
      note: q.note,
    });
  };

  const handleQuizPick = (opt: VocabItem) => {
    if (resolved || !current || current.kind !== 'quiz') return;
    const v = current.vocab;
    const ok = opt.id === v.id;
    setResolved(true);
    setSelectedQuizId(opt.id);
    if (ok) setCorrectCount((c) => c + 1);
    onRecordResult(v.id, ok, 'quiz');

    recordDiag(
      createDiagnosticEvent({
        level,
        source: 'challenge',
        isCorrect: ok,
        topic: detectTopicFromText(`${v.hanzi}${v.exampleHanzi}`, v.category),
        mistakeType: ok ? undefined : 'comprehension',
        missedWords: ok ? undefined : [v.hanzi],
        itemId: v.id,
        sampleZh: v.hanzi,
      })
    );

    setFeedback({
      isOk: ok,
      title: ok
        ? isEn
          ? 'Correct word!'
          : 'Vocabolo corretto!'
        : `${isEn ? 'Correct meaning' : 'Risposta esatta'}: ${v.meaning}`,
      zh: v.exampleHanzi,
      py: v.examplePinyin,
      it: v.exampleIt,
      note: v.trapNote,
    });
    if (autoAudio) speakSingleText(v.hanzi, 0.94 * audioSpeed);
  };

  const handleSentenceOrDictationVerify = () => {
    if (
      resolved ||
      !current ||
      (current.kind !== 'sentence' && current.kind !== 'dictation') ||
      sbAnswer.length === 0
    ) {
      return;
    }

    stopAudio(() => {
      setIsSpeaking(false);
      setListeningPhase(null);
    });
    setResolved(true);

    const userTokens = sbAnswer.map((t) => t.text);

    if (current.kind === 'dictation') {
      const d = current.dictation;
      const diff = analyzeTokenDiff(d.tokens, userTokens, d.distractorTokens, d.tokenPinyins);
      const ok = diff.isExact;
      setSbStatus(ok ? 'ok' : 'err');
      if (ok) setCorrectCount((c) => c + 1);

      recordDiag(
        createDiagnosticEvent({
          level,
          source: 'dictation',
          isCorrect: ok,
          topic: detectTopicFromText(
            diff.missedWords.length > 0 ? diff.missedWords.join('') + d.hanzi : d.hanzi
          ),
          mistakeType: diff.mistakeType,
          missedWords: diff.missedWords,
          wrongWords: diff.extraWords,
          itemId: d.id,
          sampleZh: d.hanzi,
        })
      );

      setFeedback({
        isOk: ok,
        title: ok
          ? isEn
            ? 'Exact 2x dictation!'
            : 'Dettato 2x perfetto!'
          : isEn
          ? diff.summaryEn
          : diff.summaryIt,
        zh: d.hanzi,
        py: d.pinyin,
        it: isEn ? d.meaningEn : d.meaningIt,
        note: isEn ? d.tipEn : d.tipIt,
      });
      return;
    }

    const v = current.vocab;
    const diff = analyzeTokenDiff(v.sentenceTokens, userTokens, v.distractors || []);
    const ok = diff.isExact;
    setSbStatus(ok ? 'ok' : 'err');
    if (ok) setCorrectCount((c) => c + 1);
    onRecordResult(v.id, ok, 'sentence');

    recordDiag(
      createDiagnosticEvent({
        level,
        source: 'challenge',
        isCorrect: ok,
        topic: detectTopicFromText(
          diff.missedWords.length > 0
            ? diff.missedWords.join('') + v.exampleHanzi
            : v.exampleHanzi,
          v.category
        ),
        mistakeType: diff.mistakeType,
        missedWords: diff.missedWords,
        wrongWords: diff.extraWords,
        itemId: v.id,
        sampleZh: v.exampleHanzi,
      })
    );

    const fullZh = v.sentenceTokens.join('');
    setFeedback({
      isOk: ok,
      title: ok
        ? isEn
          ? 'Sentence built accurately!'
          : 'Frase costruita correttamente!'
        : isEn
        ? diff.summaryEn
        : diff.summaryIt,
      zh: fullZh,
      py: v.sentencePinyin,
      it: v.sentenceIt,
      note: v.trapNote,
    });
    if (autoAudio) speakSingleText(fullZh, 0.92 * audioSpeed);
  };

  const handleAdvance = () => {
    if (stepIdx + 1 >= items.length) {
      stopAudio(() => {
        setIsSpeaking(false);
        setListeningPhase(null);
      });
      setFinished(true);
      onCompleteChallenge(correctCount, items.length);
    } else {
      setStepIdx((prev) => prev + 1);
    }
  };

  const diagnosticReport = useMemo(
    () =>
      buildDiagnosticReport({
        level,
        sessionEvents,
        historyEvents: diagnosticHistory,
      }),
    [level, sessionEvents, diagnosticHistory]
  );

  const focusedReviewItems = useMemo(
    () =>
      buildFocusedReviewRound({
        level,
        report: diagnosticReport,
        sessionEvents,
        historyEvents: diagnosticHistory,
        dictationBank,
        examBank,
        vocabList: allVocab,
        trapPairs,
        targetSize: diagnosticReport.weaknesses.length >= 2 ? 4 : 3,
      }),
    [
      level,
      diagnosticReport,
      sessionEvents,
      diagnosticHistory,
      dictationBank,
      examBank,
      allVocab,
      trapPairs,
    ]
  );

  const pinyinVisible = showPinyin || resolved;
  const blindRevealed = !blindMode || resolved;

  if (finished && focusedReviewActive) {
    return (
      <FocusedReviewView
        level={level}
        lang={lang}
        items={focusedReviewItems}
        allVocab={allVocab}
        audioSpeed={audioSpeed}
        toneColors={toneColors}
        showPinyin={showPinyin}
        showHanzi={showHanzi}
        focusTitle={isEn ? diagnosticReport.recommendedFocusEn : diagnosticReport.recommendedFocusIt}
        onRecordEvent={onRecordDiagnosticEvent}
        onBackDashboard={onBackDashboard}
        onStartNewSprint={onRestartChallenge}
      />
    );
  }

  if (finished) {
    const pct = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;
    const elapsedSec = Math.max(1, 5 * 60 - secondsLeft);
    return (
      <div className="w-full max-w-[740px] py-3 text-center flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-[6px] bg-[var(--gold-light)] text-[var(--gold)] border border-[#E8D2AC]">
          <Trophy className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
            {isEn ? '5-Minute Daily Sprint Complete!' : 'Sfida Rapida da 5 Minuti Completata!'}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {isEn
              ? 'Mixed adaptive sprint completed (Listening, 2x Dictation, Vocab SRS, Sentences & Reading).'
              : 'Hai completato lo sprint misto di oggi (Ascolto, Dettato 2x, Vocaboli SRS, Frasi e Lettura).'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full">
          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-[11px] font-bold text-[var(--muted)]">
              {isEn ? 'Accuracy' : 'Precisione'}
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--forest-green)]">
              {correctCount}/{items.length}
            </div>
            <div className="text-xs font-bold text-[var(--muted)] tabular-nums">{pct}%</div>
          </div>

          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-[11px] font-bold text-[var(--muted)]">
              {isEn ? 'Time' : 'Tempo'}
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--slate-teal-dark)]">
              {formatClock(elapsedSec)}
            </div>
            <div className="text-xs font-bold text-[var(--muted)]">
              {isEn ? 'of 05:00' : 'su 05:00'}
            </div>
          </div>

          <div className="rounded-[4px] border border-[var(--border)] bg-[var(--gold-light)] p-3.5">
            <div className="text-[11px] font-bold text-[#7C4F0E]">
              {isEn ? 'Daily Streak' : 'Serie Giornaliera'}
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--gold)] flex items-center justify-center gap-1">
              <Flame className="h-5 w-5" />
              <span>{dailyStreak}</span>
            </div>
            <div className="text-xs font-bold text-[#7C4F0E]">
              {isEn ? 'days in a row' : 'giorni consecutivi'}
            </div>
          </div>
        </div>

        {/* Strengths & Weaknesses Diagnostic + Zero-Error Final Focus CTA */}
        <SprintDiagnosticCard
          report={diagnosticReport}
          lang={lang}
          toneColors={toneColors}
          reviewCount={focusedReviewItems.length}
          variant="full"
          highlightReady
          onStartFocusedReview={() => setFocusedReviewActive(true)}
        />

        <div className="mt-1 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={onRestartChallenge}
            className="min-h-[42px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'New 5-Min Sprint' : 'Nuova Sfida 5 Minuti'}</span>
          </button>
          <button
            type="button"
            onClick={onReviewErrors}
            className="min-h-[42px] rounded-[4px] border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white cursor-pointer"
          >
            {isEn ? 'All Saved Mistakes' : 'Tutti gli Errori Salvati'}
          </button>
          <button
            type="button"
            onClick={onBackDashboard}
            className="min-h-[42px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
          >
            {isEn ? 'Back to Dashboard' : 'Torna alla Dashboard'}
          </button>
        </div>

        <div className="w-full">
          <UpdatesSignupBox
            lang={lang}
            sourceScreen="challenge_5m_end"
            connectedEmail={connectedEmail}
            onSubscribed={onSubscribed}
          />
        </div>
      </div>
    );
  }

  if (!current) return null;

  const lvlLabel = level.toUpperCase();
  const stepLabel =
    current.kind === 'listen'
      ? isEn
        ? `${lvlLabel} Listening`
        : `Ascolto ${lvlLabel}`
      : current.kind === 'dictation'
      ? isEn
        ? '2x Audio Dictation'
        : 'Dettato 2x'
      : current.kind === 'read'
      ? isEn
        ? `${lvlLabel} Reading`
        : `Lettura ${lvlLabel}`
      : current.kind === 'quiz'
      ? isEn
        ? 'Vocab / SRS'
        : 'Vocabolo / SRS'
      : isEn
      ? 'Build Sentence'
      : 'Componi Frase';

  return (
    <div className="w-full max-w-[780px] flex flex-col items-center gap-4">
      {/* Challenge top progress strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--ink)]">
          <span>{isEn ? '5-Min Daily Sprint' : 'Sfida Rapida 5 Minuti'}</span>
          <span className="text-[var(--muted)]">·</span>
          <span className="text-[var(--slate-teal-dark)]">{stepLabel}</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
          <span className="text-[var(--forest-green)]">
            {isEn ? 'Correct' : 'Corrette'}: {correctCount}/{stepIdx + (resolved ? 1 : 0)}
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              secondsLeft <= 45 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>{formatClock(secondsLeft)}</span>
          </span>
        </div>
      </div>

      {/* Step 10-slot segmented bar */}
      <div className="w-full grid grid-cols-10 gap-1.5">
        {items.map((it, idx) => (
          <div
            key={it.uid}
            className={`h-2 rounded-full transition-colors ${
              idx < stepIdx
                ? 'bg-[var(--forest-green)]'
                : idx === stepIdx
                ? 'bg-[var(--hsk-red)]'
                : 'bg-[#E2DACD]'
            }`}
          />
        ))}
      </div>

      {/* EXERCISE BODY: LISTEN / READ */}
      {(current.kind === 'listen' || current.kind === 'read') && (
        <div className="w-full flex flex-col items-center">
          <div className="exam-stim-card">
            {current.kind === 'listen' ? (
              <div>
                <div className="listen-controls-row">
                  <button
                    type="button"
                    onClick={() =>
                      playExamListening2x(
                        current.question.segments,
                        0.92 * audioSpeed,
                        2,
                        setIsSpeaking,
                        {
                          questionNum: current.question.num,
                          subPart: current.question.subPart,
                          onPhaseChange: setListeningPhase,
                        }
                      )
                    }
                    className={`btn-play-2x ${isSpeaking ? 'speaking' : ''}`}
                  >
                    <Volume2 className="h-4 w-4" />
                    <span className="tabular-nums">
                      {listeningPhase
                        ? `${isEn ? 'Pass' : 'Passata'} ${listeningPhase.pass}/${listeningPhase.totalPasses}`
                        : isEn
                        ? 'Listen 2x'
                        : 'Ascolta 2x'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      playExamListening2x(current.question.segments, 0.66, 1, setIsSpeaking, {
                        subPart: current.question.subPart,
                        onPhaseChange: setListeningPhase,
                      })
                    }
                    className="btn-slow"
                  >
                    {isEn ? 'Slow 0.7x' : 'Lento 0.7x'}
                  </button>
                </div>
                <div className="blind-script-box">
                  {!blindRevealed ? (
                    <div className="blind-mask">
                      <Headphones className="h-4 w-4 shrink-0" />
                      <span>
                        {current.question.visualPrompt?.layout === 'match5'
                          ? isEn
                            ? 'Listen to the dialogue and match the right picture (A–E)'
                            : 'Ascolta il dialogo e abbina l’immagine corretta (A–E)'
                          : current.question.visualPrompt?.layout === 'grid3'
                          ? isEn
                            ? 'Listen and choose the right picture (A, B or C)'
                            : 'Ascolta l’audio e scegli l’immagine corretta (A, B o C)'
                          : isEn
                          ? 'Listen and choose the exact answer (Blind Mode ON)'
                          : 'Ascolta e scegli la risposta esatta (Modalità Cieca ON)'}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div className="script-py-main">
                        <PinyinText
                          text={
                            current.question.scriptPinyin ||
                            hanziToPinyin(current.question.scriptZh || '')
                          }
                          toneColors={toneColors}
                        />
                      </div>
                      {showHanzi && current.question.scriptZh && (
                        <div className="script-zh-sub">{current.question.scriptZh}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="reading-passage-box">
                {(pinyinVisible || !showHanzi) && (
                  <div className="pinyin-reading-main">
                    <PinyinText
                      text={
                        current.question.passagePy ||
                        hanziToPinyin(current.question.passageZh || '')
                      }
                      toneColors={toneColors}
                    />
                  </div>
                )}
                {showHanzi && current.question.passageZh && (
                  <div className={pinyinVisible ? 'hanzi-reading-sub' : 'hanzi-reading-main'}>
                    {current.question.passageZh}
                  </div>
                )}
                {(current.question.questionPy || current.question.questionZh) && (
                  <div className="reading-question-line">
                    {(pinyinVisible || !showHanzi) && (
                      <div className="text-sm sm:text-base font-bold text-[var(--ink)]">
                        <PinyinText
                          text={
                            current.question.questionPy ||
                            hanziToPinyin(current.question.questionZh || '')
                          }
                          toneColors={toneColors}
                        />
                      </div>
                    )}
                    {showHanzi && current.question.questionZh && (
                      <div
                        className={
                          pinyinVisible
                            ? 'hanzi-text text-xs font-medium text-[var(--muted)] mt-1'
                            : 'hanzi-text'
                        }
                      >
                        {current.question.questionZh}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {current.question.visualPrompt?.format === 'image_choice' ? (
            <ExamImageChoiceGrid
              layout={current.question.visualPrompt.layout}
              options={examOpts.filter(
                (o): o is typeof o & ExamImageChoiceItem => Boolean(o.sceneId)
              )}
              resolved={resolved}
              selectedIdx={selectedExamIdx}
              lang={lang}
              toneColors={toneColors}
              onSelect={handleExamPick}
            />
          ) : (
            <div className="exam-options-grid">
              {examOpts.map((opt, idx) => {
                const letters = ['A', 'B', 'C'];
                let cls = '';
                let badge = letters[idx];
                if (resolved) {
                  if (opt.isCorrect) {
                    cls = 'correct';
                    badge = '✓';
                  } else if (selectedExamIdx === idx) {
                    cls = 'wrong';
                    badge = '✗';
                  } else {
                    cls = 'dimmed';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={resolved}
                    onClick={() => handleExamPick(idx)}
                    className={`exam-opt-btn ${cls}`}
                  >
                    <span className="opt-letter">{badge}</span>
                    <div className="opt-content">
                      <span
                        className="opt-py"
                        style={{
                          fontSize: resolved ? '0.88rem' : '1.02rem',
                          fontWeight: 800,
                          color: 'var(--ink)',
                        }}
                      >
                        <PinyinText text={opt.py || ''} toneColors={toneColors} />
                      </span>
                      {resolved && (
                        <>
                          {showHanzi && opt.zh && (
                            <span className="hanzi-text text-xs font-medium text-[var(--muted)]">
                              {opt.zh}
                            </span>
                          )}
                          <span className="opt-it">{isEn ? opt.en || opt.it : opt.it}</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* EXERCISE BODY: VOCAB QUIZ */}
      {current.kind === 'quiz' && (
        <div className="w-full flex flex-col items-center">
          {(pinyinVisible || !showHanzi) && (
            <div className="pinyin-hero">
              <PinyinText text={current.vocab.pinyin} toneColors={toneColors} />
            </div>
          )}
          {showHanzi && (
            <div className={pinyinVisible ? 'hanzi-sub-hero' : 'hanzi-hero'}>
              {current.vocab.hanzi}
            </div>
          )}
          <div className="audio-row">
            <button
              type="button"
              onClick={() => speakSingleText(current.vocab.hanzi, 0.94 * audioSpeed)}
              className="btn-audio"
            >
              {isEn ? 'Listen' : 'Ascolta'}
            </button>
            <button
              type="button"
              onClick={() => speakSingleText(current.vocab.hanzi, 0.66)}
              className="btn-audio-slow"
            >
              0.7x
            </button>
          </div>
          <div className="mc-grid">
            {quizOpts.map((opt, idx) => {
              let cls = '';
              let badge = String(idx + 1);
              if (resolved) {
                if (opt.id === current.vocab.id) {
                  cls = 'correct';
                  badge = '✓';
                } else if (selectedQuizId === opt.id) {
                  cls = 'wrong';
                  badge = '✗';
                } else {
                  cls = 'dimmed';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={resolved}
                  onClick={() => handleQuizPick(opt)}
                  className={`mc-option ${cls}`}
                >
                  <span className="mc-num">{badge}</span>
                  <span>{opt.meaning}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* EXERCISE BODY: DICTATION 2x OR SENTENCE BUILDER */}
      {(current.kind === 'dictation' || current.kind === 'sentence') && (
        <div className="sb-wrapper">
          {current.kind === 'dictation' ? (
            <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 rounded-[4px] text-white flex items-center justify-center shrink-0 ${
                    isSpeaking ? 'bg-[var(--hsk-red)]' : 'bg-[var(--slate-teal)]'
                  }`}
                >
                  <Headphones className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
                    <span>
                      {isEn
                        ? '2x Audio Dictation · Rebuild in order'
                        : 'Dettato 2x · Ascolta e ricostruisci la frase'}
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
                    {isEn
                      ? 'Plays 2 passes automatically (Male → Female).'
                      : 'Legge 2 volte in automatico (voce maschile → femminile).'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    playExamListening2x(
                      [{ role: 'm', text: current.dictation.hanzi }],
                      0.94 * audioSpeed,
                      2,
                      setIsSpeaking,
                      { onPhaseChange: setListeningPhase }
                    )
                  }
                  className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap ${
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
                  onClick={() => {
                    setListeningPhase(null);
                    speakSingleText(current.dictation.hanzi, 0.68);
                  }}
                  className="min-h-[42px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
                >
                  {isEn ? 'Slow 0.7x' : 'Lento 0.7x'}
                </button>
              </div>
            </div>
          ) : (
            <div className="sb-prompt-box">
              <div className="sb-prompt-label">
                {isEn ? 'Build the Chinese sentence' : 'Costruisci la frase in cinese'}
              </div>
              <div className="sb-prompt-it">{current.vocab.sentenceIt}</div>
              <div className="sb-grammar-hint">
                {isEn ? 'Keyword' : 'Parola chiave'}: {current.vocab.pinyin}
                {showHanzi ? ` (${current.vocab.hanzi})` : ''} — {current.vocab.meaning}
              </div>
            </div>
          )}

          <div
            className={`sb-answer-area ${
              sbStatus === 'ok'
                ? 'validated-ok'
                : sbStatus === 'err'
                ? 'validated-err'
                : sbAnswer.length > 0
                ? 'has-tiles'
                : ''
            }`}
          >
            {sbAnswer.length === 0 ? (
              <span className="sb-placeholder">
                {isEn
                  ? 'Tap the word tiles below in order…'
                  : 'Clicca le tessere qui sotto nell’ordine giusto…'}
              </span>
            ) : (
              sbAnswer.map((tile, ansIdx) => (
                <button
                  key={`${tile.uid}_${ansIdx}`}
                  type="button"
                  disabled={resolved}
                  onClick={() => {
                    if (resolved) return;
                    setSbBank((prev) =>
                      prev.map((t, i) => (i === tile.bankIdx ? { ...t, used: false } : t))
                    );
                    setSbAnswer((prev) => prev.filter((_, i) => i !== ansIdx));
                  }}
                  className="word-tile in-answer"
                >
                  {(current.kind === 'dictation' || pinyinVisible || !showHanzi) && (
                    <span className="tile-py-main">
                      <PinyinText
                        text={tile.py || hanziToPinyin(tile.text)}
                        toneColors={toneColors}
                      />
                    </span>
                  )}
                  {showHanzi && (
                    <span
                      className={
                        current.kind === 'dictation' || pinyinVisible
                          ? 'tile-hanzi-sub'
                          : 'tile-hanzi'
                      }
                    >
                      {tile.text}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="sb-bank-area">
            {sbBank.map((tile, bankIdx) => (
              <button
                key={tile.uid}
                type="button"
                disabled={resolved || tile.used}
                onClick={() => {
                  if (resolved || tile.used) return;
                  setSbBank((prev) =>
                    prev.map((t, i) => (i === bankIdx ? { ...t, used: true } : t))
                  );
                  setSbAnswer((prev) => [
                    ...prev,
                    { uid: tile.uid, text: tile.text, py: tile.py, bankIdx },
                  ]);
                  if (autoAudio && current.kind === 'sentence') {
                    speakSingleText(tile.text, 0.96 * audioSpeed);
                  }
                }}
                className={`word-tile ${tile.used ? 'used-ghost' : ''}`}
              >
                {(current.kind === 'dictation' || pinyinVisible || !showHanzi) && (
                  <span className="tile-py-main">
                    <PinyinText
                      text={tile.py || hanziToPinyin(tile.text)}
                      toneColors={toneColors}
                    />
                  </span>
                )}
                {showHanzi && (
                  <span
                    className={
                      current.kind === 'dictation' || pinyinVisible
                        ? 'tile-hanzi-sub'
                        : 'tile-hanzi'
                    }
                  >
                    {tile.text}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="sb-actions">
            <button
              type="button"
              disabled={resolved}
              onClick={() => {
                setSbBank((prev) => prev.map((t) => ({ ...t, used: false })));
                setSbAnswer([]);
              }}
              className="btn-clear"
            >
              ↺ {isEn ? 'Clear' : 'Svuota'}
            </button>
            <button
              type="button"
              disabled={resolved || sbAnswer.length === 0}
              onClick={handleSentenceOrDictationVerify}
              className="btn-check"
            >
              ✓ {current.kind === 'dictation' ? (isEn ? 'Check Dictation' : 'Verifica Dettato') : isEn ? 'Check Sentence' : 'Verifica Frase'}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className={`feedback-box ${feedback.isOk ? 'ok' : 'err'}`}>
          <div className="feedback-header">
            <div className="feedback-title">
              {feedback.isOk ? '✓ ' : '✗ '}
              {feedback.title}
            </div>
          </div>
          <div className="example-card">
            <div className="example-py-main">
              <PinyinText
                text={feedback.py || hanziToPinyin(feedback.zh)}
                toneColors={toneColors}
              />
            </div>
            {showHanzi && feedback.zh && <div className="example-zh-sub">{feedback.zh}</div>}
            <div className="example-it">{feedback.it}</div>
          </div>
          {feedback.note && (
            <div className="trap-note">
              <PinyinProse text={feedback.note} toneColors={toneColors} showHanzi={showHanzi} />
            </div>
          )}
        </div>
      )}

      {resolved && (
        <div className="w-full flex justify-end pt-2">
          <button type="button" onClick={handleAdvance} className="btn-next">
            <span>
              {stepIdx + 1 >= items.length
                ? isEn
                  ? 'See Sprint Analysis'
                  : 'Vedi Analisi & Punti Deboli'
                : isEn
                ? 'Next Exercise'
                : 'Prossimo Esercizio'}
            </span>
            <span>→</span>
          </button>
        </div>
      )}
    </div>
  );
};
