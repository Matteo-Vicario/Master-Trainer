import React, { useEffect, useRef, useState } from 'react';
import { Headphones } from 'lucide-react';
import type { AppLanguage } from '../types';
import { registerExternalAudioStopper, stopAudio } from '../utils/audioEngine';

const OFFICIAL_TRACK_URL = '/assets/aistudio/____1-___96587e58.mp3';

interface Chapter {
  id: string;
  labelIt: string;
  labelEn: string;
  seconds: number;
  timeText: string;
}

const CHAPTERS: Chapter[] = [
  { id: 'intro', labelIt: 'Intro', labelEn: 'Intro', seconds: 0, timeText: '0:00' },
  { id: 'L1', labelIt: 'Parte 1', labelEn: 'Part 1', seconds: 52, timeText: '0:52' },
  { id: 'L2', labelIt: 'Parte 2', labelEn: 'Part 2', seconds: 192, timeText: '3:12' },
  { id: 'L3', labelIt: 'Parte 3', labelEn: 'Part 3', seconds: 341, timeText: '5:41' },
  { id: 'L4', labelIt: 'Parte 4', labelEn: 'Part 4', seconds: 525, timeText: '8:45' },
];

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface OfficialAudioReferenceBarProps {
  lang: AppLanguage;
  activeSubPart?: string;
}

export const OfficialAudioReferenceBar: React.FC<OfficialAudioReferenceBarProps> = ({
  lang,
  activeSubPart,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(781); // 13:01
  const [rate, setRate] = useState<number>(1);

  useEffect(() => {
    const unregister = registerExternalAudioStopper(() => {
      const el = audioRef.current;
      if (el && !el.paused) {
        el.pause();
      }
      setIsPlaying(false);
    });
    return () => {
      unregister();
      const el = audioRef.current;
      if (el && !el.paused) {
        el.pause();
      }
    };
  }, []);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      stopAudio(undefined, true);
      el.playbackRate = rate;
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const jumpTo = (sec: number) => {
    const el = audioRef.current;
    if (!el) return;
    stopAudio(undefined, true);
    el.currentTime = sec;
    el.playbackRate = rate;
    setCurrentTime(sec);
    el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  const changeRate = (nextRate: number) => {
    setRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const activeChapterId = (() => {
    let cur = CHAPTERS[0].id;
    for (const ch of CHAPTERS) {
      if (currentTime >= ch.seconds) cur = ch.id;
    }
    return cur;
  })();

  return (
    <div className="mt-3 rounded-xl border border-[var(--border)] bg-[#FAF7F2] px-3 py-2 text-left">
      <audio
        ref={audioRef}
        src={OFFICIAL_TRACK_URL}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)]">
            <Headphones size={12} strokeWidth={1.6} />
          </span>
          <span>
            {lang === 'en'
              ? 'Official HSK 3.0 Studio Reference Track (13:01)'
              : 'Traccia Ufficiale HSK 3.0 Studio (13:01)'}
          </span>
          {isPlaying && (
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </span>
        <span className="text-[11px] font-bold text-[var(--muted)]">
          {expanded
            ? lang === 'en'
              ? 'Hide ▲'
              : 'Chiudi ▲'
            : lang === 'en'
            ? 'Listen ▼'
            : 'Ascolta ▼'}
        </span>
      </button>

      {expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-[var(--border)] space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold text-white transition cursor-pointer ${
                isPlaying
                  ? 'bg-[var(--cinnabar)] hover:opacity-95'
                  : 'bg-[var(--slate-teal)] hover:opacity-95'
              }`}
            >
              <span>{isPlaying ? '⏸' : '▶'}</span>
              <span>
                {isPlaying
                  ? lang === 'en'
                    ? 'Pause'
                    : 'Pausa'
                  : lang === 'en'
                  ? 'Play Track'
                  : 'Riproduci'}
              </span>
            </button>

            <input
              type="range"
              min={0}
              max={duration || 781}
              step={1}
              value={Math.min(currentTime, duration || 781)}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = v;
                setCurrentTime(v);
              }}
              aria-label={lang === 'en' ? 'Official audio progress' : 'Avanzamento traccia ufficiale'}
              className="flex-1 min-w-[120px] accent-[var(--slate-teal)] cursor-pointer"
            />

            <span className="text-[11px] font-bold tabular-nums text-[var(--muted)]">
              {fmtTime(currentTime)} / {fmtTime(duration)}
            </span>

            <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-white p-0.5">
              {[0.85, 1, 1.15].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => changeRate(spd)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold tabular-nums cursor-pointer ${
                    rate === spd
                      ? 'bg-[var(--slate-teal)] text-white'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {spd === 1 ? '1.0x' : `${spd}x`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CHAPTERS.map((ch) => {
              const isCurrentChapter = isPlaying && activeChapterId === ch.id;
              const matchesQuestionPart = activeSubPart === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpTo(ch.seconds)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    isCurrentChapter
                      ? 'border-[var(--slate-teal)] bg-[var(--slate-teal)] text-white'
                      : matchesQuestionPart
                      ? 'border-[var(--slate-teal)] bg-[#EBF3F4] text-[var(--slate-teal)]'
                      : 'border-[var(--border)] bg-white text-[var(--ink-soft)] hover:border-[var(--slate-teal)]'
                  }`}
                >
                  {lang === 'en' ? ch.labelEn : ch.labelIt} · {ch.timeText}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
