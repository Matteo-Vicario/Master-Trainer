import React, { useMemo } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Headphones,
  Keyboard,
  Layers,
  PenTool,
  Scale,
} from 'lucide-react';
import type {
  AppLanguage,
  DailyActivityLog,
  DailyPlanMinutes,
  DiagnosticReport,
  HskLevel,
} from '../types';
import { getLessonsByLevel } from '../data/hsk2LessonsBank';
import { PinyinProse } from '../utils/pinyinProse';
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
  showHanzi?: boolean;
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
  toneColors,
  showHanzi = true,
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
      subIt: todayLog.lessonsDone >= 1 ? 'Completata oggi' : 'Regole, dialogo e verifica',
      subEn: todayLog.lessonsDone >= 1 ? 'Completed today' : 'Rules, dialogue and check',
      done: todayLog.lessonsDone >= 1,
      icon: 'lesson',
      onLaunch: () => onLaunchNextLesson(nextLesson.id),
    };

    const listeningStep: DailyPlanStepAction = {
      id: 'listening',
      labelIt: 'Palestra di ascolto',
      labelEn: 'Listening gym',
      subIt: `${Math.min(todayLog.listeningDone, 10)} / 10 esercizi oggi`,
      subEn: `${Math.min(todayLog.listeningDone, 10)} / 10 exercises today`,
      done: todayLog.listeningDone >= 10,
      icon: 'listening',
      onLaunch: onLaunchListening,
    };

    const flashStep: DailyPlanStepAction = {
      id: 'flash',
      labelIt:
        dueFlashCount > 0
          ? `Flashcard (${Math.min(dueFlashCount, 10)} carte)`
          : 'Flashcard (5 carte)',
      labelEn:
        dueFlashCount > 0
          ? `Flashcards (${Math.min(dueFlashCount, 10)} cards)`
          : 'Flashcards (5 cards)',
      subIt: `${Math.min(todayLog.flashDone, 5)} / 5 ripassate oggi`,
      subEn: `${Math.min(todayLog.flashDone, 5)} / 5 reviewed today`,
      done: todayLog.flashDone >= 5,
      icon: 'flash',
      onLaunch: onLaunchFlash,
    };

    const writingTarget = minutes === 20 ? 5 : 3;
    const writingStep: DailyPlanStepAction = {
      id: 'writing',
      labelIt: `Scrittura caratteri (${writingTarget})`,
      labelEn: `Character writing (${writingTarget})`,
      subIt: `${Math.min(todayLog.writingDone, writingTarget)} / ${writingTarget} caratteri oggi`,
      subEn: `${Math.min(todayLog.writingDone, writingTarget)} / ${writingTarget} characters today`,
      done: todayLog.writingDone >= writingTarget,
      icon: 'writing',
      onLaunch: onLaunchWriting,
    };

    const dictationStep: DailyPlanStepAction = {
      id: 'dictation',
      labelIt: 'Dettato audio (5 frasi)',
      labelEn: 'Audio dictation (5 phrases)',
      subIt: `${Math.min(todayLog.dictationDone, 5)} / 5 completate oggi`,
      subEn: `${Math.min(todayLog.dictationDone, 5)} / 5 completed today`,
      done: todayLog.dictationDone >= 5,
      icon: 'dictation',
      onLaunch: onLaunchDictation,
    };

    const trapsStep: DailyPlanStepAction = {
      id: 'traps',
      labelIt: 'Coppie trappola (5 quesiti)',
      labelEn: 'Trap pairs (5 questions)',
      subIt: `${Math.min(todayLog.trapsDone, 5)} / 5 svolti oggi`,
      subEn: `${Math.min(todayLog.trapsDone, 5)} / 5 done today`,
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
    const props = { className: 'h-4 w-4 text-[var(--muted)]', strokeWidth: 1.6 };
    switch (kind) {
      case 'lesson':
        return <BookOpen {...props} />;
      case 'listening':
        return <Headphones {...props} />;
      case 'writing':
        return <PenTool {...props} />;
      case 'flash':
        return <Layers {...props} />;
      case 'dictation':
        return <Keyboard {...props} />;
      case 'traps':
        return <Scale {...props} />;
    }
  };

  return (
    <section aria-label={isEn ? 'Daily study plan' : 'Piano giornaliero'}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {isEn ? 'Daily plan' : 'Piano giornaliero'}
          </div>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {allDone
                ? isEn
                  ? 'Goal completed'
                  : 'Obiettivo di oggi completato'
                : isEn
                ? `${minutes} minutes today`
                : `Percorso da ${minutes} minuti`}
            </h2>
            <span className="text-sm font-medium text-[var(--muted)] tabular-nums">
              {doneCount}/{steps.length}
            </span>
          </div>
        </div>

        <div
          className="inline-flex items-center border border-[var(--border)] rounded-[5px] bg-[var(--card-white)] p-0.5"
          role="group"
          aria-label={isEn ? 'Daily duration' : 'Durata del piano'}
        >
          {([5, 10, 20] as DailyPlanMinutes[]).map((m) => {
            const active = minutes === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onChangeMinutes(m)}
                className={`min-h-[32px] rounded-[4px] px-2.5 py-1 text-xs font-semibold transition cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {m} min
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Hairline List */}
      <div className="divide-y divide-[var(--border)]">
        {steps.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={st.onLaunch}
            className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={`w-6 text-xs font-semibold tabular-nums shrink-0 ${
                  st.done ? 'text-[var(--forest-green)]' : 'text-[var(--muted)]'
                }`}
              >
                {st.done ? (
                  <Check className="h-4 w-4 text-[var(--forest-green)]" strokeWidth={2} />
                ) : (
                  String(idx + 1).padStart(2, '0')
                )}
              </span>
              <span className="shrink-0">{renderIcon(st.icon)}</span>
              <div className="min-w-0">
                <div
                  className={`text-[15px] font-semibold leading-snug truncate ${
                    st.done ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
                  }`}
                >
                  <PinyinProse
                    text={isEn ? st.labelEn : st.labelIt}
                    toneColors={toneColors}
                    showHanzi={showHanzi}
                  />
                </div>
                <div className="text-[13px] text-[var(--muted)] mt-0.5 truncate">
                  {isEn ? st.subEn : st.subIt}
                </div>
              </div>
            </div>
            <ChevronRight
              className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 transition shrink-0"
              strokeWidth={1.6}
            />
          </button>
        ))}
      </div>

      {/* Strengths & Weaknesses Diagnostic + Zero-Error Final Focus */}
      {(allDone || diagnosticReport.totalTracked >= 2) && (
        <div className="mt-5 pt-5 border-t border-[var(--border)]">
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
