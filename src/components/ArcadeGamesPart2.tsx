import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Armchair,
  ArrowRight,
  BookOpen,
  Cake,
  Cat,
  CheckCircle2,
  Coffee,
  Coins,
  Delete,
  FileText,
  Headphones,
  Pause,
  Play,
  Receipt,
  Shirt,
  Users,
  Utensils,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CLASSIFIER_SPRINT_BANK,
  ER_LIANG_BANK,
  type CashRegisterChallenge,
  type ClassifierShapeCategory,
  type ClassifierSprintChallenge,
  type ClockSprintChallenge,
  type ErLiangChallenge,
  NonRepeatingBag,
  SYNTAX_TRAIN_ERRORS,
  SYNTAX_TRAIN_ORDERS,
  SYNTAX_TRAIN_SLOTS,
  type SyntaxErrorItem,
  type SyntaxOrderItem,
  type SyntaxSlotItem,
  type SyntaxTrainItem,
  generateCashRegisterChallenge,
  generateClockSprintChallenge,
  shuffleClassifierChallenge,
  shuffleCopy,
  shuffleSyntaxError,
  shuffleSyntaxSlot,
} from '../data/arcadeData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { playArcadeHit, playArcadeMiss } from '../utils/arcadeAudioFx';
import { normalizeErrorKey } from '../utils/arcadeStorage';
import type {
  ArcadeMistakeDetail,
  SharedGameProps,
} from './ArcadeGamesPart1';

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

type SyntaxTrainMode = 'mixed' | 'slot' | 'order' | 'error' | 'mistakes';

export const SyntaxTrainGame: React.FC<SharedGameProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi,
  sfxEnabled,
  errorTexts,
  initialMistakesOnly,
  dailyMode,
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';

  const mistakeSyntaxPool = useMemo<SyntaxTrainItem[]>(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    const allItems: SyntaxTrainItem[] = [
      ...SYNTAX_TRAIN_SLOTS,
      ...SYNTAX_TRAIN_ORDERS,
      ...SYNTAX_TRAIN_ERRORS,
    ];
    return allItems.filter(
      (item) =>
        errorTexts.has(normalizeErrorKey(item.fullZh)) ||
        errorTexts.has(normalizeErrorKey(item.fullPy))
    );
  }, [errorTexts]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [mode, setMode] = useState<SyntaxTrainMode>(
    initialMistakesOnly && mistakeSyntaxPool.length > 0 ? 'mistakes' : 'mixed'
  );
  const [zenMode, setZenMode] = useState<boolean>(false);

  const totalRounds = dailyMode
    ? dailyMode.targetCount
    : mode === 'mistakes' && mistakeSyntaxPool.length > 0
    ? Math.min(12, Math.max(4, mistakeSyntaxPool.length))
    : 12;

  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const [currentItem, setCurrentItem] = useState<SyntaxTrainItem | null>(null);
  const [pickedSlotIdx, setPickedSlotIdx] = useState<number | null>(null);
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
  const errorBagRef = useRef<NonRepeatingBag<SyntaxErrorItem> | null>(null);
  const mistakeBagRef = useRef<NonRepeatingBag<SyntaxTrainItem> | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const advanceTimerRef = useRef<number | null>(null);
  const dailyAutoStartedRef = useRef(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundTimeLeftRef = useRef(18);
  const zenModeRef = useRef(zenMode);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundTimeLeftRef.current = roundTimeLeft;
  zenModeRef.current = zenMode;

  const prepareRound = useCallback((selectedMode: SyntaxTrainMode, idxNum: number) => {
    setResolved('idle');
    setPickedSlotIdx(null);
    setTrainCarriages([]);

    let rawItem: SyntaxTrainItem;
    if (selectedMode === 'mistakes' && mistakeBagRef.current) {
      rawItem = mistakeBagRef.current.next();
    } else {
      let pickKind: 'slot' | 'order' | 'error';
      if (selectedMode === 'mixed') {
        const cycle: ('slot' | 'order' | 'error')[] = ['slot', 'order', 'error'];
        pickKind = cycle[(idxNum - 1) % 3];
      } else if (selectedMode === 'order') {
        pickKind = 'order';
      } else if (selectedMode === 'error') {
        pickKind = 'error';
      } else {
        pickKind = 'slot';
      }
      rawItem =
        pickKind === 'slot'
          ? slotBagRef.current!.next()
          : pickKind === 'order'
          ? orderBagRef.current!.next()
          : errorBagRef.current!.next();
    }

    const item: SyntaxTrainItem =
      rawItem.kind === 'slot'
        ? shuffleSyntaxSlot(rawItem)
        : rawItem.kind === 'error'
        ? shuffleSyntaxError(rawItem)
        : rawItem;

    setCurrentItem(item);
    if (item.kind === 'slot' || item.kind === 'error') {
      setBankCarriages([]);
      setRoundTimeLeft(18);
      roundTimeLeftRef.current = 18;
    } else {
      const shuffled = shuffleCopy(item.tokens.map((t, i) => ({ uid: i, ...t, used: false })));
      if (shuffled.every((t, i) => t.py === item.tokens[i].py) && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      setBankCarriages(shuffled);
      setRoundTimeLeft(25);
      roundTimeLeftRef.current = 25;
    }
  }, []);

  const startGame = useCallback(
    (overrideDaily = false) => {
      stopAudio();
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      slotBagRef.current = new NonRepeatingBag(SYNTAX_TRAIN_SLOTS);
      orderBagRef.current = new NonRepeatingBag(SYNTAX_TRAIN_ORDERS);
      errorBagRef.current = new NonRepeatingBag(SYNTAX_TRAIN_ERRORS);
      mistakeBagRef.current =
        mistakeSyntaxPool.length > 0 ? new NonRepeatingBag(mistakeSyntaxPool) : null;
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
      prepareRound(overrideDaily ? 'mixed' : mode, 1);
    },
    [mistakeSyntaxPool, mode, prepareRound]
  );

  useEffect(() => {
    if (dailyMode && !dailyAutoStartedRef.current) {
      dailyAutoStartedRef.current = true;
      setZenMode(false);
      zenModeRef.current = false;
      setMode('mixed');
      startGame(true);
    }
  }, [dailyMode, startGame]);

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
        const timeBonus = zenModeRef.current ? 10 : Math.min(20, roundTimeLeftRef.current);
        const pts = 35 + Math.min(35, nextCombo * 5) + timeBonus;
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
            item.kind === 'order'
              ? isEn
                ? item.patternEn
                : item.patternIt
              : isEn
              ? item.ruleEn
              : item.ruleIt,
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
      prepareRound(dailyMode ? 'mixed' : mode, next);
    }
  }, [dailyMode, mode, onFinish, prepareRound, totalRounds]);

  // Countdown per train departure (disabled in Zen mode or when paused)
  useEffect(() => {
    if (phase !== 'playing' || resolved !== 'idle' || !currentItem || zenMode) return;
    const id = window.setInterval(() => {
      const next = roundTimeLeftRef.current - 1;
      if (next <= 0) {
        window.clearInterval(id);
        roundTimeLeftRef.current = 0;
        setRoundTimeLeft(0);
        finalizeRound(false, currentItem);
        return;
      }
      roundTimeLeftRef.current = next;
      setRoundTimeLeft(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, resolved, currentItem, zenMode, finalizeRound]);

  const handlePickSlot = (idx: number) => {
    if (!currentItem || (currentItem.kind !== 'slot' && currentItem.kind !== 'error') || resolved !== 'idle') {
      return;
    }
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
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--forest-green)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
        <div className="text-xs font-semibold text-[var(--forest-green)]">
          {isEn ? 'Game 04 · Grammar & Word Order' : 'Gioco 04 · Grammatica & Ordine della Frase'}
        </div>
        <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
          {isEn ? 'Syntax Train' : 'Treno della Sintassi'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Snap missing grammar wagons (shì, yǒu, zài, bù/méi, ma, le, de), couple 4 Pinyin carriages in exact Chinese order, or fix classic grammar traps in Spot-the-Error. 66 unique HSK 1 challenges.'
            : 'Aggancia il vagone grammaticale mancante, componi i 4 vagoni Pinyin nell’ordine cinese esatto oppure correggi i classici errori di chi parla italiano in «Trova l’errore». 66 sfide HSK 1 originali.'}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Track mode' : 'Modalità binario'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={mistakeSyntaxPool.length === 0}
                onClick={() => setMode('mistakes')}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                  mode === 'mistakes'
                    ? 'bg-[var(--hsk-red)] text-white'
                    : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/55 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                }`}
              >
                {isEn
                  ? `My Mistakes (${mistakeSyntaxPool.length})`
                  : `Solo i miei errori (${mistakeSyntaxPool.length})`}
              </button>
              {(
                [
                  ['mixed', isEn ? 'Mixed (All 3)' : 'Misto (Tutte e 3)'],
                  ['slot', isEn ? 'Snap Particle (24)' : 'Aggancia Particella (24)'],
                  ['order', isEn ? 'Build Train (24)' : 'Componi Convoglio (24)'],
                  ['error', isEn ? 'Spot the Error (18)' : 'Trova l’errore (18)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Pace / Timer' : 'Ritmo / Timer'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setZenMode(false)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  !zenMode
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                {isEn ? 'Timed (18s / 25s)' : 'A tempo (18s / 25s)'}
              </button>
              <button
                type="button"
                onClick={() => setZenMode(true)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  zenMode
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                {isEn ? 'Zen (No timer)' : 'Zen (Senza timer)'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startGame(false)}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? `Start ${totalRounds}-Train Run` : `Avvia ${totalRounds} Convogli`}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[46px] rounded-[5px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Back to Arcade' : 'Torna alla Sala Giochi'}
          </button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[8px] border border-[var(--border-strong)] bg-white overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
      <div className="h-1 w-full bg-[var(--forest-green)]" aria-hidden="true" />
      {/* HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 text-sm tabular-nums">
          <div className="font-bold text-[var(--ink)]">
            {isEn ? `Train ${roundNum}/${totalRounds}` : `Treno ${roundNum}/${totalRounds}`}
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Departure' : 'Partenza'} </span>
            <span
              className={`font-bold ${
                !zenMode && roundTimeLeft <= 5 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {zenMode ? 'Zen ∞' : `${roundTimeLeft}s`}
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
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setPhase((p) => (p === 'playing' ? 'paused' : 'playing'));
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Exit' : 'Esci'}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
      {phase === 'paused' ? (
        <div className="py-14 text-center rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]">
          <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
            {isEn ? 'Train paused' : 'Convoglio in pausa'}
          </p>
          <button
            type="button"
            onClick={() => setPhase('playing')}
            className="mt-3 min-h-[44px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Resume' : 'Riprendi'}
          </button>
        </div>
      ) : (
        currentItem && (
        <div>
          {/* Prompt Meaning + Optional Order Audio Preview */}
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--forest-green)]">
                {currentItem.kind === 'slot'
                  ? isEn
                    ? 'Snap the right particle wagon into the gap'
                    : 'Aggancia il vagone grammaticale giusto nello spazio vuoto'
                  : currentItem.kind === 'error'
                  ? isEn
                    ? 'Spot the Error · Replace the highlighted wrong wagon'
                    : 'Trova l’errore · Sostituisci il vagone sbagliato evidenziato'
                  : isEn
                  ? 'Tap the Pinyin carriages in exact Chinese order'
                  : 'Tocca i vagoni Pinyin nell’ordine cinese corretto'}
              </div>
              <div className="mt-1 font-editorial text-xl sm:text-2xl font-semibold text-[var(--ink)]">
                “{isEn ? currentItem.meaningEn : currentItem.meaningIt}”
              </div>
            </div>
            {currentItem.kind === 'order' && resolved === 'idle' && (
              <button
                type="button"
                onClick={() => speakSingleText(currentItem.fullZh, Math.min(0.95, audioSpeed))}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[#FAF7F1] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="h-4 w-4 text-[var(--forest-green)]" />
                {isEn ? 'Hear sentence' : 'Ascolta frase'}
              </button>
            )}
          </div>

          {/* SLOT MODE */}
          {currentItem.kind === 'slot' ? (
            <>
              <div className="mt-4 rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-5 text-center">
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
                    'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                  if (resolved !== 'idle') {
                    if (isCorrectOpt) {
                      btnCls = 'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                    } else if (isPicked) {
                      btnCls = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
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
                      className={`min-h-[68px] rounded-[6px] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${btnCls}`}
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
          ) : currentItem.kind === 'error' ? (
            /* SPOT-THE-ERROR MODE */
            <>
              <div className="mt-4 rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5 text-center">
                <div className="text-[11px] font-semibold text-[var(--hsk-red)] mb-2">
                  {isEn ? 'Buggy sentence — replace the crossed-out part:' : 'Frase con errore — correggi la parte barrata:'}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-lg sm:text-2xl font-bold leading-snug">
                  {currentItem.beforePy && (
                    <PinyinText text={currentItem.beforePy} toneColors={toneColors} />
                  )}
                  <span
                    className={`inline-flex items-center justify-center px-3 py-1 rounded-[4px] border-2 border-dashed text-base sm:text-xl font-extrabold ${
                      resolved === 'correct'
                        ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]'
                        : resolved === 'wrong'
                        ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                        : 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]/75 text-[var(--hsk-red-dark)] line-through decoration-2'
                    }`}
                  >
                    {resolved !== 'idle'
                      ? currentItem.options[currentItem.correctIndex].py
                      : currentItem.wrongPy}
                  </span>
                  {currentItem.afterPy && (
                    <PinyinText text={currentItem.afterPy} toneColors={toneColors} />
                  )}
                </div>
              </div>

              {(() => {
                const hasLongOption = currentItem.options.some((o) => o.py.length > 9);
                return (
                  <div
                    className={`mt-4 grid gap-2.5 ${
                      hasLongOption ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
                    }`}
                  >
                    {currentItem.options.map((opt, idx) => {
                      const isCorrectOpt = idx === currentItem.correctIndex;
                      const isPicked = idx === pickedSlotIdx;
                      let btnCls =
                        'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                      if (resolved !== 'idle') {
                        if (isCorrectOpt) {
                          btnCls =
                            'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                        } else if (isPicked) {
                          btnCls = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
                        } else {
                          btnCls = 'border-[var(--border)] bg-white opacity-50';
                        }
                      }
                      return (
                        <button
                          key={`${currentItem.id}_err_${idx}`}
                          type="button"
                          disabled={resolved !== 'idle'}
                          onClick={() => handlePickSlot(idx)}
                          className={`min-h-[64px] rounded-[6px] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${btnCls}`}
                        >
                          <div className="text-base sm:text-lg font-bold break-words">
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
                );
              })()}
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
                      className={`min-h-[54px] px-4 py-2 rounded-[6px] border text-left transition-all active:translate-y-[1px] ${
                        c.used
                          ? 'border-dashed border-[var(--border)] bg-transparent opacity-30 cursor-default'
                          : 'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:border-[var(--ink)] hover:bg-[#FAF7F1] cursor-pointer'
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
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--ink)]">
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
                  {currentItem.kind === 'order'
                    ? isEn
                      ? currentItem.patternEn
                      : currentItem.patternIt
                    : isEn
                    ? currentItem.ruleEn
                    : currentItem.ruleIt}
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
        )
      )}
      </div>
    </div>
  );
};

// ============================================================================
// GAME 5: CASSA & CLASSIFICATORI SPRINT (Scontrino, Orologi, Classificatori, èr vs liǎng)
// ============================================================================

type MarketMode = 'mixed' | 'cash' | 'clock' | 'classifiers' | 'er_liang' | 'mistakes';

type MarketRound =
  | { kind: 'cash'; data: CashRegisterChallenge }
  | { kind: 'clock'; data: ClockSprintChallenge }
  | { kind: 'classifier'; data: ClassifierSprintChallenge }
  | { kind: 'er_liang'; data: ErLiangChallenge };

const ClassifierShapeIcon: React.FC<{ category: ClassifierShapeCategory }> = ({ category }) => {
  const cls = 'h-4 w-4 text-[var(--gold)] shrink-0';
  switch (category) {
    case 'book':
      return <BookOpen className={cls} />;
    case 'cup':
      return <Coffee className={cls} />;
    case 'bowl':
      return <Utensils className={cls} />;
    case 'flat':
      return <FileText className={cls} />;
    case 'clothing':
      return <Shirt className={cls} />;
    case 'animal':
      return <Cat className={cls} />;
    case 'handle':
      return <Armchair className={cls} />;
    case 'money':
      return <Coins className={cls} />;
    case 'age':
      return <Cake className={cls} />;
    default:
      return <Users className={cls} />;
  }
};

const MiniAnalogClock: React.FC<{ hour: number; minute: number }> = ({ hour, minute }) => {
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  return (
    <svg
      viewBox="0 0 84 84"
      aria-hidden="true"
      className="w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] shrink-0"
    >
      <circle cx="42" cy="42" r="38" fill="#FAF7F1" stroke="#1C1917" strokeWidth="2.2" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="42"
          y1="7"
          x2="42"
          y2={deg % 90 === 0 ? '12.5' : '10'}
          stroke={deg % 90 === 0 ? '#1C1917' : '#78716C'}
          strokeWidth={deg % 90 === 0 ? '2' : '1.2'}
          transform={`rotate(${deg} 42 42)`}
        />
      ))}
      <text x="42" y="21" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#57534E">
        12
      </text>
      <text x="65" y="45" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#57534E">
        3
      </text>
      <text x="42" y="69" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#57534E">
        6
      </text>
      <text x="19" y="45" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#57534E">
        9
      </text>
      {/* Hour hand */}
      <line
        x1="42"
        y1="42"
        x2="42"
        y2="23"
        stroke="#1C1917"
        strokeWidth="3.4"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 42 42)`}
      />
      {/* Minute hand */}
      <line
        x1="42"
        y1="42"
        x2="42"
        y2="14"
        stroke="#B83227"
        strokeWidth="2.2"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 42 42)`}
      />
      <circle cx="42" cy="42" r="3" fill="#1C1917" />
    </svg>
  );
};

export const MarketClassifierSprintGame: React.FC<SharedGameProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi,
  sfxEnabled,
  errorTexts,
  initialMistakesOnly,
  dailyMode,
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';

  const mistakeClassifierPool = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    return CLASSIFIER_SPRINT_BANK.filter((d) => {
      const cleanNoun = d.nounZh.replace(/（.*）/g, '').trim();
      const phraseZh = `${d.qtyZh}${d.correctClassifier.zh}${cleanNoun}`;
      const phrasePy = `${d.qtyPy} ${d.correctClassifier.py} ${d.nounPy}`;
      return (
        errorTexts.has(normalizeErrorKey(phraseZh)) ||
        errorTexts.has(normalizeErrorKey(phrasePy)) ||
        errorTexts.has(normalizeErrorKey(cleanNoun))
      );
    });
  }, [errorTexts]);

  const mistakeErLiangPool = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    return ER_LIANG_BANK.filter(
      (item) =>
        errorTexts.has(normalizeErrorKey(item.fullZh)) ||
        errorTexts.has(normalizeErrorKey(item.fullPy))
    );
  }, [errorTexts]);

  const hasClockMistakes = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return false;
    for (const key of errorTexts) {
      if (key.includes('点') || key.includes('diǎn')) return true;
    }
    return false;
  }, [errorTexts]);

  const hasCashMistakes = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return false;
    for (const key of errorTexts) {
      if (key.includes('块') || key.includes('kuài') || key.includes('元')) return true;
    }
    return false;
  }, [errorTexts]);

  const marketErrorCount =
    mistakeClassifierPool.length +
    mistakeErLiangPool.length +
    (hasClockMistakes ? 1 : 0) +
    (hasCashMistakes ? 1 : 0);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [mode, setMode] = useState<MarketMode>(
    initialMistakesOnly && marketErrorCount > 0 ? 'mistakes' : 'mixed'
  );
  const [zenMode, setZenMode] = useState<boolean>(false);
  const [audioOnlyMode, setAudioOnlyMode] = useState<boolean>(false);

  const totalRounds = dailyMode
    ? dailyMode.targetCount
    : mode === 'mistakes' && marketErrorCount > 0
    ? Math.min(12, Math.max(6, marketErrorCount * 2))
    : 12;

  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [round, setRound] = useState<MarketRound | null>(null);
  const [keypadVal, setKeypadVal] = useState('');
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [pickedErLiang, setPickedErLiang] = useState<'èr' | 'liǎng' | null>(null);
  const [resolved, setResolved] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [roundSeconds, setRoundSeconds] = useState(18);

  const classifierBagRef = useRef<NonRepeatingBag<ClassifierSprintChallenge> | null>(null);
  const mistakeClassifierBagRef = useRef<NonRepeatingBag<ClassifierSprintChallenge> | null>(null);
  const erLiangBagRef = useRef<NonRepeatingBag<ErLiangChallenge> | null>(null);
  const mistakeErLiangBagRef = useRef<NonRepeatingBag<ErLiangChallenge> | null>(null);
  const repeatAudioTimerRef = useRef<number | null>(null);
  const lastCashRef = useRef<string | undefined>(undefined);
  const lastClockRef = useRef<string | undefined>(undefined);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const dailyAutoStartedRef = useRef(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundSecondsRef = useRef(18);
  const zenModeRef = useRef(zenMode);
  const audioOnlyRef = useRef(audioOnlyMode);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundSecondsRef.current = roundSeconds;
  zenModeRef.current = zenMode;
  audioOnlyRef.current = audioOnlyMode;

  const clearRepeatAudio = useCallback(() => {
    if (repeatAudioTimerRef.current !== null) {
      window.clearTimeout(repeatAudioTimerRef.current);
      repeatAudioTimerRef.current = null;
    }
  }, []);

  const speakMarketAudio = useCallback(
    (text: string, playTwice: boolean) => {
      clearRepeatAudio();
      const rate = Math.min(1.0, audioSpeed);
      if (!playTwice) {
        speakSingleText(text, rate);
        return;
      }
      speakSingleText(text, rate, 'n', () => {
        repeatAudioTimerRef.current = window.setTimeout(() => {
          repeatAudioTimerRef.current = null;
          speakSingleText(text, rate, 'n');
        }, 650);
      });
    },
    [audioSpeed, clearRepeatAudio]
  );

  const dealMarketRound = useCallback(
    (selectedMode: MarketMode, idxNum: number) => {
      let nextKind: 'cash' | 'clock' | 'classifier' | 'er_liang';
      if (selectedMode === 'mistakes') {
        const available: ('cash' | 'clock' | 'classifier' | 'er_liang')[] = [];
        if (mistakeClassifierPool.length > 0) available.push('classifier');
        if (mistakeErLiangPool.length > 0) available.push('er_liang');
        if (hasCashMistakes) available.push('cash');
        if (hasClockMistakes) available.push('clock');
        const cycle =
          available.length > 0 ? available : (['cash', 'clock', 'classifier', 'er_liang'] as const);
        nextKind = cycle[(idxNum - 1) % cycle.length];
      } else if (selectedMode === 'mixed') {
        const cycle: ('cash' | 'clock' | 'classifier' | 'er_liang')[] = [
          'cash',
          'clock',
          'classifier',
          'er_liang',
        ];
        nextKind = cycle[(idxNum - 1) % cycle.length];
      } else if (selectedMode === 'classifiers') {
        nextKind = 'classifier';
      } else {
        nextKind = selectedMode;
      }

      setKeypadVal('');
      setPickedOpt(null);
      setPickedErLiang(null);
      setResolved('idle');

      if (nextKind === 'cash') {
        const data = generateCashRegisterChallenge(lastCashRef.current);
        lastCashRef.current = data.expectedInput;
        setRound({ kind: 'cash', data });
        setRoundSeconds(20);
        roundSecondsRef.current = 20;
        speakMarketAudio(data.promptZh, audioOnlyRef.current);
      } else if (nextKind === 'clock') {
        const data = generateClockSprintChallenge(lastClockRef.current);
        lastClockRef.current = data.options[data.correctIndex].label;
        setRound({ kind: 'clock', data });
        setRoundSeconds(18);
        roundSecondsRef.current = 18;
        speakMarketAudio(data.promptZh, audioOnlyRef.current);
      } else if (nextKind === 'er_liang') {
        const data =
          selectedMode === 'mistakes' && mistakeErLiangBagRef.current
            ? mistakeErLiangBagRef.current.next()
            : erLiangBagRef.current!.next();
        setRound({ kind: 'er_liang', data });
        setRoundSeconds(15);
        roundSecondsRef.current = 15;
      } else {
        const raw =
          selectedMode === 'mistakes' && mistakeClassifierBagRef.current
            ? mistakeClassifierBagRef.current.next()
            : classifierBagRef.current!.next();
        const data = shuffleClassifierChallenge(raw);
        setRound({ kind: 'classifier', data });
        setRoundSeconds(16);
        roundSecondsRef.current = 16;
        const cleanNoun = data.nounZh.replace(/（.*）/g, '').trim();
        if (cleanNoun) {
          speakMarketAudio(cleanNoun, false);
        }
      }
    },
    [
      hasCashMistakes,
      hasClockMistakes,
      mistakeClassifierPool.length,
      mistakeErLiangPool.length,
      speakMarketAudio,
    ]
  );

  const startGame = useCallback(
    (overrideDaily = false) => {
      clearRepeatAudio();
      stopAudio();
      classifierBagRef.current = new NonRepeatingBag(CLASSIFIER_SPRINT_BANK);
      mistakeClassifierBagRef.current =
        mistakeClassifierPool.length > 0 ? new NonRepeatingBag(mistakeClassifierPool) : null;
      erLiangBagRef.current = new NonRepeatingBag(ER_LIANG_BANK);
      mistakeErLiangBagRef.current =
        mistakeErLiangPool.length > 0 ? new NonRepeatingBag(mistakeErLiangPool) : null;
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
      dealMarketRound(overrideDaily ? 'mixed' : mode, 1);
    },
    [clearRepeatAudio, dealMarketRound, mistakeClassifierPool, mistakeErLiangPool, mode]
  );

  useEffect(() => {
    if (dailyMode && !dailyAutoStartedRef.current) {
      dailyAutoStartedRef.current = true;
      setZenMode(false);
      zenModeRef.current = false;
      setAudioOnlyMode(false);
      audioOnlyRef.current = false;
      setMode('mixed');
      startGame(true);
    }
  }, [dailyMode, startGame]);

  useEffect(() => {
    return () => {
      clearRepeatAudio();
      stopAudio();
    };
  }, [clearRepeatAudio]);

  const concludeRound = useCallback(
    (isOk: boolean, activeRound: MarketRound) => {
      clearRepeatAudio();
      setResolved(isOk ? 'correct' : 'wrong');
      if (activeRound.kind === 'classifier') {
        const d = activeRound.data;
        const cleanNoun = d.nounZh.replace(/（.*）/g, '').trim();
        speakSingleText(`${d.qtyZh}${d.correctClassifier.zh}${cleanNoun}`, Math.min(1.0, audioSpeed));
      } else if (activeRound.kind === 'er_liang') {
        speakSingleText(activeRound.data.fullZh, Math.min(1.0, audioSpeed));
      }
      if (isOk) {
        const nextCombo = comboRef.current + 1;
        const speedBonus = zenModeRef.current ? 12 : Math.min(24, roundSecondsRef.current * 2);
        const audioBonus =
          audioOnlyRef.current && (activeRound.kind === 'cash' || activeRound.kind === 'clock')
            ? 10
            : 0;
        const pts = 30 + speedBonus + audioBonus + Math.min(30, nextCombo * 5);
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
        } else if (activeRound.kind === 'er_liang') {
          missedTextsRef.current.push(activeRound.data.fullZh);
          mistakesRef.current = addUniqueMistake(mistakesRef.current, {
            pinyin: activeRound.data.fullPy,
            hanzi: activeRound.data.fullZh,
            meaning: isEn ? activeRound.data.meaningEn : activeRound.data.meaningIt,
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
    [audioSpeed, clearRepeatAudio, isEn, sfxEnabled]
  );

  const nextMarketRound = useCallback(() => {
    if (roundNumRef.current >= totalRounds) {
      clearRepeatAudio();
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
      dealMarketRound(dailyMode ? 'mixed' : mode, next);
    }
  }, [clearRepeatAudio, dailyMode, dealMarketRound, mode, onFinish, totalRounds]);

  // Round countdown (disabled in Zen mode or when paused)
  useEffect(() => {
    if (phase !== 'playing' || resolved !== 'idle' || !round || zenMode) return;
    const id = window.setInterval(() => {
      const next = roundSecondsRef.current - 1;
      if (next <= 0) {
        window.clearInterval(id);
        roundSecondsRef.current = 0;
        setRoundSeconds(0);
        concludeRound(false, round);
        return;
      }
      roundSecondsRef.current = next;
      setRoundSeconds(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, resolved, round, zenMode, concludeRound]);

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
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--gold)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
          <div className="text-xs font-semibold text-[var(--gold)]">
            {isEn ? 'Game 05 · Practical Reflexes' : 'Gioco 05 · Numeri, Ore, Prezzi & Classificatori'}
          </div>
          <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
            {isEn ? 'Market & Classifiers Sprint' : 'Cassa & Classificatori Sprint'}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            {isEn
              ? 'Four practical real-world drills: punch market receipt prices on a cash register (with optional Audio-Only mode), read live analog clocks, catch HSK 1 classifiers with visual shape cues, and master the èr vs liǎng trap.'
              : 'Quattro prove pratiche da vita reale: digita scontrini e numeri in cassa (anche in Solo Audio), abbina orologi analogici nitidi, cattura i classificatori HSK 1 con icone di forma e vinci il tranello èr vs liǎng.'}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                {isEn ? 'Sprint mode' : 'Modalità sprint'}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={marketErrorCount === 0}
                  onClick={() => setMode('mistakes')}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                    mode === 'mistakes'
                      ? 'bg-[var(--hsk-red)] text-white'
                      : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/55 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                  }`}
                >
                  {isEn
                    ? `My Mistakes (${marketErrorCount})`
                    : `Solo i miei errori (${marketErrorCount})`}
                </button>
                {(
                  [
                    ['mixed', isEn ? 'Market Mix (All 4)' : 'Mercato Misto (Tutti e 4)'],
                    ['cash', isEn ? 'Cash Register (Receipt & ¥)' : 'Cassa Scontrino (Numeri & ¥)'],
                    ['clock', isEn ? 'Live Clocks (diǎn/bàn/kè)' : 'Orologio Live (diǎn/bàn/kè)'],
                    ['classifiers', isEn ? 'Classifiers + Shapes (28)' : 'Classificatori + Forme (28)'],
                    ['er_liang', isEn ? 'Trap: èr vs liǎng (18)' : 'Tranello èr vs liǎng (18)'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMode(id)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                  {isEn ? 'Cash & Clock reading mode' : 'Modalità Cassa & Orologi'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAudioOnlyMode(false)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      !audioOnlyMode
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    {isEn ? 'Text + Audio' : 'Testo + Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAudioOnlyMode(true)}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      audioOnlyMode
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    {isEn ? 'Audio Only (2× Ear)' : 'Solo Audio (Orecchio 2×)'}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                  {isEn ? 'Pace / Timer' : 'Ritmo / Timer'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setZenMode(false)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      !zenMode
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    {isEn ? 'Timed (15s–20s)' : 'A tempo (15s–20s)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZenMode(true)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      zenMode
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    {isEn ? 'Zen (No timer)' : 'Zen (Senza timer)'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startGame(false)}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              {isEn ? `Start ${totalRounds}-Round Sprint` : `Avvia Sprint ${totalRounds} Turni`}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[46px] rounded-[5px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'Back to Arcade' : 'Torna alla Sala Giochi'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[8px] border border-[var(--border-strong)] bg-white overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
      <div className="h-1 w-full bg-[var(--gold)]" aria-hidden="true" />
      {/* HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 text-sm tabular-nums">
          <div className="font-bold text-[var(--ink)]">
            {isEn ? `Round ${roundNum}/${totalRounds}` : `Turno ${roundNum}/${totalRounds}`}
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Time' : 'Tempo'} </span>
            <span
              className={`font-bold ${
                !zenMode && roundSeconds <= 5 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {zenMode ? 'Zen ∞' : `${roundSeconds}s`}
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
        <div className="flex items-center gap-1.5 sm:gap-2">
          {round && (round.kind === 'cash' || round.kind === 'clock') && (
            <button
              type="button"
              onClick={() => setAudioOnlyMode((v) => !v)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                audioOnlyMode
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                  : 'border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-cream)]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {audioOnlyMode
                  ? isEn
                    ? 'Audio Only'
                    : 'Solo Audio'
                  : isEn
                  ? 'Text + Audio'
                  : 'Testo + Audio'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              clearRepeatAudio();
              stopAudio();
              setPhase((p) => (p === 'playing' ? 'paused' : 'playing'));
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Exit' : 'Esci'}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {phase === 'paused' ? (
          <div className="py-14 text-center rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]">
            <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Sprint paused' : 'Sprint in pausa'}
            </p>
            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="mt-3 min-h-[44px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Play className="h-4 w-4" />
              {isEn ? 'Resume' : 'Riprendi'}
            </button>
          </div>
        ) : (
          <>
            {/* SUB-MODE A: CASH REGISTER RECEIPT & KEYPAD */}
            {round?.kind === 'cash' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
                <div className="rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-dashed border-[var(--border-strong)]">
                    <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[var(--gold)]">
                      <Receipt className="h-3.5 w-3.5" />
                      {round.data.subKind === 'price'
                        ? isEn
                          ? 'HSK 1 Market Receipt · RMB ¥'
                          : 'Scontrino Mercato HSK 1 · RMB ¥'
                        : isEn
                        ? 'Speed Number Decode (1–99)'
                        : 'Decodifica Rapida Numero (1–99)'}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakMarketAudio(round.data.promptZh, false)}
                      aria-label={isEn ? 'Replay audio' : 'Riascolta audio'}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>{isEn ? 'Replay' : 'Riascolta'}</span>
                    </button>
                  </div>

                  {round.data.subKind === 'price' && round.data.itemIt && (
                    <div className="mt-3 flex items-baseline justify-between gap-2 text-xs sm:text-sm pb-2.5 border-b border-dashed border-[var(--border)]">
                      <span className="font-semibold text-[var(--ink)]">
                        1× {isEn ? round.data.itemEn : round.data.itemIt}
                      </span>
                      <span className="text-[var(--muted)] font-medium">
                        {round.data.itemPy}
                        {showHanzi && round.data.itemZh ? ` · ${round.data.itemZh}` : ''}
                      </span>
                    </div>
                  )}

                  {audioOnlyMode && resolved === 'idle' ? (
                    <div className="mt-4 py-4 text-center rounded-[5px] border border-dashed border-[var(--border-strong)] bg-white">
                      <Headphones className="h-6 w-6 text-[var(--gold)] mx-auto" />
                      <div className="mt-1.5 text-sm font-bold text-[var(--ink)]">
                        {isEn ? 'Audio-Only Ear Challenge (2×)' : 'Modalità Solo Audio (2×)'}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {isEn
                          ? 'Listen carefully and type the exact amount on the register.'
                          : 'Ascolta con attenzione e digita la cifra esatta sul tastierino.'}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <div className="text-xl sm:text-3xl font-bold leading-snug">
                        <PinyinText text={round.data.promptPy} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-sm sm:text-base text-[var(--muted)] mt-0.5">
                          {round.data.promptZh}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="mt-3 text-[11px] sm:text-xs text-[var(--muted)]">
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
                        className="min-h-[50px] rounded-[5px] border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[#FAF7F1] hover:bg-[var(--bg-sand)] active:translate-y-[1px] text-lg font-bold font-mono tabular-nums text-[var(--ink)] cursor-pointer disabled:opacity-50"
                      >
                        {digit}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={resolved !== 'idle' || round.data.subKind === 'number'}
                      onClick={() => handleKeypadPress('.')}
                      className="min-h-[50px] rounded-[5px] border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[#FAF7F1] hover:bg-[var(--bg-sand)] active:translate-y-[1px] text-lg font-bold font-mono text-[var(--ink)] cursor-pointer disabled:opacity-35"
                    >
                      .
                    </button>
                    <button
                      type="button"
                      disabled={resolved !== 'idle'}
                      onClick={() => handleKeypadPress('0')}
                      className="min-h-[50px] rounded-[5px] border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[#FAF7F1] hover:bg-[var(--bg-sand)] active:translate-y-[1px] text-lg font-bold font-mono text-[var(--ink)] cursor-pointer disabled:opacity-50"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      disabled={resolved !== 'idle'}
                      onClick={() => handleKeypadPress('DEL')}
                      aria-label={isEn ? 'Delete' : 'Cancella'}
                      className="min-h-[50px] rounded-[5px] border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] active:translate-y-[1px] flex items-center justify-center text-[var(--ink)] cursor-pointer disabled:opacity-50"
                    >
                      <Delete className="h-5 w-5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={resolved !== 'idle' || !keypadVal}
                    onClick={() => handleKeypadPress('OK')}
                    className="mt-2.5 w-full min-h-[48px] rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] disabled:opacity-45 cursor-pointer"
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
              <div>
                <div className="rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5 text-center">
                  <div className="text-xs font-semibold text-[var(--muted)]">
                    {isEn ? 'Select the matching clock time' : 'Seleziona l’orologio corrispondente'}
                  </div>
                  {audioOnlyMode && resolved === 'idle' ? (
                    <div className="mt-2.5 text-sm font-bold text-[var(--ink)]">
                      {isEn ? 'Audio-Only Clock (2×)' : 'Solo Audio · Ascolta l’orario (2×)'}
                    </div>
                  ) : (
                    <>
                      <div className="mt-2 text-2xl sm:text-3xl font-bold">
                        <PinyinText text={round.data.promptPy} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="hanzi-text text-sm text-[var(--muted)] mt-1">
                          {round.data.promptZh}
                        </div>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => speakMarketAudio(round.data.promptZh, false)}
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
                      'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                    if (resolved !== 'idle') {
                      if (isCorrectOpt) {
                        cls = 'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                      } else if (isPicked) {
                        cls = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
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
                        className={`rounded-[6px] border p-3 sm:p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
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

            {/* SUB-MODE C: CLASSIFIER CATCHER WITH VISUAL SHAPE CUES */}
            {round?.kind === 'classifier' && (
              <div>
                <div className="rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5 text-center">
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
                    <ClassifierShapeIcon category={round.data.shapeCategory} />
                    <span>
                      {isEn ? round.data.shapeCueEn : round.data.shapeCueIt}
                    </span>
                  </div>
                  <div className="mt-2.5 text-2xl sm:text-3xl font-bold flex flex-wrap items-center justify-center gap-2.5">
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
                      'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                    if (resolved !== 'idle') {
                      if (isCorrectOpt) {
                        cls = 'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                      } else if (isPicked) {
                        cls = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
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

            {/* SUB-MODE D: ÈR VS LIǍNG TRAP */}
            {round?.kind === 'er_liang' && (
              <div>
                <div className="rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5 text-center">
                  <div className="text-xs font-semibold text-[var(--gold)]">
                    {isEn
                      ? 'Classic HSK 1 Trap · Choose èr (二) or liǎng (两)'
                      : 'Tranello classico HSK 1 · Scegli èr (二) oppure liǎng (两)'}
                  </div>
                  <div className="mt-2.5 text-2xl sm:text-3xl font-bold flex flex-wrap items-center justify-center gap-2">
                    {round.data.beforePy && (
                      <PinyinText text={round.data.beforePy} toneColors={toneColors} />
                    )}
                    <span
                      className={`inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[4px] border-2 border-dashed text-xl font-extrabold ${
                        resolved === 'correct'
                          ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]'
                          : resolved === 'wrong'
                          ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                          : 'border-[var(--ink)] bg-white text-[var(--muted)]'
                      }`}
                    >
                      {resolved !== 'idle' ? round.data.correctWord : '2?'}
                    </span>
                    {round.data.afterPy && (
                      <PinyinText text={round.data.afterPy} toneColors={toneColors} />
                    )}
                  </div>
                  <div className="mt-2 text-sm font-medium text-[var(--muted)]">
                    “{isEn ? round.data.meaningEn : round.data.meaningIt}”
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        val: 'èr' as const,
                        zh: '二',
                        subIt: 'Numeri, date, ordinali, 12/22...',
                        subEn: 'Digits, dates, ordinals, 12/22...',
                      },
                      {
                        val: 'liǎng' as const,
                        zh: '两',
                        subIt: 'Quantità 2 + classificatore / ore 2',
                        subEn: 'Qty 2 + classifier / 2 o’clock',
                      },
                    ] as const
                  ).map((opt) => {
                    const isCorrectOpt = opt.val === round.data.correctWord;
                    const isPicked = pickedErLiang === opt.val;
                    let cls =
                      'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                    if (resolved !== 'idle') {
                      if (isCorrectOpt) {
                        cls = 'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                      } else if (isPicked) {
                        cls = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
                      } else {
                        cls = 'border-[var(--border)] bg-white opacity-50';
                      }
                    }
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        disabled={resolved !== 'idle'}
                        onClick={() => {
                          setPickedErLiang(opt.val);
                          concludeRound(isCorrectOpt, round);
                        }}
                        className={`min-h-[84px] rounded-[6px] border p-4 text-center transition-all cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <div className="text-2xl font-bold">
                          <PinyinText text={opt.val} toneColors={toneColors} />
                          {showHanzi && (
                            <span className="hanzi-text text-lg text-[var(--muted)] ml-1.5">
                              {opt.zh}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[11px] sm:text-xs text-[var(--muted)]">
                          {isEn ? opt.subEn : opt.subIt}
                        </div>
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
                        {isEn ? 'Exact value:' : 'Valore esatto:'} {round.data.displayAnswer} (
                        {round.data.promptPy})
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
                    {round.kind === 'er_liang' && (
                      <span>
                        {round.data.fullPy} — {isEn ? round.data.ruleEn : round.data.ruleIt}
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
          </>
        )}
      </div>
    </div>
  );
};
