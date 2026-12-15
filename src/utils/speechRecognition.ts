export interface SpeechEvalChar {
  char: string;
  matched: boolean;
}

export interface SpeechEvalResult {
  transcript: string;
  score: number;
  tier: 'excellent' | 'good' | 'retry';
  label: string;
  feedback: string;
  chars: SpeechEvalChar[];
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function createMandarinRecognizer(): BrowserSpeechRecognition | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'zh-CN';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  return rec;
}

export function mapSpeechErrorToItalian(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Permesso microfono negato. Abilita l’accesso al microfono nelle impostazioni del browser e riprova.';
    case 'no-speech':
      return 'Nessuna voce rilevata. Avvicinati al microfono e pronuncia chiaramente la frase in cinese.';
    case 'audio-capture':
      return 'Nessun microfono disponibile su questo dispositivo.';
    case 'network':
      return 'Errore di rete del servizio di riconoscimento vocale del browser. Riprova tra poco.';
    case 'aborted':
      return 'Registrazione interrotta.';
    default:
      return 'Impossibile completare il riconoscimento vocale. Riprova parlando leggermente più lentamente.';
  }
}

function normalizeChinese(text: string): string {
  return text
    .replace(/[^\u4e00-\u9fff0-9]/g, '')
    .replace(/０/g, '0')
    .replace(/１/g, '1')
    .replace(/２/g, '2')
    .replace(/３/g, '3')
    .replace(/４/g, '4')
    .replace(/５/g, '5')
    .replace(/６/g, '6')
    .replace(/７/g, '7')
    .replace(/８/g, '8')
    .replace(/９/g, '9')
    .trim();
}

/**
 * Evaluates spoken Mandarin transcript against target Chinese string.
 * Computes matched character ratio via greedy subsequence alignment + bag overlap
 * so minor punctuation/homophone noise still yields helpful didactic feedback.
 */
export function evaluateChineseSpeech(
  targetZh: string,
  spokenTranscript: string
): SpeechEvalResult {
  const cleanTarget = normalizeChinese(targetZh);
  const cleanSpoken = normalizeChinese(spokenTranscript);

  if (!cleanTarget) {
    return {
      transcript: spokenTranscript,
      score: 0,
      tier: 'retry',
      label: 'Nessun testo di riferimento',
      feedback: 'Seleziona una frase valida e riprova.',
      chars: [],
    };
  }

  const spokenPool = cleanSpoken.split('');
  const used = new Array<boolean>(spokenPool.length).fill(false);

  const chars: SpeechEvalChar[] = cleanTarget.split('').map((ch) => {
    const idx = spokenPool.findIndex((s, i) => !used[i] && s === ch);
    if (idx !== -1) {
      used[idx] = true;
      return { char: ch, matched: true };
    }
    return { char: ch, matched: false };
  });

  const matchedCount = chars.filter((c) => c.matched).length;
  const lengthPenalty =
    cleanSpoken.length > cleanTarget.length + 3
      ? Math.min(20, (cleanSpoken.length - cleanTarget.length - 2) * 5)
      : 0;
  const rawPct = Math.round((matchedCount / cleanTarget.length) * 100);
  const score = Math.max(0, Math.min(100, rawPct - lengthPenalty));

  if (score >= 85) {
    return {
      transcript: spokenTranscript,
      score,
      tier: 'excellent',
      label: 'Ottima pronuncia',
      feedback: 'Chiaro e ben riconosciuto in mandarino. Ottimo controllo di sillabe e toni!',
      chars,
    };
  }
  if (score >= 55) {
    return {
      transcript: spokenTranscript,
      score,
      tier: 'good',
      label: 'Quasi esatto',
      feedback:
        'Buona base! Riascolta la versione lenta (0.7x) e presta attenzione ai caratteri evidenziati.',
      chars,
    };
  }
  return {
    transcript: spokenTranscript,
    score,
    tier: 'retry',
    label: 'Riprova più lentamente',
    feedback:
      'Il riconoscitore ha faticato a cogliere alcune sillabe o toni. Ascolta l’audio lento e ripeti scandendo bene.',
    chars,
  };
}
