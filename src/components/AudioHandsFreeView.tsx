import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Headphones,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Star,
  Volume2,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  HskLevel,
  SrsCardState,
  VocabItem,
} from '../types';
import { getLessonsByLevel } from '../data/hsk2LessonsBank';
import { speakCueText, speakSingleText, stopAudio } from '../utils/audioEngine';
import { isSrsDue } from '../utils/srsEngine';
import { PinyinText } from '../utils/toneColor';

interface AudioHandsFreeViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  levelVocab: VocabItem[];
  allVocab: VocabItem[];
  srsCards: Record<string, SrsCardState>;
  favoriteVocabIds: string[];
  vocabNotes: Record<string, string>;
  onToggleFavorite: (vocabId: string) => void;
  onBack: () => void;
}

type PlaylistSource = 'due_srs' | 'favorites' | 'level_vocab' | 'lesson_phrases';
type PlaybackStage = 'idle' | 'cue' | 'pause' | 'zh_normal' | 'zh_slow' | 'example';

interface AudioTrackItem {
  id: string;
  vocabId?: string;
  py: string;
  zh: string;
  meaning: string;
  examplePy?: string;
  exampleZh?: string;
  exampleMeaning?: string;
  tag: string;
}

export const AudioHandsFreeView: React.FC<AudioHandsFreeViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  levelVocab,
  allVocab,
  srsCards,
  favoriteVocabIds,
  vocabNotes,
  onToggleFavorite,
  onBack,
}) => {
  const isEn = lang === 'en';
  const [source, setSource] = useState<PlaylistSource>('due_srs');
  const [pauseSeconds, setPauseSeconds] = useState<2 | 3 | 4>(3);
  const [speakCue, setSpeakCue] = useState(true);
  const [repeatSlow, setRepeatSlow] = useState(true);
  const [includeExample, setIncludeExample] = useState(false);
  const [loopPlaylist, setLoopPlaylist] = useState(true);
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [stage, setStage] = useState<PlaybackStage>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);

  const runTokenRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const favoriteSet = useMemo(() => new Set(favoriteVocabIds), [favoriteVocabIds]);

  const baseTracks: AudioTrackItem[] = useMemo(() => {
    if (source === 'favorites') {
      return allVocab
        .filter((v) => favoriteSet.has(v.id))
        .map((v) => ({
          id: v.id,
          vocabId: v.id,
          py: v.pinyin,
          zh: v.hanzi,
          meaning: v.meaning,
          examplePy: v.examplePinyin,
          exampleZh: v.exampleHanzi,
          exampleMeaning: v.exampleIt,
          tag: (v.level || 'hsk1').toUpperCase(),
        }));
    }
    if (source === 'lesson_phrases') {
      const lessons = getLessonsByLevel(level);
      const out: AudioTrackItem[] = [];
      for (const l of lessons) {
        out.push({
          id: `${l.id}_key`,
          py: l.keyPhrase.py,
          zh: l.keyPhrase.zh,
          meaning: isEn ? l.keyPhrase.en : l.keyPhrase.it,
          tag: `${level.toUpperCase()} L${l.number}`,
        });
      }
      return out;
    }
    if (source === 'due_srs') {
      const now = Date.now();
      const due = levelVocab.filter((v) => isSrsDue(srsCards[v.id], now));
      const list = due.length > 0 ? due : levelVocab;
      return list.slice(0, 40).map((v) => ({
        id: v.id,
        vocabId: v.id,
        py: v.pinyin,
        zh: v.hanzi,
        meaning: v.meaning,
        examplePy: v.examplePinyin,
        exampleZh: v.exampleHanzi,
        exampleMeaning: v.exampleIt,
        tag: `${level.toUpperCase()} SRS`,
      }));
    }
    return levelVocab.map((v) => ({
      id: v.id,
      vocabId: v.id,
      py: v.pinyin,
      zh: v.hanzi,
      meaning: v.meaning,
      examplePy: v.examplePinyin,
      exampleZh: v.exampleHanzi,
      exampleMeaning: v.exampleIt,
      tag: level.toUpperCase(),
    }));
  }, [source, allVocab, favoriteSet, level, isEn, levelVocab, srsCards]);

  const tracks = useMemo(() => {
    if (!shuffled) return baseTracks;
    const copy = [...baseTracks];
    let s = (shuffleSeed + 1) * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [baseTracks, shuffled, shuffleSeed]);

  const safeIdx = tracks.length > 0 ? Math.min(currentIdx, tracks.length - 1) : 0;
  const currentTrack = tracks[safeIdx] || null;

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {
        // ignore
      });
      wakeLockRef.current = null;
    }
  }, []);

  const requestWakeLock = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
      const wl = (
        navigator as Navigator & {
          wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> };
        }
      ).wakeLock;
      wl?.request('screen')
        .then((lock) => {
          wakeLockRef.current = lock;
        })
        .catch(() => {
          // ignore if blocked or unsupported
        });
    }
  }, []);

  const stopSession = useCallback(() => {
    runTokenRef.current += 1;
    clearPendingTimer();
    stopAudio();
    releaseWakeLock();
    setIsPlaying(false);
    setStage('idle');
  }, [clearPendingTimer, releaseWakeLock]);

  useEffect(() => {
    return () => {
      runTokenRef.current += 1;
      clearPendingTimer();
      stopAudio();
      releaseWakeLock();
    };
  }, [clearPendingTimer, releaseWakeLock]);

  const playTrackAt = useCallback(
    (idx: number) => {
      if (tracks.length === 0) {
        stopSession();
        return;
      }
      const bounded = ((idx % tracks.length) + tracks.length) % tracks.length;
      const item = tracks[bounded];
      if (!item) return;

      const myToken = ++runTokenRef.current;
      clearPendingTimer();
      setCurrentIdx(bounded);
      setIsPlaying(true);
      requestWakeLock();

      const scheduleNextCard = () => {
        if (runTokenRef.current !== myToken) return;
        const nextIndex = bounded + 1;
        if (nextIndex >= tracks.length && !loopPlaylist) {
          stopSession();
          return;
        }
        timerRef.current = window.setTimeout(() => {
          if (runTokenRef.current !== myToken) return;
          playTrackAt(nextIndex % tracks.length);
        }, 900);
      };

      const stepExample = () => {
        if (runTokenRef.current !== myToken) return;
        if (includeExample && item.exampleZh) {
          setStage('example');
          speakSingleText(item.exampleZh, 0.9 * audioSpeed, 'f', () => {
            if (runTokenRef.current !== myToken) return;
            scheduleNextCard();
          });
        } else {
          scheduleNextCard();
        }
      };

      const stepSlow = () => {
        if (runTokenRef.current !== myToken) return;
        if (repeatSlow) {
          setStage('zh_slow');
          timerRef.current = window.setTimeout(() => {
            if (runTokenRef.current !== myToken) return;
            speakSingleText(item.zh, 0.72, 'f', () => {
              if (runTokenRef.current !== myToken) return;
              stepExample();
            });
          }, 420);
        } else {
          stepExample();
        }
      };

      const stepNormalZh = () => {
        if (runTokenRef.current !== myToken) return;
        setStage('zh_normal');
        speakSingleText(item.zh, 0.94 * audioSpeed, 'm', () => {
          if (runTokenRef.current !== myToken) return;
          stepSlow();
        });
      };

      const stepPause = () => {
        if (runTokenRef.current !== myToken) return;
        setStage('pause');
        timerRef.current = window.setTimeout(() => {
          if (runTokenRef.current !== myToken) return;
          stepNormalZh();
        }, pauseSeconds * 1000);
      };

      if (speakCue) {
        setStage('cue');
        speakCueText(item.meaning, lang, 1.0, () => {
          if (runTokenRef.current !== myToken) return;
          stepPause();
        });
      } else {
        stepNormalZh();
      }
    },
    [
      tracks,
      stopSession,
      clearPendingTimer,
      requestWakeLock,
      loopPlaylist,
      includeExample,
      audioSpeed,
      repeatSlow,
      pauseSeconds,
      speakCue,
      lang,
    ]
  );

  const togglePlay = () => {
    if (isPlaying) {
      stopSession();
    } else {
      playTrackAt(safeIdx);
    }
  };

  const handleStep = (delta: number) => {
    if (tracks.length === 0) return;
    const next = (safeIdx + delta + tracks.length) % tracks.length;
    if (isPlaying) {
      playTrackAt(next);
    } else {
      setCurrentIdx(next);
    }
  };

  const stageLabel =
    stage === 'cue'
      ? isEn
        ? 'Speaking meaning cue...'
        : 'Lettura significato in italiano...'
      : stage === 'pause'
      ? isEn
        ? `Recall pause (${pauseSeconds}s) — say it aloud!`
        : `Pausa (${pauseSeconds}s) — prova a dirlo ad alta voce!`
      : stage === 'zh_normal'
      ? isEn
        ? 'Mandarin · Normal speed'
        : 'Mandarino · Velocità normale'
      : stage === 'zh_slow'
      ? isEn
        ? 'Mandarin · Slow 0.7×'
        : 'Mandarino · Lento 0.7×'
      : stage === 'example'
      ? isEn
        ? 'Example sentence'
        : 'Frase d’esempio'
      : isEn
      ? 'Ready to listen hands-free'
      : 'Pronto per l’ascolto continuo';

  const revealAnswer =
    !isPlaying || stage === 'zh_normal' || stage === 'zh_slow' || stage === 'example' || !speakCue;

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopSession();
            onBack();
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Back to Practice' : 'Torna ad Allenamento'}</span>
        </button>

        <div className="text-[13px] text-[var(--muted)] tabular-nums">
          {tracks.length > 0 ? `${safeIdx + 1} / ${tracks.length}` : '0 / 0'}
        </div>
      </div>

      {/* Header */}
      <header className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
          {level.toUpperCase()} · {isEn ? 'Hands-Free Audio Podcast' : 'Modalità Audio Hands-Free'}
        </div>
        <h1 className="font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
          {isEn ? 'Listen & Recall on the Move' : 'Ripasso Audio Continuo'}
        </h1>
        <p className="text-[14px] text-[var(--muted)] max-w-2xl leading-relaxed">
          {isEn
            ? 'Ideal while walking or commuting: hears the meaning, pauses so you recall the Mandarin aloud, then plays normal and 0.7× audio automatically.'
            : 'Ideale in auto, in metro o mentre cammini: ascolti il significato, hai qualche secondo di pausa per rispondere a voce e poi senti il mandarino normale e lento 0.7×.'}
        </p>
      </header>

      {/* Playlist Source Tabs */}
      <div
        className="flex flex-wrap sm:inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-1 gap-1 max-w-full"
        role="tablist"
      >
        {(
          [
            { id: 'due_srs', it: 'Flashcard SRS', en: 'Due SRS Cards' },
            {
              id: 'favorites',
              it: `Preferiti (${favoriteVocabIds.length})`,
              en: `Favorites (${favoriteVocabIds.length})`,
            },
            { id: 'lesson_phrases', it: 'Frasi delle Lezioni', en: 'Lesson Key Phrases' },
            { id: 'level_vocab', it: `Tutti ${level.toUpperCase()}`, en: `All ${level.toUpperCase()}` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={source === tab.id}
            onClick={() => {
              stopSession();
              setSource(tab.id);
              setCurrentIdx(0);
            }}
            className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-[13px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              source === tab.id
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? tab.en : tab.it}
          </button>
        ))}
      </div>

      {/* Main Two-Zone Player Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Audio Stage */}
        <section className="lg:col-span-8 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-7 space-y-6">
          {currentTrack ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[var(--slate-teal-dark)]">
                  <Headphones className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                  <span>{stageLabel}</span>
                </div>

                {currentTrack.vocabId && (
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(currentTrack.vocabId!)}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        favoriteSet.has(currentTrack.vocabId)
                          ? 'fill-[var(--gold)] text-[var(--gold)]'
                          : 'text-[var(--muted)]'
                      }`}
                      strokeWidth={1.7}
                    />
                    <span>{currentTrack.tag}</span>
                  </button>
                )}
              </div>

              {/* High-visibility glanceable card */}
              <div className="min-h-[190px] flex flex-col items-center justify-center text-center py-4 space-y-2.5">
                <div className="text-[18px] sm:text-[20px] font-semibold text-[var(--muted)]">
                  {currentTrack.meaning}
                </div>

                {revealAnswer ? (
                  <>
                    <div className="text-[32px] sm:text-[42px] font-extrabold text-[var(--ink)] leading-tight">
                      <PinyinText text={currentTrack.py} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="font-chinese text-[18px] text-[var(--muted)]">
                        {currentTrack.zh}
                      </div>
                    )}
                    {includeExample && currentTrack.examplePy && (
                      <div className="mt-3 pt-3 border-t border-[var(--border)] max-w-lg text-center space-y-0.5">
                        <div className="text-[15px] font-bold text-[var(--ink)]">
                          <PinyinText text={currentTrack.examplePy} toneColors={toneColors} />
                        </div>
                        {showHanzi && currentTrack.exampleZh && (
                          <div className="font-chinese text-[12px] text-[var(--muted)]">
                            {currentTrack.exampleZh}
                          </div>
                        )}
                        {currentTrack.exampleMeaning && (
                          <div className="text-[12px] text-[var(--muted)]">
                            {currentTrack.exampleMeaning}
                          </div>
                        )}
                      </div>
                    )}
                    {currentTrack.vocabId && vocabNotes[currentTrack.vocabId] && (
                      <div className="mt-2 text-[12px] text-[#7C4F0E] bg-[var(--gold-light)]/75 rounded-[4px] px-3 py-1.5 max-w-md">
                        {vocabNotes[currentTrack.vocabId]}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-5 text-[15px] font-semibold text-[var(--hsk-red)]">
                    {isEn ? 'Try saying it in Mandarin...' : 'Prova a dirlo in mandarino...'}
                  </div>
                )}
              </div>

              {/* Transport Controls (Large Mobile-Friendly Tap Targets) */}
              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setShuffled((s) => !s);
                    setShuffleSeed((n) => n + 1);
                  }}
                  className={`h-11 w-11 rounded-[6px] border flex items-center justify-center cursor-pointer transition-colors ${
                    shuffled
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                  aria-label={isEn ? 'Shuffle' : 'Mescola'}
                  title={isEn ? 'Shuffle' : 'Mescola ordine'}
                >
                  <Shuffle className="h-4 w-4" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="h-12 w-12 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                  aria-label={isEn ? 'Previous word' : 'Parola precedente'}
                >
                  <SkipBack className="h-5 w-5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  className="h-14 px-7 rounded-[6px] bg-[var(--hsk-red)] text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] inline-flex items-center gap-2 text-[15px] font-semibold cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-5 w-5 fill-current" />
                      <span>{isEn ? 'Pause' : 'Pausa'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 fill-current" />
                      <span>{isEn ? 'Start audio' : 'Avvia audio'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="h-12 w-12 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                  aria-label={isEn ? 'Next word' : 'Parola successiva'}
                >
                  <SkipForward className="h-5 w-5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onClick={() => setLoopPlaylist((l) => !l)}
                  className={`h-11 w-11 rounded-[6px] border flex items-center justify-center cursor-pointer transition-colors ${
                    loopPlaylist
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                  aria-label={isEn ? 'Loop playlist' : 'Ripeti playlist'}
                  title={isEn ? 'Loop playlist' : 'Ripeti playlist'}
                >
                  <Repeat className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>
            </>
          ) : (
            <div className="py-12 text-center space-y-2">
              <Volume2 className="h-7 w-7 mx-auto text-[var(--muted)]" strokeWidth={1.5} />
              <div className="text-[15px] font-semibold text-[var(--ink)]">
                {source === 'favorites'
                  ? isEn
                    ? 'Your favorites playlist is empty'
                    : 'La tua lista Preferiti è ancora vuota'
                  : isEn
                  ? 'No items available'
                  : 'Nessun elemento disponibile'}
              </div>
              <p className="text-[13px] text-[var(--muted)] max-w-md mx-auto">
                {isEn
                  ? 'Star words in Flashcards or the Offline Dictionary to build your personal hands-free deck.'
                  : 'Tocca la stellina nelle Flashcard o nel Dizionario Offline per creare il tuo mazzo audio personale.'}
              </p>
            </div>
          )}
        </section>

        {/* Right: Cadence & Playback Controls */}
        <aside className="lg:col-span-4 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] pb-2 border-b border-[var(--border)]">
            {isEn ? 'Audio cadence settings' : 'Ritmo della sessione'}
          </div>

          <div className="space-y-2">
            <div className="text-[13px] font-semibold text-[var(--ink)]">
              {isEn ? 'Recall pause before answer' : 'Pausa prima della risposta'}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([2, 3, 4] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setPauseSeconds(sec)}
                  className={`min-h-[38px] rounded-[4px] border text-[13px] font-semibold tabular-nums cursor-pointer ${
                    pauseSeconds === sec
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
            {[
              {
                label: isEn ? 'Speak meaning cue first' : 'Leggi prima il significato (IT)',
                value: speakCue,
                toggle: () => setSpeakCue((v) => !v),
              },
              {
                label: isEn ? 'Repeat slowly at 0.7×' : 'Ripeti lentamente a 0.7×',
                value: repeatSlow,
                toggle: () => setRepeatSlow((v) => !v),
              },
              {
                label: isEn ? 'Read example sentence' : 'Leggi anche la frase d’esempio',
                value: includeExample,
                toggle: () => setIncludeExample((v) => !v),
              },
            ].map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={opt.toggle}
                className="w-full min-h-[40px] flex items-center justify-between gap-3 text-left text-[13px] font-medium text-[var(--ink)] cursor-pointer"
              >
                <span>{opt.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-[4px] text-[11px] font-bold ${
                    opt.value
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'bg-[var(--bg-sand)] text-[var(--muted)]'
                  }`}
                >
                  {opt.value ? 'ON' : 'OFF'}
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
