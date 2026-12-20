import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Play,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed } from '../types';
import {
  CLASSIFIER_SPRINT_BANK,
  type CashRegisterChallenge,
  type ClassifierSprintChallenge,
  type ClockSprintChallenge,
  NonRepeatingBag,
  SYNTAX_TRAIN_ORDERS,
  SYNTAX_TRAIN_SLOTS,
  type SyntaxOrderItem,
  type SyntaxSlotItem,
  type SyntaxTrainItem,
  generateCashRegisterChallenge,
  generateClockSprintChallenge,
  shuffleCopy,
} from '../data/arcadeData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { playArcadeHit, playArcadeMiss } from '../utils/arcadeAudioFx';
import type {
  ArcadeGameResult,
  ArcadeMistakeDetail,
} from './ArcadeGamesPart1';

interface SharedGameProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi: boolean;
  sfxEnabled: boolean;
  onFinish: (result: ArcadeGameResult) => void;
  onExit: () => void;
}

function addUniqueMistake(
  list: ArcadeMistakeDetail[],
  entry: ArcadeMistakeDetail
): ArcadeMistakeDetail[] {
  const key = `${entry.pinyin}|${entry.hanzi || ''}`.toLowerCase();
  if (list.some((m) => `${m.pinyin}|${m.hanzi || ''}`.toLowerCase() === key)) {
    return list;
  }
  return [...list, entry];
}

// ============================================================================
// GAME 4: TRENO DELLA SINTASSI (Grammatica & Ordine Frase HSK 1)
// ============================================================================

type SyntaxTrainMode = 'mixed' | 'slot' | 'order';

export const SyntaxTrainGame: React.FC<SharedGameProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi,
  sfxEnabled,
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';
  const [phase, setPhase] = useState<'ready' | 'playing'>('ready');
  const [mode, setMode] = useState<SyntaxTrainMode>('mixed');

  const totalRounds = 12;
  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const [currentItem, setCurrentItem] = useState<SyntaxTrainItem | null>(null);
  // Slot sub-state
  const [pickedSlotIdx, setPickedSlotIdx] = useState<number | null>(null);
  // Order sub-state (train carriages)
  const [bankCarriages, setBankCarriages] = useState<
    { uid: number; py: string; zh: string; used: boolean }[]
  >([]);
  const [trainCarriages, setTrainCarriages] = useState<
    { uid: number; py: string; zh: string }[]
  >([]);
  const [resolved, setResolved] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [roundTimeLeft, setRoundTimeLeft] = useState(18);

  const slotBagRef = useRef<NonRepeatingBag<SyntaxSlotItem> | null>(null);
  const orderBagRef = useRef<NonRepeatingBag<SyntaxOrderItem> | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const advanceTimerRef = useRef<number | null>(null);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundTimeLeftRef = useRef(18);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundTimeLeftRef.current = roundTimeLeft;

  const prepareRound = useCallback((selectedMode: SyntaxTrainMode, idxNum: number) => {
    const pickKind: 'slot' | 'order' =
      selectedMode === 'mixed' ? (idxNum % 2 === 1 ? 'slot' : 'order') : selectedMode;

    setResolved('idle');
    setPickedSlotIdx(null);
    setTrainCarriages([]);

    if (pickKind === 'slot') {
      const item = slotBagRef.current!.next();
      setCurrentItem(item);
      setBankCarriages([]);
      setRoundTimeLeft(14);
    } else {
      const item = orderBagRef.current!.next();
      setCurrentItem(item);
      // Guarantee shuffled bank is never accidentally already in exact solved order
      let shuffled = shuffleCopy(item.tokens.map((t, i) => ({ uid: i, ...t, used: false })));
      if (shuffled.every((t, i) => t.py === item.tokens[i].py) && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      setBankCarriages(shuffled);
      setRoundTimeLeft(20);
    }
  }, []);

  const startGame = () => {
    stopAudio();
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    slotBagRef.current = new NonRepeatingBag(SYNTAX_TRAIN_SLOTS);
    orderBagRef.current = new NonRepeatingBag(SYNTAX_TRAIN_ORDERS);
    missedTextsRef.current = [];
    mistakesRef.current = [];
    setRoundNum(1);
    roundNumRef.current = 1;
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setMaxCombo(0);
    maxComboRef.current = 0;
    setCorrectCount(0);
    correctRef.current = 0;
    setPhase('playing');
    prepareRound(mode, 1);
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      stopAudio();
    };
  }, []);

  const finalizeRound = useCallback(
    (isOk: boolean, item: SyntaxTrainItem) => {
      setResolved(isOk ? 'correct' : 'wrong');
      speakSingleText(item.fullZh, Math.min(1.0, audioSpeed));

      if (isOk) {
        const nextCombo = comboRef.current + 1;
        const pts = 35 + Math.min(35, nextCombo * 5) + roundTimeLeftRef.current;
        setCombo(nextCombo);
        comboRef.current = nextCombo;
        setMaxCombo((m) => Math.max(m, nextCombo));
        maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
        setScore((s) => s + pts);
        scoreRef.current += pts;
        setCorrectCount((c) => c + 1);
        correctRef.current += 1;
        playArcadeHit(sfxEnabled, nextCombo);
      } else {
        setCombo(0);
        comboRef.current = 0;
        playArcadeMiss(sfxEnabled);
        missedTextsRef.current.push(item.fullZh);
        mistakesRef.current = addUniqueMistake(mistakesRef.current, {
          pinyin: item.fullPy,
          hanzi: item.fullZh,
          meaning: isEn ? item.meaningEn : item.meaningIt,
          tip:
            item.kind === 'slot'
              ? isEn
                ? item.ruleEn
                : item.ruleIt
              : isEn
              ? item.patternEn
              : item.patternIt,
        });
      }
    },
    [audioSpeed, isEn, sfxEnabled]
  );

  const goNextRound = useCallback(() => {
    if (roundNumRef.current >= totalRounds) {
      stopAudio();
      onFinish({
        gameId: 'syntax_train',
        score: scoreRef.current,
        correctCount: correctRef.current,
        totalAttempts: totalRounds,
        maxCombo: maxComboRef.current,
        wavesOrRounds: totalRounds,
        missedTexts: [...missedTextsRef.current],
        mistakes: [...mistakesRef.current],
      });
    } else {
      const next = roundNumRef.current + 1;
      setRoundNum(next);
      roundNumRef.current = next;
      prepareRound(mode, next);
    }
  }, [mode, onFinish, prepareRound, totalRounds]);

  // Countdown per train departure
  useEffect(() => {
    if (phase !== 'playing' || resolved !== 'idle' || !currentItem) return;
    const id = window.setInterval(() => {
      setRoundTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          finalizeRound(false, currentItem);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, resolved, currentItem, finalizeRound]);

  const handlePickSlot = (idx: number) => {
    if (!currentItem || currentItem.kind !== 'slot' || resolved !== 'idle') return;
    setPickedSlotIdx(idx);
    finalizeRound(idx === currentItem.correctIndex, currentItem);
  };

  const handleAddCarriage = (uid: number) => {
    if (!currentItem || currentItem.kind !== 'order' || resolved !== 'idle') return;
    const found = bankCarriages.find((c) => c.uid === uid && !c.used);
    if (!found) return;
    const nextTrain = [...trainCarriages, { uid: found.uid, py: found.py, zh: found.zh }];
    setBankCarriages((prev) => prev.map((c) => (c.uid === uid ? { ...c, used: true } : c)));
    setTrainCarriages(nextTrain);

    // Auto-verify as soon as all carriages are coupled!
    if (nextTrain.length === currentItem.tokens.length) {
      const exact = nextTrain.every((c, i) => c.py === currentItem.tokens[i].py);
      finalizeRound(exact, currentItem);
    }
  };

  const handleRemoveCarriage = (uid: number) => {
    if (resolved !== 'idle') return;
    setTrainCarriages((prev) => prev.filter((c) => c.uid !== uid));
    setBankCarriages((prev) => prev.map((c) => (c.uid === uid ? { ...c, used: false } : c)));
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[var(--muted)]">
          {isEn ? 'Game 04 · Grammar & Word Order' : 'Gioco 04 · Grammatica & Ordine della Frase'}
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[var(--ink)] tracking-tight">
          {isEn ? 'Syntax Train' : 'Treno della Sintassi'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Snap the missing grammar wagon (shì, yǒu, zài, bù/méi, ma, le, de) or couple 4 Pinyin carriages into exact Chinese word order before the train departs. 48 unique HSK 1 challenges.'
            : 'Aggancia il vagone grammaticale mancante (shì, yǒu, zài, bù/méi, ma, le, de) oppure componi il convoglio di 4 vagoni Pinyin nell’ordine cinese esatto prima che parta il treno. 48 sfide HSK 1 originali.'}
        </p>

        <div className="mt-5">
          <div className="text-xs font-semibold text-[var(--muted)] mb-2">
            {isEn ? 'Track mode' : 'Modalità binario'}
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['mixed', isEn ? 'Mixed (Alternating)' : 'Misto (Alternato)'],
                ['slot', isEn ? 'Snap Missing Particle (24)' : 'Aggancia Particella (24)'],
                ['order', isEn ? 'Build the Train (24)' : 'Componi il Convoglio (24)'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === id
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start 12-Train Run' : 'Avvia 12 Convogli'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Back to Arcade' : 'Torna alla Sala Giochi'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[6px] border border-[var(--border)] bg-white p-4 sm:p-6">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <div className="font-bold text-[var(--ink)]">
            {isEn ? `Train ${roundNum}/${totalRounds}` : `Treno ${roundNum}/${totalRounds}`}
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Departure' : 'Partenza'} </span>
            <span
              className={`font-bold ${
                roundTimeLeft <= 5 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {roundTimeLeft}s
            </span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punti'} </span>
            <span className="font-bold text-[var(--ink)]">{score}</span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">Combo </span>
            <span className="font-bold text-[var(--forest-green)]">{combo}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
        >
          {isEn ? 'Exit' : 'Esci'}
        </button>
      </div>

      {currentItem && (
        <div className="mt-5">
          {/* Prompt Meaning */}
          <div className="text-xs font-semibold text-[var(--muted)]">
            {currentItem.kind === 'slot'
              ? isEn
                ? 'Snap the right particle wagon into the gap'
                : 'Aggancia il vagone grammaticale giusto nello spazio vuoto'
              : isEn
              ? 'Tap the Pinyin carriages in exact Chinese order'
              : 'Tocca i vagoni Pinyin nell’ordine cinese corretto'}
          </div>
          <div className="mt-1 text-lg sm:text-xl font-bold text-[var(--ink)]">
            “{isEn ? currentItem.meaningEn : currentItem.meaningIt}”
          </div>

          {/* SLOT MODE */}
          {currentItem.kind === 'slot' ? (
            <>
              <div className="mt-4 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2 text-xl sm:text-2xl font-bold">
                  {currentItem.beforePy && (
                    <PinyinText text={currentItem.beforePy} toneColors={toneColors} />
                  )}
                  <span
                    className={`inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[4px] border-2 border-dashed text-lg font-extrabold ${
                      resolved === 'correct'
                        ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]'
                        : resolved === 'wrong'
                        ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                        : 'border-[var(--ink)] bg-white text-[var(--muted)]'
                    }`}
                  >
                    {resolved !== 'idle'
                      ? currentItem.options[currentItem.correctIndex].py
                      : '___'}
                  </span>
                  {currentItem.afterPy && (
                    <PinyinText text={currentItem.afterPy} toneColors={toneColors} />
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {currentItem.options.map((opt, idx) => {
                  const isCorrectOpt = idx === currentItem.correctIndex;
                  const isPicked = idx === pickedSlotIdx;
                  let btnCls =
                    'border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] hover:border-[var(--ink)]';
                  if (resolved !== 'idle') {
                    if (isCorrectOpt) {
                      btnCls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    } else if (isPicked) {
                      btnCls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    } else {
                      btnCls = 'border-[var(--border)] bg-white opacity-50';
                    }
                  }
                  return (
                    <button
                      key={`${currentItem.id}_opt_${idx}`}
                      type="button"
                      disabled={resolved !== 'idle'}
                      onClick={() => handlePickSlot(idx)}
                      className={`min-h-[64px] rounded-[6px] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${btnCls}`}
                    >
                      <div className="text-lg font-bold">
                        <PinyinText text={opt.py} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-xs text-[var(--muted)] mt-0.5">
                          {opt.zh}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* ORDER MODE (TRAIN TRACK) */
            <>
              <div className="mt-4 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {isEn ? 'Active train track' : 'Binario del convoglio'} ({trainCarriages.length}/
                    {currentItem.tokens.length})
                  </span>
                  {resolved === 'idle' && trainCarriages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTrainCarriages([]);
                        setBankCarriages((prev) => prev.map((c) => ({ ...c, used: false })));
                      }}
                      className="text-xs font-semibold text-[var(--hsk-red)] hover:underline cursor-pointer"
                    >
                      {isEn ? 'Clear track' : 'Svuota binario'}
                    </button>
                  )}
                </div>

                {/* Connected Carriages Row */}
                <div className="min-h-[66px] flex flex-wrap items-center gap-2 pb-2 border-b-2 border-dashed border-[var(--border-strong)]">
                  {trainCarriages.length === 0 ? (
                    <span className="text-xs text-[var(--muted)] italic">
                      {isEn
                        ? 'Tap carriages below to couple them in order...'
                        : 'Tocca i vagoni qui sotto per agganciarli in ordine...'}
                    </span>
                  ) : (
                    trainCarriages.map((c, idx) => (
                      <React.Fragment key={c.uid}>
                        {idx > 0 && (
                          <span className="text-xs font-bold text-[var(--muted)]" aria-hidden="true">
                            —
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={resolved !== 'idle'}
                          onClick={() => handleRemoveCarriage(c.uid)}
                          className={`min-h-[48px] px-3.5 py-2 rounded-[4px] border text-left transition-all ${
                            resolved === 'correct'
                              ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)]'
                              : resolved === 'wrong'
                              ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]'
                              : 'border-[var(--ink)] bg-white hover:bg-[var(--bg-sand)] cursor-pointer'
                          }`}
                        >
                          <div className="text-base font-bold">
                            <PinyinText text={c.py} toneColors={toneColors} />
                          </div>
                          {showHanzi && (
                            <div className="hanzi-text text-[11px] text-[var(--muted)]">{c.zh}</div>
                          )}
                        </button>
                      </React.Fragment>
                    ))
                  )}
                </div>

                {/* Available Carriage Yard */}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {bankCarriages.map((c) => (
                    <button
                      key={c.uid}
                      type="button"
                      disabled={c.used || resolved !== 'idle'}
                      onClick={() => handleAddCarriage(c.uid)}
                      className={`min-h-[52px] px-4 py-2 rounded-[4px] border text-left transition-all ${
                        c.used
                          ? 'border-dashed border-[var(--border)] bg-transparent opacity-30 cursor-default'
                          : 'border-[var(--border-strong)] bg-white hover:border-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer'
                      }`}
                    >
                      <div className="text-base font-bold">
                        <PinyinText text={c.py} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-[11px] text-[var(--muted)]">{c.zh}</div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Resolution Feedback + Next Button */}
          {resolved !== 'idle' && (
            <div
              className={`mt-4 rounded-[6px] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                resolved === 'correct'
                  ? 'border-[#B9DEC8] bg-[var(--forest-green-light)]/75'
                  : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/75'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  {resolved === 'correct' ? (
                    <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)] shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
                  )}
                  <PinyinText text={currentItem.fullPy} toneColors={toneColors} />
                  {showHanzi && (
                    <span className="hanzi-text text-sm font-medium text-[var(--muted)]">
                      ({currentItem.fullZh})
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--ink)]">
                  {currentItem.kind === 'slot'
                    ? isEn
                      ? currentItem.ruleEn
                      : currentItem.ruleIt
                    : isEn
                    ? currentItem.patternEn
                    : currentItem.patternIt}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speakSingleText(currentItem.fullZh, Math.min(1.0, audioSpeed))}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {isEn ? 'Hear' : 'Ascolta'}
                </button>
                <button
                  type="button"
                  onClick={goNextRound}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--ink)] px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  {roundNum >= totalRounds
                    ? isEn
                      ? 'See Results'
                      : 'Vedi Risultati'
                    : isEn
                    ? 'Next Train'
                    : 'Prossimo Treno'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME 5: CASSA & CLASSIFICATORI SPRINT (Numeri, Orologio SVG, Prezzi, Classificatori)
// ============================================================================

type MarketMode = 'mixed' | 'cash' | 'clock' | 'classifiers';

type MarketRound =
  | { kind: 'cash'; data: CashRegisterChallenge }
  | { kind: 'clock'; data: ClockSprintChallenge }
  | { kind: 'classifier'; data: ClassifierSprintChallenge };

const MiniAnalogClock: React.FC<{ hour: number; minute: number }> = ({ hour, minute }) => {
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true" className="shrink-0">
      <circle cx="34" cy="34" r="30" fill="#FAF7F1" stroke="#1C1917" strokeWidth="2" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="34"
          y1="7"
          x2="34"
          y2={deg % 90 === 0 ? '12' : '9.5'}
          stroke="#57534E"
          strokeWidth={deg % 90 === 0 ? '2' : '1.2'}
          transform={`rotate(${deg} 34 34)`}
        />
      ))}
      {/* Hour hand */}
      <line
        x1="34"
        y1="34"
        x2="34"
        y2="18"
        stroke="#1C1917"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 34 34)`}
      />
      {/* Minute hand */}
      <line
        x1="34"
        y1="34"
        x2="34"
        y2="12"
        stroke="#B91C1C"
        strokeWidth="2"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 34 34)`}
      />
      <circle cx="34" cy="34" r="2.8" fill="#1C1917" />
    </svg>
  );
};

export const MarketClassifierSprintGame: React.FC<SharedGameProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi,
  sfxEnabled,
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';
  const [phase, setPhase] = useState<'ready' | 'playing'>('ready');
  const [mode, setMode] = useState<MarketMode>('mixed');

  const totalRounds = 12;
  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [round, setRound] = useState<MarketRound | null>(null);
  const [keypadVal, setKeypadVal] = useState('');
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [resolved, setResolved] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [roundSeconds, setRoundSeconds] = useState(12);

  const classifierBagRef = useRef<NonRepeatingBag<ClassifierSprintChallenge> | null>(null);
  const lastCashRef = useRef<string | undefined>(undefined);
  const lastClockRef = useRef<string | undefined>(undefined);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundSecondsRef = useRef(12);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundSecondsRef.current = roundSeconds;

  const dealMarketRound = useCallback(
    (selectedMode: MarketMode, idxNum: number) => {
      let nextKind: 'cash' | 'clock' | 'classifier';
      if (selectedMode === 'mixed') {
        const cycle: ('cash' | 'clock' | 'classifier')[] = ['cash', 'clock', 'classifier'];
        nextKind = cycle[(idxNum - 1) % 3];
      } else if (selectedMode === 'classifiers') {
        nextKind = 'classifier';
      } else {
        nextKind = selectedMode;
      }

      setKeypadVal('');
      setPickedOpt(null);
      setResolved('idle');

      if (nextKind === 'cash') {
        const data = generateCashRegisterChallenge(lastCashRef.current);
        lastCashRef.current = data.expectedInput;
        setRound({ kind: 'cash', data });
        setRoundSeconds(12);
        speakSingleText(data.promptZh, Math.min(1.0, audioSpeed));
      } else if (nextKind === 'clock') {
        const data = generateClockSprintChallenge(lastClockRef.current);
        lastClockRef.current = data.options[data.correctIndex].label;
        setRound({ kind: 'clock', data });
        setRoundSeconds(12);
        speakSingleText(data.promptZh, Math.min(1.0, audioSpeed));
      } else {
        const data = classifierBagRef.current!.next();
        setRound({ kind: 'classifier', data });
        setRoundSeconds(10);
        const cleanNoun = data.nounZh.replace(/（.*）/g, '').trim();
        if (cleanNoun) {
          speakSingleText(cleanNoun, Math.min(1.0, audioSpeed));
        }
      }
    },
    [audioSpeed]
  );

  const startGame = () => {
    stopAudio();
    classifierBagRef.current = new NonRepeatingBag(CLASSIFIER_SPRINT_BANK);
    lastCashRef.current = undefined;
    lastClockRef.current = undefined;
    missedTextsRef.current = [];
    mistakesRef.current = [];
    setRoundNum(1);
    roundNumRef.current = 1;
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setMaxCombo(0);
    maxComboRef.current = 0;
    setCorrectCount(0);
    correctRef.current = 0;
    setPhase('playing');
    dealMarketRound(mode, 1);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const concludeRound = useCallback(
    (isOk: boolean, activeRound: MarketRound) => {
      setResolved(isOk ? 'correct' : 'wrong');
      if (activeRound.kind === 'classifier') {
        const d = activeRound.data;
        const cleanNoun = d.nounZh.replace(/（.*）/g, '').trim();
        speakSingleText(`${d.qtyZh}${d.correctClassifier.zh}${cleanNoun}`, Math.min(1.0, audioSpeed));
      }
      if (isOk) {
        const nextCombo = comboRef.current + 1;
        const pts = 30 + roundSecondsRef.current * 2 + Math.min(30, nextCombo * 5);
        setCombo(nextCombo);
        comboRef.current = nextCombo;
        setMaxCombo((m) => Math.max(m, nextCombo));
        maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
        setScore((s) => s + pts);
        scoreRef.current += pts;
        setCorrectCount((c) => c + 1);
        correctRef.current += 1;
        playArcadeHit(sfxEnabled, nextCombo);
      } else {
        setCombo(0);
        comboRef.current = 0;
        playArcadeMiss(sfxEnabled);
        if (activeRound.kind === 'cash') {
          missedTextsRef.current.push(activeRound.data.promptZh);
          mistakesRef.current = addUniqueMistake(mistakesRef.current, {
            pinyin: activeRound.data.promptPy,
            hanzi: activeRound.data.promptZh,
            meaning: activeRound.data.displayAnswer,
            tip: isEn ? activeRound.data.hintEn : activeRound.data.hintIt,
          });
        } else if (activeRound.kind === 'clock') {
          missedTextsRef.current.push(activeRound.data.promptZh);
          mistakesRef.current = addUniqueMistake(mistakesRef.current, {
            pinyin: activeRound.data.promptPy,
            hanzi: activeRound.data.promptZh,
            meaning: activeRound.data.options[activeRound.data.correctIndex].label,
            tip: isEn ? activeRound.data.ruleEn : activeRound.data.ruleIt,
          });
        } else {
          const d = activeRound.data;
          const phraseZh = `${d.qtyZh}${d.correctClassifier.zh}${d.nounZh.replace(/（.*）/g, '')}`;
          missedTextsRef.current.push(phraseZh);
          mistakesRef.current = addUniqueMistake(mistakesRef.current, {
            pinyin: `${d.qtyPy} ${d.correctClassifier.py} ${d.nounPy}`,
            hanzi: phraseZh,
            meaning: isEn ? d.meaningEn : d.meaningIt,
            tip: isEn ? d.ruleEn : d.ruleIt,
          });
        }
      }
    },
    [audioSpeed, isEn, sfxEnabled]
  );

  const nextMarketRound = useCallback(() => {
    if (roundNumRef.current >= totalRounds) {
      stopAudio();
      onFinish({
        gameId: 'market_sprint',
        score: scoreRef.current,
        correctCount: correctRef.current,
        totalAttempts: totalRounds,
        maxCombo: maxComboRef.current,
        wavesOrRounds: totalRounds,
        missedTexts: [...missedTextsRef.current],
        mistakes: [...mistakesRef.current],
      });
    } else {
      const next = roundNumRef.current + 1;
      setRoundNum(next);
      roundNumRef.current = next;
      dealMarketRound(mode, next);
    }
  }, [dealMarketRound, mode, onFinish, totalRounds]);

  // Round countdown
  useEffect(() => {
    if (phase !== 'playing' || resolved !== 'idle' || !round) return;
    const id = window.setInterval(() => {
      setRoundSeconds((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          concludeRound(false, round);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, resolved, round, concludeRound]);

  const handleKeypadPress = useCallback(
    (key: string) => {
      if (!round || round.kind !== 'cash' || resolved !== 'idle') return;
      if (key === 'DEL') {
        setKeypadVal((v) => v.slice(0, -1));
        return;
      }
      if (key === 'OK') {
        if (!keypadVal) return;
        const normalized = keypadVal.replace(/\.0$/, '');
        concludeRound(normalized === round.data.expectedInput, round);
        return;
      }
      if (key === '.' && (keypadVal.includes('.') || round.data.subKind === 'number')) {
        return;
      }
      if (keypadVal.length >= 5) return;
      setKeypadVal((v) => v + key);
    },
    [round, resolved, keypadVal, concludeRound]
  );

  // Physical keyboard support for cash register
  useEffect(() => {
    if (phase !== 'playing' || !round || round.kind !== 'cash' || resolved !== 'idle') return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key) || e.key === '.') {
        e.preventDefault();
        handleKeypadPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeypadPress('DEL');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKeypadPress('OK');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, round, resolved, handleKeypadPress]);

  if (phase === 'ready') {
    return (
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[var(--muted)]">
          {isEn ? 'Game 05 · Practical Reflexes' : 'Gioco 05 · Numeri, Ore, Prezzi & Classificatori'}
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[var(--ink)] tracking-tight">
          {isEn ? 'Market & Classifiers Sprint' : 'Cassa & Classificatori Sprint'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Three live practical mechanics in one sprint: punch numbers & RMB prices on a cash register keypad, match spoken Chinese times to live analog clocks, and catch the right HSK 1 classifier (gè, běn, bēi, zhī, zhāng, jiàn, wǎn, wèi).'
            : 'Tre meccaniche pratiche in un solo sprint: digita numeri e prezzi RMB sul tastierino di cassa, abbina gli orari cinesi agli orologi analogici e cattura al volo il classificatore HSK 1 giusto (gè, běn, bēi, zhī, zhāng, jiàn, wǎn, wèi).'}
        </p>

        <div className="mt-5">
          <div className="text-xs font-semibold text-[var(--muted)] mb-2">
            {isEn ? 'Sprint mode' : 'Modalità sprint'}
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['mixed', isEn ? 'Market Mix (All 3)' : 'Mercato Misto (Tutti e 3)'],
                ['cash', isEn ? 'Cash Register (Numbers & ¥)' : 'Cassa Rapida (Numeri & ¥)'],
                ['clock', isEn ? 'Live Clocks (diǎn/bàn/kè)' : 'Orologio Live (diǎn/bàn/kè)'],
                ['classifiers', isEn ? 'Classifiers Catcher (28)' : 'Classificatori al Volo (28)'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === id
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start 12-Round Sprint' : 'Avvia Sprint 12 Turni'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Back to Arcade' : 'Torna alla Sala Giochi'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[6px] border border-[var(--border)] bg-white p-4 sm:p-6">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <div className="font-bold text-[var(--ink)]">
            {isEn ? `Round ${roundNum}/${totalRounds}` : `Turno ${roundNum}/${totalRounds}`}
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Time' : 'Tempo'} </span>
            <span
              className={`font-bold ${
                roundSeconds <= 4 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {roundSeconds}s
            </span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punti'} </span>
            <span className="font-bold text-[var(--ink)]">{score}</span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">Combo </span>
            <span className="font-bold text-[var(--forest-green)]">{combo}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
        >
          {isEn ? 'Exit' : 'Esci'}
        </button>
      </div>

      {/* SUB-MODE A: CASH REGISTER KEYPAD */}
      {round?.kind === 'cash' && (
        <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 items-start">
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-3.5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-semibold text-[var(--muted)]">
                  {round.data.subKind === 'price'
                    ? isEn
                      ? 'Shop Cash Register · Price in RMB'
                      : 'Cassa Mercato · Prezzo in RMB'
                    : isEn
                    ? 'Speed Number Decode (1–99)'
                    : 'Decodifica Rapida Numero (1–99)'}
                </div>
                <div className="mt-1.5 sm:mt-3 text-xl sm:text-3xl font-bold leading-snug">
                  <PinyinText text={round.data.promptPy} toneColors={toneColors} />
                </div>
                {showHanzi && (
                  <div className="hanzi-text text-sm sm:text-base text-[var(--muted)] mt-0.5">
                    {round.data.promptZh}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakSingleText(round.data.promptZh, Math.min(1.0, audioSpeed))}
                aria-label={isEn ? 'Replay audio' : 'Riascolta audio'}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="h-4 w-4" />
                <span className="hidden sm:inline">{isEn ? 'Replay' : 'Riascolta'}</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] sm:text-xs text-[var(--muted)]">
              {isEn ? round.data.hintEn : round.data.hintIt}
            </p>
          </div>

          <div className="rounded-[6px] border border-[var(--border)] bg-white p-3 sm:p-4">
            {/* Digital Register Screen */}
            <div
              className={`rounded-[4px] border px-4 py-2.5 sm:py-3 text-right font-mono text-2xl font-bold tabular-nums min-h-[50px] sm:min-h-[54px] flex items-center justify-between ${
                resolved === 'correct'
                  ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]'
                  : resolved === 'wrong'
                  ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                  : 'border-[var(--ink)] bg-[#1C1917] text-[#FAF7F1]'
              }`}
            >
              <span className="text-xs font-sans font-semibold opacity-75">
                {round.data.subKind === 'price' ? 'RMB ¥' : 'NUM'}
              </span>
              <span>{keypadVal || '0'}</span>
            </div>

            {/* Keypad Grid */}
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={resolved !== 'idle'}
                  onClick={() => handleKeypadPress(digit)}
                  className="min-h-[48px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-[var(--bg-sand)] active:scale-[0.97] text-lg font-bold font-mono tabular-nums text-[var(--ink)] cursor-pointer disabled:opacity-50"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={resolved !== 'idle' || round.data.subKind === 'number'}
                onClick={() => handleKeypadPress('.')}
                className="min-h-[48px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-[var(--bg-sand)] active:scale-[0.97] text-lg font-bold font-mono text-[var(--ink)] cursor-pointer disabled:opacity-35"
              >
                .
              </button>
              <button
                type="button"
                disabled={resolved !== 'idle'}
                onClick={() => handleKeypadPress('0')}
                className="min-h-[48px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-[var(--bg-sand)] active:scale-[0.97] text-lg font-bold font-mono text-[var(--ink)] cursor-pointer disabled:opacity-50"
              >
                0
              </button>
              <button
                type="button"
                disabled={resolved !== 'idle'}
                onClick={() => handleKeypadPress('DEL')}
                aria-label={isEn ? 'Delete' : 'Cancella'}
                className="min-h-[48px] rounded-[4px] border border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] active:scale-[0.97] flex items-center justify-center text-[var(--ink)] cursor-pointer disabled:opacity-50"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              disabled={resolved !== 'idle' || !keypadVal}
              onClick={() => handleKeypadPress('OK')}
              className="mt-2.5 w-full min-h-[48px] rounded-[4px] bg-[var(--hsk-red)] text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:scale-[0.99] disabled:opacity-45 cursor-pointer"
            >
              <span>{isEn ? 'Confirm on Register' : 'Conferma in Cassa'}</span>
              <span className="hidden sm:inline opacity-80 font-normal ml-1">
                {isEn ? '(Enter)' : '(Invio)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-MODE B: LIVE SVG ANALOG CLOCKS */}
      {round?.kind === 'clock' && (
        <div className="mt-4 sm:mt-5">
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 sm:p-5 text-center">
            <div className="text-xs font-semibold text-[var(--muted)]">
              {isEn ? 'Select the matching clock time' : 'Seleziona l’orologio corrispondente'}
            </div>
            <div className="mt-2 text-2xl sm:text-3xl font-bold">
              <PinyinText text={round.data.promptPy} toneColors={toneColors} />
            </div>
            {showHanzi && (
              <div className="hanzi-text text-sm text-[var(--muted)] mt-1">
                {round.data.promptZh}
              </div>
            )}
            <button
              type="button"
              onClick={() => speakSingleText(round.data.promptZh, Math.min(1.0, audioSpeed))}
              className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4" />
              {isEn ? 'Replay time' : 'Riascolta ora'}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {round.data.options.map((opt, idx) => {
              const isCorrectOpt = idx === round.data.correctIndex;
              const isPicked = idx === pickedOpt;
              let cls =
                'border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (resolved !== 'idle') {
                if (isCorrectOpt) {
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked) {
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                } else {
                  cls = 'border-[var(--border)] bg-white opacity-50';
                }
              }
              return (
                <button
                  key={`${round.data.id}_c_${idx}`}
                  type="button"
                  disabled={resolved !== 'idle'}
                  onClick={() => {
                    setPickedOpt(idx);
                    concludeRound(isCorrectOpt, round);
                  }}
                  className={`rounded-[6px] border p-3.5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <MiniAnalogClock hour={opt.hour} minute={opt.minute} />
                  <span className="font-mono text-base font-bold tabular-nums text-[var(--ink)]">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-MODE C: CLASSIFIER CATCHER */}
      {round?.kind === 'classifier' && (
        <div className="mt-5">
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-5 text-center">
            <div className="text-xs font-semibold text-[var(--muted)]">
              {isEn ? 'Catch the right HSK 1 classifier' : 'Cattura il classificatore HSK 1 esatto'}
            </div>
            <div className="mt-2 text-2xl sm:text-3xl font-bold flex flex-wrap items-center justify-center gap-2.5">
              <PinyinText text={round.data.qtyPy} toneColors={toneColors} />
              <span
                className={`inline-flex items-center justify-center min-w-[74px] px-3 py-1 rounded-[4px] border-2 border-dashed text-xl font-extrabold ${
                  resolved === 'correct'
                    ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]'
                    : resolved === 'wrong'
                    ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                    : 'border-[var(--ink)] bg-white text-[var(--muted)]'
                }`}
              >
                {resolved !== 'idle' ? round.data.correctClassifier.py : '___'}
              </span>
              <PinyinText text={round.data.nounPy} toneColors={toneColors} />
            </div>
            <div className="mt-2 text-sm font-medium text-[var(--muted)]">
              {isEn ? round.data.meaningEn : round.data.meaningIt}
              {showHanzi && (
                <span className="hanzi-text ml-2">
                  ({round.data.qtyZh} __ {round.data.nounZh})
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {round.data.options.map((opt, idx) => {
              const isCorrectOpt = idx === round.data.correctIndex;
              const isPicked = idx === pickedOpt;
              let cls =
                'border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (resolved !== 'idle') {
                if (isCorrectOpt) {
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked) {
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                } else {
                  cls = 'border-[var(--border)] bg-white opacity-50';
                }
              }
              return (
                <button
                  key={`${round.data.id}_cl_${idx}`}
                  type="button"
                  disabled={resolved !== 'idle'}
                  onClick={() => {
                    setPickedOpt(idx);
                    concludeRound(isCorrectOpt, round);
                  }}
                  className={`min-h-[68px] rounded-[6px] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="text-xl font-bold">
                    <PinyinText text={opt.py} toneColors={toneColors} />
                  </div>
                  {showHanzi && (
                    <div className="hanzi-text text-xs text-[var(--muted)] mt-0.5">{opt.zh}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Resolution footer bar */}
      {resolved !== 'idle' && round && (
        <div
          className={`mt-4 rounded-[6px] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            resolved === 'correct'
              ? 'border-[#B9DEC8] bg-[var(--forest-green-light)]/75'
              : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/75'
          }`}
        >
          <div className="text-xs sm:text-sm text-[var(--ink)]">
            <div className="font-bold flex items-center gap-1.5">
              {resolved === 'correct' ? (
                <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)] shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
              )}
              {round.kind === 'cash' && (
                <span>
                  {isEn ? 'Exact value:' : 'Valore esatto:'} {round.data.displayAnswer}
                </span>
              )}
              {round.kind === 'clock' && (
                <span>
                  {round.data.options[round.data.correctIndex].label} —{' '}
                  {isEn ? round.data.ruleEn : round.data.ruleIt}
                </span>
              )}
              {round.kind === 'classifier' && (
                <span>
                  {round.data.qtyPy} {round.data.correctClassifier.py} {round.data.nounPy} —{' '}
                  {isEn ? round.data.ruleEn : round.data.ruleIt}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={nextMarketRound}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--ink)] px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
          >
            {roundNum >= totalRounds
              ? isEn
                ? 'See Results'
                : 'Vedi Risultati'
              : isEn
              ? 'Next Round'
              : 'Prossimo Turno'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
