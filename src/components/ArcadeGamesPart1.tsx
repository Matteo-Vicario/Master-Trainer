import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed, VocabCategoryKey } from '../types';
import { CATEGORIES, RAW_VOCAB } from '../data/vocabData';
import {
  AUDIO_SNIPER_CURATED,
  type AudioSniperRound,
  type MatchBlitzPair,
  NonRepeatingBag,
  TONE_DROP_BANK,
  type ToneDropItem,
  buildDynamicAudioSniperRound,
  buildMatchBlitzWave,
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

export type ArcadeGameId =
  | 'match_blitz'
  | 'tone_drop'
  | 'audio_sniper'
  | 'syntax_train'
  | 'market_sprint';

export interface ArcadeMistakeDetail {
  pinyin: string;
  hanzi?: string;
  meaning: string;
  tip?: string;
}

export interface ArcadeGameResult {
  gameId: ArcadeGameId;
  score: number;
  correctCount: number;
  totalAttempts: number;
  maxCombo: number;
  wavesOrRounds: number;
  missedTexts: string[];
  mistakes: ArcadeMistakeDetail[];
}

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
// GAME 1: PINYIN MATCH BLITZ (Vocabolario & Memoria Rapida)
// ============================================================================

export const PinyinMatchBlitzGame: React.FC<SharedGameProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi,
  sfxEnabled,
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [category, setCategory] = useState<VocabCategoryKey>('all');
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
  const [waveBonusBanner, setWaveBonusBanner] = useState(false);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const prevWaveIdsRef = useRef<Set<string>>(new Set());
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const finishedRef = useRef(false);

  const scoreRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const attemptsRef = useRef(0);
  const wavesRef = useRef(0);

  scoreRef.current = score;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  attemptsRef.current = totalAttempts;
  wavesRef.current = wavesCleared;

  const dealWave = useCallback(
    (cat: VocabCategoryKey) => {
      const catPoolSize =
        cat === 'all' ? RAW_VOCAB.length : RAW_VOCAB.filter((w) => w.category === cat).length;
      if (seenIdsRef.current.size >= Math.max(6, catPoolSize - 5)) {
        seenIdsRef.current.clear();
      }
      const pairs = buildMatchBlitzWave(cat, seenIdsRef.current, 6, prevWaveIdsRef.current);
      prevWaveIdsRef.current = new Set(pairs.map((p) => p.id));
      pairs.forEach((p) => seenIdsRef.current.add(p.id));
      setLeftCol(shuffleCopy(pairs));
      setRightCol(shuffleCopy(pairs));
      setMatchedIds(new Set());
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setWrongFlash(null);
    },
    []
  );

  const startGame = () => {
    stopAudio();
    finishedRef.current = false;
    seenIdsRef.current.clear();
    prevWaveIdsRef.current.clear();
    missedTextsRef.current = [];
    mistakesRef.current = [];
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setWavesCleared(0);
    setCorrectCount(0);
    setTotalAttempts(0);
    dealWave(category);
    setPhase('playing');
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!finishedRef.current) {
            finishedRef.current = true;
            stopAudio();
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
          }
          return 0;
        }
        if (prev <= 6) playArcadeTick(sfxEnabled);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, onFinish, sfxEnabled]);

  const resolvePair = useCallback(
    (lId: string, rId: string) => {
      setTotalAttempts((n) => n + 1);
      if (lId === rId) {
        const nextCombo = combo + 1;
        const mult = Math.min(4, 1 + Math.floor(nextCombo / 3));
        const pts = 20 * mult;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setScore((s) => s + pts);
        setCorrectCount((c) => c + 1);
        playArcadeHit(sfxEnabled, nextCombo);

        const nextMatched = new Set(matchedIds);
        nextMatched.add(lId);
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        setSelectedRightId(null);

        if (nextMatched.size >= leftCol.length) {
          playArcadeWaveClear(sfxEnabled);
          setWavesCleared((w) => w + 1);
          setScore((s) => s + 60);
          setTimeLeft((t) => Math.min(90, t + 6));
          setWaveBonusBanner(true);
          window.setTimeout(() => {
            setWaveBonusBanner(false);
            dealWave(category);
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
            pinyin: leftItem.pinyin,
            hanzi: leftItem.hanzi,
            meaning: leftItem.meaning,
          });
        }
        window.setTimeout(() => {
          setWrongFlash(null);
          setSelectedLeftId(null);
          setSelectedRightId(null);
        }, 320);
      }
    },
    [combo, matchedIds, leftCol, sfxEnabled, dealWave, category]
  );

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
    if (selectedLeftId) {
      resolvePair(selectedLeftId, item.id);
    } else {
      setSelectedRightId((prev) => (prev === item.id ? null : item.id));
    }
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[var(--muted)]">
          {isEn ? 'Game 01 · Vocabulary & Speed Recall' : 'Gioco 01 · Vocabolario & Memoria Rapida'}
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[var(--ink)] tracking-tight">
          Pinyin Match Blitz
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Match 6 Pinyin cards on the left with their meanings on the right. Every cleared board adds +6 seconds and deals a brand-new non-repeating HSK 1 wave. Tapping any Pinyin tile speaks it aloud.'
            : 'Abbina le 6 tessere Pinyin a sinistra ai rispettivi significati a destra. Ogni griglia completata regala +6 secondi e distribuisce una nuova ondata HSK 1 senza ripetizioni. Toccare una tessera Pinyin la pronuncia subito.'}
        </p>

        <div className="mt-5">
          <div className="text-xs font-semibold text-[var(--muted)] mb-2">
            {isEn ? 'Choose HSK 1 category deck' : 'Scegli mazzo di categorie HSK 1'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const active = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start 60s Blitz' : 'Inizia Blitz 60s'}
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

  const mult = Math.min(4, 1 + Math.floor(combo / 3));

  return (
    <div className="rounded-[6px] border border-[var(--border)] bg-white p-4 sm:p-6">
      {/* Compact Arcade HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <div>
            <span className="text-xs text-[var(--muted)]">{isEn ? 'Time' : 'Tempo'} </span>
            <span
              className={`font-bold text-base ${
                timeLeft <= 10 ? 'text-[var(--hsk-red)]' : 'text-[var(--ink)]'
              }`}
            >
              {timeLeft}s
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
            {isEn ? `Wave ${wavesCleared + 1}` : `Ondata ${wavesCleared + 1}`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isEn ? 'Restart' : 'Riavvia'}
          </button>
        </div>
      </div>

      {/* Time progress hairline */}
      <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${Math.min(100, (timeLeft / 60) * 100)}%`,
            backgroundColor: timeLeft <= 10 ? 'var(--hsk-red)' : 'var(--forest-green)',
          }}
        />
      </div>

      {waveBonusBanner && (
        <div className="mt-3 rounded-[4px] bg-[var(--forest-green-light)] border border-[#B9DEC8] px-3 py-2 text-center text-xs font-bold text-[var(--forest-green-dark)]">
          {isEn ? 'Board cleared! +60 pts · +6s bonus' : 'Griglia completata! +60 punti · +6s bonus'}
        </div>
      )}

      {phase === 'paused' ? (
        <div className="py-16 text-center">
          <p className="text-base font-bold text-[var(--ink)]">
            {isEn ? 'Game paused' : 'Partita in pausa'}
          </p>
          <button
            type="button"
            onClick={() => setPhase('playing')}
            className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Resume' : 'Riprendi'}
          </button>
        </div>
      ) : (
        <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-2 sm:gap-5">
          {/* Left column: Pinyin + Audio */}
          <div className="space-y-2 sm:space-y-2.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[var(--muted)] px-1">
              Pinyin {showHanzi ? '+ Hanzi' : ''}
            </div>
            {leftCol.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedLeftId === item.id;
              const isWrong = wrongFlash?.leftId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickLeft(item)}
                  className={`w-full min-h-[52px] sm:min-h-[56px] rounded-[4px] border px-2.5 sm:px-3.5 py-2 text-left transition-all duration-150 flex items-center justify-between gap-1.5 active:scale-[0.98] ${
                    isMatched
                      ? 'border-transparent bg-[var(--bg-cream)]/60 opacity-30 cursor-default'
                      : isWrong
                      ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] translate-x-1'
                      : isSelected
                      ? 'border-[var(--ink)] bg-[var(--bg-sand)] ring-1 ring-[var(--ink)] cursor-pointer'
                      : 'border-[var(--border)] bg-[var(--bg-cream)]/40 hover:bg-[var(--bg-cream)] hover:border-[var(--border-strong)] cursor-pointer'
                  }`}
                >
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
                </button>
              );
            })}
          </div>

          {/* Right column: Italian meanings */}
          <div className="space-y-2 sm:space-y-2.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[var(--muted)] px-1">
              {isEn ? 'Meaning' : 'Significato'}
            </div>
            {rightCol.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedRightId === item.id;
              const isWrong = wrongFlash?.rightId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickRight(item)}
                  className={`w-full min-h-[52px] sm:min-h-[56px] rounded-[4px] border px-2.5 sm:px-3.5 py-2 text-left transition-all duration-150 flex items-center active:scale-[0.98] ${
                    isMatched
                      ? 'border-transparent bg-[var(--bg-cream)]/60 opacity-30 cursor-default'
                      : isWrong
                      ? 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] -translate-x-1'
                      : isSelected
                      ? 'border-[var(--ink)] bg-[var(--bg-sand)] ring-1 ring-[var(--ink)] cursor-pointer'
                      : 'border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] hover:border-[var(--border-strong)] cursor-pointer'
                  }`}
                >
                  <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--ink)] leading-snug line-clamp-2">
                    {item.meaning}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME 2: TONE DROP (PIOGGIA DEI 4 TONI) — 60FPS TRANSFORM DROP + 4 TONE CURVES
// ============================================================================

type ToneDropSpeed = 'calm' | 'normal' | 'turbo';
type ToneDropDeck = 'all' | 'twins';

const DROP_DURATION_MS: Record<ToneDropSpeed, number> = {
  calm: 9500,
  normal: 6800,
  turbo: 4600,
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
  onFinish,
  onExit,
}) => {
  const isEn = lang === 'en';
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [speed, setSpeed] = useState<ToneDropSpeed>('normal');
  const [deckMode, setDeckMode] = useState<ToneDropDeck>('all');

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
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const finishedRef = useRef(false);

  // Latest refs for callbacks
  const livesRef = useRef(lives);
  const scoreRef = useRef(score);
  const comboRef = useRef(combo);
  const maxComboRef = useRef(maxCombo);
  const correctRef = useRef(correctCount);
  const attemptsRef = useRef(totalAttempts);
  const currentItemRef = useRef(currentItem);
  const feedbackRef = useRef(feedback);

  livesRef.current = lives;
  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  attemptsRef.current = totalAttempts;
  currentItemRef.current = currentItem;
  feedbackRef.current = feedback;

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
  }, []);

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
    onFinish({
      gameId: 'tone_drop',
      score: scoreRef.current,
      correctCount: correctRef.current,
      totalAttempts: attemptsRef.current,
      maxCombo: maxComboRef.current,
      wavesOrRounds: correctRef.current,
      missedTexts: [...missedTextsRef.current],
      mistakes: [...mistakesRef.current],
    });
  }, [clearTimers, onFinish]);

  const spawnNext = useCallback(() => {
    if (!bagRef.current) return;
    const nextItem = bagRef.current.next();
    setCurrentItem(nextItem);
    setFeedback(null);
    setDropProgress(0);
    pausedProgressRef.current = 0;
    dropStartRef.current = performance.now();
    speakSingleText(nextItem.hanzi, Math.min(1.0, audioSpeed));
  }, [audioSpeed]);

  const handleResolveTone = useCallback(
    (pickedTone: number | null) => {
      const item = currentItemRef.current;
      if (!item || feedbackRef.current) return;
      clearTimers();

      const ok = pickedTone === item.tone;
      setTotalAttempts((n) => n + 1);
      attemptsRef.current += 1;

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
          spawnNext();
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
        const nextLives = livesRef.current - 1;
        setLives(nextLives);
        livesRef.current = nextLives;
        setFeedback({ ok: false, item, pickedTone });

        feedbackTimerRef.current = window.setTimeout(() => {
          if (nextLives <= 0) {
            triggerGameOver();
          } else {
            spawnNext();
          }
        }, 1450);
      }
    },
    [clearTimers, isEn, sfxEnabled, spawnNext, triggerGameOver]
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
    // Gently speed up as score increases, capped so it remains fair
    const duration = Math.max(3200, baseDuration - Math.min(1800, correctCount * 65));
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
        speakSingleText(currentItemRef.current.hanzi, Math.min(1.0, audioSpeed));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleResolveTone, audioSpeed]);

  const startGame = () => {
    clearTimers();
    stopAudio();
    finishedRef.current = false;
    missedTextsRef.current = [];
    mistakesRef.current = [];
    const pool =
      deckMode === 'twins'
        ? TONE_DROP_BANK.filter((i) => i.isTwinPair)
        : TONE_DROP_BANK;
    bagRef.current = new NonRepeatingBag(pool);
    setLives(3);
    livesRef.current = 3;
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
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[var(--muted)]">
          {isEn ? 'Game 02 · Tones & Listening Reflex' : 'Gioco 02 · Toni & Orecchio'}
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[var(--ink)] tracking-tight">
          Tone Drop — {isEn ? 'Rain of the 4 Tones' : 'Pioggia dei 4 Toni'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Listen to each falling HSK 1 syllable (shown without tone mark) and press tone 1, 2, 3, or 4 before it lands. Supports keys 1–4 and Space to replay audio. You have 3 lives.'
            : 'Ascolta ogni sillaba HSK 1 che cade (senza accento) e premi il tono 1, 2, 3 o 4 prima che tocchi terra. Supporta i tasti 1–4 e Spazio per riascoltare. Hai 3 vite.'}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--muted)] mb-2">
              {isEn ? 'Syllable pool' : 'Mazzo sillabe'}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', isEn ? 'All HSK 1 (64)' : 'Tutto HSK 1 (64)'],
                  ['twins', isEn ? 'Twin Pairs only (36)' : 'Solo Coppie Gemelle (36)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeckMode(id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
                  ['calm', isEn ? 'Calm (9.5s)' : 'Calma (9,5s)'],
                  ['normal', isEn ? 'Normal (6.8s)' : 'Normale (6,8s)'],
                  ['turbo', isEn ? 'Turbo (4.6s)' : 'Turbo (4,6s)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSpeed(id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start Tone Drop' : 'Avvia Tone Drop'}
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
          <div className="inline-flex items-center gap-1.5 font-bold text-[var(--hsk-red)]">
            <Heart className="h-4 w-4 fill-current" />
            <span>
              {isEn ? `Lives ${lives}/3` : `Vite ${lives}/3`}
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
            <span className="font-bold text-base text-[var(--forest-green)]">{combo}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              if (currentItem) speakSingleText(currentItem.hanzi, Math.min(1.0, audioSpeed));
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
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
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

      {/* Falling Arena */}
      <div
        ref={arenaRef}
        className="relative mt-3.5 h-[205px] sm:h-[268px] rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/65 overflow-hidden"
      >
        {/* Horizontal danger threshold line */}
        <div
          className="absolute inset-x-0 bottom-9 border-t border-dashed border-[var(--hsk-red)]/45 pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute right-3 bottom-1.5 text-[11px] font-medium text-[var(--muted)] pointer-events-none">
          {isEn ? 'Landing zone' : 'Linea di impatto'}
        </div>

        {phase === 'paused' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/85">
            <p className="text-sm font-bold text-[var(--ink)]">
              {isEn ? 'Paused' : 'In pausa'}
            </p>
            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="mt-3 min-h-[44px] rounded-[4px] bg-[var(--hsk-red)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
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
                <div className="text-2xl sm:text-3xl font-bold tracking-wide text-[var(--ink)]">
                  {feedback ? (
                    <PinyinText text={currentItem.pinyin} toneColors={toneColors} />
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
                    {isEn ? 'Pick tone 1–4' : 'Scegli tono 1–4'}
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
      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {TONE_BUTTON_META.map((tb) => (
          <button
            key={tb.tone}
            type="button"
            disabled={phase !== 'playing' || Boolean(feedback)}
            onClick={() => handleResolveTone(tb.tone)}
            className="min-h-[68px] sm:min-h-[76px] rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/50 hover:bg-[var(--bg-sand)] hover:border-[var(--ink)] active:scale-[0.97] transition-all px-2.5 py-2 flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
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
  );
};

// ============================================================================
// GAME 3: AUDIO SNIPER (ASCOLTO LAMPO — CACCIA ALLA PAROLA)
// ============================================================================

export const AudioSniperGame: React.FC<SharedGameProps> = ({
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
  const [mode, setMode] = useState<'traps' | 'full300'>('traps');
  const [roundNum, setRoundNum] = useState(1);
  const [totalRounds] = useState(14);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currentRound, setCurrentRound] = useState<AudioSniperRound | null>(null);
  const [roundTimeMs, setRoundTimeMs] = useState(6000);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const curatedBagRef = useRef<NonRepeatingBag<AudioSniperRound> | null>(null);
  const vocabBagRef = useRef<NonRepeatingBag<(typeof RAW_VOCAB)[number]> | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const advanceTimerRef = useRef<number | null>(null);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundTimeMsRef = useRef(6000);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundTimeMsRef.current = roundTimeMs;

  // Dynamic speed escalation every 4 streak hits
  const effectiveSpeed = useMemo(() => {
    const boost = Math.min(0.24, Math.floor(combo / 4) * 0.08);
    return Number(Math.min(1.22, audioSpeed * 0.92 + boost).toFixed(2));
  }, [audioSpeed, combo]);

  const drawRound = useCallback(
    (selectedMode: 'traps' | 'full300', idxNum: number): AudioSniperRound => {
      if (selectedMode === 'traps') {
        // Alternate curated traps with dynamic close-sound HSK 1 words after round 8 for zero repetition
        if (idxNum <= 10 || Math.random() < 0.7) {
          return curatedBagRef.current!.next();
        }
        return buildDynamicAudioSniperRound(vocabBagRef.current!.next());
      }
      return buildDynamicAudioSniperRound(vocabBagRef.current!.next());
    },
    []
  );

  const loadRound = useCallback(
    (selectedMode: 'traps' | 'full300', nextNum: number, speedRate: number) => {
      const r = drawRound(selectedMode, nextNum);
      setCurrentRound(r);
      setSelectedIdx(null);
      setRevealed(false);
      setRoundTimeMs(6000);
      speakSingleText(r.target.hanzi, speedRate);
    },
    [drawRound]
  );

  const startGame = () => {
    stopAudio();
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    curatedBagRef.current = new NonRepeatingBag(AUDIO_SNIPER_CURATED);
    vocabBagRef.current = new NonRepeatingBag(RAW_VOCAB);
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
    loadRound(mode, 1, Number((audioSpeed * 0.92).toFixed(2)));
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      stopAudio();
    };
  }, []);

  const handleAnswer = useCallback(
    (choiceIdx: number | null) => {
      if (!currentRound || revealed) return;
      setSelectedIdx(choiceIdx);
      setRevealed(true);

      const isCorrect = choiceIdx === currentRound.correctIndex;
      if (isCorrect) {
        const nextCombo = comboRef.current + 1;
        const speedPts = Math.round((roundTimeMsRef.current / 6000) * 20);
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
      }

      advanceTimerRef.current = window.setTimeout(() => {
        if (roundNumRef.current >= totalRounds) {
          stopAudio();
          onFinish({
            gameId: 'audio_sniper',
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
          const boost = Math.min(0.24, Math.floor(comboRef.current / 4) * 0.08);
          loadRound(mode, next, Number(Math.min(1.22, audioSpeed * 0.92 + boost).toFixed(2)));
        }
      }, isCorrect ? 650 : 1350);
    },
    [audioSpeed, currentRound, isEn, loadRound, mode, onFinish, revealed, sfxEnabled, totalRounds]
  );

  // Per-target 6s countdown
  useEffect(() => {
    if (phase !== 'playing' || revealed || !currentRound) return;
    const id = window.setInterval(() => {
      setRoundTimeMs((ms) => {
        if (ms <= 100) {
          window.clearInterval(id);
          handleAnswer(null);
          return 0;
        }
        return ms - 100;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, revealed, currentRound, handleAnswer]);

  // Keyboard shortcuts 1-4 + Space
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleAnswer(Number(e.key) - 1);
      } else if (e.code === 'Space' && currentRound) {
        e.preventDefault();
        speakSingleText(currentRound.target.hanzi, effectiveSpeed);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleAnswer, currentRound, effectiveSpeed]);

  if (phase === 'ready') {
    return (
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[var(--muted)]">
          {isEn ? 'Game 03 · Rapid Listening Discrimination' : 'Gioco 03 · Ascolto Lampo'}
        </div>
        <h2 className="mt-1.5 text-2xl font-bold text-[var(--ink)] tracking-tight">
          Audio Sniper — {isEn ? 'Word Target Hunt' : 'Caccia alla Parola'}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Hear an HSK 1 word and hit the matching Pinyin target among 4 phonetically close decoys within 6 seconds. Every 4 streak hits speeds up the voice slightly.'
            : 'Ascolta una parola HSK 1 e colpisci il bersaglio Pinyin esatto tra 4 suoni ingannevoli entro 6 secondi. Ogni 4 centri di fila la velocità audio aumenta leggermente.'}
        </p>

        <div className="mt-5">
          <div className="text-xs font-semibold text-[var(--muted)] mb-2">
            {isEn ? 'Target bank' : 'Modalità bersagli'}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('traps')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'traps'
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? 'Phonetic Traps (j/q/x, s/sh, twins)' : 'Trappole Fonetiche (j/q/x, s/sh, gemelle)'}
            </button>
            <button
              type="button"
              onClick={() => setMode('full300')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'full300'
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)]'
              }`}
            >
              {isEn ? 'All 300 HSK 1 Words (Dynamic Decoys)' : 'Tutti i 300 vocaboli HSK 1 (Distrattori dinamici)'}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            {isEn ? 'Start 14-Target Run' : 'Avvia 14 Bersagli'}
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
            {isEn ? `Target ${roundNum}/${totalRounds}` : `Bersaglio ${roundNum}/${totalRounds}`}
          </div>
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
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
        >
          {isEn ? 'Exit' : 'Esci'}
        </button>
      </div>

      {/* Countdown bar */}
      <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
        <div
          className="h-full transition-all duration-100"
          style={{
            width: `${(roundTimeMs / 6000) * 100}%`,
            backgroundColor: roundTimeMs <= 1800 ? 'var(--hsk-red)' : 'var(--slate-teal)',
          }}
        />
      </div>

      {currentRound && (
        <>
          {/* Radar Audio Emitter */}
          <div className="mt-4 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 sm:p-5 text-center">
            <div className="text-xs font-semibold text-[var(--muted)]">
              {isEn ? currentRound.trapLabelEn : currentRound.trapLabelIt}
            </div>
            <button
              type="button"
              onClick={() => speakSingleText(currentRound.target.hanzi, effectiveSpeed)}
              className="mt-2.5 min-h-[48px] sm:min-h-[52px] inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] px-5 sm:px-6 py-2.5 text-sm font-bold text-[#FAF7F1] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="h-5 w-5" />
              <span>{isEn ? 'Play Target Audio' : 'Riascolta Bersaglio'}</span>
              <span className="hidden sm:inline opacity-75 font-normal">
                {isEn ? '(Space)' : '(Spazio)'}
              </span>
            </button>
            <div className="mt-1.5 text-xs text-[var(--muted)] tabular-nums">
              {(roundTimeMs / 1000).toFixed(1)}s {isEn ? 'remaining' : 'rimasti'}
            </div>
          </div>

          {/* 2x2 Thumb Target Grid */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3">
            {currentRound.options.map((opt, idx) => {
              const isCorrectOpt = idx === currentRound.correctIndex;
              const isPicked = idx === selectedIdx;
              let cardStyle =
                'border-[var(--border)] bg-white hover:bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (revealed) {
                if (isCorrectOpt) {
                  cardStyle =
                    'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked) {
                  cardStyle = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                } else {
                  cardStyle = 'border-[var(--border)] bg-white opacity-55';
                }
              }

              return (
                <button
                  key={`${currentRound.id}_${idx}`}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[72px] sm:min-h-[76px] rounded-[6px] border p-3 sm:p-4 text-left transition-all active:scale-[0.98] flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cardStyle}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="hidden sm:inline text-xs font-mono text-[var(--muted)] tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="text-lg sm:text-xl font-bold break-words">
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
      )}
    </div>
  );
};
