import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Grid2x2,
  Layers,
  Play,
  Radar,
  RotateCcw,
  TrainFront,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed } from '../types';
import {
  type ArcadeGameId,
  type ArcadeGameResult,
  AudioSniperGame,
  PinyinMatchBlitzGame,
  ToneDropGame,
} from './ArcadeGamesPart1';
import {
  MarketClassifierSprintGame,
  SyntaxTrainGame,
} from './ArcadeGamesPart2';
import { PinyinText } from '../utils/toneColor';
import { playArcadeGameOver } from '../utils/arcadeAudioFx';
import { stopAudio } from '../utils/audioEngine';

const ARCADE_RECORDS_KEY = 'hsk1_arcade_records_v1';

interface GameRecordEntry {
  bestScore: number;
  bestCombo: number;
  bestAccuracy: number;
  plays: number;
}

type ArcadeRecordsMap = Partial<Record<ArcadeGameId, GameRecordEntry>>;

function loadArcadeRecords(): ArcadeRecordsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ARCADE_RECORDS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ArcadeRecordsMap;
  } catch {
    return {};
  }
}

function saveArcadeRecords(records: ArcadeRecordsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ARCADE_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

interface ArcadeGameCardMeta {
  id: ArcadeGameId;
  indexLabel: string;
  categoryIt: string;
  categoryEn: string;
  titleIt: string;
  titleEn: string;
  descIt: string;
  descEn: string;
  mechanicIt: string;
  mechanicEn: string;
  icon: React.ReactNode;
}

const ARCADE_GAMES: ArcadeGameCardMeta[] = [
  {
    id: 'match_blitz',
    indexLabel: '01',
    categoryIt: 'Vocabolario & Memoria Rapida',
    categoryEn: 'Vocabulary & Speed Recall',
    titleIt: 'Pinyin Match Blitz',
    titleEn: 'Pinyin Match Blitz',
    descIt: 'Abbina 6 coppie Pinyin ↔ significato contro il tempo. Ogni griglia completata regala +6s e cambia tutte le parole.',
    descEn: 'Match 6 Pinyin ↔ meaning pairs against the clock. Clearing a board adds +6s and deals a fresh non-repeating wave.',
    mechanicIt: 'Griglia 6×2 · 9 categorie · Combo ×4',
    mechanicEn: '6×2 Grid · 9 categories · 4× Combo',
    icon: <Grid2x2 className="h-5 w-5 text-[var(--hsk-red)]" strokeWidth={1.7} />,
  },
  {
    id: 'tone_drop',
    indexLabel: '02',
    categoryIt: 'Toni & Orecchio',
    categoryEn: 'Tones & Ear Reflex',
    titleIt: 'Tone Drop — Pioggia dei 4 Toni',
    titleEn: 'Tone Drop — 4 Tones Rain',
    descIt: 'Le sillabe HSK 1 cadono senza accento mentre le ascolti: scegli la curva del tono 1–2–3–4 prima che tocchino terra.',
    descEn: 'Unmarked HSK 1 syllables drop while spoken aloud: pick tone curve 1–4 before impact. Includes Twin Pairs deck.',
    mechanicIt: '64 sillabe · 3 vite · Curve toni SVG',
    mechanicEn: '64 syllables · 3 lives · SVG pitch curves',
    icon: <AudioLines className="h-5 w-5 text-[var(--slate-teal)]" strokeWidth={1.7} />,
  },
  {
    id: 'audio_sniper',
    indexLabel: '03',
    categoryIt: 'Ascolto Lampo',
    categoryEn: 'Rapid Listening',
    titleIt: 'Audio Sniper — Caccia alla Parola',
    titleEn: 'Audio Sniper — Word Target Hunt',
    descIt: 'Senti una parola HSK 1 e colpisci il bersaglio Pinyin giusto entro 6s tra 4 suoni ingannevoli (j/q/x, s/sh, mǎi/mài).',
    descEn: 'Hear an HSK 1 word and hit the matching Pinyin target within 6s among 4 close phonetic decoys with escalating speed.',
    mechanicIt: '14 bersagli · 300 parole · Velocità crescente',
    mechanicEn: '14 targets · 300 words · Escalating speed',
    icon: <Radar className="h-5 w-5 text-[var(--ink)]" strokeWidth={1.7} />,
  },
  {
    id: 'syntax_train',
    indexLabel: '04',
    categoryIt: 'Grammatica & Ordine Frase',
    categoryEn: 'Grammar & Word Order',
    titleIt: 'Treno della Sintassi',
    titleEn: 'Syntax Train',
    descIt: 'Aggancia il vagone grammaticale mancante (shì, yǒu, zài, bù/méi, ma, le) o componi i vagoni Pinyin nell’ordine cinese.',
    descEn: 'Snap missing grammar particles or couple Pinyin carriages into exact Chinese SVO & Time-Place-Action order.',
    mechanicIt: '48 sfide · Particelle + Convoglio vagoni',
    mechanicEn: '48 challenges · Particles + Carriage order',
    icon: <TrainFront className="h-5 w-5 text-[var(--forest-green)]" strokeWidth={1.7} />,
  },
  {
    id: 'market_sprint',
    indexLabel: '05',
    categoryIt: 'Numeri, Ore, Prezzi & Classificatori',
    categoryEn: 'Numbers, Time, Prices & Classifiers',
    titleIt: 'Cassa & Classificatori Sprint',
    titleEn: 'Market & Classifiers Sprint',
    descIt: 'Digita prezzi e numeri sul tastierino di cassa, abbina orologi analogici live e cattura al volo i classificatori HSK 1.',
    descEn: 'Punch RMB prices & numbers on a register keypad, match live SVG analog clocks, and catch HSK 1 measure words.',
    mechanicIt: 'Tastierino ¥ · Orologi SVG · 28 classificatori',
    mechanicEn: '¥ Keypad · SVG Clocks · 28 classifiers',
    icon: <Calculator className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.7} />,
  },
];

interface ArcadeHubViewProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  initialShowHanzi: boolean;
  onBack: () => void;
  onRecordArcadeActivity: (correctCount: number) => void;
  onQueueWordsToSrs?: (texts: string[]) => void;
}

export const ArcadeHubView: React.FC<ArcadeHubViewProps> = ({
  lang,
  audioSpeed,
  toneColors,
  initialShowHanzi,
  onBack,
  onRecordArcadeActivity,
  onQueueWordsToSrs,
}) => {
  const isEn = lang === 'en';
  const [activeGame, setActiveGame] = useState<ArcadeGameId | null>(null);
  const [gameRunKey, setGameRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<ArcadeGameResult | null>(null);
  const [wasNewRecord, setWasNewRecord] = useState(false);
  const [records, setRecords] = useState<ArcadeRecordsMap>(() => loadArcadeRecords());
  const [localShowHanzi, setLocalShowHanzi] = useState<boolean>(initialShowHanzi);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [sentToSrs, setSentToSrs] = useState(false);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const handleFinishGame = (result: ArcadeGameResult) => {
    const accuracy =
      result.totalAttempts > 0
        ? Math.round((result.correctCount / result.totalAttempts) * 100)
        : 0;

    setRecords((prev) => {
      const existing = prev[result.gameId];
      const isNew = !existing || result.score > existing.bestScore;
      setWasNewRecord(isNew && result.score > 0);
      playArcadeGameOver(sfxEnabled, isNew && result.score > 0);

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

    setSentToSrs(false);
    setLastResult(result);
    if (result.correctCount > 0) {
      onRecordArcadeActivity(result.correctCount);
    }
  };

  const launchGame = (id: ArcadeGameId) => {
    stopAudio();
    setLastResult(null);
    setSentToSrs(false);
    setActiveGame(id);
    setGameRunKey((k) => k + 1);
  };

  const totalPlays = Object.values(records).reduce((sum, r) => sum + (r?.plays || 0), 0);
  const totalBestPoints = Object.values(records).reduce((sum, r) => sum + (r?.bestScore || 0), 0);
  const gamesPlayedCount = Object.values(records).filter((r) => (r?.plays || 0) > 0).length;

  const activeGameMeta = activeGame
    ? ARCADE_GAMES.find((g) => g.id === activeGame) || null
    : null;

  return (
    <div className="space-y-4 sm:space-y-5 touch-manipulation select-none">
      {/* Top Workspace Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              if (activeGame) {
                setActiveGame(null);
                setLastResult(null);
              } else {
                onBack();
              }
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {activeGame
              ? isEn
                ? 'Arcade'
                : 'Sala Giochi'
              : isEn
              ? 'Practice'
              : 'Allenamento'}
          </button>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-medium text-[var(--muted)] truncate">
              {activeGameMeta
                ? `${isEn ? 'HSK 1 Arcade' : 'Sala Giochi HSK 1'} · ${
                    isEn ? activeGameMeta.categoryEn : activeGameMeta.categoryIt
                  }`
                : isEn
                ? 'HSK 1 Focus · Pinyin-first rapid learning'
                : 'Focus HSK 1 · Apprendimento rapido Pinyin-first'}
            </div>
            <h1 className="text-base sm:text-xl font-bold text-[var(--ink)] tracking-tight truncate">
              {activeGameMeta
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
            {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-[var(--muted)]" />}
            {isEn ? (sfxEnabled ? 'FX On' : 'FX Off') : sfxEnabled ? 'Effetti On' : 'Effetti Off'}
          </button>
        </div>
      </div>

      {/* VIEW 1: GAME OVER SUMMARY */}
      {activeGame && lastResult ? (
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
              <h2 className="mt-1 text-2xl font-bold text-[var(--ink)] tracking-tight">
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
              <div className="text-xs text-[var(--muted)]">{isEn ? 'Personal Best' : 'Record Personale'}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--hsk-red)]">
                {records[lastResult.gameId]?.bestScore || lastResult.score}
              </div>
            </div>
          </div>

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
                    {m.tip && (
                      <span className="text-xs text-[var(--muted)]">{m.tip}</span>
                    )}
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
              onClick={() => launchGame(activeGame)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[4px] bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {isEn ? 'Play Again' : 'Gioca Ancora'}
            </button>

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
              onClick={() => {
                setActiveGame(null);
                setLastResult(null);
              }}
              className="min-h-[44px] rounded-[4px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'Choose Another Game' : 'Scegli un Altro Gioco'}
            </button>
          </div>
        </section>
      ) : activeGame ? (
        /* VIEW 2: ACTIVE MINIGAME */
        <div key={`${activeGame}_${gameRunKey}`}>
          {activeGame === 'match_blitz' && (
            <PinyinMatchBlitzGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              onFinish={handleFinishGame}
              onExit={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'tone_drop' && (
            <ToneDropGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              onFinish={handleFinishGame}
              onExit={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'audio_sniper' && (
            <AudioSniperGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              onFinish={handleFinishGame}
              onExit={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'syntax_train' && (
            <SyntaxTrainGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              onFinish={handleFinishGame}
              onExit={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'market_sprint' && (
            <MarketClassifierSprintGame
              lang={lang}
              audioSpeed={audioSpeed}
              toneColors={toneColors}
              showHanzi={localShowHanzi}
              sfxEnabled={sfxEnabled}
              onFinish={handleFinishGame}
              onExit={() => setActiveGame(null)}
            />
          )}
        </div>
      ) : (
        /* VIEW 3: SALA GIOCHI HUB LOBBY */
        <div className="space-y-6">
          {/* Editorial Intro + Personal Arcade Stats */}
          <section className="rounded-[6px] border border-[var(--border)] bg-white p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--hsk-red)]">
                  <Gamepad2 className="h-4 w-4" />
                  {isEn
                    ? '5 Distinct Learning Mechanics · HSK 1 (300 words)'
                    : '5 Meccaniche di Gioco Diverse · Focus HSK 1 (300 vocaboli)'}
                </div>
                <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? 'Short 45–90 second Pinyin-first arcade rounds built to lock in vocabulary, 4 tones, phonetic contrasts, sentence order, and numbers/classifiers without repetition. Every mistake can be sent straight to your SRS queue.'
                    : 'Sessioni lampo da 45–90 secondi pensate in Pinyin-first per fissare rapidamente vocabolario, 4 toni, ascolto fonetico, sintassi e numeri/classificatori senza mai ripetere gli stessi esercizi. Ogni errore può essere inviato subito nell’SRS.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 md:pt-0 border-t md:border-t-0 md:border-l border-[var(--border)] md:pl-5 shrink-0 tabular-nums">
                <div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {isEn ? 'Played' : 'Giochi provati'}
                  </div>
                  <div className="text-lg font-bold text-[var(--ink)]">{gamesPlayedCount}/5</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {isEn ? 'Rounds' : 'Partite'}
                  </div>
                  <div className="text-lg font-bold text-[var(--ink)]">{totalPlays}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {isEn ? 'Total Best' : 'Punti Record'}
                  </div>
                  <div className="text-lg font-bold text-[var(--hsk-red)]">{totalBestPoints}</div>
                </div>
              </div>
            </div>
          </section>

          {/* 5 Distinct Arcade Game Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ARCADE_GAMES.map((game, idx) => {
              const rec = records[game.id];
              const isFullSpan = idx === 4;
              return (
                <article
                  key={game.id}
                  className={`rounded-[6px] border border-[var(--border)] bg-white p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors ${
                    isFullSpan ? 'md:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center shrink-0">
                          {game.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[var(--muted)]">
                            {game.indexLabel}. {isEn ? game.categoryEn : game.categoryIt}
                          </div>
                          <h2 className="text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                            {isEn ? game.titleEn : game.titleIt}
                          </h2>
                        </div>
                      </div>
                      {rec && rec.bestScore > 0 && (
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-[11px] text-[var(--muted)]">
                            {isEn ? 'Best' : 'Record'}
                          </div>
                          <div className="text-sm font-bold text-[var(--ink)]">
                            {rec.bestScore}
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
                      {isEn ? game.descEn : game.descIt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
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
                      onClick={() => launchGame(game.id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--ink)] px-4 py-2 text-xs font-bold text-[#FAF7F1] hover:bg-[var(--hsk-red)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
