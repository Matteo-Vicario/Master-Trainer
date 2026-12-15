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

let zhVoices: SpeechSynthesisVoice[] = [];
let speechSessionToken = 0;
let pendingTimerId: number | null = null;
const externalStoppers = new Set<() => void>();

export function registerExternalAudioStopper(stopper: () => void): () => void {
  externalStoppers.add(stopper);
  return () => {
    externalStoppers.delete(stopper);
  };
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const list = window.speechSynthesis.getVoices();
  const cn = list.filter((v) => /^zh[-_]?cn/i.test(v.lang));
  const anyZh = list.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  zhVoices = cn.length > 0 ? cn : anyZh;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function stopAudio(onEnd?: () => void, skipExternal = false) {
  speechSessionToken += 1;
  if (pendingTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingTimerId);
    pendingTimerId = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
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

  const femaleVoice =
    zhVoices.find((v) => /xiaoxiao|ting-ting|tingting|meijia|huihui|hanhan|female|google/i.test(v.name)) ||
    zhVoices[0];
  const maleVoice = zhVoices.find((v) => /yunxi|yunjian|yunyang|kangkang|yunjie|male/i.test(v.name));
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

const ZH_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

function numberToZh(n: number): string {
  if (n <= 0 || n >= 100) return String(n);
  if (n < 10) return ZH_DIGITS[n];
  if (n === 10) return '十';
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? '' : ZH_DIGITS[tens]}十${ones === 0 ? '' : ZH_DIGITS[ones]}`;
}

export function speakSingleText(text: string, rate = 0.9, role: 'n' | 'f' | 'm' = 'n') {
  stopAudio();
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  const cleaned = text.split('/')[0].replace(/[，。？！（）★]/g, ' ').trim();
  if (!cleaned) return;
  const utt = new SpeechSynthesisUtterance(cleaned);
  utt.lang = 'zh-CN';
  const vp = getVoiceForRole(role);
  if (vp.voice) utt.voice = vp.voice;
  utt.pitch = vp.pitch;
  utt.rate = Math.max(0.55, Math.min(1.2, rate * vp.rateFactor));
  window.speechSynthesis.speak(utt);
}

/**
 * Replicates the official HSK 3.0 listening recording architecture:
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
  stopAudio();
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !segments || segments.length === 0) {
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
        // Official HSK 3.0 Parts 1 & 2: Pass 1 Male -> Pass 2 Female
        resolvedRole = r % 2 === 0 ? 'm' : 'f';
        stepLabel = resolvedRole === 'm' ? `${passNum}/${repeatCount} · 男` : `${passNum}/${repeatCount} · 女`;
      } else if (isPassagePlusQuestion) {
        // Official HSK 3.0 Part 4: Pass 1 Male + Announcer Q -> Pass 2 Female + Announcer Q
        if (sIdx === 0) {
          resolvedRole = r % 2 === 0 ? 'm' : 'f';
          stepLabel = resolvedRole === 'm' ? `${passNum}/${repeatCount} · 男` : `${passNum}/${repeatCount} · 女`;
        } else {
          resolvedRole = 'n';
          stepLabel = `${passNum}/${repeatCount} · 问`;
        }
      } else {
        // Multi-speaker dialogue (HSK 1 L3, HSK 2 L2-L4)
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

    const utt = new SpeechSynthesisUtterance(cur.text);
    utt.lang = 'zh-CN';
    const vp = getVoiceForRole(cur.role);
    if (vp.voice) utt.voice = vp.voice;
    utt.pitch = vp.pitch;
    utt.rate = Math.max(0.54, Math.min(1.2, studioBaseRate * vp.rateFactor));
    utt.onend = () => {
      if (token !== speechSessionToken) return;
      if (cur.pauseAfter > 0) {
        pendingTimerId = window.setTimeout(() => {
          pendingTimerId = null;
          nextStep();
        }, cur.pauseAfter);
      } else {
        nextStep();
      }
    };
    utt.onerror = () => {
      finish();
    };
    window.speechSynthesis.speak(utt);
  }

  nextStep();
}
