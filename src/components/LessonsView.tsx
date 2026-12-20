import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Mic,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  GrammarBlockRole,
  HskLevel,
  LessonUnit,
  SpeechSegment,
  WritingTargetItem,
} from '../types';
import {
  getLessonByIdAnyLevel,
  getLessonModulesByLevel,
  getLessonsByLevel,
} from '../data/hsk2LessonsBank';
import { ExamSceneSvg } from './ExamSceneIllustration';
import { LessonInteractiveLab } from './LessonInteractiveLab';
import { UpdatesSignupBox } from './UpdatesSignupBox';
import { WritingQuickModal } from './WritingQuickModal';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse, hanziToPinyin } from '../utils/pinyinProse';
import { playExamListening2x, speakSingleText, stopAudio } from '../utils/audioEngine';

type LessonStepKey = 'overview' | 'grammar' | 'vocab' | 'dialogue' | 'quiz';

interface LessonsViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  isMobileView: boolean;
  completedLessonIds: string[];
  activeLessonId: string;
  initialViewMode: 'map' | 'lesson';
  practicedChars: string[];
  connectedEmail?: string | null;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string) => void;
  onCharCompleted: (char: string) => void;
  onSwitchLevel?: (level: HskLevel) => void;
  onBackToDashboard: () => void;
  onJumpToListeningGym: () => void;
  onJumpToPronunciation: () => void;
  onSubscribed?: (email: string) => void;
}

const ROLE_STYLES: Record<
  GrammarBlockRole,
  { bg: string; border: string; labelColor: string }
> = {
  subject: { bg: '#EEF7F8', border: '#B5D7DC', labelColor: '#164B52' },
  time: { bg: '#FBF5EA', border: '#E8D2AC', labelColor: '#8A5B10' },
  place: { bg: '#ECFDF5', border: '#A7F3D0', labelColor: '#065F46' },
  verb: { bg: '#FDF2F2', border: '#F2C6C6', labelColor: '#861B1B' },
  object: { bg: '#F8F5EE', border: '#D7CEBE', labelColor: '#1A1D21' },
  particle: { bg: '#F5F3FF', border: '#DDD6FE', labelColor: '#5B21B6' },
  adverb: { bg: '#FFF7ED', border: '#FED7AA', labelColor: '#9A3412' },
  modifier: { bg: '#F0F9FF', border: '#BAE6FD', labelColor: '#075985' },
};

const STEPS: { key: LessonStepKey; labelIt: string; labelEn: string }[] = [
  { key: 'overview', labelIt: '1. Panoramica', labelEn: '1. Overview' },
  { key: 'grammar', labelIt: '2. Regole', labelEn: '2. Rules' },
  { key: 'vocab', labelIt: '3. Vocaboli', labelEn: '3. Vocab' },
  { key: 'dialogue', labelIt: '4. Dialogo', labelEn: '4. Dialogue' },
  { key: 'quiz', labelIt: '5. Verifica', labelEn: '5. Mini-Quiz' },
];

export const LessonsView: React.FC<LessonsViewProps> = ({
  level,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  isMobileView,
  completedLessonIds,
  activeLessonId,
  initialViewMode,
  practicedChars,
  connectedEmail = null,
  onSelectLesson,
  onCompleteLesson,
  onCharCompleted,
  onSwitchLevel,
  onBackToDashboard,
  onJumpToListeningGym,
  onJumpToPronunciation,
  onSubscribed,
}) => {
  const isEn = lang === 'en';
  const [viewMode, setViewMode] = useState<'map' | 'lesson'>(initialViewMode);
  const [step, setStep] = useState<LessonStepKey>('overview');
  const [hideDialogueHanzi, setHideDialogueHanzi] = useState(!showHanzi);
  const [hideDialogueTrans, setHideDialogueTrans] = useState(false);
  const [isPlayingDialogue, setIsPlayingDialogue] = useState(false);
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});
  const [writingTarget, setWritingTarget] = useState<WritingTargetItem | null>(null);

  const levelLabel = level === 'hsk3' ? 'HSK 3' : level === 'hsk2' ? 'HSK 2' : 'HSK 1';
  const levelLessons = useMemo(() => getLessonsByLevel(level), [level]);
  const levelModules = useMemo(() => getLessonModulesByLevel(level), [level]);

  const lesson: LessonUnit = useMemo(() => {
    const found = levelLessons.find((l) => l.id === activeLessonId);
    return found || levelLessons[0];
  }, [levelLessons, activeLessonId]);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const levelCompletedCount = useMemo(
    () => levelLessons.filter((l) => completedSet.has(l.id)).length,
    [levelLessons, completedSet]
  );
  const isLessonCompleted = completedSet.has(lesson.id);

  const currentLessonIndex = useMemo(
    () => levelLessons.findIndex((l) => l.id === lesson.id),
    [levelLessons, lesson.id]
  );
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < levelLessons.length - 1
      ? levelLessons[currentLessonIndex + 1]
      : null;

  const progressPct = Math.round((levelCompletedCount / Math.max(1, levelLessons.length)) * 100);

  // Clean up audio when switching view/lesson/step or unmounting
  useEffect(() => {
    stopAudio(() => setIsPlayingDialogue(false));
  }, [viewMode, lesson.id, step]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  useEffect(() => {
    setHideDialogueHanzi(!showHanzi);
  }, [showHanzi]);

  const openLesson = (lessonId: string) => {
    onSelectLesson(lessonId);
    setStep('overview');
    setQuizSelections({});
    setHideDialogueHanzi(!showHanzi);
    setHideDialogueTrans(false);
    setViewMode('lesson');
  };

  const speakPhrase = (zh: string, slow = false, role: 'n' | 'f' | 'm' = 'n') => {
    setIsPlayingDialogue(false);
    const rate = slow ? 0.7 : 0.94 * audioSpeed;
    speakSingleText(zh, rate, role);
  };

  const toggleDialoguePlayback = () => {
    if (isPlayingDialogue) {
      stopAudio(() => setIsPlayingDialogue(false));
      return;
    }
    const segments: SpeechSegment[] = lesson.dialogue.map((line) => ({
      role: line.speaker,
      text: line.zh,
    }));
    playExamListening2x(segments, 0.95 * audioSpeed, 1, setIsPlayingDialogue);
  };

  const handleSelectQuizOption = (questionId: string, optionIdx: number) => {
    if (quizSelections[questionId] !== undefined) return;
    const nextSelections = { ...quizSelections, [questionId]: optionIdx };
    setQuizSelections(nextSelections);

    if (Object.keys(nextSelections).length === lesson.quiz.length) {
      const correctCount = lesson.quiz.reduce(
        (acc, q) => acc + (nextSelections[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      if (correctCount >= Math.ceil(lesson.quiz.length * 0.66)) {
        onCompleteLesson(lesson.id);
      }
    }
  };

  const quizStats = useMemo(() => {
    const answered = Object.keys(quizSelections).length;
    const total = lesson.quiz.length;
    const correct = lesson.quiz.reduce(
      (acc, q) => acc + (quizSelections[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const finished = answered === total && total > 0;
    const passed = finished && correct >= Math.ceil(total * 0.66);
    return { answered, total, correct, finished, passed };
  }, [lesson.quiz, quizSelections]);

  const stepIdx = STEPS.findIndex((s) => s.key === step);

  // =========================================================================
  // COURSE MAP VIEW (5 MODULES / 15 LESSONS)
  // =========================================================================
  if (viewMode === 'map') {
    const firstUnfinished =
      levelLessons.find((l) => !completedSet.has(l.id)) || levelLessons[0];

    return (
      <div className="flex flex-col gap-4">
        {/* Top Course Progress Header */}
        <section
          className={`rounded-[6px] border border-[var(--border)] bg-white shadow-xs ${
            isMobileView ? 'p-4' : 'p-5 sm:p-6'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]">
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="inline-flex items-center gap-1 font-extrabold text-[var(--ink)] hover:text-[var(--hsk-red)] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Dashboard
                </button>
                <span aria-hidden="true">·</span>
                <span>
                  {levelLabel} · {isEn ? '15 Guided Lessons' : '15 Lezioni Guidate'}
                </span>
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                {isEn ? `${levelLabel} Interactive Course` : `Percorso Lezioni ${levelLabel}`}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                {isEn
                  ? 'Learn grammar rules step-by-step with visual sentence blocks, audio dialogues, Tianzige writing practice, and mini-quizzes.'
                  : 'Impara regole, significato e pronuncia passo dopo passo con schemi visivi, audio, scrittura su griglia Tianzige, dialoghi reali e verifiche lampo.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {onSwitchLevel && (
                <div className="inline-flex items-center rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-1 gap-1">
                  {(['hsk1', 'hsk2', 'hsk3'] as HskLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onSwitchLevel(lvl)}
                      className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
                        level === lvl
                          ? 'bg-[var(--ink)] text-white'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {lvl.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => openLesson(firstUnfinished.id)}
                className="min-h-[44px] rounded-[4px] bg-[var(--hsk-red)] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer whitespace-nowrap"
              >
                {levelCompletedCount === 0
                  ? isEn
                    ? 'Start Lesson 1 →'
                    : 'Inizia Lezione 1 →'
                  : levelCompletedCount >= levelLessons.length
                  ? isEn
                    ? 'Review Lesson 1 →'
                    : 'Ripassa dalla Lezione 1 →'
                  : isEn
                  ? `Continue Lesson ${firstUnfinished.number} →`
                  : `Continua Lezione ${firstUnfinished.number} →`}
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--border)]/70">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-[var(--ink)]">
                {isEn ? `${levelLabel} Course Progress` : `Avanzamento corso ${levelLabel}`}
              </span>
              <span className="text-[var(--forest-green)] tabular-nums">
                {levelCompletedCount}/{levelLessons.length}{' '}
                {isEn ? 'completed' : 'completate'} ({progressPct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--forest-green)] transition-all duration-300"
                style={{ width: `${Math.max(progressPct, 2)}%` }}
              />
            </div>
          </div>
        </section>

        {/* 5 Modules Grid */}
        <div className="flex flex-col gap-4">
          {levelModules.map((mod) => {
            const modLessons = mod.lessonIds.map((id) => getLessonByIdAnyLevel(id));
            const modDone = modLessons.filter((l) => completedSet.has(l.id)).length;

            return (
              <section
                key={mod.id}
                className={`rounded-[6px] border border-[var(--border)] bg-white shadow-xs ${
                  isMobileView ? 'p-4' : 'p-5'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <div>
                    <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                      {isEn ? `Module ${mod.number}` : `Modulo ${mod.number}`} ·{' '}
                      <span className="text-[var(--muted)] font-semibold">
                        <PinyinProse
                          text={isEn ? mod.subtitleEn : mod.subtitleIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[var(--ink)] mt-0.5">
                      <PinyinProse
                        text={isEn ? mod.titleEn : mod.titleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </h3>
                  </div>
                  <span className="text-xs font-extrabold text-[var(--muted)] tabular-nums">
                    {modDone}/{modLessons.length} {isEn ? 'done' : 'completate'}
                  </span>
                </div>

                <div
                  className={`grid gap-3 ${
                    isMobileView ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                  }`}
                >
                  {modLessons.map((item) => {
                    const done = completedSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openLesson(item.id)}
                        className={`rounded-[4px] border text-left transition cursor-pointer overflow-hidden flex flex-col justify-between hover:shadow-sm ${
                          done
                            ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/35'
                            : 'border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-white hover:border-[var(--slate-teal)]'
                        }`}
                      >
                        <div className="p-3.5 flex flex-col gap-2.5">
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-12 rounded-lg overflow-hidden border border-[var(--border)] shrink-0 bg-white">
                              <ExamSceneSvg sceneId={item.sceneId} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold text-[var(--muted)] tabular-nums">
                                <span>
                                  {isEn ? `Lesson ${item.number}` : `Lezione ${item.number}`}
                                  {item.interactiveLab
                                    ? isEn
                                      ? ' · Interactive Lab'
                                      : ' · Lab Interattivo'
                                    : ''}
                                </span>
                                {done && (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)] shrink-0" />
                                )}
                              </div>
                              <div className="text-sm font-extrabold text-[var(--ink)] leading-snug mt-0.5">
                                <PinyinProse
                                  text={isEn ? item.titleEn : item.titleIt}
                                  toneColors={toneColors}
                                  showHanzi={showHanzi}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="rounded-lg bg-white/90 border border-[var(--border)]/70 px-2.5 py-2">
                            <div className="text-sm font-extrabold text-[var(--ink)] truncate">
                              <PinyinText text={item.keyPhrase.py} toneColors={toneColors} />
                            </div>
                            {showHanzi && (
                              <div className="hanzi-text text-[11px] font-medium text-[var(--muted)]/85 truncate">
                                {item.keyPhrase.zh}
                              </div>
                            )}
                            <div className="text-[11px] font-semibold text-[var(--muted)] truncate mt-0.5">
                              {isEn ? item.keyPhrase.en : item.keyPhrase.it}
                            </div>
                          </div>
                        </div>

                        <div className="px-3.5 py-2 border-t border-[var(--border)]/60 flex items-center justify-between text-xs font-extrabold">
                          <span className="text-[var(--muted)] tabular-nums">
                            {item.grammarPoints.length} {isEn ? 'rules' : 'regole'} · {item.vocab.length}{' '}
                            {isEn ? 'words' : 'parole'}
                          </span>
                          <span className={done ? 'text-[var(--forest-green)]' : 'text-[var(--slate-teal-dark)]'}>
                            {done
                              ? isEn
                                ? 'Review →'
                                : 'Ripassa →'
                              : isEn
                              ? 'Study →'
                              : 'Studia →'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // INTERACTIVE LESSON READER VIEW (5 STEPS)
  // =========================================================================
  return (
    <div className="flex flex-col gap-3.5">
      {/* Lesson Top Navigation Strip */}
      <div className="rounded-[6px] border border-[var(--border)] bg-white p-3.5 sm:p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isEn ? 'All 15 Lessons' : 'Tutte le 15 Lezioni'}
            </button>
            <div className="text-xs font-bold text-[var(--muted)] truncate">
              {isEn ? `Lesson ${lesson.number} of 15` : `Lezione ${lesson.number} di 15`}
              {isLessonCompleted ? (isEn ? ' · Completed' : ' · Completata') : ''}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={currentLessonIndex <= 0}
              onClick={() => {
                if (currentLessonIndex > 0) openLesson(levelLessons[currentLessonIndex - 1].id);
              }}
              className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              ← L{Math.max(1, lesson.number - 1)}
            </button>
            <button
              type="button"
              disabled={!nextLesson}
              onClick={() => {
                if (nextLesson) openLesson(nextLesson.id);
              }}
              className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              L{Math.min(15, lesson.number + 1)} →
            </button>
          </div>
        </div>

        {/* 5-Step Interactive Segmented Tabs */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {STEPS.map((s) => {
            const active = step === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setStep(s.key)}
                className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-[var(--bg-cream)] text-[var(--ink)] border border-[var(--border)] hover:bg-[var(--bg-sand)]'
                }`}
              >
                {isEn ? s.labelEn : s.labelIt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Lesson Card */}
      <article className="rounded-[6px] border border-[var(--border)] bg-white shadow-xs overflow-hidden">
        <div className={isMobileView ? 'p-4' : 'p-5 sm:p-7'}>
          {/* STEP 1: OVERVIEW */}
          {step === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-stretch">
                <div className="md:col-span-2 rounded-[6px] overflow-hidden border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center">
                  <ExamSceneSvg sceneId={lesson.sceneId} />
                </div>

                <div className="md:col-span-3 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs font-extrabold text-[var(--hsk-red)]">
                      {levelLabel} · {isEn ? `Lesson ${lesson.number}` : `Lezione ${lesson.number}`}
                    </div>
                    <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[var(--ink)] leading-tight">
                      <PinyinProse
                        text={isEn ? lesson.titleEn : lesson.titleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </h2>
                    <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                      <PinyinProse
                        text={isEn ? lesson.subtitleEn : lesson.subtitleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </p>
                  </div>

                  {/* Key Phrase Audio Card (Pinyin-first) */}
                  <div className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] p-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                      {isEn ? 'Key Sentence' : 'Frase Chiave della Lezione'}
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] mt-1 leading-snug">
                      <PinyinText text={lesson.keyPhrase.py} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="hanzi-text text-sm font-medium text-[var(--muted)] mt-0.5">
                        {lesson.keyPhrase.zh}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm text-[var(--muted)] mt-1.5">
                      {isEn ? lesson.keyPhrase.en : lesson.keyPhrase.it}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => speakPhrase(lesson.keyPhrase.zh, false)}
                        className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--slate-teal)] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {isEn ? 'Listen' : 'Ascolta'}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakPhrase(lesson.keyPhrase.zh, true)}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
                      >
                        {isEn ? 'Slow 0.7x' : 'Lento 0.7x'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Objectives */}
              <div className="pt-4 border-t border-[var(--border)]/70">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2.5">
                  {isEn ? 'What you will master in this lesson' : 'Cosa imparerai in questa lezione'}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 m-0 p-0 list-none">
                  {(isEn ? lesson.objectivesEn : lesson.objectivesIt).map((obj, idx) => (
                    <li
                      key={idx}
                      className="rounded-[4px] border border-[var(--border)]/80 bg-[var(--bg-cream)]/50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--ink)] flex items-start gap-2.5"
                    >
                      <span className="mt-0.5 text-xs font-extrabold text-[var(--slate-teal-dark)] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">
                        <PinyinProse text={obj} toneColors={toneColors} showHanzi={showHanzi} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* STEP 2: VISUAL GRAMMAR + LAB + COMMON MISTAKE */}
          {step === 'grammar' && (
            <div className="flex flex-col gap-5">
              <div>
                <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                  {isEn ? 'Grammar & Sentence Architecture' : 'Regole & Struttura Visiva'}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[var(--ink)] mt-0.5">
                  <PinyinProse
                    text={isEn ? lesson.titleEn : lesson.titleIt}
                    toneColors={toneColors}
                    showHanzi={showHanzi}
                  />
                </h3>
              </div>

              {lesson.grammarPoints.map((gp, gIdx) => (
                <section
                  key={gp.id}
                  className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/45 p-4 sm:p-5 flex flex-col gap-3.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--hsk-red)] tabular-nums">
                      {isEn ? `Rule ${gIdx + 1}` : `Regola ${gIdx + 1}`} ·{' '}
                      <span className="text-[var(--muted)] font-bold">
                        <PinyinProse
                          text={isEn ? gp.formulaEn : gp.formulaIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-extrabold text-[var(--ink)] mt-0.5">
                      <PinyinProse
                        text={isEn ? gp.titleEn : gp.titleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--ink)]/85 mt-1.5 leading-relaxed">
                      <PinyinProse
                        text={isEn ? gp.explanationEn : gp.explanationIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </p>
                  </div>

                  {/* Color-Coded Visual Sentence Blocks */}
                  <div className="flex flex-wrap items-stretch gap-2">
                    {gp.blocks.map((blk, bIdx) => {
                      const st = ROLE_STYLES[blk.role];
                      return (
                        <button
                          key={bIdx}
                          type="button"
                          onClick={() => speakPhrase(blk.zh, true)}
                          className="rounded-[4px] border px-3 py-2 text-left transition hover:shadow-xs cursor-pointer flex flex-col justify-between min-w-[76px]"
                          style={{ backgroundColor: st.bg, borderColor: st.border }}
                          title={isEn ? 'Click to listen' : 'Clicca per ascoltare'}
                        >
                          <span
                            className="text-[10px] font-extrabold uppercase tracking-wide"
                            style={{ color: st.labelColor }}
                          >
                            {isEn ? blk.labelEn : blk.labelIt}
                          </span>
                          <span className="text-base sm:text-lg font-extrabold text-[var(--ink)] mt-0.5">
                            <PinyinText text={blk.py} toneColors={toneColors} />
                          </span>
                          {showHanzi && (
                            <span className="hanzi-text text-xs font-medium text-[var(--muted)]">
                              {blk.zh}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Audio Examples (Pinyin-first) */}
                  <div className="flex flex-col gap-2 pt-1">
                    {gp.examples.map((ex, eIdx) => (
                      <div
                        key={eIdx}
                        className="rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-base sm:text-lg font-extrabold text-[var(--ink)]">
                            <PinyinText text={ex.py} toneColors={toneColors} />
                          </div>
                          {showHanzi && (
                            <div className="hanzi-text text-xs font-medium text-[var(--muted)] mt-0.5">
                              {ex.zh}
                            </div>
                          )}
                          <div className="text-xs text-[var(--muted)] mt-0.5">
                            {isEn ? ex.en : ex.it}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakPhrase(ex.zh, false)}
                            className="h-9 w-9 rounded-lg bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white flex items-center justify-center transition cursor-pointer"
                            aria-label={isEn ? 'Listen' : 'Ascolta'}
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => speakPhrase(ex.zh, true)}
                            className="h-9 px-2 rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] text-[11px] font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
                          >
                            0.7x
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}

              {/* Embedded Interactive Lab (when available on this lesson) */}
              {lesson.interactiveLab && (
                <LessonInteractiveLab
                  kind={lesson.interactiveLab}
                  lang={lang}
                  audioSpeed={audioSpeed}
                  toneColors={toneColors}
                  showHanzi={showHanzi}
                />
              )}

              {/* Common Italian Learner Mistake Alert (Pinyin-first) */}
              <section className="rounded-[6px] border border-[#E8D2AC] bg-[var(--gold-light)] p-4 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-5 w-5 text-[var(--gold)] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A5B10]">
                      {isEn ? 'Watch Out · Common Mistake' : 'Attenzione · Errore tipico degli italiani'}
                    </div>
                    <h4 className="text-sm sm:text-base font-extrabold text-[var(--ink)] mt-0.5">
                      <PinyinProse
                        text={isEn ? lesson.mistakeAlert.titleEn : lesson.mistakeAlert.titleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </h4>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="rounded-[4px] border border-[#F2C6C6] bg-white p-3">
                        <div className="text-[11px] font-extrabold text-[var(--hsk-red)]">
                          ✗ {isEn ? 'Avoid' : 'Da evitare'}
                        </div>
                        <div className="text-base font-extrabold text-[var(--hsk-red)] line-through decoration-2 mt-0.5">
                          {lesson.mistakeAlert.wrongPy}
                        </div>
                        {showHanzi && (
                          <div className="hanzi-text text-xs text-[var(--muted)] mt-0.5">
                            {lesson.mistakeAlert.wrongZh}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakPhrase(lesson.mistakeAlert.rightZh, false)}
                        className="rounded-[4px] border border-[#86EFAC] bg-white p-3 text-left hover:bg-[var(--forest-green-light)]/40 transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--forest-green)]">
                          <span>✓ {isEn ? 'Correct' : 'Corretto'}</span>
                          <Volume2 className="h-3.5 w-3.5" />
                        </div>
                        <div className="text-base font-extrabold text-[var(--ink)] mt-0.5">
                          <PinyinText text={lesson.mistakeAlert.rightPy} toneColors={toneColors} />
                        </div>
                        {showHanzi && (
                          <div className="hanzi-text text-xs font-medium text-[var(--muted)] mt-0.5">
                            {lesson.mistakeAlert.rightZh}
                          </div>
                        )}
                      </button>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-[#5C3D0A] leading-relaxed">
                      <PinyinProse
                        text={isEn ? lesson.mistakeAlert.whyEn : lesson.mistakeAlert.whyIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* STEP 3: VOCABULARY (Pinyin-first) */}
          {step === 'vocab' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                    {isEn ? 'Core Vocabulary' : 'Vocaboli Chiave della Lezione'} · {lesson.vocab.length}{' '}
                    {isEn ? 'items' : 'parole'}
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[var(--ink)] mt-0.5">
                    {isEn ? 'Tap any word to hear pronunciation' : 'Tocca qualsiasi parola per ascoltarla'}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lesson.vocab.map((word, idx) => (
                  <div
                    key={idx}
                    className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)]/55 p-3.5 flex items-center justify-between gap-3 hover:bg-white transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                          <PinyinText text={word.py} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="hanzi-text text-sm font-medium text-[var(--muted)]">
                            ({word.zh})
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-[var(--ink)] mt-0.5">
                        {isEn ? word.en : word.it}
                      </div>
                      {(word.tipIt || word.tipEn) && (
                        <div className="text-[11px] text-[var(--muted)] mt-0.5">
                          <PinyinProse
                            text={(isEn ? word.tipEn : word.tipIt) || ''}
                            toneColors={toneColors}
                            showHanzi={showHanzi}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakPhrase(word.zh, false)}
                        className="h-9 w-9 rounded-lg bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white flex items-center justify-center transition cursor-pointer"
                        aria-label={`Listen ${word.zh}`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speakPhrase(word.zh, true)}
                        className="h-9 px-2 rounded-lg border border-[var(--border)] bg-white text-[11px] font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer"
                      >
                        0.7x
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWritingTarget({
                            zh: word.zh,
                            py: word.py,
                            it: word.it,
                            en: word.en,
                          })
                        }
                        className="h-9 px-2.5 rounded-lg border border-[var(--border)] bg-white text-[11px] font-extrabold text-[var(--hsk-red)] hover:border-[var(--hsk-red)] hover:bg-[var(--hsk-red-light)]/40 inline-flex items-center gap-1 transition cursor-pointer"
                        title={isEn ? 'Practice writing on Tianzige grid' : 'Pratica scrittura su griglia Tianzige'}
                      >
                        <PenTool className="h-3.5 w-3.5" />
                        <span>{isEn ? 'Write' : 'Scrivi'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: 2-VOICE DIALOGUE & CULTURAL TIP */}
          {step === 'dialogue' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                    {isEn ? 'Real-Life 2-Voice Dialogue' : 'Dialogo Situazionale a 2 Voci'}
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[var(--ink)] mt-0.5">
                    {isEn ? lesson.dialogueTitleEn : lesson.dialogueTitleIt}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleDialoguePlayback}
                    className={`min-h-[40px] inline-flex items-center gap-2 rounded-[4px] px-4 py-2 text-xs font-extrabold text-white transition cursor-pointer ${
                      isPlayingDialogue
                        ? 'bg-[var(--hsk-red)] hover:bg-[var(--hsk-red-dark)]'
                        : 'bg-[var(--slate-teal)] hover:bg-[var(--slate-teal-dark)]'
                    }`}
                  >
                    {isPlayingDialogue ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        {isEn ? 'Stop' : 'Ferma audio'}
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {isEn ? 'Play Full Dialogue' : 'Ascolta dialogo intero'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setHideDialogueHanzi((v) => !v)}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      hideDialogueHanzi
                        ? 'bg-[var(--ink)] border-[var(--ink)] text-white'
                        : 'bg-[var(--bg-cream)] border-[var(--border)] text-[var(--ink)]'
                    }`}
                  >
                    {hideDialogueHanzi ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {isEn ? 'Characters' : 'Caratteri'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setHideDialogueTrans((v) => !v)}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      hideDialogueTrans
                        ? 'bg-[var(--ink)] border-[var(--ink)] text-white'
                        : 'bg-[var(--bg-cream)] border-[var(--border)] text-[var(--ink)]'
                    }`}
                  >
                    {hideDialogueTrans ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {isEn ? 'Translation' : 'Traduzione'}
                  </button>
                </div>
              </div>

              {/* Dialogue Bubbles (Pinyin-first) */}
              <div className="flex flex-col gap-3">
                {lesson.dialogue.map((line, idx) => {
                  const isFemale = line.speaker === 'f';
                  return (
                    <div
                      key={idx}
                      className={`rounded-[6px] border p-3.5 sm:p-4 flex items-start justify-between gap-3 ${
                        isFemale
                          ? 'border-[#C3DFE3] bg-[var(--slate-teal-light)]/45'
                          : 'border-[var(--border)] bg-[var(--bg-cream)]/65'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs font-extrabold">
                          <span
                            className={
                              isFemale ? 'text-[var(--slate-teal-dark)]' : 'text-[var(--hsk-red)]'
                            }
                          >
                            {line.namePy}{' '}
                            {!hideDialogueHanzi && (
                              <span className="hanzi-text font-normal opacity-70">
                                ({line.nameZh})
                              </span>
                            )}
                          </span>
                          <span className="text-[var(--muted)] font-semibold">
                            · {isFemale ? (isEn ? 'Voice F' : 'Voce F') : isEn ? 'Voice M' : 'Voce M'}
                          </span>
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-[var(--ink)] mt-1 leading-snug">
                          <PinyinText text={line.py} toneColors={toneColors} />
                        </div>
                        {!hideDialogueHanzi && (
                          <div className="hanzi-text text-xs sm:text-sm font-medium text-[var(--muted)] mt-0.5">
                            {line.zh}
                          </div>
                        )}
                        {!hideDialogueTrans && (
                          <div className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                            {isEn ? line.en : line.it}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => speakPhrase(line.zh, false, line.speaker)}
                        className="h-10 w-10 rounded-[4px] bg-white border border-[var(--border)] text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                        aria-label={`Play line ${idx + 1}`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Cultural Insight Card */}
              <section className="rounded-[6px] border border-[#E8D2AC] bg-[var(--gold-light)]/70 p-4 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="h-5 w-5 text-[var(--gold)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A5B10]">
                      {isEn ? 'Did You Know? · Culture Tip' : 'Lo sapevi? · Pillola Culturale'}
                    </div>
                    <h4 className="text-sm sm:text-base font-extrabold text-[var(--ink)] mt-0.5">
                      <PinyinProse
                        text={isEn ? lesson.cultureTitleEn : lesson.cultureTitleIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-[var(--ink)]/85 leading-relaxed">
                      <PinyinProse
                        text={isEn ? lesson.cultureBodyEn : lesson.cultureBodyIt}
                        toneColors={toneColors}
                        showHanzi={showHanzi}
                      />
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* STEP 5: FINAL MINI-QUIZ */}
          {step === 'quiz' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[var(--hsk-red)]">
                    {isEn ? 'Quick Lesson Check' : 'Mini-Verifica Finale'} · {quizStats.answered}/
                    {quizStats.total}
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[var(--ink)] mt-0.5">
                    {isEn
                      ? 'Answer at least 2/3 correctly to complete this lesson'
                      : 'Rispondi correttamente ad almeno 2 domande su 3 per completare la lezione'}
                  </h3>
                </div>
                {quizStats.answered > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizSelections({})}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isEn ? 'Retry Quiz' : 'Ripeti quiz'}
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-4">
                {lesson.quiz.map((q, qIdx) => {
                  const chosen = quizSelections[q.id];
                  const resolved = chosen !== undefined;
                  const isOk = chosen === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)]/45 p-4 flex flex-col gap-3"
                    >
                      <div className="text-sm font-extrabold text-[var(--ink)]">
                        <span className="text-[var(--slate-teal-dark)] tabular-nums mr-1.5">
                          {qIdx + 1}.
                        </span>
                        <PinyinProse
                          text={isEn ? q.promptEn : q.promptIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt, optIdx) => {
                          let stateCls =
                            'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--slate-teal)]';
                          if (resolved) {
                            if (optIdx === q.correctIndex) {
                              stateCls =
                                'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[#064E3B]';
                            } else if (optIdx === chosen) {
                              stateCls =
                                'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[#7F1D1D]';
                            } else {
                              stateCls = 'border-[var(--border)] bg-white/60 text-[var(--muted)] opacity-60';
                            }
                          }
                          const primaryPy =
                            opt.py ||
                            (/[\u4e00-\u9fff]/.test(opt.zh) ? hanziToPinyin(opt.zh) : '');
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={resolved}
                              onClick={() => handleSelectQuizOption(q.id, optIdx)}
                              className={`rounded-[4px] border-2 px-3.5 py-2.5 text-left transition cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${stateCls}`}
                            >
                              <div>
                                {primaryPy ? (
                                  <>
                                    <div className="text-sm sm:text-base font-extrabold">
                                      <PinyinText text={primaryPy} toneColors={toneColors} />
                                    </div>
                                    {showHanzi && (
                                      <div className="hanzi-text text-xs font-medium opacity-70">
                                        {opt.zh}
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <div className="text-sm sm:text-base font-bold">
                                    <PinyinProse
                                      text={opt.zh}
                                      toneColors={toneColors}
                                      showHanzi={showHanzi}
                                    />
                                  </div>
                                )}
                                {opt.it && (
                                  <div className="text-xs text-[var(--muted)] mt-0.5">
                                    {isEn ? opt.en || opt.it : opt.it}
                                  </div>
                                )}
                              </div>
                              <span className="text-xs font-extrabold shrink-0">
                                {resolved && optIdx === q.correctIndex
                                  ? '✓'
                                  : resolved && optIdx === chosen
                                  ? '✗'
                                  : ['A', 'B', 'C'][optIdx]}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {resolved && (
                        <div
                          className={`rounded-[4px] px-3.5 py-2.5 text-xs font-semibold ${
                            isOk
                              ? 'bg-[var(--forest-green-light)] text-[#064E3B]'
                              : 'bg-[var(--hsk-red-light)] text-[#7F1D1D]'
                          }`}
                        >
                          <strong>
                            {isOk
                              ? isEn
                                ? 'Correct! '
                                : 'Esatto! '
                              : isEn
                              ? 'Not quite. '
                              : 'Quasi! '}
                          </strong>
                          <PinyinProse
                            text={isEn ? q.explanationEn : q.explanationIt}
                            toneColors={toneColors}
                            showHanzi={showHanzi}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quiz Result Banner + Bridges + Discreet Email Opt-in */}
              {quizStats.finished && (
                <div
                  className={`rounded-[6px] border p-4 sm:p-5 ${
                    quizStats.passed
                      ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/75'
                      : 'border-[#E8D2AC] bg-[var(--gold-light)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-base sm:text-lg font-extrabold text-[var(--ink)]">
                        {quizStats.passed
                          ? isEn
                            ? `Lesson ${lesson.number} Completed! (${quizStats.correct}/${quizStats.total})`
                            : `Lezione ${lesson.number} Completata! (${quizStats.correct}/${quizStats.total})`
                          : isEn
                          ? `Score: ${quizStats.correct}/${quizStats.total} — Review & Try Again`
                          : `Risultato: ${quizStats.correct}/${quizStats.total} — Ripassa e riprova`}
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
                        {quizStats.passed
                          ? isEn
                            ? 'Great job! Move on to the next lesson or reinforce what you learned with audio & speaking practice.'
                            : 'Ottimo lavoro! Prosegui alla prossima lezione oppure consolida subito con ascolto e pronuncia.'
                          : isEn
                          ? 'Review the grammar rules step and retry the mini-quiz to unlock completion.'
                          : 'Rileggi un attimo le regole nello step 2 e riprova il mini-quiz per sbloccare il completamento.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => openLesson(nextLesson.id)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--hsk-red)] px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
                      >
                        {isEn
                          ? `Next: Lesson ${nextLesson.number} →`
                          : `Prossima: Lezione ${nextLesson.number} →`}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onJumpToListeningGym}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <Headphones className="h-3.5 w-3.5 text-[var(--slate-teal)]" />
                      {isEn ? 'Listening Gym' : 'Palestra Ascolto'}
                    </button>
                    <button
                      type="button"
                      onClick={onJumpToPronunciation}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <Mic className="h-3.5 w-3.5 text-[var(--hsk-red)]" />
                      {isEn ? 'Pronunciation Lab' : 'Pronuncia'}
                    </button>
                  </div>

                  {quizStats.passed && (
                    <UpdatesSignupBox
                      lang={lang}
                      sourceScreen={`lesson_complete_${lesson.id}`}
                      connectedEmail={connectedEmail}
                      onSubscribed={onSubscribed}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step Footer Controls */}
          <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIdx <= 0}
              onClick={() => {
                if (stepIdx > 0) setStep(STEPS[stepIdx - 1].key);
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg-sand)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" />
              {isEn ? 'Previous Step' : 'Indietro'}
            </button>

            {stepIdx < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(STEPS[stepIdx + 1].key)}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--slate-teal)] px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer"
              >
                {isEn ? STEPS[stepIdx + 1].labelEn : STEPS[stepIdx + 1].labelIt}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--ink)] px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-[#30353C] transition cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                {isEn ? 'Course Map' : 'Mappa Corso'}
              </button>
            )}
          </div>
        </div>
      </article>

      <WritingQuickModal
        target={writingTarget}
        lang={lang}
        audioSpeed={audioSpeed}
        toneColors={toneColors}
        practicedChars={practicedChars}
        onClose={() => setWritingTarget(null)}
        onCharCompleted={onCharCompleted}
      />
    </div>
  );
};
