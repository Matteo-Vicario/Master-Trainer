import React, { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  BarChart3,
  BookMarked,
  BookOpen,
  BookText,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Gamepad2,
  Headphones,
  Keyboard,
  Layers,
  ListChecks,
  MessageSquare,
  Mic,
  PenTool,
  Puzzle,
  Radio,
  Scale,
  Search,
  Shapes,
  SlidersHorizontal,
  Star,
  Timer,
} from 'lucide-react';
import type {
  AppLanguage,
  DailyActivityLog,
  DailyPlanMinutes,
  DashboardTab,
  DiagnosticReport,
  ExamAttemptEntry,
  ExamSectionKey,
  ExamTrackKey,
  HskLevel,
  HskkAttemptEntry,
} from '../types';
import { EXAM_TRACKS, getLevelExamSpec } from '../data/examBank';
import { CONFUSABLE_CHAR_GROUPS } from '../data/confusableCharsData';
import { getStoriesByLevel } from '../data/gradedStoriesData';
import { getLessonModulesByLevel, getLessonsByLevel } from '../data/hsk2LessonsBank';
import { RADICALS_DATA } from '../data/radicalsData';
import { ROLEPLAY_SCENARIOS } from '../data/rolePlayData';
import { getTrackInfo } from '../utils/i18n';
import { PinyinProse } from '../utils/pinyinProse';
import { DailyStudyPlanCard } from './DailyStudyPlanCard';

export interface TrackSummaryItem {
  key: ExamTrackKey;
  done: number;
  total: number;
  listenOk: number;
  readOk: number;
  writeOk: number;
  pts: number;
  passed: boolean;
}

interface EditorialHubProps {
  activeTab: DashboardTab;
  level: HskLevel;
  lang: AppLanguage;
  isMobileView: boolean;
  toneColors: boolean;
  showHanzi?: boolean;
  // Metrics (readiness formula untouched)
  readinessPct: number;
  learnedVocab: number;
  vocabTotal: number;
  examDone: number;
  examTotal: number;
  bestScore: number;
  maxScore: number;
  passScore: number;
  errorCount: number;
  dueFlashCount: number;
  completedLessonIds: string[];
  completedStoryIds?: string[];
  masteredRadicalIds?: string[];
  masteredConfusableIds?: string[];
  activeStudyDaysCount?: number;
  completedRolePlayIds?: string[];
  favoriteVocabCount?: number;
  vocabNotesCount?: number;
  hskkHistory?: HskkAttemptEntry[];
  activeTrack: ExamTrackKey;
  trackSummaries: TrackSummaryItem[];
  examHistory?: Record<string, ExamAttemptEntry[]>;
  // Daily plan & diagnostic
  dailyPlanMinutes: DailyPlanMinutes;
  todayLog: DailyActivityLog;
  diagnosticReport: DiagnosticReport;
  focusedReviewCount: number;
  // Actions
  onChangeDailyPlanMinutes: (m: DailyPlanMinutes) => void;
  onResumeExam: () => void;
  onOpenPlacement: () => void;
  onOpenGrammar: () => void;
  onOpenDictionary: (initialFilter?: 'all' | 'favorites') => void;
  onOpenHandsFree: () => void;
  onOpenRolePlay: () => void;
  onOpenPracticalDrills: () => void;
  onOpenArcade: () => void;
  onOpenHsk3Readiness: () => void;
  onOpenAnalyticsBackup: () => void;
  onOpenExamReport: (track?: ExamTrackKey) => void;
  onStartExam: (track: ExamTrackKey, section: ExamSectionKey) => void;
  onLaunchNextLesson: (lessonId: string) => void;
  onOpenLessonsHub: () => void;
  onOpenStories: () => void;
  onOpenRadicals: () => void;
  onOpenConfusables: () => void;
  onOpenToneTrainer: () => void;
  onOpenHskk: () => void;
  onOpenListeningGym: () => void;
  onOpenDictation: () => void;
  onOpenTraps: () => void;
  onOpenWriting: () => void;
  onOpenVocabQuiz: () => void;
  onOpenSentenceBuilder: () => void;
  onOpenSpeaking: () => void;
  onOpenQuickChallenge: () => void;
  onOpenErrors: () => void;
  onOpenFlashcards: () => void;
  onLaunchFocusedReview: () => void;
  onNavigateTab: (tab: DashboardTab) => void;
}

export const EditorialHub: React.FC<EditorialHubProps> = ({
  activeTab,
  level,
  lang,
  isMobileView,
  toneColors,
  showHanzi = true,
  readinessPct,
  learnedVocab,
  vocabTotal,
  examDone,
  examTotal,
  bestScore,
  maxScore,
  passScore,
  errorCount,
  dueFlashCount,
  completedLessonIds,
  completedStoryIds = [],
  masteredRadicalIds = [],
  masteredConfusableIds = [],
  activeStudyDaysCount = 0,
  completedRolePlayIds = [],
  favoriteVocabCount = 0,
  vocabNotesCount = 0,
  hskkHistory = [],
  activeTrack,
  trackSummaries,
  examHistory,
  dailyPlanMinutes,
  todayLog,
  diagnosticReport,
  focusedReviewCount,
  onChangeDailyPlanMinutes,
  onResumeExam,
  onOpenPlacement,
  onOpenGrammar,
  onOpenDictionary,
  onOpenHandsFree,
  onOpenRolePlay,
  onOpenPracticalDrills,
  onOpenArcade,
  onOpenHsk3Readiness,
  onOpenAnalyticsBackup,
  onOpenExamReport,
  onStartExam,
  onLaunchNextLesson,
  onOpenLessonsHub,
  onOpenStories,
  onOpenRadicals,
  onOpenConfusables,
  onOpenToneTrainer,
  onOpenHskk,
  onOpenListeningGym,
  onOpenDictation,
  onOpenTraps,
  onOpenWriting,
  onOpenVocabQuiz,
  onOpenSentenceBuilder,
  onOpenSpeaking,
  onOpenQuickChallenge,
  onOpenErrors,
  onOpenFlashcards,
  onLaunchFocusedReview,
}) => {
  const isEn = lang === 'en';
  const spec = getLevelExamSpec(level);
  const levelLabel = level === 'hsk3' ? 'HSK 3' : level === 'hsk2' ? 'HSK 2' : 'HSK 1';

  const levelLessons = useMemo(() => getLessonsByLevel(level), [level]);
  const levelModules = useMemo(() => getLessonModulesByLevel(level), [level]);
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const completedLessonsCount = useMemo(
    () => levelLessons.filter((l) => completedSet.has(l.id)).length,
    [levelLessons, completedSet]
  );
  const lessonsPct =
    levelLessons.length > 0
      ? Math.round((completedLessonsCount / levelLessons.length) * 100)
      : 0;
  const nextLesson = useMemo(
    () => levelLessons.find((l) => !completedSet.has(l.id)) || levelLessons[0],
    [levelLessons, completedSet]
  );

  const levelSubtitle =
    level === 'hsk1'
      ? isEn
        ? '40 questions · 40 min (20 listening + 20 reading) · 300 words'
        : '40 quesiti · 40 min (20 ascolto + 20 lettura) · 300 vocaboli'
      : level === 'hsk2'
      ? isEn
        ? '60 questions · 55 min (25 listening · 25 reading · 10 writing) · 200 words'
        : '60 quesiti · 55 min (25 ascolto · 25 lettura · 10 scrittura) · 200 vocaboli'
      : isEn
      ? '60 questions · 65 min (25 listening · 25 reading · 10 writing) · 500 new words (1,000 cumulative)'
      : '60 quesiti · 65 min (25 ascolto · 25 lettura · 10 scrittura) · 500 nuovi vocaboli (1.000 cumulativi)';

  const iconProps = { className: 'h-[18px] w-[18px] text-[var(--muted)] shrink-0', strokeWidth: 1.6 };

  // =========================================================================
  // TAB 1: HOME
  // =========================================================================
  if (activeTab === 'home') {
    return (
      <div className={isMobileView ? 'space-y-6' : 'space-y-8'}>
        {/* HERO BAND */}
        <section className="pb-6 border-b border-[var(--border)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--muted)]">
                {levelLabel} · {isEn ? 'HSK 3.0 Exam' : 'Esame HSK 3.0'}
              </div>
              <h1 className="font-editorial text-[28px] sm:text-[34px] font-semibold leading-[1.15] text-[var(--ink)]">
                {level === 'hsk1'
                  ? isEn
                    ? 'Level 1 — Foundation'
                    : 'Livello 1 — Base'
                  : level === 'hsk2'
                  ? isEn
                    ? 'Level 2 — Elementary'
                    : 'Livello 2 — Elementare'
                  : isEn
                  ? 'Level 3 — Intermediate'
                  : 'Livello 3 — Intermedio'}
              </h1>
              <p className="text-[14px] text-[var(--muted)] leading-relaxed">
                {levelSubtitle}
              </p>
            </div>

            <div
              className={`flex flex-wrap items-center gap-2.5 ${
                isMobileView ? 'w-full flex-col sm:flex-row' : 'shrink-0'
              }`}
            >
              <button
                type="button"
                onClick={onResumeExam}
                className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer ${
                  isMobileView ? 'w-full' : ''
                }`}
              >
                <span>{isEn ? 'Resume exam' : 'Riprendi esame'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>

              <button
                type="button"
                onClick={onOpenPlacement}
                className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--ink)] bg-transparent px-4 py-2.5 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer ${
                  isMobileView ? 'w-full' : ''
                }`}
              >
                <Compass className="h-4 w-4" strokeWidth={1.6} />
                <span>{isEn ? 'Level test (2 min)' : 'Test di livello (2 min)'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* READINESS BAND (Formula unchanged; bar strictly empty at 0%; Vocaboli / Quesiti / Punteggio directly below) */}
        <section
          aria-label={isEn ? 'Exam readiness' : 'Prontezza esame'}
          className="pb-6 border-b border-[var(--border)]"
        >
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Exam readiness' : 'Prontezza esame'}
            </div>
            <div className="font-editorial text-[26px] font-semibold leading-none text-[var(--ink)] tabular-nums">
              {readinessPct}%
            </div>
          </div>

          <div
            className="mt-3 h-[4px] w-full bg-[var(--border)] overflow-hidden rounded-[2px]"
            role="progressbar"
            aria-valuenow={readinessPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[var(--ink)] transition-all duration-300"
              style={{ width: `${readinessPct}%` }}
            />
          </div>

          <div
            className={`mt-5 grid grid-cols-3 divide-x divide-[var(--border)] ${
              isMobileView ? 'gap-0' : ''
            }`}
          >
            <div className="pr-3 sm:pr-6">
              <div className="text-[12px] sm:text-[13px] text-[var(--muted)]">
                {isEn ? 'Vocabulary' : 'Vocaboli'}
              </div>
              <div className="mt-1 text-[17px] sm:text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                {learnedVocab}
                <span className="text-[13px] font-normal text-[var(--muted)]">/{vocabTotal}</span>
              </div>
            </div>

            <div className="px-3 sm:px-6">
              <div className="text-[12px] sm:text-[13px] text-[var(--muted)]">
                {isEn ? 'Questions' : 'Quesiti'}
              </div>
              <div className="mt-1 text-[17px] sm:text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                {examDone}
                <span className="text-[13px] font-normal text-[var(--muted)]">/{examTotal}</span>
              </div>
            </div>

            <div className="pl-3 sm:pl-6">
              <div className="text-[12px] sm:text-[13px] text-[var(--muted)]">
                {isEn ? 'Best score' : 'Punteggio'}
              </div>
              <div className="mt-1 text-[17px] sm:text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                {bestScore}
                <span className="text-[13px] font-normal text-[var(--muted)]">/{maxScore}</span>
              </div>
            </div>
          </div>
        </section>

        {/* DAILY PLAN + QUICK SHORTCUTS (Errors & Flashcards) */}
        <div
          className={
            isMobileView
              ? 'space-y-7'
              : 'grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-10 items-start'
          }
        >
          <DailyStudyPlanCard
            level={level}
            lang={lang}
            minutes={dailyPlanMinutes}
            completedLessonIds={completedLessonIds}
            dueFlashCount={dueFlashCount}
            errorCount={errorCount}
            todayLog={todayLog}
            isMobileView={isMobileView}
            toneColors={toneColors}
            showHanzi={showHanzi}
            diagnosticReport={diagnosticReport}
            focusedReviewCount={focusedReviewCount}
            onChangeMinutes={onChangeDailyPlanMinutes}
            onLaunchNextLesson={onLaunchNextLesson}
            onLaunchListening={onOpenListeningGym}
            onLaunchDictation={onOpenDictation}
            onLaunchTraps={onOpenTraps}
            onLaunchWriting={onOpenWriting}
            onLaunchFlash={onOpenFlashcards}
            onLaunchFocusedReview={onLaunchFocusedReview}
          />

          {/* RIGHT / LOWER COLUMN: SHORTCUTS TO ERRORS & FLASHCARDS */}
          <aside
            aria-label={isEn ? 'Quick review' : 'Ripasso rapido'}
            className={isMobileView ? 'pt-2 border-t border-[var(--border)]' : ''}
          >
            <div className="pb-3 border-b border-[var(--border)]">
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {isEn ? 'Quick review' : 'Ripasso rapido'}
              </div>
              <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
                {isEn ? 'Memory and errors' : 'Errori e flashcard'}
              </h2>
            </div>

            <div className="divide-y divide-[var(--border)]">
              <button
                type="button"
                onClick={onOpenErrors}
                className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <AlertCircle
                    className={`h-[18px] w-[18px] shrink-0 ${
                      errorCount > 0 ? 'text-[var(--hsk-red)]' : 'text-[var(--muted)]'
                    }`}
                    strokeWidth={1.6}
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? 'Errors to review' : 'Errori da rivedere'}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                      {errorCount === 0
                        ? isEn
                          ? 'No errors saved'
                          : 'Nessun errore salvato'
                        : isEn
                        ? `${errorCount} items to practice`
                        : `${errorCount} quesiti da ripassare`}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                  strokeWidth={1.6}
                />
              </button>

              <button
                type="button"
                onClick={onOpenFlashcards}
                className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Layers {...iconProps} />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? 'Flashcards' : 'Flashcard'}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                      {isEn
                        ? `${dueFlashCount} cards to learn`
                        : `${dueFlashCount} carte da imparare`}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                  strokeWidth={1.6}
                />
              </button>

              <button
                type="button"
                onClick={() => onOpenDictionary('favorites')}
                className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Star
                    className={`h-[18px] w-[18px] shrink-0 ${
                      favoriteVocabCount > 0 ? 'text-[#B57B1C]' : 'text-[var(--muted)]'
                    }`}
                    strokeWidth={1.6}
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? 'Favorites & notes' : 'Preferiti e note personali'}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                      {isEn
                        ? `${favoriteVocabCount} starred · ${vocabNotesCount} notes · 1,000-word dictionary`
                        : `${favoriteVocabCount} preferiti · ${vocabNotesCount} note · Dizionario 1.000 parole`}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                  strokeWidth={1.6}
                />
              </button>

              <button
                type="button"
                onClick={onOpenHsk3Readiness}
                className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <ClipboardCheck
                    className="h-[18px] w-[18px] text-[var(--hsk-red)] shrink-0"
                    strokeWidth={1.6}
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? 'Ready for HSK 3? Check-up' : 'Check-up "Pronto per HSK 3?"'}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5">
                      {isEn
                        ? '6-pillar diagnostic & targeted recovery'
                        : 'Diagnostica 6 pilastri e recupero automatico'}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                  strokeWidth={1.6}
                />
              </button>

              <button
                type="button"
                onClick={onOpenAnalyticsBackup}
                className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <BarChart3 {...iconProps} />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? 'Heatmap, stats & backup' : 'Heatmap, statistiche e backup'}
                    </div>
                    <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                      {isEn
                        ? `${activeStudyDaysCount} active days · Category stats · JSON backup`
                        : `${activeStudyDaysCount} giorni attivi · Categorie · Backup JSON locale`}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                  strokeWidth={1.6}
                />
              </button>
            </div>
          </aside>
        </div>

        {/* DIRECT ACCESS: STORIES, TONES, RADICALS & HSKK ORAL */}
        <section
          aria-label={isEn ? 'Reading, phonetics, radicals and oral exam' : 'Lettura, fonetica, radicali e orale'}
          className="pt-6 border-t border-[var(--border)]"
        >
          <div className="pb-3 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {levelLabel} · {isEn ? 'New modules' : 'Laboratori & Esame Orale'}
            </div>
            <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--ink)]">
              {isEn
                ? 'Stories, tones, radicals and HSKK'
                : 'Storie, toni, radicali e orale HSKK'}
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 ${
              isMobileView ? '' : 'sm:grid-cols-2'
            } divide-y sm:divide-y-0 border-b border-[var(--border)]`}
          >
            {(() => {
              const levelStories = getStoriesByLevel(level);
              const doneStories = levelStories.filter((s) =>
                completedStoryIds.includes(s.id)
              ).length;
              const lastHskk =
                hskkHistory.length > 0 ? hskkHistory[hskkHistory.length - 1] : null;
              const featured = [
                {
                  id: 'home_arcade',
                  icon: (
                    <Gamepad2
                      className="h-[18px] w-[18px] text-[var(--hsk-red)] shrink-0"
                      strokeWidth={1.7}
                    />
                  ),
                  title: isEn ? 'HSK 1 Arcade Room (6 Minigames)' : 'Sala Giochi HSK 1 (6 Minigiochi)',
                  desc: isEn
                    ? 'Pinyin-first · Match Blitz · Tone Drop · Audio Sniper · Syntax Train · Market · Compass'
                    : 'Pinyin-first · Match Blitz · Tone Drop · Audio Sniper · Treno · Cassa · Bussola',
                  onClick: onOpenArcade,
                },
                {
                  id: 'home_stories',
                  icon: <BookText {...iconProps} />,
                  title: isEn ? 'Graded stories & reading gym' : 'Storie graduate e Palestra Lettura',
                  desc: isEn
                    ? `${doneStories}/${levelStories.length} read · Reading sprint · Tap words for SRS & notes`
                    : `${doneStories}/${levelStories.length} lette · Palestra lettura · Tocco parola e note`,
                  onClick: onOpenStories,
                },
                {
                  id: 'home_tones',
                  icon: <AudioLines {...iconProps} />,
                  title: isEn ? 'Tone & sound trainer' : 'Allenatore di toni e suoni',
                  desc: isEn
                    ? '4 tones · 2-syllable pairs · z/zh, c/ch, q/x'
                    : '4 toni · coppie di sillabe · z/zh, c/ch, q/x',
                  onClick: onOpenToneTrainer,
                },
                {
                  id: 'home_radicals',
                  icon: <Shapes {...iconProps} />,
                  title: isEn ? 'Radicals & confusable Hanzi' : 'Radicali e Caratteri Confusabili',
                  desc: isEn
                    ? `${masteredRadicalIds.length}/${RADICALS_DATA.length} radicals · ${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} confusables`
                    : `${masteredRadicalIds.length}/${RADICALS_DATA.length} radicali · ${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} gruppi confusabili`,
                  onClick: onOpenRadicals,
                },
                {
                  id: 'home_hskk',
                  icon: (
                    <Mic
                      className="h-[18px] w-[18px] text-[var(--hsk-red)] shrink-0"
                      strokeWidth={1.6}
                    />
                  ),
                  title: isEn ? 'HSKK Elementary oral exam' : 'Simulatore Orale HSKK Base',
                  desc: lastHskk
                    ? isEn
                      ? `Last: ${lastHskk.totalPts}/100 · 27 items · 2 tracks`
                      : `Ultimo: ${lastHskk.totalPts}/100 · 27 prove · 2 tracce`
                    : isEn
                    ? '27 official items · 2 tracks · Mic or silent mode'
                    : '27 prove ufficiali · 2 tracce · Con o senza microfono',
                  onClick: onOpenHskk,
                },
              ];

              return featured.map((item, idx) => {
                const gridIdx = idx - 1;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`group w-full py-4 px-2 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer ${
                      !isMobileView && idx === 0
                        ? 'sm:col-span-2 sm:border-b sm:border-[var(--border)]'
                        : !isMobileView && gridIdx % 2 === 1
                        ? 'sm:pl-5 sm:border-l sm:border-[var(--border)]'
                        : 'sm:pr-5'
                    } ${!isMobileView && gridIdx >= 0 && gridIdx < 2 ? 'sm:border-b sm:border-[var(--border)]' : ''}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {item.icon}
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold text-[var(--ink)]">
                          {item.title}
                        </div>
                        <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                      strokeWidth={1.6}
                    />
                  </button>
                );
              });
            })()}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TAB 2: STUDIO (Lezioni, Moduli, Laboratori, Scrittura, Regole)
  // =========================================================================
  if (activeTab === 'study') {
    return (
      <div className={isMobileView ? 'space-y-6' : 'space-y-8'}>
        {/* LESSONS PROGRESS BAND */}
        <section className="pb-6 border-b border-[var(--border)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {levelLabel} · {isEn ? 'Study path' : 'Percorso di studio'}
              </div>
              <h1 className="font-editorial text-[26px] sm:text-[30px] font-semibold leading-tight text-[var(--ink)]">
                {isEn ? 'Guided lessons' : 'Lezioni guidate'}
              </h1>
              <p className="text-[14px] text-[var(--muted)] tabular-nums">
                {isEn
                  ? `${completedLessonsCount} of ${levelLessons.length} completed · 5 modules`
                  : `${completedLessonsCount} di ${levelLessons.length} completate · 5 moduli`}
              </p>
            </div>

            <div className={`flex flex-wrap gap-2.5 ${isMobileView ? 'w-full' : 'shrink-0'}`}>
              <button
                type="button"
                onClick={() => onLaunchNextLesson(nextLesson.id)}
                className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-4 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer ${
                  isMobileView ? 'flex-1' : ''
                }`}
              >
                <span>
                  {completedLessonsCount === 0
                    ? isEn
                      ? `Start Lesson ${nextLesson.number}`
                      : `Inizia Lezione ${nextLesson.number}`
                    : isEn
                    ? `Continue Lesson ${nextLesson.number}`
                    : `Continua Lezione ${nextLesson.number}`}
                </span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>

              <button
                type="button"
                onClick={onOpenLessonsHub}
                className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer ${
                  isMobileView ? 'w-full sm:w-auto' : ''
                }`}
              >
                <span>{isEn ? 'All 15 lessons' : 'Tutte le 15 lezioni'}</span>
              </button>
            </div>
          </div>

          {/* Lesson progress bar — strictly empty at 0% */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[13px] text-[var(--muted)] tabular-nums mb-1.5">
              <span>{isEn ? 'Course progress' : 'Avanzamento lezioni'}</span>
              <span className="font-semibold text-[var(--ink)]">{lessonsPct}%</span>
            </div>
            <div
              className="h-[4px] w-full bg-[var(--border)] overflow-hidden rounded-[2px]"
              role="progressbar"
              aria-valuenow={lessonsPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[var(--ink)] transition-all duration-300"
                style={{ width: `${lessonsPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* 5 MODULES LIST */}
        <section>
          <div className="pb-2.5 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Modules' : 'Moduli'}
            </div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {levelModules.map((mod) => {
              const doneInMod = mod.lessonIds.filter((id) => completedSet.has(id)).length;
              const firstOpen =
                mod.lessonIds.find((id) => !completedSet.has(id)) || mod.lessonIds[0];
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onLaunchNextLesson(firstOpen)}
                  className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-4 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-6 pt-0.5 text-xs font-semibold text-[var(--muted)] tabular-nums shrink-0">
                      {String(mod.number).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-[var(--ink)] leading-snug">
                        <PinyinProse
                          text={isEn ? mod.titleEn : mod.titleIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </div>
                      <div className="text-[13px] text-[var(--muted)] mt-0.5 line-clamp-2">
                        <PinyinProse
                          text={isEn ? mod.subtitleEn : mod.subtitleIt}
                          toneColors={toneColors}
                          showHanzi={showHanzi}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[13px] font-semibold text-[var(--muted)] tabular-nums">
                      {doneInMod}/{mod.lessonIds.length}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)]"
                      strokeWidth={1.6}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* LABS, WRITING & RULES */}
        <section>
          <div className="pb-2.5 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Labs, writing and grammar' : 'Laboratori, scrittura e regole'}
            </div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            <button
              type="button"
              onClick={onOpenStories}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <BookText {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Graded stories & reading gym' : 'Storie graduate e Palestra Lettura'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {(() => {
                      const levelStories = getStoriesByLevel(level);
                      const doneStories = levelStories.filter((s) =>
                        completedStoryIds.includes(s.id)
                      ).length;
                      return isEn
                        ? `${doneStories}/${levelStories.length} read · Timed reading gym · Tap words for SRS & notes`
                        : `${doneStories}/${levelStories.length} lette · Palestra di lettura · Tocco parola, SRS e note`;
                    })()}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenRolePlay}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <MessageSquare {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Branching role-play dialogues' : 'Role-Play situazionali a bivi'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isEn
                      ? `${completedRolePlayIds.length}/${ROLEPLAY_SCENARIOS.length} completed · Restaurant, taxi, hotel, shopping`
                      : `${completedRolePlayIds.length}/${ROLEPLAY_SCENARIOS.length} completati · Ristorante, taxi, hotel, negozio`}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => onOpenDictionary('all')}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Search {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Offline HSK 1–3 dictionary' : 'Dizionario offline HSK 1–3 (1.000 parole)'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isEn
                      ? `Instant Pinyin/IT/EN search · ${favoriteVocabCount} favorites · ${vocabNotesCount} notes`
                      : `Ricerca Pinyin/IT/EN · ${favoriteVocabCount} preferiti · ${vocabNotesCount} note personali`}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenRadicals}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Shapes {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Radicals & Hanzi anatomy' : 'Guida radicali e struttura Hanzi'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isEn
                      ? `${masteredRadicalIds.length}/${RADICALS_DATA.length} mastered · Character breakdown & quiz`
                      : `${masteredRadicalIds.length}/${RADICALS_DATA.length} verificati · Scomposizione caratteri e quiz`}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenConfusables}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Scale {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Confusable Hanzi trainer' : 'Trainer Caratteri Confusabili'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isEn
                      ? `${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} groups · 大/太/天, 买/卖, 请/晴/情 + rapid quiz`
                      : `${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} gruppi · 大/太/天, 买/卖, 请/晴/情 + quiz lampo`}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenDictation}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Keyboard {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Audio dictation' : 'Dettato audio'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5">
                    {isEn
                      ? '2x automatic playback, type in pinyin'
                      : 'Ascolto 2× automatico, trascrizione in pinyin'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenTraps}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Scale {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Trap pairs' : 'Coppie trappola'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5">
                    {isEn
                      ? 'Frequent look-alike and sound-alike distinctions'
                      : 'Distinzioni frequenti d’esame su suoni e parole simili'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenWriting}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <PenTool {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Character writing' : 'Scrittura Tianzige'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5">
                    {isEn
                      ? 'Stroke order animation and guided tracing'
                      : 'Ordine dei tratti e pratica su griglia'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenGrammar}
              className="group w-full py-3.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <BookMarked {...iconProps} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {isEn ? 'Grammar rules' : 'Regole grammaticali'}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5">
                    {isEn
                      ? 'Reference sheets for syntax, particles and tones'
                      : 'Schede di riferimento per sintassi, particelle e toni'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0" strokeWidth={1.6} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TAB 3: ALLENAMENTO (Palestra ascolto, Quiz, Frasi, Pronuncia, Sfida, Errori, Flashcard)
  // =========================================================================
  if (activeTab === 'practice') {
    const practiceItems = [
      {
        id: 'arcade',
        icon: <Gamepad2 className="h-[18px] w-[18px] text-[var(--hsk-red)] shrink-0" strokeWidth={1.7} />,
        title: isEn ? 'HSK 1 Arcade Room (6 Minigames)' : 'Sala Giochi HSK 1 (6 Minigiochi)',
        desc: isEn
          ? 'Pinyin-first rapid learning · Match Blitz · Tone Drop · Audio Sniper · Syntax Train · Market · Visual Compass & Positions'
          : 'Apprendimento rapido Pinyin-first · Match Blitz · Tone Drop · Audio Sniper · Treno Sintassi · Cassa · Bussola & Posizioni',
        onClick: onOpenArcade,
      },
      {
        id: 'listening',
        icon: <Headphones {...iconProps} />,
        title: isEn ? 'Listening gym' : 'Palestra di ascolto',
        desc:
          level === 'hsk3'
            ? isEn
              ? '150 original HSK 3 dialogues · Easy, Medium & Hard'
              : '150 dialoghi originali HSK 3 · Facile, Medio e Difficile'
            : isEn
            ? '265 exercises total · Original dialogues & Parts 1–4'
            : '265 esercizi in totale · Dialoghi originali e Parti 1–4',
        onClick: onOpenListeningGym,
      },
      {
        id: 'hands_free',
        icon: <Radio {...iconProps} />,
        title: isEn ? 'Audio Hands-Free mode' : 'Modalità Audio Hands-Free',
        desc: isEn
          ? 'Continuous review while walking · Recall pause · Slow 0.7x'
          : 'Ripasso audio continuo a mani libere · Pausa richiamo · Lento 0.7×',
        onClick: onOpenHandsFree,
      },
      {
        id: 'tone_trainer',
        icon: <AudioLines {...iconProps} />,
        title: isEn ? 'Tone & minimal-pair trainer' : 'Allenatore di toni e suoni',
        desc: isEn
          ? '4 tones · 2-syllable pairs · z/zh, c/ch, s/sh, q/x'
          : '4 toni · coppie di sillabe · suoni difficili z/zh, c/ch, q/x',
        onClick: onOpenToneTrainer,
      },
      {
        id: 'practical_drills',
        icon: <SlidersHorizontal {...iconProps} />,
        title: isEn
          ? 'Classifiers, numbers, time & prices'
          : 'Classificatori, Numeri, Orari e Prezzi',
        desc: isEn
          ? 'Rapid drills on gè/běn/zhāng, èr vs liǎng, clocks & RMB'
          : 'Palestra rapida su gè/běn/zhāng, èr vs liǎng, orologi e prezzi RMB',
        onClick: onOpenPracticalDrills,
      },
      {
        id: 'vocab',
        icon: <ListChecks {...iconProps} />,
        title: isEn ? 'Vocabulary quiz' : 'Quiz vocaboli',
        desc: isEn
          ? `${vocabTotal} words · ${level === 'hsk2' ? 8 : 9} categories`
          : `${vocabTotal} parole · ${level === 'hsk2' ? 8 : 9} categorie`,
        onClick: onOpenVocabQuiz,
      },
      {
        id: 'confusables',
        icon: <Shapes {...iconProps} />,
        title: isEn ? 'Confusable Hanzi quiz' : 'Caratteri Confusabili — Quiz visivo',
        desc: isEn
          ? `${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} groups · Distinguish 大/太/天, 买/卖, 请/晴/情`
          : `${masteredConfusableIds.length}/${CONFUSABLE_CHAR_GROUPS.length} gruppi · Distingui 大/太/天, 买/卖, 请/晴/情`,
        onClick: onOpenConfusables,
      },
      {
        id: 'sentences',
        icon: <Puzzle {...iconProps} />,
        title: isEn ? 'Sentence builder' : 'Costruzione frasi',
        desc: isEn
          ? 'Word order and exam syntax'
          : 'Ordine delle parole e strutture d’esame',
        onClick: onOpenSentenceBuilder,
      },
      {
        id: 'roleplay',
        icon: <MessageSquare {...iconProps} />,
        title: isEn ? 'Branching role-play' : 'Role-Play situazionali',
        desc: isEn
          ? `${completedRolePlayIds.length}/${ROLEPLAY_SCENARIOS.length} scenes · Real-life dialogues & optional mic`
          : `${completedRolePlayIds.length}/${ROLEPLAY_SCENARIOS.length} scenari · Dialoghi reali con audio e microfono opzionale`,
        onClick: onOpenRolePlay,
      },
      {
        id: 'speaking',
        icon: <Mic {...iconProps} />,
        title: isEn ? 'Pronunciation' : 'Pronuncia',
        desc: isEn
          ? 'Read aloud with microphone feedback'
          : 'Lettura ad alta voce con controllo al microfono',
        onClick: onOpenSpeaking,
      },
      {
        id: 'challenge',
        icon: <Timer {...iconProps} />,
        title: isEn ? 'Quick challenge' : 'Sfida rapida',
        desc: isEn
          ? '5 minutes · 10 mixed exercises'
          : '5 minuti · 10 esercizi misti',
        onClick: onOpenQuickChallenge,
      },
      {
        id: 'errors',
        icon: (
          <AlertCircle
            className={`h-[18px] w-[18px] shrink-0 ${
              errorCount > 0 ? 'text-[var(--hsk-red)]' : 'text-[var(--muted)]'
            }`}
            strokeWidth={1.6}
          />
        ),
        title: isEn ? 'Errors to review' : 'Errori da rivedere',
        desc:
          errorCount === 0
            ? isEn
              ? 'No errors saved'
              : 'Nessun errore salvato'
            : isEn
            ? `${errorCount} saved items`
            : `${errorCount} quesiti salvati`,
        onClick: onOpenErrors,
      },
      {
        id: 'flash',
        icon: <Layers {...iconProps} />,
        title: isEn ? 'Flashcards' : 'Flashcard',
        desc: isEn
          ? `${dueFlashCount} cards to learn`
          : `${dueFlashCount} carte da imparare`,
        onClick: onOpenFlashcards,
      },
    ];

    return (
      <div className="space-y-6">
        <header className="pb-5 border-b border-[var(--border)]">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {levelLabel} · {isEn ? 'Practice' : 'Allenamento'}
          </div>
          <h1 className="mt-1 font-editorial text-[26px] sm:text-[30px] font-semibold leading-tight text-[var(--ink)]">
            {isEn ? 'Daily training' : 'Esercizi e pratica'}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)]">
            {isEn
              ? 'Focused drills on listening, vocabulary, syntax and recall.'
              : 'Esercizi mirati su ascolto, lessico, sintassi e memoria.'}
          </p>
        </header>

        <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
          {practiceItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="group w-full py-4 px-1 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {item.icon}
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--ink)]">
                    {item.title}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {item.desc}
                  </div>
                </div>
              </div>
              <ChevronRight
                className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--ink)] shrink-0"
                strokeWidth={1.6}
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 4: ESAMI (Le 5 simulazioni ufficiali HSK 3.0)
  // =========================================================================
  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[var(--border)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {levelLabel} · {isEn ? 'Official 3.0 format' : 'Formato ufficiale HSK 3.0'}
            </div>
            <h1 className="font-editorial text-[26px] sm:text-[30px] font-semibold leading-tight text-[var(--ink)]">
              {isEn ? '5 Exam Simulations' : '5 Simulazioni d’Esame'}
            </h1>
            <p className="text-[14px] text-[var(--muted)] tabular-nums">
              {level === 'hsk1'
                ? isEn
                  ? `40 questions · 40 min (20 listening + 20 reading) · Pass ${passScore}/${maxScore}`
                  : `40 quesiti · 40 min (20 ascolto + 20 lettura) · Soglia ${passScore}/${maxScore}`
                : level === 'hsk2'
                ? isEn
                  ? `60 questions · 55 min (25 listening 17m · 25 reading 25m · 10 writing 10m) · Pass ${passScore}/${maxScore}`
                  : `60 quesiti · 55 min (25 ascolto 17 min · 25 lettura 25 min · 10 scrittura 10 min) · Soglia ${passScore}/${maxScore}`
                : isEn
                ? `60 questions · 65 min (25 listening 22m · 25 reading 30m · 10 writing 13m) · Pass ${passScore}/${maxScore}`
                : `60 quesiti · 65 min (25 ascolto 22 min · 25 lettura 30 min · 10 scrittura 13 min) · Soglia ${passScore}/${maxScore}`}
            </p>
            {(level === 'hsk2' || level === 'hsk3') && (
              <p className="text-[13px] text-[var(--muted)]">
                {level === 'hsk3'
                  ? isEn
                    ? 'Full HSK 3.0 Level 3 format covering 500 new words (1,000 cumulative) and 150 new handwriting characters.'
                    : 'Formato completo HSK 3.0 Livello 3 su 500 nuovi vocaboli (1.000 cumulativi) e 150 nuovi caratteri di scrittura.'
                  : isEn
                  ? 'Total sitting is ~60 min including 5 min candidate data; 3 min transfer included in listening.'
                  : 'Circa 60 min inclusi 5 min per i dati anagrafici; 3 min per ricopiare le risposte sono compresi.'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenHskk}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] transition-colors cursor-pointer shrink-0"
            >
              <Mic className="h-4 w-4" strokeWidth={1.6} />
              <span>{isEn ? 'HSKK Oral' : 'Orale HSKK'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenHsk3Readiness}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--hsk-red)]/40 bg-[var(--card-white)] px-4 py-2 text-[14px] font-semibold text-[var(--hsk-red)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer shrink-0"
            >
              <ClipboardCheck className="h-4 w-4" strokeWidth={1.6} />
              <span>{isEn ? 'Ready for HSK 3?' : 'Pronto per HSK 3?'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExamReport(activeTrack)}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer shrink-0"
            >
              <BarChart3 className="h-4 w-4 text-[var(--muted)]" strokeWidth={1.6} />
              <span>{isEn ? 'Results (5 by 5)' : 'Risultati 5 in 5'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 5 SIMULATIONS EDITORIAL LIST */}
      <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
        {EXAM_TRACKS.map((track, idx) => {
          const summary = trackSummaries.find((t) => t.key === track.key);
          const done = summary?.done ?? 0;
          const total = summary?.total ?? spec.totalQuestions;
          const pts = summary?.pts ?? 0;
          const passed = summary?.passed ?? false;
          const meta = getTrackInfo(lang, track.key);

          return (
            <div
              key={track.key}
              className="py-4 px-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="w-6 pt-0.5 text-xs font-semibold text-[var(--muted)] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[15px] font-semibold text-[var(--ink)]">
                      {meta.label}
                    </span>
                    <span className="text-[13px] text-[var(--muted)] tabular-nums">
                      {done === 0
                        ? isEn
                          ? 'Not started'
                          : 'Non iniziata'
                        : `${done}/${total} · ${pts}/${maxScore} pt`}
                    </span>
                    {done > 0 && (
                      <span
                        className={`text-[12px] font-semibold ${
                          passed ? 'text-[var(--forest-green)]' : 'text-[var(--hsk-red)]'
                        }`}
                      >
                        {passed
                          ? isEn
                            ? 'Passed'
                            : 'Superata'
                          : isEn
                          ? 'In progress'
                          : 'Da consolidare'}
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] mt-0.5">
                    {isEn
                      ? `${spec.totalQuestions} questions · ${spec.fullMinutes} min`
                      : `${spec.totalQuestions} domande · ${spec.fullMinutes} min`}
                  </div>
                  {(() => {
                    const attempts = examHistory?.[`${level}_${track.key}`] || [];
                    if (attempts.length === 0) return null;
                    const recent = attempts.slice(-4);
                    const sparkW = 64;
                    const sparkH = 18;
                    const pad = 2;
                    const ptsStr =
                      attempts.length >= 2
                        ? attempts
                            .map((a, i) => {
                              const x =
                                pad +
                                (i / Math.max(1, attempts.length - 1)) * (sparkW - pad * 2);
                              const ratio = Math.max(
                                0,
                                Math.min(1, a.totalPts / Math.max(1, a.maxScore))
                              );
                              const y = sparkH - pad - ratio * (sparkH - pad * 2);
                              return `${x.toFixed(1)},${y.toFixed(1)}`;
                            })
                            .join(' ')
                        : '';
                    const passY =
                      sparkH -
                      pad -
                      (passScore / Math.max(1, maxScore)) * (sparkH - pad * 2);
                    const lastAttempt = attempts[attempts.length - 1];
                    const lastRatio = Math.max(
                      0,
                      Math.min(1, lastAttempt.totalPts / Math.max(1, lastAttempt.maxScore))
                    );
                    const lastY = sparkH - pad - lastRatio * (sparkH - pad * 2);
                    return (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[12px] text-[var(--muted)] tabular-nums">
                        <span>
                          {isEn ? 'History:' : 'Storico:'}{' '}
                          {recent.map((a, i) => (
                            <React.Fragment key={`${a.ts}_${i}`}>
                              {i > 0 && <span className="mx-1 text-[var(--muted-light)]">→</span>}
                              <span
                                className={
                                  i === recent.length - 1
                                    ? a.passed
                                      ? 'font-semibold text-[var(--forest-green)]'
                                      : 'font-semibold text-[var(--hsk-red)]'
                                    : ''
                                }
                              >
                                {a.totalPts}
                              </span>
                            </React.Fragment>
                          ))}{' '}
                          pt
                        </span>
                        {attempts.length >= 2 && (
                          <svg
                            width={sparkW}
                            height={sparkH}
                            viewBox={`0 0 ${sparkW} ${sparkH}`}
                            aria-hidden="true"
                            className="overflow-visible shrink-0"
                          >
                            <line
                              x1={pad}
                              x2={sparkW - pad}
                              y1={passY}
                              y2={passY}
                              stroke="var(--border-strong)"
                              strokeWidth="0.75"
                              strokeDasharray="2 2"
                            />
                            <polyline
                              fill="none"
                              stroke="var(--ink)"
                              strokeWidth="1.4"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={ptsStr}
                            />
                            <circle
                              cx={sparkW - pad}
                              cy={lastY}
                              r="2.2"
                              fill={lastAttempt.passed ? 'var(--forest-green)' : 'var(--hsk-red)'}
                            />
                          </svg>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Clean inline section actions: Ascolto · Lettura · [Scrittura] · Completo */}
              <div className="flex flex-wrap items-center gap-2 pl-9 sm:pl-0 shrink-0">
                <button
                  type="button"
                  onClick={() => onStartExam(track.key, 'listen')}
                  className="min-h-[36px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                >
                  {isEn ? 'Listening' : 'Ascolto'}
                </button>
                <button
                  type="button"
                  onClick={() => onStartExam(track.key, 'read')}
                  className="min-h-[36px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                >
                  {isEn ? 'Reading' : 'Lettura'}
                </button>
                {spec.writeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onStartExam(track.key, 'write')}
                    className="min-h-[36px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                  >
                    {isEn ? 'Writing' : 'Scrittura'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartExam(track.key, 'all')}
                  className="min-h-[36px] rounded-[5px] bg-[var(--hsk-red)] px-3.5 py-1.5 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer"
                >
                  {isEn ? 'Full' : 'Completo'}
                </button>
                {done > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenExamReport(track.key)}
                    className="min-h-[36px] rounded-[5px] px-2 py-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                    title={isEn ? 'Open 5-by-5 review' : 'Apri revisione 5 in 5'}
                  >
                    <BookOpen className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* HSKK ELEMENTARY ORAL EXAM SIMULATOR */}
      <section className="pt-2">
        <div className="pb-2.5 border-b border-[var(--border)]">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            HSKK 初级 · {isEn ? 'Oral Exam' : 'Esame Orale'}
          </div>
        </div>
        <div className="py-4 px-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border)]">
          <div className="flex items-start gap-3.5 min-w-0">
            <Mic className="h-[18px] w-[18px] text-[var(--hsk-red)] shrink-0 mt-0.5" strokeWidth={1.6} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[16px] font-semibold text-[var(--ink)]">
                  {isEn ? 'HSKK Elementary Oral Simulator' : 'Simulatore Orale HSKK Base'}
                </span>
                {hskkHistory.length > 0 && (() => {
                  const last = hskkHistory[hskkHistory.length - 1];
                  return (
                    <span
                      className={`text-[12px] font-semibold tabular-nums ${
                        last.passed ? 'text-[var(--forest-green)]' : 'text-[var(--hsk-red)]'
                      }`}
                    >
                      {isEn ? 'Last:' : 'Ultimo:'} {last.totalPts}/100
                    </span>
                  );
                })()}
              </div>
              <div className="text-[13px] text-[var(--muted)] mt-0.5 tabular-nums">
                {isEn
                  ? '27 official items · Part I (15 repeat) · Part II (10 reply) · Part III (2 open) · Pass 60/100'
                  : '27 prove ufficiali · Parte I (15 ripeti) · Parte II (10 rispondi) · Parte III (2 aperte) · Soglia 60/100'}
              </div>
              <div className="text-[12px] text-[var(--muted-light)] mt-0.5">
                {isEn
                  ? '2 full tracks (A & B) · Local Mandarin mic check & temporary voice replay · Works without mic too'
                  : '2 tracce complete (A e B) · Microfono mandarino locale e riascolto voce · Funziona anche senza microfono'}
              </div>
            </div>
          </div>

          <div className="pl-8 sm:pl-0 shrink-0">
            <button
              type="button"
              onClick={onOpenHskk}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Open HSKK Simulator' : 'Apri Simulatore HSKK'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
