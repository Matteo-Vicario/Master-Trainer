import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  HskkAttemptEntry,
  HskkTrackKey,
} from '../types';
import {
  HSKK_TRACKS,
  type HskkPart1Item,
  type HskkPart2Item,
  type HskkPart3Item,
  getHskkTrack,
} from '../data/hskkData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import {
  type BrowserSpeechRecognition,
  type SpeechEvalResult,
  createMandarinRecognizer,
  evaluateChineseSpeech,
  isSpeechRecognitionSupported,
  mapSpeechErrorToItalian,
} from '../utils/speechRecognition';
import { PinyinText } from '../utils/toneColor';

interface HskkSimulatorViewProps {
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  hskkHistory: HskkAttemptEntry[];
  onSaveAttempt: (entry: HskkAttemptEntry) => void;
  onBack: () => void;
}

type HskkScope = 'full' | 'part1' | 'part2' | 'part3';
type SessionStep =
  | { part: 1; item: HskkPart1Item }
  | { part: 2; item: HskkPart2Item }
  | { part: 3; item: HskkPart3Item };

interface RecordedAnswer {
  stepId: string;
  part: 1 | 2 | 3;
  transcript: string;
  /** 0..100 item score */
  scorePct: number;
  audioUrl?: string;
  speechEval?: SpeechEvalResult;
  matchedKeywords?: string[];
  sentenceCount?: number;
  rubric?: { relevance: number; fluency: number; lengthOk: number };
}

function countMandarinSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const byPunct = trimmed
    .split(/[。！？!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  if (byPunct.length >= 2) return byPunct.length;
  // Estimate sentences when Web Speech API omits punctuation (~11 chars/sentence)
  const charsOnly = trimmed.replace(/[^\u4e00-\u9fff]/g, '');
  if (charsOnly.length === 0) return 0;
  return Math.max(1, Math.round(charsOnly.length / 10));
}

function evaluateKeywordCoverage(
  transcript: string,
  expectedKeywords: string[]
): { matched: string[]; scorePct: number } {
  const clean = transcript.replace(/\s+/g, '');
  const matched = expectedKeywords.filter((kw) => clean.includes(kw));
  const charsOnly = clean.replace(/[^\u4e00-\u9fff0-9]/g, '');
  if (charsOnly.length < 2) return { matched: [], scorePct: 0 };
  const kwScore = Math.min(70, Math.round((matched.length / Math.max(1, Math.min(3, expectedKeywords.length))) * 70));
  const lengthBonus = Math.min(30, charsOnly.length * 4);
  return { matched, scorePct: Math.min(100, kwScore + lengthBonus) };
}

export const HskkSimulatorView: React.FC<HskkSimulatorViewProps> = ({
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  hskkHistory,
  onSaveAttempt,
  onBack,
}) => {
  const isEn = lang === 'en';
  const speechSupported = isSpeechRecognitionSupported();

  // Lobby selection
  const [selectedTrack, setSelectedTrack] = useState<HskkTrackKey>('test_a');
  const [scope, setScope] = useState<HskkScope>('full');
  const [noMicMode, setNoMicMode] = useState(!speechSupported);
  const [phase, setPhase] = useState<'lobby' | 'running' | 'summary'>('lobby');

  // Active exam state
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, RecordedAnswer>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [isPromptPlaying, setIsPromptPlaying] = useState(false);
  const [showScriptReveal, setShowScriptReveal] = useState(false);

  // Part 3 preparation timer & outline
  const [prepRemaining, setPrepRemaining] = useState(0);
  const [prepPaused, setPrepPaused] = useState(false);
  const [showOutline, setShowOutline] = useState(true);

  // Local self-assessment rubric for Part 3 (1-5 each)
  const [rubric, setRubric] = useState<{
    relevance: number;
    fluency: number;
    lengthOk: number;
  }>({ relevance: 4, fluency: 3, lengthOk: 4 });

  // Refs for cleanup
  const recognizerRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const blobUrlsRef = useRef<string[]>([]);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptAccRef = useRef('');

  const track = useMemo(() => getHskkTrack(selectedTrack), [selectedTrack]);

  const steps: SessionStep[] = useMemo(() => {
    const out: SessionStep[] = [];
    if (scope === 'full' || scope === 'part1') {
      track.part1.forEach((item) => out.push({ part: 1, item }));
    }
    if (scope === 'full' || scope === 'part2') {
      track.part2.forEach((item) => out.push({ part: 2, item }));
    }
    if (scope === 'full' || scope === 'part3') {
      track.part3.forEach((item) => out.push({ part: 3, item }));
    }
    return out;
  }, [track, scope]);

  const currentStep = steps[stepIdx] || null;
  const currentStepId = currentStep?.item.id || '';
  const currentRecord = currentStepId ? answers[currentStepId] : undefined;

  const stopRecordingHardware = useCallback(() => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        try {
          recognizerRef.current.abort();
        } catch {
          // ignore
        }
      }
      recognizerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const revokeAllBlobs = useCallback(() => {
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }
    blobUrlsRef.current.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    });
    blobUrlsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      stopRecordingHardware();
      revokeAllBlobs();
    };
  }, [stopRecordingHardware, revokeAllBlobs]);

  // Reset per-question UI on step change
  useEffect(() => {
    if (phase !== 'running' || !currentStep) return;
    stopAudio();
    stopRecordingHardware();
    setLiveTranscript('');
    setMicError(null);
    setShowScriptReveal(false);

    if (currentStep.part === 3) {
      setPrepRemaining(currentStep.item.prepSeconds);
      setPrepPaused(false);
      setRubric({ relevance: 4, fluency: 3, lengthOk: 4 });
    } else {
      setPrepRemaining(0);
      setPrepPaused(false);
    }
  }, [phase, stepIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdown for Part 3 preparation
  useEffect(() => {
    if (phase !== 'running' || prepRemaining <= 0 || prepPaused) return;
    const id = window.setInterval(() => {
      setPrepRemaining((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, prepRemaining, prepPaused]);

  const playCurrentPrompt = () => {
    if (!currentStep) return;
    stopRecordingHardware();
    const rate = Math.min(1.0, audioSpeed * 0.9);
    const text =
      currentStep.part === 1
        ? currentStep.item.zh
        : currentStep.part === 2
        ? currentStep.item.questionZh
        : currentStep.item.promptZh;
    setIsPromptPlaying(true);
    speakSingleText(text, rate, 'n', () => {
      setIsPromptPlaying(false);
    });
  };

  const finalizeSpokenRecord = useCallback(
    (step: SessionStep, finalTranscript: string, audioUrl?: string) => {
      const cleaned = finalTranscript.trim();
      if (step.part === 1) {
        const evalRes = evaluateChineseSpeech(step.item.zh, cleaned);
        setAnswers((prev) => ({
          ...prev,
          [step.item.id]: {
            stepId: step.item.id,
            part: 1,
            transcript: cleaned,
            scorePct: evalRes.score,
            audioUrl: audioUrl || prev[step.item.id]?.audioUrl,
            speechEval: evalRes,
          },
        }));
      } else if (step.part === 2) {
        const { matched, scorePct } = evaluateKeywordCoverage(
          cleaned,
          step.item.expectedKeywords
        );
        setAnswers((prev) => ({
          ...prev,
          [step.item.id]: {
            stepId: step.item.id,
            part: 2,
            transcript: cleaned,
            scorePct,
            audioUrl: audioUrl || prev[step.item.id]?.audioUrl,
            matchedKeywords: matched,
          },
        }));
      } else {
        const sentences = countMandarinSentences(cleaned);
        const { matched } = evaluateKeywordCoverage(
          cleaned,
          step.item.expectedKeywords
        );
        const autoScore = Math.min(
          100,
          Math.round(
            Math.min(50, sentences * 10) +
              Math.min(50, (matched.length / Math.max(1, Math.min(4, step.item.expectedKeywords.length))) * 50)
          )
        );
        setAnswers((prev) => ({
          ...prev,
          [step.item.id]: {
            stepId: step.item.id,
            part: 3,
            transcript: cleaned,
            scorePct: autoScore,
            audioUrl: audioUrl || prev[step.item.id]?.audioUrl,
            matchedKeywords: matched,
            sentenceCount: sentences,
            rubric: prev[step.item.id]?.rubric || {
              relevance: 4,
              fluency: 3,
              lengthOk: sentences >= 5 ? 5 : 3,
            },
          },
        }));
      }
    },
    []
  );

  const startRecording = async () => {
    if (!currentStep) return;
    stopAudio();
    setMicError(null);
    setLiveTranscript('');
    transcriptAccRef.current = '';

    // 1. Optional local MediaRecorder so learner can replay their own voice
    let localUrlPending: string | undefined;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof MediaRecorder !== 'undefined'
      ) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        audioChunksRef.current = [];
        const mr = new MediaRecorder(stream);
        mediaRecorderRef.current = mr;
        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };
        mr.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, {
              type: mr.mimeType || 'audio/webm',
            });
            const url = URL.createObjectURL(blob);
            blobUrlsRef.current.push(url);
            localUrlPending = url;
            setAnswers((prev) => {
              const existing = prev[currentStep.item.id];
              if (!existing) {
                return {
                  ...prev,
                  [currentStep.item.id]: {
                    stepId: currentStep.item.id,
                    part: currentStep.part,
                    transcript: transcriptAccRef.current,
                    scorePct: 65,
                    audioUrl: url,
                  },
                };
              }
              return {
                ...prev,
                [currentStep.item.id]: { ...existing, audioUrl: url },
              };
            });
          }
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((t) => t.stop());
            mediaStreamRef.current = null;
          }
        };
        mr.start();
      }
    } catch {
      // MediaRecorder optional — SpeechRecognition can still work or report permission error
    }

    // 2. Web Speech API Mandarin recognizer
    const rec = createMandarinRecognizer();
    if (!rec) {
      setMicError(
        isEn
          ? 'Speech recognition is unavailable in this browser. You can still listen and self-assess below.'
          : 'Il riconoscimento vocale non è disponibile su questo browser. Puoi comunque riascoltarti o usare l’autovalutazione.'
      );
      setIsRecording(Boolean(mediaRecorderRef.current));
      return;
    }

    rec.continuous = currentStep.part === 3;
    recognizerRef.current = rec;
    const stepSnapshot = currentStep;

    rec.onstart = () => {
      setIsRecording(true);
    };

    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res && res[0]) {
          combined += res[0].transcript;
        }
      }
      transcriptAccRef.current = combined.trim();
      setLiveTranscript(transcriptAccRef.current);
    };

    rec.onerror = (event) => {
      setMicError(mapSpeechErrorToItalian(event.error));
      stopRecordingHardware();
    };

    rec.onend = () => {
      recognizerRef.current = null;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsRecording(false);
      if (transcriptAccRef.current) {
        finalizeSpokenRecord(stepSnapshot, transcriptAccRef.current, localUrlPending);
      }
    };

    try {
      rec.start();
    } catch {
      setMicError(
        isEn
          ? 'Could not start microphone. Check browser permissions and try again.'
          : 'Impossibile avviare il microfono. Verifica i permessi del browser e riprova.'
      );
      stopRecordingHardware();
    }
  };

  const handleSelfAssess = (scorePct: number) => {
    if (!currentStep) return;
    setAnswers((prev) => ({
      ...prev,
      [currentStep.item.id]: {
        ...(prev[currentStep.item.id] || {
          stepId: currentStep.item.id,
          part: currentStep.part,
          transcript: prev[currentStep.item.id]?.transcript || '',
        }),
        scorePct,
      },
    }));
  };

  const handleSavePart3Rubric = () => {
    if (!currentStep || currentStep.part !== 3) return;
    const rubricPct = Math.round(
      ((rubric.relevance + rubric.fluency + rubric.lengthOk) / 15) * 100
    );
    setAnswers((prev) => ({
      ...prev,
      [currentStep.item.id]: {
        ...(prev[currentStep.item.id] || {
          stepId: currentStep.item.id,
          part: 3,
          transcript: liveTranscript,
          sentenceCount: countMandarinSentences(liveTranscript),
        }),
        scorePct: rubricPct,
        rubric: { ...rubric },
      },
    }));
  };

  const playOwnRecording = (url: string) => {
    stopAudio();
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
    }
    const el = new Audio(url);
    playbackAudioRef.current = el;
    el.play().catch(() => {
      // ignore playback error
    });
  };

  const computeScoreBreakdown = useCallback(() => {
    const p1Items = track.part1;
    const p2Items = track.part2;
    const p3Items = track.part3;

    const avg = (ids: string[]) => {
      if (ids.length === 0) return 0;
      const sum = ids.reduce((acc, id) => acc + (answers[id]?.scorePct ?? 0), 0);
      return sum / ids.length;
    };

    const part1Pts = Math.round((avg(p1Items.map((i) => i.id)) / 100) * 40);
    const part2Pts = Math.round((avg(p2Items.map((i) => i.id)) / 100) * 30);
    const part3Pts = Math.round((avg(p3Items.map((i) => i.id)) / 100) * 30);
    const totalPts = part1Pts + part2Pts + part3Pts;
    return { part1Pts, part2Pts, part3Pts, totalPts, passed: totalPts >= 60 };
  }, [track, answers]);

  const finishExam = () => {
    stopAudio();
    stopRecordingHardware();
    if (scope === 'full') {
      const res = computeScoreBreakdown();
      onSaveAttempt({
        ts: Date.now(),
        track: selectedTrack,
        ...res,
      });
    }
    setPhase('summary');
  };

  const startSession = (chosenScope: HskkScope) => {
    revokeAllBlobs();
    setScope(chosenScope);
    setAnswers({});
    setStepIdx(0);
    setPhase('running');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // =========================================================================
  // VIEW 1: LOBBY
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-6 min-w-0 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            <span>{isEn ? 'Back to Exams' : 'Torna a Esami'}</span>
          </button>

          <button
            type="button"
            onClick={() => setNoMicMode((v) => !v)}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-1 text-[12px] font-semibold cursor-pointer ${
              noMicMode
                ? 'border-[var(--ink)] bg-[var(--bg-sand)] text-[var(--ink)]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)]'
            }`}
          >
            {noMicMode ? (
              <MicOff className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Mic className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
            <span>
              {noMicMode
                ? isEn
                  ? 'Silent self-check mode'
                  : 'Modalità senza microfono'
                : isEn
                ? 'Microphone active'
                : 'Microfono attivo'}
            </span>
          </button>
        </div>

        <header className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {showHanzi ? 'HSKK 初级 (Chūjí)' : 'HSKK Chūjí'} ·{' '}
            {isEn ? 'Official Elementary Oral Format' : 'Formato Orale Ufficiale Livello Base'}
          </div>
          <h1 className="font-editorial text-[26px] sm:text-[34px] font-semibold leading-tight text-[var(--ink)]">
            {isEn ? 'HSKK Elementary Oral Simulator' : 'Simulatore Orale HSKK Base'}
          </h1>
          <p className="text-[14px] text-[var(--muted)] max-w-2xl leading-relaxed">
            {isEn
              ? '27 official speaking items across 3 parts (~17 min total · pass score 60/100). Runs 100% locally in your browser with Mandarin speech recognition and temporary voice playback—nothing is uploaded.'
              : '27 prove orali in 3 parti (~17 min totali · soglia 60/100). Funziona 100% in locale nel tuo browser con riconoscimento vocale mandarino e riascolto temporaneo della tua voce: nessun audio viene salvato online.'}
          </p>
        </header>

        {/* Track selector: Test A / Test B */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {HSKK_TRACKS.map((t) => {
            const active = selectedTrack === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setSelectedTrack(t.key)}
                className={`rounded-[6px] border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                <div className="text-[15px] font-semibold">
                  {isEn ? t.titleEn : t.titleIt}
                </div>
                <div
                  className={`mt-1 text-[12px] ${
                    active ? 'text-[#FAF7F1]/80' : 'text-[var(--muted)]'
                  }`}
                >
                  {isEn ? t.subtitleEn : t.subtitleIt}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3 Parts Structure Breakdown + Direct Launch */}
        <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
            <div>
              <h2 className="font-editorial text-[20px] font-semibold text-[var(--ink)]">
                {isEn ? 'Choose full simulation or single part' : 'Scegli simulazione completa o singola parte'}
              </h2>
              <p className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                {isEn
                  ? 'Scoring: Part I (40 pt) · Part II (30 pt) · Part III (30 pt) · Pass ≥ 60/100'
                  : 'Punteggio: Parte I (40 pt) · Parte II (30 pt) · Parte III (30 pt) · Soglia ≥ 60/100'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => startSession('full')}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer shrink-0"
            >
              <span>{isEn ? 'Start full exam (27)' : 'Avvia esame completo (27)'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {(
              [
                {
                  scopeKey: 'part1' as const,
                  num: '01',
                  titleIt: showHanzi
                    ? 'Parte I · Ascolta e Ripeti (Tīng hòu chóngfù · 听后重复)'
                    : 'Parte I · Ascolta e Ripeti (Tīng hòu chóngfù)',
                  titleEn: showHanzi
                    ? 'Part I · Listen & Repeat (Tīng hòu chóngfù · 听后重复)'
                    : 'Part I · Listen & Repeat (Tīng hòu chóngfù)',
                  descIt: '15 frasi in mandarino · Ascolti una volta e ripeti ad alta voce (40 pt).',
                  descEn: '15 Mandarin sentences · Hear once and repeat aloud (40 pt).',
                },
                {
                  scopeKey: 'part2' as const,
                  num: '02',
                  titleIt: showHanzi
                    ? 'Parte II · Ascolta e Rispondi (Tīng hòu huídá · 听后回答)'
                    : 'Parte II · Ascolta e Rispondi (Tīng hòu huídá)',
                  titleEn: showHanzi
                    ? 'Part II · Listen & Reply (Tīng hòu huídá · 听后回答)'
                    : 'Part II · Listen & Reply (Tīng hòu huídá)',
                  descIt: '10 domande brevi solo audio · Risposta diretta con controllo parole chiave e modello (30 pt).',
                  descEn: '10 short audio questions · Direct reply with keyword check & model answers (30 pt).',
                },
                {
                  scopeKey: 'part3' as const,
                  num: '03',
                  titleIt: showHanzi
                    ? 'Parte III · Risposta Aperta (Huídá wèntí · 回答问题)'
                    : 'Parte III · Risposta Aperta (Huídá wèntí)',
                  titleEn: showHanzi
                    ? 'Part III · Open Questions (Huídá wèntí · 回答问题)'
                    : 'Part III · Open Questions (Huídá wèntí)',
                  descIt: '2 tracce scritte con timer di preparazione, scaletta connettivi e obiettivo ≥5 frasi (30 pt).',
                  descEn: '2 written prompts with prep timer, outline cues & ≥5 sentence target (30 pt).',
                },
              ]
            ).map((row) => (
              <div
                key={row.scopeKey}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 pt-0.5 text-xs font-semibold text-[var(--muted)] tabular-nums shrink-0">
                    {row.num}
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? row.titleEn : row.titleIt}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5">
                      {isEn ? row.descEn : row.descIt}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startSession(row.scopeKey)}
                  className="min-h-[38px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer shrink-0 self-start sm:self-center"
                >
                  {isEn ? 'Practice part' : 'Allena parte'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Recent HSKK History */}
        {hskkHistory.length > 0 && (
          <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Recent HSKK full simulations' : 'Storico simulazioni HSKK complete'}
            </div>
            <div className="divide-y divide-[var(--border)]">
              {hskkHistory.slice(-5).reverse().map((h, i) => (
                <div
                  key={`${h.ts}_${i}`}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] tabular-nums"
                >
                  <div className="text-[var(--ink)] font-semibold">
                    {h.track === 'test_a' ? 'Test A' : 'Test B'} ·{' '}
                    <span className="font-normal text-[var(--muted)]">
                      {new Date(h.ts).toLocaleDateString(isEn ? 'en-US' : 'it-IT')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[var(--muted)]">
                      P1 {h.part1Pts}/40 · P2 {h.part2Pts}/30 · P3 {h.part3Pts}/30
                    </span>
                    <span
                      className={`font-bold ${
                        h.passed ? 'text-[var(--forest-green)]' : 'text-[var(--hsk-red)]'
                      }`}
                    >
                      {h.totalPts}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: SUMMARY SCREEN
  // =========================================================================
  if (phase === 'summary') {
    const res = computeScoreBreakdown();
    const answeredSteps = steps.filter((s) => Boolean(answers[s.item.id]));
    const avgScopePct =
      steps.length > 0
        ? Math.round(
            steps.reduce((acc, s) => acc + (answers[s.item.id]?.scorePct ?? 0), 0) /
              steps.length
          )
        : 0;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-6 space-y-5">
          <div className="pb-4 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? track.titleEn : track.titleIt} ·{' '}
              {scope === 'full'
                ? isEn
                  ? 'Full Simulation'
                  : 'Simulazione completa'
                : scope.toUpperCase()}
            </div>
            <h1 className="mt-1 font-editorial text-[28px] font-semibold text-[var(--ink)]">
              {scope === 'full'
                ? `${res.totalPts} / 100`
                : `${avgScopePct}%`}{' '}
              <span
                className={`text-[16px] font-sans font-semibold ml-2 ${
                  (scope === 'full' ? res.passed : avgScopePct >= 60)
                    ? 'text-[var(--forest-green)]'
                    : 'text-[var(--hsk-red)]'
                }`}
              >
                {(scope === 'full' ? res.passed : avgScopePct >= 60)
                  ? isEn
                    ? 'Passed (≥ 60)'
                    : 'Superato (≥ 60)'
                  : isEn
                  ? 'Keep practicing'
                  : 'Da consolidare'}
              </span>
            </h1>
            <p className="mt-1 text-[13px] text-[var(--muted)] tabular-nums">
              {isEn
                ? `Completed ${answeredSteps.length}/${steps.length} oral items.`
                : `Completate ${answeredSteps.length}/${steps.length} prove orali.`}
            </p>
          </div>

          {scope === 'full' && (
            <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
              <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3">
                <div className="text-[11px] font-semibold text-[var(--muted)]">Parte I</div>
                <div className="mt-1 text-[20px] font-bold text-[var(--ink)]">
                  {res.part1Pts}/40
                </div>
              </div>
              <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3">
                <div className="text-[11px] font-semibold text-[var(--muted)]">Parte II</div>
                <div className="mt-1 text-[20px] font-bold text-[var(--ink)]">
                  {res.part2Pts}/30
                </div>
              </div>
              <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3">
                <div className="text-[11px] font-semibold text-[var(--muted)]">Parte III</div>
                <div className="mt-1 text-[20px] font-bold text-[var(--ink)]">
                  {res.part3Pts}/30
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPhase('lobby')}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.7} />
              <span>{isEn ? 'Back to HSKK Lobby' : 'Torna alla schermata HSKK'}</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[42px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              {isEn ? 'Back to Exams' : 'Torna a Esami'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE ORAL EXAM STEP
  // =========================================================================
  if (!currentStep) return null;

  const isLastStep = stepIdx === steps.length - 1;
  const partTitle =
    currentStep.part === 1
      ? isEn
        ? showHanzi
          ? 'Part I · Listen & Repeat (听后重复)'
          : 'Part I · Listen & Repeat'
        : showHanzi
        ? 'Parte I · Ascolta e Ripeti (听后重复)'
        : 'Parte I · Ascolta e Ripeti'
      : currentStep.part === 2
      ? isEn
        ? showHanzi
          ? 'Part II · Listen & Reply (听后回答)'
          : 'Part II · Listen & Reply'
        : showHanzi
        ? 'Parte II · Ascolta e Rispondi (听后回答)'
        : 'Parte II · Ascolta e Rispondi'
      : isEn
      ? showHanzi
        ? 'Part III · Answer the Question (回答问题)'
        : 'Part III · Answer the Question'
      : showHanzi
      ? 'Parte III · Risposta Aperta (回答问题)'
      : 'Parte III · Risposta Aperta';

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            stopRecordingHardware();
            setPhase('lobby');
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Exit simulation' : 'Esci dalla simulazione'}</span>
        </button>

        <div className="flex items-center gap-3 text-[13px] text-[var(--muted)] tabular-nums">
          <span>
            {isEn ? 'Item' : 'Prova'}{' '}
            <strong className="text-[var(--ink)]">
              {stepIdx + 1}/{steps.length}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setNoMicMode((v) => !v)}
            className="min-h-[34px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
          >
            {noMicMode
              ? isEn
                ? 'Enable Mic'
                : 'Usa Microfono'
              : isEn
              ? 'No-Mic Mode'
              : 'Senza Mic'}
          </button>
        </div>
      </div>

      {/* Main Two-Zone Oral Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {partTitle} · #{currentStep.item.num}
              </div>
              <h2 className="mt-1 font-editorial text-[21px] font-semibold text-[var(--ink)]">
                {currentStep.part === 1
                  ? isEn
                    ? 'Listen carefully and repeat the exact sentence'
                    : 'Ascolta attentamente e ripeti la frase esatta'
                  : currentStep.part === 2
                  ? isEn
                    ? 'Listen to the question and answer concisely in Mandarin'
                    : 'Ascolta la domanda e rispondi in modo diretto in mandarino'
                  : isEn
                  ? 'Prepare and speak for at least 5 sentences'
                  : 'Prepara la risposta e parla per almeno 5 frasi'}
              </h2>
            </div>

            <button
              type="button"
              onClick={playCurrentPrompt}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-[5px] border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2 text-[13px] font-semibold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Volume2 className="h-4 w-4" strokeWidth={1.8} />
              <span>
                {isPromptPlaying
                  ? isEn
                    ? 'Playing...'
                    : 'In ascolto...'
                  : isEn
                  ? 'Play audio'
                  : 'Ascolta traccia'}
              </span>
            </button>
          </div>

          {/* Prompt display: Part 3 always visible; Part 1 & 2 blind until revealed or answered */}
          {currentStep.part === 3 ? (
            <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 space-y-2">
              <div className="text-[20px] sm:text-[22px] font-bold text-[var(--ink)] leading-snug">
                <PinyinText text={currentStep.item.promptPy} toneColors={toneColors} />
              </div>
              {showHanzi && (
                <div className="font-chinese text-[14px] font-medium text-[var(--muted)]">
                  {currentStep.item.promptZh}
                </div>
              )}
              <p className="text-[13px] text-[var(--muted)]">
                {isEn ? currentStep.item.promptEn : currentStep.item.promptIt}
              </p>

              {/* Part 3 Prep Timer Bar */}
              {prepRemaining > 0 && (
                <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--ink)] tabular-nums">
                    <Clock className="h-4 w-4 text-[var(--hsk-red)]" strokeWidth={1.7} />
                    <span>
                      {isEn ? 'Preparation time:' : 'Tempo di preparazione:'}{' '}
                      {formatTimer(prepRemaining)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPrepPaused((p) => !p)}
                      className="min-h-[34px] rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
                    >
                      {prepPaused ? (isEn ? 'Resume' : 'Riprendi') : isEn ? 'Pause' : 'Pausa'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrepRemaining(0)}
                      className="min-h-[34px] rounded-[4px] bg-[var(--ink)] px-3 py-1 text-[12px] font-semibold text-[#FAF7F1] cursor-pointer"
                    >
                      {isEn ? 'Ready to speak' : 'Pronto a parlare'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-4">
              {showScriptReveal || currentRecord ? (
                <div className="space-y-1">
                  <div className="text-[20px] font-bold text-[var(--ink)] leading-snug">
                    <PinyinText
                      text={
                        currentStep.part === 1
                          ? currentStep.item.py
                          : currentStep.item.questionPy
                      }
                      toneColors={toneColors}
                    />
                  </div>
                  {showHanzi && (
                    <div className="font-chinese text-[14px] font-medium text-[var(--muted)]">
                      {currentStep.part === 1
                        ? currentStep.item.zh
                        : currentStep.item.questionZh}
                    </div>
                  )}
                  <div className="text-[13px] text-[var(--muted)]">
                    {currentStep.part === 1
                      ? isEn
                        ? currentStep.item.en
                        : currentStep.item.it
                      : isEn
                      ? currentStep.item.questionEn
                      : currentStep.item.questionIt}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13px] text-[var(--muted)]">
                    {isEn
                      ? 'Official blind audio mode — listen first, then speak.'
                      : 'Modalità esame cieca — ascolta la traccia audio e poi parla.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowScriptReveal(true)}
                    className="min-h-[34px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink)] hover:underline cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{isEn ? 'Show text' : 'Mostra testo'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Recording / Silent Self-Assessment Controls */}
          <div className="space-y-3">
            {!noMicMode ? (
              <div className="flex flex-wrap items-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer"
                  >
                    <Mic className="h-4 w-4" strokeWidth={1.8} />
                    <span>
                      {currentRecord
                        ? isEn
                          ? 'Record again'
                          : 'Registra di nuovo'
                        : isEn
                        ? 'Start speaking (Mic)'
                        : 'Inizia a parlare (Microfono)'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecordingHardware}
                    className="min-h-[46px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--ink)] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] cursor-pointer"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    <span>{isEn ? 'Stop & Evaluate' : 'Ferma e Valuta'}</span>
                  </button>
                )}

                {currentRecord?.audioUrl && (
                  <button
                    type="button"
                    onClick={() => playOwnRecording(currentRecord.audioUrl!)}
                    className="min-h-[46px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                  >
                    <Play className="h-4 w-4" strokeWidth={1.7} />
                    <span>{isEn ? 'Replay my voice' : 'Riascolta la mia voce'}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 space-y-2.5">
                <div className="text-[13px] font-semibold text-[var(--ink)]">
                  {isEn
                    ? 'Silent mode: speak aloud or mentally, check the model answer, then rate yourself:'
                    : 'Modalità senza microfono: formula la risposta, confrontala col modello e autovalutati:'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { pct: 95, it: 'Ottima (95%)', en: 'Excellent (95%)' },
                    { pct: 70, it: 'Discreta (70%)', en: 'Good (70%)' },
                    { pct: 40, it: 'Da rifare (40%)', en: 'Needs work (40%)' },
                  ].map((opt) => (
                    <button
                      key={opt.pct}
                      type="button"
                      onClick={() => handleSelfAssess(opt.pct)}
                      className={`min-h-[38px] rounded-[5px] border px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors ${
                        currentRecord?.scorePct === opt.pct
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                          : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      {isEn ? opt.en : opt.it}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isRecording && (
              <div className="rounded-[5px] border border-[var(--hsk-red)]/40 bg-[var(--hsk-red-light)] p-3.5 text-[13px] text-[var(--ink)]">
                <div className="font-semibold text-[var(--hsk-red-dark)]">
                  {isEn ? 'Listening in Mandarin (zh-CN)...' : 'In ascolto in mandarino (zh-CN)...'}
                </div>
                <div className="mt-1 font-chinese text-[18px] min-h-[26px]">
                  {liveTranscript || (isEn ? 'Speak clearly now...' : 'Parla chiaramente ora...')}
                </div>
                {currentStep.part === 3 && (
                  <div className="mt-1 text-[12px] text-[var(--muted)] tabular-nums">
                    {isEn ? 'Estimated sentences:' : 'Frasi stimate:'}{' '}
                    <strong>{countMandarinSentences(liveTranscript)}</strong> / 5+
                  </div>
                )}
              </div>
            )}

            {micError && (
              <div className="rounded-[5px] border border-[var(--hsk-red)]/40 bg-[var(--hsk-red-light)] p-3 flex items-start gap-2 text-[13px] text-[var(--hsk-red-dark)]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.7} />
                <span>{micError}</span>
              </div>
            )}
          </div>

          {/* Evaluation & Model Answer Feedback */}
          {(currentRecord || showScriptReveal) && (
            <div className="pt-4 border-t border-[var(--border)] space-y-4">
              {currentRecord && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-[14px] font-bold">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          currentRecord.scorePct >= 60
                            ? 'text-[var(--forest-green)]'
                            : 'text-[var(--hsk-red)]'
                        }`}
                        strokeWidth={1.8}
                      />
                      <span className="tabular-nums">
                        {isEn ? 'Score:' : 'Valutazione:'} {currentRecord.scorePct}%
                      </span>
                    </div>
                    {currentRecord.transcript && (
                      <span className="text-[12px] text-[var(--muted)]">
                        {isEn ? 'Recognized:' : 'Riconosciuto:'}{' '}
                        <span className="font-chinese text-[14px] text-[var(--ink)]">
                          {currentRecord.transcript}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Part 1 char-by-char alignment */}
                  {currentStep.part === 1 && currentRecord.speechEval && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {currentRecord.speechEval.chars.map((c, idx) => (
                        <span
                          key={idx}
                          className={`font-chinese text-[20px] font-bold px-1.5 py-0.5 rounded-[4px] ${
                            c.matched
                              ? 'bg-[var(--forest-green-light)] text-[var(--forest-green)]'
                              : 'bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                          }`}
                        >
                          {c.char}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Part 2 Model Answers */}
              {currentStep.part === 2 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                    {isEn ? 'Model replies' : 'Risposte modello di riferimento'}
                  </div>
                  {currentStep.item.modelAnswers.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="text-[16px] font-bold text-[var(--ink)]">
                          <PinyinText text={m.py} toneColors={toneColors} />
                        </div>
                        {showHanzi && (
                          <div className="font-chinese text-[13px] font-medium text-[var(--muted)]">
                            {m.zh}
                          </div>
                        )}
                        <div className="text-[12px] text-[var(--muted)] mt-0.5">
                          {isEn ? m.en : m.it}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakSingleText(m.zh, 0.88, 'f')}
                        className="h-9 w-9 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] flex items-center justify-center shrink-0 cursor-pointer hover:border-[var(--ink)]"
                        aria-label={isEn ? 'Play model answer' : 'Ascolta risposta modello'}
                      >
                        <Volume2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                  ))}
                  <p className="text-[12px] text-[var(--muted)]">
                    {isEn ? currentStep.item.tipEn : currentStep.item.tipIt}
                  </p>
                </div>
              )}

              {/* Part 3 Rubric + Full Model Answer */}
              {currentStep.part === 3 && (
                <div className="space-y-4">
                  {/* 3-criterion self-assessment rubric */}
                  <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {isEn
                        ? 'Self-assessment rubric (3 HSKK criteria)'
                        : 'Rubrica di autovalutazione (3 criteri HSKK)'}
                    </div>
                    {(
                      [
                        { key: 'relevance' as const, it: 'Pertinenza al tema', en: 'Topic relevance' },
                        { key: 'fluency' as const, it: 'Fluidità e pronuncia', en: 'Fluency & pronunciation' },
                        { key: 'lengthOk' as const, it: 'Completezza (≥ 5 frasi)', en: 'Completeness (≥ 5 sentences)' },
                      ]
                    ).map((crit) => (
                      <div
                        key={crit.key}
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="text-[13px] font-semibold text-[var(--ink)]">
                          {isEn ? crit.en : crit.it}
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() =>
                                setRubric((prev) => ({ ...prev, [crit.key]: n }))
                              }
                              className={`h-8 w-8 rounded-[4px] border text-[12px] font-bold tabular-nums cursor-pointer ${
                                rubric[crit.key] === n
                                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                                  : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)]'
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={handleSavePart3Rubric}
                      className="min-h-[38px] rounded-[5px] bg-[var(--ink)] px-4 py-1.5 text-[12px] font-semibold text-[#FAF7F1] cursor-pointer"
                    >
                      {isEn ? 'Apply rubric score' : 'Applica punteggio rubrica'}
                    </button>
                  </div>

                  {/* Model Answer */}
                  <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                        {isEn ? 'Reference 5-sentence model' : 'Traccia modello (5+ frasi)'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakSingleText(currentStep.item.modelAnswerZh, 0.86, 'f')
                        }
                        className="min-h-[34px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>{isEn ? 'Listen model' : 'Ascolta modello'}</span>
                      </button>
                    </div>
                    <p className="text-[15px] font-bold leading-relaxed text-[var(--ink)]">
                      <PinyinText text={currentStep.item.modelAnswerPy} toneColors={toneColors} />
                    </p>
                    {showHanzi && (
                      <p className="font-chinese text-[13px] leading-relaxed text-[var(--muted)]">
                        {currentStep.item.modelAnswerZh}
                      </p>
                    )}
                    <p className="text-[12px] text-[var(--muted)] leading-relaxed">
                      {isEn ? currentStep.item.modelAnswerEn : currentStep.item.modelAnswerIt}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="min-h-[42px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              {isEn ? 'Previous' : 'Precedente'}
            </button>

            {!isLastStep ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
              >
                <span>{isEn ? 'Next item' : 'Prova successiva'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} />
                <span>{isEn ? 'Finish & View Score' : 'Termina e vedi punteggio'}</span>
              </button>
            )}
          </div>
        </section>

        {/* Right Zone: Contextual Coaching / Part 3 Outline & Connectors */}
        <aside className="lg:col-span-4 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-4">
          {currentStep.part === 3 ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                  {isEn ? 'Guided speaking outline' : 'Scaletta guidata (5 frasi)'}
                </div>
                <button
                  type="button"
                  onClick={() => setShowOutline((v) => !v)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {showOutline ? (
                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                  )}
                  <span>{showOutline ? (isEn ? 'Hide' : 'Nascondi') : isEn ? 'Show' : 'Mostra'}</span>
                </button>
              </div>

              {showOutline && (
                <>
                  <ul className="space-y-2 text-[13px] text-[var(--ink)] leading-relaxed">
                    {(isEn ? currentStep.item.outlineEn : currentStep.item.outlineIt).map(
                      (line, i) => (
                        <li key={i}>{line}</li>
                      )
                    )}
                  </ul>

                  <div className="pt-3 border-t border-[var(--border)] space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {isEn ? 'Useful connectors' : 'Connettivi utili'}
                    </div>
                    <div className="space-y-1.5">
                      {currentStep.item.connectors.map((c, i) => (
                        <div key={i} className="text-[12px]">
                          <span className="font-bold text-[13px] text-[var(--ink)]">
                            <PinyinText text={c.py} toneColors={toneColors} />
                          </span>
                          {showHanzi && (
                            <>
                              {' '}
                              <span className="font-chinese text-[var(--muted)]">({c.zh})</span>
                            </>
                          )}{' '}
                          — <span className="text-[var(--muted)]">{isEn ? c.en : c.it}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)] pb-2 border-b border-[var(--border)]">
                {isEn ? 'HSKK Exam Tips' : 'Consigli esame HSKK'}
              </div>
              <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                {currentStep.part === 1
                  ? isEn
                    ? 'In Part I, focus on clear syllable articulation and tones even if you miss one middle word. Keep steady pacing.'
                    : 'Nella Parte I punta su sillabe chiare e toni netti anche se salti una parola centrale. Mantieni un ritmo regolare.'
                  : isEn
                  ? 'In Part II, a complete 1–2 sentence answer reusing the question verb scores much higher than a single-word reply.'
                  : 'Nella Parte II una frase completa di 1–2 proposizioni che riprende il verbo della domanda vale molto più di una parola secca.'}
              </p>
              <div className="pt-2 border-t border-[var(--border)] text-[12px] text-[var(--muted)] tabular-nums">
                {isEn ? 'Completed so far:' : 'Prove valutate finora:'}{' '}
                <strong className="text-[var(--ink)]">
                  {Object.keys(answers).length}/{steps.length}
                </strong>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
