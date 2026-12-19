import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import type { VocabItem } from '../types';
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

interface PronunciationPracticeProps {
  item: VocabItem;
  toneColors: boolean;
  showPinyin: boolean;
  showHanzi?: boolean;
  onSuccess?: (score: number) => void;
}

export const PronunciationStudio: React.FC<PronunciationPracticeProps> = ({
  item,
  toneColors,
  showPinyin,
  showHanzi = true,
  onSuccess,
}) => {
  const [practiceTarget, setPracticeTarget] = useState<'sentence' | 'word'>('sentence');
  const [status, setStatus] = useState<'idle' | 'listening' | 'result' | 'error'>('idle');
  const [interimText, setInterimText] = useState('');
  const [evalResult, setEvalResult] = useState<SpeechEvalResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognizerRef = useRef<BrowserSpeechRecognition | null>(null);
  const supported = isSpeechRecognitionSupported();

  const targetZh = practiceTarget === 'sentence' ? item.exampleHanzi : item.hanzi;
  const targetPy = practiceTarget === 'sentence' ? item.examplePinyin : item.pinyin;
  const targetIt = practiceTarget === 'sentence' ? item.exampleIt : item.meaning;

  // Reset whenever item or target switches
  useEffect(() => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {
        // Ignore abort cleanup error
      }
      recognizerRef.current = null;
    }
    setStatus('idle');
    setInterimText('');
    setEvalResult(null);
    setErrorMsg(null);
  }, [item.id, practiceTarget]);

  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // Ignore unmount cleanup error
        }
      }
    };
  }, []);

  const stopRecording = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
  };

  const startRecording = () => {
    if (!supported) {
      setStatus('error');
      setErrorMsg(
        'Il tuo browser non supporta il riconoscimento vocale Web Speech API. Usa Chrome, Edge o Safari aggiornato.'
      );
      return;
    }

    stopAudio();
    setErrorMsg(null);
    setEvalResult(null);
    setInterimText('');

    const rec = createMandarinRecognizer();
    if (!rec) return;
    recognizerRef.current = rec;

    let bestTranscript = '';
    let gotFinal = false;

    rec.onstart = () => {
      setStatus('listening');
    };

    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res && res[0]) {
          combined += res[0].transcript;
          if (res.isFinal) gotFinal = true;
        }
      }
      bestTranscript = combined.trim();
      setInterimText(bestTranscript);

      if (gotFinal && bestTranscript) {
        const evaluation = evaluateChineseSpeech(targetZh, bestTranscript);
        setEvalResult(evaluation);
        setStatus('result');
        if (evaluation.score >= 70 && onSuccess) {
          onSuccess(evaluation.score);
        }
      }
    };

    rec.onerror = (event) => {
      setStatus('error');
      setErrorMsg(mapSpeechErrorToItalian(event.error));
      recognizerRef.current = null;
    };

    rec.onend = () => {
      recognizerRef.current = null;
      if (!gotFinal) {
        if (bestTranscript) {
          const evaluation = evaluateChineseSpeech(targetZh, bestTranscript);
          setEvalResult(evaluation);
          setStatus('result');
          if (evaluation.score >= 70 && onSuccess) {
            onSuccess(evaluation.score);
          }
        } else {
          setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
        }
      }
    };

    try {
      rec.start();
    } catch {
      setStatus('error');
      setErrorMsg('Impossibile avviare il microfono. Verifica i permessi del browser e riprova.');
    }
  };

  return (
    <div className="w-full max-w-[760px] flex flex-col items-center gap-4">
      {/* Mode toggle: Full Example Sentence vs Single Word */}
      <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-1">
        <button
          type="button"
          onClick={() => setPracticeTarget('sentence')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            practiceTarget === 'sentence'
              ? 'bg-[var(--slate-teal)] text-white'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          Frase d’esempio completa
        </button>
        <button
          type="button"
          onClick={() => setPracticeTarget('word')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            practiceTarget === 'word'
              ? 'bg-[var(--slate-teal)] text-white'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          Solo parola chiave
        </button>
      </div>

      {/* Prompt Card (Pinyin First + Hanzi + Italian) */}
      <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-cream)] p-5 sm:p-6 text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
          Ascolta il modello e poi pronuncia ad alta voce in mandarino (zh-CN)
        </p>

        {(showPinyin || !showHanzi) && (
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
            <PinyinText text={targetPy} toneColors={toneColors} />
          </div>
        )}

        {showHanzi && (
          <div className="hanzi-text mt-1 text-base font-medium text-[var(--muted)]">{targetZh}</div>
        )}
        <div className="mt-1 text-sm italic text-[var(--muted)]">{targetIt}</div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => speakSingleText(targetZh, 0.92)}
            className="btn-audio"
          >
            <Volume2 className="h-4 w-4" />
            <span>Ascolta modello</span>
          </button>
          <button
            type="button"
            onClick={() => speakSingleText(targetZh, 0.66)}
            className="btn-audio-slow"
          >
            <span>Lento (0.7x)</span>
          </button>
        </div>
      </div>

      {/* Microphone Control Stage */}
      {!supported ? (
        <div className="w-full rounded-xl border border-[#EBD6B3] bg-[var(--gold-light)] p-4 text-center text-xs font-semibold text-[#6B4409]">
          Il riconoscimento vocale del browser non è disponibile su questo dispositivo/browser. Apri
          l’app con <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> o{' '}
          <strong>Safari</strong> per usare il microfono in mandarino.
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 w-full">
          <button
            type="button"
            onClick={status === 'listening' ? stopRecording : startRecording}
            className={`px-7 py-3.5 rounded-2xl font-extrabold text-sm transition cursor-pointer inline-flex items-center gap-2.5 shadow-md ${
              status === 'listening'
                ? 'bg-[var(--hsk-red)] text-white hover:bg-[var(--hsk-red-dark)]'
                : 'bg-[var(--slate-teal)] text-white hover:bg-[var(--slate-teal-dark)]'
            }`}
          >
            {status === 'listening' ? (
              <>
                <MicOff className="h-5 w-5" />
                <span>In ascolto… Clicca per fermare</span>
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                <span>{evalResult ? 'Riprova con il Microfono' : 'Premi e Pronuncia in Cinese'}</span>
              </>
            )}
          </button>

          {status === 'listening' && (
            <div className="text-xs font-bold text-[var(--hsk-red-dark)]">
              {interimText ? `Rilevato finora: “${interimText}”` : 'Parla chiaramente in mandarino…'}
            </div>
          )}

          {status === 'error' && errorMsg && (
            <div className="w-full rounded-xl border border-[#FCA5A5] bg-[var(--hsk-red-light)] p-3.5 text-xs font-semibold text-[var(--hsk-red-dark)] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {status === 'result' && evalResult && (
            <div
              className={`w-full rounded-2xl border p-4 sm:p-5 ${
                evalResult.tier === 'excellent'
                  ? 'border-[#86EFAC] bg-[var(--forest-green-light)]'
                  : evalResult.tier === 'good'
                  ? 'border-[#EBD6B3] bg-[var(--gold-light)]'
                  : 'border-[#FCA5A5] bg-[var(--hsk-red-light)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {evalResult.tier === 'excellent' ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)]" />
                  ) : (
                    <RotateCcw className="h-4 w-4 text-[var(--hsk-red)]" />
                  )}
                  <span className="text-sm font-extrabold text-[var(--ink)]">
                    {evalResult.label}
                  </span>
                </div>
                <span className="text-base font-extrabold tabular-nums text-[var(--ink)]">
                  Corrispondenza: {evalResult.score}%
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[var(--ink)]">{evalResult.feedback}</p>

              <div className="mt-3 rounded-xl border border-[var(--border)] bg-white p-3 text-left">
                <div className="text-[11px] font-bold text-[var(--muted)]">
                  Riconosciuto dal microfono:{' '}
                  <span className="hanzi-text font-extrabold text-[var(--ink)]">
                    {evalResult.transcript || '—'}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--muted)] mr-1">
                    Confronto caratteri:
                  </span>
                  {evalResult.chars.map((c, idx) => (
                    <span
                      key={idx}
                      className={`hanzi-text inline-flex items-center justify-center rounded-md px-2 py-0.5 text-sm font-extrabold border ${
                        c.matched
                          ? 'border-[#86EFAC] bg-[var(--forest-green-light)] text-[#065F46]'
                          : 'border-[#FCA5A5] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
                      }`}
                      title={c.matched ? 'Riconosciuto correttamente' : 'Non riconosciuto'}
                    >
                      {c.char}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface InlinePronunciationButtonProps {
  targetZh: string;
  isPro: boolean;
  onRequirePro: () => void;
}

export const InlinePronunciationChecker: React.FC<InlinePronunciationButtonProps> = ({
  targetZh,
  isPro,
  onRequirePro,
}) => {
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<SpeechEvalResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    setResult(null);
    setErr(null);
    setListening(false);
    return () => {
      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, [targetZh]);

  const handleClick = () => {
    if (!isPro) {
      onRequirePro();
      return;
    }
    if (listening && recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // Ignore
      }
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setErr('Microfono zh-CN non supportato su questo browser (usa Chrome/Edge/Safari).');
      return;
    }
    stopAudio();
    setErr(null);
    setResult(null);
    const rec = createMandarinRecognizer();
    if (!rec) return;
    recRef.current = rec;
    let transcript = '';

    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      let text = '';
      for (let i = 0; i < e.results.length; i += 1) {
        if (e.results[i]?.[0]) text += e.results[i][0].transcript;
      }
      transcript = text.trim();
    };
    rec.onerror = (e) => {
      setListening(false);
      setErr(mapSpeechErrorToItalian(e.error));
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (transcript) {
        setResult(evaluateChineseSpeech(targetZh, transcript));
      }
    };
    try {
      rec.start();
    } catch {
      setListening(false);
      setErr('Errore avvio microfono.');
    }
  };

  return (
    <div className="mt-2.5 flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 border ${
          listening
            ? 'border-[var(--hsk-red)] bg-[var(--hsk-red)] text-white'
            : isPro
            ? 'border-[var(--slate-teal)] bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white'
            : 'border-[#E8D2AC] bg-[var(--gold-light)] text-[#7C4F0E] hover:border-[var(--gold)]'
        }`}
      >
        {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
        <span>
          {listening
            ? 'In ascolto… parla ora'
            : isPro
            ? 'Prova a pronunciarlo al microfono'
            : 'Prova pronuncia (Pro)'}
        </span>
      </button>

      {err && <div className="text-[11px] font-bold text-[var(--hsk-red-dark)]">{err}</div>}

      {result && (
        <div
          className={`text-xs font-extrabold tabular-nums ${
            result.tier === 'excellent'
              ? 'text-[var(--forest-green)]'
              : result.tier === 'good'
              ? 'text-[var(--gold)]'
              : 'text-[var(--hsk-red)]'
          }`}
        >
          {result.label} ({result.score}%) — Riconosciuto: {result.transcript}
        </div>
      )}
    </div>
  );
};
