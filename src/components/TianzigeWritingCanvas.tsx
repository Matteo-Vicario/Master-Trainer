import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { AppLanguage, AudioSpeed, WritingTargetItem } from '../types';
import { PinyinText } from '../utils/toneColor';
import { speakSingleText, stopAudio } from '../utils/audioEngine';

interface HanziStrokeJson {
  strokes: string[];
  medians: number[][][];
  radStrokes?: number[];
}

// Module-level cache for local offline stroke data (zero external CDN calls)
let strokeBankPromise: Promise<Record<string, HanziStrokeJson>> | null = null;
let strokeBankCache: Record<string, HanziStrokeJson> | null = null;

async function loadLocalStrokeBank(): Promise<Record<string, HanziStrokeJson>> {
  if (strokeBankCache) return strokeBankCache;
  if (!strokeBankPromise) {
    strokeBankPromise = fetch('/hanzi-data/hsk12-strokes.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load local stroke data');
        return res.json() as Promise<Record<string, HanziStrokeJson>>;
      })
      .then((data) => {
        strokeBankCache = data;
        return data;
      })
      .catch(() => ({}));
  }
  return strokeBankPromise;
}

export function extractCjkChars(text: string): string[] {
  const matches = text.match(/[\u4E00-\u9FFF]/g);
  return matches ? Array.from(matches) : [];
}

interface TianzigeWritingCanvasProps {
  target: WritingTargetItem;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  practicedChars?: string[];
  compact?: boolean;
  onCharCompleted?: (char: string) => void;
}

export const TianzigeWritingCanvas: React.FC<TianzigeWritingCanvasProps> = ({
  target,
  lang,
  audioSpeed,
  toneColors,
  practicedChars = [],
  compact = false,
  onCharCompleted,
}) => {
  const isEn = lang === 'en';
  const chars = useMemo(() => extractCjkChars(target.zh), [target.zh]);
  const [charIdx, setCharIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [doneStrokes, setDoneStrokes] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<'ready' | 'animating' | 'mistake' | 'completed'>('ready');
  const [isFallbackCanvas, setIsFallbackCanvas] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const completedCallbackRef = useRef(onCharCompleted);

  useEffect(() => {
    completedCallbackRef.current = onCharCompleted;
  }, [onCharCompleted]);

  // Reset selected char index when target word changes
  useEffect(() => {
    setCharIdx(0);
  }, [target.zh]);

  const activeChar = chars[Math.min(charIdx, Math.max(0, chars.length - 1))] || '';
  const practicedSet = useMemo(() => new Set(practicedChars), [practicedChars]);
  const canvasSize = compact ? 236 : 272;

  const startQuizOnWriter = useCallback((writer: HanziWriter, total: number, char: string) => {
    setDoneStrokes(0);
    setMistakes(0);
    setStatusMsg('ready');
    writer.quiz({
      onMistake: () => {
        setMistakes((m) => m + 1);
        setStatusMsg('mistake');
      },
      onCorrectStroke: (strokeData) => {
        setDoneStrokes(strokeData.strokeNum + 1);
        setStatusMsg('ready');
      },
      onComplete: () => {
        setDoneStrokes(total);
        setStatusMsg('completed');
        completedCallbackRef.current?.(char);
      },
    });
  }, []);

  // Mount HanziWriter cleanly whenever activeChar or canvasSize changes
  useEffect(() => {
    let cancelled = false;
    setStatusMsg('ready');
    setDoneStrokes(0);
    setMistakes(0);
    setIsFallbackCanvas(false);

    if (!activeChar || !stageRef.current) return;
    const container = stageRef.current;
    container.innerHTML = '';
    writerRef.current = null;

    loadLocalStrokeBank().then((bank) => {
      if (cancelled || !stageRef.current) return;
      const data = bank[activeChar];
      if (!data) {
        setStrokeCount(0);
        setIsFallbackCanvas(true);
        return;
      }

      setStrokeCount(data.strokes.length);
      const writer = HanziWriter.create(container, activeChar, {
        width: canvasSize,
        height: canvasSize,
        padding: 14,
        showOutline: showGhost,
        showCharacter: false,
        strokeAnimationSpeed: 1.05,
        delayBetweenStrokes: 260,
        strokeColor: '#1A1D21',
        outlineColor: '#D7CEBE',
        drawingColor: '#1D646E',
        highlightColor: '#B8292F',
        drawingWidth: 16,
        showHintAfterMisses: 2,
        highlightOnComplete: true,
        charDataLoader: (_ch, onComplete) => {
          onComplete(data);
        },
      });
      writerRef.current = writer;
      startQuizOnWriter(writer, data.strokes.length, activeChar);
    });

    return () => {
      cancelled = true;
      if (writerRef.current) {
        try {
          writerRef.current.cancelQuiz();
        } catch {
          // ignore cleanup errors
        }
        writerRef.current = null;
      }
      if (container) {
        container.innerHTML = '';
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChar, canvasSize]);

  // Toggle ghost outline live without resetting stroke progress
  useEffect(() => {
    const writer = writerRef.current;
    if (!writer) return;
    if (showGhost) {
      writer.showOutline();
    } else {
      writer.hideOutline();
    }
  }, [showGhost]);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const handleAnimate = () => {
    const writer = writerRef.current;
    if (!writer || !activeChar) return;
    setStatusMsg('animating');
    writer.cancelQuiz();
    writer.animateCharacter({
      onComplete: () => {
        if (writerRef.current === writer) {
          startQuizOnWriter(writer, strokeCount, activeChar);
        }
      },
    });
  };

  const handleReset = () => {
    if (isFallbackCanvas && fallbackCanvasRef.current) {
      const ctx = fallbackCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasSize, canvasSize);
      setStatusMsg('ready');
      return;
    }
    const writer = writerRef.current;
    if (!writer || !activeChar) return;
    writer.cancelQuiz();
    writer.hideCharacter();
    startQuizOnWriter(writer, strokeCount, activeChar);
  };

  // Pointer-capture fallback freehand drawing (only if char missing from local JSON)
  const onFallbackPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#1D646E';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const onFallbackPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !fallbackCanvasRef.current) return;
    const rect = fallbackCanvasRef.current.getBoundingClientRect();
    const ctx = fallbackCanvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const onFallbackPointerUp = () => {
    drawingRef.current = false;
  };

  if (chars.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Word Header + Audio */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="hanzi-text text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
              {target.zh}
            </span>
            <span className="text-sm sm:text-base font-bold text-[var(--hsk-red)]">
              <PinyinText text={target.py} toneColors={toneColors} />
            </span>
          </div>
          <div className="text-xs sm:text-sm font-semibold text-[var(--muted)] mt-0.5">
            {isEn ? target.en || target.it : target.it}
            {strokeCount > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {strokeCount} {isEn ? 'strokes' : 'tratti'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => speakSingleText(target.zh, 0.92 * audioSpeed)}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            {isEn ? 'Listen' : 'Ascolta'}
          </button>
          <button
            type="button"
            onClick={() => speakSingleText(target.zh, 0.68)}
            className="min-h-[40px] rounded-xl border border-[var(--border)] bg-white px-2.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition cursor-pointer"
          >
            0.7x
          </button>
        </div>
      </div>

      {/* Multi-character selector tabs (e.g. 学 | 习) */}
      {chars.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[var(--muted)]">
            {isEn ? 'Character:' : 'Carattere:'}
          </span>
          {chars.map((ch, i) => {
            const active = i === charIdx;
            const practiced = practicedSet.has(ch);
            return (
              <button
                key={`${ch}_${i}`}
                type="button"
                onClick={() => setCharIdx(i)}
                className={`min-h-[42px] min-w-[44px] rounded-xl border px-3 py-1.5 hanzi-text text-lg font-extrabold transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                  active
                    ? 'border-[var(--hsk-red)] bg-[var(--hsk-red)] text-white'
                    : practiced
                    ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/60 text-[#064E3B]'
                    : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-white'
                }`}
              >
                <span>{ch}</span>
                {practiced && !active && <span className="text-[11px] font-sans">✓</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Tianzige Grid + Interactive Stroke Canvas */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative rounded-2xl border-2 border-[#C89B7B] bg-[#FCFBF7] shadow-xs select-none overflow-hidden touch-none"
          style={{ width: canvasSize, height: canvasSize }}
        >
          {/* Traditional Tianzige (田字格) SVG guides */}
          <svg
            width={canvasSize}
            height={canvasSize}
            viewBox={`0 0 ${canvasSize} ${canvasSize}`}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <line
              x1={0}
              y1={0}
              x2={canvasSize}
              y2={canvasSize}
              stroke="#EADFD1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line
              x1={canvasSize}
              y1={0}
              x2={0}
              y2={canvasSize}
              stroke="#EADFD1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line
              x1={canvasSize / 2}
              y1={0}
              x2={canvasSize / 2}
              y2={canvasSize}
              stroke="#D9BEAA"
              strokeWidth="1.25"
              strokeDasharray="5 4"
            />
            <line
              x1={0}
              y1={canvasSize / 2}
              x2={canvasSize}
              y2={canvasSize / 2}
              stroke="#D9BEAA"
              strokeWidth="1.25"
              strokeDasharray="5 4"
            />
          </svg>

          {/* Fallback ghost character if stroke data unavailable */}
          {isFallbackCanvas && showGhost && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center hanzi-text font-normal text-[#DDD4C7]"
              style={{ fontSize: Math.round(canvasSize * 0.72) }}
            >
              {activeChar}
            </div>
          )}

          {/* HanziWriter SVG Container */}
          {!isFallbackCanvas ? (
            <div ref={stageRef} className="relative z-10 w-full h-full cursor-crosshair" />
          ) : (
            <canvas
              ref={fallbackCanvasRef}
              width={canvasSize}
              height={canvasSize}
              onPointerDown={onFallbackPointerDown}
              onPointerMove={onFallbackPointerMove}
              onPointerUp={onFallbackPointerUp}
              onPointerCancel={onFallbackPointerUp}
              className="relative z-10 w-full h-full cursor-crosshair"
            />
          )}
        </div>

        {/* Live Stroke Feedback Strip (always icon + text, never hue-only) */}
        <div className="w-full max-w-[340px] flex items-center justify-between gap-2 text-xs font-bold">
          {statusMsg === 'completed' ? (
            <div className="inline-flex items-center gap-1.5 text-[var(--forest-green)] font-extrabold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {isEn
                  ? `Character “${activeChar}” mastered!`
                  : `Carattere «${activeChar}» completato!`}
              </span>
            </div>
          ) : statusMsg === 'animating' ? (
            <div className="inline-flex items-center gap-1.5 text-[var(--slate-teal-dark)] font-extrabold">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{isEn ? 'Watch the stroke order…' : 'Osserva l’ordine dei tratti…'}</span>
            </div>
          ) : statusMsg === 'mistake' ? (
            <div className="text-[var(--hsk-red)] font-extrabold">
              {isEn
                ? 'Try following the direction (hint after 2 tries)'
                : 'Segui direzione e ordine (guida dopo 2 tentativi)'}
            </div>
          ) : (
            <div className="text-[var(--muted)]">
              {isEn
                ? 'Draw stroke by stroke inside the Tianzige box'
                : 'Traccia con mouse o dito dentro la griglia Tianzige'}
            </div>
          )}

          {strokeCount > 0 && (
            <span className="text-[var(--ink)] font-extrabold tabular-nums shrink-0">
              {doneStrokes}/{strokeCount}
            </span>
          )}
        </div>

        {/* Control Deck */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {!isFallbackCanvas && (
            <button
              type="button"
              onClick={handleAnimate}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--ink)] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#2F353D] transition cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isEn ? 'Animate Strokes' : 'Animazione'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowGhost((g) => !g)}
            className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              showGhost
                ? 'border-[var(--slate-teal)] bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]'
                : 'border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--bg-cream)]'
            }`}
          >
            {showGhost ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {isEn ? `Ghost ${showGhost ? 'ON' : 'OFF'}` : `Traccia ${showGhost ? 'ON' : 'OFF'}`}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isEn ? 'Retry' : 'Ricomincia'}
          </button>

          {statusMsg === 'completed' && charIdx < chars.length - 1 && (
            <button
              type="button"
              onClick={() => setCharIdx((i) => Math.min(chars.length - 1, i + 1))}
              className="min-h-[42px] inline-flex items-center gap-1 rounded-xl bg-[var(--hsk-red)] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
            >
              {isEn ? `Next: ${chars[charIdx + 1]} →` : `Prossimo: ${chars[charIdx + 1]} →`}
            </button>
          )}
        </div>

        {mistakes > 0 && statusMsg === 'completed' && (
          <div className="text-[11px] font-semibold text-[var(--muted)] tabular-nums">
            {isEn
              ? `Completed with ${mistakes} correction${mistakes === 1 ? '' : 's'} — try once more without Ghost!`
              : `Completato con ${mistakes} ${mistakes === 1 ? 'correzione' : 'correzioni'} — prova anche con Traccia OFF!`}
          </div>
        )}
      </div>
    </div>
  );
};
