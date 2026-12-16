import React, { useEffect, useMemo, useState } from 'react';
import { Flame, RotateCcw, Timer, Trophy, Volume2 } from 'lucide-react';
import type { AppLanguage, ExamOption, VocabItem } from '../types';
import type { ChallengeItem } from '../utils/challengeBuilder';
import { getTokenPinyin } from '../data/vocabData';
import { playExamListening2x, speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { ExamImageChoiceGrid, type ExamImageChoiceItem } from './ExamSceneIllustration';
import { UpdatesSignupBox } from './UpdatesSignupBox';

interface FiveMinuteChallengeViewProps {
  items: ChallengeItem[];
  allVocab: VocabItem[];
  autoAudio: boolean;
  blindMode: boolean;
  showPinyin: boolean;
  toneColors: boolean;
  dailyStreak: number;
  lang?: AppLanguage;
  connectedEmail?: string | null;
  onSubscribed?: (email: string) => void;
  onRecordResult: (itemId: string, isCorrect: boolean, kind: 'exam' | 'quiz' | 'sentence') => void;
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
  items,
  allVocab,
  autoAudio,
  blindMode,
  showPinyin,
  toneColors,
  dailyStreak,
  lang = 'it',
  connectedEmail = null,
  onSubscribed,
  onRecordResult,
  onCompleteChallenge,
  onRestartChallenge,
  onReviewErrors,
  onBackDashboard,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [finished, setFinished] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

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
    setCorrectCount(0);
  }, [batchSignature]);

  // 5-minute countdown
  useEffect(() => {
    if (finished || items.length === 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, items.length]);

  // Prepare each step
  useEffect(() => {
    stopAudio(() => setIsSpeaking(false));
    setResolved(false);
    setFeedback(null);
    setSelectedExamIdx(null);
    setSelectedQuizId(null);
    setSbStatus('idle');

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
            playExamListening2x(segs, 0.92, 2, setIsSpeaking, {
              questionNum: q.num,
              subPart: q.subPart,
            }),
          160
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
        const tid = window.setTimeout(() => speakSingleText(v.hanzi, 0.94), 160);
        return () => window.clearTimeout(tid);
      }
    } else if (current.kind === 'sentence') {
      const v = current.vocab;
      const clean = v.sentenceTokens.filter((t) => !['，', '。', '？', '！'].includes(t));
      const dist = (v.distractors || []).filter((d) => !clean.includes(d));
      const combined = shuffle([...clean, ...dist]);
      setSbBank(combined.map((text, idx) => ({ uid: idx, text, py: getTokenPinyin(text), used: false })));
      setSbAnswer([]);
    }
  }, [current, finished, allVocab, autoAudio]);

  const handleExamPick = (idx: number) => {
    if (resolved || !current || (current.kind !== 'listen' && current.kind !== 'read')) return;
    const chosen = examOpts[idx];
    if (!chosen) return;
    setResolved(true);
    setSelectedExamIdx(idx);
    stopAudio(() => setIsSpeaking(false));

    const q = current.question;
    if (chosen.isCorrect) setCorrectCount((c) => c + 1);
    onRecordResult(q.id, chosen.isCorrect, 'exam');

    const correctIdx = examOpts.findIndex((o) => o.isCorrect);
    const correctOpt = correctIdx >= 0 ? examOpts[correctIdx] : undefined;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const correctLetter = correctIdx >= 0 ? letters[correctIdx] || '' : '';
    setFeedback({
      isOk: chosen.isCorrect,
      title: chosen.isCorrect
        ? 'Risposta esatta!'
        : `Risposta corretta: ${correctLetter ? `${correctLetter} · ` : ''}${
            correctOpt?.py
              ? `${correctOpt.py}${correctOpt.zh ? ` · ${correctOpt.zh}` : ''} (${correctOpt.it})`
              : correctOpt?.zh
              ? `${correctOpt.zh} (${correctOpt.it})`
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

    setFeedback({
      isOk: ok,
      title: ok ? 'Vocabolo corretto!' : `Risposta esatta: ${v.meaning}`,
      zh: v.exampleHanzi,
      py: v.examplePinyin,
      it: v.exampleIt,
      note: v.trapNote,
    });
    if (autoAudio) speakSingleText(v.hanzi, 0.94);
  };

  const handleSentenceVerify = () => {
    if (resolved || !current || current.kind !== 'sentence' || sbAnswer.length === 0) return;
    const v = current.vocab;
    setResolved(true);
    const expected = v.sentenceTokens.filter((t) => !['，', '。', '？', '！'].includes(t)).join('');
    const user = sbAnswer.map((t) => t.text).join('');
    const ok = user === expected;
    setSbStatus(ok ? 'ok' : 'err');
    if (ok) setCorrectCount((c) => c + 1);
    onRecordResult(v.id, ok, 'sentence');

    const fullZh = v.sentenceTokens.join('');
    setFeedback({
      isOk: ok,
      title: ok ? 'Frase costruita correttamente!' : `Frase corretta: ${fullZh}`,
      zh: fullZh,
      py: v.sentencePinyin,
      it: v.sentenceIt,
      note: v.trapNote,
    });
    if (autoAudio) speakSingleText(fullZh, 0.92);
  };

  const handleAdvance = () => {
    if (stepIdx + 1 >= items.length) {
      stopAudio(() => setIsSpeaking(false));
      setFinished(true);
      onCompleteChallenge(correctCount, items.length);
    } else {
      setStepIdx((prev) => prev + 1);
    }
  };

  const pinyinVisible = showPinyin || resolved;
  const blindRevealed = !blindMode || resolved;

  if (finished) {
    const pct = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;
    const elapsedSec = Math.max(1, 5 * 60 - secondsLeft);
    return (
      <div className="w-full max-w-[680px] py-4 text-center flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-light)] text-[var(--gold)] border border-[#E8D2AC]">
          <Trophy className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
            Sfida Rapida da 5 Minuti Completata!
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Hai completato la sessione mista adattiva di oggi (Ascolto, Vocaboli SRS, Frasi e
            Lettura).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[var(--muted)]">Precisione</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--forest-green)]">
              {correctCount}/{items.length}
            </div>
            <div className="text-xs font-bold text-[var(--muted)] tabular-nums">{pct}%</div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[var(--muted)]">Tempo</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--slate-teal-dark)]">
              {formatClock(elapsedSec)}
            </div>
            <div className="text-xs font-bold text-[var(--muted)]">su 05:00</div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--gold-light)] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#7C4F0E]">Serie Giornaliera</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--gold)] flex items-center justify-center gap-1">
              <Flame className="h-5 w-5" />
              <span>{dailyStreak}</span>
            </div>
            <div className="text-xs font-bold text-[#7C4F0E]">giorni consecutivi</div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={onRestartChallenge}
            className="rounded-xl bg-[var(--hsk-red)] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--hsk-red-dark)] cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Nuova Sfida 5 Minuti</span>
          </button>
          <button
            type="button"
            onClick={onReviewErrors}
            className="rounded-xl border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2.5 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white cursor-pointer"
          >
            Ripassa gli Errori
          </button>
          <button
            type="button"
            onClick={onBackDashboard}
            className="rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
          >
            Torna alla Dashboard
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

  const stepLabel =
    current.kind === 'listen'
      ? 'Ascolto HSK 1'
      : current.kind === 'read'
      ? 'Lettura HSK 1'
      : current.kind === 'quiz'
      ? 'Vocabolo / SRS'
      : 'Componi Frase';

  return (
    <div className="w-full max-w-[780px] flex flex-col items-center gap-4">
      {/* Challenge top progress strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--ink)]">
          <span>⚡ Sfida Rapida 5 Minuti</span>
          <span className="text-[var(--muted)]">·</span>
          <span className="text-[var(--slate-teal-dark)]">{stepLabel}</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
          <span className="text-[var(--forest-green)]">
            Corrette: {correctCount}/{stepIdx + (resolved ? 1 : 0)}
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

      {/* EXERCISE BODY */}
      {(current.kind === 'listen' || current.kind === 'read') && (
        <div className="w-full flex flex-col items-center">
          <div className="exam-stim-card">
            {current.kind === 'listen' ? (
              <div>
                <div className="listen-controls-row">
                  <button
                    type="button"
                    onClick={() =>
                      playExamListening2x(current.question.segments, 0.92, 2, setIsSpeaking, {
                        questionNum: current.question.num,
                        subPart: current.question.subPart,
                      })
                    }
                    className={`btn-play-2x ${isSpeaking ? 'speaking' : ''}`}
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Ascolta 2x</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      playExamListening2x(current.question.segments, 0.66, 1, setIsSpeaking, {
                        subPart: current.question.subPart,
                      })
                    }
                    className="btn-slow"
                  >
                    🐢 Lento (0.7x)
                  </button>
                </div>
                <div className="blind-script-box">
                  {!blindRevealed ? (
                    <div className="blind-mask">
                      <span>🎧</span>
                      <span>
                        {current.question.visualPrompt?.layout === 'match5'
                          ? 'Ascolta il dialogo e abbina l’immagine corretta (A–E)'
                          : current.question.visualPrompt?.layout === 'grid3'
                          ? 'Ascolta l’audio e scegli l’immagine corretta (A, B o C)'
                          : 'Ascolta e scegli la risposta esatta (Modalità Cieca ON)'}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div className="script-zh">{current.question.scriptZh}</div>
                      <div className="script-py">
                        <PinyinText
                          text={current.question.scriptPinyin || ''}
                          toneColors={toneColors}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="reading-passage-box">
                <div className="hanzi-reading-main">{current.question.passageZh}</div>
                {pinyinVisible && (
                  <div className="script-py mt-1">
                    <PinyinText
                      text={current.question.passagePy || ''}
                      toneColors={toneColors}
                    />
                  </div>
                )}
                {current.question.questionZh && (
                  <div className="reading-question-line">
                    <div>{current.question.questionZh}</div>
                    {pinyinVisible && current.question.questionPy && (
                      <div className="text-xs font-extrabold text-[var(--slate-teal-dark)] mt-1">
                        <PinyinText text={current.question.questionPy} toneColors={toneColors} />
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
              lang="it"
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
                          {opt.zh && <span className="opt-zh text-sm">{opt.zh}</span>}
                          <span className="opt-it">{opt.it}</span>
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

      {current.kind === 'quiz' && (
        <div className="w-full flex flex-col items-center">
          <div className="hanzi-hero">{current.vocab.hanzi}</div>
          <div className={`pinyin-bar ${pinyinVisible ? '' : 'hidden-py'}`}>
            <span className="py-main">
              <PinyinText text={current.vocab.pinyin} toneColors={toneColors} />
            </span>
          </div>
          <div className="audio-row">
            <button
              type="button"
              onClick={() => speakSingleText(current.vocab.hanzi, 0.94)}
              className="btn-audio"
            >
              🔊 Ascolta
            </button>
            <button
              type="button"
              onClick={() => speakSingleText(current.vocab.hanzi, 0.66)}
              className="btn-audio-slow"
            >
              🐢 0.7x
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

      {current.kind === 'sentence' && (
        <div className="sb-wrapper">
          <div className="sb-prompt-box">
            <div className="sb-prompt-label">Costruisci la frase in cinese</div>
            <div className="sb-prompt-it">{current.vocab.sentenceIt}</div>
            <div className="sb-grammar-hint">
              Parola chiave: {current.vocab.pinyin} ({current.vocab.hanzi}) — {current.vocab.meaning}
            </div>
          </div>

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
              <span className="sb-placeholder">Clicca le tessere qui sotto nell’ordine giusto…</span>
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
                  <span className="tile-hanzi">{tile.text}</span>
                  {pinyinVisible && (
                    <span className="tile-py">
                      <PinyinText text={tile.py} toneColors={toneColors} />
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
                  setSbBank((prev) => prev.map((t, i) => (i === bankIdx ? { ...t, used: true } : t)));
                  setSbAnswer((prev) => [
                    ...prev,
                    { uid: tile.uid, text: tile.text, py: tile.py, bankIdx },
                  ]);
                  if (autoAudio) speakSingleText(tile.text, 0.96);
                }}
                className={`word-tile ${tile.used ? 'used-ghost' : ''}`}
              >
                <span className="tile-hanzi">{tile.text}</span>
                {pinyinVisible && (
                  <span className="tile-py">
                    <PinyinText text={tile.py} toneColors={toneColors} />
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
              ↺ Svuota
            </button>
            <button
              type="button"
              disabled={resolved || sbAnswer.length === 0}
              onClick={handleSentenceVerify}
              className="btn-check"
            >
              ✓ Verifica Frase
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
            <div className="example-py">
              <PinyinText text={feedback.py} toneColors={toneColors} />
            </div>
            <div className="example-zh">{feedback.zh}</div>
            <div className="example-it">{feedback.it}</div>
          </div>
          {feedback.note && <div className="trap-note">💡 {feedback.note}</div>}
        </div>
      )}

      {resolved && (
        <div className="w-full flex justify-end pt-2">
          <button type="button" onClick={handleAdvance} className="btn-next">
            <span>{stepIdx + 1 >= items.length ? 'Vedi Riepilogo Sfida' : 'Prossimo Esercizio'}</span>
            <span>→</span>
          </button>
        </div>
      )}
    </div>
  );
};
