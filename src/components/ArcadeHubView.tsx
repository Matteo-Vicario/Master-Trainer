import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Calculator,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  Grid2x2,
  Layers,
  Play,
  Radar,
  RotateCcw,
  Target,
  TrainFront,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed } from '../types';
import {
  type ArcadeGameId,
  type ArcadeGameResult,
  type ArcadeMistakeDetail,
  AudioSniperGame,
  type DailyStageConfig,
  PinyinMatchBlitzGame,
  ToneDropGame,
} from './ArcadeGamesPart1';
import {
  MarketClassifierSprintGame,
  SyntaxTrainGame,
} from './ArcadeGamesPart2';
import { SpatialCompassGame } from './ArcadeSpatialGame';
import { PinyinText } from '../utils/toneColor';
import { playArcadeGameOver } from '../utils/arcadeAudioFx';
import { stopAudio } from '../utils/audioEngine';
import {
  type ArcadeRecordsMap,
  type ArcadeStoredMistake,
  type DailyArcadeState,
  buildErrorLookupSet,
  completeDailyArcadeRun,
  getTodayDateKey,
  getTodayDailyLineup,
  loadArcadeMistakes,
  loadArcadeRecords,
  loadDailyArcadeState,
  recordArcadeMistakes,
  saveArcadeRecords,
} from '../utils/arcadeStorage';

interface ArcadeGameCardMeta {
  id: ArcadeGameId;
  indexLabel: string;
  accentColor: string;
  categoryIt: string;
  categoryEn: string;
  titleIt: string;
  titleEn: string;
  shortTitleIt: string;
  shortTitleEn: string;
  descIt: string;
  descEn: string;
  mechanicIt: string;
  mechanicEn: string;
  dailyTarget: number;
  previewImageUrl?: string;
  icon: React.ReactNode;
}

const ARCADE_GAMES: ArcadeGameCardMeta[] = [
  {
    id: 'match_blitz',
    indexLabel: '01',
    accentColor: 'var(--hsk-red)',
    categoryIt: 'Vocabolario & Memoria Rapida',
    categoryEn: 'Vocabulary & Speed Recall',
    titleIt: 'Pinyin Match Blitz',
    titleEn: 'Pinyin Match Blitz',
    shortTitleIt: 'Match Blitz',
    shortTitleEn: 'Match Blitz',
    descIt:
      'Abbina 6 coppie Pinyin ↔ significato, attiva Solo Audio oppure sfida i Contrari HSK 1 (dà ↔ xiǎo), con aiuto rapido e timer 45s/60s/∞.',
    descEn:
      'Match 6 Pinyin ↔ meaning pairs, switch to Audio-Only, or play HSK 1 Opposites (dà ↔ xiǎo) with quick Hint and 45s/60s/∞ play.',
    mechanicIt: 'Solo Audio · Contrari · Aiuto · Errori SRS',
    mechanicEn: 'Audio-Only · Opposites · Hint · SRS Errors',
    dailyTarget: 2,
    icon: <Grid2x2 className="h-5 w-5 text-[var(--hsk-red)]" strokeWidth={1.7} />,
  },
  {
    id: 'tone_drop',
    indexLabel: '02',
    accentColor: 'var(--slate-teal)',
    categoryIt: 'Toni & Orecchio',
    categoryEn: 'Tones & Ear Reflex',
    titleIt: 'Tone Drop — Pioggia dei 4 Toni',
    titleEn: 'Tone Drop — 4 Tones Rain',
    shortTitleIt: 'Tone Drop',
    shortTitleEn: 'Tone Drop',
    descIt:
      'Sillabe singole o parole da 2 sillabe cadono con doppio ascolto (2×): cattura il tono 1–4 e scopri il report di precisione per ogni tono.',
    descEn:
      'Single syllables or 2-syllable words drop with automatic 2× audio: catch tone 1–4 and see your per-tone accuracy report.',
    mechanicIt: 'Audio 2× · Parole 2 Sillabe · Report 4 Toni',
    mechanicEn: '2× Audio · 2-Syllable Words · 4-Tone Report',
    dailyTarget: 6,
    icon: <AudioLines className="h-5 w-5 text-[var(--slate-teal)]" strokeWidth={1.7} />,
  },
  {
    id: 'audio_sniper',
    indexLabel: '03',
    accentColor: 'var(--ink)',
    categoryIt: 'Ascolto Lampo',
    categoryEn: 'Rapid Listening',
    titleIt: 'Audio Sniper — Parole & Frasi Lampo',
    titleEn: 'Audio Sniper — Words & Flash Phrases',
    shortTitleIt: 'Audio Sniper',
    shortTitleEn: 'Audio Sniper',
    descIt:
      'Ascolti parole o 24 Frasi Lampo HSK 1 due volte in automatico e colpisci il bersaglio Pinyin esatto con timer 7,5s, 10s o Zen ∞.',
    descEn:
      'Hear HSK 1 words or 24 Flash Phrases twice automatically and hit the matching Pinyin target with 7.5s, 10s, or Zen ∞ timer.',
    mechanicIt: 'Audio 2× · Frasi Lampo · 7,5s/10s/Zen ∞',
    mechanicEn: '2× Audio · Flash Phrases · 7.5s/10s/Zen ∞',
    dailyTarget: 6,
    icon: <Radar className="h-5 w-5 text-[var(--ink)]" strokeWidth={1.7} />,
  },
  {
    id: 'syntax_train',
    indexLabel: '04',
    accentColor: 'var(--forest-green)',
    categoryIt: 'Grammatica & Ordine Frase',
    categoryEn: 'Grammar & Word Order',
    titleIt: 'Treno della Sintassi',
    titleEn: 'Syntax Train',
    shortTitleIt: 'Treno Sintassi',
    shortTitleEn: 'Syntax Train',
    descIt:
      'Aggancia particelle, componi convogli Pinyin (con audio opzionale) o correggi i classici errori italiani in «Trova l’errore». 66 sfide.',
    descEn:
      'Snap particles, couple Pinyin carriages (with optional audio), or fix classic grammar traps in Spot-the-Error. 66 HSK 1 challenges.',
    mechanicIt: '66 sfide · Trova l’errore · Zen ∞ & Pausa',
    mechanicEn: '66 challenges · Spot-the-Error · Zen ∞',
    dailyTarget: 5,
    icon: <TrainFront className="h-5 w-5 text-[var(--forest-green)]" strokeWidth={1.7} />,
  },
  {
    id: 'market_sprint',
    indexLabel: '05',
    accentColor: 'var(--gold)',
    categoryIt: 'Numeri, Ore, Prezzi & Classificatori',
    categoryEn: 'Numbers, Time, Prices & Classifiers',
    titleIt: 'Cassa & Classificatori Sprint',
    titleEn: 'Market & Classifiers Sprint',
    shortTitleIt: 'Cassa & Classif.',
    shortTitleEn: 'Market Sprint',
    descIt:
      'Scontrini RMB in cassa (anche Solo Audio), orologi analogici nitidi, classificatori con icone di forma e tranello èr vs liǎng.',
    descEn:
      'Market receipt RMB register (with Audio-Only), crisp analog clocks, visual-shape classifiers, and dedicated èr vs liǎng trap.',
    mechanicIt: 'Scontrino ¥ · Solo Audio · èr vs liǎng',
    mechanicEn: '¥ Receipt · Audio-Only · èr vs liǎng',
    dailyTarget: 5,
    icon: <Calculator className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.7} />,
  },
  {
    id: 'spatial_compass',
    indexLabel: '06',
    accentColor: 'var(--slate-teal)',
    categoryIt: 'Immagini · Posizioni & Direzioni',
    categoryEn: 'Visual · Positions & Directions',
    titleIt: 'Bussola & Posizioni — Dove si trova?',
    titleEn: 'Compass & Positions — Where Is It?',
    shortTitleIt: 'Bussola & Posizioni',
    shortTitleEn: 'Compass & Positions',
    descIt:
      '12 illustrazioni originali, sfida «Ascolta & Scegli Scena» 2×2 e bussola interattiva per padroneggiare posizioni e direzioni HSK 1.',
    descEn:
      '12 bespoke illustrations, 2×2 Listen & Pick Scene challenge, and an interactive compass pad to master HSK 1 spatial Chinese.',
    mechanicIt: '12 Scene · Ascolta & Scena · Bussola',
    mechanicEn: '12 Scenes · Listen & Scene · Compass',
    dailyTarget: 5,
    previewImageUrl: '/assets/spatial/spatial_cafe_street_map_1797807509136.jpg',
    icon: <Compass className="h-5 w-5 text-[var(--slate-teal)]" strokeWidth={1.7} />,
  },
];

interface DailyRunSession {
  lineup: [ArcadeGameId, ArcadeGameId, ArcadeGameId];
  stageIndex: number; // 0, 1, 2
  stageResults: ArcadeGameResult[];
  phase: 'playing' | 'between' | 'complete';
}

interface ArcadeHubViewProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  initialShowHanzi: boolean;
  srsPriorityTexts?: string[];
  onBack: () => void;
  onRecordArcadeActivity: (correctCount: number) => void;
  onQueueWordsToSrs?: (texts: string[]) => void;
}

export const ArcadeHubView: React.FC<ArcadeHubViewProps> = ({
  lang,
  audioSpeed,
  toneColors,
  initialShowHanzi,
  srsPriorityTexts = [],
  onBack,
  onRecordArcadeActivity,
  onQueueWordsToSrs,
}) => {
  const isEn = lang === 'en';
  const [activeGame, setActiveGame] = useState<ArcadeGameId | null>(null);
  const [gameRunKey, setGameRunKey] = useState(0);
  const [launchWithMistakes, setLaunchWithMistakes] = useState(false);
  const [lastResult, setLastResult] = useState<ArcadeGameResult | null>(null);
  const [wasNewRecord, setWasNewRecord] = useState(false);
  const [records, setRecords] = useState<ArcadeRecordsMap>(() => loadArcadeRecords());
  const [storedMistakes, setStoredMistakes] = useState<ArcadeStoredMistake[]>(() =>
    loadArcadeMistakes()
  );
  const [dailyState, setDailyState] = useState<DailyArcadeState>(() => loadDailyArcadeState());
  const [dailyRun, setDailyRun] = useState<DailyRunSession | null>(null);

  const [localShowHanzi, setLocalShowHanzi] = useState<boolean>(initialShowHanzi);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [sentToSrs, setSentToSrs] = useState(false);
  const [brokenCardImgs, setBrokenCardImgs] = useState<Record<string, boolean>>({});

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const todayLineup = useMemo(() => getTodayDailyLineup(), []);
  const dailyDoneToday = dailyState.lastCompletedDate === todayKey;

  const errorTexts = useMemo(
    () => buildErrorLookupSet(storedMistakes, srsPriorityTexts),
    [storedMistakes, srsPriorityTexts]
  );

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const persistResultToStats = (result: ArcadeGameResult) => {
    const accuracy =
      result.totalAttempts > 0
        ? Math.round((result.correctCount / result.totalAttempts) * 100)
        : 0;

    const prevExisting = records[result.gameId];
    const isNewRecord = (!prevExisting || result.score > prevExisting.bestScore) && result.score > 0;
    setWasNewRecord(isNewRecord);

    setRecords((prev) => {
      const existing = prev[result.gameId];
      const updated: ArcadeRecordsMap = {
        ...prev,
        [result.gameId]: {
          bestScore: Math.max(existing?.bestScore || 0, result.score),
          bestCombo: Math.max(existing?.bestCombo || 0, result.maxCombo),
          bestAccuracy: Math.max(existing?.bestAccuracy || 0, accuracy),
          plays: (existing?.plays || 0) + 1,
        },
      };
      saveArcadeRecords(updated);
      return updated;
    });

    if (result.mistakes.length > 0) {
      setStoredMistakes((prev) => recordArcadeMistakes(prev, result));
    }

    if (result.correctCount > 0) {
      onRecordArcadeActivity(result.correctCount);
    }
  };

  const handleFinishGame = (result: ArcadeGameResult) => {
    persistResultToStats(result);

    if (dailyRun && dailyRun.phase === 'playing') {
      const nextResults = [...dailyRun.stageResults, result];
      if (dailyRun.stageIndex >= dailyRun.lineup.length - 1) {
        const totalScore = nextResults.reduce((sum, r) => sum + r.score, 0);
        setDailyState((prev) => completeDailyArcadeRun(prev, totalScore));
        playArcadeGameOver(sfxEnabled, true);
        setSentToSrs(false);
        setDailyRun({
          ...dailyRun,
          stageResults: nextResults,
          phase: 'complete',
        });
      } else {
        playArcadeGameOver(sfxEnabled, false);
        setDailyRun({
          ...dailyRun,
          stageResults: nextResults,
          phase: 'between',
        });
      }
      return;
    }

    const existing = records[result.gameId];
    const isNew = !existing || result.score > existing.bestScore;
    playArcadeGameOver(sfxEnabled, isNew && result.score > 0);
    setSentToSrs(false);
    setLastResult(result);
  };

  const launchGame = (id: ArcadeGameId, mistakesOnly = false) => {
    stopAudio();
    setDailyRun(null);
    setLastResult(null);
    setSentToSrs(false);
    setLaunchWithMistakes(mistakesOnly);
    setActiveGame(id);
    setGameRunKey((k) => k + 1);
  };

  const startDailyChallenge = () => {
    stopAudio();
    setLastResult(null);
    setSentToSrs(false);
    setLaunchWithMistakes(false);
    setActiveGame(todayLineup[0]);
    setDailyRun({
      lineup: todayLineup,
      stageIndex: 0,
      stageResults: [],
      phase: 'playing',
    });
    setGameRunKey((k) => k + 1);
  };

  const advanceDailyStage = () => {
    if (!dailyRun) return;
    stopAudio();
    const nextIdx = dailyRun.stageIndex + 1;
    setActiveGame(dailyRun.lineup[nextIdx]);
    setDailyRun({
      ...dailyRun,
      stageIndex: nextIdx,
      phase: 'playing',
    });
    setGameRunKey((k) => k + 1);
  };

  const exitToLobby = () => {
    stopAudio();
    setDailyRun(null);
    setActiveGame(null);
    setLastResult(null);
    setLaunchWithMistakes(false);
  };

  const totalPlays = Object.values(records).reduce((sum, r) => sum + (r?.plays || 0), 0);
  const totalBestPoints = Object.values(records).reduce((sum, r) => sum + (r?.bestScore || 0), 0);
  const gamesPlayedCount = Object.values(records).filter((r) => (r?.plays || 0) > 0).length;

  const activeGameMeta = activeGame
    ? ARCADE_GAMES.find((g) => g.id === activeGame) || null
    : null;

  const currentDailyStageConfig: DailyStageConfig | undefined =
    dailyRun && dailyRun.phase === 'playing' && activeGameMeta
      ? {
          targetCount: activeGameMeta.dailyTarget,
          stageIndex: dailyRun.stageIndex,
          totalStages: dailyRun.lineup.length,
        }
      : undefined;

  // Aggregated Daily Challenge summary stats
  const dailySummary = useMemo(() => {
    if (!dailyRun || dailyRun.stageResults.length === 0) return null;
    const totalScore = dailyRun.stageResults.reduce((s, r) => s + r.score, 0);
    const totalCorrect = dailyRun.stageResults.reduce((s, r) => s + r.correctCount, 0);
    const totalAttempts = dailyRun.stageResults.reduce((s, r) => s + r.totalAttempts, 0);
    const missedTexts = Array.from(
      new Set(dailyRun.stageResults.flatMap((r) => r.missedTexts))
    );
    const seenKeys = new Set<string>();
    const mistakes: ArcadeMistakeDetail[] = [];
    for (const r of dailyRun.stageResults) {
      for (const m of r.mistakes) {
        const k = `${m.pinyin}|${m.hanzi || ''}`.toLowerCase();
        if (!seenKeys.has(k)) {
          seenKeys.add(k);
          mistakes.push(m);
        }
      }
    }
    return {
      totalScore,
      totalCorrect,
      totalAttempts,
      accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
      missedTexts,
      mistakes,
    };
  }, [dailyRun]);

  return (
    <div className="space-y-4 sm:space-y-5 touch-manipulation select-none">
      {/* Top Workspace Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              if (activeGame || dailyRun) {
                exitToLobby();
              } else {
                onBack();
              }
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {activeGame || dailyRun
              ? isEn
                ? 'Arcade'
                : 'Sala Giochi'
              : isEn
              ? 'Practice'
              : 'Allenamento'}
          </button>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-medium text-[var(--muted)] truncate">
              {dailyRun
                ? isEn
                  ? `Daily Arcade Challenge · Stage ${dailyRun.stageIndex + 1}/${dailyRun.lineup.length}`
                  : `Sfida Giornaliera · Tappa ${dailyRun.stageIndex + 1}/${dailyRun.lineup.length}`
                : activeGameMeta
                ? `${isEn ? 'HSK 1 Arcade' : 'Sala Giochi HSK 1'} · ${
                    isEn ? activeGameMeta.categoryEn : activeGameMeta.categoryIt
                  }`
                : isEn
                ? 'HSK 1 Focus · Pinyin-first rapid learning'
                : 'Focus HSK 1 · Apprendimento rapido Pinyin-first'}
            </div>
            <h1 className="font-editorial text-lg sm:text-2xl font-semibold text-[var(--ink)] tracking-tight truncate">
              {dailyRun && dailyRun.phase === 'complete'
                ? isEn
                  ? 'Daily Challenge Complete'
                  : 'Sfida del Giorno Completata'
                : activeGameMeta
                ? isEn
                  ? activeGameMeta.titleEn
                  : activeGameMeta.titleIt
                : isEn
                ? 'HSK 1 Arcade Room'
                : 'Sala Giochi HSK 1'}
            </h1>
          </div>
        </div>

        {/* Clean Pinyin/Hanzi + FX Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLocalShowHanzi((v) => !v)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              localShowHanzi
                ? 'border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-cream)]'
                : 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
            }`}
          >
            {localShowHanzi ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {localShowHanzi
              ? 'Pinyin + Hanzi'
              : isEn
              ? 'Pure Pinyin'
              : 'Solo Pinyin'}
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            aria-label={sfxEnabled ? 'Mute FX' : 'Enable FX'}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {sfxEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--muted)]" />
            )}
            {isEn ? (sfxEnabled ? 'FX On' : 'FX Off') : sfxEnabled ? 'Effetti On' : 'Effetti Off'}
          </button>
        </div>
      </div>

      {/* DAILY CHALLENGE ACTIVE PROGRESS STRIP */}
      {dailyRun && dailyRun.phase !== 'complete' && (
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/75 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2 text-[var(--ink)]">
              <Flame className="h-4 w-4 text-[var(--hsk-red)] shrink-0" />
              <span>
                {isEn
                  ? `Daily Challenge · Stage ${dailyRun.stageIndex + 1} of 3`
                  : `Sfida del Giorno · Tappa ${dailyRun.stageIndex + 1} di 3`}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[var(--muted)] tabular-nums">
              {dailyRun.lineup.map((gid, i) => {
                const meta = ARCADE_GAMES.find((g) => g.id === gid)!;
                const isDone = i < dailyRun.stageResults.length;
                const isCurrent = i === dailyRun.stageIndex && dailyRun.phase === 'playing';
                return (
                  <span
                    key={`${gid}_${i}`}
                    className={
                      isDone
                        ? 'text-[var(--forest-green)] font-bold'
                        : isCurrent
                        ? 'text-[var(--ink)] font-bold'
                        : 'text-[var(--muted)]'
                    }
                  >
                    {i + 1}. {isEn ? meta.shortTitleEn : meta.shortTitleIt}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
            <div
              className="h-full bg-[var(--hsk-red)] transition-all duration-300"
              style={{
                width: `${Math.round(
                  ((dailyRun.stageResults.length + (dailyRun.phase === 'playing' ? 0.3 : 0)) / 3) *
                    100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* VIEW A: DAILY CHALLENGE BETWEEN-STAGE INTERMISSION */}
      {dailyRun && dailyRun.phase === 'between' && (
        <section className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
          {(() => {
            const doneResult = dailyRun.stageResults[dailyRun.stageResults.length - 1];
            const doneMeta = ARCADE_GAMES.find((g) => g.id === doneResult.gameId)!;
            const nextMeta = ARCADE_GAMES.find((g) => g.id === dailyRun.lineup[dailyRun.stageIndex + 1])!;
            const acc =
              doneResult.totalAttempts > 0
                ? Math.round((doneResult.correctCount / doneResult.totalAttempts) * 100)
                : 0;
            return (
              <>
                <div className="text-xs font-semibold text-[var(--forest-green)]">
                  {isEn
                    ? `Stage ${dailyRun.stageIndex + 1}/3 cleared`
                    : `Tappa ${dailyRun.stageIndex + 1}/3 completata`}
                </div>
                <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
                  {isEn ? doneMeta.titleEn : doneMeta.titleIt}
                </h2>

                <div className="mt-4 grid grid-cols-3 gap-3 tabular-nums">
                  <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
                    <div className="text-xs text-[var(--muted)]">{isEn ? 'Stage Score' : 'Punti tappa'}</div>
                    <div className="mt-1 text-xl font-bold text-[var(--ink)]">{doneResult.score}</div>
                  </div>
                  <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
                    <div className="text-xs text-[var(--muted)]">{isEn ? 'Accuracy' : 'Precisione'}</div>
                    <div className="mt-1 text-xl font-bold text-[var(--ink)]">{acc}%</div>
                  </div>
                  <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
                    <div className="text-xs text-[var(--muted)]">{isEn ? 'Max Combo' : 'Max Combo'}</div>
                    <div className="mt-1 text-xl font-bold text-[var(--forest-green)]">
                      {doneResult.maxCombo}×
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-[var(--muted)]">
                    {isEn ? 'Up next:' : 'Prossima tappa:'}{' '}
                    <span className="font-bold text-[var(--ink)]">
                      {isEn ? nextMeta.titleEn : nextMeta.titleIt}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={advanceDailyStage}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Start Next Stage' : 'Avvia Tappa Successiva'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* VIEW B: DAILY CHALLENGE COMPLETE SUMMARY */}
      {dailyRun && dailyRun.phase === 'complete' && dailySummary ? (
        <section className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
            <div>
              <div className="text-xs font-semibold text-[var(--forest-green)]">
                {isEn
                  ? '3-Stage Daily Arcade Challenge · Completed'
                  : 'Mini-Sfida Giornaliera (3 Tappe) · Completata'}
              </div>
              <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
                {isEn ? 'Great daily workout!' : 'Ottimo allenamento quotidiano!'}
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--hsk-red)] tabular-nums">
              <Flame className="h-4 w-4" />
              {isEn
                ? `${dailyState.streak}-day streak`
                : `Serie: ${dailyState.streak} ${dailyState.streak === 1 ? 'giorno' : 'giorni'}`}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Total Score' : 'Punteggio Totale'}</div>
              <div className="mt-1 text-2xl font-bold text-[var(--ink)]">
                {dailySummary.totalScore}
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Accuracy' : 'Precisione'}</div>
              <div className="mt-1 text-2xl font-bold text-[var(--ink)]">
                {dailySummary.accuracy}%
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {dailySummary.totalCorrect}/{dailySummary.totalAttempts}
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Daily Streak' : 'Serie Giornaliera'}</div>
              <div className="mt-1 text-2xl font-bold text-[var(--hsk-red)]">
                {dailyState.streak}
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Best Streak' : 'Record Serie'}</div>
              <div className="mt-1 text-2xl font-bold text-[var(--forest-green)]">
                {dailyState.bestStreak}
              </div>
            </div>
          </div>

          {/* 3-Stage Breakdown */}
          <div className="mt-4 divide-y divide-[var(--border)] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/35 px-4">
            {dailyRun.stageResults.map((res, idx) => {
              const meta = ARCADE_GAMES.find((g) => g.id === res.gameId)!;
              const acc =
                res.totalAttempts > 0
                  ? Math.round((res.correctCount / res.totalAttempts) * 100)
                  : 0;
              return (
                <div
                  key={`${res.gameId}_${idx}`}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm tabular-nums"
                >
                  <span className="font-semibold text-[var(--ink)]">
                    0{idx + 1}. {isEn ? meta.titleEn : meta.titleIt}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {res.score} pt · {acc}%
                  </span>
                </div>
              );
            })}
          </div>

          {dailySummary.mistakes.length > 0 ? (
            <div className="mt-5 rounded-[4px] border border-[#F2C6C6] bg-[var(--hsk-red-light)]/45 p-4">
              <div className="text-xs font-bold text-[var(--hsk-red-dark)]">
                {isEn
                  ? `Review ${dailySummary.mistakes.length} tricky items from today’s challenge`
                  : `Ripassa i ${dailySummary.mistakes.length} punti critici della sfida di oggi`}
              </div>
              <div className="mt-2.5 divide-y divide-[#F2C6C6]/70">
                {dailySummary.mistakes.slice(0, 8).map((m, i) => (
                  <div
                    key={`${m.pinyin}_${i}`}
                    className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm"
                  >
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-bold">
                        <PinyinText text={m.pinyin} toneColors={toneColors} />
                      </span>
                      {localShowHanzi && m.hanzi && (
                        <span className="hanzi-text text-xs text-[var(--muted)]">({m.hanzi})</span>
                      )}
                      <span className="text-[var(--ink)]">— {m.meaning}</span>
                    </div>
                    {m.tip && <span className="text-xs text-[var(--muted)]">{m.tip}</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-[4px] border border-[#B9DEC8] bg-[var(--forest-green-light)]/60 p-4 flex items-center gap-2 text-sm font-semibold text-[var(--forest-green-dark)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {isEn
                ? 'Flawless 3-stage daily sweep!'
                : 'Sfida giornaliera perfetta — zero errori in tutte e 3 le tappe!'}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={exitToLobby}
              className="min-h-[44px] rounded-[4px] bg-[var(--ink)] px-5 py-2.5 text-sm font-bold text-[#FAF7F1] hover:opacity-90 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'Back to Arcade Room' : 'Torna alla Sala Giochi'}
            </button>

            {dailySummary.missedTexts.length > 0 && onQueueWordsToSrs && (
              <button
                type="button"
                disabled={sentToSrs}
                onClick={() => {
                  onQueueWordsToSrs(dailySummary.missedTexts);
                  setSentToSrs(true);
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[var(--ink)] bg-[var(--bg-cream)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FAF7F1] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Layers className="h-4 w-4" />
                {sentToSrs
                  ? isEn
                    ? 'Sent to Priority SRS'
                    : 'Inviati in SRS prioritario'
                  : isEn
                  ? 'Send mistakes to Priority SRS'
                  : 'Invia errori in SRS prioritario'}
              </button>
            )}

            <button
              type="button"
              onClick={startDailyChallenge}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {isEn ? 'Replay Daily' : 'Rigioca Sfida'}
            </button>
          </div>
        </section>
      ) : activeGame && lastResult && !dailyRun ? (
        /* VIEW 1: SINGLE-GAME SUMMARY */
        <section className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
            <div>
              <div className="text-xs font-semibold text-[var(--muted)]">
                {wasNewRecord
                  ? isEn
                    ? 'New personal best · Session completed'
                    : 'Nuovo record personale · Partita conclusa'
                  : isEn
                  ? 'Session completed'
                  : 'Partita conclusa'}
              </div>
              <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
                {activeGameMeta ? (isEn ? activeGameMeta.titleEn : activeGameMeta.titleIt) : ''}
              </h2>
            </div>
            {wasNewRecord && (
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--forest-green)]">
                <Trophy className="h-4 w-4" />
                {isEn ? 'New Best Score' : 'Nuovo Record'}
              </div>
            )}
          </div>

          {/* 4-column Tabular Summary Metrics */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Score' : 'Punteggio'}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--ink)]">
                {lastResult.score}
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Accuracy' : 'Precisione'}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--ink)]">
                {lastResult.totalAttempts > 0
                  ? `${Math.round((lastResult.correctCount / lastResult.totalAttempts) * 100)}%`
                  : '—'}
              </div>
              <div className="text-[11px] text-[var(--muted)] tabular-nums">
                {lastResult.correctCount}/{lastResult.totalAttempts}
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Best Combo' : 'Max Combo'}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--forest-green)]">
                {lastResult.maxCombo}×
              </div>
            </div>
            <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5">
              <div className="text-xs text-[var(--muted)]">
                {isEn ? 'Personal Best' : 'Record Personale'}
              </div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--hsk-red)]">
                {records[lastResult.gameId]?.bestScore || lastResult.score}
              </div>
            </div>
          </div>

          {/* Tone Drop Per-Tone 1°-4° Accuracy Breakdown */}
          {lastResult.toneStats &&
            ([1, 2, 3, 4] as const).some((t) => lastResult.toneStats![t].total > 0) && (
              <div className="mt-4 rounded-[4px] border border-[var(--border)] bg-[#FAF7F1] p-4">
                <div className="text-xs font-bold text-[var(--ink)]">
                  {isEn ? 'Accuracy by Tone (1st – 4th)' : 'Precisione per Tono (1° · 2° · 3° · 4°)'}
                </div>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  {(
                    [
                      { tone: 1 as const, labelIt: '1° ā Piatto', labelEn: '1st ā Flat', color: '#C0392B' },
                      { tone: 2 as const, labelIt: '2° á Sale', labelEn: '2nd á Rise', color: '#1E7A55' },
                      { tone: 3 as const, labelIt: '3° ǎ Scende-Sale', labelEn: '3rd ǎ Dip', color: '#1D5B8C' },
                      { tone: 4 as const, labelIt: '4° à Scende', labelEn: '4th à Fall', color: '#7C3AED' },
                    ] as const
                  ).map((meta) => {
                    const st = lastResult.toneStats![meta.tone];
                    const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
                    return (
                      <div key={meta.tone} className="rounded-[4px] border border-[var(--border)] bg-white p-2.5">
                        <div className="flex items-baseline justify-between gap-1 text-xs">
                          <span className="font-bold" style={{ color: meta.color }}>
                            {isEn ? meta.labelEn : meta.labelIt}
                          </span>
                          <span className="font-bold text-[var(--ink)]">
                            {pct !== null ? `${pct}%` : '—'}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${pct ?? 0}%`,
                              backgroundColor: meta.color,
                            }}
                          />
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--muted)]">
                          {st.total > 0 ? `${st.correct}/${st.total}` : isEn ? 'No tries' : 'Nessun turno'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Missed Items Review List */}
          {lastResult.mistakes.length > 0 ? (
            <div className="mt-5 rounded-[4px] border border-[#F2C6C6] bg-[var(--hsk-red-light)]/45 p-4">
              <div className="text-xs font-bold text-[var(--hsk-red-dark)]">
                {isEn
                  ? `Review these ${lastResult.mistakes.length} tricky items from this round`
                  : `Ripassa questi ${lastResult.mistakes.length} punti critici della partita`}
              </div>
              <div className="mt-3 divide-y divide-[#F2C6C6]/70">
                {lastResult.mistakes.slice(0, 8).map((m, i) => (
                  <div
                    key={`${m.pinyin}_${i}`}
                    className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm"
                  >
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-bold">
                        <PinyinText text={m.pinyin} toneColors={toneColors} />
                      </span>
                      {localShowHanzi && m.hanzi && (
                        <span className="hanzi-text text-xs text-[var(--muted)]">({m.hanzi})</span>
                      )}
                      <span className="text-[var(--ink)]">— {m.meaning}</span>
                    </div>
                    {m.tip && <span className="text-xs text-[var(--muted)]">{m.tip}</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-[4px] border border-[#B9DEC8] bg-[var(--forest-green-light)]/60 p-4 flex items-center gap-2 text-sm font-semibold text-[var(--forest-green-dark)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {isEn
                ? 'Flawless run — zero mistakes recorded!'
                : 'Partita impeccabile — zero errori registrati!'}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => launchGame(activeGame, false)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {isEn ? 'Play Again' : 'Gioca Ancora'}
            </button>

            {lastResult.mistakes.length > 0 && (
              <button
                type="button"
                onClick={() => launchGame(activeGame, true)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[#E8B8B8] bg-[var(--hsk-red-light)]/65 px-4 py-2.5 text-sm font-bold text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red-light)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Target className="h-4 w-4" />
                {isEn ? 'Drill My Mistakes' : 'Rigioca solo i miei errori'}
              </button>
            )}

            {lastResult.missedTexts.length > 0 && onQueueWordsToSrs && (
              <button
                type="button"
                disabled={sentToSrs}
                onClick={() => {
                  onQueueWordsToSrs(lastResult.missedTexts);
                  setSentToSrs(true);
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] border border-[var(--ink)] bg-[var(--bg-cream)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FAF7F1] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Layers className="h-4 w-4" />
                {sentToSrs
                  ? isEn
                    ? 'Sent to Priority SRS'
                    : 'Inviati in SRS prioritario'
                  : isEn
                  ? 'Send mistakes to Priority SRS'
                  : 'Invia errori in SRS prioritario'}
              </button>
            )}

            <button
              type="button"
              onClick={exitToLobby}
              className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'Choose Another Game' : 'Scegli un Altro Gioco'}
            </button>
          </div>
        </section>
      ) : activeGame ? (
        /* VIEW 2: ACTIVE MINIGAME */
        <div key={`${activeGame}_${gameRunKey}_${dailyRun ? dailyRun.stageIndex : 'solo'}`}>
          {activeGame === 'match_blitz' && (
            <PinyinMatchBlitzGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
          {activeGame === 'tone_drop' && (
            <ToneDropGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
          {activeGame === 'audio_sniper' && (
            <AudioSniperGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
          {activeGame === 'syntax_train' && (
            <SyntaxTrainGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
          {activeGame === 'market_sprint' && (
            <MarketClassifierSprintGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
          {activeGame === 'spatial_compass' && (
            <SpatialCompassGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              errorTexts={errorTexts}
              initialMistakesOnly={launchWithMistakes}
              dailyMode={currentDailyStageConfig}
              onFinish={handleFinishGame}
              onExit={exitToLobby}
            />
          )}
        </div>
      ) : (
        /* VIEW 3: SALA GIOCHI HUB LOBBY */
        <div className="space-y-5">
          {/* Primary Focal Anchor: Daily Arcade Challenge Card */}
          <section className="rounded-[8px] border border-[var(--border-strong)] bg-[#FAF7F1] overflow-hidden shadow-[0_1px_2px_rgba(26,25,23,0.04)]">
            <div className="h-1 w-full bg-[var(--hsk-red)]" aria-hidden="true" />
            <div className="p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[var(--hsk-red)]">
                    <Flame className="h-4 w-4" />
                    {isEn ? 'Daily Arcade Mini-Challenge' : 'Mini-Sfida Giornaliera Arcade'}
                  </span>
                  <span className="text-[var(--border-strong)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[var(--ink)] tabular-nums">
                    {isEn
                      ? `Streak: ${dailyState.streak} ${dailyState.streak === 1 ? 'day' : 'days'}`
                      : `Serie: ${dailyState.streak} ${dailyState.streak === 1 ? 'giorno' : 'giorni'}`}
                  </span>
                  {dailyDoneToday && (
                    <>
                      <span className="text-[var(--border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--forest-green)]">
                        <CalendarCheck2 className="h-3.5 w-3.5" />
                        {isEn
                          ? `Done today (${dailyState.todayBestScore} pts)`
                          : `Completata oggi (${dailyState.todayBestScore} pt)`}
                      </span>
                    </>
                  )}
                </div>

                <h2 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[var(--ink)] tracking-tight">
                  {isEn
                    ? '3 rapid stages (~2 min) to keep your Chinese reflex sharp'
                    : '3 tappe lampo (~2 min) per allenare ogni giorno i riflessi HSK 1'}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--muted)]">
                  <span className="font-semibold text-[var(--ink)]">
                    {isEn ? 'Today’s lineup:' : 'Programma di oggi:'}
                  </span>
                  {todayLineup.map((gid, i) => {
                    const meta = ARCADE_GAMES.find((g) => g.id === gid)!;
                    return (
                      <React.Fragment key={`${gid}_${i}`}>
                        {i > 0 && <span aria-hidden="true">→</span>}
                        <span>
                          {i + 1}. {isEn ? meta.shortTitleEn : meta.shortTitleIt}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={startDailyChallenge}
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] border-b-2 border-[#851F17] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4" />
                  {dailyDoneToday
                    ? isEn
                      ? 'Replay Daily Challenge'
                      : 'Rigioca Sfida del Giorno'
                    : isEn
                    ? 'Start Daily Challenge'
                    : 'Avvia Sfida del Giorno'}
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Stats Footer inside Intro */}
            <div className="mt-4 pt-3.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)] tabular-nums">
              <div className="inline-flex items-center gap-1.5">
                <Gamepad2 className="h-3.5 w-3.5 text-[var(--ink)]" />
                <span>
                  {isEn
                    ? `${gamesPlayedCount}/6 games tried · ${totalPlays} rounds · ${totalBestPoints} total best pts`
                    : `${gamesPlayedCount}/6 giochi provati · ${totalPlays} partite · ${totalBestPoints} pt record`}
                </span>
              </div>
              <div>
                {storedMistakes.length > 0
                  ? isEn
                    ? `${storedMistakes.length} recent mistakes ready for "My Mistakes" mode`
                    : `${storedMistakes.length} errori recenti pronti per "Solo i miei errori"`
                  : isEn
                  ? 'Every mistake is saved automatically for targeted drills'
                  : 'Ogni errore viene salvato per le partite "Solo i miei errori"'}
              </div>
            </div>
            </div>
          </section>

          {/* 6 Balanced Editorial Arcade Game Cards (2x3 grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ARCADE_GAMES.map((game) => {
              const rec = records[game.id];
              return (
                <article
                  key={game.id}
                  className="rounded-[8px] border border-[var(--border)] bg-white overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] hover:shadow-[0_4px_14px_rgba(26,25,23,0.06)] transition-all"
                >
                  <div>
                    <div
                      className="h-[3px] w-full"
                      style={{ backgroundColor: game.accentColor }}
                      aria-hidden="true"
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-11 w-11 rounded-[6px] border border-[var(--border)] bg-[#FAF7F1] flex items-center justify-center shrink-0">
                            {game.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--muted)]">
                              {game.indexLabel}. {isEn ? game.categoryEn : game.categoryIt}
                            </div>
                            <h2 className="font-editorial text-lg font-semibold text-[var(--ink)] leading-snug">
                              {isEn ? game.titleEn : game.titleIt}
                            </h2>
                          </div>
                        </div>
                        {rec && rec.bestScore > 0 && (
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="text-[11px] text-[var(--muted)]">
                              {isEn ? 'Best' : 'Record'}
                            </div>
                            <div className="text-sm font-bold text-[var(--ink)]">{rec.bestScore}</div>
                          </div>
                        )}
                      </div>

                      {game.previewImageUrl && !brokenCardImgs[game.previewImageUrl] && (
                        <div className="mt-3.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-sand)] overflow-hidden aspect-[16/7]">
                          <img
                            src={game.previewImageUrl}
                            alt={isEn ? game.titleEn : game.titleIt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenCardImgs((prev) => ({
                                ...prev,
                                [game.previewImageUrl!]: true,
                              }))
                            }
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
                        {isEn ? game.descEn : game.descIt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[#FAF7F1]/75 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[var(--muted)] tabular-nums">
                      <span>{isEn ? game.mechanicEn : game.mechanicIt}</span>
                      {rec && rec.bestCombo > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {isEn ? `Max combo ${rec.bestCombo}×` : `Combo max ${rec.bestCombo}×`}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => launchGame(game.id, false)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] border-b-2 border-black px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:bg-[var(--hsk-red)] hover:border-[#851F17] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {isEn ? 'Play' : 'Gioca'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
