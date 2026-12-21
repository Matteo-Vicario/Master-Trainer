import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Eye,
  Headphones,
  MapPin,
  Pause,
  Play,
  Volume2,
  XCircle,
} from 'lucide-react';
import { NonRepeatingBag, shuffleCopy } from '../data/arcadeData';
import {
  ALL_SPATIAL_SCENE_IDS,
  SPATIAL_AUDIO_MATCH_SEEDS,
  SPATIAL_BOARD_BANK,
  SPATIAL_PICTURE_BANK,
  SPATIAL_SCENES,
  type SpatialArcadeItem,
  type SpatialAudioMatchSeed,
  type SpatialBoardChallenge,
  type SpatialPictureChallenge,
  type SpatialSceneId,
  type SpatialZoneId,
  buildAudioSceneMatchRound,
  shufflePictureChallenge,
} from '../data/spatialArcadeData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { playArcadeHit, playArcadeMiss } from '../utils/arcadeAudioFx';
import { normalizeErrorKey } from '../utils/arcadeStorage';
import type { ArcadeMistakeDetail, SharedGameProps } from './ArcadeGamesPart1';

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

type SpatialGameMode = 'mixed' | 'picture' | 'audio_match' | 'board' | 'mistakes';

export const SpatialCompassGame: React.FC<SharedGameProps> = ({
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

  // Pick 4 random preview scenes on lobby entry so the player sees variety across all 12 illustrations
  const previewSceneIds = useMemo(
    () => shuffleCopy(ALL_SPATIAL_SCENE_IDS).slice(0, 4),
    []
  );

  const mistakeSpatialPool = useMemo<(SpatialPictureChallenge | SpatialBoardChallenge)[]>(() => {
    if (!errorTexts || errorTexts.size === 0) return [];
    const allItems: (SpatialPictureChallenge | SpatialBoardChallenge)[] = [
      ...SPATIAL_PICTURE_BANK,
      ...SPATIAL_BOARD_BANK,
    ];
    return allItems.filter((item) => {
      if (item.kind === 'picture') {
        const correctOpt = item.options[item.correctIndex];
        return (
          errorTexts.has(normalizeErrorKey(item.fullZh)) ||
          errorTexts.has(normalizeErrorKey(item.fullPy)) ||
          errorTexts.has(normalizeErrorKey(correctOpt.zh)) ||
          errorTexts.has(normalizeErrorKey(correctOpt.py))
        );
      }
      return (
        errorTexts.has(normalizeErrorKey(item.promptZh)) ||
        errorTexts.has(normalizeErrorKey(item.promptPy)) ||
        errorTexts.has(normalizeErrorKey(item.positionZh)) ||
        errorTexts.has(normalizeErrorKey(item.positionPy))
      );
    });
  }, [errorTexts]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused'>('ready');
  const [mode, setMode] = useState<SpatialGameMode>(
    initialMistakesOnly && mistakeSpatialPool.length > 0 ? 'mistakes' : 'mixed'
  );
  const [zenMode, setZenMode] = useState<boolean>(false);

  const totalRounds = dailyMode
    ? dailyMode.targetCount
    : mode === 'mistakes' && mistakeSpatialPool.length > 0
    ? Math.min(12, Math.max(4, mistakeSpatialPool.length))
    : 12;

  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currentItem, setCurrentItem] = useState<SpatialArcadeItem | null>(null);
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);
  const [pickedZone, setPickedZone] = useState<SpatialZoneId | null>(null);
  const [showAudioPinyinHint, setShowAudioPinyinHint] = useState(false);
  const [resolved, setResolved] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [roundSeconds, setRoundSeconds] = useState(20);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const pictureBagRef = useRef<NonRepeatingBag<SpatialPictureChallenge> | null>(null);
  const audioSeedBagRef = useRef<NonRepeatingBag<SpatialAudioMatchSeed> | null>(null);
  const boardBagRef = useRef<NonRepeatingBag<SpatialBoardChallenge> | null>(null);
  const mistakeBagRef = useRef<
    NonRepeatingBag<SpatialPictureChallenge | SpatialBoardChallenge> | null
  >(null);
  const lastSceneIdRef = useRef<SpatialSceneId | null>(null);
  const repeatAudioTimerRef = useRef<number | null>(null);
  const missedTextsRef = useRef<string[]>([]);
  const mistakesRef = useRef<ArcadeMistakeDetail[]>([]);
  const dailyAutoStartedRef = useRef(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const roundNumRef = useRef(1);
  const roundSecondsRef = useRef(20);
  const zenModeRef = useRef(zenMode);

  scoreRef.current = score;
  comboRef.current = combo;
  maxComboRef.current = maxCombo;
  correctRef.current = correctCount;
  roundNumRef.current = roundNum;
  roundSecondsRef.current = roundSeconds;
  zenModeRef.current = zenMode;

  const clearRepeatAudio = useCallback(() => {
    if (repeatAudioTimerRef.current !== null) {
      window.clearTimeout(repeatAudioTimerRef.current);
      repeatAudioTimerRef.current = null;
    }
  }, []);

  const playTwice = useCallback(
    (zh: string) => {
      clearRepeatAudio();
      const rate = Math.min(1.0, audioSpeed);
      speakSingleText(zh, rate, 'n', () => {
        repeatAudioTimerRef.current = window.setTimeout(() => {
          repeatAudioTimerRef.current = null;
          speakSingleText(zh, rate, 'n');
        }, 620);
      });
    },
    [audioSpeed, clearRepeatAudio]
  );

  const drawNextPictureAvoidRepeatScene = useCallback((): SpatialPictureChallenge => {
    const bag = pictureBagRef.current!;
    let candidate = bag.next();
    for (let tries = 0; tries < 5 && candidate.sceneId === lastSceneIdRef.current; tries += 1) {
      candidate = bag.next();
    }
    lastSceneIdRef.current = candidate.sceneId;
    return shufflePictureChallenge(candidate);
  }, []);

  const dealRound = useCallback(
    (selectedMode: SpatialGameMode, idxNum: number) => {
      clearRepeatAudio();
      stopAudio();
      setResolved('idle');
      setPickedOptionIdx(null);
      setPickedZone(null);
      setShowAudioPinyinHint(false);
      setRoundSeconds(20);
      roundSecondsRef.current = 20;

      let item: SpatialArcadeItem;
      if (selectedMode === 'mistakes' && mistakeBagRef.current) {
        const raw = mistakeBagRef.current.next();
        item = raw.kind === 'picture' ? shufflePictureChallenge(raw) : raw;
      } else if (selectedMode === 'picture') {
        item = drawNextPictureAvoidRepeatScene();
      } else if (selectedMode === 'audio_match') {
        const seed = audioSeedBagRef.current!.next();
        lastSceneIdRef.current = seed.sceneId;
        item = buildAudioSceneMatchRound(seed);
      } else if (selectedMode === 'board') {
        item = boardBagRef.current!.next();
      } else {
        // Mixed: cycle Picture -> Audio Scene Match -> Compass Board
        const mod = (idxNum - 1) % 3;
        if (mod === 0) {
          item = drawNextPictureAvoidRepeatScene();
        } else if (mod === 1) {
          const seed = audioSeedBagRef.current!.next();
          lastSceneIdRef.current = seed.sceneId;
          item = buildAudioSceneMatchRound(seed);
        } else {
          item = boardBagRef.current!.next();
        }
      }

      setCurrentItem(item);
      if (item.kind === 'audio_match') {
        playTwice(item.promptZh);
      } else if (item.kind === 'board') {
        speakSingleText(item.promptZh, Math.min(1.0, audioSpeed));
      }
    },
    [audioSpeed, clearRepeatAudio, drawNextPictureAvoidRepeatScene, playTwice]
  );

  const startGame = useCallback(
    (overrideDaily = false) => {
      clearRepeatAudio();
      stopAudio();
      lastSceneIdRef.current = null;
      pictureBagRef.current = new NonRepeatingBag(SPATIAL_PICTURE_BANK);
      audioSeedBagRef.current = new NonRepeatingBag(SPATIAL_AUDIO_MATCH_SEEDS);
      boardBagRef.current = new NonRepeatingBag(SPATIAL_BOARD_BANK);
      mistakeBagRef.current =
        mistakeSpatialPool.length > 0 ? new NonRepeatingBag(mistakeSpatialPool) : null;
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
      dealRound(overrideDaily ? 'mixed' : mode, 1);
    },
    [clearRepeatAudio, dealRound, mistakeSpatialPool, mode]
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
      clearRepeatAudio();
      stopAudio();
    };
  }, [clearRepeatAudio]);

  const concludeRound = useCallback(
    (isOk: boolean, item: SpatialArcadeItem) => {
      clearRepeatAudio();
      setResolved(isOk ? 'correct' : 'wrong');
      const zhToSpeak = item.kind === 'picture' ? item.fullZh : item.promptZh;
      speakSingleText(zhToSpeak, Math.min(1.0, audioSpeed));

      if (isOk) {
        const nextCombo = comboRef.current + 1;
        const speedBonus = zenModeRef.current ? 12 : Math.min(20, roundSecondsRef.current);
        const pts = 35 + speedBonus + Math.min(30, nextCombo * 5);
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
        const py = item.kind === 'picture' ? item.fullPy : item.promptPy;
        const zh = item.kind === 'picture' ? item.fullZh : item.promptZh;
        missedTextsRef.current.push(zh);
        mistakesRef.current = addUniqueMistake(mistakesRef.current, {
          pinyin: py,
          hanzi: zh,
          meaning: isEn ? item.meaningEn : item.meaningIt,
          tip: isEn ? item.ruleEn : item.ruleIt,
        });
      }
    },
    [audioSpeed, clearRepeatAudio, isEn, sfxEnabled]
  );

  const goNextRound = useCallback(() => {
    if (roundNumRef.current >= totalRounds) {
      clearRepeatAudio();
      stopAudio();
      onFinish({
        gameId: 'spatial_compass',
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
      dealRound(dailyMode ? 'mixed' : mode, next);
    }
  }, [clearRepeatAudio, dailyMode, dealRound, mode, onFinish, totalRounds]);

  // Round timer
  useEffect(() => {
    if (phase !== 'playing' || resolved !== 'idle' || !currentItem || zenMode) return;
    const id = window.setInterval(() => {
      const next = roundSecondsRef.current - 1;
      if (next <= 0) {
        window.clearInterval(id);
        roundSecondsRef.current = 0;
        setRoundSeconds(0);
        concludeRound(false, currentItem);
        return;
      }
      roundSecondsRef.current = next;
      setRoundSeconds(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, resolved, currentItem, zenMode, concludeRound]);

  const handlePickPictureOpt = (idx: number) => {
    if (!currentItem || currentItem.kind !== 'picture' || resolved !== 'idle') return;
    setPickedOptionIdx(idx);
    concludeRound(idx === currentItem.correctIndex, currentItem);
  };

  const handlePickAudioScene = (idx: number) => {
    if (!currentItem || currentItem.kind !== 'audio_match' || resolved !== 'idle') return;
    setPickedOptionIdx(idx);
    concludeRound(idx === currentItem.correctIndex, currentItem);
  };

  const handlePickBoardZone = (zone: SpatialZoneId) => {
    if (!currentItem || currentItem.kind !== 'board' || resolved !== 'idle') return;
    setPickedZone(zone);
    concludeRound(zone === currentItem.correctZone, currentItem);
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
        <div className="h-1 w-full bg-[var(--slate-teal)]" aria-hidden="true" />
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--slate-teal)]">
            <Compass className="h-4 w-4" />
            <span>
              {isEn
                ? 'Game 06 · 12 Illustrated Scenes & Spatial Compass'
                : 'Gioco 06 · 12 Scene Illustrate & Bussola Spaziale'}
            </span>
          </div>
          <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
            {isEn ? 'Compass & Positions — Where Is It?' : 'Bussola & Posizioni — Dove si trova?'}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            {isEn
              ? 'Master spatial positions and directions across 12 bespoke scenes (home, restaurant, office, metro, crossroads, queue): observe the picture, listen and choose the matching illustration, or tap the right zone on the compass.'
              : 'Impara posizioni e direzioni in 12 scene illustrate (casa, ristorante, scrivania, metro, incrocio, fila di persone): osserva l’immagine, ascolta e scegli la scena giusta oppure tocca la zona sulla bussola.'}
          </p>

          {/* 4-Scene Random Preview Gallery (2x2 on mobile, 4-col on desktop) */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {previewSceneIds.map((sid) => {
              const sc = SPATIAL_SCENES[sid];
              return (
                <div
                  key={sid}
                  className="rounded-[6px] border border-[var(--border)] bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full bg-[var(--bg-sand)] overflow-hidden">
                    {!brokenImages[sc.imageUrl] ? (
                      <img
                        src={sc.imageUrl}
                        alt={isEn ? sc.altEn : sc.altIt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [sc.imageUrl]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center text-[11px] font-semibold text-[var(--muted)]">
                        <Compass className="h-5 w-5 mb-1 text-[var(--slate-teal)]" />
                        <span>{sc.landmarkPy}</span>
                      </div>
                    )}
                  </div>
                  <div className="px-2 py-1.5 text-[11px] font-semibold text-[var(--muted)] truncate bg-white">
                    {isEn ? sc.captionEn : sc.captionIt}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-[var(--muted)] mb-2">
                {isEn ? 'Exploration mode' : 'Modalità di gioco'}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={mistakeSpatialPool.length === 0}
                  onClick={() => setMode('mistakes')}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[5px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap tabular-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                    mode === 'mistakes'
                      ? 'bg-[var(--hsk-red)] text-white border border-[var(--hsk-red)]'
                      : 'border border-[#E8B8B8] bg-[var(--hsk-red-light)]/60 text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)]'
                  }`}
                >
                  {isEn
                    ? `My Mistakes (${mistakeSpatialPool.length})`
                    : `Solo i miei errori (${mistakeSpatialPool.length})`}
                </button>
                {(
                  [
                    ['mixed', isEn ? 'Mixed (All 3 Modes)' : 'Misto (Tutte e 3)'],
                    ['picture', isEn ? 'Observe the Scene (36)' : 'Osserva l’Immagine (36)'],
                    ['audio_match', isEn ? 'Listen & Pick Scene (12)' : 'Ascolta & Scegli Scena (12)'],
                    ['board', isEn ? 'Compass & Zones (12)' : 'Bussola & Zone (12)'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMode(id)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-[5px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      mode === id
                        ? 'bg-[var(--ink)] text-[#FAF7F1] border border-[var(--ink)]'
                        : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-sand)]/70'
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
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[5px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    !zenMode
                      ? 'bg-[var(--ink)] text-[#FAF7F1] border border-[var(--ink)]'
                      : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-sand)]/70'
                  }`}
                >
                  {isEn ? 'Timed (20s per scene)' : 'A tempo (20s a scena)'}
                </button>
                <button
                  type="button"
                  onClick={() => setZenMode(true)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-[5px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    zenMode
                      ? 'bg-[var(--ink)] text-[#FAF7F1] border border-[var(--ink)]'
                      : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-sand)]/70'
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
              {isEn ? `Start ${totalRounds}-Scene Run` : `Avvia ${totalRounds} Scene`}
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

      {/* Instrument HUD Strip */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F1] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-sm tabular-nums">
          <div className="font-bold text-[var(--ink)]">
            {isEn ? `Scene ${roundNum}/${totalRounds}` : `Scena ${roundNum}/${totalRounds}`}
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
          <button
            type="button"
            onClick={() => {
              clearRepeatAudio();
              stopAudio();
              setPhase((p) => (p === 'playing' ? 'paused' : 'playing'));
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/60 cursor-pointer whitespace-nowrap"
          >
            {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {phase === 'paused' ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-[5px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Exit' : 'Esci'}
          </button>
        </div>
      </div>

      {/* Timer hairline */}
      {!zenMode && (
        <div className="h-1 w-full bg-[var(--bg-sand)] overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.min(100, (roundSeconds / 20) * 100)}%`,
              backgroundColor: roundSeconds <= 5 ? 'var(--hsk-red)' : 'var(--slate-teal)',
            }}
          />
        </div>
      )}

      <div className="p-4 sm:p-6">
        {phase === 'paused' ? (
          <div className="py-14 text-center rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]">
            <p className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn ? 'Exploration paused' : 'Esplorazione in pausa'}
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
          currentItem && (
            <>
              {/* SUB-MODE A: ILLUSTRATED SCENE QUESTION */}
              {currentItem.kind === 'picture' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                  <div className="lg:col-span-7 rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden">
                    {(() => {
                      const scene = SPATIAL_SCENES[currentItem.sceneId];
                      return (
                        <>
                          <div className="aspect-[4/3] w-full bg-[var(--bg-sand)] relative overflow-hidden">
                            {!brokenImages[scene.imageUrl] ? (
                              <img
                                src={scene.imageUrl}
                                alt={isEn ? scene.altEn : scene.altIt}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenImages((prev) => ({
                                    ...prev,
                                    [scene.imageUrl]: true,
                                  }))
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
                                <Compass className="h-8 w-8 text-[var(--slate-teal)] mb-2" />
                                <div className="font-bold text-[var(--ink)]">
                                  {isEn ? scene.captionEn : scene.captionIt}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="px-3.5 py-2.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                              <Eye className="h-3.5 w-3.5 text-[var(--slate-teal)] shrink-0" />
                              <span>
                                {isEn ? 'Focus:' : 'Osserva:'}{' '}
                                <span className="text-[var(--hsk-red)]">
                                  {isEn ? currentItem.focusEn : currentItem.focusIt}
                                </span>
                              </span>
                            </span>
                            <span className="text-[var(--muted)] font-medium">
                              {isEn ? scene.captionEn : scene.captionIt}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
                    <div className="rounded-[6px] border border-[var(--border)] bg-[#FAF7F1] p-4 sm:p-5">
                      <div className="text-xs font-semibold text-[var(--slate-teal)]">
                        {isEn ? 'Visual position check' : 'Osserva la posizione'}
                      </div>
                      <h3 className="mt-1 font-editorial text-lg sm:text-xl font-semibold text-[var(--ink)] leading-snug">
                        {isEn ? currentItem.questionEn : currentItem.questionIt}
                      </h3>

                      <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-1.5 text-lg sm:text-xl font-bold">
                        <PinyinText text={currentItem.beforePy} toneColors={toneColors} />
                        <span
                          className={`inline-flex items-center justify-center min-w-[74px] px-2.5 py-0.5 rounded-[4px] border-2 border-dashed text-base sm:text-lg font-extrabold ${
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
                        <PinyinText text={currentItem.afterPy} toneColors={toneColors} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {currentItem.options.map((opt, idx) => {
                        const isCorrectOpt = idx === currentItem.correctIndex;
                        const isPicked = idx === pickedOptionIdx;
                        let btnStyle =
                          'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[#FAF7F1] hover:border-[var(--ink)] active:translate-y-[1px]';
                        if (resolved !== 'idle') {
                          if (isCorrectOpt) {
                            btnStyle =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)]';
                          } else if (isPicked) {
                            btnStyle =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)]';
                          } else {
                            btnStyle = 'border-[var(--border)] bg-white opacity-50';
                          }
                        }

                        return (
                          <button
                            key={`${currentItem.id}_opt_${idx}`}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickPictureOpt(idx)}
                            className={`min-h-[70px] rounded-[6px] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
                          >
                            <div className="text-lg sm:text-xl font-bold leading-snug">
                              <PinyinText text={opt.py} toneColors={toneColors} />
                            </div>
                            {showHanzi && (
                              <div className="hanzi-text text-xs text-[var(--muted)] mt-0.5">
                                {opt.zh}
                              </div>
                            )}
                            {resolved !== 'idle' && (
                              <div className="mt-1 text-[11px] font-semibold text-[var(--ink)]">
                                {isEn ? opt.labelEn : opt.labelIt}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-MODE B: LISTEN & PICK THE MATCHING SCENE (4 ILLUSTRATIONS) */}
              {currentItem.kind === 'audio_match' && (
                <div>
                  <div className="rounded-[6px] border border-[var(--border-strong)] bg-[#FAF7F1] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--slate-teal)]">
                        <Headphones className="h-3.5 w-3.5" />
                        <span>
                          {isEn
                            ? 'Listen (2× audio) & tap the matching scene'
                            : 'Ascolta (audio 2×) e tocca la scena corrispondente'}
                        </span>
                      </div>

                      {showAudioPinyinHint || resolved !== 'idle' ? (
                        <div className="mt-2">
                          <div className="text-lg sm:text-2xl font-bold leading-snug">
                            <PinyinText text={currentItem.promptPy} toneColors={toneColors} />
                          </div>
                          {showHanzi && (
                            <div className="hanzi-text text-sm text-[var(--muted)] mt-0.5">
                              {currentItem.promptZh}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-sm text-[var(--muted)]">
                          {isEn
                            ? 'Text hidden for ear training — tap Replay or Reveal Pinyin if needed.'
                            : 'Testo nascosto per allenare l’orecchio — premi Riascolta o Mostra Pinyin se serve.'}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          clearRepeatAudio();
                          speakSingleText(currentItem.promptZh, Math.min(1.0, audioSpeed));
                        }}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] border-b-2 border-black px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:opacity-90 active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="h-4 w-4 text-[#F2B8B5]" />
                        {isEn ? 'Replay' : 'Riascolta'}
                      </button>
                      {resolved === 'idle' && !showAudioPinyinHint && (
                        <button
                          type="button"
                          onClick={() => setShowAudioPinyinHint(true)}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/60 cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isEn ? 'Show Pinyin' : 'Mostra Pinyin'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Mobile-first 2x2 Visual Scene Picker */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                    {currentItem.sceneChoices.map((sid, idx) => {
                      const scene = SPATIAL_SCENES[sid];
                      const isCorrect = idx === currentItem.correctIndex;
                      const isPicked = idx === pickedOptionIdx;
                      let frameCls =
                        'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:border-[var(--ink)] active:translate-y-[1px]';
                      if (resolved !== 'idle') {
                        if (isCorrect) {
                          frameCls =
                            'border-[var(--forest-green)] ring-2 ring-[var(--forest-green)] bg-[var(--forest-green-light)]';
                        } else if (isPicked) {
                          frameCls =
                            'border-[var(--hsk-red)] ring-2 ring-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                        } else {
                          frameCls = 'border-[var(--border)] bg-white opacity-45';
                        }
                      }
                      return (
                        <button
                          key={`${currentItem.id}_sc_${sid}`}
                          type="button"
                          disabled={resolved !== 'idle'}
                          onClick={() => handlePickAudioScene(idx)}
                          className={`rounded-[6px] border overflow-hidden text-left transition-all cursor-pointer disabled:cursor-default ${frameCls}`}
                        >
                          <div className="aspect-[4/3] w-full bg-[var(--bg-sand)] relative overflow-hidden">
                            {!brokenImages[scene.imageUrl] ? (
                              <img
                                src={scene.imageUrl}
                                alt={isEn ? scene.altEn : scene.altIt}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenImages((prev) => ({
                                    ...prev,
                                    [scene.imageUrl]: true,
                                  }))
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center p-3 text-xs font-bold text-[var(--muted)]">
                                {scene.landmarkPy}
                              </div>
                            )}
                            {resolved !== 'idle' && (isCorrect || isPicked) && (
                              <div className="absolute top-2 right-2 rounded-full bg-white/95 p-1 shadow-sm">
                                {isCorrect ? (
                                  <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)]" />
                                ) : (
                                  <XCircle className="h-5 w-5 text-[var(--hsk-red)]" />
                                )}
                              </div>
                            )}
                          </div>
                          <div className="px-2.5 py-2 text-[11px] sm:text-xs font-semibold text-[var(--ink)] truncate">
                            {isEn ? scene.captionEn : scene.captionIt}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUB-MODE C: INTERACTIVE SPATIAL COMPASS & ZONE BOARD */}
              {currentItem.kind === 'board' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-center">
                  <div className="lg:col-span-5 rounded-[6px] border border-[var(--border)] bg-[#FAF7F1] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--slate-teal)]">
                        {currentItem.contextMode === 'street'
                          ? isEn
                            ? 'Street Compass · Tap the direction'
                            : 'Bussola Stradale · Tocca la direzione'
                          : isEn
                          ? 'Spatial Map · Tap the exact zone'
                          : 'Mappa Spaziale · Tocca la zona esatta'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakSingleText(currentItem.promptZh, Math.min(1.0, audioSpeed))
                        }
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[var(--hsk-red)]" />
                        {isEn ? 'Hear' : 'Ascolta'}
                      </button>
                    </div>

                    <div className="mt-3 text-xl sm:text-2xl font-bold leading-snug">
                      <PinyinText text={currentItem.promptPy} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="hanzi-text text-sm sm:text-base text-[var(--muted)] mt-1">
                        {currentItem.promptZh}
                      </div>
                    )}

                    <div className="mt-4 pt-3.5 border-t border-[var(--border)] text-xs text-[var(--muted)] leading-relaxed">
                      <span className="font-semibold text-[var(--ink)]">
                        {isEn ? 'Place / Follow:' : 'Posiziona / Segui:'}
                      </span>{' '}
                      {isEn ? currentItem.targetItemEn : currentItem.targetItemIt} (
                      <span className="font-semibold text-[var(--ink)]">
                        {currentItem.targetItemPy}
                      </span>
                      )
                    </div>
                  </div>

                  <div className="lg:col-span-7 rounded-[6px] border border-[var(--border)] bg-[#FAF7F1]/75 p-3.5 sm:p-5">
                    <div className="max-w-[360px] mx-auto grid grid-cols-3 gap-2 sm:gap-3">
                      <div aria-hidden="true" />
                      {(['top'] as const).map((zone) => {
                        const isCorrect = currentItem.correctZone === zone;
                        const isPicked = pickedZone === zone;
                        let cls =
                          'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[var(--bg-sand)]/60 hover:border-[var(--ink)]';
                        if (resolved !== 'idle') {
                          if (isCorrect)
                            cls =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]';
                          else if (isPicked)
                            cls =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                          else cls = 'border-[var(--border)] bg-white opacity-45';
                        }
                        return (
                          <button
                            key={zone}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickBoardZone(zone)}
                            className={`min-h-[74px] rounded-[6px] border p-2 flex flex-col items-center justify-center gap-1 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <ArrowUp className="h-4 w-4 text-[var(--slate-teal)]" />
                            <span className="text-xs font-bold text-[var(--ink)]">
                              {currentItem.contextMode === 'street'
                                ? isEn
                                  ? 'Behind'
                                  : 'Dietro'
                                : isEn
                                ? 'On / Above'
                                : 'Sopra'}
                            </span>
                          </button>
                        );
                      })}
                      <div aria-hidden="true" />

                      {(['left'] as const).map((zone) => {
                        const isCorrect = currentItem.correctZone === zone;
                        const isPicked = pickedZone === zone;
                        let cls =
                          'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[var(--bg-sand)]/60 hover:border-[var(--ink)]';
                        if (resolved !== 'idle') {
                          if (isCorrect)
                            cls =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]';
                          else if (isPicked)
                            cls =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                          else cls = 'border-[var(--border)] bg-white opacity-45';
                        }
                        return (
                          <button
                            key={zone}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickBoardZone(zone)}
                            className={`min-h-[80px] rounded-[6px] border p-2 flex flex-col items-center justify-center gap-1 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <ArrowLeft className="h-4 w-4 text-[var(--slate-teal)]" />
                            <span className="text-xs font-bold text-[var(--ink)]">
                              {isEn ? 'Left' : 'Sinistra'}
                            </span>
                          </button>
                        );
                      })}

                      {(['center'] as const).map((zone) => {
                        const isCorrect = currentItem.correctZone === zone;
                        const isPicked = pickedZone === zone;
                        let cls =
                          'border-[var(--ink)] border-b-2 bg-[#1A1917] text-[#FAF7F1] hover:opacity-95';
                        if (resolved !== 'idle') {
                          if (isCorrect)
                            cls =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green)] text-white';
                          else if (isPicked)
                            cls =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red)] text-white';
                        }
                        return (
                          <button
                            key={zone}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickBoardZone(zone)}
                            className={`min-h-[80px] rounded-[6px] border p-2 flex flex-col items-center justify-center text-center gap-0.5 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <MapPin className="h-4 w-4 opacity-85" />
                            <span className="text-xs font-bold leading-tight">
                              {isEn ? currentItem.landmarkEn : currentItem.landmarkIt}
                            </span>
                            <span className="text-[10px] opacity-80">
                              {isEn ? 'Inside / Center' : 'Dentro / Centro'}
                            </span>
                          </button>
                        );
                      })}

                      {(['right'] as const).map((zone) => {
                        const isCorrect = currentItem.correctZone === zone;
                        const isPicked = pickedZone === zone;
                        let cls =
                          'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[var(--bg-sand)]/60 hover:border-[var(--ink)]';
                        if (resolved !== 'idle') {
                          if (isCorrect)
                            cls =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]';
                          else if (isPicked)
                            cls =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                          else cls = 'border-[var(--border)] bg-white opacity-45';
                        }
                        return (
                          <button
                            key={zone}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickBoardZone(zone)}
                            className={`min-h-[80px] rounded-[6px] border p-2 flex flex-col items-center justify-center gap-1 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <ArrowRight className="h-4 w-4 text-[var(--slate-teal)]" />
                            <span className="text-xs font-bold text-[var(--ink)]">
                              {isEn ? 'Right' : 'Destra'}
                            </span>
                          </button>
                        );
                      })}

                      <div aria-hidden="true" />
                      {(['bottom'] as const).map((zone) => {
                        const isCorrect = currentItem.correctZone === zone;
                        const isPicked = pickedZone === zone;
                        let cls =
                          'border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-white hover:bg-[var(--bg-sand)]/60 hover:border-[var(--ink)]';
                        if (resolved !== 'idle') {
                          if (isCorrect)
                            cls =
                              'border-[var(--forest-green)] border-b-2 bg-[var(--forest-green-light)] text-[var(--forest-green-dark)]';
                          else if (isPicked)
                            cls =
                              'border-[var(--hsk-red)] border-b-2 bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                          else cls = 'border-[var(--border)] bg-white opacity-45';
                        }
                        return (
                          <button
                            key={zone}
                            type="button"
                            disabled={resolved !== 'idle'}
                            onClick={() => handlePickBoardZone(zone)}
                            className={`min-h-[74px] rounded-[6px] border p-2 flex flex-col items-center justify-center gap-1 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <ArrowDown className="h-4 w-4 text-[var(--slate-teal)]" />
                            <span className="text-xs font-bold text-[var(--ink)]">
                              {currentItem.contextMode === 'street'
                                ? isEn
                                  ? 'In Front'
                                  : 'Davanti'
                                : isEn
                                ? 'Under'
                                : 'Sotto'}
                            </span>
                          </button>
                        );
                      })}
                      <div aria-hidden="true" />
                    </div>
                  </div>
                </div>
              )}

              {/* Resolution Feedback Bar */}
              {resolved !== 'idle' && (
                <div
                  className={`mt-5 rounded-[6px] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    resolved === 'correct'
                      ? 'border-[#B9DEC8] bg-[var(--forest-green-light)]/80'
                      : 'border-[#F2C6C6] bg-[var(--hsk-red-light)]/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--ink)]">
                      {resolved === 'correct' ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)] shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
                      )}
                      <PinyinText
                        text={
                          currentItem.kind === 'picture'
                            ? currentItem.fullPy
                            : currentItem.promptPy
                        }
                        toneColors={toneColors}
                      />
                      {showHanzi && (
                        <span className="hanzi-text text-sm font-medium text-[var(--muted)]">
                          (
                          {currentItem.kind === 'picture'
                            ? currentItem.fullZh
                            : currentItem.promptZh}
                          )
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink)]">
                      <span className="font-semibold">
                        {isEn ? currentItem.meaningEn : currentItem.meaningIt}
                      </span>{' '}
                      — {isEn ? currentItem.ruleEn : currentItem.ruleIt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(
                          currentItem.kind === 'picture'
                            ? currentItem.fullZh
                            : currentItem.promptZh,
                          Math.min(1.0, audioSpeed)
                        )
                      }
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[#FAF7F1] cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {isEn ? 'Hear' : 'Ascolta'}
                    </button>
                    <button
                      type="button"
                      onClick={goNextRound}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      {roundNum >= totalRounds
                        ? isEn
                          ? 'See Results'
                          : 'Vedi Risultati'
                        : isEn
                        ? 'Next Scene'
                        : 'Prossima Scena'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
};
