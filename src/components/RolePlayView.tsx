import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  HskLevel,
  RolePlayChoice,
  RolePlayScenario,
} from '../types';
import { ROLEPLAY_SCENARIOS } from '../data/rolePlayData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import {
  type BrowserSpeechRecognition,
  createMandarinRecognizer,
  evaluateChineseSpeech,
  isSpeechRecognitionSupported,
  mapSpeechErrorToItalian,
} from '../utils/speechRecognition';
import { PinyinText } from '../utils/toneColor';

interface RolePlayViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  completedRolePlayIds: string[];
  onCompleteScenario: (scenarioId: string) => void;
  onBack: () => void;
}

interface DialogueHistoryEntry {
  speaker: 'npc' | 'user';
  roleLabel: string;
  zh: string;
  py: string;
  translation: string;
  feedbackNote?: string;
  speechScore?: number;
}

export const RolePlayView: React.FC<RolePlayViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  completedRolePlayIds,
  onCompleteScenario,
  onBack,
}) => {
  const isEn = lang === 'en';
  const speechSupported = isSpeechRecognitionSupported();
  const completedSet = useMemo(() => new Set(completedRolePlayIds), [completedRolePlayIds]);

  const [levelFilter, setLevelFilter] = useState<'all' | HskLevel>('all');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState<string>('');
  const [history, setHistory] = useState<DialogueHistoryEntry[]>([]);
  const [blindNpcText, setBlindNpcText] = useState(false);
  const [revealCurrentNpc, setRevealCurrentNpc] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [micHint, setMicHint] = useState<string | null>(null);

  const recognizerRef = useRef<BrowserSpeechRecognition | null>(null);

  const scenarios = useMemo(
    () =>
      levelFilter === 'all'
        ? ROLEPLAY_SCENARIOS
        : ROLEPLAY_SCENARIOS.filter((s) => s.level === levelFilter),
    [levelFilter]
  );

  const activeScenario: RolePlayScenario | null = useMemo(
    () => ROLEPLAY_SCENARIOS.find((s) => s.id === activeScenarioId) || null,
    [activeScenarioId]
  );

  const currentNode = activeScenario ? activeScenario.nodes[currentNodeId] || null : null;

  const stopMic = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
      recognizerRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      stopAudio();
      stopMic();
    };
  }, []);

  const playNpcLine = (zh: string, speaker: 'f' | 'm', slow = false) => {
    stopMic();
    const rate = slow ? 0.72 : Math.min(1.0, audioSpeed * 0.92);
    speakSingleText(zh, rate, speaker);
  };

  const startScenario = (sc: RolePlayScenario) => {
    stopAudio();
    stopMic();
    const first = sc.nodes[sc.startNodeId];
    setActiveScenarioId(sc.id);
    setCurrentNodeId(sc.startNodeId);
    setHistory([]);
    setMicHint(null);
    setRevealCurrentNpc(!blindNpcText);
    if (first) {
      window.setTimeout(() => {
        playNpcLine(first.npcZh, first.npcSpeaker, false);
      }, 120);
    }
  };

  const handleChooseReply = (choice: RolePlayChoice, speechScore?: number) => {
    if (!activeScenario || !currentNode) return;
    stopMic();
    setMicHint(null);

    const npcEntry: DialogueHistoryEntry = {
      speaker: 'npc',
      roleLabel: isEn ? currentNode.npcRoleEn : currentNode.npcRoleIt,
      zh: currentNode.npcZh,
      py: currentNode.npcPy,
      translation: isEn ? currentNode.npcEn : currentNode.npcIt,
    };
    const userEntry: DialogueHistoryEntry = {
      speaker: 'user',
      roleLabel: isEn ? 'You' : 'Tu',
      zh: choice.zh,
      py: choice.py,
      translation: isEn ? choice.en : choice.it,
      feedbackNote: isEn ? choice.reactionNoteEn : choice.reactionNoteIt,
      speechScore,
    };

    setHistory((prev) => [...prev, npcEntry, userEntry]);

    if (choice.nextNodeId && activeScenario.nodes[choice.nextNodeId]) {
      const nextNode = activeScenario.nodes[choice.nextNodeId];
      setCurrentNodeId(nextNode.id);
      setRevealCurrentNpc(!blindNpcText);
      if (nextNode.choices.length === 0) {
        onCompleteScenario(activeScenario.id);
      }
      window.setTimeout(() => {
        playNpcLine(nextNode.npcZh, nextNode.npcSpeaker, false);
      }, 180);
    } else {
      onCompleteScenario(activeScenario.id);
    }
  };

  const startVoiceReply = () => {
    if (!currentNode || currentNode.choices.length === 0) return;
    stopAudio();
    setMicHint(null);

    const rec = createMandarinRecognizer();
    if (!rec) {
      setMicHint(
        isEn
          ? 'Speech recognition is unavailable in this browser. Tap a reply card below.'
          : 'Il microfono non è supportato su questo browser. Tocca direttamente una risposta qui sotto.'
      );
      return;
    }

    recognizerRef.current = rec;
    setIsRecording(true);
    let captured = '';

    rec.onresult = (ev) => {
      let acc = '';
      for (let i = 0; i < ev.results.length; i += 1) {
        if (ev.results[i]?.[0]) acc += ev.results[i][0].transcript;
      }
      captured = acc.trim();
    };

    rec.onerror = (ev) => {
      setMicHint(mapSpeechErrorToItalian(ev.error));
      setIsRecording(false);
      recognizerRef.current = null;
    };

    rec.onend = () => {
      setIsRecording(false);
      recognizerRef.current = null;
      if (!captured) {
        setMicHint(
          isEn
            ? 'No speech detected. Speak clearly or tap a reply option.'
            : 'Nessuna voce rilevata. Riprova a parlare oppure tocca una risposta.'
        );
        return;
      }
      // Pick the choice with highest character overlap against spoken transcript
      let bestChoice = currentNode.choices[0];
      let bestScore = -1;
      for (const ch of currentNode.choices) {
        const ev = evaluateChineseSpeech(ch.zh, captured);
        if (ev.score > bestScore) {
          bestScore = ev.score;
          bestChoice = ch;
        }
      }
      if (bestScore >= 25) {
        handleChooseReply(bestChoice, bestScore);
      } else {
        setMicHint(
          isEn
            ? `Heard "${captured}" — try reading one of the options aloud or tap it.`
            : `Ho sentito «${captured}» — prova a leggere una delle opzioni o toccala direttamente.`
        );
      }
    };

    try {
      rec.start();
    } catch {
      setIsRecording(false);
      setMicHint(
        isEn
          ? 'Could not start microphone. Check permissions.'
          : 'Impossibile avviare il microfono. Verifica i permessi.'
      );
    }
  };

  // =========================================================================
  // CATALOG VIEW
  // =========================================================================
  if (!activeScenario) {
    return (
      <div className="space-y-6 min-w-0 overflow-x-hidden">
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
            <span>{isEn ? 'Back to Study' : 'Torna a Studio'}</span>
          </button>

          <div className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-0.5">
            {(['all', 'hsk1', 'hsk2', 'hsk3'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`min-h-[34px] px-3 py-1 text-[12px] font-semibold rounded-[4px] cursor-pointer whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lvl === 'all' ? (isEn ? 'All' : 'Tutti') : lvl.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <header className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {level.toUpperCase()} · {completedSet.size}/{ROLEPLAY_SCENARIOS.length}{' '}
            {isEn ? 'completed' : 'completati'}
          </div>
          <h1 className="font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
            {isEn ? 'Real-Life Branching Role-Play' : 'Role-Play Situazionali a Bivi'}
          </h1>
          <p className="text-[14px] text-[var(--muted)] max-w-2xl leading-relaxed">
            {isEn
              ? 'Practice everyday Chinese conversations with audio dialogue turns, branching replies, optional microphone input, and instant grammar tips.'
              : 'Esercitati in situazioni reali di viaggio e vita quotidiana: ascolta l’interlocutore, scegli come rispondere (o parla al microfono) e scopri subito le sfumature d’uso.'}
          </p>
        </header>

        <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
          {scenarios.map((sc) => {
            const done = completedSet.has(sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                className="group w-full py-4 px-1 text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-6 pt-0.5 text-xs font-semibold text-[var(--muted)] tabular-nums shrink-0">
                    {String(sc.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[16px] font-semibold text-[var(--ink)]">
                        {isEn ? sc.titleEn : sc.titleIt}
                      </span>
                      <span className="text-[11px] font-bold uppercase text-[var(--muted-light)]">
                        · {sc.level.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--muted)] mt-0.5">
                      {isEn ? sc.subtitleEn : sc.subtitleIt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--forest-green)]">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.7} />
                      <span>{isEn ? 'Completed' : 'Completato'}</span>
                    </span>
                  ) : (
                    <span className="text-[12px] font-semibold text-[var(--hsk-red)] group-hover:underline">
                      {isEn ? 'Start dialogue' : 'Avvia dialogo'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE BRANCHING DIALOGUE VIEW
  // =========================================================================
  const isFinished = !currentNode || currentNode.choices.length === 0;

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            stopMic();
            setActiveScenarioId(null);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'All scenarios' : 'Tutti gli scenari'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !blindNpcText;
              setBlindNpcText(next);
              setRevealCurrentNpc(!next);
            }}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-1 text-[12px] font-semibold cursor-pointer ${
              blindNpcText
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)]'
            }`}
          >
            {blindNpcText ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{isEn ? 'Blind audio' : 'Solo audio'}</span>
          </button>

          <button
            type="button"
            onClick={() => startScenario(activeScenario)}
            className="min-h-[36px] inline-flex items-center gap-1 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'Restart' : 'Ricomincia'}</span>
          </button>
        </div>
      </div>

      {/* Scenario Context */}
      <header className="space-y-1">
        <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
          {activeScenario.level.toUpperCase()} · {isEn ? 'Interactive Dialogue' : 'Dialogo Interattivo'}
        </div>
        <h1 className="font-editorial text-[24px] sm:text-[28px] font-semibold text-[var(--ink)]">
          {isEn ? activeScenario.titleEn : activeScenario.titleIt}
        </h1>
        <p className="text-[13px] text-[var(--muted)]">
          {isEn ? activeScenario.settingEn : activeScenario.settingIt}
        </p>
      </header>

      {/* Previous Conversation Turns */}
      {history.length > 0 && (
        <div className="space-y-2.5">
          {history.map((entry, idx) => (
            <div
              key={idx}
              className={`rounded-[6px] border p-3.5 ${
                entry.speaker === 'user'
                  ? 'border-[#C3DFE3] bg-[var(--slate-teal-light)]/45 ml-3 sm:ml-10'
                  : 'border-[var(--border)] bg-[var(--card-white)] mr-3 sm:mr-10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--muted)]">
                <span>{entry.roleLabel}</span>
                {typeof entry.speechScore === 'number' && (
                  <span className="text-[var(--forest-green)] tabular-nums">
                    Mic {entry.speechScore}%
                  </span>
                )}
              </div>
              <div className="mt-1 text-[15px] font-bold text-[var(--ink)]">
                <PinyinText text={entry.py} toneColors={toneColors} />
              </div>
              {showHanzi && (
                <div className="font-chinese text-[12px] text-[var(--muted)]">{entry.zh}</div>
              )}
              <div className="text-[12px] text-[var(--muted)] mt-0.5">{entry.translation}</div>
              {entry.feedbackNote && (
                <div className="mt-2 pt-2 border-t border-[var(--border)]/70 text-[12px] font-medium text-[var(--slate-teal-dark)]">
                  {entry.feedbackNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Current NPC Turn */}
      {currentNode && (
        <section className="rounded-[6px] border border-[var(--border-strong)] bg-[var(--card-white)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--hsk-red)]">
              <MessageSquare className="h-4 w-4" strokeWidth={1.7} />
              <span>{isEn ? currentNode.npcRoleEn : currentNode.npcRoleIt}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => playNpcLine(currentNode.npcZh, currentNode.npcSpeaker, false)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--slate-teal)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[var(--slate-teal-dark)] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                <span>{isEn ? 'Listen' : 'Ascolta'}</span>
              </button>
              <button
                type="button"
                onClick={() => playNpcLine(currentNode.npcZh, currentNode.npcSpeaker, true)}
                className="min-h-[38px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
              >
                0.7×
              </button>
            </div>
          </div>

          {revealCurrentNpc ? (
            <div className="space-y-1">
              <div className="text-[20px] sm:text-[22px] font-extrabold text-[var(--ink)] leading-snug">
                <PinyinText text={currentNode.npcPy} toneColors={toneColors} />
              </div>
              {showHanzi && (
                <div className="font-chinese text-[14px] text-[var(--muted)]">
                  {currentNode.npcZh}
                </div>
              )}
              <div className="text-[13px] text-[var(--muted)] pt-0.5">
                {isEn ? currentNode.npcEn : currentNode.npcIt}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span className="text-[13px] text-[var(--muted)]">
                {isEn
                  ? 'Listening challenge — listen first, then reveal if needed.'
                  : 'Sfida solo audio — ascolta bene prima di scoprire il testo.'}
              </span>
              <button
                type="button"
                onClick={() => setRevealCurrentNpc(true)}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{isEn ? 'Show text' : 'Mostra testo'}</span>
              </button>
            </div>
          )}

          {/* Branching User Reply Choices OR Ending Banner */}
          {!isFinished ? (
            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                  {isEn ? 'Choose your reply (or read it aloud)' : 'Scegli la tua risposta (o leggila al microfono)'}
                </div>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={isRecording ? stopMic : startVoiceReply}
                    className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-[12px] font-semibold cursor-pointer transition-colors ${
                      isRecording
                        ? 'bg-[var(--ink)] text-[#FAF7F1]'
                        : 'bg-[var(--hsk-red)] text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)]'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>{isEn ? 'Stop listening' : 'Ferma ascolto'}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>{isEn ? 'Reply by voice' : 'Rispondi a voce'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {micHint && (
                <div className="rounded-[4px] border border-[#E8D2AC] bg-[var(--gold-light)] px-3 py-2 text-[12px] text-[#5C3D0A]">
                  {micHint}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                {currentNode.choices.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)] transition-colors p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleChooseReply(ch)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="text-[16px] font-bold text-[var(--ink)] leading-snug">
                        <PinyinText text={ch.py} toneColors={toneColors} />
                      </div>
                      {showHanzi && (
                        <div className="font-chinese text-[13px] text-[var(--muted)] mt-0.5">
                          {ch.zh}
                        </div>
                      )}
                      <div className="text-[12px] text-[var(--muted)] mt-0.5">
                        {isEn ? ch.en : ch.it}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => speakSingleText(ch.zh, 0.9 * audioSpeed, 'n')}
                      className="h-9 w-9 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] flex items-center justify-center text-[var(--slate-teal-dark)] hover:border-[var(--ink)] shrink-0 cursor-pointer"
                      aria-label={isEn ? 'Preview reply audio' : 'Ascolta anteprima risposta'}
                    >
                      <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="rounded-[5px] border border-[#86EFAC] bg-[var(--forest-green-light)]/75 p-4 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[var(--forest-green)]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} />
                  <span>{isEn ? 'Scenario completed!' : 'Scenario completato!'}</span>
                </div>
                <p className="text-[13px] text-[var(--ink)]">
                  {isEn ? currentNode.endingSummaryEn : currentNode.endingSummaryIt}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => startScenario(activeScenario)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.7} />
                  <span>{isEn ? 'Try another branch' : 'Prova un altro bivio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScenarioId(null)}
                  className="min-h-[42px] rounded-[5px] bg-[var(--ink)] px-5 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                >
                  {isEn ? 'Choose next scenario' : 'Scegli altro scenario'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
