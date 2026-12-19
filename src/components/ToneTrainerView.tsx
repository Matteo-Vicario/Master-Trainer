import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  ToneDrillCategory,
  ToneDrillStat,
} from '../types';
import {
  MINIMAL_PAIR_DRILLS,
  SINGLE_TONE_DRILLS,
  TONE_CATEGORY_META,
  TONE_PAIR_DRILLS,
} from '../data/toneTrainerData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';

interface ToneTrainerViewProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  toneDrillStats: Partial<Record<ToneDrillCategory, ToneDrillStat>>;
  onRecordResult: (category: ToneDrillCategory, isCorrect: boolean) => void;
  onBack: () => void;
}

type TrainerTab = 'single' | 'pairs' | 'minimal';
type MinimalFilter = 'all' | 'z_zh' | 'c_ch' | 's_sh' | 'j_q_x' | 'bp_dt_ng';

const TONE_META: Record<
  1 | 2 | 3 | 4,
  {
    code: string;
    labelIt: string;
    labelEn: string;
    descIt: string;
    descEn: string;
    color: string;
    path: string;
  }
> = {
  1: {
    code: '55',
    labelIt: '1° tono · Alto piatto',
    labelEn: '1st tone · High level',
    descIt: 'Voce alta e costante',
    descEn: 'High and steady',
    color: '#B91C1C',
    path: 'M 8 10 L 56 10',
  },
  2: {
    code: '35',
    labelIt: '2° tono · Ascendente',
    labelEn: '2nd tone · Rising',
    descIt: 'Sale come una domanda',
    descEn: 'Rises like a question',
    color: '#0F766E',
    path: 'M 8 24 L 56 9',
  },
  3: {
    code: '214',
    labelIt: '3° tono · Basso / curva',
    labelEn: '3rd tone · Low dipping',
    descIt: 'Scende grave poi accenna a salire',
    descEn: 'Dips low then slightly rises',
    color: '#1D4ED8',
    path: 'M 8 24 Q 28 36 56 16',
  },
  4: {
    code: '51',
    labelIt: '4° tono · Discendente',
    labelEn: '4th tone · Falling',
    descIt: 'Caduta secca e decisa',
    descEn: 'Sharp decisive drop',
    color: '#9333EA',
    path: 'M 8 9 L 56 32',
  },
};

function ToneContourSvg({ tone, active }: { tone: 1 | 2 | 3 | 4; active?: boolean }) {
  const m = TONE_META[tone];
  return (
    <svg
      width="64"
      height="40"
      viewBox="0 0 64 40"
      aria-hidden="true"
      className="shrink-0"
    >
      <line x1="4" y1="10" x2="60" y2="10" stroke="var(--border)" strokeWidth="0.75" strokeDasharray="2 2" />
      <line x1="4" y1="22" x2="60" y2="22" stroke="var(--border)" strokeWidth="0.75" strokeDasharray="2 2" />
      <line x1="4" y1="34" x2="60" y2="34" stroke="var(--border)" strokeWidth="0.75" strokeDasharray="2 2" />
      <path
        d={m.path}
        fill="none"
        stroke={active ? m.color : 'var(--ink)'}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const ToneTrainerView: React.FC<ToneTrainerViewProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  toneDrillStats,
  onRecordResult,
  onBack,
}) => {
  const isEn = lang === 'en';
  const [tab, setTab] = useState<TrainerTab>('single');
  const [minimalFilter, setMinimalFilter] = useState<MinimalFilter>('all');
  const [slowMode, setSlowMode] = useState(false);

  const [singleIdx, setSingleIdx] = useState(0);
  const [singlePicked, setSinglePicked] = useState<1 | 2 | 3 | 4 | null>(null);

  const [pairIdx, setPairIdx] = useState(0);
  const [pairPicked, setPairPicked] = useState<string | null>(null);

  const [minimalIdx, setMinimalIdx] = useState(0);
  const [minimalTargetSide, setMinimalTargetSide] = useState<'A' | 'B'>('A');
  const [minimalPicked, setMinimalPicked] = useState<'A' | 'B' | null>(null);

  const [sessionOk, setSessionOk] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);

  const filteredMinimals = useMemo(
    () =>
      minimalFilter === 'all'
        ? MINIMAL_PAIR_DRILLS
        : MINIMAL_PAIR_DRILLS.filter((d) => d.category === minimalFilter),
    [minimalFilter]
  );

  const currentSingle = SINGLE_TONE_DRILLS[singleIdx % SINGLE_TONE_DRILLS.length];
  const currentPair = TONE_PAIR_DRILLS[pairIdx % TONE_PAIR_DRILLS.length];
  const currentMinimal =
    filteredMinimals[minimalIdx % Math.max(1, filteredMinimals.length)];

  const rate = slowMode ? 0.72 : Math.min(1.0, audioSpeed * 0.9);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Auto-play audio cleanly whenever active drill changes
  useEffect(() => {
    if (tab === 'single' && currentSingle) {
      speakSingleText(currentSingle.zh, rate, 'n');
    } else if (tab === 'pairs' && currentPair) {
      speakSingleText(currentPair.zh, rate, 'n');
    } else if (tab === 'minimal' && currentMinimal) {
      const target =
        minimalTargetSide === 'A' ? currentMinimal.sideA : currentMinimal.sideB;
      speakSingleText(target.zh, rate, 'n');
    }
  }, [tab, singleIdx, pairIdx, minimalIdx, minimalTargetSide, minimalFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePlayCurrent = (customRate?: number) => {
    const r = customRate ?? rate;
    if (tab === 'single') {
      speakSingleText(currentSingle.zh, r, 'n');
    } else if (tab === 'pairs') {
      speakSingleText(currentPair.zh, r, 'n');
    } else if (currentMinimal) {
      const target =
        minimalTargetSide === 'A' ? currentMinimal.sideA : currentMinimal.sideB;
      speakSingleText(target.zh, r, 'n');
    }
  };

  const handlePickSingle = (tone: 1 | 2 | 3 | 4) => {
    if (singlePicked !== null) return;
    setSinglePicked(tone);
    const ok = tone === currentSingle.targetTone;
    setSessionTotal((n) => n + 1);
    if (ok) setSessionOk((n) => n + 1);
    onRecordResult('tones_single', ok);
  };

  const nextSingle = () => {
    setSinglePicked(null);
    setSingleIdx((i) => (i + 1) % SINGLE_TONE_DRILLS.length);
  };

  const handlePickPair = (pattern: string) => {
    if (pairPicked !== null) return;
    setPairPicked(pattern);
    const ok = pattern === currentPair.pattern;
    setSessionTotal((n) => n + 1);
    if (ok) setSessionOk((n) => n + 1);
    onRecordResult('tones_pair', ok);
  };

  const nextPair = () => {
    setPairPicked(null);
    setPairIdx((i) => (i + 1) % TONE_PAIR_DRILLS.length);
  };

  const handlePickMinimal = (side: 'A' | 'B') => {
    if (minimalPicked !== null || !currentMinimal) return;
    setMinimalPicked(side);
    const ok = side === minimalTargetSide;
    setSessionTotal((n) => n + 1);
    if (ok) setSessionOk((n) => n + 1);
    onRecordResult(currentMinimal.category, ok);
  };

  const nextMinimal = () => {
    setMinimalPicked(null);
    const nextSide: 'A' | 'B' = Math.random() < 0.5 ? 'A' : 'B';
    setMinimalTargetSide(nextSide);
    setMinimalIdx((i) => (i + 1) % Math.max(1, filteredMinimals.length));
  };

  const statCategories: ToneDrillCategory[] = [
    'tones_single',
    'tones_pair',
    'z_zh',
    'c_ch',
    's_sh',
    'j_q_x',
    'bp_dt_ng',
  ];

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBack();
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Back to Practice' : 'Torna ad Allenamento'}</span>
        </button>

        <div className="flex items-center gap-3 text-[13px] text-[var(--muted)] tabular-nums">
          <span>
            {isEn ? 'Session:' : 'Sessione:'}{' '}
            <strong className="text-[var(--ink)]">
              {sessionOk}/{sessionTotal}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`min-h-[34px] rounded-[5px] border px-3 py-1 text-[12px] font-semibold cursor-pointer ${
              slowMode
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)]'
            }`}
          >
            {slowMode ? '0.7×' : '1.0×'}
          </button>
        </div>
      </div>

      {/* Header + Mode Switch */}
      <header className="space-y-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {isEn ? 'Phonetics & Ear Training' : 'Fonetica e allenamento dell’orecchio'}
          </div>
          <h1 className="mt-1 font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
            {isEn ? 'Tone & Minimal-Pair Trainer' : 'Allenatore di Toni e Suoni Difficili'}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)] max-w-2xl">
            {isEn
              ? 'Train blind recognition of the 4 Mandarin tones, 2-syllable tone combinations, and minimal pairs like z/zh, c/ch, s/sh and j/q/x.'
              : 'Allena l’orecchio al buio sui 4 toni, sulle coppie di sillabe (incluso il sandhi) e sui suoni più insidiosi per chi parla italiano.'}
          </p>
        </div>

        <div
          className="flex flex-wrap sm:inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-1 gap-1 max-w-full"
          role="tablist"
        >
          {(
            [
              { id: 'single', it: '4 Toni Singoli', en: '4 Single Tones' },
              { id: 'pairs', it: 'Coppie di Toni (2 sillabe)', en: 'Tone Pairs' },
              { id: 'minimal', it: 'Suoni Difficili (z/zh, q/x)', en: 'Minimal Pairs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setSinglePicked(null);
                setPairPicked(null);
                setMinimalPicked(null);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn ? t.en : t.it}
            </button>
          ))}
        </div>
      </header>

      {/* Two-zone layout: Active Drill Stage + Personal Accuracy Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          {/* TAB 1: SINGLE TONES */}
          {tab === 'single' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] tabular-nums">
                    {isEn ? 'Blind audio' : 'Ascolto cieco'} ·{' '}
                    {(singleIdx % SINGLE_TONE_DRILLS.length) + 1}/{SINGLE_TONE_DRILLS.length}
                  </div>
                  <div className="mt-0.5 text-[18px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Syllable:' : 'Sillaba:'}{' '}
                    <span className="font-mono">{currentSingle.baseSyllable}</span> —{' '}
                    {isEn ? 'Which tone did you hear?' : 'Quale tono hai sentito?'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent()}
                    className="min-h-[42px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={1.8} />
                    <span>{isEn ? 'Play sound' : 'Riascolta'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent(0.65)}
                    className="min-h-[42px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer tabular-nums"
                  >
                    0.65×
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([1, 2, 3, 4] as const).map((t) => {
                  const meta = TONE_META[t];
                  const isPicked = singlePicked === t;
                  const isCorrect = t === currentSingle.targetTone;
                  let cls =
                    'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
                  if (singlePicked !== null) {
                    if (isCorrect) {
                      cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    } else if (isPicked && !isCorrect) {
                      cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    }
                  }
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={singlePicked !== null}
                      onClick={() => handlePickSingle(t)}
                      className={`min-h-[74px] rounded-[6px] border p-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[var(--ink)]">
                          {isEn ? meta.labelEn : meta.labelIt}
                        </div>
                        <div className="text-[12px] text-[var(--muted)] mt-0.5">
                          {isEn ? meta.descEn : meta.descIt} ·{' '}
                          <span className="tabular-nums font-mono">{meta.code}</span>
                        </div>
                      </div>
                      <ToneContourSvg
                        tone={t}
                        active={singlePicked !== null && (isCorrect || isPicked)}
                      />
                    </button>
                  );
                })}
              </div>

              {singlePicked !== null && (
                <div className="pt-4 border-t border-[var(--border)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {singlePicked === currentSingle.targetTone ? (
                        <CheckCircle2
                          className="h-5 w-5 text-[var(--forest-green)] shrink-0"
                          strokeWidth={1.8}
                        />
                      ) : (
                        <XCircle
                          className="h-5 w-5 text-[var(--hsk-red)] shrink-0"
                          strokeWidth={1.8}
                        />
                      )}
                      <div>
                        <span className="text-[20px] font-bold text-[var(--ink)] mr-2">
                          <PinyinText text={currentSingle.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="font-chinese text-[15px] font-medium text-[var(--muted)] mr-2">
                            ({currentSingle.zh})
                          </span>
                        )}
                        <span className="text-[13px] text-[var(--muted)]">
                          — {isEn ? currentSingle.en : currentSingle.it}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={nextSingle}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                    >
                      <span>{isEn ? 'Next syllable' : 'Prossima sillaba'}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>

                  {/* Compare all 4 tones side-by-side (Pinyin-first) */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] mb-2">
                      {isEn
                        ? 'Compare all 4 tones side by side'
                        : 'Confronta subito i 4 toni della stessa sillaba'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {currentSingle.variants.map((v) => (
                        <button
                          key={v.tone}
                          type="button"
                          onClick={() => speakSingleText(v.zh, 0.85, 'n')}
                          className={`rounded-[5px] border p-2.5 text-left transition-colors cursor-pointer ${
                            v.tone === currentSingle.targetTone
                              ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)]/70'
                              : 'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[18px] font-bold text-[var(--ink)]">
                              <PinyinText text={v.py} toneColors={toneColors} />
                            </span>
                            <Volume2 className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                          </div>
                          {showHanzi && (
                            <div className="font-chinese text-[13px] font-medium text-[var(--muted)]">
                              {v.zh}
                            </div>
                          )}
                          <div className="text-[11px] text-[var(--muted)] truncate">
                            {isEn ? v.en : v.it}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: 2-SYLLABLE TONE PAIRS */}
          {tab === 'pairs' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] tabular-nums">
                    {isEn ? '2-Syllable Tone Pattern' : 'Combinazione di 2 toni'} ·{' '}
                    {(pairIdx % TONE_PAIR_DRILLS.length) + 1}/{TONE_PAIR_DRILLS.length}
                  </div>
                  <div className="mt-0.5 text-[18px] font-semibold text-[var(--ink)]">
                    {isEn
                      ? 'Listen to the word and pick its tone pattern'
                      : 'Ascolta la parola HSK e riconosci la coppia di toni'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent()}
                    className="min-h-[42px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={1.8} />
                    <span>{isEn ? 'Play word' : 'Riascolta'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent(0.68)}
                    className="min-h-[42px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer tabular-nums"
                  >
                    0.7×
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {currentPair.choices.map((pat) => {
                  const [t1, t2] = pat.split('-').map(Number) as [
                    1 | 2 | 3 | 4,
                    1 | 2 | 3 | 4
                  ];
                  const isPicked = pairPicked === pat;
                  const isCorrect = pat === currentPair.pattern;
                  let cls =
                    'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
                  if (pairPicked !== null) {
                    if (isCorrect) {
                      cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    } else if (isPicked && !isCorrect) {
                      cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    }
                  }
                  return (
                    <button
                      key={pat}
                      type="button"
                      disabled={pairPicked !== null}
                      onClick={() => handlePickPair(pat)}
                      className={`min-h-[82px] rounded-[6px] border p-3.5 text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="text-[15px] font-bold text-[var(--ink)] tabular-nums">
                        {t1}° + {t2}°
                      </div>
                      <div className="flex items-center gap-1">
                        <ToneContourSvg tone={t1} active={pairPicked !== null && isCorrect} />
                        <ToneContourSvg tone={t2} active={pairPicked !== null && isCorrect} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {pairPicked !== null && (
                <div className="pt-4 border-t border-[var(--border)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {pairPicked === currentPair.pattern ? (
                        <CheckCircle2
                          className="h-5 w-5 text-[var(--forest-green)] shrink-0"
                          strokeWidth={1.8}
                        />
                      ) : (
                        <XCircle
                          className="h-5 w-5 text-[var(--hsk-red)] shrink-0"
                          strokeWidth={1.8}
                        />
                      )}
                      <div>
                        <span className="text-[20px] font-bold text-[var(--ink)] mr-2">
                          <PinyinText text={currentPair.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="font-chinese text-[15px] font-medium text-[var(--muted)] mr-2">
                            ({currentPair.zh})
                          </span>
                        )}
                        <span className="text-[13px] text-[var(--muted)]">
                          — {isEn ? currentPair.en : currentPair.it}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={nextPair}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                    >
                      <span>{isEn ? 'Next pair' : 'Prossima parola'}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>
                  <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                    {isEn ? currentPair.noteEn : currentPair.noteIt}
                  </p>
                </div>
              )}
            </>
          )}

          {/* TAB 3: MINIMAL PAIRS FOR ITALIAN SPEAKERS */}
          {tab === 'minimal' && currentMinimal && (
            <>
              {/* Filter strip */}
              <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-[var(--border)]">
                {(
                  [
                    { id: 'all', label: isEn ? 'All pairs' : 'Tutte' },
                    { id: 'z_zh', label: 'z / zh' },
                    { id: 'c_ch', label: 'c / ch' },
                    { id: 's_sh', label: 's / sh' },
                    { id: 'j_q_x', label: 'j / q / x' },
                    { id: 'bp_dt_ng', label: 'b/p · n/ng' },
                  ] as { id: MinimalFilter; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setMinimalFilter(f.id);
                      setMinimalIdx(0);
                      setMinimalPicked(null);
                      setMinimalTargetSide(Math.random() < 0.5 ? 'A' : 'B');
                    }}
                    className={`min-h-[34px] rounded-[4px] border px-3 py-1 text-[12px] font-semibold cursor-pointer transition-colors ${
                      minimalFilter === f.id
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] tabular-nums">
                    {currentMinimal.pairLabel} ·{' '}
                    {(minimalIdx % filteredMinimals.length) + 1}/{filteredMinimals.length}
                  </div>
                  <div className="mt-0.5 text-[18px] font-semibold text-[var(--ink)]">
                    {isEn
                      ? 'Which of these two sounds did you hear?'
                      : 'Quale di queste due parole hai sentito?'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent()}
                    className="min-h-[42px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={1.8} />
                    <span>{isEn ? 'Play target' : 'Riascolta'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayCurrent(0.65)}
                    className="min-h-[42px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer tabular-nums"
                  >
                    0.65×
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(['A', 'B'] as const).map((side) => {
                  const data =
                    side === 'A' ? currentMinimal.sideA : currentMinimal.sideB;
                  const isPicked = minimalPicked === side;
                  const isCorrect = minimalTargetSide === side;
                  let cls =
                    'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
                  if (minimalPicked !== null) {
                    if (isCorrect) {
                      cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                    } else if (isPicked && !isCorrect) {
                      cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                    }
                  }
                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={minimalPicked !== null}
                      onClick={() => handlePickMinimal(side)}
                      className={`min-h-[112px] rounded-[6px] border p-4 text-left transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                        {isEn ? `Option ${side}` : `Opzione ${side}`}
                      </div>
                      <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
                        <span className="text-[26px] font-bold text-[var(--ink)]">
                          <PinyinText text={data.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="font-chinese text-[16px] font-medium text-[var(--muted)]">
                            ({data.zh})
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[13px] text-[var(--muted)]">
                        {isEn ? data.en : data.it}
                      </div>
                    </button>
                  );
                })}
              </div>

              {minimalPicked !== null && (
                <div className="pt-4 border-t border-[var(--border)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[14px] font-semibold">
                      {minimalPicked === minimalTargetSide ? (
                        <>
                          <CheckCircle2
                            className="h-5 w-5 text-[var(--forest-green)]"
                            strokeWidth={1.8}
                          />
                          <span className="text-[var(--forest-green)]">
                            {isEn ? 'Exact distinction!' : 'Distinzione esatta!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle
                            className="h-5 w-5 text-[var(--hsk-red)]"
                            strokeWidth={1.8}
                          />
                          <span className="text-[var(--hsk-red-dark)]">
                            {isEn
                              ? `It was option ${minimalTargetSide}`
                              : `Era l’opzione ${minimalTargetSide}`}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={nextMinimal}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                    >
                      <span>{isEn ? 'Next contrast' : 'Prossima coppia'}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>

                  {/* Side-by-side A vs B contrast playback */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(currentMinimal.sideA.zh, 0.82, 'n')
                      }
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>
                        A: {currentMinimal.sideA.zh} ({currentMinimal.sideA.py})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(currentMinimal.sideB.zh, 0.82, 'n')
                      }
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>
                        B: {currentMinimal.sideB.zh} ({currentMinimal.sideB.py})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        speakSingleText(currentMinimal.sideA.zh, 0.82, 'n', () => {
                          window.setTimeout(() => {
                            speakSingleText(currentMinimal.sideB.zh, 0.82, 'n');
                          }, 420);
                        });
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-3 py-1.5 text-[13px] font-semibold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{isEn ? 'Play A → B' : 'Confronta A → B'}</span>
                    </button>
                  </div>

                  <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                    {isEn ? currentMinimal.tipEn : currentMinimal.tipIt}
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        {/* Right Zone: Personal Phonetic Accuracy Matrix */}
        <aside className="lg:col-span-4 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-4">
          <div className="pb-3 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Personal accuracy' : 'Matrice fonetica personale'}
            </div>
            <h2 className="mt-0.5 font-editorial text-[18px] font-semibold text-[var(--ink)]">
              {isEn ? 'Where to focus next' : 'Dove concentrarti'}
            </h2>
          </div>

          <div className="space-y-3">
            {statCategories.map((cat) => {
              const st = toneDrillStats[cat];
              const total = st?.total ?? 0;
              const ok = st?.correct ?? 0;
              const pct = total > 0 ? Math.round((ok / total) * 100) : null;
              const meta = TONE_CATEGORY_META[cat];
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px] tabular-nums">
                    <span className="font-semibold text-[var(--ink)]">
                      {isEn ? meta.shortEn : meta.shortIt}
                    </span>
                    <span className="text-[var(--muted)]">
                      {pct === null ? '—' : `${pct}% (${ok}/${total})`}
                    </span>
                  </div>
                  <div className="h-[4px] w-full rounded-[2px] bg-[var(--border)] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        pct === null
                          ? 'bg-transparent'
                          : pct >= 80
                          ? 'bg-[var(--forest-green)]'
                          : pct >= 55
                          ? 'bg-[var(--gold)]'
                          : 'bg-[var(--hsk-red)]'
                      }`}
                      style={{ width: `${pct ?? 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
