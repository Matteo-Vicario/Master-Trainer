import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Headphones,
  Layers,
  PenTool,
  Sparkles,
} from 'lucide-react';
import type {
  AppLanguage,
  DailyActivityLog,
  DailyPlanMinutes,
  DiagnosticReport,
  HskLevel,
} from '../types';
import { getLessonsByLevel } from '../data/hsk2LessonsBank';
import { SprintDiagnosticCard } from './SprintDiagnosticCard';

export interface DailyPlanStepAction {
  id: string;
  labelIt: string;
  labelEn: string;
  subIt: string;
  subEn: string;
  done: boolean;
  icon: 'lesson' | 'listening' | 'dictation' | 'traps' | 'writing' | 'flash';
  onLaunch: () => void;
}

interface DailyStudyPlanCardProps {
  level: HskLevel;
  lang: AppLanguage;
  minutes: DailyPlanMinutes;
  completedLessonIds: string[];
  dueFlashCount: number;
  errorCount: number;
  todayLog: DailyActivityLog;
  isMobileView: boolean;
  toneColors: boolean;
  diagnosticReport: DiagnosticReport;
  focusedReviewCount: number;
  onChangeMinutes: (m: DailyPlanMinutes) => void;
  onLaunchNextLesson: (lessonId: string) => void;
  onLaunchListening: () => void;
  onLaunchDictation: () => void;
  onLaunchTraps: () => void;
  onLaunchWriting: () => void;
  onLaunchFlash: () => void;
  onLaunchFocusedReview: () => void;
}

export const DailyStudyPlanCard: React.FC<DailyStudyPlanCardProps> = ({
  level,
  lang,
  minutes,
  completedLessonIds,
  dueFlashCount,
  errorCount,
  todayLog,
  isMobileView,
  toneColors,
  diagnosticReport,
  focusedReviewCount,
  onChangeMinutes,
  onLaunchNextLesson,
  onLaunchListening,
  onLaunchDictation,
  onLaunchTraps,
  onLaunchWriting,
  onLaunchFlash,
  onLaunchFocusedReview,
}) => {
  const isEn = lang === 'en';
  const levelLessons = useMemo(() => getLessonsByLevel(level), [level]);
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const nextLesson = useMemo(
    () => levelLessons.find((l) => !completedSet.has(l.id)) || levelLessons[0],
    [levelLessons, completedSet]
  );

  const steps: DailyPlanStepAction[] = useMemo(() => {
    const lessonStep: DailyPlanStepAction = {
      id: 'lesson',
      labelIt: `Lezione ${nextLesson.number}: ${nextLesson.titleIt}`,
      labelEn: `Lesson ${nextLesson.number}: ${nextLesson.titleEn}`,
      subIt: todayLog.lessonsDone >= 1 ? 'Completata oggi' : 'Regole + dialogo + mini-quiz',
      subEn: todayLog.lessonsDone >= 1 ? 'Done today' : 'Rules + dialogue + mini-quiz',
      done: todayLog.lessonsDone >= 1,
      icon: 'lesson',
      onLaunch: () => onLaunchNextLesson(nextLesson.id),
    };

    const listeningStep: DailyPlanStepAction = {
      id: 'listening',
      labelIt: 'Palestra Ascolto (10 domande)',
      labelEn: 'Listening Gym (10 questions)',
      subIt: `${Math.min(todayLog.listeningDone, 10)}/10 svolte oggi`,
      subEn: `${Math.min(todayLog.listeningDone, 10)}/10 done today`,
      done: todayLog.listeningDone >= 10,
      icon: 'listening',
      onLaunch: onLaunchListening,
    };

    const flashStep: DailyPlanStepAction = {
      id: 'flash',
      labelIt: dueFlashCount > 0 ? `Ripasso Flashcard SRS (${Math.min(dueFlashCount, 10)})` : 'Flashcard SRS (5 carte)',
      labelEn: dueFlashCount > 0 ? `SRS Flashcards (${Math.min(dueFlashCount, 10)} due)` : 'SRS Flashcards (5 cards)',
      subIt: `${Math.min(todayLog.flashDone, 5)}/5 ripassate oggi`,
      subEn: `${Math.min(todayLog.flashDone, 5)}/5 reviewed today`,
      done: todayLog.flashDone >= 5,
      icon: 'flash',
      onLaunch: onLaunchFlash,
    };

    const writingTarget = minutes === 20 ? 5 : 3;
    const writingStep: DailyPlanStepAction = {
      id: 'writing',
      labelIt: `Scrittura Tianzige (${writingTarget} caratteri)`,
      labelEn: `Tianzige Writing (${writingTarget} characters)`,
      subIt: `${Math.min(todayLog.writingDone, writingTarget)}/${writingTarget} praticati oggi`,
      subEn: `${Math.min(todayLog.writingDone, writingTarget)}/${writingTarget} practiced today`,
      done: todayLog.writingDone >= writingTarget,
      icon: 'writing',
      onLaunch: onLaunchWriting,
    };

    const dictationStep: DailyPlanStepAction = {
      id: 'dictation',
      labelIt: 'Dettato Audio con Pinyin (5 frasi)',
      labelEn: 'Audio Dictation with Pinyin (5 phrases)',
      subIt: `${Math.min(todayLog.dictationDone, 5)}/5 completate oggi`,
      subEn: `${Math.min(todayLog.dictationDone, 5)}/5 completed today`,
      done: todayLog.dictationDone >= 5,
      icon: 'dictation',
      onLaunch: onLaunchDictation,
    };

    const trapsStep: DailyPlanStepAction = {
      id: 'traps',
      labelIt: 'Quiz Coppie Trappola (5 domande)',
      labelEn: 'Trap Pairs Ear Quiz (5 questions)',
      subIt: `${Math.min(todayLog.trapsDone, 5)}/5 riconosciute oggi`,
      subEn: `${Math.min(todayLog.trapsDone, 5)}/5 nailed today`,
      done: todayLog.trapsDone >= 5,
      icon: 'traps',
      onLaunch: onLaunchTraps,
    };

    if (minutes === 5) {
      return [flashStep, errorCount > 0 ? trapsStep : dictationStep];
    }
    if (minutes === 10) {
      return [lessonStep, listeningStep, writingStep];
    }
    return [lessonStep, listeningStep, dictationStep, writingStep];
  }, [
    minutes,
    nextLesson,
    todayLog,
    dueFlashCount,
    errorCount,
    onLaunchNextLesson,
    onLaunchListening,
    onLaunchFlash,
    onLaunchWriting,
    onLaunchDictation,
    onLaunchTraps,
  ]);

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length && steps.length > 0;

  const renderIcon = (kind: DailyPlanStepAction['icon']) => {
    switch (kind) {
      case 'lesson':
        return <BookOpen className="h-4 w-4 text-[var(--hsk-red)]" />;
      case 'listening':
        return <Headphones className="h-4 w-4 text-[var(--slate-teal)]" />;
      case 'writing':
        return <PenTool className="h-4 w-4 text-[var(--ink)]" />;
      case 'flash':
        return <Layers className="h-4 w-4 text-[var(--gold)]" />;
      default:
        return <Sparkles className="h-4 w-4 text-[var(--slate-teal-dark)]" />;
    }
  };

  return (
    <section
      className={`rounded-2xl border bg-white shadow-xs ${
        allDone ? 'border-[#86EFAC]' : 'border-[var(--border)]'
      } ${isMobileView ? 'p-4' : 'p-5'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
            <CalendarCheck2 className="h-4 w-4 shrink-0" />
            <span>{isEn ? 'Daily Study Plan' : 'Piano di Studio di Oggi'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[var(--forest-green)]">
              {doneCount}/{steps.length} {isEn ? 'done' : 'completati'}
            </span>
          </div>
          <h3 className="mt-0.5 text-base sm:text-lg font-extrabold text-[var(--ink)]">
            {allDone
              ? isEn
                ? 'Today’s goal reached! Keep going or review freely.'
                : 'Obiettivo di oggi centrato! Ottima costanza.'
              : isEn
              ? `Your guided ${minutes}-minute ${level.toUpperCase()} routine`
              : `Il tuo percorso guidato da ${minutes} minuti (${level.toUpperCase()})`}
          </h3>
        </div>

        {/* Quick 5 / 10 / 20 min Selector */}
        <div
          className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-1 gap-1"
          role="group"
          aria-label={isEn ? 'Daily study time' : 'Tempo di studio giornaliero'}
        >
          {([5, 10, 20] as DailyPlanMinutes[]).map((m) => {
            const active = minutes === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onChangeMinutes(m)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-extrabold transition cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[var(--ink)] text-white shadow-2xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {m} min
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Cards */}
      <div
        className={`mt-3.5 grid gap-2.5 ${
          isMobileView
            ? 'grid-cols-1'
            : steps.length === 2
            ? 'grid-cols-1 md:grid-cols-2'
            : steps.length === 3
            ? 'grid-cols-1 md:grid-cols-3'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {steps.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={st.onLaunch}
            className={`rounded-xl border p-3 text-left transition cursor-pointer flex items-center justify-between gap-3 ${
              st.done
                ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/45 hover:bg-[var(--forest-green-light)]/70'
                : 'border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-white hover:border-[var(--slate-teal)]'
            }`}
          >
            <div className="min-w-0 flex items-start gap-2.5">
              <div className="mt-0.5 shrink-0">
                {st.done ? (
                  <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)]" />
                ) : (
                  renderIcon(st.icon)
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-[var(--muted)] tabular-nums">
                  {isEn ? `Step ${idx + 1}` : `Step ${idx + 1}`}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-[var(--ink)] leading-snug line-clamp-1">
                  {isEn ? st.labelEn : st.labelIt}
                </div>
                <div className="text-[11px] font-semibold text-[var(--muted)] mt-0.5 truncate">
                  {isEn ? st.subEn : st.subIt}
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--slate-teal-dark)] shrink-0" />
          </button>
        ))}
      </div>

      {/* Strengths & Weaknesses (Session + 7-Day Memory) + Zero-Error Final Focus */}
      {(allDone || diagnosticReport.totalTracked >= 2) && (
        <div className="mt-4 pt-4 border-t border-[var(--border)]">
          <SprintDiagnosticCard
            report={diagnosticReport}
            lang={lang}
            toneColors={toneColors}
            reviewCount={focusedReviewCount}
            variant="compact"
            highlightReady={allDone}
            onStartFocusedReview={onLaunchFocusedReview}
          />
        </div>
      )}
    </section>
  );
};
