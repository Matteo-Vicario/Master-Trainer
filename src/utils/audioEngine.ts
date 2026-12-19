import type { SpeechSegment } from '../types';

export interface ListeningPhase {
  stepLabel: string;
  pass: number;
  totalPasses: number;
  role: 'n' | 'f' | 'm';
}

export interface ExamAudioOptions {
  questionNum?: number;
  subPart?: string;
  onPhaseChange?: (phase: ListeningPhase | null) => void;
}

export interface MandarinVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

let zhVoices: SpeechSynthesisVoice[] = [];
let preferredVoiceUri = '';
let voicesChecked = false;
let nativeSpeechBroken = false;
let speechSessionToken = 0;
let pendingTimerId: number | null = null;
let watchdogTimerId: number | null = null;
// Keep a strong reference to active SpeechSynthesisUtterance to prevent Chrome/Safari GC bug
let activeUtterance: SpeechSynthesisUtterance | null = null;
const voiceChangeListeners = new Set<() => void>();

// Single reusable HTMLAudioElement for reliable iOS/Android multi-step playback
let sharedAudioEl: HTMLAudioElement | null = null;
let audioUnlocked = false;
const externalStoppers = new Set<() => void>();

// Tiny silent WAV data URI used to unlock mobile audio elements on first tap
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioEl) {
    const el = new Audio();
    el.preload = 'auto';
    el.setAttribute('playsinline', 'true');
    sharedAudioEl = el;
  }
  return sharedAudioEl;
}

function unlockMobileAudio() {
  if (audioUnlocked) return;
  const el = getSharedAudio();
  if (!el) return;
  audioUnlocked = true;
  try {
    if (el.paused && !el.src) {
      el.src = SILENT_WAV_DATA_URI;
      el.volume = 0.01;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          el.pause();
          el.volume = 1;
          el.removeAttribute('src');
        }).catch(() => {
          el.volume = 1;
          audioUnlocked = false;
        });
      }
    }
  } catch {
    el.volume = 1;
    audioUnlocked = false;
  }
}

if (typeof window !== 'undefined') {
  const onFirstGesture = () => {
    unlockMobileAudio();
    if (audioUnlocked) {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('click', onFirstGesture);
    }
  };
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('touchstart', onFirstGesture, { passive: true });
  window.addEventListener('click', onFirstGesture, { passive: true });
}

export function registerExternalAudioStopper(stopper: () => void): () => void {
  externalStoppers.add(stopper);
  return () => {
    externalStoppers.delete(stopper);
  };
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) voicesChecked = true;
    const cn = list.filter((v) => /^zh[-_]?cn/i.test(v.lang) || /^cmn[-_]?hans/i.test(v.lang));
    const anyZh = list.filter((v) => /^(zh|cmn)/i.test(v.lang));
    zhVoices = cn.length > 0 ? cn : anyZh;
  } catch {
    zhVoices = [];
  }
  voiceChangeListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function getAvailableMandarinVoices(): MandarinVoiceOption[] {
  if (zhVoices.length === 0) {
    loadVoices();
  }
  const seen = new Set<string>();
  const out: MandarinVoiceOption[] = [];
  for (const v of zhVoices) {
    const uri = v.voiceURI || v.name;
    if (seen.has(uri)) continue;
    seen.add(uri);
    out.push({
      voiceURI: uri,
      name: v.name,
      lang: v.lang,
      localService: Boolean(v.localService),
    });
  }
  return out;
}

export function setPreferredVoiceUri(uri: string): void {
  preferredVoiceUri = typeof uri === 'string' ? uri.trim() : '';
  nativeSpeechBroken = false;
}

export function getPreferredVoiceUri(): string {
  return preferredVoiceUri;
}

export function subscribeVoicesChanged(cb: () => void): () => void {
  voiceChangeListeners.add(cb);
  return () => {
    voiceChangeListeners.delete(cb);
  };
}

export function testMandarinVoice(uri?: string, rate = 0.95): void {
  if (typeof uri === 'string') {
    preferredVoiceUri = uri.trim();
  }
  nativeSpeechBroken = false;
  speakSingleText('你好，欢迎来到汉语水平考试练习！', rate, 'f');
}

function clearTimers() {
  if (typeof window === 'undefined') return;
  if (pendingTimerId !== null) {
    window.clearTimeout(pendingTimerId);
    pendingTimerId = null;
  }
  if (watchdogTimerId !== null) {
    window.clearTimeout(watchdogTimerId);
    watchdogTimerId = null;
  }
}

function stopSharedHtmlAudio() {
  if (!sharedAudioEl) return;
  try {
    sharedAudioEl.onended = null;
    sharedAudioEl.onerror = null;
    sharedAudioEl.onplay = null;
    if (!sharedAudioEl.paused) {
      sharedAudioEl.pause();
    }
    sharedAudioEl.currentTime = 0;
  } catch {
    // ignore HTMLAudioElement reset errors
  }
}

export function stopAudio(onEnd?: () => void, skipExternal = false) {
  speechSessionToken += 1;
  clearTimers();
  activeUtterance = null;
  stopSharedHtmlAudio();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore speechSynthesis cancel errors
    }
  }
  if (!skipExternal) {
    externalStoppers.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore external audio stopper errors
      }
    });
  }
  if (onEnd) onEnd();
}

function hasUsableNativeChineseSpeech(): boolean {
  if (nativeSpeechBroken) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  if (zhVoices.length === 0) {
    loadVoices();
  }
  // If browser has reported voices and none are Chinese (common on Android/Samsung & Windows EU),
  // immediately use the universal Mandarin MP3 fallback instead of failing silently.
  if (zhVoices.length === 0) return false;
  return voicesChecked || zhVoices.length > 0;
}

function getVoiceForRole(
  role: 'n' | 'f' | 'm'
): { voice: SpeechSynthesisVoice | null; pitch: number; rateFactor: number } {
  if (zhVoices.length === 0) {
    loadVoices();
  }
  if (zhVoices.length === 0) {
    return {
      voice: null,
      pitch: role === 'm' ? 0.8 : role === 'f' ? 1.14 : 0.98,
      rateFactor: role === 'n' ? 0.96 : 1,
    };
  }

  if (preferredVoiceUri) {
    const pinned = zhVoices.find(
      (v) => v.voiceURI === preferredVoiceUri || v.name === preferredVoiceUri
    );
    if (pinned) {
      return {
        voice: pinned,
        pitch: role === 'm' ? 0.88 : role === 'f' ? 1.03 : 0.98,
        rateFactor: role === 'n' ? 0.96 : 1.0,
      };
    }
  }

  const femaleVoice =
    zhVoices.find((v) =>
      /xiaoxiao|ting-ting|tingting|meijia|huihui|hanhan|female|google/i.test(v.name)
    ) || zhVoices[0];
  const maleVoice = zhVoices.find((v) =>
    /yunxi|yunjian|yunyang|kangkang|yunjie|male/i.test(v.name)
  );
  const narratorVoice =
    zhVoices.find(
      (v) =>
        v.name !== femaleVoice?.name &&
        v.name !== maleVoice?.name &&
        /xiaoyi|xiaochen|yaoyao|ting-ting|google|female/i.test(v.name)
    ) || femaleVoice;

  if (role === 'm') {
    return maleVoice
      ? { voice: maleVoice, pitch: 0.95, rateFactor: 0.99 }
      : { voice: femaleVoice, pitch: 0.78, rateFactor: 0.97 };
  }
  if (role === 'n') {
    return {
      voice: narratorVoice,
      pitch: narratorVoice === femaleVoice ? 0.97 : 1.0,
      rateFactor: 0.95,
    };
  }
  return {
    voice: femaleVoice,
    pitch: maleVoice ? 1.04 : 1.15,
    rateFactor: 1.0,
  };
}

function buildFallbackTtsUrls(text: string): string[] {
  const encoded = encodeURIComponent(text);
  const urls = [
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=${encoded}`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=${encoded}`,
  ];
  // Youdao works great for short words/phrases without punctuation
  if (text.length <= 14 && !/[，。？！；：、]/.test(text)) {
    urls.push(`https://dict.youdao.com/dictvoice?audio=${encoded}&le=zh`);
  }
  return urls;
}

function splitLongTextForTts(text: string, maxLen = 140): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return [trimmed];
  const parts = trimmed.split(/(?<=[。？！；，])/);
  const chunks: string[] = [];
  let acc = '';
  for (const part of parts) {
    if ((acc + part).length > maxLen && acc) {
      chunks.push(acc.trim());
      acc = part;
    } else {
      acc += part;
    }
  }
  if (acc.trim()) chunks.push(acc.trim());
  return chunks.length > 0 ? chunks : [trimmed];
}

function playViaHtmlAudio(
  text: string,
  rate: number,
  token: number,
  onDone: () => void,
  onError: () => void
) {
  const el = getSharedAudio();
  if (!el) {
    onError();
    return;
  }

  const chunks = splitLongTextForTts(text);
  let chunkIdx = 0;

  const playChunk = () => {
    if (token !== speechSessionToken) return;
    if (chunkIdx >= chunks.length) {
      onDone();
      return;
    }
    const chunkText = chunks[chunkIdx++];
    const urls = buildFallbackTtsUrls(chunkText);
    let urlIdx = 0;

    const tryNextUrl = () => {
      if (token !== speechSessionToken) return;
      if (urlIdx >= urls.length) {
        onError();
        return;
      }
      const nextUrl = urls[urlIdx++];
      stopSharedHtmlAudio();
      el.volume = 1;
      el.src = nextUrl;
      const safeRate = Math.max(0.65, Math.min(1.25, rate));
      el.playbackRate = safeRate;
      if ('preservesPitch' in el) {
        (el as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
      }

      el.onended = () => {
        if (token !== speechSessionToken) return;
        playChunk();
      };

      el.onerror = () => {
        if (token !== speechSessionToken) return;
        tryNextUrl();
      };

      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (token !== speechSessionToken) return;
          const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: string }).name) : '';
          if (name === 'NotAllowedError') {
            // Browser blocked unprompted autoplay before first user tap — fail cleanly without looping URLs
            onError();
            return;
          }
          tryNextUrl();
        });
      }
    };

    tryNextUrl();
  };

  playChunk();
}

function speakStepWithFallback(
  text: string,
  role: 'n' | 'f' | 'm',
  rate: number,
  token: number,
  onDone: () => void,
  onFail: () => void
) {
  if (token !== speechSessionToken) return;

  const fallbackToHtmlAudio = () => {
    if (token !== speechSessionToken) return;
    playViaHtmlAudio(text, rate, token, onDone, onFail);
  };

  if (!hasUsableNativeChineseSpeech()) {
    fallbackToHtmlAudio();
    return;
  }

  try {
    const synth = window.speechSynthesis;
    if (synth.paused) {
      synth.resume();
    }

    const utt = new SpeechSynthesisUtterance(text);
    activeUtterance = utt;
    utt.lang = 'zh-CN';
    const vp = getVoiceForRole(role);
    if (vp.voice) utt.voice = vp.voice;
    utt.pitch = vp.pitch;
    utt.rate = Math.max(0.55, Math.min(1.2, rate * vp.rateFactor));

    let started = false;
    let settled = false;

    const clearWatchdog = () => {
      if (watchdogTimerId !== null) {
        window.clearTimeout(watchdogTimerId);
        watchdogTimerId = null;
      }
    };

    utt.onstart = () => {
      started = true;
      clearWatchdog();
    };

    utt.onend = () => {
      if (settled || token !== speechSessionToken) return;
      settled = true;
      clearWatchdog();
      if (activeUtterance === utt) activeUtterance = null;
      onDone();
    };

    utt.onerror = (ev) => {
      if (settled || token !== speechSessionToken) return;
      settled = true;
      clearWatchdog();
      if (activeUtterance === utt) activeUtterance = null;
      const errCode = ev && 'error' in ev ? String(ev.error) : '';
      if (errCode === 'canceled' || errCode === 'interrupted') {
        onFail();
        return;
      }
      // Native TTS failed (missing zh-CN voice pack or device bug) -> switch permanently to HTML5 MP3
      nativeSpeechBroken = true;
      fallbackToHtmlAudio();
    };

    // Watchdog: if Android/Samsung Chrome silently hangs without firing onstart within 1.2s, switch to MP3
    clearWatchdog();
    watchdogTimerId = window.setTimeout(() => {
      watchdogTimerId = null;
      if (!started && !settled && token === speechSessionToken) {
        settled = true;
        activeUtterance = null;
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        nativeSpeechBroken = true;
        fallbackToHtmlAudio();
      }
    }, 1200);

    synth.speak(utt);
  } catch {
    nativeSpeechBroken = true;
    fallbackToHtmlAudio();
  }
}

const ZH_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

function numberToZh(n: number): string {
  if (n <= 0 || n >= 100) return String(n);
  if (n < 10) return ZH_DIGITS[n];
  if (n === 10) return '十';
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? '' : ZH_DIGITS[tens]}十${ones === 0 ? '' : ZH_DIGITS[ones]}`;
}

export function speakSingleText(
  text: string,
  rate = 0.9,
  role: 'n' | 'f' | 'm' = 'n',
  onDone?: () => void
) {
  const wasSpeakingNative =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending);

  stopAudio();
  if (typeof window === 'undefined' || !text) {
    onDone?.();
    return;
  }

  const cleaned = text.split('/')[0].replace(/[，。？！（）★]/g, ' ').trim();
  if (!cleaned) {
    onDone?.();
    return;
  }

  const token = ++speechSessionToken;
  let finished = false;
  const finishOnce = () => {
    if (finished || token !== speechSessionToken) return;
    finished = true;
    onDone?.();
  };

  const run = () => {
    if (token !== speechSessionToken) return;
    speakStepWithFallback(cleaned, role, rate, token, finishOnce, finishOnce);
  };

  // Avoid Chrome/Safari bug where cancel() right before speak() silences the new utterance
  if (wasSpeakingNative && hasUsableNativeChineseSpeech()) {
    pendingTimerId = window.setTimeout(() => {
      pendingTimerId = null;
      run();
    }, 65);
  } else {
    run();
  }
}

/**
 * Speaks an Italian or English meaning cue locally via Web Speech Synthesis for Hands-Free review.
 * Gracefully falls back to a timed callback if the device lacks SpeechSynthesis or hangs.
 */
export function speakCueText(
  text: string,
  lang: 'it' | 'en',
  rate = 1.0,
  onDone?: () => void
) {
  stopAudio();
  if (typeof window === 'undefined' || !text.trim()) {
    onDone?.();
    return;
  }

  const cleaned = text.replace(/[()[\]]/g, '').trim();
  const token = ++speechSessionToken;
  let finished = false;
  const finishOnce = () => {
    if (finished || token !== speechSessionToken) return;
    finished = true;
    clearTimers();
    onDone?.();
  };

  if (!window.speechSynthesis) {
    pendingTimerId = window.setTimeout(finishOnce, 1200);
    return;
  }

  try {
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();

    const voices = synth.getVoices();
    const targetPrefix = lang === 'en' ? 'en' : 'it';
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(`${targetPrefix}-`)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ||
      null;

    const utt = new SpeechSynthesisUtterance(cleaned);
    activeUtterance = utt;
    utt.lang = lang === 'en' ? 'en-US' : 'it-IT';
    if (matchedVoice) utt.voice = matchedVoice;
    utt.rate = Math.max(0.75, Math.min(1.25, rate));

    let started = false;
    utt.onstart = () => {
      started = true;
      if (watchdogTimerId !== null) {
        window.clearTimeout(watchdogTimerId);
        watchdogTimerId = null;
      }
    };
    utt.onend = () => {
      if (activeUtterance === utt) activeUtterance = null;
      finishOnce();
    };
    utt.onerror = () => {
      if (activeUtterance === utt) activeUtterance = null;
      finishOnce();
    };

    watchdogTimerId = window.setTimeout(() => {
      watchdogTimerId = null;
      if (!started && !finished && token === speechSessionToken) {
        activeUtterance = null;
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        finishOnce();
      }
    }, 1800);

    synth.speak(utt);
  } catch {
    pendingTimerId = window.setTimeout(finishOnce, 1100);
  }
}

/**
 * Replicates the official HSK 3.0 listening recording architecture with cross-device fallback:
 * - Uses native zh-CN SpeechSynthesis when available, with automatic seamless fallback to
 *   HTML5 Mandarin MP3 TTS on devices without Chinese voice packs (Android/Samsung/iOS/Windows)
 * - Calm studio pacing (~0.82x at 1.0x user speed)
 * - Question number lead-in ("第一题"...) on full 2x exam playback
 * - Male -> Female pass alternation on single-speaker items & Part 4 passages
 * - Dedicated Narrator voice for question announcements & comprehension questions
 * - Authentic inter-speaker (~640ms), pre-question (~860ms), and inter-pass (~1450ms) pauses
 */
export function playExamListening2x(
  segments: SpeechSegment[] | undefined,
  rate = 0.92,
  repeatCount = 2,
  onSpeakingChange?: (speaking: boolean) => void,
  options?: ExamAudioOptions
) {
  const wasSpeakingNative =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending);

  stopAudio();
  if (typeof window === 'undefined' || !segments || segments.length === 0) {
    onSpeakingChange?.(false);
    options?.onPhaseChange?.(null);
    return;
  }

  const token = ++speechSessionToken;
  onSpeakingChange?.(true);

  const studioBaseRate = Math.max(0.56, Math.min(1.18, rate * 0.89));
  const isSingleSpeaker = segments.length === 1;
  const isPassagePlusQuestion =
    segments.length === 2 &&
    (options?.subPart === 'L4' || segments[1].role === 'n');

  interface QueueStep {
    text: string;
    role: 'n' | 'f' | 'm';
    pauseAfter: number;
    phase: ListeningPhase;
  }

  const queue: QueueStep[] = [];

  if (repeatCount >= 2 && options?.questionNum && options.questionNum > 0) {
    queue.push({
      text: `第${numberToZh(options.questionNum)}题`,
      role: 'n',
      pauseAfter: 650,
      phase: {
        stepLabel: `第 ${options.questionNum} 题`,
        pass: 1,
        totalPasses: repeatCount,
        role: 'n',
      },
    });
  }

  for (let r = 0; r < repeatCount; r += 1) {
    const passNum = r + 1;
    const isLastPass = r === repeatCount - 1;

    segments.forEach((seg, sIdx) => {
      const isLastSeg = sIdx === segments.length - 1;
      const nextSeg = segments[sIdx + 1];

      let resolvedRole: 'n' | 'f' | 'm' = seg.role;
      let stepLabel = `${passNum}/${repeatCount}`;

      if (isSingleSpeaker) {
        resolvedRole = r % 2 === 0 ? 'm' : 'f';
        stepLabel =
          resolvedRole === 'm' ? `${passNum}/${repeatCount} · 男` : `${passNum}/${repeatCount} · 女`;
      } else if (isPassagePlusQuestion) {
        if (sIdx === 0) {
          resolvedRole = r % 2 === 0 ? 'm' : 'f';
          stepLabel =
            resolvedRole === 'm'
              ? `${passNum}/${repeatCount} · 男`
              : `${passNum}/${repeatCount} · 女`;
        } else {
          resolvedRole = 'n';
          stepLabel = `${passNum}/${repeatCount} · 问`;
        }
      } else {
        resolvedRole = seg.role;
        stepLabel =
          resolvedRole === 'n'
            ? `${passNum}/${repeatCount} · 问`
            : resolvedRole === 'm'
            ? `${passNum}/${repeatCount} · 男`
            : `${passNum}/${repeatCount} · 女`;
      }

      let pauseAfter = 0;
      if (isLastSeg) {
        pauseAfter = isLastPass ? 0 : 1450;
      } else if (isPassagePlusQuestion || nextSeg?.role === 'n') {
        pauseAfter = 860;
      } else {
        pauseAfter = 620;
      }

      queue.push({
        text: seg.text,
        role: resolvedRole,
        pauseAfter,
        phase: {
          stepLabel,
          pass: passNum,
          totalPasses: repeatCount,
          role: resolvedRole,
        },
      });
    });
  }

  let step = 0;
  function finish() {
    if (token !== speechSessionToken) return;
    onSpeakingChange?.(false);
    options?.onPhaseChange?.(null);
  }

  function nextStep() {
    if (token !== speechSessionToken || step >= queue.length) {
      finish();
      return;
    }
    const cur = queue[step++];
    options?.onPhaseChange?.(cur.phase);

    speakStepWithFallback(
      cur.text,
      cur.role,
      studioBaseRate,
      token,
      () => {
        if (token !== speechSessionToken) return;
        if (cur.pauseAfter > 0) {
          pendingTimerId = window.setTimeout(() => {
            pendingTimerId = null;
            nextStep();
          }, cur.pauseAfter);
        } else {
          nextStep();
        }
      },
      finish
    );
  }

  if (wasSpeakingNative && hasUsableNativeChineseSpeech()) {
    pendingTimerId = window.setTimeout(() => {
      pendingTimerId = null;
      nextStep();
    }, 65);
  } else {
    nextStep();
  }
}
