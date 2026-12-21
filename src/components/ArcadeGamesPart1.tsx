import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Headphones,
  Heart,
  Lightbulb,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed, VocabCategoryKey } from '../types';
import { CATEGORIES, RAW_VOCAB } from '../data/vocabData';
import {
  AUDIO_SNIPER_CURATED,
  AUDIO_SNIPER_PHRASES,
  type AudioSniperRound,
  type MatchBlitzPair,
  NonRepeatingBag,
  OPPOSITES_BANK,
  TONE_DROP_BANK,
  TONE_DROP_BISYLLABIC_BANK,
  type ToneDropItem,
  buildDynamicAudioSniperRound,
  buildMatchBlitzWave,
  buildOppositesWave,
  shuffleAudioSniperRound,
  shuffleCopy,
} from '../data/arcadeData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import {
  playArcadeHit,
  playArcadeMiss,
  playArcadeTick,
  playArcadeWaveClear,
} from '../utils/arcadeAudioFx';
import { normalizeErrorKey } from '../utils/arcadeStorage';

export type ArcadeGameId =
  | 'match_blitz'
  | 'tone_drop'
  | 'audio_sniper'
  | 'syntax_train'
  | 'market_sprint'
  | 'spatial_compass';

export interface ArcadeMistakeDetail {
  pinyin: string;
  hanzi?: string;
  meaning: string;
  tip?: string;
}

export type ToneAccuracyMap = Record<1 | 2 | 3 | 4, { correct: number; total: number }>;

export interface ArcadeGameResult {
  gameId: ArcadeGameId;
  score: number;
  correctCount: number;
  totalAttempts: number;
  maxCombo: number;
  wavesOrRounds: number;
  missedTexts: string[];
  mistakes: ArcadeMistakeDetail[];
  toneStats?: ToneAccuracyMap;
}

export interface DailyStageConfig {
  targetCount: number;
  stageIndex: number;
  totalStages: number;
}

export interface SharedGameProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi: boolean;
  sfxEnabled: boolean;
  errorTexts?: Set<string>;
  initialMistakesOnly?: boolean;
  dailyMode?: DailyStageConfig;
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
// GAME 1: PINYIN MATCH BLITZ (Vocabolario & Memoria Rapida)
// ============================================================================

type MatchDurationSetting = 45 | 60 | 'untimed';
type MatchDisplayMode = 'pinyin' | 'audio_only' | 'opposites';

export const PinyinMatchBlitzGame: React.FC<SharedGameProps> = ({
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

  const mistakeVocabPool = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    return RAW_VOCAB.filter(
      (w) =>
        errorTexts.has(normalizeErrorKey(w.hanzi)) ||
        errorTexts.has(normalizeErrorKey(w.pinyin))
    );
  }, [errorTexts]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [category, setCategory] = useState<VocabCategoryKey>('all');
  const [useMistakesOnly, setUseMistakesOnly] = useState<boolean>(
    Boolean(initialMistakesOnly && mistakeVocabPool.length > 0)
  );
  const [displayMode, setDisplayMode] = useState<MatchDisplayMode>('pinyin');
  const [durationSetting, setDurationSetting] = useState<MatchDurationSetting>(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [wavesCleared, setWavesCleared] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);

  const [leftCol, setLeftCol] = useState<MatchBlitzPair[]>([]);
  const [rightCol, setRightCol] = useState<MatchBlitzPair[]>([]);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<{ leftId: string; rightId: string } | null>(null);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [waveBonusBanner, setWaveBonusBanner] = useState(false);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const prevWaveIdsRef = useRef<Set<string>>(new Set());
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const hintTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const dailyAutoStartedRef = useRef(false);

  const scoreRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const attemptsRef = useRef(0);
  const wavesRef = useRef(0);
  const timeLeftRef = useRef(timeLeft);
  const durationSettingRef = useRef<MatchDurationSetting>(durationSetting);
  const displayModeRef = useRef<MatchDisplayMode>(displayMode);

  scoreRef.current = score;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  attemptsRef.current = totalAttempts;
  wavesRef.current = wavesCleared;
  timeLeftRef.current = timeLeft;
  durationSettingRef.current = durationSetting;
  displayModeRef.current = displayMode;

  const finishRun = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    stopAudio();
    if (!dailyMode && attemptsRef.current === 0) {
      onExit();
      return;
    }
    onFinish({
      gameId: 'match_blitz',
      score: scoreRef.current,
      correctCount: correctRef.current,
      totalAttempts: attemptsRef.current,
      maxCombo: maxComboRef.current,
      wavesOrRounds: wavesRef.current,
      missedTexts: [...missedTextsRef.current],
      mistakes: [...mistakesRef.current],
    });
  }, [dailyMode, onExit, onFinish]);

  const dealWave = useCallback(
    (cat: VocabCategoryKey, mistakesFlag: boolean, modeOverride?: MatchDisplayMode) => {
      const activeMode = modeOverride ?? displayModeRef.current;
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
      setHintPairId(null);

      let pairs: MatchBlitzPair[];
      if (activeMode === 'opposites') {
        if (seenIdsRef.current.size >= OPPOSITES_BANK.length - 5) {
          seenIdsRef.current.clear();
        }
        pairs = buildOppositesWave(seenIdsRef.current, 6, prevWaveIdsRef.current);
      } else {
        const customPool = mistakesFlag && mistakeVocabPool.length > 0 ? mistakeVocabPool : undefined;
        const catPoolSize = customPool
          ? customPool.length
          : cat === 'all'
          ? RAW_VOCAB.length
          : RAW_VOCAB.filter((w) => w.category === cat).length;
        if (seenIdsRef.current.size >= Math.max(6, catPoolSize - 5)) {
          seenIdsRef.current.clear();
        }
        pairs = buildMatchBlitzWave(cat, seenIdsRef.current, 6, prevWaveIdsRef.current, customPool);
      }

      prevWaveIdsRef.current = new Set(pairs.map((p) => p.id));
      pairs.forEach((p) => seenIdsRef.current.add(p.id));
      setLeftCol(shuffleCopy(pairs));
      setRightCol(shuffleCopy(pairs));
      setMatchedIds(new Set());
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setWrongFlash(null);
    },
    [mistakeVocabPool]
  );

  const startGame = useCallback(
    (overrideDaily = false) => {
      stopAudio();
      finishedRef.current = false;
      seenIdsRef.current.clear();
      prevWaveIdsRef.current.clear();
      missedTextsRef.current = [];
      mistakesRef.current = [];
      const activeDuration = overrideDaily ? 75 : durationSettingRef.current;
      const initialSecs = typeof activeDuration === 'number' ? activeDuration : 0;
      setTimeLeft(initialSecs);
      timeLeftRef.current = initialSecs;
      setScore(0);
      scoreRef.current = 0;
      setCombo(0);
      setMaxCombo(0);
      maxComboRef.current = 0;
      setWavesCleared(0);
      wavesRef.current = 0;
      setCorrectCount(0);
      correctRef.current = 0;
      setTotalAttempts(0);
      attemptsRef.current = 0;
      dealWave(
        overrideDaily ? 'all' : category,
        overrideDaily ? false : useMistakesOnly,
        overrideDaily ? 'pinyin' : displayModeRef.current
      );
      setPhase('playing');
    },
    [category, dealWave, useMistakesOnly]
  );

  useEffect(() => {
    if (dailyMode && !dailyAutoStartedRef.current) {
      dailyAutoStartedRef.current = true;
      setDurationSetting(60);
      durationSettingRef.current = 60;
      setDisplayMode('pinyin');
      displayModeRef.current = 'pinyin';
      startGame(true);
    }
  }, [dailyMode, startGame]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      stopAudio();
    };
  }, []);

  const isTimed = Boolean(dailyMode) || durationSetting !== 'untimed';
  const baseTimerTotal = dailyMode ? 75 : typeof durationSetting === 'number' ? durationSetting : 60;

  useEffect(() => {
    if (phase !== 'playing' || !isTimed) return;
    const timer = window.setInterval(() => {
      const next = timeLeftRef.current - 1;
      if (next <= 0) {
        window.clearInterval(timer);
        timeLeftRef.current = 0;
        setTimeLeft(0);
        finishRun();
        return;
      }
      timeLeftRef.current = next;
      setTimeLeft(next);
      if (next <= 5) playArcadeTick(sfxEnabled);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, isTimed, finishRun, sfxEnabled]);

  const resolvePair = useCallback(
    (lId: string, rId: string) => {
      setTotalAttempts((n) => n + 1);
      attemptsRef.current += 1;
      if (lId === rId) {
        const nextCombo = combo + 1;
        const mult = Math.min(4, 1 + Math.floor(nextCombo / 3));
        const pts = (displayMode === 'audio_only' ? 25 : 20) * mult;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
        setScore((s) => s + pts);
        scoreRef.current += pts;
        setCorrectCount((c) => c + 1);
        correctRef.current += 1;
        playArcadeHit(sfxEnabled, nextCombo);

        const nextMatched = new Set(matchedIds);
        nextMatched.add(lId);
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        setSelectedRightId(null);

        if (nextMatched.size >= leftCol.length) {
          playArcadeWaveClear(sfxEnabled);
          const nextWaves = wavesRef.current + 1;
          setWavesCleared(nextWaves);
          wavesRef.current = nextWaves;
          setScore((s) => s + 60);
          scoreRef.current += 60;
          if (isTimed && !dailyMode) {
            const boosted = Math.min(90, timeLeftRef.current + 6);
            timeLeftRef.current = boosted;
            setTimeLeft(boosted);
          }
          setWaveBonusBanner(true);
          window.setTimeout(() => {
            setWaveBonusBanner(false);
            if (dailyMode && nextWaves >= dailyMode.targetCount) {
              finishRun();
            } else {
              dealWave(dailyMode ? 'all' : category, dailyMode ? false : useMistakesOnly);
            }
          }, 340);
        }
      } else {
        setCombo(0);
        playArcadeMiss(sfxEnabled);
        setWrongFlash({ leftId: lId, rightId: rId });
        const leftItem = leftCol.find((x) => x.id === lId);
        if (leftItem) {
          missedTextsRef.current.push(leftItem.hanzi);
          mistakesRef.current = addUniqueMistake(mistakesRef.current, {
            pinyin:
              displayMode === 'opposites' && leftItem.rightPinyin
                ? `${leftItem.pinyin} ↔ ${leftItem.rightPinyin}`
                : leftItem.pinyin,
            hanzi:
              displayMode === 'opposites' && leftItem.rightHanzi
                ? `${leftItem.hanzi}/${leftItem.rightHanzi}`
                : leftItem.hanzi,
            meaning:
              displayMode === 'opposites' && leftItem.rightMeaning
                ? `${leftItem.meaning} ↔ ${leftItem.rightMeaning}`
                : leftItem.meaning,
          });
        }
        window.setTimeout(() => {
          setWrongFlash(null);
          setSelectedLeftId(null);
          setSelectedRightId(null);
        }, 320);
      }
    },
    [
      combo,
      displayMode,
      matchedIds,
      leftCol,
      sfxEnabled,
      isTimed,
      dailyMode,
      finishRun,
      dealWave,
      category,
      useMistakesOnly,
    ]
  );

  const handleUseHint = () => {
    if (phase !== 'playing' || hintPairId) return;
    const unmatched = leftCol.find((item) => !matchedIds.has(item.id));
    if (!unmatched) return;
    setHintPairId(unmatched.id);
    setCombo(0);
    setScore((s) => {
      const next = Math.max(0, s - 10);
      scoreRef.current = next;
      return next;
    });
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      hintTimerRef.current = null;
      setHintPairId(null);
    }, 1800);
  };

  const handlePickLeft = (item: MatchBlitzPair) => {
    if (phase !== 'playing' || matchedIds.has(item.id) || wrongFlash) return;
    speakSingleText(item.hanzi, Math.min(1.08, audioSpeed));
    if (selectedRightId) {
      resolvePair(item.id, selectedRightId);
    } else {
      setSelectedLeftId((prev) => (prev === item.id ? null : item.id));
    }
  };

  const handlePickRight = (item: MatchBlitzPair) => {
    if (phase !== 'playing' || matchedIds.has(item.id) || wrongFlash) return;
    if (displayMode === 'opposites' && item.rightHanzi) {
      speakSingleText(item.rightHanzi, Math.min(1.08, audioSpeed));
    }
    if (selectedLeftId) {
      resolvePair(selectedLeftId, item.id);
    } else {
      setSelectedRightId((prev) => (prev === item.id ? null : item.id));
    }
  };

  if (phase === 'ready') {
    const startLabel =
      durationSetting === 'untimed'
        ? isEn
          ? 'Start Untimed Practice'
          : 'Inizia Senza Timer'
        : isEn
        ? `Start ${durationSetting}s Blitz`
        : `Inizia Blitz ${durationSetting}s`;

    return (
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--hsk-red)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
        <div className="text-xs font-semibold text-[var(--hsk-red)]">
          {isEn ? 'Game 01 · Vocabulary & Speed Recall' : 'Gioco 01 · Vocabolario & Memoria Rapida'}
        </div>
        <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
          Pinyin Match Blitz
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Match 6 cards on the left with their meanings on the right, switch to Audio-Only ear training, or challenge HSK 1 Opposites (dà ↔ xiǎo, lěng ↔ rè). Pick 45s, 60s, or untimed play.'
            : 'Abbina le 6 tessere a sinistra ai significati a destra, attiva Solo Audio per l’orecchio oppure sfida i Contrari HSK 1 (dà ↔ xiǎo, lěng ↔ rè). Scegli 45s, 60s o senza timer.'}
        </p>

        {/* Display Mode + Duration Row */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Card mode' : 'Modalità tessere'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDisplayMode('pinyin')}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-[5px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  displayMode === 'pinyin'
                    ? 'bg-[var(--ink)] text-[#FAF7F1] border border-[var(--ink)]'
                    : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-sand)]/70'
                }`}
              >
                {isEn ? 'Pinyin + Audio' : 'Pinyin + Audio'}
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('audio_only')}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  displayMode === 'audio_only'
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                <Headphones className="h-3.5 w-3.5" />
                {isEn ? 'Audio Only' : 'Solo Audio'}
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('opposites')}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  displayMode === 'opposites'
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {isEn ? 'HSK 1 Opposites (18)' : 'Contrari HSK 1 (18)'}
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Session duration' : 'Durata partita'}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  [45, '45s'],
                  [60, '60s'],
                  ['untimed', isEn ? '∞ No timer' : '∞ Senza timer'],
                ] as const
              ).map(([dur, lbl]) => (
                <button
                  key={String(dur)}
                  type="button"
                  onClick={() => setDurationSetting(dur)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    durationSetting === dur
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category & My Mistakes Deck (hidden when Opposites is chosen) */}
        {displayMode === 'opposites' ? (
          <div className="mt-4 rounded-[5px] border border-[var(--border)] bg-white px-3.5 py-2.5 text-xs text-[var(--muted)]">
            {isEn
              ? 'Opposites Deck active: pair 18 HSK 1 antonyms (dà ↔ xiǎo, lěng ↔ rè, qù ↔ lái, mǎi ↔ mài, kāi ↔ guān). Left & right sides shuffle randomly on every wave.'
              : 'Mazzo Contrari attivo: abbina 18 coppie di opposti HSK 1 (dà ↔ xiǎo, lěng ↔ rè, qù ↔ lái, mǎi ↔ mài, kāi ↔ guān). Sinistra e destra si mescolano casualmente a ogni ondata.'}
          </div>
        ) : (
          <div className="mt-4">
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Choose HSK 1 deck' : 'Scegli mazzo HSK 1'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={mistakeVocabPool.length === 0}
                onClick={() => setUseMistakesOnly(true)}
                className={`min-h-[44px] px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                  useMistakesOnly
                    ? 'bg-[var(--hsk-red)] text-white'
                    : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/55 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                }`}
              >
                {isEn
                  ? `My Mistakes (${mistakeVocabPool.length})`
                  : `Solo i miei errori (${mistakeVocabPool.length})`}
              </button>
              {CATEGORIES.map((c) => {
                const active = !useMistakesOnly && category === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => {
                      setUseMistakesOnly(false);
                      setCategory(c.key);
                    }}
                    className={`min-h-[44px] px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startGame(false)}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {startLabel}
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

  const mult = Math.min(4, 1 + Math.floor(combo / 3));

  return (
    <div className="rounded-[8px] border border-[var(--border-strong)] bg-white overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
      <div className="h-1 w-full bg-[var(--hsk-red)]" aria-hidden="true" />
      {/* Compact Arcade HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 text-sm tabular-nums">
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Time' : 'Tempo'} </span>
            <span
              className={`font-bold text-base ${
                isTimed && timeLeft <= 10 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {isTimed ? `${timeLeft}s` : '∞'}
            </span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punti'} </span>
            <span className="font-bold text-base text-[var(--ink)]">{score}</span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">Combo </span>
            <span className="font-bold text-base text-[var(--forest-green)]">
              {combo} ({mult}×)
            </span>
          </div>
          <span className="text-[var(--border-strong)] hidden sm:inline">·</span>
          <div className="hidden sm:block text-xs text-[var(--muted)]">
            {dailyMode
              ? isEn
                ? `Board ${Math.min(wavesCleared + 1, dailyMode.targetCount)}/${dailyMode.targetCount}`
                : `Griglia ${Math.min(wavesCleared + 1, dailyMode.targetCount)}/${dailyMode.targetCount}`
              : isEn
              ? `Wave ${wavesCleared + 1}`
              : `Ondata ${wavesCleared + 1}`}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={phase !== 'playing' || Boolean(hintPairId) || matchedIds.size >= leftCol.length}
            onClick={handleUseHint}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--gold)] hover:bg-[#FDF6E7] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Hint (-10)' : 'Aiuto (-10)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          {!dailyMode && isTimed && (
            <button
              type="button"
              onClick={() => startGame(false)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Restart' : 'Riavvia'}</span>
            </button>
          )}
          {!dailyMode && !isTimed && (
            <button
              type="button"
              onClick={finishRun}
              className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'End' : 'Fine'}
            </button>
          )}
        </div>
      </div>

      {/* Time progress hairline (only when timed) */}
      {isTimed && (
        <div className="h-1 w-full bg-[var(--bg-sand)] overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.min(100, (timeLeft / baseTimerTotal) * 100)}%`,
              backgroundColor: timeLeft <= 10 ? 'var(--hsk-red)' : 'var(--forest-green)',
            }}
          />
        </div>
      )}

      <div className="p-4 sm:p-6">
      {waveBonusBanner && (
        <div className="mb-3 rounded-[5px] bg-[var(--forest-green-light)] border border-[#B9DEC8] px-3 py-2 text-center text-xs font-bold text-[var(--forest-green-dark)]">
          {dailyMode
            ? isEn
              ? 'Board cleared! +60 pts'
              : 'Griglia completata! +60 punti'
            : isTimed
            ? isEn
              ? 'Board cleared! +60 pts · +6s bonus'
              : 'Griglia completata! +60 punti · +6s bonus'
            : isEn
            ? 'Board cleared! +60 pts'
            : 'Griglia completata! +60 punti'}
        </div>
      )}

      {phase === 'paused' ? (
        <div className="py-16 text-center rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]">
          <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
            {isEn ? 'Game paused' : 'Partita in pausa'}
          </p>
          <button
            type="button"
            onClick={() => setPhase('playing')}
            className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Resume' : 'Riprendi'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
          {/* Left column: Pinyin or Audio-Only */}
          <div className="space-y-2 sm:space-y-2.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[var(--muted)] px-1">
              {displayMode === 'audio_only'
                ? isEn
                  ? 'Tap to hear audio'
                  : 'Tocca per ascoltare'
                : `Pinyin ${showHanzi ? '+ Hanzi' : ''}`}
            </div>
            {leftCol.map((item, idx) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedLeftId === item.id;
              const isWrong = wrongFlash?.leftId === item.id;
              const isHinted = hintPairId === item.id && !isMatched;
              const hideText = displayMode === 'audio_only' && !isMatched;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickLeft(item)}
                  className={`w-full min-h-[54px] sm:min-h-[58px] rounded-[6px] border px-2.5 sm:px-3.5 py-2 text-left transition-all duration-150 flex items-center justify-between gap-1.5 active:translate-y-[1px] ${
                    isMatched
                      ? 'border-transparent bg-[var(--bg-cream)]/60 opacity-30 cursor-default'
                      : isWrong
                      ? 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] translate-x-1'
                      : isHinted
                      ? 'border-[var(--gold)] border-b-2 bg-[#FDF6E7] ring-2 ring-[var(--gold)] cursor-pointer'
                      : isSelected
                      ? 'border-[var(--ink)] border-b-2 bg-[var(--bg-sand)] ring-1 ring-[var(--ink)] cursor-pointer'
                      : 'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[#FAF7F1] hover:bg-[var(--bg-sand)]/70 hover:border-[var(--ink)] cursor-pointer'
                  }`}
                >
                  {hideText ? (
                    <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[var(--ink)]">
                      <Volume2 className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
                      <span className="tabular-nums">
                        {isEn ? `Audio #${idx + 1}` : `Audio #${idx + 1}`}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <div className="text-[15px] sm:text-lg font-bold leading-snug break-words">
                          <PinyinText text={item.pinyin} toneColors={toneColors} />
                        </div>
                        {showHanzi && (
                          <div className="hanzi-text text-[11px] sm:text-xs text-[var(--muted)] mt-0.5">
                            {item.hanzi}
                          </div>
                        )}
                      </div>
                      {!isMatched && (
                        <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--muted)] shrink-0" />
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right column: Italian meanings or Opposite Pinyin */}
          <div className="space-y-2 sm:space-y-2.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[var(--muted)] px-1">
              {displayMode === 'opposites'
                ? isEn
                  ? 'Opposite Pinyin'
                  : 'Contrario Pinyin'
                : isEn
                ? 'Meaning'
                : 'Significato'}
            </div>
            {rightCol.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedRightId === item.id;
              const isWrong = wrongFlash?.rightId === item.id;
              const isHinted = hintPairId === item.id && !isMatched;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickRight(item)}
                  className={`w-full min-h-[54px] sm:min-h-[58px] rounded-[6px] border px-2.5 sm:px-3.5 py-2 text-left transition-all duration-150 flex items-center justify-between gap-1.5 active:translate-y-[1px] ${
                    isMatched
                      ? 'border-transparent bg-[var(--bg-cream)]/60 opacity-30 cursor-default'
                      : isWrong
                      ? 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] -translate-x-1'
                      : isHinted
                      ? 'border-[var(--gold)] border-b-2 bg-[#FDF6E7] ring-2 ring-[var(--gold)] cursor-pointer'
                      : isSelected
                      ? 'border-[var(--ink)] border-b-2 bg-[var(--bg-sand)] ring-1 ring-[var(--ink)] cursor-pointer'
                      : 'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] cursor-pointer'
                  }`}
                >
                  {displayMode === 'opposites' && item.rightPinyin ? (
                    <>
                      <div className="min-w-0">
                        <div className="text-[15px] sm:text-lg font-bold leading-snug break-words">
                          <PinyinText text={item.rightPinyin} toneColors={toneColors} />
                        </div>
                        {showHanzi && item.rightHanzi && (
                          <div className="hanzi-text text-[11px] sm:text-xs text-[var(--muted)] mt-0.5">
                            {item.rightHanzi}
                          </div>
                        )}
                      </div>
                      {!isMatched && (
                        <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--muted)] shrink-0" />
                      )}
                    </>
                  ) : (
                    <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--ink)] leading-snug line-clamp-2">
                      {item.meaning}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

// ============================================================================
// SHARED LIVES SELECTOR (1..20 OR UNLIMITED) FOR ARCADE SURVIVAL GAMES
// ============================================================================

type LivesSetting = number | 'unlimited';

const LIVES_PRESETS: LivesSetting[] = [1, 3, 5, 10, 'unlimited'];

const LivesSelector: React.FC<{
  value: LivesSetting;
  onChange: (next: LivesSetting) => void;
  isEn: boolean;
}> = ({ value, onChange, isEn }) => {
  const numericVal = typeof value === 'number' ? value : 3;
  return (
    <div>
      <div className="text-xs font-semibold text-[var(--muted)] mb-2">
        {isEn ? 'Lives (1 to unlimited)' : 'Vite (da 1 a illimitate)'}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {LIVES_PRESETS.map((preset) => {
          const active = value === preset;
          return (
            <button
              key={String(preset)}
              type="button"
              onClick={() => onChange(preset)}
              className={`min-h-[44px] px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                active
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {preset === 'unlimited'
                ? isEn
                  ? '∞ Unlimited'
                  : '∞ Illimitate'
                : `${preset} ${preset === 1 ? (isEn ? 'life' : 'vita') : isEn ? 'lives' : 'vite'}`}
            </button>
          );
        })}

        {/* Fine-grained stepper for any custom count (e.g., 2, 4, 7...) */}
        <div
          className="inline-flex items-center rounded-[4px] border border-[var(--border)] bg-white overflow-hidden"
          role="group"
          aria-label={isEn ? 'Custom lives count' : 'Numero personalizzato di vite'}
        >
          <button
            type="button"
            onClick={() => onChange(Math.max(1, numericVal - 1))}
            disabled={typeof value === 'number' && value <= 1}
            aria-label={isEn ? 'Decrease lives' : 'Riduci vite'}
            className="min-h-[44px] min-w-[40px] flex items-center justify-center text-[var(--ink)] hover:bg-[var(--bg-cream)] disabled:opacity-35 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-2.5 text-xs font-bold text-[var(--ink)] tabular-nums min-w-[34px] text-center">
            {value === 'unlimited' ? '∞' : value}
          </span>
          <button
            type="button"
            onClick={() => onChange(typeof value === 'number' ? Math.min(20, value + 1) : 1)}
            disabled={typeof value === 'number' && value >= 20}
            aria-label={isEn ? 'Increase lives' : 'Aumenta vite'}
            className="min-h-[44px] min-w-[40px] flex items-center justify-center text-[var(--ink)] hover:bg-[var(--bg-cream)] disabled:opacity-35 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// GAME 2: TONE DROP (PIOGGIA DEI 4 TONI) — 60FPS TRANSFORM DROP + 2x AUTO AUDIO
// ============================================================================

type ToneDropSpeed = 'calm' | 'normal' | 'turbo';
type ToneDropDeck = 'all' | 'twins' | 'bisyllabic' | 'mistakes';

const createEmptyToneStats = (): ToneAccuracyMap => ({
  1: { correct: 0, total: 0 },
  2: { correct: 0, total: 0 },
  3: { correct: 0, total: 0 },
  4: { correct: 0, total: 0 },
});

const DROP_DURATION_MS: Record<ToneDropSpeed, number> = {
  calm: 10500,
  normal: 7800,
  turbo: 5200,
};

const TONE_BUTTON_META: {
  tone: 1 | 2 | 3 | 4;
  mark: string;
  labelIt: string;
  labelEn: string;
  color: string;
  svgPath: string;
}[] = [
  {
    tone: 1,
    mark: 'ā',
    labelIt: '1° Piatto',
    labelEn: '1st Flat',
    color: '#C0392B',
    svgPath: 'M 8 10 L 52 10',
  },
  {
    tone: 2,
    mark: 'á',
    labelIt: '2° Sale',
    labelEn: '2nd Rising',
    color: '#1E7A55',
    svgPath: 'M 8 28 L 52 8',
  },
  {
    tone: 3,
    mark: 'ǎ',
    labelIt: '3° Scende-Sale',
    labelEn: '3rd Dipping',
    color: '#1D5B8C',
    svgPath: 'M 8 18 L 28 30 L 52 12',
  },
  {
    tone: 4,
    mark: 'à',
    labelIt: '4° Scende',
    labelEn: '4th Falling',
    color: '#7C3AED',
    svgPath: 'M 8 8 L 52 30',
  },
];

export const ToneDropGame: React.FC<SharedGameProps> = ({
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

  const mistakeTonePool = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    const combined = [...TONE_DROP_BANK, ...TONE_DROP_BISYLLABIC_BANK];
    return combined.filter(
      (i) =>
        errorTexts.has(normalizeErrorKey(i.hanzi)) ||
        errorTexts.has(normalizeErrorKey(i.pinyin))
    );
  }, [errorTexts]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [speed, setSpeed] = useState<ToneDropSpeed>('normal');
  const [deckMode, setDeckMode] = useState<ToneDropDeck>(
    initialMistakesOnly && mistakeTonePool.length > 0 ? 'mistakes' : 'all'
  );
  const [livesConfig, setLivesConfig] = useState<LivesSetting>(dailyMode ? 'unlimited' : 3);

  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [currentItem, setCurrentItem] = useState<ToneDropItem | null>(null);
  const [dropProgress, setDropProgress] = useState(0); // 0..1
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    item: ToneDropItem;
    pickedTone: number | null;
  } | null>(null);

  const bagRef = useRef<NonRepeatingBag<ToneDropItem> | null>(null);
  const rafRef = useRef<number | null>(null);
  const dropStartRef = useRef<number>(0);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const pausedProgressRef = useRef<number>(0);
  const feedbackTimerRef = useRef<number | null>(null);
  const repeatAudioTimerRef = useRef<number | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const toneStatsRef = useRef<ToneAccuracyMap>(createEmptyToneStats());
  const finishedRef = useRef(false);

  // Latest refs for callbacks
  const livesConfigRef = useRef<LivesSetting>(livesConfig);
  const livesRef = useRef(lives);
  const scoreRef = useRef(score);
  const comboRef = useRef(combo);
  const maxComboRef = useRef(maxCombo);
  const correctRef = useRef(correctCount);
  const attemptsRef = useRef(totalAttempts);
  const currentItemRef = useRef(currentItem);
  const feedbackRef = useRef(feedback);

  livesConfigRef.current = livesConfig;
  livesRef.current = lives;
  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  attemptsRef.current = totalAttempts;
  currentItemRef.current = currentItem;
  feedbackRef.current = feedback;

  const clearRepeatAudio = useCallback(() => {
    if (repeatAudioTimerRef.current !== null) {
      window.clearTimeout(repeatAudioTimerRef.current);
      repeatAudioTimerRef.current = null;
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    clearRepeatAudio();
  }, [clearRepeatAudio]);

  const playWordTwice = useCallback(
    (text: string, rate: number) => {
      clearRepeatAudio();
      speakSingleText(text, rate, 'n', () => {
        repeatAudioTimerRef.current = window.setTimeout(() => {
          repeatAudioTimerRef.current = null;
          speakSingleText(text, rate, 'n');
        }, 650);
      });
    },
    [clearRepeatAudio]
  );

  useEffect(() => {
    return () => {
      clearTimers();
      stopAudio();
    };
  }, [clearTimers]);

  const triggerGameOver = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    stopAudio();
    if (attemptsRef.current === 0) {
      onExit();
      return;
    }
    onFinish({
      gameId: 'tone_drop',
      score: scoreRef.current,
      correctCount: correctRef.current,
      totalAttempts: attemptsRef.current,
      maxCombo: maxComboRef.current,
      wavesOrRounds: correctRef.current,
      missedTexts: [...missedTextsRef.current],
      mistakes: [...mistakesRef.current],
      toneStats: {
        1: { ...toneStatsRef.current[1] },
        2: { ...toneStatsRef.current[2] },
        3: { ...toneStatsRef.current[3] },
        4: { ...toneStatsRef.current[4] },
      },
    });
  }, [clearTimers, onExit, onFinish]);

  const spawnNext = useCallback(() => {
    if (!bagRef.current) return;
    const nextItem = bagRef.current.next();
    setCurrentItem(nextItem);
    setFeedback(null);
    setDropProgress(0);
    pausedProgressRef.current = 0;
    dropStartRef.current = performance.now();
    playWordTwice(nextItem.hanzi, Math.min(1.0, audioSpeed));
  }, [audioSpeed, playWordTwice]);

  const handleResolveTone = useCallback(
    (pickedTone: number | null) => {
      const item = currentItemRef.current;
      if (!item || feedbackRef.current) return;
      clearTimers();
      stopAudio();

      const ok = pickedTone === item.tone;
      setTotalAttempts((n) => n + 1);
      attemptsRef.current += 1;
      toneStatsRef.current[item.tone].total += 1;
      if (ok) {
        toneStatsRef.current[item.tone].correct += 1;
      }

      if (ok) {
        const nextCombo = comboRef.current + 1;
        const speedBonus = Math.round((1 - pausedProgressRef.current) * 15);
        const pts = 25 + speedBonus + Math.min(30, nextCombo * 4);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setScore((s) => s + pts);
        setCorrectCount((c) => c + 1);
        scoreRef.current += pts;
        correctRef.current += 1;
        maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
        playArcadeHit(sfxEnabled, nextCombo);
        setFeedback({ ok: true, item, pickedTone });

        feedbackTimerRef.current = window.setTimeout(() => {
          if (dailyMode && attemptsRef.current >= dailyMode.targetCount) {
            triggerGameOver();
          } else {
            spawnNext();
          }
        }, 560);
      } else {
        setCombo(0);
        playArcadeMiss(sfxEnabled);
        missedTextsRef.current.push(item.hanzi);
        mistakesRef.current = addUniqueMistake(mistakesRef.current, {
          pinyin: item.pinyin,
          hanzi: item.hanzi,
          meaning: isEn ? item.meaningEn : item.meaningIt,
          tip: isEn ? item.twinHintEn : item.twinHintIt,
        });

        const isUnlimited = Boolean(dailyMode) || livesConfigRef.current === 'unlimited';
        const nextLives = isUnlimited ? livesRef.current : livesRef.current - 1;
        if (!isUnlimited) {
          setLives(nextLives);
          livesRef.current = nextLives;
        }
        setFeedback({ ok: false, item, pickedTone });

        feedbackTimerRef.current = window.setTimeout(() => {
          if (
            (dailyMode && attemptsRef.current >= dailyMode.targetCount) ||
            (!isUnlimited && nextLives <= 0)
          ) {
            triggerGameOver();
          } else {
            spawnNext();
          }
        }, 1450);
      }
    },
    [clearTimers, dailyMode, isEn, sfxEnabled, spawnNext, triggerGameOver]
  );

  // Smooth 60fps falling animation via requestAnimationFrame
  useEffect(() => {
    if (phase !== 'playing' || !currentItem || feedback) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const baseDuration = DROP_DURATION_MS[speed];
    // Gently speed up as score increases, capped so 2x audio always fits comfortably
    const duration = Math.max(3800, baseDuration - Math.min(1800, correctCount * 65));
    dropStartRef.current = performance.now() - pausedProgressRef.current * duration;

    const tick = (now: number) => {
      const elapsed = now - dropStartRef.current;
      const p = Math.min(1, elapsed / duration);
      setDropProgress(p);
      pausedProgressRef.current = p;
      if (p >= 1) {
        handleResolveTone(null);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, currentItem, feedback, speed, correctCount, handleResolveTone]);

  // Keyboard shortcuts: 1-4 to pick tone, Space to replay audio
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        handleResolveTone(Number(e.key));
      } else if (e.code === 'Space' && currentItemRef.current) {
        e.preventDefault();
        clearRepeatAudio();
        speakSingleText(currentItemRef.current.hanzi, Math.min(1.0, audioSpeed));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleResolveTone, audioSpeed, clearRepeatAudio]);

  const togglePause = () => {
    setPhase((p) => {
      if (p === 'playing') {
        clearRepeatAudio();
        stopAudio();
        return 'paused';
      }
      return 'playing';
    });
  };

  const dailyAutoStartedRef = useRef(false);

  const startGame = useCallback(
    (overrideDaily = false) => {
      clearTimers();
      stopAudio();
      finishedRef.current = false;
      missedTextsRef.current = [];
      mistakesRef.current = [];
      toneStatsRef.current = createEmptyToneStats();
      const activeDeck = overrideDaily ? 'all' : deckMode;
      const pool =
        activeDeck === 'mistakes' && mistakeTonePool.length > 0
          ? mistakeTonePool
          : activeDeck === 'twins'
          ? TONE_DROP_BANK.filter((i) => i.isTwinPair)
          : activeDeck === 'bisyllabic'
          ? TONE_DROP_BISYLLABIC_BANK
          : TONE_DROP_BANK;
      bagRef.current = new NonRepeatingBag(pool);
      const initialLives =
        overrideDaily || livesConfigRef.current === 'unlimited'
          ? 999
          : (livesConfigRef.current as number);
      setLives(initialLives);
      livesRef.current = initialLives;
      setScore(0);
      scoreRef.current = 0;
      setCombo(0);
      comboRef.current = 0;
      setMaxCombo(0);
      maxComboRef.current = 0;
      setCorrectCount(0);
      correctRef.current = 0;
      setTotalAttempts(0);
      attemptsRef.current = 0;
      setPhase('playing');
      spawnNext();
    },
    [clearTimers, deckMode, mistakeTonePool, spawnNext]
  );

  useEffect(() => {
    if (dailyMode && !dailyAutoStartedRef.current) {
      dailyAutoStartedRef.current = true;
      setLivesConfig('unlimited');
      livesConfigRef.current = 'unlimited';
      startGame(true);
    }
  }, [dailyMode, startGame]);

  if (phase === 'ready') {
    return (
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--slate-teal)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
        <div className="text-xs font-semibold text-[var(--slate-teal)]">
          {isEn ? 'Game 02 · Tones & Listening Reflex' : 'Gioco 02 · Toni & Orecchio'}
        </div>
        <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
          Tone Drop — {isEn ? 'Rain of the 4 Tones' : 'Pioggia dei 4 Toni'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Each falling HSK 1 syllable—or 2-syllable real word—plays automatically twice (2×). Catch tone 1, 2, 3, or 4 before landing, and review your per-tone accuracy breakdown at the end.'
            : 'Ogni sillaba HSK 1 — o parola reale da 2 sillabe — viene pronunciata automaticamente 2 volte (2×). Cattura il tono 1, 2, 3 o 4 prima dell’impatto e controlla a fine partita il report di precisione sui 4 toni.'}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Syllable & Word pool' : 'Mazzo sillabe & parole'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={mistakeTonePool.length === 0}
                onClick={() => setDeckMode('mistakes')}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                  deckMode === 'mistakes'
                    ? 'bg-[var(--hsk-red)] text-white'
                    : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/55 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                }`}
              >
                {isEn
                  ? `My Mistakes (${mistakeTonePool.length})`
                  : `Solo i miei errori (${mistakeTonePool.length})`}
              </button>
              {(
                [
                  ['all', isEn ? 'All Syllables (64)' : 'Tutte le Sillabe (64)'],
                  ['twins', isEn ? 'Twin Pairs (36)' : 'Coppie Gemelle (36)'],
                  ['bisyllabic', isEn ? '2-Syllable Words (28)' : 'Parole 2 Sillabe (28)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeckMode(id)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    deckMode === id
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
              {isEn ? 'Drop speed' : 'Velocità di caduta'}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['calm', isEn ? 'Calm (10.5s)' : 'Calma (10,5s)'],
                  ['normal', isEn ? 'Normal (7.8s)' : 'Normale (7,8s)'],
                  ['turbo', isEn ? 'Turbo (5.2s)' : 'Turbo (5,2s)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSpeed(id)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    speed === id
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <LivesSelector value={livesConfig} onChange={setLivesConfig} isEn={isEn} />
        </div>

        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startGame(false)}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start Tone Drop' : 'Avvia Tone Drop'}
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
      <div className="h-1 w-full bg-[var(--slate-teal)]" aria-hidden="true" />
      {/* HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 sm:gap-4 text-sm tabular-nums">
          {dailyMode ? (
            <div className="font-bold text-[var(--ink)]">
              {isEn
                ? `Syllable ${Math.min(totalAttempts + 1, dailyMode.targetCount)}/${dailyMode.targetCount}`
                : `Sillaba ${Math.min(totalAttempts + 1, dailyMode.targetCount)}/${dailyMode.targetCount}`}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 font-bold text-[var(--hsk-red)]">
              <Heart className="h-4 w-4 fill-current" />
              <span>
                {livesConfig === 'unlimited'
                  ? isEn
                    ? 'Lives ∞'
                    : 'Vite ∞'
                  : isEn
                  ? `Lives ${lives}/${livesConfig}`
                  : `Vite ${lives}/${livesConfig}`}
              </span>
            </div>
          )}
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punti'} </span>
            <span className="font-bold text-base text-[var(--ink)]">{score}</span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">Combo </span>
            <span className="font-bold text-base text-[var(--forest-green)]">{combo}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              if (currentItem) {
                clearRepeatAudio();
                speakSingleText(currentItem.hanzi, Math.min(1.0, audioSpeed));
              }
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--ink)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>{isEn ? 'Replay' : 'Riascolta'}</span>
            <span className="hidden sm:inline text-[var(--muted)] font-normal">
              {isEn ? '(Space)' : '(Spazio)'}
            </span>
          </button>
          <button
            type="button"
            onClick={togglePause}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={triggerGameOver}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'End' : 'Fine'}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
      {/* Falling Arena */}
      <div
        ref={arenaRef}
        className="relative h-[215px] sm:h-[272px] rounded-[6px] border border-[var(--border-strong)] bg-gradient-to-b from-[#FAF7F1] to-[#F1EAE0] overflow-hidden"
      >
        {/* Subtle vertical pitch track lines */}
        <div
          className="absolute inset-y-0 left-1/4 border-l border-[var(--border)]/50 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-y-0 left-1/2 border-l border-dashed border-[var(--border-strong)]/60 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-y-0 left-3/4 border-l border-[var(--border)]/50 pointer-events-none"
          aria-hidden="true"
        />

        {/* Horizontal danger threshold line */}
        <div
          className="absolute inset-x-0 bottom-9 border-t-2 border-dashed border-[var(--hsk-red)]/45 pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute right-3 bottom-1.5 text-[11px] font-medium text-[var(--muted)] pointer-events-none">
          {isEn ? 'Landing zone · Auto 2× audio' : 'Linea di impatto · Audio 2× automatico'}
        </div>

        {phase === 'paused' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF7F1]/90">
            <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Paused' : 'In pausa'}
            </p>
            <button
              type="button"
              onClick={togglePause}
              className="mt-3 min-h-[44px] rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              {isEn ? 'Resume' : 'Riprendi'}
            </button>
          </div>
        ) : (
          currentItem && (
            <div
              className="absolute left-1/2 top-2.5 -translate-x-1/2 will-change-transform"
              style={{
                transform: `translate3d(-50%, ${Math.round(
                  dropProgress * Math.max(105, (arenaRef.current?.clientHeight || 205) - 96)
                )}px, 0)`,
              }}
            >
              <div
                className={`min-w-[136px] rounded-[6px] border px-4 sm:px-5 py-2.5 sm:py-3 text-center shadow-sm transition-colors ${
                  feedback
                    ? feedback.ok
                      ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)]'
                      : 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]'
                    : 'border-[var(--ink)] bg-white'
                }`}
              >
                <div className="text-2xl sm:text-3xl font-bold tracking-wide text-[var(--ink)] whitespace-nowrap">
                  {feedback ? (
                    <PinyinText text={currentItem.pinyin} toneColors={toneColors} />
                  ) : currentItem.isBisyllabic ? (
                    <span className="inline-flex items-baseline gap-0.5">
                      {currentItem.wordPrefixPy && (
                        <PinyinText text={currentItem.wordPrefixPy} toneColors={toneColors} />
                      )}
                      <span className="px-1.5 py-0.5 mx-0.5 rounded-[4px] border-2 border-dashed border-[var(--slate-teal)] bg-[#EFF6F6] text-[var(--ink)]">
                        {currentItem.baseSyllable}
                      </span>
                      {currentItem.wordSuffixPy && (
                        <PinyinText text={currentItem.wordSuffixPy} toneColors={toneColors} />
                      )}
                    </span>
                  ) : (
                    currentItem.baseSyllable
                  )}
                </div>
                {feedback ? (
                  <div className="mt-1 text-xs font-semibold text-[var(--ink)]">
                    {showHanzi && <span className="hanzi-text mr-1.5">{currentItem.hanzi}</span>}
                    <span>{isEn ? currentItem.meaningEn : currentItem.meaningIt}</span>
                  </div>
                ) : (
                  <div className="mt-0.5 text-[11px] font-medium text-[var(--muted)]">
                    {currentItem.isBisyllabic
                      ? isEn
                        ? 'Tone of boxed syllable (1–4)'
                        : 'Tono della sillaba nel riquadro (1–4)'
                      : isEn
                      ? 'Pick tone 1–4'
                      : 'Scegli tono 1–4'}
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {/* Miss learning tip banner inside arena bottom */}
        {feedback && !feedback.ok && (
          <div className="absolute inset-x-2.5 bottom-2.5 rounded-[4px] border border-[#F2C6C6] bg-white px-3 py-1.5 text-xs text-[var(--hsk-red-dark)] flex items-center justify-between gap-2">
            <span className="font-bold">
              {isEn ? 'Correct:' : 'Risposta:'}{' '}
              <PinyinText text={feedback.item.pinyin} toneColors={toneColors} /> ({feedback.item.tone}°) —{' '}
              {isEn ? feedback.item.meaningEn : feedback.item.meaningIt}
            </span>
            {(feedback.item.twinHintIt || feedback.item.twinHintEn) && (
              <span className="text-[var(--muted)] hidden sm:inline">
                {isEn ? feedback.item.twinHintEn : feedback.item.twinHintIt}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 4 Tactile Tone Pitch Buttons */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {TONE_BUTTON_META.map((tb) => (
          <button
            key={tb.tone}
            type="button"
            disabled={phase !== 'playing' || Boolean(feedback)}
            onClick={() => handleResolveTone(tb.tone)}
            style={{ borderBottomColor: tb.color }}
            className="min-h-[72px] sm:min-h-[80px] rounded-[6px] border border-[var(--border)] border-b-[3px] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px] transition-all px-2.5 py-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            <svg width="56" height="32" viewBox="0 0 60 36" aria-hidden="true">
              <path
                d={tb.svgPath}
                fill="none"
                stroke={tb.color}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="text-xs sm:text-sm font-bold text-[var(--ink)] whitespace-nowrap">
              {tb.mark} · {isEn ? tb.labelEn : tb.labelIt}
            </div>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
};

// ============================================================================
// GAME 3: AUDIO SNIPER (ASCOLTO LAMPO — 2x AUTO AUDIO, FRASI LAMPO & TIMER 7.5s/10s/ZEN)
// ============================================================================

type AudioSniperTimerSetting = 7500 | 10000 | 'zen';
type AudioSniperMode = 'traps' | 'phrases' | 'full300' | 'mistakes';

export const AudioSniperGame: React.FC<SharedGameProps> = ({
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

  const mistakeVocabPool = useMemo(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    return RAW_VOCAB.filter(
      (w) =>
        errorTexts.has(normalizeErrorKey(w.hanzi)) ||
        errorTexts.has(normalizeErrorKey(w.pinyin))
    );
  }, [errorTexts]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [mode, setMode] = useState<AudioSniperMode>(
    initialMistakesOnly && mistakeVocabPool.length > 0 ? 'mistakes' : 'traps'
  );
  const [timerSetting, setTimerSetting] = useState<AudioSniperTimerSetting>(7500);
  const [livesConfig, setLivesConfig] = useState<LivesSetting>(dailyMode ? 'unlimited' : 3);
  const [lives, setLives] = useState(3);
  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [currentRound, setCurrentRound] = useState<AudioSniperRound | null>(null);
  const [roundTimeMs, setRoundTimeMs] = useState(7500);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const curatedBagRef = useRef<NonRepeatingBag<AudioSniperRound> | null>(null);
  const phrasesBagRef = useRef<NonRepeatingBag<AudioSniperRound> | null>(null);
  const vocabBagRef = useRef<NonRepeatingBag<(typeof RAW_VOCAB)[number]> | null>(null);
  const mistakeBagRef = useRef<NonRepeatingBag<(typeof RAW_VOCAB)[number]> | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const advanceTimerRef = useRef<number | null>(null);
  const repeatAudioTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const dailyAutoStartedRef = useRef(false);

  const livesConfigRef = useRef<LivesSetting>(livesConfig);
  const timerSettingRef = useRef<AudioSniperTimerSetting>(timerSetting);
  const livesRef = useRef(lives);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const attemptsRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundTimeMsRef = useRef(7500);

  livesConfigRef.current = livesConfig;
  timerSettingRef.current = timerSetting;
  livesRef.current = lives;
  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  attemptsRef.current = totalAttempts;
  roundNumRef.current = roundNum;
  roundTimeMsRef.current = roundTimeMs;

  // Dynamic speed escalation every 4 streak hits (gentler in phrases mode)
  const effectiveSpeed = useMemo(() => {
    const cap = mode === 'phrases' ? 1.08 : 1.22;
    const boost = Math.min(mode === 'phrases' ? 0.14 : 0.24, Math.floor(combo / 4) * 0.07);
    return Number(Math.min(cap, audioSpeed * 0.92 + boost).toFixed(2));
  }, [audioSpeed, combo, mode]);

  const clearRepeatAudio = useCallback(() => {
    if (repeatAudioTimerRef.current !== null) {
      window.clearTimeout(repeatAudioTimerRef.current);
      repeatAudioTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    clearRepeatAudio();
  }, [clearRepeatAudio]);

  const playTargetTwice = useCallback(
    (text: string, rate: number) => {
      clearRepeatAudio();
      speakSingleText(text, rate, 'n', () => {
        repeatAudioTimerRef.current = window.setTimeout(() => {
          repeatAudioTimerRef.current = null;
          speakSingleText(text, rate, 'n');
        }, 650);
      });
    },
    [clearRepeatAudio]
  );

  const triggerGameOver = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    stopAudio();
    if (attemptsRef.current === 0) {
      onExit();
      return;
    }
    onFinish({
      gameId: 'audio_sniper',
      score: scoreRef.current,
      correctCount: correctRef.current,
      totalAttempts: attemptsRef.current,
      maxCombo: maxComboRef.current,
      wavesOrRounds: attemptsRef.current,
      missedTexts: [...missedTextsRef.current],
      mistakes: [...mistakesRef.current],
    });
  }, [clearAllTimers, onExit, onFinish]);

  const drawRound = useCallback(
    (selectedMode: AudioSniperMode, idxNum: number): AudioSniperRound => {
      if (selectedMode === 'mistakes' && mistakeBagRef.current) {
        return buildDynamicAudioSniperRound(mistakeBagRef.current.next());
      }
      if (selectedMode === 'phrases') {
        return shuffleAudioSniperRound(phrasesBagRef.current!.next());
      }
      if (selectedMode === 'traps') {
        if (idxNum <= 10 || Math.random() < 0.7) {
          return shuffleAudioSniperRound(curatedBagRef.current!.next());
        }
        return buildDynamicAudioSniperRound(vocabBagRef.current!.next());
      }
      return buildDynamicAudioSniperRound(vocabBagRef.current!.next());
    },
    []
  );

  const loadRound = useCallback(
    (selectedMode: AudioSniperMode, nextNum: number, speedRate: number) => {
      const r = drawRound(selectedMode, nextNum);
      setCurrentRound(r);
      setSelectedIdx(null);
      setRevealed(false);
      const baseMs = typeof timerSettingRef.current === 'number' ? timerSettingRef.current : 10000;
      setRoundTimeMs(baseMs);
      roundTimeMsRef.current = baseMs;
      playTargetTwice(r.target.hanzi, speedRate);
    },
    [drawRound, playTargetTwice]
  );

  const startGame = useCallback(
    (overrideDaily = false) => {
      clearAllTimers();
      stopAudio();
      finishedRef.current = false;
      curatedBagRef.current = new NonRepeatingBag(AUDIO_SNIPER_CURATED);
      phrasesBagRef.current = new NonRepeatingBag(AUDIO_SNIPER_PHRASES);
      vocabBagRef.current = new NonRepeatingBag(RAW_VOCAB);
      mistakeBagRef.current =
        mistakeVocabPool.length > 0 ? new NonRepeatingBag(mistakeVocabPool) : null;
      missedTextsRef.current = [];
      mistakesRef.current = [];
      const initialLives =
        overrideDaily || livesConfigRef.current === 'unlimited'
          ? 999
          : (livesConfigRef.current as number);
      setLives(initialLives);
      livesRef.current = initialLives;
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
      setTotalAttempts(0);
      attemptsRef.current = 0;
      setPhase('playing');
      loadRound(overrideDaily ? 'traps' : mode, 1, Number((audioSpeed * 0.92).toFixed(2)));
    },
    [audioSpeed, clearAllTimers, loadRound, mistakeVocabPool, mode]
  );

  useEffect(() => {
    if (dailyMode && !dailyAutoStartedRef.current) {
      dailyAutoStartedRef.current = true;
      setLivesConfig('unlimited');
      livesConfigRef.current = 'unlimited';
      setTimerSetting(7500);
      timerSettingRef.current = 7500;
      startGame(true);
    }
  }, [dailyMode, startGame]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      stopAudio();
    };
  }, [clearAllTimers]);

  const handleAnswer = useCallback(
    (choiceIdx: number | null) => {
      if (!currentRound || revealed) return;
      clearRepeatAudio();
      stopAudio();
      setSelectedIdx(choiceIdx);
      setRevealed(true);
      setTotalAttempts((n) => n + 1);
      attemptsRef.current += 1;

      const isCorrect = choiceIdx === currentRound.correctIndex;
      let survived = true;

      if (isCorrect) {
        const nextCombo = comboRef.current + 1;
        const activeBaseMs =
          typeof timerSettingRef.current === 'number' ? timerSettingRef.current : 10000;
        const speedPts =
          timerSettingRef.current === 'zen'
            ? 10
            : Math.round((roundTimeMsRef.current / activeBaseMs) * 20);
        const pts = 30 + speedPts + Math.min(30, nextCombo * 5);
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
        missedTextsRef.current.push(currentRound.target.hanzi);
        mistakesRef.current = addUniqueMistake(mistakesRef.current, {
          pinyin: currentRound.target.pinyin,
          hanzi: currentRound.target.hanzi,
          meaning: currentRound.target.meaning,
          tip: isEn ? currentRound.trapLabelEn : currentRound.trapLabelIt,
        });
        const isUnlimited = Boolean(dailyMode) || livesConfigRef.current === 'unlimited';
        if (!isUnlimited) {
          const nextLives = livesRef.current - 1;
          setLives(nextLives);
          livesRef.current = nextLives;
          if (nextLives <= 0) {
            survived = false;
          }
        }
      }

      advanceTimerRef.current = window.setTimeout(() => {
        if (!survived || (dailyMode && attemptsRef.current >= dailyMode.targetCount)) {
          triggerGameOver();
        } else {
          const next = roundNumRef.current + 1;
          setRoundNum(next);
          roundNumRef.current = next;
          const cap = mode === 'phrases' ? 1.08 : 1.22;
          const boost = Math.min(mode === 'phrases' ? 0.14 : 0.24, Math.floor(comboRef.current / 4) * 0.07);
          loadRound(
            dailyMode ? 'traps' : mode,
            next,
            Number(Math.min(cap, audioSpeed * 0.92 + boost).toFixed(2))
          );
        }
      }, isCorrect ? 700 : 1450);
    },
    [audioSpeed, clearRepeatAudio, currentRound, dailyMode, isEn, loadRound, mode, revealed, sfxEnabled, triggerGameOver]
  );

  // Per-target countdown (disabled in Zen mode, paused, or revealed)
  useEffect(() => {
    if (phase !== 'playing' || revealed || !currentRound || timerSetting === 'zen') return;
    const id = window.setInterval(() => {
      const next = roundTimeMsRef.current - 100;
      if (next <= 0) {
        window.clearInterval(id);
        roundTimeMsRef.current = 0;
        setRoundTimeMs(0);
        handleAnswer(null);
        return;
      }
      roundTimeMsRef.current = next;
      setRoundTimeMs(next);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, revealed, currentRound, timerSetting, handleAnswer]);

  // Keyboard shortcuts 1-4 + Space
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleAnswer(Number(e.key) - 1);
      } else if (e.code === 'Space' && currentRound) {
        e.preventDefault();
        clearRepeatAudio();
        speakSingleText(currentRound.target.hanzi, effectiveSpeed);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleAnswer, currentRound, effectiveSpeed, clearRepeatAudio]);

  const togglePause = () => {
    setPhase((p) => {
      if (p === 'playing') {
        clearRepeatAudio();
        stopAudio();
        return 'paused';
      }
      return 'playing';
    });
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--ink)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
          <div className="text-xs font-semibold text-[var(--ink)]">
            {isEn ? 'Game 03 · Rapid Listening Discrimination' : 'Gioco 03 · Ascolto Lampo'}
          </div>
          <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
            Audio Sniper — {isEn ? 'Word & Phrase Hunt' : 'Caccia a Parole & Frasi'}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            {isEn
              ? 'Each HSK 1 word or flash phrase plays automatically twice (2×). Hit the matching Pinyin target among 4 close decoys, with configurable timer (7.5s, 10s, or Zen ∞) and 1 to unlimited lives.'
              : 'Ogni parola o frase HSK 1 viene pronunciata automaticamente 2 volte (2×). Colpisci il bersaglio Pinyin esatto tra 4 suoni vicini, scegliendo il timer (7,5s, 10s o Zen ∞) e vite da 1 a illimitate.'}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                {isEn ? 'Target bank' : 'Modalità bersagli'}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={mistakeVocabPool.length === 0}
                  onClick={() => setMode('mistakes')}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                    mode === 'mistakes'
                      ? 'bg-[var(--hsk-red)] text-white'
                      : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/55 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                  }`}
                >
                  {isEn
                    ? `My Mistakes (${mistakeVocabPool.length})`
                    : `Solo i miei errori (${mistakeVocabPool.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('traps')}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'traps'
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                  }`}
                >
                  {isEn ? 'Phonetic Traps (36)' : 'Trappole Fonetiche (36)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('phrases');
                    if (timerSetting === 7500) {
                      setTimerSetting(10000);
                    }
                  }}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'phrases'
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                  }`}
                >
                  {isEn ? 'HSK 1 Flash Phrases (24)' : 'Frasi Lampo HSK 1 (24)'}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('full300')}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'full300'
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                  }`}
                >
                  {isEn ? 'All 300 HSK 1 Words' : 'Tutti i 300 vocaboli HSK 1'}
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                {isEn ? 'Time per target' : 'Tempo per bersaglio'}
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    [7500, isEn ? '7.5s Fast' : '7,5s Rapido'],
                    [10000, isEn ? '10s Relaxed' : '10s Comodo'],
                    ['zen', isEn ? 'Zen ∞ (No timer)' : 'Zen ∞ (Senza timer)'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setTimerSetting(val)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      timerSetting === val
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <LivesSelector value={livesConfig} onChange={setLivesConfig} isEn={isEn} />
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startGame(false)}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              {isEn ? 'Start Audio Sniper' : 'Avvia Audio Sniper'}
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

  const activeBaseMs = typeof timerSetting === 'number' ? timerSetting : 10000;
  const isPhraseRound = mode === 'phrases' && !dailyMode;

  return (
    <div className="rounded-[8px] border border-[var(--border-strong)] bg-white overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
      <div className="h-1 w-full bg-[var(--ink)]" aria-hidden="true" />
      {/* HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 text-sm tabular-nums">
          {dailyMode ? (
            <div className="font-bold text-[var(--ink)]">
              {isEn
                ? `Target ${Math.min(roundNum, dailyMode.targetCount)}/${dailyMode.targetCount}`
                : `Bersaglio ${Math.min(roundNum, dailyMode.targetCount)}/${dailyMode.targetCount}`}
            </div>
          ) : (
            <>
              <div className="inline-flex items-center gap-1.5 font-bold text-[var(--hsk-red)]">
                <Heart className="h-4 w-4 fill-current" />
                <span>
                  {livesConfig === 'unlimited'
                    ? isEn
                      ? 'Lives ∞'
                      : 'Vite ∞'
                    : isEn
                    ? `Lives ${lives}/${livesConfig}`
                    : `Vite ${lives}/${livesConfig}`}
                </span>
              </div>
              <span className="text-[var(--border-strong)]">·</span>
              <div className="font-bold text-[var(--ink)]">#{roundNum}</div>
            </>
          )}
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punti'} </span>
            <span className="font-bold text-base text-[var(--ink)]">{score}</span>
          </div>
          <span className="text-[var(--border-strong)]">·</span>
          <div>
            <span className="text-xs text-[var(--muted)]">Combo </span>
            <span className="font-bold text-base text-[var(--forest-green)]">{combo}</span>
          </div>
          <span className="text-[var(--border-strong)] hidden sm:inline">·</span>
          <div className="hidden sm:block text-xs text-[var(--muted)]">
            {effectiveSpeed.toFixed(2)}×
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={togglePause}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={triggerGameOver}
            className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'End' : 'Fine'}
          </button>
        </div>
      </div>

      {/* Countdown bar (hidden in Zen mode) */}
      {timerSetting !== 'zen' && (
        <div className="h-1 w-full bg-[var(--bg-sand)] overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${(roundTimeMs / activeBaseMs) * 100}%`,
              backgroundColor: roundTimeMs <= 2000 ? 'var(--hsk-red)' : 'var(--slate-teal)',
            }}
          />
        </div>
      )}

      <div className="p-4 sm:p-6">
        {phase === 'paused' ? (
          <div className="py-12 text-center rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]">
            <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Paused' : 'In pausa'}
            </p>
            <button
              type="button"
              onClick={togglePause}
              className="mt-3 min-h-[44px] rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              {isEn ? 'Resume' : 'Riprendi'}
            </button>
          </div>
        ) : (
          currentRound && (
            <>
              {/* Radar Audio Emitter */}
              <div className="relative rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-5 text-center overflow-hidden">
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
                  viewBox="0 0 400 160"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <circle cx="200" cy="80" r="36" fill="none" stroke="#1A1917" strokeWidth="1" />
                  <circle cx="200" cy="80" r="68" fill="none" stroke="#1A1917" strokeWidth="1" strokeDasharray="3 4" />
                  <circle cx="200" cy="80" r="102" fill="none" stroke="#1A1917" strokeWidth="1" />
                  <line x1="200" y1="0" x2="200" y2="160" stroke="#1A1917" strokeWidth="0.8" />
                  <line x1="0" y1="80" x2="400" y2="80" stroke="#1A1917" strokeWidth="0.8" />
                </svg>
                <div className="relative">
                  <div className="text-xs font-semibold text-[var(--slate-teal)]">
                    {isEn ? currentRound.trapLabelEn : currentRound.trapLabelIt}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearRepeatAudio();
                      speakSingleText(currentRound.target.hanzi, effectiveSpeed);
                    }}
                    className="mt-2.5 min-h-[48px] sm:min-h-[52px] inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] border-b-2 border-black px-5 sm:px-6 py-2.5 text-sm font-bold text-[#FAF7F1] hover:opacity-90 active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="h-5 w-5 text-[#F2B8B5]" />
                    <span>{isEn ? 'Play Target Audio' : 'Riascolta Bersaglio'}</span>
                    <span className="hidden sm:inline opacity-75 font-normal">
                      {isEn ? '(Space)' : '(Spazio)'}
                    </span>
                  </button>
                  <div className="mt-2 text-xs text-[var(--muted)] tabular-nums">
                    {timerSetting === 'zen'
                      ? isEn
                        ? 'Zen ∞ · Auto 2× audio'
                        : 'Zen ∞ · Audio 2× automatico'
                      : `${(roundTimeMs / 1000).toFixed(1)}s ${
                          isEn ? 'remaining · Auto 2× audio' : 'rimasti · Audio 2× automatico'
                        }`}
                  </div>
                </div>
              </div>

              {/* Target Grid (1-col mobile for full sentences, 2-col for words) */}
              <div
                className={`mt-4 grid gap-2.5 sm:gap-3 ${
                  isPhraseRound ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'
                }`}
              >
                {currentRound.options.map((opt, idx) => {
                  const isCorrectOpt = idx === currentRound.correctIndex;
                  const isPicked = idx === selectedIdx;
                  let cardStyle =
                    'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)]';
                  if (revealed) {
                    if (isCorrectOpt) {
                      cardStyle =
                        'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                    } else if (isPicked) {
                      cardStyle = 'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
                    } else {
                      cardStyle = 'border-[var(--border)] bg-white opacity-50';
                    }
                  }

                  return (
                    <button
                      key={`${currentRound.id}_${idx}`}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleAnswer(idx)}
                      className={`min-h-[72px] sm:min-h-[80px] rounded-[6px] border p-3.5 sm:p-4 text-left transition-all active:translate-y-[1px] flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cardStyle}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className="hidden sm:inline text-xs font-mono text-[var(--muted)] tabular-nums">
                            {idx + 1}.
                          </span>
                          <span
                            className={`${
                              isPhraseRound ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                            } font-bold break-words leading-snug`}
                          >
                            <PinyinText text={opt.pinyin} toneColors={toneColors} />
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] sm:text-xs text-[var(--muted)] flex flex-wrap items-center gap-1.5">
                          {showHanzi && <span className="hanzi-text text-sm text-[var(--ink)]">{opt.hanzi}</span>}
                          {revealed && <span className="font-medium text-[var(--ink)]">{opt.meaning}</span>}
                        </div>
                      </div>
                      {revealed && isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--forest-green)] shrink-0" />
                      )}
                      {revealed && isPicked && !isCorrectOpt && (
                        <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--hsk-red)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
};
