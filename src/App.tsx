import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppLanguage,
  AppState,
  AudioSpeed,
  BillingCycle,
  DailyActivityLog,
  DailyPlanMinutes,
  DashboardTab,
  DiagnosticEvent,
  ExamAttemptEntry,
  ExamOption,
  ExamQuestion,
  ExamSectionKey,
  ExamSubPartKey,
  ExamTrackKey,
  FocusedReviewItem,
  HskLevel,
  HskkAttemptEntry,
  ListeningDifficulty,
  ListeningSubPartKey,
  PlanTier,
  PracticalDrillCategory,
  ProFeatureKey,
  SrsCardState,
  SrsRating,
  ToneDrillCategory,
  TrainingMode,
  VocabCategoryKey,
  VocabItem,
  WritingTargetItem,
} from './types';
import {
  EXAM_TRACKS,
  getExamBankByLevel,
  getExamSectionsForLevel,
  getExamSubPartsForLevel,
  getLevelExamSpec,
} from './data/examBank';
import {
  LISTENING_DIFFICULTY_LIST,
  LISTENING_DIFFICULTY_MAP,
  type ListeningSessionSize,
  getListeningGymByLevel,
  pickListeningSessionIds,
} from './data/listeningGymBank';
import { CATEGORIES, RAW_VOCAB, getTokenPinyin } from './data/vocabData';
import { HSK2_VOCAB } from './data/hsk2VocabData';
import { HSK3_VOCAB } from './data/hsk3VocabData';
import {
  type ListeningPhase,
  playExamListening2x,
  setPreferredVoiceUri,
  speakSingleText,
  stopAudio,
} from './utils/audioEngine';
import { PinyinText } from './utils/toneColor';
import { PinyinProse, hanziToPinyin } from './utils/pinyinProse';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isAdminUser } from './firebase';
import {
  deleteUserProgressFromCloud,
  extractCloudProgress,
  loadUserProgressFromCloud,
  mergeLocalAndCloudProgress,
  saveUserProgressToCloud,
  signInWithGooglePopup,
  signOutCloudAccount,
} from './utils/cloudSync';
import {
  ENABLE_CLOUD_LOGIN,
  ENABLE_PREVIEW_PLAN_SWITCHER,
  HSK1_OPTIONAL_EMAIL_PROMPT_KEY,
  IS_FREE_OPEN_MODE,
  IS_WAITLIST_LAUNCH,
  WAITLIST_LOCAL_KEY,
  canAccessDiagnosticReport,
  canAccessTrack,
  hasFeatureAccess,
} from './utils/entitlements';
import {
  UI_STRINGS,
  getCategoryLabelLocalized,
  getSectionLabel,
  getSubPartDesc,
  getSubPartLabel,
  getTrackInfo,
} from './utils/i18n';
import {
  countSrsDueToday,
  enqueueVocabIdsToPrioritySrs,
  extractVocabIdsFromChineseTexts,
  getSrsCardStatus,
  previewSrsIntervals,
  reviewSrsCard,
  sortVocabBySrsPriority,
  sortVocabSmartRandom,
} from './utils/srsEngine';
import { buildVocabRecognitionTip } from './utils/vocabRecognitionTips';
import {
  type ChallengeItem,
  buildAdaptiveFiveMinuteChallenge,
  getLocalDateKey,
  updateDailyStreak,
} from './utils/challengeBuilder';
import { ExamReportModal } from './components/ExamReportModal';
import { GrammarGuideModal } from './components/GrammarGuideModal';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { PaywallModal } from './components/PaywallModal';
import { SettingsModal } from './components/SettingsModal';
import {
  InlinePronunciationChecker,
  PronunciationStudio,
} from './components/PronunciationStudio';
import { FiveMinuteChallengeView } from './components/FiveMinuteChallengeView';
import { PlacementTestModal } from './components/PlacementTestModal';
import { ExamImageChoiceGrid, type ExamImageChoiceItem } from './components/ExamSceneIllustration';
import { UpdatesSignupBox } from './components/UpdatesSignupBox';
import { LessonsView } from './components/LessonsView';
import { DictationView } from './components/DictationView';
import { TrapPairsView } from './components/TrapPairsView';
import { WritingStudioView } from './components/WritingStudioView';
import { WritingQuickModal } from './components/WritingQuickModal';
import { EditorialHub } from './components/EditorialHub';
import { FocusedReviewView } from './components/FocusedReviewView';
import { StoriesView } from './components/StoriesView';
import { ToneTrainerView } from './components/ToneTrainerView';
import { RadicalsView, type RadicalsViewTab } from './components/RadicalsView';
import { HskkSimulatorView } from './components/HskkSimulatorView';
import { DictionaryModal } from './components/DictionaryModal';
import { AudioHandsFreeView } from './components/AudioHandsFreeView';
import { RolePlayView } from './components/RolePlayView';
import { PracticalDrillsView } from './components/PracticalDrillsView';
import { Hsk3ReadinessView } from './components/Hsk3ReadinessView';
import { ArcadeHubView } from './components/ArcadeHubView';
import { StudyAnalyticsBackupView } from './components/StudyAnalyticsBackupView';
import { PinyinCharInput } from './components/PinyinCharInput';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { getDictationByLevel } from './data/dictationData';
import { getTrapPairsByLevel } from './data/trapPairsData';
import {
  analyzeTokenDiff,
  buildDiagnosticReport,
  buildFocusedReviewRound,
  createDiagnosticEvent,
  detectTopicFromText,
  pruneDiagnosticEvents,
} from './utils/diagnosticEngine';
import {
  getLessonsByLevel,
  getLevelForLessonId,
} from './data/hsk2LessonsBank';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Dumbbell,
  FileCheck2,
  Headphones,
  Home,
  Layers,
  Monitor,
  PenTool,
  RotateCcw,
  Search,
  Settings,
  Shuffle,
  Smartphone,
  Star,
  StickyNote,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useDeviceViewMode } from './utils/deviceMode';

const STORAGE_KEY = 'hsk1_master_trainer_v3_clean';

function createEmptyDailyLog(date: string): DailyActivityLog {
  return {
    date,
    lessonsDone: 0,
    listeningDone: 0,
    dictationDone: 0,
    trapsDone: 0,
    writingDone: 0,
    flashDone: 0,
    errorsDone: 0,
  };
}

function ensureTodayLog(log?: DailyActivityLog): DailyActivityLog {
  const today = getLocalDateKey();
  if (log && log.date === today) {
    return {
      ...createEmptyDailyLog(today),
      ...log,
    };
  }
  return createEmptyDailyLog(today);
}

function recordStudyActivity(
  history: Record<string, number> | undefined,
  delta = 1
): Record<string, number> {
  const today = getLocalDateKey();
  const next: Record<string, number> = { ...(history || {}) };
  next[today] = (next[today] || 0) + Math.max(1, delta);
  const keys = Object.keys(next).sort();
  if (keys.length > 140) {
    for (const oldKey of keys.slice(0, keys.length - 140)) {
      delete next[oldKey];
    }
  }
  return next;
}

const DEFAULT_STATE: AppState = {
  screen: 'dashboard',
  level: 'hsk1',
  mode: 'exam',
  examTrack: 'prova1',
  examSection: 'listen',
  examSubPart: 'all',
  listeningDifficulty: 'easy',
  listeningSubPart: 'all',
  errorTrackFilter: 'all',
  category: 'all',
  autoAudio: true,
  audioSpeed: 1,
  blindMode: true,
  examDeferredGrading: true,
  showPinyin: true,
  showHanzi: true,
  toneColors: false,
  flashAudioOnly: false,
  flashSrsSort: true,
  score: 0,
  streak: 0,
  answered: 0,
  correct: 0,
  masteredIds: [],
  errorIds: [],
  errorKinds: {},
  examAnswers: {},
  listeningGymAnswers: {},
  completedLessonIds: [],
  activeLessonId: 'hsk1_l01',
  srsCards: {},
  dailyChallenge: {
    dailyStreak: 0,
    lastCompletedDate: null,
    totalCompleted: 0,
  },
  dailyPlanMinutes: 10,
  practicedChars: [],
  dailyActivityLog: createEmptyDailyLog(getLocalDateKey()),
  studyActivityHistory: {},
  diagnosticEvents: [],
  subscription: {
    plan: 'free',
    billingCycle: 'yearly',
    source: 'local_preview',
    cloudConnected: false,
    cloudEmail: null,
  },
  language: 'it',
  hsk2IncludeHsk1: false,
  hsk3IncludePrev: false,
  preferredVoiceUri: '',
  examHistory: {},
  completedStoryIds: [],
  storyQuizBest: {},
  toneDrillStats: {},
  masteredRadicalIds: [],
  masteredConfusableIds: [],
  hskkHistory: [],
  completedRolePlayIds: [],
  practicalDrillStats: {},
  favoriteVocabIds: [],
  vocabNotes: {},
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const mergedSub = {
        ...DEFAULT_STATE.subscription,
        ...(parsed.subscription || {}),
      };
      const hasWaitlist = Boolean(localStorage.getItem(WAITLIST_LOCAL_KEY));
      const safeLang: AppLanguage = parsed.language === 'en' ? 'en' : 'it';
      const safeLevel: HskLevel =
        parsed.level === 'hsk3' ? 'hsk3' : parsed.level === 'hsk2' ? 'hsk2' : 'hsk1';
      const safeTrack: ExamTrackKey =
        parsed.examTrack &&
        canAccessTrack(mergedSub.plan, parsed.examTrack, hasWaitlist, safeLevel)
          ? parsed.examTrack
          : 'prova1';
      const safeSpeed: AudioSpeed =
        parsed.audioSpeed === 0.8 || parsed.audioSpeed === 1.15 ? parsed.audioSpeed : 1;
      const safeDiff: ListeningDifficulty =
        parsed.listeningDifficulty === 'medium' || parsed.listeningDifficulty === 'hard'
          ? parsed.listeningDifficulty
          : 'easy';
      const safeListeningSubPart: ListeningSubPartKey =
        parsed.listeningSubPart === 'L1' ||
        parsed.listeningSubPart === 'L2' ||
        parsed.listeningSubPart === 'L3' ||
        parsed.listeningSubPart === 'L4'
          ? parsed.listeningSubPart
          : 'all';
      return {
        ...DEFAULT_STATE,
        ...parsed,
        level: safeLevel,
        audioSpeed: safeSpeed,
        examDeferredGrading: parsed.examDeferredGrading !== false,
        showHanzi: parsed.showHanzi !== false,
        examTrack: safeTrack,
        listeningDifficulty: safeDiff,
        listeningSubPart: safeListeningSubPart,
        listeningGymAnswers: parsed.listeningGymAnswers || {},
        completedLessonIds: Array.isArray(parsed.completedLessonIds)
          ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
          : [],
        activeLessonId:
          typeof parsed.activeLessonId === 'string' &&
          (parsed.activeLessonId.startsWith('hsk1_l') ||
            parsed.activeLessonId.startsWith('hsk2_l') ||
            parsed.activeLessonId.startsWith('hsk3_l'))
            ? parsed.activeLessonId
            : safeLevel === 'hsk3'
            ? 'hsk3_l01'
            : safeLevel === 'hsk2'
            ? 'hsk2_l01'
            : 'hsk1_l01',
        srsCards: parsed.srsCards || {},
        dailyChallenge: {
          ...DEFAULT_STATE.dailyChallenge,
          ...(parsed.dailyChallenge || {}),
        },
        dailyPlanMinutes:
          parsed.dailyPlanMinutes === 5 || parsed.dailyPlanMinutes === 20
            ? parsed.dailyPlanMinutes
            : 10,
        practicedChars: Array.isArray(parsed.practicedChars)
          ? parsed.practicedChars.filter((c): c is string => typeof c === 'string')
          : [],
        dailyActivityLog: ensureTodayLog(parsed.dailyActivityLog),
        studyActivityHistory:
          parsed.studyActivityHistory &&
          typeof parsed.studyActivityHistory === 'object' &&
          !Array.isArray(parsed.studyActivityHistory)
            ? Object.fromEntries(
                Object.entries(parsed.studyActivityHistory)
                  .filter(
                    ([k, v]) =>
                      /^\d{4}-\d{2}-\d{2}$/.test(k) &&
                      typeof v === 'number' &&
                      Number.isFinite(v) &&
                      v > 0
                  )
                  .slice(-140)
              )
            : {},
        diagnosticEvents: pruneDiagnosticEvents(parsed.diagnosticEvents),
        subscription: mergedSub,
        language: safeLang,
        hsk2IncludeHsk1: Boolean(parsed.hsk2IncludeHsk1),
        hsk3IncludePrev: Boolean(parsed.hsk3IncludePrev),
        preferredVoiceUri:
          typeof parsed.preferredVoiceUri === 'string' ? parsed.preferredVoiceUri : '',
        examHistory:
          parsed.examHistory && typeof parsed.examHistory === 'object' && !Array.isArray(parsed.examHistory)
            ? parsed.examHistory
            : {},
        completedStoryIds: Array.isArray(parsed.completedStoryIds)
          ? parsed.completedStoryIds.filter((id): id is string => typeof id === 'string')
          : [],
        storyQuizBest:
          parsed.storyQuizBest && typeof parsed.storyQuizBest === 'object' && !Array.isArray(parsed.storyQuizBest)
            ? parsed.storyQuizBest
            : {},
        toneDrillStats:
          parsed.toneDrillStats && typeof parsed.toneDrillStats === 'object' && !Array.isArray(parsed.toneDrillStats)
            ? parsed.toneDrillStats
            : {},
        masteredRadicalIds: Array.isArray(parsed.masteredRadicalIds)
          ? parsed.masteredRadicalIds.filter((id): id is string => typeof id === 'string')
          : [],
        masteredConfusableIds: Array.isArray(parsed.masteredConfusableIds)
          ? parsed.masteredConfusableIds.filter((id): id is string => typeof id === 'string')
          : [],
        hskkHistory: Array.isArray(parsed.hskkHistory) ? parsed.hskkHistory.slice(-20) : [],
        completedRolePlayIds: Array.isArray(parsed.completedRolePlayIds)
          ? parsed.completedRolePlayIds.filter((id): id is string => typeof id === 'string')
          : [],
        practicalDrillStats:
          parsed.practicalDrillStats &&
          typeof parsed.practicalDrillStats === 'object' &&
          !Array.isArray(parsed.practicalDrillStats)
            ? parsed.practicalDrillStats
            : {},
        favoriteVocabIds: Array.isArray(parsed.favoriteVocabIds)
          ? parsed.favoriteVocabIds.filter((id): id is string => typeof id === 'string')
          : [],
        vocabNotes:
          parsed.vocabNotes &&
          typeof parsed.vocabNotes === 'object' &&
          !Array.isArray(parsed.vocabNotes)
            ? Object.fromEntries(
                Object.entries(parsed.vocabNotes).filter(
                  ([k, v]) => typeof k === 'string' && typeof v === 'string' && v.trim().length > 0
                )
              )
            : {},
        // Always start on the clear Home Dashboard so the learner chooses their activity
        screen: 'dashboard',
      };
    }
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return { ...DEFAULT_STATE };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

type PoolItem =
  | (ExamQuestion & { _kind: 'exam' })
  | (VocabItem & { _kind: 'quiz' | 'sentence' | 'flash' | 'pronunciation' });

interface ShuffledExamOpt extends ExamOption {
  isCorrect: boolean;
  origIdx: number;
}

interface ExamDraftEntry {
  selectedIdx: number;
  isCorrect: boolean;
  selectedZh?: string;
  selectedPy?: string;
  selectedIt?: string;
  selectedEn?: string;
}

interface SbTile {
  uid: number;
  text: string;
  py: string;
  used: boolean;
}

interface SbAnswerTile {
  uid: number;
  text: string;
  py: string;
  bankIdx: number;
}

interface FeedbackState {
  isOk: boolean;
  title: string;
  subtitle: string;
  zh: string;
  py: string;
  it: string;
  note?: string;
  wrongChoice?: {
    hanzi: string;
    pinyin: string;
    meaning: string;
  };
  quickTip?: string;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const showHanzi = state.showHanzi !== false;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isResolved, setIsResolved] = useState(false);
  const [isSpeaking2x, setIsSpeaking2x] = useState(false);
  const [listeningPhase, setListeningPhase] = useState<ListeningPhase | null>(null);

  // Shuffled options & selections for current question
  const [examOpts, setExamOpts] = useState<ShuffledExamOpt[]>([]);
  const [selectedExamOptIdx, setSelectedExamOptIdx] = useState<number | null>(null);
  const [w2AssistedMode, setW2AssistedMode] = useState(false);
  const [w2TypedChar, setW2TypedChar] = useState('');
  const [examDrafts, setExamDrafts] = useState<Record<string, ExamDraftEntry>>({});
  const examDraftsRef = useRef<Record<string, ExamDraftEntry>>({});
  useEffect(() => {
    examDraftsRef.current = examDrafts;
  }, [examDrafts]);
  const examOptsCacheRef = useRef<Record<string, ShuffledExamOpt[]>>({});

  const [quizOpts, setQuizOpts] = useState<VocabItem[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [vocabOrderMode, setVocabOrderMode] = useState<'smart_random' | 'standard'>('smart_random');
  const [vocabShuffleSeed, setVocabShuffleSeed] = useState<number>(() => Date.now());
  const [listeningShuffleSeed, setListeningShuffleSeed] = useState<number>(() => Date.now());

  const [sbBankTiles, setSbBankTiles] = useState<SbTile[]>([]);
  const [sbAnswerTiles, setSbAnswerTiles] = useState<SbAnswerTile[]>([]);
  const [sbValidation, setSbValidation] = useState<'idle' | 'ok' | 'err'>('idle');

  const [flashRevealed, setFlashRevealed] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  // Timer state (official full or per-section countdown)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(40 * 60);
  const [sectionTimerMode, setSectionTimerMode] = useState(false);
  const [activeTimerSection, setActiveTimerSection] = useState<'listen' | 'read' | 'write'>('listen');

  // Drawers, modals & reset confirmation
  const {
    viewMode,
    isMobileView,
    toggleViewMode,
  } = useDeviceViewMode();
  const [activeTab, setActiveTab] = useState<DashboardTab>('home');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [grammarModalOpen, setGrammarModalOpen] = useState(false);
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [dictionaryInitialFilter, setDictionaryInitialFilter] = useState<
    'all' | 'hsk1' | 'hsk2' | 'hsk3' | 'favorites' | 'notes'
  >('all');
  const [vocabNoteEditingId, setVocabNoteEditingId] = useState<string | null>(null);
  const [vocabNoteDraft, setVocabNoteDraft] = useState('');
  const [flashWritingTarget, setFlashWritingTarget] = useState<WritingTargetItem | null>(null);
  const [lessonsInitialView, setLessonsInitialView] = useState<'map' | 'lesson'>('map');
  const [radicalsInitialTab, setRadicalsInitialTab] = useState<RadicalsViewTab>('atlas');
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallFeature, setPaywallFeature] = useState<ProFeatureKey | null>(null);
  const [paywallOptionalHsk1, setPaywallOptionalHsk1] = useState(false);
  const [hsk1EmailPromptSeen, setHsk1EmailPromptSeen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(HSK1_OPTIONAL_EMAIL_PROMPT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [waitlistEmail, setWaitlistEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(WAITLIST_LOCAL_KEY);
    } catch {
      return null;
    }
  });
  const [pendingExamLaunch, setPendingExamLaunch] = useState<{
    examTrack: ExamTrackKey;
    examSection?: ExamSectionKey;
    examSubPart?: ExamSubPartKey;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [listeningGymSummaryOpen, setListeningGymSummaryOpen] = useState(false);
  const [listeningSessionSize, setListeningSessionSize] = useState<ListeningSessionSize>(10);
  const [listeningSessionIds, setListeningSessionIds] = useState<string[]>([]);
  const [challengeItems, setChallengeItems] = useState<ChallengeItem[]>([]);
  const [focusedReviewItems, setFocusedReviewItems] = useState<FocusedReviewItem[]>([]);
  const [focusedReviewTitle, setFocusedReviewTitle] = useState('');
  const [resetConfirm, setResetConfirm] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  // Optional Firebase Cloud Account & Sync state (zero forced login)
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<number | null>(null);
  const hasCloudDocRef = useRef(false);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const isAdmin = isAdminUser(cloudUser);
  const isPro =
    state.subscription.plan === 'pro' &&
    (state.subscription.source === 'cloud_verified' || isAdmin || ENABLE_PREVIEW_PLAN_SWITCHER);
  const waitlistUnlocked = IS_WAITLIST_LAUNCH && Boolean(waitlistEmail);

  // Ensure public visitors cannot carry over a stale local_preview Pro plan when preview switcher is disabled
  useEffect(() => {
    if (!authReady) return;
    if (
      !isAdmin &&
      !ENABLE_PREVIEW_PLAN_SWITCHER &&
      state.subscription.source === 'local_preview' &&
      state.subscription.plan === 'pro'
    ) {
      setState((prev) => ({
        ...prev,
        examTrack: waitlistUnlocked ? prev.examTrack : 'prova1',
        mode: prev.mode === 'pronunciation' || prev.mode === 'challenge' ? 'exam' : prev.mode,
        subscription: {
          ...prev.subscription,
          plan: 'free',
        },
      }));
    }
  }, [authReady, isAdmin, state.subscription.plan, state.subscription.source, waitlistUnlocked]);

  // Listen for optional Google Auth state and sync once on connect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCloudUser(user);
      setAuthReady(true);

      if (!user) {
        hasCloudDocRef.current = false;
        setState((prev) =>
          prev.subscription.cloudConnected
            ? {
                ...prev,
                subscription: {
                  ...prev.subscription,
                  cloudConnected: false,
                  cloudEmail: null,
                },
              }
            : prev
        );
        return;
      }

      setState((prev) => ({
        ...prev,
        subscription: {
          ...prev.subscription,
          cloudConnected: true,
          cloudEmail: user.email ?? null,
        },
      }));

      if (!user.emailVerified) return;

      void (async () => {
        setCloudSyncing(true);
        try {
          const remote = await loadUserProgressFromCloud(user.uid);
          const localPayload = extractCloudProgress(stateRef.current);
          if (remote.exists && remote.data) {
            hasCloudDocRef.current = true;
            const merged = mergeLocalAndCloudProgress(localPayload, remote.data);
            setState((prev) => ({
              ...prev,
              ...merged,
              subscription: {
                ...prev.subscription,
                cloudConnected: true,
                cloudEmail: user.email ?? null,
              },
            }));
            await saveUserProgressToCloud(user.uid, user.email ?? null, merged, true);
          } else {
            hasCloudDocRef.current = false;
            await saveUserProgressToCloud(user.uid, user.email ?? null, localPayload, false);
            hasCloudDocRef.current = true;
          }
          setLastCloudSyncAt(Date.now());
        } catch (err) {
          console.error('Optional cloud sync initial load failed:', err);
        } finally {
          setCloudSyncing(false);
        }
      })();
    });
    return () => unsubscribe();
  }, []);

  // Debounced cloud sync whenever progress changes for a signed-in verified user
  const progressFingerprint = useMemo(
    () =>
      `${state.score}|${state.streak}|${state.answered}|${state.correct}|${state.masteredIds.length}|${state.errorIds.length}|${Object.keys(state.examAnswers).length}|${Object.keys(state.srsCards).length}|${state.dailyChallenge.totalCompleted}|${state.completedLessonIds.length}|${(state.practicedChars || []).length}|${Object.keys(state.listeningGymAnswers || {}).length}|${(state.diagnosticEvents || []).length}|${state.dailyPlanMinutes ?? 10}|${state.dailyActivityLog?.date ?? ''}|${Object.values(state.examHistory || {}).reduce((acc, arr) => acc + arr.length, 0)}`,
    [
      state.score,
      state.streak,
      state.answered,
      state.correct,
      state.masteredIds.length,
      state.errorIds.length,
      state.examAnswers,
      state.srsCards,
      state.dailyChallenge.totalCompleted,
      state.completedLessonIds.length,
      state.practicedChars,
      state.listeningGymAnswers,
      state.diagnosticEvents,
      state.dailyPlanMinutes,
      state.dailyActivityLog,
      state.examHistory,
    ]
  );

  useEffect(() => {
    if (!authReady || !cloudUser || !cloudUser.emailVerified) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        setCloudSyncing(true);
        try {
          const payload = extractCloudProgress(stateRef.current);
          await saveUserProgressToCloud(
            cloudUser.uid,
            cloudUser.email ?? null,
            payload,
            hasCloudDocRef.current
          );
          hasCloudDocRef.current = true;
          setLastCloudSyncAt(Date.now());
        } catch (err) {
          console.error('Debounced cloud sync failed:', err);
        } finally {
          setCloudSyncing(false);
        }
      })();
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [authReady, cloudUser, progressFingerprint]);

  const handleConnectCloudAccount = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    if (!ENABLE_CLOUD_LOGIN) {
      return {
        ok: false,
        message:
          stateRef.current.language === 'en'
            ? 'Google Cloud Sync is coming soon. Your progress stays safely saved on this device.'
            : 'Il collegamento con Google è in arrivo. I tuoi progressi restano salvati in locale su questo dispositivo.',
      };
    }
    try {
      const user = await signInWithGooglePopup();
      return {
        ok: true,
        message: `Account ${user.email || 'Google'} collegato! I progressi locali sono ora sincronizzati sul cloud.`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        return { ok: false, message: 'Accesso Google annullato.' };
      }
      return {
        ok: false,
        message: 'Impossibile completare il collegamento Google. Verifica che i popup siano consentiti.',
      };
    }
  }, []);

  const handleDisconnectCloudAccount = useCallback(async () => {
    await signOutCloudAccount();
  }, []);

  const handleDeleteCloudAccountData = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    if (!cloudUser || !cloudUser.emailVerified) {
      return {
        ok: false,
        message:
          stateRef.current.language === 'en'
            ? 'No verified Google account connected.'
            : 'Nessun account Google verificato collegato.',
      };
    }
    setCloudSyncing(true);
    try {
      await deleteUserProgressFromCloud(cloudUser.uid);
      hasCloudDocRef.current = false;
      setLastCloudSyncAt(null);
      await signOutCloudAccount();
      return {
        ok: true,
        message:
          stateRef.current.language === 'en'
            ? 'Your cloud progress has been permanently deleted and the account disconnected. Local browser data remains untouched.'
            : 'I tuoi dati cloud sono stati eliminati definitivamente e l’account è stato scollegato. I dati locali sul browser restano salvati.',
      };
    } catch {
      return {
        ok: false,
        message:
          stateRef.current.language === 'en'
            ? 'Could not delete cloud data right now. Please try again.'
            : 'Impossibile eliminare i dati cloud in questo momento. Riprova tra qualche secondo.',
      };
    } finally {
      setCloudSyncing(false);
    }
  }, [cloudUser]);

  const handleManualCloudSync = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!cloudUser || !cloudUser.emailVerified) {
      return { ok: false, message: 'Nessun account Google verificato collegato.' };
    }
    setCloudSyncing(true);
    try {
      const payload = extractCloudProgress(stateRef.current);
      await saveUserProgressToCloud(
        cloudUser.uid,
        cloudUser.email ?? null,
        payload,
        hasCloudDocRef.current
      );
      hasCloudDocRef.current = true;
      setLastCloudSyncAt(Date.now());
      return { ok: true, message: 'Progressi sincronizzati con successo sul cloud!' };
    } catch {
      return {
        ok: false,
        message: 'Errore durante la sincronizzazione cloud. Riprova tra qualche secondo.',
      };
    } finally {
      setCloudSyncing(false);
    }
  }, [cloudUser]);

  const openPaywall = useCallback((feature: ProFeatureKey, optionalHsk1 = false) => {
    if (IS_FREE_OPEN_MODE) return;
    stopAudio(() => setIsSpeaking2x(false));
    setPaywallFeature(feature);
    setPaywallOptionalHsk1(optionalHsk1);
    setPaywallOpen(true);
  }, []);

  const openLegal = useCallback((tab: LegalTab) => {
    setLegalTab(tab);
    setLegalModalOpen(true);
  }, []);

  // Save state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  // Sync preferred Mandarin TTS voice to audio engine
  useEffect(() => {
    setPreferredVoiceUri(state.preferredVoiceUri || '');
  }, [state.preferredVoiceUri]);

  // Countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Level-scoped data banks & specifications (HSK 1 vs HSK 2 vs HSK 3)
  const activeExamBank = useMemo(() => getExamBankByLevel(state.level), [state.level]);
  const activeListeningGym = useMemo(() => getListeningGymByLevel(state.level), [state.level]);
  const activeVocab = useMemo(
    () =>
      state.level === 'hsk3'
        ? state.hsk3IncludePrev
          ? [...HSK3_VOCAB, ...HSK2_VOCAB, ...RAW_VOCAB]
          : HSK3_VOCAB
        : state.level === 'hsk2'
        ? state.hsk2IncludeHsk1
          ? [...HSK2_VOCAB, ...RAW_VOCAB]
          : HSK2_VOCAB
        : RAW_VOCAB,
    [state.level, state.hsk2IncludeHsk1, state.hsk3IncludePrev]
  );
  const levelSpec = useMemo(() => getLevelExamSpec(state.level), [state.level]);

  const vocabPinyinMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of [...RAW_VOCAB, ...HSK2_VOCAB, ...HSK3_VOCAB]) {
      const cleanKey = v.hanzi.split('/')[0].trim();
      if (cleanKey && !map.has(cleanKey)) {
        map.set(cleanKey, v.pinyin.split('/')[0].trim());
      }
      if (!map.has(v.hanzi)) {
        map.set(v.hanzi, v.pinyin);
      }
    }
    return map;
  }, []);

  const resolveTokenPinyin = useCallback(
    (tok: string): string => {
      const direct = getTokenPinyin(tok) || vocabPinyinMap.get(tok);
      if (direct) return direct;
      if (!/[\u4e00-\u9fff]/.test(tok)) return '';
      return hanziToPinyin(tok);
    },
    [vocabPinyinMap]
  );

  const activeListeningFilteredPool = useMemo(() => {
    let list = activeListeningGym.filter((q) => q.difficulty === state.listeningDifficulty);
    const effectiveSubPart =
      (state.level === 'hsk2' || state.level === 'hsk3') && state.listeningSubPart === 'L4'
        ? 'all'
        : state.listeningSubPart;
    if (effectiveSubPart !== 'all') {
      list = list.filter((q) => q.subPart === effectiveSubPart);
    }
    return list;
  }, [activeListeningGym, state.level, state.listeningDifficulty, state.listeningSubPart]);

  useEffect(() => {
    const nextIds = pickListeningSessionIds(
      activeListeningFilteredPool,
      listeningSessionSize,
      stateRef.current.listeningGymAnswers
    );
    setListeningSessionIds(nextIds);
  }, [activeListeningFilteredPool, listeningSessionSize, listeningShuffleSeed]);

  const startFreshListeningSession = useCallback(
    (nextSize: ListeningSessionSize = listeningSessionSize, excludeCurrent = true) => {
      const exclude = excludeCurrent ? new Set(listeningSessionIds) : new Set<string>();
      const nextIds = pickListeningSessionIds(
        activeListeningFilteredPool,
        nextSize,
        stateRef.current.listeningGymAnswers,
        exclude
      );
      setListeningSessionSize(nextSize);
      setListeningSessionIds(nextIds);
      setCurrentIndex(0);
      setListeningGymSummaryOpen(false);
    },
    [activeListeningFilteredPool, listeningSessionIds, listeningSessionSize]
  );

  const activeListeningSessionQuestions = useMemo(() => {
    const byId = new Map(activeListeningFilteredPool.map((q) => [q.id, q]));
    const resolved = listeningSessionIds
      .map((id) => byId.get(id))
      .filter((q): q is (typeof activeListeningFilteredPool)[number] => Boolean(q));
    if (resolved.length > 0) return resolved;
    return listeningSessionSize === 'all'
      ? activeListeningFilteredPool
      : activeListeningFilteredPool.slice(0, listeningSessionSize);
  }, [activeListeningFilteredPool, listeningSessionIds, listeningSessionSize]);

  const orderedVocabPool = useMemo(() => {
    const baseList =
      state.category === 'all'
        ? activeVocab
        : activeVocab.filter((v) => v.category === state.category);
    if (vocabOrderMode === 'standard') {
      return state.mode === 'flash' && state.flashSrsSort
        ? sortVocabBySrsPriority(baseList, stateRef.current.srsCards)
        : baseList;
    }
    return sortVocabSmartRandom(baseList, {
      srsCards: stateRef.current.srsCards,
      errorIds: stateRef.current.errorIds,
      masteredIds: stateRef.current.masteredIds,
      srsFirst: state.mode === 'flash' && state.flashSrsSort,
    });
  }, [
    activeVocab,
    state.category,
    state.mode,
    state.flashSrsSort,
    vocabOrderMode,
    vocabShuffleSeed,
  ]);

  // Build active pool
  const currentPool: PoolItem[] = useMemo(() => {
    if (
      state.mode === 'challenge' ||
      state.mode === 'lessons' ||
      state.mode === 'stories' ||
      state.mode === 'radicals' ||
      state.mode === 'tone_trainer' ||
      state.mode === 'hskk' ||
      state.mode === 'hands_free' ||
      state.mode === 'roleplay' ||
      state.mode === 'practical_drills' ||
      state.mode === 'arcade' ||
      state.mode === 'hsk3_readiness' ||
      state.mode === 'analytics_backup' ||
      state.mode === 'dictation' ||
      state.mode === 'traps' ||
      state.mode === 'writing'
    )
      return [];

    if (state.mode === 'listening_gym') {
      return activeListeningSessionQuestions.map((q) => ({ ...q, _kind: 'exam' as const }));
    }

    if (state.mode === 'exam') {
      let list = activeExamBank.filter((q) => q.exam === state.examTrack);
      if (state.examSection !== 'all') {
        list = list.filter((q) => q.section === state.examSection);
      }
      if (state.examSubPart !== 'all') {
        list = list.filter((q) => q.subPart === state.examSubPart);
      }
      return list.map((q) => ({ ...q, _kind: 'exam' as const }));
    }

    if (state.mode === 'errors') {
      let errExam = activeExamBank.filter((q) => state.errorIds.includes(q.id));
      if (state.errorTrackFilter !== 'all') {
        errExam = errExam.filter((q) => q.exam === state.errorTrackFilter);
      }
      const errExamItems: PoolItem[] = errExam.map((q) => ({ ...q, _kind: 'exam' as const }));
      const errListeningGymItems: PoolItem[] =
        state.errorTrackFilter === 'all'
          ? activeListeningGym
              .filter((q) => state.errorIds.includes(q.id))
              .map((q) => ({ ...q, _kind: 'exam' as const }))
          : [];
      const errVocabItems: PoolItem[] =
        state.errorTrackFilter === 'all'
          ? activeVocab
              .filter((v) => state.errorIds.includes(v.id))
              .map((v) => ({
                ...v,
                _kind:
                  state.errorKinds[v.id] === 'sentence'
                    ? ('sentence' as const)
                    : ('quiz' as const),
              }))
          : [];
      return [...errExamItems, ...errListeningGymItems, ...errVocabItems];
    }

    const kind: 'quiz' | 'sentence' | 'flash' | 'pronunciation' =
      state.mode === 'sentence'
        ? 'sentence'
        : state.mode === 'flash'
        ? 'flash'
        : state.mode === 'pronunciation'
        ? 'pronunciation'
        : 'quiz';
    return orderedVocabPool.map((v) => ({ ...v, _kind: kind }));
  }, [
    activeExamBank,
    activeListeningGym,
    activeListeningSessionQuestions,
    activeVocab,
    orderedVocabPool,
    state.mode,
    state.examTrack,
    state.examSection,
    state.examSubPart,
    state.errorTrackFilter,
    state.errorIds,
    state.errorKinds,
  ]);

  const safeIndex = currentPool.length > 0 ? Math.min(currentIndex, currentPool.length - 1) : 0;
  const currentItem: PoolItem | null = currentPool.length > 0 ? currentPool[safeIndex] : null;
  const effectiveMode: 'exam' | 'quiz' | 'sentence' | 'flash' | 'pronunciation' | 'challenge' =
    state.mode === 'challenge'
      ? 'challenge'
      : currentItem
      ? state.mode === 'errors'
        ? currentItem._kind
        : state.mode === 'exam' || state.mode === 'listening_gym'
        ? 'exam'
        : state.mode === 'sentence'
        ? 'sentence'
        : state.mode === 'flash'
        ? 'flash'
        : state.mode === 'pronunciation'
        ? 'pronunciation'
        : 'quiz'
      : 'exam';

  // Keep refs for auto-audio & audioSpeed without re-triggering question reset when toggling settings
  const autoAudioRef = useRef(state.autoAudio);
  useEffect(() => {
    autoAudioRef.current = state.autoAudio;
  }, [state.autoAudio]);

  const audioSpeedRef = useRef<AudioSpeed>(state.audioSpeed);
  useEffect(() => {
    audioSpeedRef.current = state.audioSpeed;
  }, [state.audioSpeed]);

  const isExamDeferred = state.mode === 'exam' && state.examDeferredGrading !== false;

  const trackExamQuestions = useMemo(
    () => activeExamBank.filter((q) => q.exam === state.examTrack),
    [activeExamBank, state.examTrack]
  );

  const trackDraftCount = useMemo(
    () => trackExamQuestions.filter((q) => Boolean(examDrafts[q.id])).length,
    [trackExamQuestions, examDrafts]
  );

  const poolDraftCount = useMemo(
    () => currentPool.filter((it) => it._kind === 'exam' && Boolean(examDrafts[it.id])).length,
    [currentPool, examDrafts]
  );

  // Reset question UI whenever active item identity, level, or mode changes
  const activeItemKey = currentItem
    ? `${state.level}_${state.screen}_${state.mode}_${isExamDeferred ? 'def' : 'std'}_${currentItem.id}_${safeIndex}`
    : `${state.level}_empty`;
  useEffect(() => {
    stopAudio(() => setIsSpeaking2x(false));
    setIsResolved(false);
    setFeedback(null);
    setSelectedExamOptIdx(null);
    setSelectedQuizId(null);
    setFlashRevealed(false);
    setSbValidation('idle');

    if (state.screen !== 'training' || !currentItem) return;

    if (currentItem._kind === 'exam') {
      const useCache = state.mode === 'exam' && state.examDeferredGrading !== false;
      const cached = useCache ? examOptsCacheRef.current[currentItem.id] : undefined;

      if (cached) {
        setExamOpts(cached);
      } else if (currentItem.visualPrompt?.format === 'image_choice') {
        const mappedChoices = currentItem.visualPrompt.choices.map((c, idx) => ({
          sceneId: c.sceneId,
          zh: c.captionZh,
          py: c.captionPy,
          it: c.captionIt,
          en: c.captionEn,
          isCorrect: c.isCorrect,
          origIdx: idx,
        }));
        const nextOpts =
          currentItem.visualPrompt.layout === 'grid3' ? shuffle(mappedChoices) : mappedChoices;
        if (useCache) examOptsCacheRef.current[currentItem.id] = nextOpts;
        setExamOpts(nextOpts);
      } else {
        const rawOptions = currentItem.extraOptions
          ? [...currentItem.options, ...currentItem.extraOptions]
          : [...currentItem.options];
        const shuffledOpts = shuffle(
          rawOptions.map((opt, idx) => ({
            ...opt,
            isCorrect: idx === currentItem.correctIndex,
            origIdx: idx,
          }))
        );
        if (useCache) examOptsCacheRef.current[currentItem.id] = shuffledOpts;
        setExamOpts(shuffledOpts);
      }

      if (useCache) {
        const existingDraft = examDraftsRef.current[currentItem.id];
        if (existingDraft) {
          setSelectedExamOptIdx(existingDraft.selectedIdx >= 0 ? existingDraft.selectedIdx : null);
          if (currentItem.writingPrompt?.kind === 'fill_hanzi' && existingDraft.selectedZh) {
            setW2TypedChar(existingDraft.selectedZh);
          } else {
            setW2TypedChar('');
          }
        } else {
          setW2TypedChar('');
        }
      } else {
        setW2TypedChar('');
      }

      if (currentItem.section === 'listen' && autoAudioRef.current && currentItem.segments) {
        const segs = currentItem.segments;
        const qNum = stateRef.current.mode === 'exam' ? currentItem.num : undefined;
        const qSubPart = currentItem.subPart;
        const timerId = window.setTimeout(() => {
          playExamListening2x(segs, 0.92 * audioSpeedRef.current, 2, setIsSpeaking2x, {
            questionNum: qNum,
            subPart: qSubPart,
            onPhaseChange: setListeningPhase,
          });
        }, 160);
        return () => window.clearTimeout(timerId);
      }
    } else if (currentItem._kind === 'quiz') {
      const sameCat = shuffle(
        activeVocab.filter(
          (w) =>
            w.category === currentItem.category &&
            w.id !== currentItem.id &&
            w.meaning !== currentItem.meaning
        )
      );
      const otherCat = shuffle(
        activeVocab.filter(
          (w) =>
            w.category !== currentItem.category &&
            w.id !== currentItem.id &&
            w.meaning !== currentItem.meaning
        )
      );
      const chosen: VocabItem[] = [];
      const seen = new Set<string>([currentItem.meaning]);
      for (const c of [...sameCat, ...otherCat]) {
        if (!seen.has(c.meaning)) {
          seen.add(c.meaning);
          chosen.push(c);
        }
        if (chosen.length === 3) break;
      }
      setQuizOpts(shuffle([currentItem, ...chosen]));

      if (autoAudioRef.current) {
        const hz = currentItem.hanzi;
        const timerId = window.setTimeout(
          () => speakSingleText(hz, 0.94 * audioSpeedRef.current),
          160
        );
        return () => window.clearTimeout(timerId);
      }
    } else if (currentItem._kind === 'sentence') {
      const cleanTokens = currentItem.sentenceTokens.filter(
        (t) => !['，', '。', '？', '！'].includes(t)
      );
      const distractors = (currentItem.distractors || []).filter((d) => !cleanTokens.includes(d));
      const combined = shuffle([...cleanTokens, ...distractors]);
      setSbBankTiles(
        combined.map((text, idx) => ({
          uid: idx,
          text,
          py: resolveTokenPinyin(text),
          used: false,
        }))
      );
      setSbAnswerTiles([]);
    } else if (currentItem._kind === 'flash') {
      if (autoAudioRef.current) {
        const hz = currentItem.hanzi;
        const timerId = window.setTimeout(
          () => speakSingleText(hz, 0.94 * audioSpeedRef.current),
          160
        );
        return () => window.clearTimeout(timerId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItemKey]);

  const openDashboard = useCallback(() => {
    stopAudio(() => setIsSpeaking2x(false));
    setState((prev) => ({ ...prev, screen: 'dashboard' }));
  }, []);

  const getExamDurationSeconds = useCallback((lvl: HskLevel, sec: ExamSectionKey): number => {
    const spec = getLevelExamSpec(lvl);
    if (sec === 'listen') return spec.listenMinutes * 60;
    if (sec === 'read') return spec.readMinutes * 60;
    if (sec === 'write') return spec.writeMinutes * 60;
    return spec.fullMinutes * 60;
  }, []);

  const switchLevel = useCallback(
    (nextLevel: HskLevel) => {
      if (nextLevel === state.level) return;
      stopAudio(() => setIsSpeaking2x(false));
      setCurrentIndex(0);
      setTimerRunning(false);
      const safeSection: ExamSectionKey =
        nextLevel === 'hsk1' && state.examSection === 'write' ? 'all' : state.examSection;
      setTimerSeconds(getExamDurationSeconds(nextLevel, safeSection));
      const effectivePlan: PlanTier = isPro ? 'pro' : 'free';
      setState((prev) => {
        const targetLessons = getLessonsByLevel(nextLevel);
        const completedSet = new Set(prev.completedLessonIds);
        const nextActiveLesson =
          targetLessons.find((l) => !completedSet.has(l.id))?.id || targetLessons[0].id;
        return {
          ...prev,
          level: nextLevel,
          activeLessonId: nextActiveLesson,
          examTrack: canAccessTrack(effectivePlan, prev.examTrack, waitlistUnlocked, nextLevel)
            ? prev.examTrack
            : 'prova1',
          examSection:
            nextLevel === 'hsk1' && prev.examSection === 'write' ? 'all' : prev.examSection,
          examSubPart: 'all',
          category: 'all',
          errorTrackFilter: 'all',
        };
      });
    },
    [getExamDurationSeconds, isPro, state.examSection, state.level, waitlistUnlocked]
  );

  const openLessonsSection = useCallback(
    (viewMode: 'map' | 'lesson' = 'map', lessonId?: string) => {
      stopAudio(() => setIsSpeaking2x(false));
      setLessonsInitialView(viewMode);
      setState((prev) => {
        const targetLevel: HskLevel = lessonId ? getLevelForLessonId(lessonId) : prev.level;
        const levelLessons = getLessonsByLevel(targetLevel);
        const completedSet = new Set(prev.completedLessonIds);
        const fallbackLessonId =
          prev.activeLessonId && getLevelForLessonId(prev.activeLessonId) === targetLevel
            ? prev.activeLessonId
            : levelLessons.find((l) => !completedSet.has(l.id))?.id || levelLessons[0].id;
        return {
          ...prev,
          level: targetLevel,
          screen: 'training',
          mode: 'lessons',
          activeLessonId: lessonId || fallbackLessonId,
        };
      });
    },
    []
  );

  const handleSelectLesson = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      activeLessonId: lessonId,
    }));
  }, []);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    setState((prev) => {
      const todayLog = ensureTodayLog(prev.dailyActivityLog);
      const alreadyDone = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId],
        score: alreadyDone ? prev.score : prev.score + 25,
        dailyActivityLog: {
          ...todayLog,
          lessonsDone: todayLog.lessonsDone + 1,
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 5),
      };
    });
  }, []);

  const handleMarkCharPracticed = useCallback((char: string) => {
    setState((prev) => {
      const todayLog = ensureTodayLog(prev.dailyActivityLog);
      const existing = prev.practicedChars || [];
      const isNew = !existing.includes(char);
      return {
        ...prev,
        practicedChars: isNew ? [...existing, char] : existing,
        score: prev.score + (isNew ? 8 : 3),
        dailyActivityLog: {
          ...todayLog,
          writingDone: todayLog.writingDone + 1,
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
      };
    });
  }, []);

  const activeDictationBank = useMemo(() => getDictationByLevel(state.level), [state.level]);
  const activeTrapPairs = useMemo(() => getTrapPairsByLevel(state.level), [state.level]);

  const dashboardDiagnosticReport = useMemo(
    () =>
      buildDiagnosticReport({
        level: state.level,
        historyEvents: state.diagnosticEvents || [],
      }),
    [state.level, state.diagnosticEvents]
  );

  const dashboardFocusedReviewCount = dashboardDiagnosticReport.weaknesses.length >= 2 ? 4 : 3;

  const handleRecordDiagnosticEvent = useCallback((event: DiagnosticEvent) => {
    setState((prev) => ({
      ...prev,
      diagnosticEvents: pruneDiagnosticEvents([...(prev.diagnosticEvents || []), event]),
    }));
  }, []);

  const handleRecordDictationAnswer = useCallback((isCorrect: boolean, event?: DiagnosticEvent) => {
    setState((prev) => {
      const todayLog = ensureTodayLog(prev.dailyActivityLog);
      return {
        ...prev,
        answered: prev.answered + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        score: prev.score + (isCorrect ? 12 : 0),
        dailyActivityLog: {
          ...todayLog,
          dictationDone: todayLog.dictationDone + 1,
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
        diagnosticEvents: event
          ? pruneDiagnosticEvents([...(prev.diagnosticEvents || []), event])
          : prev.diagnosticEvents,
      };
    });
  }, []);

  const handleRecordTrapAnswer = useCallback((isCorrect: boolean, event?: DiagnosticEvent) => {
    setState((prev) => {
      const todayLog = ensureTodayLog(prev.dailyActivityLog);
      return {
        ...prev,
        answered: prev.answered + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        score: prev.score + (isCorrect ? 12 : 0),
        dailyActivityLog: {
          ...todayLog,
          trapsDone: todayLog.trapsDone + 1,
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
        diagnosticEvents: event
          ? pruneDiagnosticEvents([...(prev.diagnosticEvents || []), event])
          : prev.diagnosticEvents,
      };
    });
  }, []);

  const handleChangeDailyPlanMinutes = useCallback((minutes: DailyPlanMinutes) => {
    setState((prev) => ({
      ...prev,
      dailyPlanMinutes: minutes,
    }));
  }, []);

  const setAudioSpeed = useCallback((speed: AudioSpeed) => {
    setState((prev) => ({ ...prev, audioSpeed: speed }));
  }, []);

  const startAdaptiveChallenge = useCallback(() => {
    const batch = buildAdaptiveFiveMinuteChallenge({
      examBank: activeExamBank,
      vocabList: activeVocab,
      dictationBank: activeDictationBank,
      errorIds: state.errorIds,
      masteredIds: state.masteredIds,
      examAnswers: state.examAnswers,
      srsCards: state.srsCards,
    });
    setChallengeItems(batch);
  }, [
    activeExamBank,
    activeVocab,
    activeDictationBank,
    state.errorIds,
    state.masteredIds,
    state.examAnswers,
    state.srsCards,
  ]);

  const launchFocusedReview = useCallback(
    (sessionEvents?: DiagnosticEvent[]) => {
      stopAudio(() => setIsSpeaking2x(false));
      const report = buildDiagnosticReport({
        level: state.level,
        sessionEvents: sessionEvents || [],
        historyEvents: state.diagnosticEvents || [],
      });
      const built = buildFocusedReviewRound({
        level: state.level,
        report,
        sessionEvents: sessionEvents || [],
        historyEvents: state.diagnosticEvents || [],
        dictationBank: activeDictationBank,
        examBank: activeExamBank,
        vocabList: activeVocab,
        trapPairs: activeTrapPairs,
        targetSize: report.weaknesses.length >= 2 ? 4 : 3,
      });
      setFocusedReviewItems(built);
      setFocusedReviewTitle(
        state.language === 'en' ? report.recommendedFocusEn : report.recommendedFocusIt
      );
      setState((prev) => ({
        ...prev,
        screen: 'training',
        mode: 'focused_review',
      }));
    },
    [
      state.level,
      state.diagnosticEvents,
      state.language,
      activeDictationBank,
      activeExamBank,
      activeVocab,
      activeTrapPairs,
    ]
  );

  const launchActivity = useCallback(
    (
      mode: TrainingMode,
      opts?: {
        examTrack?: ExamTrackKey;
        examSection?: ExamSectionKey;
        examSubPart?: ExamSubPartKey;
        listeningDifficulty?: ListeningDifficulty;
        listeningSubPart?: ListeningSubPartKey;
        category?: VocabCategoryKey;
        errorTrackFilter?: ExamTrackKey | 'all';
      }
    ) => {
      if (mode === 'lessons') {
        openLessonsSection('map');
        return;
      }
      const effectivePlan: PlanTier = isPro ? 'pro' : 'free';
      if (!IS_FREE_OPEN_MODE) {
        if (mode === 'pronunciation' && !hasFeatureAccess(effectivePlan, 'pronunciation_lab')) {
          openPaywall('pronunciation_lab');
          return;
        }
        if (mode === 'challenge' && !hasFeatureAccess(effectivePlan, 'quick_challenge_5m')) {
          openPaywall('quick_challenge_5m');
          return;
        }
        if (mode === 'exam') {
          const requestedTrack = opts?.examTrack ?? state.examTrack;
          if (
            state.level === 'hsk1' &&
            IS_WAITLIST_LAUNCH &&
            !isPro &&
            !waitlistUnlocked &&
            !hsk1EmailPromptSeen
          ) {
            setHsk1EmailPromptSeen(true);
            try {
              sessionStorage.setItem(HSK1_OPTIONAL_EMAIL_PROMPT_KEY, '1');
            } catch {
              // Ignore storage errors
            }
            setPendingExamLaunch({
              examTrack: requestedTrack,
              examSection: opts?.examSection,
              examSubPart: opts?.examSubPart,
            });
            openPaywall('exam_prova2_5', true);
            return;
          }
          if (
            requestedTrack &&
            !canAccessTrack(effectivePlan, requestedTrack, waitlistUnlocked, state.level)
          ) {
            setPendingExamLaunch({
              examTrack: requestedTrack,
              examSection: opts?.examSection,
              examSubPart: opts?.examSubPart,
            });
            openPaywall('exam_prova2_5', false);
            return;
          }
        }
      }

      stopAudio(() => setIsSpeaking2x(false));
      setCurrentIndex(0);
      setListeningGymSummaryOpen(false);

      if (mode === 'challenge') {
        startAdaptiveChallenge();
      }
      if (mode === 'quiz' || mode === 'sentence' || mode === 'flash' || mode === 'pronunciation') {
        setVocabShuffleSeed((s) => s + 1);
      }
      if (mode === 'listening_gym') {
        setListeningShuffleSeed((s) => s + 1);
      }
      if (mode === 'exam') {
        const nextSec = opts?.examSection ?? state.examSection;
        setTimerRunning(false);
        setTimerSeconds(getExamDurationSeconds(state.level, nextSec));
      }

      setState((prev) => {
        const candidateTrack = opts?.examTrack ?? prev.examTrack;
        const safeTrack = canAccessTrack(effectivePlan, candidateTrack, waitlistUnlocked, prev.level)
          ? candidateTrack
          : 'prova1';
        const nextDiff = opts?.listeningDifficulty ?? prev.listeningDifficulty;
        const nextSpeed: AudioSpeed =
          mode === 'listening_gym' && opts?.listeningDifficulty
            ? LISTENING_DIFFICULTY_MAP[opts.listeningDifficulty].recommendedSpeed
            : prev.audioSpeed;
        return {
          ...prev,
          screen: 'training',
          mode,
          examTrack: safeTrack,
          examSection: opts?.examSection ?? prev.examSection,
          examSubPart: opts?.examSubPart ?? (opts?.examSection ? 'all' : prev.examSubPart),
          listeningDifficulty: nextDiff,
          listeningSubPart:
            opts?.listeningSubPart ?? (opts?.listeningDifficulty ? 'all' : prev.listeningSubPart),
          audioSpeed: nextSpeed,
          category: opts?.category ?? prev.category,
          errorTrackFilter:
            mode === 'errors' ? opts?.errorTrackFilter ?? 'all' : prev.errorTrackFilter,
        };
      });
    },
    [
      getExamDurationSeconds,
      hsk1EmailPromptSeen,
      isPro,
      openLessonsSection,
      openPaywall,
      startAdaptiveChallenge,
      state.examSection,
      state.examTrack,
      state.level,
      waitlistUnlocked,
    ]
  );

  const continuePendingExamFree = useCallback(() => {
    const target = pendingExamLaunch;
    setPendingExamLaunch(null);
    setPaywallOpen(false);
    setPaywallOptionalHsk1(false);
    if (!target) return;
    stopAudio(() => setIsSpeaking2x(false));
    setCurrentIndex(0);
    const nextSec = target.examSection ?? state.examSection;
    setTimerRunning(false);
    setTimerSeconds(getExamDurationSeconds(state.level, nextSec));
    setState((prev) => ({
      ...prev,
      screen: 'training',
      mode: 'exam',
      examTrack: target.examTrack,
      examSection: nextSec,
      examSubPart: target.examSubPart ?? 'all',
    }));
  }, [getExamDurationSeconds, pendingExamLaunch, state.examSection, state.level]);

  const handleWaitlistJoined = useCallback(
    (joinedAddr: string) => {
      setWaitlistEmail(joinedAddr);
      if (pendingExamLaunch) {
        const target = pendingExamLaunch;
        setPendingExamLaunch(null);
        setPaywallOpen(false);
        setPaywallOptionalHsk1(false);
        stopAudio(() => setIsSpeaking2x(false));
        setCurrentIndex(0);
        const nextSec = target.examSection ?? state.examSection;
        setTimerRunning(false);
        setTimerSeconds(getExamDurationSeconds(state.level, nextSec));
        setState((prev) => ({
          ...prev,
          screen: 'training',
          mode: 'exam',
          examTrack: target.examTrack,
          examSection: nextSec,
          examSubPart: target.examSubPart ?? 'all',
        }));
      }
    },
    [getExamDurationSeconds, pendingExamLaunch, state.examSection, state.level]
  );

  const toggleAutoAudio = useCallback(() => {
    setState((prev) => {
      const nextVal = !prev.autoAudio;
      if (!nextVal) {
        stopAudio(() => {
          setIsSpeaking2x(false);
          setListeningPhase(null);
        });
      } else if (prev.screen === 'training' && currentItem) {
        if (currentItem._kind === 'exam' && currentItem.section === 'listen' && currentItem.segments) {
          window.setTimeout(
            () =>
              playExamListening2x(
                currentItem.segments,
                0.92 * prev.audioSpeed,
                2,
                setIsSpeaking2x,
                {
                  questionNum: prev.mode === 'exam' ? currentItem.num : undefined,
                  subPart: currentItem.subPart,
                  onPhaseChange: setListeningPhase,
                }
              ),
            120
          );
        } else if (currentItem._kind === 'quiz' || currentItem._kind === 'flash') {
          window.setTimeout(
            () => speakSingleText(currentItem.hanzi, 0.94 * prev.audioSpeed),
            120
          );
        }
      }
      return { ...prev, autoAudio: nextVal };
    });
  }, [currentItem]);

  const updateProgressStats = useCallback(
    (
      itemId: string,
      isCorrect: boolean,
      errType: 'exam' | 'quiz' | 'sentence',
      selectedMeta?: {
        selectedZh?: string;
        selectedPy?: string;
        selectedIt?: string;
        selectedEn?: string;
      }
    ) => {
      setState((prev) => {
        const isListeningGymItem = itemId.startsWith('lg1_') || itemId.startsWith('lg2_');
        const nextStreak = isCorrect ? prev.streak + 1 : 0;
        const deltaScore = isCorrect
          ? (errType === 'sentence' ? 15 : 10) + Math.min(nextStreak * 2, 20)
          : 0;
        const nextMastered =
          isCorrect && !prev.masteredIds.includes(itemId)
            ? [...prev.masteredIds, itemId]
            : prev.masteredIds;
        const nextErrors = isCorrect
          ? prev.errorIds.filter((id) => id !== itemId)
          : prev.errorIds.includes(itemId)
          ? prev.errorIds
          : [...prev.errorIds, itemId];
        const nextErrorKinds = { ...prev.errorKinds };
        if (!isCorrect) {
          nextErrorKinds[itemId] = errType;
        }
        const examRecord = {
          isCorrect,
          ...(selectedMeta?.selectedZh ? { selectedZh: selectedMeta.selectedZh } : {}),
          ...(selectedMeta?.selectedPy ? { selectedPy: selectedMeta.selectedPy } : {}),
          ...(selectedMeta?.selectedIt ? { selectedIt: selectedMeta.selectedIt } : {}),
          ...(selectedMeta?.selectedEn ? { selectedEn: selectedMeta.selectedEn } : {}),
        };
        const nextExamAnswers =
          errType === 'exam' && !isListeningGymItem
            ? { ...prev.examAnswers, [itemId]: examRecord }
            : prev.examAnswers;
        const nextListeningGymAnswers = isListeningGymItem
          ? { ...prev.listeningGymAnswers, [itemId]: examRecord }
          : prev.listeningGymAnswers;

        const todayLog = ensureTodayLog(prev.dailyActivityLog);
        const nextDailyLog = isListeningGymItem
          ? { ...todayLog, listeningDone: todayLog.listeningDone + 1 }
          : todayLog;

        return {
          ...prev,
          answered: prev.answered + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
          streak: nextStreak,
          score: prev.score + deltaScore,
          masteredIds: nextMastered,
          errorIds: nextErrors,
          errorKinds: nextErrorKinds,
          examAnswers: nextExamAnswers,
          listeningGymAnswers: nextListeningGymAnswers,
          dailyActivityLog: nextDailyLog,
          studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
        };
      });
    },
    []
  );

  const resolveExamQuestion = useCallback(
    (optIdx: number) => {
      if (!currentItem || currentItem._kind !== 'exam') return;
      const chosen = examOpts[optIdx];
      if (!chosen) return;

      // Authentic Exam Mode (Deferred Grading): store neutral draft without revealing right/wrong
      if (state.mode === 'exam' && state.examDeferredGrading !== false) {
        setSelectedExamOptIdx(optIdx);
        setExamDrafts((prev) => ({
          ...prev,
          [currentItem.id]: {
            selectedIdx: optIdx,
            isCorrect: chosen.isCorrect,
            selectedZh: chosen.zh,
            selectedPy: chosen.py,
            selectedIt: chosen.it,
            selectedEn: chosen.en,
          },
        }));
        return;
      }

      if (isResolved) return;

      setIsResolved(true);
      setSelectedExamOptIdx(optIdx);
      stopAudio(() => setIsSpeaking2x(false));

      const correctIdx = examOpts.findIndex((o) => o.isCorrect);
      const correctOpt = correctIdx >= 0 ? examOpts[correctIdx] : undefined;
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      const correctLetter = correctIdx >= 0 ? letters[correctIdx] || '' : '';
      const gloss = correctOpt
        ? state.language === 'en'
          ? correctOpt.en || correctOpt.it
          : correctOpt.it
        : '';
      const correctSummary = correctOpt
        ? `${correctLetter ? `${correctLetter} · ` : ''}${
            correctOpt.py
              ? `${correctOpt.py}${correctOpt.zh ? ` · ${correctOpt.zh}` : ''} (${gloss})`
              : correctOpt.zh
              ? `${correctOpt.zh} (${gloss})`
              : gloss
          }`
        : '';

      updateProgressStats(currentItem.id, chosen.isCorrect, 'exam', {
        selectedZh: chosen.zh,
        selectedPy: chosen.py,
        selectedIt: chosen.it,
        selectedEn: chosen.en,
      });
      const isGymItem = currentItem.id.startsWith('lg1_') || currentItem.id.startsWith('lg2_');
      const examText = `${currentItem.scriptZh || ''}${currentItem.passageZh || ''}${currentItem.questionZh || ''}`;
      handleRecordDiagnosticEvent(
        createDiagnosticEvent({
          level: state.level,
          source: isGymItem ? 'listening_gym' : 'exam',
          isCorrect: chosen.isCorrect,
          topic: detectTopicFromText(examText),
          mistakeType: chosen.isCorrect ? undefined : 'comprehension',
          itemId: currentItem.id,
          sampleZh: currentItem.scriptZh || currentItem.passageZh,
        })
      );

      const zhDisplay =
        currentItem.section === 'listen'
          ? currentItem.scriptZh || ''
          : (currentItem.passageZh || '') +
            (currentItem.questionZh ? '  ' + currentItem.questionZh : '');
      const pyDisplay =
        currentItem.section === 'listen'
          ? currentItem.scriptPinyin || ''
          : currentItem.passagePy || '';
      const itDisplay =
        currentItem.section === 'listen' ? currentItem.scriptIt || '' : currentItem.passageIt || '';

      setFeedback({
        isOk: chosen.isCorrect,
        title: chosen.isCorrect
          ? state.language === 'en'
            ? 'Correct answer!'
            : 'Risposta esatta!'
          : state.language === 'en'
          ? `Correct answer: ${correctSummary}`
          : `Risposta corretta: ${correctSummary}`,
        subtitle: `${levelSpec.label} · ${currentItem.examName} · Q${currentItem.num}`,
        zh: zhDisplay,
        py: pyDisplay,
        it: itDisplay,
        note: currentItem.note,
      });
    },
    [
      isResolved,
      currentItem,
      examOpts,
      levelSpec.label,
      state.mode,
      state.examDeferredGrading,
      state.language,
      state.level,
      updateProgressStats,
      handleRecordDiagnosticEvent,
    ]
  );

  const resolveExamWrittenChar = useCallback(
    (rawInput: string) => {
      if (!currentItem || currentItem._kind !== 'exam' || !currentItem.writingPrompt) return;
      const cleaned = rawInput.trim();
      if (!cleaned) return;
      const target = currentItem.writingPrompt.targetChar.trim();
      const isCorrect = cleaned === target;
      const pinyinHint = currentItem.writingPrompt.pinyinHint;

      if (state.mode === 'exam' && state.examDeferredGrading !== false) {
        setSelectedExamOptIdx(-1);
        setExamDrafts((prev) => ({
          ...prev,
          [currentItem.id]: {
            selectedIdx: -1,
            isCorrect,
            selectedZh: cleaned,
            selectedPy: pinyinHint,
            selectedIt: cleaned,
            selectedEn: cleaned,
          },
        }));
        return;
      }

      if (isResolved) return;

      setIsResolved(true);
      setSelectedExamOptIdx(-1);
      stopAudio(() => setIsSpeaking2x(false));

      updateProgressStats(currentItem.id, isCorrect, 'exam', {
        selectedZh: cleaned,
        selectedPy: pinyinHint,
        selectedIt: cleaned,
        selectedEn: cleaned,
      });

      const examText = `${currentItem.passageZh || ''}${target}`;
      handleRecordDiagnosticEvent(
        createDiagnosticEvent({
          level: state.level,
          source: 'exam',
          isCorrect,
          topic: detectTopicFromText(examText),
          mistakeType: isCorrect ? undefined : 'comprehension',
          itemId: currentItem.id,
          sampleZh: currentItem.passageZh,
        })
      );

      setFeedback({
        isOk: isCorrect,
        title: isCorrect
          ? state.language === 'en'
            ? `Correct character: ${target}`
            : `Carattere esatto: ${target}`
          : state.language === 'en'
          ? `Expected: ${target} (${pinyinHint}) · You wrote: ${cleaned}`
          : `Atteso: ${target} (${pinyinHint}) · Hai scritto: ${cleaned}`,
        subtitle: `${levelSpec.label} · ${currentItem.examName} · Q${currentItem.num}`,
        zh: (currentItem.passageZh || '').replace('___', target),
        py: currentItem.passagePy || pinyinHint,
        it: currentItem.passageIt || '',
        note: currentItem.note,
      });
    },
    [
      isResolved,
      currentItem,
      levelSpec.label,
      state.mode,
      state.examDeferredGrading,
      state.language,
      state.level,
      updateProgressStats,
      handleRecordDiagnosticEvent,
    ]
  );

  const submitDeferredExam = useCallback(() => {
    const trackQs = activeExamBank.filter((q) => q.exam === state.examTrack);
    const draftedEntries = trackQs
      .map((q) => ({ q, draft: examDraftsRef.current[q.id] }))
      .filter((entry): entry is { q: ExamQuestion; draft: ExamDraftEntry } => Boolean(entry.draft));

    stopAudio(() => setIsSpeaking2x(false));
    setTimerRunning(false);

    if (draftedEntries.length > 0) {
      setState((prev) => {
        const nextExamAnswers = { ...prev.examAnswers };
        const nextMastered = [...prev.masteredIds];
        let nextErrors = [...prev.errorIds];
        const nextErrorKinds = { ...prev.errorKinds };
        let nextStreak = prev.streak;
        let deltaScore = 0;
        let correctDelta = 0;
        const newDiagEvents: DiagnosticEvent[] = [];

        draftedEntries.forEach(({ q, draft }) => {
          nextExamAnswers[q.id] = {
            isCorrect: draft.isCorrect,
            ...(draft.selectedZh ? { selectedZh: draft.selectedZh } : {}),
            ...(draft.selectedPy ? { selectedPy: draft.selectedPy } : {}),
            ...(draft.selectedIt ? { selectedIt: draft.selectedIt } : {}),
            ...(draft.selectedEn ? { selectedEn: draft.selectedEn } : {}),
          };

          if (draft.isCorrect) {
            correctDelta += 1;
            nextStreak += 1;
            deltaScore += 10 + Math.min(nextStreak * 2, 20);
            if (!nextMastered.includes(q.id)) nextMastered.push(q.id);
            nextErrors = nextErrors.filter((id) => id !== q.id);
          } else {
            nextStreak = 0;
            if (!nextErrors.includes(q.id)) nextErrors.push(q.id);
            nextErrorKinds[q.id] = 'exam';
          }

          const examText = `${q.scriptZh || ''}${q.passageZh || ''}${q.questionZh || ''}`;
          newDiagEvents.push(
            createDiagnosticEvent({
              level: prev.level,
              source: 'exam',
              isCorrect: draft.isCorrect,
              topic: detectTopicFromText(examText),
              mistakeType: draft.isCorrect ? undefined : 'comprehension',
              itemId: q.id,
              sampleZh: q.scriptZh || q.passageZh,
            })
          );
        });

        const mergedDiag = pruneDiagnosticEvents([
          ...(prev.diagnosticEvents || []),
          ...newDiagEvents,
        ]);

        // Record exam attempt into examHistory (last 8 attempts per level_track)
        const spec = getLevelExamSpec(prev.level);
        let listenOk = 0;
        let readOk = 0;
        let writeOk = 0;
        trackQs.forEach((q) => {
          if (nextExamAnswers[q.id]?.isCorrect) {
            if (q.section === 'listen') listenOk += 1;
            else if (q.section === 'write') writeOk += 1;
            else readOk += 1;
          }
        });
        const listenPts = Math.round((listenOk / Math.max(1, spec.listenCount)) * 100);
        const readPts = Math.round((readOk / Math.max(1, spec.readCount)) * 100);
        const writePts =
          spec.writeCount > 0 ? Math.round((writeOk / Math.max(1, spec.writeCount)) * 100) : 0;
        const totalPts = listenPts + readPts + writePts;
        const historyKey = `${prev.level}_${state.examTrack}`;
        const prevAttempts = prev.examHistory?.[historyKey] || [];
        const attemptEntry: ExamAttemptEntry = {
          ts: Date.now(),
          totalPts,
          maxScore: spec.maxScore,
          listenPts,
          readPts,
          ...(spec.writeCount > 0 ? { writePts } : {}),
          passed: totalPts >= spec.passScore,
        };
        const nextExamHistory: Record<string, ExamAttemptEntry[]> = {
          ...(prev.examHistory || {}),
          [historyKey]: [...prevAttempts, attemptEntry].slice(-8),
        };

        return {
          ...prev,
          answered: prev.answered + draftedEntries.length,
          correct: prev.correct + correctDelta,
          streak: nextStreak,
          score: prev.score + deltaScore,
          masteredIds: nextMastered,
          errorIds: nextErrors,
          errorKinds: nextErrorKinds,
          examAnswers: nextExamAnswers,
          diagnosticEvents: mergedDiag,
          examHistory: nextExamHistory,
        };
      });

      const submittedIds = new Set(draftedEntries.map((e) => e.q.id));
      setExamDrafts((prev) => {
        const next = { ...prev };
        submittedIds.forEach((id) => delete next[id]);
        return next;
      });
      setSelectedExamOptIdx(null);
    }

    setReportModalOpen(true);
  }, [activeExamBank, state.examTrack]);

  const retakeExamTrack = useCallback(
    (track: ExamTrackKey) => {
      const trackIds = new Set(
        activeExamBank.filter((q) => q.exam === track).map((q) => q.id)
      );
      stopAudio(() => setIsSpeaking2x(false));
      setTimerRunning(false);
      setTimerSeconds(getExamDurationSeconds(state.level, state.examSection));
      setReportModalOpen(false);
      setCurrentIndex(0);
      setIsResolved(false);
      setFeedback(null);
      setSelectedExamOptIdx(null);

      trackIds.forEach((id) => {
        delete examOptsCacheRef.current[id];
      });
      setExamDrafts((prev) => {
        const next = { ...prev };
        trackIds.forEach((id) => delete next[id]);
        return next;
      });
      setState((prev) => {
        const nextExamAnswers = { ...prev.examAnswers };
        trackIds.forEach((id) => delete nextExamAnswers[id]);
        return {
          ...prev,
          examTrack: track,
          examAnswers: nextExamAnswers,
        };
      });
    },
    [activeExamBank, state.level, state.examSection]
  );

  const resolveQuiz = useCallback(
    (selected: VocabItem) => {
      if (isResolved || !currentItem || currentItem._kind === 'exam') return;
      setIsResolved(true);
      setSelectedQuizId(selected.id);
      const ok = selected.id === currentItem.id;
      updateProgressStats(currentItem.id, ok, 'quiz');
      handleRecordDiagnosticEvent(
        createDiagnosticEvent({
          level: state.level,
          source: 'quiz',
          isCorrect: ok,
          topic: detectTopicFromText(`${currentItem.hanzi}${currentItem.exampleHanzi}`, currentItem.category),
          mistakeType: ok ? undefined : 'comprehension',
          missedWords: ok ? undefined : [currentItem.hanzi],
          itemId: currentItem.id,
          sampleZh: currentItem.hanzi,
        })
      );

      const currentLang = state.language;
      const quickTip = buildVocabRecognitionTip(currentItem, currentLang, ok ? undefined : selected);

      setFeedback({
        isOk: ok,
        title: ok
          ? currentLang === 'en'
            ? 'Correct answer!'
            : 'Risposta corretta!'
          : currentLang === 'en'
          ? `Correct answer: ${currentItem.meaning}`
          : `Risposta esatta: ${currentItem.meaning}`,
        subtitle: `${currentItem.pinyin}${showHanzi ? ` · ${currentItem.hanzi}` : ''} = ${currentItem.meaning}`,
        zh: currentItem.exampleHanzi,
        py: currentItem.examplePinyin,
        it: currentItem.exampleIt,
        quickTip,
        wrongChoice: ok
          ? undefined
          : {
              hanzi: selected.hanzi,
              pinyin: selected.pinyin,
              meaning: selected.meaning,
            },
      });

      if (state.autoAudio) {
        speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed);
      }
    },
    [
      isResolved,
      currentItem,
      state.language,
      showHanzi,
      state.autoAudio,
      state.audioSpeed,
      state.level,
      updateProgressStats,
      handleRecordDiagnosticEvent,
    ]
  );

  const verifySentenceBuilder = useCallback(() => {
    if (isResolved || !currentItem || currentItem._kind === 'exam' || sbAnswerTiles.length === 0) {
      return;
    }
    setIsResolved(true);

    const expectedClean = currentItem.sentenceTokens.filter(
      (t) => !['，', '。', '？', '！'].includes(t)
    );
    const userClean = sbAnswerTiles.map((t) => t.text);
    const expectedStr = expectedClean.join('');
    const userStr = userClean.join('');

    let isCorrect = userStr === expectedStr;
    if (!isCorrect && expectedClean.length >= 2) {
      const timeWords = [
        '今天',
        '昨天',
        '明天',
        '今年',
        '去年',
        '明年',
        '现在',
        '早上',
        '上午',
        '中午',
        '下午',
        '晚上',
        '每天',
        '周末',
        '星期六',
        '星期天',
      ];
      const subjWords = [
        '我',
        '你',
        '他',
        '她',
        '我们',
        '你们',
        '他们',
        '她们',
        '哥哥',
        '姐姐',
        '妹妹',
        '爸爸',
        '妈妈',
        '小李',
        '小王',
        '朋友',
        '林医生',
      ];
      if (
        (timeWords.includes(expectedClean[0]) && subjWords.includes(expectedClean[1])) ||
        (subjWords.includes(expectedClean[0]) && timeWords.includes(expectedClean[1]))
      ) {
        const swapped = [expectedClean[1], expectedClean[0], ...expectedClean.slice(2)].join('');
        if (userStr === swapped) isCorrect = true;
      }
    }

    setSbValidation(isCorrect ? 'ok' : 'err');
    const fullTargetZh = currentItem.sentenceTokens.join('');
    const sbDiff = analyzeTokenDiff(
      currentItem.sentenceTokens,
      userClean,
      currentItem.distractors || []
    );
    updateProgressStats(currentItem.id, isCorrect, 'sentence');
    handleRecordDiagnosticEvent(
      createDiagnosticEvent({
        level: state.level,
        source: 'sentence',
        isCorrect,
        topic: detectTopicFromText(
          sbDiff.missedWords.length > 0
            ? sbDiff.missedWords.join('') + fullTargetZh
            : fullTargetZh,
          currentItem.category
        ),
        mistakeType: isCorrect ? undefined : sbDiff.mistakeType,
        missedWords: isCorrect ? undefined : sbDiff.missedWords,
        wrongWords: isCorrect ? undefined : sbDiff.extraWords,
        itemId: currentItem.id,
        sampleZh: fullTargetZh,
      })
    );

    setFeedback({
      isOk: isCorrect,
      title: isCorrect
        ? 'Frase perfetta!'
        : state.language === 'en'
        ? sbDiff.summaryEn
        : sbDiff.summaryIt,
      subtitle: isCorrect
        ? `Hai costruito: ${currentItem.sentencePinyin}${showHanzi ? ` · ${fullTargetZh}` : ''}`
        : `La frase corretta è: ${currentItem.sentencePinyin}${showHanzi ? ` · ${fullTargetZh}` : ''}`,
      zh: fullTargetZh,
      py: currentItem.sentencePinyin,
      it: currentItem.sentenceIt,
      note: currentItem.trapNote,
    });

    if (state.autoAudio) {
      speakSingleText(fullTargetZh, 0.92 * state.audioSpeed);
    }
  }, [
    isResolved,
    currentItem,
    sbAnswerTiles,
    showHanzi,
    state.autoAudio,
    state.audioSpeed,
    state.level,
    state.language,
    updateProgressStats,
    handleRecordDiagnosticEvent,
  ]);

  const handleFlashReveal = useCallback(() => {
    if (!currentItem || currentItem._kind === 'exam') return;
    setIsResolved(true);
    setFlashRevealed(true);
    setFeedback({
      isOk: true,
      title: showHanzi ? `${currentItem.pinyin} · ${currentItem.hanzi}` : currentItem.pinyin,
      subtitle: 'Valuta se la conoscevi per aggiornare i progressi.',
      zh: currentItem.exampleHanzi,
      py: currentItem.examplePinyin,
      it: currentItem.exampleIt,
      note: currentItem.trapNote,
    });
    if (state.autoAudio) {
      speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed);
    }
  }, [currentItem, showHanzi, state.autoAudio, state.audioSpeed]);

  const goNext = useCallback(() => {
    if (currentPool.length === 0) return;
    if (state.mode === 'listening_gym' && safeIndex >= currentPool.length - 1) {
      stopAudio(() => setIsSpeaking2x(false));
      setListeningGymSummaryOpen(true);
      return;
    }
    if (state.mode === 'errors') {
      setCurrentIndex((prev) => (currentPool.length <= 1 ? 0 : prev % currentPool.length));
    } else {
      setCurrentIndex((prev) => (prev + 1) % currentPool.length);
    }
  }, [currentPool.length, safeIndex, state.mode]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const handleResetClick = useCallback(() => {
    if (resetConfirm) {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      setResetConfirm(false);
      setTimerRunning(false);
      setTimerSeconds(levelSpec.fullMinutes * 60);
      setCurrentIndex(0);
      setListeningGymSummaryOpen(false);
      setExamDrafts({});
      examOptsCacheRef.current = {};
      setSelectedExamOptIdx(null);
      setState((prev) => ({
        ...prev,
        score: 0,
        streak: 0,
        answered: 0,
        correct: 0,
        masteredIds: [],
        errorIds: [],
        errorKinds: {},
        examAnswers: {},
        listeningGymAnswers: {},
      }));
    } else {
      setResetConfirm(true);
      resetTimerRef.current = window.setTimeout(() => setResetConfirm(false), 3500);
    }
  }, [levelSpec.fullMinutes, resetConfirm]);

  const handleSrsRate = useCallback(
    (vocabId: string, rating: SrsRating) => {
      const isOk = rating !== 'again';
      setState((prev) => {
        const updatedCard = reviewSrsCard(prev.srsCards[vocabId], rating);
        const nextStreak = isOk ? prev.streak + 1 : 0;
        const deltaScore = isOk ? 10 + Math.min(nextStreak * 2, 20) : 0;
        const nextMastered =
          isOk && !prev.masteredIds.includes(vocabId)
            ? [...prev.masteredIds, vocabId]
            : prev.masteredIds;
        const nextErrors = isOk
          ? prev.errorIds.filter((id) => id !== vocabId)
          : prev.errorIds.includes(vocabId)
          ? prev.errorIds
          : [...prev.errorIds, vocabId];
        const nextErrorKinds = { ...prev.errorKinds };
        if (!isOk) nextErrorKinds[vocabId] = 'quiz';

        const todayLog = ensureTodayLog(prev.dailyActivityLog);
        return {
          ...prev,
          answered: prev.answered + 1,
          correct: prev.correct + (isOk ? 1 : 0),
          streak: nextStreak,
          score: prev.score + deltaScore,
          masteredIds: nextMastered,
          errorIds: nextErrors,
          errorKinds: nextErrorKinds,
          srsCards: {
            ...prev.srsCards,
            [vocabId]: updatedCard,
          },
          dailyActivityLog: {
            ...todayLog,
            flashDone: todayLog.flashDone + 1,
          },
          studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
        };
      });

      if (!state.flashSrsSort) {
        goNext();
      } else {
        // In SRS priority mode, the reviewed card moves to the back so index 0 shows the next due card
        setCurrentIndex(0);
      }
    },
    [state.flashSrsSort, goNext]
  );

  const handleCompleteChallenge = useCallback((correctCnt: number) => {
    setState((prev) => ({
      ...prev,
      score: prev.score + correctCnt * 5 + 25,
      dailyChallenge: updateDailyStreak(prev.dailyChallenge),
    }));
  }, []);

  const handleChangePreviewPlan = useCallback(
    (plan: PlanTier, cycle?: BillingCycle) => {
      setState((prev) => ({
        ...prev,
        examTrack: canAccessTrack(plan, prev.examTrack, waitlistUnlocked, prev.level)
          ? prev.examTrack
          : 'prova1',
        mode:
          plan === 'free' && (prev.mode === 'pronunciation' || prev.mode === 'challenge')
            ? 'exam'
            : prev.mode,
        subscription: {
          ...prev.subscription,
          plan,
          billingCycle: cycle ?? prev.subscription.billingCycle,
          source: 'local_preview',
        },
      }));
    },
    [waitlistUnlocked]
  );

  const buildBackupJsonString = useCallback(() => {
    const payload = {
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      score: state.score,
      streak: state.streak,
      answered: state.answered,
      correct: state.correct,
      masteredIds: state.masteredIds,
      errorIds: state.errorIds,
      errorKinds: state.errorKinds,
      examAnswers: state.examAnswers,
      srsCards: state.srsCards,
      dailyChallenge: state.dailyChallenge,
      completedLessonIds: state.completedLessonIds,
      practicedChars: state.practicedChars || [],
      listeningGymAnswers: state.listeningGymAnswers || {},
      diagnosticEvents: state.diagnosticEvents || [],
      dailyPlanMinutes: state.dailyPlanMinutes ?? 10,
      dailyActivityLog: state.dailyActivityLog,
      studyActivityHistory: state.studyActivityHistory || {},
      examHistory: state.examHistory || {},
      completedStoryIds: state.completedStoryIds || [],
      storyQuizBest: state.storyQuizBest || {},
      toneDrillStats: state.toneDrillStats || {},
      masteredRadicalIds: state.masteredRadicalIds || [],
      masteredConfusableIds: state.masteredConfusableIds || [],
      hskkHistory: state.hskkHistory || [],
      completedRolePlayIds: state.completedRolePlayIds || [],
      practicalDrillStats: state.practicalDrillStats || {},
      favoriteVocabIds: state.favoriteVocabIds || [],
      vocabNotes: state.vocabNotes || {},
      showHanzi: state.showHanzi !== false,
    };
    return JSON.stringify(payload, null, 2);
  }, [state]);

  const handleExportBackup = useCallback(() => {
    const blob = new Blob([buildBackupJsonString()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hsk-master-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildBackupJsonString]);

  const handleImportBackup = useCallback((rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, message: 'Formato backup non valido.' };
      }
      const isStrArr = (v: unknown): v is string[] =>
        Array.isArray(v) && v.every((x) => typeof x === 'string' && x.length <= 64);

      const parseAnswerMap = (raw: unknown): Record<string, { isCorrect: boolean }> => {
        const out: Record<string, { isCorrect: boolean }> = {};
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
            if (
              k.length <= 40 &&
              v &&
              typeof v === 'object' &&
              typeof (v as { isCorrect?: unknown }).isCorrect === 'boolean'
            ) {
              out[k] = { isCorrect: (v as { isCorrect: boolean }).isCorrect };
            }
          }
        }
        return out;
      };

      const validExamAnswers = parseAnswerMap(parsed.examAnswers);
      const validListeningAnswers = parseAnswerMap(parsed.listeningGymAnswers);

      const validSrs: Record<string, SrsCardState> = {};
      if (parsed.srsCards && typeof parsed.srsCards === 'object' && !Array.isArray(parsed.srsCards)) {
        for (const [k, v] of Object.entries(parsed.srsCards as Record<string, unknown>)) {
          const c = v as Partial<SrsCardState>;
          if (
            k.length <= 32 &&
            c &&
            typeof c.intervalDays === 'number' &&
            typeof c.easeFactor === 'number' &&
            typeof c.repetitions === 'number' &&
            typeof c.lapses === 'number' &&
            typeof c.dueAt === 'number' &&
            typeof c.lastReviewedAt === 'number'
          ) {
            validSrs[k] = {
              intervalDays: c.intervalDays,
              easeFactor: c.easeFactor,
              repetitions: c.repetitions,
              lapses: c.lapses,
              dueAt: c.dueAt,
              lastReviewedAt: c.lastReviewedAt,
            };
          }
        }
      }

      const validDiagnosticEvents: DiagnosticEvent[] = Array.isArray(parsed.diagnosticEvents)
        ? pruneDiagnosticEvents(
            (parsed.diagnosticEvents as DiagnosticEvent[]).filter(
              (e) =>
                e &&
                typeof e.id === 'string' &&
                typeof e.ts === 'number' &&
                typeof e.isCorrect === 'boolean'
            )
          )
        : [];

      const dc = parsed.dailyChallenge as Partial<AppState['dailyChallenge']> | undefined;
      const planMin = parsed.dailyPlanMinutes;
      const validPlanMin: DailyPlanMinutes | undefined =
        planMin === 5 || planMin === 10 || planMin === 20 ? planMin : undefined;
      const rawLog = parsed.dailyActivityLog as Partial<DailyActivityLog> | undefined;
      const validExamHistory: Record<string, ExamAttemptEntry[]> = {};
      if (parsed.examHistory && typeof parsed.examHistory === 'object' && !Array.isArray(parsed.examHistory)) {
        for (const [k, v] of Object.entries(parsed.examHistory as Record<string, unknown>).slice(0, 20)) {
          if (k.length <= 32 && Array.isArray(v)) {
            const list = v
              .filter(
                (item): item is ExamAttemptEntry =>
                  Boolean(item) &&
                  typeof item === 'object' &&
                  typeof (item as ExamAttemptEntry).ts === 'number' &&
                  typeof (item as ExamAttemptEntry).totalPts === 'number' &&
                  typeof (item as ExamAttemptEntry).maxScore === 'number' &&
                  typeof (item as ExamAttemptEntry).listenPts === 'number' &&
                  typeof (item as ExamAttemptEntry).readPts === 'number' &&
                  typeof (item as ExamAttemptEntry).passed === 'boolean'
              )
              .slice(-8);
            if (list.length > 0) validExamHistory[k] = list;
          }
        }
      }

      setState((prev) => ({
        ...prev,
        score: typeof parsed.score === 'number' && Number.isFinite(parsed.score) ? Math.max(0, Math.round(parsed.score)) : prev.score,
        streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? Math.max(0, Math.round(parsed.streak)) : prev.streak,
        answered: typeof parsed.answered === 'number' && Number.isFinite(parsed.answered) ? Math.max(0, Math.round(parsed.answered)) : prev.answered,
        correct: typeof parsed.correct === 'number' && Number.isFinite(parsed.correct) ? Math.max(0, Math.round(parsed.correct)) : prev.correct,
        masteredIds: isStrArr(parsed.masteredIds) ? parsed.masteredIds : prev.masteredIds,
        errorIds: isStrArr(parsed.errorIds) ? parsed.errorIds : prev.errorIds,
        examAnswers: Object.keys(validExamAnswers).length > 0 ? validExamAnswers : prev.examAnswers,
        listeningGymAnswers:
          Object.keys(validListeningAnswers).length > 0
            ? validListeningAnswers
            : prev.listeningGymAnswers,
        srsCards: Object.keys(validSrs).length > 0 ? validSrs : prev.srsCards,
        completedLessonIds: isStrArr(parsed.completedLessonIds)
          ? parsed.completedLessonIds
          : prev.completedLessonIds,
        practicedChars: isStrArr(parsed.practicedChars)
          ? parsed.practicedChars
          : prev.practicedChars,
        diagnosticEvents:
          validDiagnosticEvents.length > 0 ? validDiagnosticEvents : prev.diagnosticEvents,
        dailyPlanMinutes: validPlanMin ?? prev.dailyPlanMinutes,
        dailyActivityLog:
          rawLog && typeof rawLog.date === 'string'
            ? ensureTodayLog(rawLog as DailyActivityLog)
            : prev.dailyActivityLog,
        studyActivityHistory:
          parsed.studyActivityHistory &&
          typeof parsed.studyActivityHistory === 'object' &&
          !Array.isArray(parsed.studyActivityHistory)
            ? Object.fromEntries(
                Object.entries(parsed.studyActivityHistory as Record<string, unknown>)
                  .filter(
                    ([k, v]) =>
                      /^\d{4}-\d{2}-\d{2}$/.test(k) &&
                      typeof v === 'number' &&
                      Number.isFinite(v) &&
                      v > 0
                  )
                  .slice(-140)
                  .map(([k, v]) => [k, Math.round(v as number)])
              )
            : prev.studyActivityHistory,
        examHistory:
          Object.keys(validExamHistory).length > 0 ? validExamHistory : prev.examHistory,
        completedStoryIds: isStrArr(parsed.completedStoryIds)
          ? parsed.completedStoryIds
          : prev.completedStoryIds,
        storyQuizBest:
          parsed.storyQuizBest &&
          typeof parsed.storyQuizBest === 'object' &&
          !Array.isArray(parsed.storyQuizBest)
            ? (parsed.storyQuizBest as Record<string, number>)
            : prev.storyQuizBest,
        toneDrillStats:
          parsed.toneDrillStats &&
          typeof parsed.toneDrillStats === 'object' &&
          !Array.isArray(parsed.toneDrillStats)
            ? (parsed.toneDrillStats as AppState['toneDrillStats'])
            : prev.toneDrillStats,
        masteredRadicalIds: isStrArr(parsed.masteredRadicalIds)
          ? parsed.masteredRadicalIds
          : prev.masteredRadicalIds,
        masteredConfusableIds: isStrArr(parsed.masteredConfusableIds)
          ? parsed.masteredConfusableIds
          : prev.masteredConfusableIds,
        hskkHistory: Array.isArray(parsed.hskkHistory)
          ? (parsed.hskkHistory as HskkAttemptEntry[]).slice(-20)
          : prev.hskkHistory,
        completedRolePlayIds: isStrArr(parsed.completedRolePlayIds)
          ? parsed.completedRolePlayIds
          : prev.completedRolePlayIds,
        practicalDrillStats:
          parsed.practicalDrillStats &&
          typeof parsed.practicalDrillStats === 'object' &&
          !Array.isArray(parsed.practicalDrillStats)
            ? (parsed.practicalDrillStats as AppState['practicalDrillStats'])
            : prev.practicalDrillStats,
        favoriteVocabIds: isStrArr(parsed.favoriteVocabIds)
          ? parsed.favoriteVocabIds
          : prev.favoriteVocabIds,
        vocabNotes:
          parsed.vocabNotes &&
          typeof parsed.vocabNotes === 'object' &&
          !Array.isArray(parsed.vocabNotes)
            ? Object.fromEntries(
                Object.entries(parsed.vocabNotes as Record<string, unknown>)
                  .filter(
                    ([k, v]) =>
                      k.length <= 40 && typeof v === 'string' && v.trim().length > 0
                  )
                  .map(([k, v]) => [k, (v as string).trim().slice(0, 500)])
              )
            : prev.vocabNotes,
        showHanzi: typeof parsed.showHanzi === 'boolean' ? parsed.showHanzi : prev.showHanzi,
        dailyChallenge:
          dc && typeof dc.dailyStreak === 'number' && typeof dc.totalCompleted === 'number'
            ? {
                dailyStreak: Math.max(0, Math.round(dc.dailyStreak)),
                lastCompletedDate: typeof dc.lastCompletedDate === 'string' ? dc.lastCompletedDate : null,
                totalCompleted: Math.max(0, Math.round(dc.totalCompleted)),
              }
            : prev.dailyChallenge,
      }));
      return { ok: true, message: 'Backup completo importato e validato con successo.' };
    } catch {
      return { ok: false, message: 'Il file selezionato non è un JSON valido.' };
    }
  }, []);

  const handleAddVocabToSrs = useCallback((vocabId: string) => {
    setState((prev) => {
      if (prev.srsCards[vocabId]) return prev;
      return {
        ...prev,
        srsCards: {
          ...prev.srsCards,
          [vocabId]: {
            intervalDays: 0,
            easeFactor: 2.5,
            repetitions: 0,
            lapses: 0,
            dueAt: Date.now(),
            lastReviewedAt: 0,
          },
        },
      };
    });
  }, []);

  const handleStoryCompleted = useCallback((storyId: string, quizScore: number) => {
    setState((prev) => {
      const existingIds = prev.completedStoryIds || [];
      const nextIds = existingIds.includes(storyId) ? existingIds : [...existingIds, storyId];
      const prevBest = prev.storyQuizBest?.[storyId] ?? 0;
      return {
        ...prev,
        completedStoryIds: nextIds,
        storyQuizBest: {
          ...(prev.storyQuizBest || {}),
          [storyId]: Math.max(prevBest, quizScore),
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 4),
      };
    });
  }, []);

  const handleRecordReadingGymStep = useCallback((isCorrect: boolean) => {
    setState((prev) => ({
      ...prev,
      answered: prev.answered + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      score: prev.score + (isCorrect ? 10 : 0),
      studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
    }));
  }, []);

  const handleRecordToneResult = useCallback((category: ToneDrillCategory, isCorrect: boolean) => {
    setState((prev) => {
      const currentStats = prev.toneDrillStats || {};
      const cur = currentStats[category] || { correct: 0, total: 0 };
      return {
        ...prev,
        toneDrillStats: {
          ...currentStats,
          [category]: {
            correct: cur.correct + (isCorrect ? 1 : 0),
            total: cur.total + 1,
          },
        },
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
      };
    });
  }, []);

  const handleMarkRadicalMastered = useCallback((radicalId: string) => {
    setState((prev) => {
      const existing = prev.masteredRadicalIds || [];
      if (existing.includes(radicalId)) return prev;
      return {
        ...prev,
        masteredRadicalIds: [...existing, radicalId],
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
      };
    });
  }, []);

  const handleMarkConfusableMastered = useCallback((groupId: string) => {
    setState((prev) => {
      const existing = prev.masteredConfusableIds || [];
      if (existing.includes(groupId)) return prev;
      return {
        ...prev,
        masteredConfusableIds: [...existing, groupId],
        studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 1),
      };
    });
  }, []);

  const handleSaveHskkAttempt = useCallback((entry: HskkAttemptEntry) => {
    setState((prev) => ({
      ...prev,
      hskkHistory: [...(prev.hskkHistory || []), entry].slice(-20),
      studyActivityHistory: recordStudyActivity(prev.studyActivityHistory, 8),
    }));
  }, []);

  const openDictionary = useCallback(
    (initialFilter: 'all' | 'hsk1' | 'hsk2' | 'hsk3' | 'favorites' | 'notes' = 'all') => {
      setDictionaryInitialFilter(initialFilter);
      setDictionaryOpen(true);
    },
    []
  );

  const handleToggleFavoriteVocab = useCallback((vocabId: string) => {
    setState((prev) => {
      const current = prev.favoriteVocabIds || [];
      const exists = current.includes(vocabId);
      return {
        ...prev,
        favoriteVocabIds: exists
          ? current.filter((id) => id !== vocabId)
          : [...current, vocabId],
      };
    });
  }, []);

  const handleSaveVocabNote = useCallback((vocabId: string, note: string) => {
    const trimmed = note.trim().slice(0, 500);
    setState((prev) => {
      const next = { ...(prev.vocabNotes || {}) };
      if (!trimmed) {
        delete next[vocabId];
      } else {
        next[vocabId] = trimmed;
      }
      return {
        ...prev,
        vocabNotes: next,
      };
    });
  }, []);

  const handleCompleteRolePlay = useCallback((scenarioId: string) => {
    setState((prev) => {
      const existing = prev.completedRolePlayIds || [];
      if (existing.includes(scenarioId)) return prev;
      return {
        ...prev,
        completedRolePlayIds: [...existing, scenarioId],
      };
    });
  }, []);

  const handleRecordPracticalResult = useCallback(
    (category: PracticalDrillCategory, isCorrect: boolean) => {
      setState((prev) => {
        const curMap = prev.practicalDrillStats || {};
        const cur = curMap[category] || { correct: 0, total: 0 };
        return {
          ...prev,
          practicalDrillStats: {
            ...curMap,
            [category]: {
              correct: cur.correct + (isCorrect ? 1 : 0),
              total: cur.total + 1,
            },
          },
        };
      });
    },
    []
  );

  const handleResetScope = useCallback(
    (scope: 'srs' | 'exams' | 'all') => {
      setCurrentIndex(0);
      if (scope === 'srs') {
        setState((prev) => ({ ...prev, srsCards: {} }));
      } else if (scope === 'exams') {
        setTimerRunning(false);
        setTimerSeconds(levelSpec.fullMinutes * 60);
        setState((prev) => ({ ...prev, examAnswers: {}, hskkHistory: [] }));
      } else {
        setTimerRunning(false);
        setTimerSeconds(levelSpec.fullMinutes * 60);
        setState((prev) => ({
          ...prev,
          score: 0,
          streak: 0,
          answered: 0,
          correct: 0,
          masteredIds: [],
          errorIds: [],
          errorKinds: {},
          examAnswers: {},
          listeningGymAnswers: {},
          srsCards: {},
          dailyChallenge: { ...DEFAULT_STATE.dailyChallenge },
          completedStoryIds: [],
          storyQuizBest: {},
          toneDrillStats: {},
          masteredRadicalIds: [],
          masteredConfusableIds: [],
          studyActivityHistory: {},
          hskkHistory: [],
          completedRolePlayIds: [],
          practicalDrillStats: {},
          favoriteVocabIds: [],
          vocabNotes: {},
        }));
      }
    },
    [levelSpec.fullMinutes]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        state.screen === 'dashboard' ||
        state.mode === 'lessons' ||
        state.mode === 'stories' ||
        state.mode === 'radicals' ||
        state.mode === 'tone_trainer' ||
        state.mode === 'hskk' ||
        state.mode === 'hands_free' ||
        state.mode === 'roleplay' ||
        state.mode === 'practical_drills' ||
        state.mode === 'arcade' ||
        state.mode === 'hsk3_readiness' ||
        state.mode === 'analytics_backup' ||
        state.mode === 'dictation' ||
        state.mode === 'traps' ||
        state.mode === 'writing' ||
        Boolean(flashWritingTarget) ||
        Boolean(vocabNoteEditingId) ||
        dictionaryOpen ||
        reportModalOpen ||
        grammarModalOpen ||
        paywallOpen ||
        settingsOpen ||
        legalModalOpen ||
        placementModalOpen ||
        effectiveMode === 'challenge' ||
        effectiveMode === 'pronunciation'
      ) {
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (effectiveMode === 'exam' && !isResolved) {
        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          '2': 1,
          b: 1,
          '3': 2,
          c: 2,
          '4': 3,
          d: 3,
          '5': 4,
          e: 4,
          '6': 5,
          f: 5,
        };
        const k = e.key.toLowerCase();
        if (keyMap[k] !== undefined && examOpts[keyMap[k]]) {
          resolveExamQuestion(keyMap[k]);
        }
      } else if (effectiveMode === 'quiz' && !isResolved && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (quizOpts[idx]) resolveQuiz(quizOpts[idx]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (effectiveMode === 'sentence' && !isResolved && sbAnswerTiles.length > 0) {
          verifySentenceBuilder();
        } else if (
          isExamDeferred &&
          safeIndex >= currentPool.length - 1 &&
          trackDraftCount > 0
        ) {
          submitDeferredExam();
        } else {
          goNext();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        if (effectiveMode === 'flash' && !isResolved) {
          handleFlashReveal();
        } else if (isResolved) {
          goNext();
        }
      } else if (e.key.toLowerCase() === 'r') {
        if (!currentItem) return;
        if (currentItem._kind === 'exam') {
          if (currentItem.segments) {
            playExamListening2x(
              currentItem.segments,
              0.92 * state.audioSpeed,
              1,
              setIsSpeaking2x,
              {
                subPart: currentItem.subPart,
                onPhaseChange: setListeningPhase,
              }
            );
          } else if (currentItem.passageZh) {
            speakSingleText(currentItem.passageZh, 0.94 * state.audioSpeed);
          }
        } else if (effectiveMode === 'sentence') {
          speakSingleText(currentItem.sentenceTokens.join(''), 0.92 * state.audioSpeed);
        } else {
          speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed);
        }
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    state.screen,
    state.mode,
    state.audioSpeed,
    flashWritingTarget,
    vocabNoteEditingId,
    dictionaryOpen,
    reportModalOpen,
    grammarModalOpen,
    paywallOpen,
    settingsOpen,
    legalModalOpen,
    placementModalOpen,
    effectiveMode,
    isResolved,
    examOpts,
    quizOpts,
    sbAnswerTiles.length,
    currentItem,
    resolveExamQuestion,
    resolveQuiz,
    verifySentenceBuilder,
    handleFlashReveal,
    isExamDeferred,
    safeIndex,
    currentPool.length,
    trackDraftCount,
    submitDeferredExam,
    goNext,
    goPrev,
  ]);

  // Dashboard computed KPIs (scoped to active level: HSK 1 or HSK 2)
  const dashboardStats = useMemo(() => {
    const levelIds = new Set(activeExamBank.map((q) => q.id));
    const totalExamAnswered = Object.keys(state.examAnswers).filter((id) =>
      levelIds.has(id)
    ).length;
    let startedExams = 0;
    let sumExamPts = 0;
    let bestPts = 0;

    const perTrack = EXAM_TRACKS.map((tr) => {
      const qs = activeExamBank.filter((q) => q.exam === tr.key);
      const answered = qs.filter((q) => Boolean(state.examAnswers[q.id]));
      const lOk = qs.filter(
        (q) => q.section === 'listen' && state.examAnswers[q.id]?.isCorrect
      ).length;
      const rOk = qs.filter(
        (q) => q.section === 'read' && state.examAnswers[q.id]?.isCorrect
      ).length;
      const wOk = qs.filter(
        (q) => q.section === 'write' && state.examAnswers[q.id]?.isCorrect
      ).length;
      const lPts = Math.round((lOk / Math.max(1, levelSpec.listenCount)) * 100);
      const rPts = Math.round((rOk / Math.max(1, levelSpec.readCount)) * 100);
      const wPts =
        levelSpec.writeCount > 0 ? Math.round((wOk / levelSpec.writeCount) * 100) : 0;
      const pts = lPts + rPts + wPts;
      if (answered.length > 0) {
        startedExams += 1;
        sumExamPts += pts;
        if (pts > bestPts) bestPts = pts;
      }
      return {
        ...tr,
        lOk,
        rOk,
        wOk,
        pts,
        passed: pts >= levelSpec.passScore,
        answeredCount: answered.length,
        totalCount: qs.length,
      };
    });

    const avgPts = startedExams > 0 ? Math.round(sumExamPts / startedExams) : 0;
    return {
      totalExamAnswered,
      totalExamPossible: activeExamBank.length,
      startedExams,
      avgPts,
      bestPts,
      perTrack,
    };
  }, [
    activeExamBank,
    levelSpec.listenCount,
    levelSpec.readCount,
    levelSpec.writeCount,
    levelSpec.passScore,
    state.examAnswers,
  ]);

  const allVocab = useMemo(() => [...RAW_VOCAB, ...HSK2_VOCAB, ...HSK3_VOCAB], []);

  const crossLevelBestScores = useMemo(() => {
    const computeBestForLevel = (lvl: HskLevel): number => {
      const bank = getExamBankByLevel(lvl);
      const spec = getLevelExamSpec(lvl);
      let best = 0;
      for (const tr of EXAM_TRACKS) {
        const qs = bank.filter((q) => q.exam === tr.key);
        const answered = qs.filter((q) => Boolean(state.examAnswers[q.id]));
        if (answered.length === 0) continue;
        const lOk = qs.filter((q) => q.section === 'listen' && state.examAnswers[q.id]?.isCorrect).length;
        const rOk = qs.filter((q) => q.section === 'read' && state.examAnswers[q.id]?.isCorrect).length;
        const wOk = qs.filter((q) => q.section === 'write' && state.examAnswers[q.id]?.isCorrect).length;
        const lPts = Math.round((lOk / Math.max(1, spec.listenCount)) * 100);
        const rPts = Math.round((rOk / Math.max(1, spec.readCount)) * 100);
        const wPts = spec.writeCount > 0 ? Math.round((wOk / spec.writeCount) * 100) : 0;
        const pts = lPts + rPts + wPts;
        if (pts > best) best = pts;
      }
      return best;
    };
    return {
      hsk1BestScore: computeBestForLevel('hsk1'),
      hsk2BestScore: computeBestForLevel('hsk2'),
      hsk3BestScore: computeBestForLevel('hsk3'),
    };
  }, [state.examAnswers]);

  const handleQueueTextsToPrioritySrs = useCallback(
    (texts: string[], openFlashAfter = true): number => {
      const matchedIds = extractVocabIdsFromChineseTexts(texts, activeVocab, allVocab, 16);
      if (matchedIds.length === 0) return 0;
      const now = Date.now();
      setState((prev) => ({
        ...prev,
        srsCards: enqueueVocabIdsToPrioritySrs(prev.srsCards, matchedIds, now),
        errorIds: Array.from(new Set([...matchedIds, ...prev.errorIds])),
      }));
      if (openFlashAfter) {
        setListeningGymSummaryOpen(false);
        launchActivity('flash', { category: 'all' });
      }
      return matchedIds.length;
    },
    [activeVocab, allVocab, launchActivity]
  );

  // Active-level errors & Exam Readiness %
  const levelErrorIds = useMemo(() => {
    const validIds = new Set<string>([
      ...activeExamBank.map((q) => q.id),
      ...activeListeningGym.map((q) => q.id),
      ...activeVocab.map((v) => v.id),
    ]);
    return state.errorIds.filter((id) => validIds.has(id));
  }, [activeExamBank, activeListeningGym, activeVocab, state.errorIds]);

  // Listening Gym computed stats per difficulty & active difficulty
  const listeningGymStats = useMemo(() => {
    const perDifficulty = LISTENING_DIFFICULTY_LIST.map((meta) => {
      const qs = activeListeningGym.filter((q) => q.difficulty === meta.key);
      const answered = qs.filter((q) => Boolean(state.listeningGymAnswers[q.id]));
      const ok = qs.filter((q) => state.listeningGymAnswers[q.id]?.isCorrect).length;
      return {
        ...meta,
        total: qs.length,
        answeredCount: answered.length,
        correctCount: ok,
        accuracyPct: answered.length > 0 ? Math.round((ok / answered.length) * 100) : 0,
      };
    });

    const activeSetQuestions = activeListeningGym.filter(
      (q) => q.difficulty === state.listeningDifficulty
    );
    const answeredInSet = activeSetQuestions.filter((q) =>
      Boolean(state.listeningGymAnswers[q.id])
    ).length;
    const correctInSet = activeSetQuestions.filter(
      (q) => state.listeningGymAnswers[q.id]?.isCorrect
    ).length;
    const accuracyInSet =
      answeredInSet > 0 ? Math.round((correctInSet / answeredInSet) * 100) : 0;

    const perSubPart = (['L1', 'L2', 'L3', 'L4'] as const).map((sp) => {
      const items = activeListeningSessionQuestions.filter((q) => q.subPart === sp);
      const done = items.filter((q) => Boolean(state.listeningGymAnswers[q.id])).length;
      const ok = items.filter((q) => state.listeningGymAnswers[q.id]?.isCorrect).length;
      return {
        subPart: sp,
        total: items.length,
        done,
        ok,
        pct: items.length > 0 ? Math.round((ok / items.length) * 100) : 0,
      };
    });

    const tierSubPartCounts = {
      all: activeSetQuestions.length,
      L1: activeSetQuestions.filter((q) => q.subPart === 'L1').length,
      L2: activeSetQuestions.filter((q) => q.subPart === 'L2').length,
      L3: activeSetQuestions.filter((q) => q.subPart === 'L3').length,
      L4: activeSetQuestions.filter((q) => q.subPart === 'L4').length,
    };

    const answeredInSession = activeListeningSessionQuestions.filter((q) =>
      Boolean(state.listeningGymAnswers[q.id])
    ).length;
    const correctInSession = activeListeningSessionQuestions.filter(
      (q) => state.listeningGymAnswers[q.id]?.isCorrect
    ).length;
    const accuracyInSession =
      answeredInSession > 0 ? Math.round((correctInSession / answeredInSession) * 100) : 0;

    const totalAnsweredAll = activeListeningGym.filter((q) =>
      Boolean(state.listeningGymAnswers[q.id])
    ).length;

    return {
      perDifficulty,
      activeSetQuestions,
      answeredInSet,
      correctInSet,
      accuracyInSet,
      sessionQuestions: activeListeningSessionQuestions,
      answeredInSession,
      correctInSession,
      accuracyInSession,
      perSubPart,
      tierSubPartCounts,
      totalAnsweredAll,
      totalPossibleAll: activeListeningGym.length,
    };
  }, [
    activeListeningGym,
    activeListeningSessionQuestions,
    state.listeningDifficulty,
    state.listeningGymAnswers,
  ]);

  const readinessStats = useMemo(() => {
    const masteredSet = new Set(state.masteredIds);
    const vocabMasteredCount = activeVocab.filter((v) => masteredSet.has(v.id)).length;
    const vocabPct = Math.round((vocabMasteredCount / Math.max(1, activeVocab.length)) * 100);
    const examPct =
      dashboardStats.startedExams > 0
        ? Math.min(100, Math.round((dashboardStats.bestPts / Math.max(1, levelSpec.maxScore)) * 100))
        : 0;
    const readinessPct =
      dashboardStats.startedExams > 0
        ? Math.round(vocabPct * 0.45 + examPct * 0.55)
        : Math.round(vocabPct * 0.5);
    return { vocabMasteredCount, vocabTotal: activeVocab.length, vocabPct, examPct, readinessPct };
  }, [
    activeVocab,
    dashboardStats.bestPts,
    dashboardStats.startedExams,
    levelSpec.maxScore,
    state.masteredIds,
  ]);

  // Active exam scoreboard metrics (scaled /100 per section for both HSK 1 & HSK 2)
  const trackScoreboard = useMemo(() => {
    const trackQuestions = activeExamBank.filter((q) => q.exam === state.examTrack);
    let listenOk = 0;
    let readOk = 0;
    let writeOk = 0;
    let answeredInTrack = 0;

    trackQuestions.forEach((q) => {
      const ans = state.examAnswers[q.id];
      if (ans) {
        answeredInTrack += 1;
        if (ans.isCorrect) {
          if (q.section === 'listen') listenOk += 1;
          else if (q.section === 'write') writeOk += 1;
          else readOk += 1;
        }
      }
    });

    const listenPts = Math.round((listenOk / Math.max(1, levelSpec.listenCount)) * 100);
    const readPts = Math.round((readOk / Math.max(1, levelSpec.readCount)) * 100);
    const writePts =
      levelSpec.writeCount > 0 ? Math.round((writeOk / levelSpec.writeCount) * 100) : 0;
    const totalPts = listenPts + readPts + writePts;
    const visibleCells =
      state.examSection === 'all'
        ? trackQuestions
        : trackQuestions.filter((q) => q.section === state.examSection);

    return {
      listenOk,
      readOk,
      writeOk,
      listenPts,
      readPts,
      writePts,
      totalPts,
      answeredInTrack,
      visibleCells,
    };
  }, [
    activeExamBank,
    levelSpec.listenCount,
    levelSpec.readCount,
    levelSpec.writeCount,
    state.examTrack,
    state.examSection,
    state.examAnswers,
  ]);

  const completedInPool = useMemo(() => {
    return currentPool.filter((item) => {
      if (item._kind === 'exam') {
        const isLg = item.id.startsWith('lg1_') || item.id.startsWith('lg2_');
        return isLg
          ? Boolean(state.listeningGymAnswers[item.id]?.isCorrect)
          : Boolean(state.examAnswers[item.id]?.isCorrect);
      }
      return state.masteredIds.includes(item.id);
    }).length;
  }, [currentPool, state.examAnswers, state.listeningGymAnswers, state.masteredIds]);

  const srsDueInfo = useMemo(
    () => countSrsDueToday(activeVocab, state.srsCards),
    [activeVocab, state.srsCards]
  );

  const progressPct =
    currentPool.length > 0 ? Math.round((completedInPool / currentPool.length) * 100) : 0;

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'it';
  const ui = UI_STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLanguage = useCallback((nextLang: AppLanguage) => {
    setState((prev) => ({ ...prev, language: nextLang }));
  }, []);

  const navigateDashboardTab = useCallback((tab: DashboardTab) => {
    stopAudio(() => setIsSpeaking2x(false));
    setActiveTab(tab);
    setState((prev) => ({ ...prev, screen: 'dashboard' }));
  }, []);

  const todayActivityLog = useMemo(
    () => ensureTodayLog(state.dailyActivityLog),
    [state.dailyActivityLog]
  );

  const activeStudyDaysCount = useMemo(() => {
    const days = new Set<string>();
    const addDateFromTs = (ts?: number) => {
      if (typeof ts !== 'number' || ts <= 0) return;
      const d = new Date(ts);
      days.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate()
        ).padStart(2, '0')}`
      );
    };
    for (const [k, v] of Object.entries(state.studyActivityHistory || {})) {
      if (v > 0) days.add(k);
    }
    const logSum =
      todayActivityLog.lessonsDone +
      todayActivityLog.listeningDone +
      todayActivityLog.dictationDone +
      todayActivityLog.trapsDone +
      todayActivityLog.writingDone +
      todayActivityLog.flashDone +
      todayActivityLog.errorsDone;
    if (logSum > 0) days.add(todayActivityLog.date);
    for (const ev of state.diagnosticEvents || []) addDateFromTs(ev.ts);
    for (const attempts of Object.values(state.examHistory || {})) {
      for (const a of attempts || []) addDateFromTs(a.ts);
    }
    for (const card of Object.values(state.srsCards || {})) addDateFromTs(card.lastReviewedAt);
    return days.size;
  }, [
    state.studyActivityHistory,
    todayActivityLog,
    state.diagnosticEvents,
    state.examHistory,
    state.srsCards,
  ]);

  const hubTrackSummaries = useMemo(
    () =>
      dashboardStats.perTrack.map((tr) => ({
        key: tr.key,
        done: tr.answeredCount,
        total: tr.totalCount,
        listenOk: tr.lOk,
        readOk: tr.rOk,
        writeOk: tr.wOk,
        pts: tr.pts,
        passed: tr.passed,
      })),
    [dashboardStats.perTrack]
  );

  const getCategoryLabel = (key: VocabCategoryKey) => getCategoryLabelLocalized(lang, key);

  const blindRevealed = !state.blindMode || isResolved;
  const pinyinVisible = state.showPinyin || isResolved;

  const navTabs: { key: DashboardTab; labelIt: string; labelEn: string }[] = [
    { key: 'home', labelIt: 'Home', labelEn: 'Home' },
    { key: 'study', labelIt: 'Studio', labelEn: 'Study' },
    { key: 'practice', labelIt: 'Allenamento', labelEn: 'Practice' },
    { key: 'exams', labelIt: 'Esami', labelEn: 'Exams' },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col ${isMobileView ? 'view-mobile' : 'view-desktop'}`}
      data-view-mode={viewMode}
    >
      {/* EDITORIAL PAPER-AND-INK HEADER */}
      <header className="app-header">
        {isMobileView ? (
          <div className="app-container flex items-center justify-between gap-2 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              {state.screen === 'training' && (
                <button
                  type="button"
                  onClick={openDashboard}
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer shrink-0"
                  title={ui.backHomeTitle}
                  aria-label={ui.backHomeTitle}
                >
                  <ArrowLeft size={15} strokeWidth={1.7} />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateDashboardTab('home')}
                className="flex items-baseline gap-1.5 min-w-0 bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                <span className="font-editorial text-[17px] font-semibold tracking-tight text-[var(--ink)] truncate">
                  HSK Master
                </span>
                {state.screen === 'training' && state.mode === 'exam' && (
                  <span className="text-[12px] font-semibold text-[var(--hsk-red)] tabular-nums shrink-0">
                    · {formatTime(timerSeconds)}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                role="group"
                aria-label="HSK Level"
                className="inline-flex items-center rounded border border-[var(--border)] bg-[var(--paper-card)] p-0.5"
              >
                {(['hsk1', 'hsk2', 'hsk3'] as HskLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => switchLevel(lvl)}
                    className={`px-2 py-1 rounded-[3px] text-[12px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      state.level === lvl
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {lvl === 'hsk1' ? 'HSK 1' : lvl === 'hsk2' ? 'HSK 2' : 'HSK 3'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleViewMode}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[12px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                title={lang === 'en' ? 'Switch to PC view' : 'Passa a vista PC'}
                aria-label={lang === 'en' ? 'Switch to PC view' : 'Passa a vista PC'}
              >
                <Monitor size={14} strokeWidth={1.6} />
                <span>PC</span>
              </button>

              <PWAInstallButton lang={lang} compact />

              <button
                type="button"
                onClick={() => openDictionary('all')}
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                title={lang === 'en' ? 'Offline dictionary' : 'Dizionario offline HSK 1–3'}
                aria-label={lang === 'en' ? 'Offline dictionary' : 'Dizionario offline HSK 1–3'}
              >
                <Search size={15} strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                title={ui.settings}
                aria-label={ui.settings}
              >
                <Settings size={15} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        ) : (
          <div className="app-container flex items-center justify-between gap-4 py-3">
            {/* Left: Brand + Level Switch */}
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => navigateDashboardTab('home')}
                className="flex items-baseline gap-2 bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                <span className="font-editorial text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                  HSK Master
                </span>
                <span className="text-[12px] font-medium text-[var(--muted-light)]">3.0</span>
              </button>

              <div
                role="group"
                aria-label="HSK Level"
                className="inline-flex items-center rounded border border-[var(--border)] bg-[var(--paper-card)] p-0.5"
              >
                {(['hsk1', 'hsk2', 'hsk3'] as HskLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => switchLevel(lvl)}
                    className={`px-2.5 py-1 rounded-[3px] text-[13px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      state.level === lvl
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {lvl === 'hsk1' ? 'HSK 1' : lvl === 'hsk2' ? 'HSK 2' : 'HSK 3'}
                  </button>
                ))}
              </div>
            </div>

            {/* Center: 4 Main Navigation Tabs */}
            <nav
              aria-label={lang === 'en' ? 'Main navigation' : 'Navigazione principale'}
              className="flex items-center gap-6"
            >
              {navTabs.map((t) => {
                const isActive = state.screen === 'dashboard' && activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => navigateDashboardTab(t.key)}
                    className={`relative py-1.5 text-[14px] font-medium transition cursor-pointer bg-transparent border-0 ${
                      isActive
                        ? 'text-[var(--hsk-red)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{lang === 'en' ? t.labelEn : t.labelIt}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-[13px] h-[2px] bg-[var(--hsk-red)]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: Device Toggle + Cloud + Settings */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleViewMode}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer transition"
                title={lang === 'en' ? 'Switch to Phone view' : 'Passa a vista Telefono'}
              >
                <Smartphone size={14} strokeWidth={1.6} />
                <span>{lang === 'en' ? 'Phone' : 'Telefono'}</span>
              </button>

              {cloudUser && (
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[var(--jade-green)] hover:border-[var(--border-strong)] cursor-pointer"
                  title={
                    cloudSyncing
                      ? lang === 'en'
                        ? 'Syncing cloud...'
                        : 'Sincronizzazione cloud...'
                      : `${lang === 'en' ? 'Cloud synced' : 'Cloud attivo'}: ${cloudUser.email || ''}`
                  }
                >
                  <Cloud size={15} strokeWidth={1.6} />
                </button>
              )}

              <PWAInstallButton lang={lang} compact />

              <button
                type="button"
                onClick={() => openDictionary('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer transition"
                title={lang === 'en' ? 'Offline dictionary (500 words)' : 'Dizionario offline HSK 1–2 (500 parole)'}
                aria-label={lang === 'en' ? 'Offline dictionary' : 'Dizionario offline HSK 1–2'}
              >
                <Search size={14} strokeWidth={1.6} />
                <span>{lang === 'en' ? 'Dictionary' : 'Dizionario'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--border)] bg-[var(--paper-card)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer"
                title={ui.settings}
                aria-label={ui.settings}
              >
                <Settings size={15} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="app-container app-main">
        {state.screen === 'dashboard' ? (
          <EditorialHub
            activeTab={activeTab}
            level={state.level}
            lang={lang}
            isMobileView={isMobileView}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            readinessPct={readinessStats.readinessPct}
            learnedVocab={readinessStats.vocabMasteredCount}
            vocabTotal={readinessStats.vocabTotal}
            examDone={dashboardStats.totalExamAnswered}
            examTotal={dashboardStats.totalExamPossible}
            bestScore={dashboardStats.bestPts}
            maxScore={levelSpec.maxScore}
            passScore={levelSpec.passScore}
            errorCount={levelErrorIds.length}
            dueFlashCount={srsDueInfo.dueCount}
            completedLessonIds={state.completedLessonIds}
            completedStoryIds={state.completedStoryIds || []}
            masteredRadicalIds={state.masteredRadicalIds || []}
            masteredConfusableIds={state.masteredConfusableIds || []}
            activeStudyDaysCount={activeStudyDaysCount}
            completedRolePlayIds={state.completedRolePlayIds || []}
            favoriteVocabCount={(state.favoriteVocabIds || []).length}
            vocabNotesCount={Object.keys(state.vocabNotes || {}).length}
            hskkHistory={state.hskkHistory || []}
            activeTrack={state.examTrack}
            trackSummaries={hubTrackSummaries}
            examHistory={state.examHistory || {}}
            dailyPlanMinutes={state.dailyPlanMinutes ?? 10}
            todayLog={todayActivityLog}
            diagnosticReport={dashboardDiagnosticReport}
            focusedReviewCount={dashboardFocusedReviewCount}
            onChangeDailyPlanMinutes={handleChangeDailyPlanMinutes}
            onResumeExam={() =>
              launchActivity('exam', {
                examTrack: state.examTrack,
                examSection: 'all',
              })
            }
            onOpenPlacement={() => setPlacementModalOpen(true)}
            onOpenGrammar={() => setGrammarModalOpen(true)}
            onOpenDictionary={(filter) => openDictionary(filter || 'all')}
            onOpenHandsFree={() => launchActivity('hands_free')}
            onOpenRolePlay={() => launchActivity('roleplay')}
            onOpenPracticalDrills={() => launchActivity('practical_drills')}
            onOpenArcade={() => launchActivity('arcade')}
            onOpenHsk3Readiness={() => launchActivity('hsk3_readiness')}
            onOpenAnalyticsBackup={() => launchActivity('analytics_backup')}
            onOpenExamReport={(track) => {
              if (track) {
                setState((prev) => ({ ...prev, examTrack: track }));
              }
              setReportModalOpen(true);
            }}
            onStartExam={(track, section) =>
              launchActivity('exam', {
                examTrack: track,
                examSection: section,
              })
            }
            onLaunchNextLesson={(lessonId) => openLessonsSection('lesson', lessonId)}
            onOpenLessonsHub={() => openLessonsSection('map')}
            onOpenStories={() => launchActivity('stories')}
            onOpenRadicals={() => {
              setRadicalsInitialTab('atlas');
              launchActivity('radicals');
            }}
            onOpenConfusables={() => {
              setRadicalsInitialTab('confusables');
              launchActivity('radicals');
            }}
            onOpenToneTrainer={() => launchActivity('tone_trainer')}
            onOpenHskk={() => launchActivity('hskk')}
            onOpenListeningGym={() => launchActivity('listening_gym')}
            onOpenDictation={() => launchActivity('dictation')}
            onOpenTraps={() => launchActivity('traps')}
            onOpenWriting={() => launchActivity('writing')}
            onOpenVocabQuiz={() => launchActivity('quiz')}
            onOpenSentenceBuilder={() => launchActivity('sentence')}
            onOpenSpeaking={() => launchActivity('pronunciation')}
            onOpenQuickChallenge={() => launchActivity('challenge')}
            onOpenErrors={() => launchActivity('errors', { errorTrackFilter: 'all' })}
            onOpenFlashcards={() => launchActivity('flash')}
            onLaunchFocusedReview={() => launchFocusedReview()}
            onNavigateTab={navigateDashboardTab}
          />
        ) : state.mode === 'stories' ? (
          <StoriesView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            showPinyin={state.showPinyin}
            showHanzi={showHanzi}
            toneColors={state.toneColors}
            allVocab={allVocab}
            srsCards={state.srsCards}
            completedStoryIds={state.completedStoryIds || []}
            storyQuizBest={state.storyQuizBest || {}}
            favoriteVocabIds={state.favoriteVocabIds || []}
            vocabNotes={state.vocabNotes || {}}
            onBack={openDashboard}
            onAddVocabToSrs={handleAddVocabToSrs}
            onToggleFavoriteVocab={handleToggleFavoriteVocab}
            onSaveVocabNote={handleSaveVocabNote}
            onOpenWritingModal={(target) => setFlashWritingTarget(target)}
            onStoryCompleted={handleStoryCompleted}
            onRecordReadingGymStep={handleRecordReadingGymStep}
          />
        ) : state.mode === 'radicals' ? (
          <RadicalsView
            lang={lang}
            toneColors={state.toneColors}
            masteredRadicalIds={state.masteredRadicalIds || []}
            masteredConfusableIds={state.masteredConfusableIds || []}
            initialTab={radicalsInitialTab}
            onMarkRadicalMastered={handleMarkRadicalMastered}
            onMarkConfusableMastered={handleMarkConfusableMastered}
            onOpenWritingModal={(target) => setFlashWritingTarget(target)}
            onBack={openDashboard}
          />
        ) : state.mode === 'tone_trainer' ? (
          <ToneTrainerView
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            toneDrillStats={state.toneDrillStats || {}}
            onRecordResult={handleRecordToneResult}
            onBack={openDashboard}
          />
        ) : state.mode === 'hskk' ? (
          <HskkSimulatorView
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            hskkHistory={state.hskkHistory || []}
            onSaveAttempt={handleSaveHskkAttempt}
            onBack={openDashboard}
          />
        ) : state.mode === 'hands_free' ? (
          <AudioHandsFreeView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            levelVocab={activeVocab}
            allVocab={allVocab}
            srsCards={state.srsCards}
            favoriteVocabIds={state.favoriteVocabIds || []}
            vocabNotes={state.vocabNotes || {}}
            onToggleFavorite={handleToggleFavoriteVocab}
            onBack={openDashboard}
          />
        ) : state.mode === 'roleplay' ? (
          <RolePlayView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            completedRolePlayIds={state.completedRolePlayIds || []}
            onCompleteScenario={handleCompleteRolePlay}
            onBack={openDashboard}
          />
        ) : state.mode === 'practical_drills' ? (
          <PracticalDrillsView
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            stats={state.practicalDrillStats || {}}
            onRecordResult={handleRecordPracticalResult}
            onBack={openDashboard}
          />
        ) : state.mode === 'arcade' ? (
          <ArcadeHubView
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            initialShowHanzi={showHanzi}
            srsPriorityTexts={(() => {
              const now = Date.now();
              const errorSet = new Set(state.errorIds);
              const texts: string[] = [];
              for (const v of allVocab) {
                const srs = state.srsCards[v.id];
                if (errorSet.has(v.id) || (srs && (srs.lapses > 0 || srs.dueAt <= now))) {
                  texts.push(v.hanzi, v.pinyin);
                }
              }
              return texts;
            })()}
            onBack={openDashboard}
            onRecordArcadeActivity={(correctCount) => {
              setState((prev) => ({
                ...prev,
                studyActivityHistory: recordStudyActivity(
                  prev.studyActivityHistory,
                  Math.max(1, Math.min(6, Math.ceil(correctCount / 3)))
                ),
              }));
            }}
            onQueueWordsToSrs={(texts) => handleQueueTextsToPrioritySrs(texts, true)}
          />
        ) : state.mode === 'hsk3_readiness' ? (
          <Hsk3ReadinessView
            lang={lang}
            state={state}
            allVocab={allVocab}
            diagnosticReport={dashboardDiagnosticReport}
            focusedReviewCount={dashboardFocusedReviewCount}
            hsk1BestScore={crossLevelBestScores.hsk1BestScore}
            hsk2BestScore={crossLevelBestScores.hsk2BestScore}
            hsk3BestScore={crossLevelBestScores.hsk3BestScore}
            onLaunchFocusedReview={() => launchFocusedReview()}
            onOpenFlashcards={() => launchActivity('flash')}
            onOpenToneTrainer={() => launchActivity('tone_trainer')}
            onOpenPracticalDrills={() => launchActivity('practical_drills')}
            onOpenLessonsHsk2={() => {
              switchLevel('hsk2');
              openLessonsSection('map');
            }}
            onOpenLessonsHsk3={() => {
              switchLevel('hsk3');
              openLessonsSection('map');
            }}
            onOpenWritingStudio={() => launchActivity('writing')}
            onOpenExams={() => launchActivity('exam')}
            onOpenHskk={() => launchActivity('hskk')}
            onOpenRolePlay={() => launchActivity('roleplay')}
            onBack={openDashboard}
          />
        ) : state.mode === 'analytics_backup' ? (
          <StudyAnalyticsBackupView
            level={state.level}
            lang={lang}
            state={state}
            allLevelVocab={activeVocab}
            diagnosticReport={dashboardDiagnosticReport}
            onBack={openDashboard}
            onPracticeCategory={(cat) => launchActivity('quiz', { category: cat })}
            onLaunchFocusedReview={() => launchFocusedReview()}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onGetBackupJsonString={buildBackupJsonString}
          />
        ) : state.mode === 'lessons' ? (
          <LessonsView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            isMobileView={isMobileView}
            completedLessonIds={state.completedLessonIds}
            activeLessonId={state.activeLessonId}
            initialViewMode={lessonsInitialView}
            practicedChars={state.practicedChars || []}
            connectedEmail={cloudUser?.email ?? null}
            onSelectLesson={handleSelectLesson}
            onCompleteLesson={handleCompleteLesson}
            onCharCompleted={handleMarkCharPracticed}
            onSwitchLevel={switchLevel}
            onBackToDashboard={openDashboard}
            onJumpToListeningGym={() => launchActivity('listening_gym')}
            onJumpToPronunciation={() => launchActivity('pronunciation')}
            onSubscribed={setWaitlistEmail}
          />
        ) : state.mode === 'dictation' ? (
          <DictationView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            isMobileView={isMobileView}
            connectedEmail={cloudUser?.email ?? null}
            onBackToDashboard={openDashboard}
            onRecordAnswer={handleRecordDictationAnswer}
            onLaunchFocusedReview={(evs) => launchFocusedReview(evs)}
            onQueueWordsToSrs={(texts) => {
              handleQueueTextsToPrioritySrs(texts, true);
            }}
            onSubscribed={setWaitlistEmail}
          />
        ) : state.mode === 'focused_review' ? (
          <FocusedReviewView
            level={state.level}
            lang={lang}
            items={focusedReviewItems}
            allVocab={activeVocab}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showPinyin={state.showPinyin}
            showHanzi={showHanzi}
            focusTitle={focusedReviewTitle}
            onRecordEvent={handleRecordDiagnosticEvent}
            onBackDashboard={openDashboard}
            onStartNewSprint={() => launchActivity('challenge')}
          />
        ) : state.mode === 'traps' ? (
          <TrapPairsView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            showHanzi={showHanzi}
            isMobileView={isMobileView}
            connectedEmail={cloudUser?.email ?? null}
            onBackToDashboard={openDashboard}
            onRecordAnswer={handleRecordTrapAnswer}
            onSubscribed={setWaitlistEmail}
          />
        ) : state.mode === 'writing' ? (
          <WritingStudioView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
            isMobileView={isMobileView}
            practicedChars={state.practicedChars || []}
            connectedEmail={cloudUser?.email ?? null}
            onBackToDashboard={openDashboard}
            onCharCompleted={handleMarkCharPracticed}
            onSubscribed={setWaitlistEmail}
          />
        ) : (
          /* ==================================================================
             2. TRAINING & EXAM SIMULATOR VIEW
             ================================================================== */
          <div className="flex flex-col gap-[14px]">
            {/* COMPACT TRAINING TOOLBAR: BACK + MODE SWITCHES + STUDY TOGGLES */}
            <section className="panel">
              {!isMobileView && (
                <div className="subnav-bar pb-2.5 mb-2.5 border-b border-[var(--border)]">
                  <button type="button" onClick={openDashboard} className="btn-back-dash">
                    <ArrowLeft size={14} strokeWidth={1.6} />
                    <span>{ui.backToDash}</span>
                  </button>

                  <div className="quick-switch-row">
                    <button
                      type="button"
                      onClick={() => launchActivity('listening_gym')}
                      className={`qswitch-btn ${
                        state.mode === 'listening_gym' ? 'active-teal' : ''
                      }`}
                    >
                      {lang === 'en' ? 'Listening Gym' : 'Palestra Ascolto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('exam', { examSection: 'listen' })}
                      className={`qswitch-btn ${
                        state.mode === 'exam' && state.examSection === 'listen' ? 'active' : ''
                      }`}
                    >
                      {ui.navAudio}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('exam', { examSection: 'read' })}
                      className={`qswitch-btn ${
                        state.mode === 'exam' && state.examSection === 'read' ? 'active' : ''
                      }`}
                    >
                      {ui.navRead}
                    </button>
                    {levelSpec.writeCount > 0 && (
                      <button
                        type="button"
                        onClick={() => launchActivity('exam', { examSection: 'write' })}
                        className={`qswitch-btn ${
                          state.mode === 'exam' && state.examSection === 'write' ? 'active' : ''
                        }`}
                      >
                        {ui.writingLabel}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => launchActivity('exam', { examSection: 'all' })}
                      className={`qswitch-btn ${
                        state.mode === 'exam' && state.examSection === 'all' ? 'active' : ''
                      }`}
                    >
                      {ui.navFull}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('quiz')}
                      className={`qswitch-btn ${state.mode === 'quiz' ? 'active-teal' : ''}`}
                    >
                      {ui.navQuiz}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('sentence')}
                      className={`qswitch-btn ${state.mode === 'sentence' ? 'active-teal' : ''}`}
                    >
                      {ui.navSentence}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('flash')}
                      className={`qswitch-btn ${state.mode === 'flash' ? 'active-teal' : ''}`}
                    >
                      {ui.navFlash}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('pronunciation')}
                      className={`qswitch-btn ${state.mode === 'pronunciation' ? 'active-teal' : ''}`}
                    >
                      {ui.navPron}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('challenge')}
                      className={`qswitch-btn ${state.mode === 'challenge' ? 'active' : ''}`}
                    >
                      {ui.navChallenge}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('errors', { errorTrackFilter: 'all' })}
                      className={`qswitch-btn ${state.mode === 'errors' ? 'active' : ''}`}
                    >
                      {ui.navErrors} ({levelErrorIds.length})
                    </button>
                  </div>
                </div>
              )}

              {/* STUDY TOGGLES STRIP (Pinyin, Blind Mode, Tone Colors, Speed, Auto-audio) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, showPinyin: !prev.showPinyin }))
                    }
                    className={`toggle-btn ${state.showPinyin ? 'active-teal' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  >
                    <span>Pinyin: {state.showPinyin ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, showHanzi: !(prev.showHanzi !== false) }))
                    }
                    className={`toggle-btn ${showHanzi ? 'active-teal' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  >
                    <span>
                      {lang === 'en' ? 'Hanzi' : 'Caratteri'}: {showHanzi ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, blindMode: !prev.blindMode }))
                    }
                    className={`toggle-btn ${state.blindMode ? 'active-gold' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  >
                    <span>
                      {lang === 'en' ? 'Blind' : 'Cieca'}: {state.blindMode ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, toneColors: !prev.toneColors }))
                    }
                    className={`toggle-btn ${state.toneColors ? 'active-teal' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  >
                    <span>
                      {lang === 'en' ? 'Tones' : 'Toni'}: {state.toneColors ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleAutoAudio}
                    className={`toggle-btn ${state.autoAudio ? 'active-green' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  >
                    <Volume2 size={13} strokeWidth={1.6} />
                    <span>Auto: {state.autoAudio ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label={lang === 'en' ? 'Audio speed' : 'Velocità audio'}
                    className="inline-flex items-center rounded border border-[var(--border)] bg-[var(--paper)] p-0.5"
                  >
                    {([0.8, 1, 1.15] as AudioSpeed[]).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setAudioSpeed(spd)}
                        className={`px-2 py-0.5 rounded-[3px] text-[12px] font-semibold tabular-nums cursor-pointer transition ${
                          state.audioSpeed === spd
                            ? 'bg-[var(--ink)] text-[var(--paper)]'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {spd === 1 ? '1.0x' : `${spd}x`}
                      </button>
                    ))}
                  </div>
                  {state.mode === 'exam' && (
                    <span className="text-[12px] font-semibold text-[var(--ink)] tabular-nums">
                      {sectionTimerMode && state.examSection === 'all'
                        ? `${
                            activeTimerSection === 'listen'
                              ? lang === 'en'
                                ? 'Listen'
                                : 'Ascolto'
                              : activeTimerSection === 'read'
                              ? lang === 'en'
                                ? 'Read'
                                : 'Lettura'
                              : lang === 'en'
                              ? 'Write'
                              : 'Scrittura'
                          } · ${formatTime(timerSeconds)}`
                        : formatTime(timerSeconds)}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* FILTER & EXAM CONTROL PANEL */}
            {state.mode !== 'errors' && state.mode !== 'challenge' && (
              <section className="panel" aria-label={lang === 'en' ? 'Filters and Controls' : 'Filtri e Controlli'}>
                {isMobileView && (
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    className="mobile-filter-summary-btn"
                  >
                    <div className="min-w-0 text-left">
                      <div className="text-[13px] font-semibold text-[var(--ink)] truncate">
                        {state.mode === 'listening_gym'
                          ? `${lang === 'en' ? 'Listening Gym' : 'Palestra Ascolto'} · ${
                              lang === 'en'
                                ? LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelEn
                                : LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelIt
                            }`
                          : state.mode === 'exam'
                          ? `${getTrackInfo(lang, state.examTrack).short} · ${getSectionLabel(
                              lang,
                              state.examSection,
                              state.level
                            )}`
                          : `${getCategoryLabelLocalized(lang, state.category)}`}
                      </div>
                      <div className="text-[12px] font-medium text-[var(--muted)] tabular-nums">
                        {state.mode === 'listening_gym'
                          ? `${listeningGymStats.answeredInSession}/${listeningGymStats.sessionQuestions.length} · ${listeningGymStats.accuracyInSession}%`
                          : state.mode === 'exam'
                          ? `${trackScoreboard.answeredInTrack}/${levelSpec.totalQuestions} · ${trackScoreboard.totalPts}/${levelSpec.maxScore} pt`
                          : `${currentPool.length} ${lang === 'en' ? 'items' : 'elementi'}`}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--hsk-red)] shrink-0">
                      <span>
                        {mobileFiltersOpen
                          ? lang === 'en'
                            ? 'Hide'
                            : 'Chiudi'
                          : state.mode === 'listening_gym'
                          ? lang === 'en'
                            ? 'Levels & Grid'
                            : 'Livelli e Griglia'
                          : lang === 'en'
                          ? 'Tests & Grid'
                          : 'Prove e Griglia'}
                      </span>
                      {mobileFiltersOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </span>
                  </button>
                )}

                {(!isMobileView || mobileFiltersOpen) &&
                  (state.mode === 'listening_gym' ? (
                  <div className={isMobileView ? 'mt-3 pt-3 border-t border-[var(--border)]/70' : ''}>
                    <div className="filter-header">
                      <span>
                        {lang === 'en'
                          ? `${levelSpec.label} Listening Gym — Choose Difficulty`
                          : `Palestra Ascolto ${levelSpec.label} — Scegli Difficoltà`}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setListeningGymSummaryOpen((prev) => !prev)}
                          className="toggle-btn active-teal"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          <BarChart3 size={13} strokeWidth={1.6} />
                          <span>
                            {listeningGymSummaryOpen
                              ? lang === 'en'
                                ? 'Back to Drills'
                                : 'Torna agli Esercizi'
                              : lang === 'en'
                              ? 'Set Summary'
                              : 'Riepilogo Set'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const setIds = new Set(
                              listeningGymStats.sessionQuestions.map((q) => q.id)
                            );
                            setCurrentIndex(0);
                            setListeningGymSummaryOpen(false);
                            setState((prev) => {
                              const nextAnswers = { ...prev.listeningGymAnswers };
                              for (const id of setIds) delete nextAnswers[id];
                              return { ...prev, listeningGymAnswers: nextAnswers };
                            });
                          }}
                          className="reset-link"
                        >
                          {lang === 'en' ? 'Reset session' : 'Azzera sessione'}
                        </button>
                      </div>
                    </div>

                    <div className="pill-row mb-2.5">
                      {listeningGymStats.perDifficulty.map((tier) => (
                        <button
                          key={tier.key}
                          type="button"
                          onClick={() =>
                            launchActivity('listening_gym', {
                              listeningDifficulty: tier.key,
                              listeningSubPart: 'all',
                            })
                          }
                          className={`filter-pill ${
                            state.listeningDifficulty === tier.key
                              ? tier.key === 'hard'
                                ? 'active-red'
                                : tier.key === 'medium'
                                ? 'active-gold'
                                : 'active-teal'
                              : ''
                          }`}
                        >
                          <span>
                            {lang === 'en' ? tier.labelEn : tier.labelIt} ({tier.speedLabel})
                          </span>
                          <span className="pill-num">
                            {tier.answeredCount}/{tier.total}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div
                      className="filter-header"
                      style={{
                        marginTop: '10px',
                        paddingTop: '10px',
                        borderTop: '1px solid var(--border)',
                      }}
                    >
                      <span>
                        {state.level === 'hsk2' || state.level === 'hsk3'
                          ? lang === 'en'
                            ? 'Session Length & Exam Format (Parts 1–3)'
                            : 'Lunghezza sessione e formato esame (Parti 1–3)'
                          : lang === 'en'
                          ? 'Session Length & Exam Format (Parts 1–4)'
                          : 'Lunghezza sessione e formato esame (Parti 1–4)'}
                      </span>
                      {listeningSessionSize !== 'all' &&
                        activeListeningFilteredPool.length > listeningSessionSize && (
                          <button
                            type="button"
                            onClick={() => startFreshListeningSession(listeningSessionSize, true)}
                            className="toggle-btn"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            <RotateCcw size={13} strokeWidth={1.6} />
                            <span>
                              {lang === 'en' ? 'New Session' : 'Nuova Sessione'}
                            </span>
                          </button>
                        )}
                    </div>

                    <div className="pill-row mb-2">
                      {(
                        [
                          {
                            size: 10 as ListeningSessionSize,
                            labelIt: '10 domande',
                            labelEn: '10 drills',
                          },
                          {
                            size: 20 as ListeningSessionSize,
                            labelIt: '20 domande',
                            labelEn: '20 drills',
                          },
                          {
                            size: 'all' as ListeningSessionSize,
                            labelIt: `Tutte (${activeListeningFilteredPool.length})`,
                            labelEn: `Full set (${activeListeningFilteredPool.length})`,
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={String(opt.size)}
                          type="button"
                          onClick={() => startFreshListeningSession(opt.size, false)}
                          className={`filter-pill ${
                            listeningSessionSize === opt.size ? 'active-teal' : ''
                          }`}
                        >
                          {lang === 'en' ? opt.labelEn : opt.labelIt}
                        </button>
                      ))}
                    </div>

                    <div className="pill-row mb-2">
                      {(state.level === 'hsk2' || state.level === 'hsk3'
                        ? [
                            {
                              key: 'all' as ListeningSubPartKey,
                              labelIt: `Tutti i formati (${listeningGymStats.tierSubPartCounts.all})`,
                              labelEn: `All formats (${listeningGymStats.tierSubPartCounts.all})`,
                            },
                            {
                              key: 'L1' as ListeningSubPartKey,
                              labelIt: `Parte 1 · 3 Immagini (${listeningGymStats.tierSubPartCounts.L1})`,
                              labelEn: `Part 1 · 3 Images (${listeningGymStats.tierSubPartCounts.L1})`,
                            },
                            {
                              key: 'L2' as ListeningSubPartKey,
                              labelIt: `Parte 2 · Dialogo → 5 Immagini (${listeningGymStats.tierSubPartCounts.L2})`,
                              labelEn: `Part 2 · Dialogue → 5 Images (${listeningGymStats.tierSubPartCounts.L2})`,
                            },
                            {
                              key: 'L3' as ListeningSubPartKey,
                              labelIt: `Parte 3 · Dialogo + Domanda (${listeningGymStats.tierSubPartCounts.L3})`,
                              labelEn: `Part 3 · Dialogue + Question (${listeningGymStats.tierSubPartCounts.L3})`,
                            },
                          ]
                        : [
                            {
                              key: 'all' as ListeningSubPartKey,
                              labelIt: `Tutti i formati (${listeningGymStats.tierSubPartCounts.all})`,
                              labelEn: `All formats (${listeningGymStats.tierSubPartCounts.all})`,
                            },
                            {
                              key: 'L1' as ListeningSubPartKey,
                              labelIt: `Parte 1 · 3 Immagini (${listeningGymStats.tierSubPartCounts.L1})`,
                              labelEn: `Part 1 · 3 Images (${listeningGymStats.tierSubPartCounts.L1})`,
                            },
                            {
                              key: 'L2' as ListeningSubPartKey,
                              labelIt: `Parte 2 · Frase → A/B/C (${listeningGymStats.tierSubPartCounts.L2})`,
                              labelEn: `Part 2 · Phrase → A/B/C (${listeningGymStats.tierSubPartCounts.L2})`,
                            },
                            {
                              key: 'L3' as ListeningSubPartKey,
                              labelIt: `Parte 3 · Dialogo → 5 Immagini (${listeningGymStats.tierSubPartCounts.L3})`,
                              labelEn: `Part 3 · Dialogue → 5 Images (${listeningGymStats.tierSubPartCounts.L3})`,
                            },
                            {
                              key: 'L4' as ListeningSubPartKey,
                              labelIt: `Parte 4 · Dialogo + Domanda (${listeningGymStats.tierSubPartCounts.L4})`,
                              labelEn: `Part 4 · Dialogue + Question (${listeningGymStats.tierSubPartCounts.L4})`,
                            },
                          ]
                      ).map((fp) => (
                        <button
                          key={fp.key}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(0);
                            setListeningGymSummaryOpen(false);
                            setState((prev) => ({ ...prev, listeningSubPart: fp.key }));
                          }}
                          className={`filter-pill ${
                            state.listeningSubPart === fp.key ? 'active-gold' : ''
                          }`}
                        >
                          {lang === 'en' ? fp.labelEn : fp.labelIt}
                        </button>
                      ))}
                    </div>

                    {/* DYNAMIC LISTENING GYM NAVIGATOR */}
                    <div className="exam-dashboard">
                      <div className="score-summary-bar">
                        <div className="score-chips">
                          <span className="s-chip">
                            {lang === 'en' ? 'Session' : 'Sessione'}:{' '}
                            {listeningGymStats.answeredInSession} /{' '}
                            {listeningGymStats.sessionQuestions.length}
                          </span>
                          <span
                            className={`s-chip ${
                              listeningGymStats.answeredInSession > 0
                                ? listeningGymStats.accuracyInSession >= 60
                                  ? 'pass'
                                  : 'fail'
                                : ''
                            }`}
                          >
                            {lang === 'en' ? 'Accuracy' : 'Precisione'}:{' '}
                            {listeningGymStats.correctInSession}/
                            {listeningGymStats.answeredInSession} (
                            {listeningGymStats.accuracyInSession}%)
                          </span>
                          <span className="s-chip">
                            {lang === 'en' ? 'Tier total' : 'Totale fascia'}:{' '}
                            {listeningGymStats.answeredInSet}/
                            {listeningGymStats.activeSetQuestions.length}
                          </span>
                        </div>
                        <span className="text-[12px] font-medium text-[var(--muted)]">
                          {ui.jumpPrompt}
                        </span>
                      </div>

                      <div
                        className={`q-grid-40 ${
                          listeningGymStats.sessionQuestions.length > 20
                            ? 'max-h-[132px] overflow-y-auto pr-1'
                            : ''
                        }`}
                      >
                        {listeningGymStats.sessionQuestions.map((q, idxInSession) => {
                          const ans = state.listeningGymAnswers[q.id];
                          const isCurrent = !listeningGymSummaryOpen && currentItem?.id === q.id;
                          const cellClass = [
                            'q-cell',
                            ans ? (ans.isCorrect ? 'ok' : 'err') : '',
                            isCurrent ? 'current' : '',
                          ]
                            .filter(Boolean)
                            .join(' ');
                          return (
                            <button
                              key={q.id}
                              type="button"
                              className={cellClass}
                              title={`#${idxInSession + 1} · Q${q.num} (${q.subPart})`}
                              onClick={() => {
                                setListeningGymSummaryOpen(false);
                                setCurrentIndex(idxInSession);
                              }}
                            >
                              {idxInSession + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : state.mode === 'exam' ? (
                  <div className={isMobileView ? 'mt-3 pt-3 border-t border-[var(--border)]/70' : ''}>
                    <div className="filter-header">
                      <span>{ui.selectTestHeader}</span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            stopAudio(() => setIsSpeaking2x(false));
                            setIsResolved(false);
                            setFeedback(null);
                            setState((prev) => ({
                              ...prev,
                              examDeferredGrading: prev.examDeferredGrading === false ? true : false,
                            }));
                          }}
                          className={`toggle-btn ${isExamDeferred ? 'active-teal' : ''}`}
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          title={
                            lang === 'en'
                              ? 'Toggle between Authentic Exam Mode (results grouped 5-by-5 at the end) and Study Mode (instant feedback)'
                              : 'Passa tra Esame Reale (risultati alla fine di 5 in 5) e Modalità Studio (feedback immediato)'
                          }
                        >
                          {isExamDeferred ? (
                            <FileCheck2 size={13} strokeWidth={1.6} />
                          ) : (
                            <BookOpen size={13} strokeWidth={1.6} />
                          )}
                          <span>
                            {isExamDeferred
                              ? lang === 'en'
                                ? 'Real Exam'
                                : 'Esame Reale'
                              : lang === 'en'
                              ? 'Study Mode'
                              : 'Modalità Studio'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              !canAccessDiagnosticReport(
                                isPro ? 'pro' : 'free',
                                state.examTrack,
                                waitlistUnlocked,
                                state.level
                              )
                            ) {
                              openPaywall('full_diagnostic_report');
                              return;
                            }
                            setReportModalOpen(true);
                          }}
                          className="toggle-btn active-teal"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          <BarChart3 size={13} strokeWidth={1.6} />
                          <span>
                            {lang === 'en' ? '5-by-5 Results' : 'Risultati 5 in 5'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTimerRunning((prev) => !prev)}
                          className={`toggle-btn ${timerRunning ? 'active-gold' : ''}`}
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          <Timer size={13} strokeWidth={1.6} />
                          <span>
                            {timerSeconds === 0
                              ? ui.timeUp
                              : timerRunning
                              ? ui.examTimerOn
                              : ui.examTimerOff}
                          </span>
                        </button>
                        {state.examSection === 'all' && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextMode = !sectionTimerMode;
                              setSectionTimerMode(nextMode);
                              setTimerRunning(false);
                              if (nextMode) {
                                const currentSec =
                                  currentItem && currentItem._kind === 'exam'
                                    ? currentItem.section
                                    : 'listen';
                                setActiveTimerSection(currentSec);
                                setTimerSeconds(getExamDurationSeconds(state.level, currentSec));
                              } else {
                                setTimerSeconds(getExamDurationSeconds(state.level, 'all'));
                              }
                            }}
                            className={`toggle-btn ${sectionTimerMode ? 'active-teal' : ''}`}
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                            title={
                              lang === 'en'
                                ? 'Switch between full exam clock and official per-section countdowns'
                                : 'Alterna tra cronometro unico e timer ufficiale per singola sezione'
                            }
                          >
                            <span>
                              {sectionTimerMode
                                ? lang === 'en'
                                  ? 'Section Timer: ON'
                                  : 'Timer Sezione: ON'
                                : lang === 'en'
                                ? 'Section Timer'
                                : 'Timer per Sezione'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleResetClick}
                          className="reset-link"
                        >
                          {resetConfirm ? ui.confirmResetText : ui.resetExamResults}
                        </button>
                      </div>
                    </div>

                    {sectionTimerMode && state.examSection === 'all' && timerSeconds === 0 && (() => {
                      const nextSec: 'read' | 'write' | null =
                        activeTimerSection === 'listen'
                          ? 'read'
                          : activeTimerSection === 'read' && levelSpec.writeCount > 0
                          ? 'write'
                          : null;
                      const finishedLabel =
                        activeTimerSection === 'listen'
                          ? lang === 'en'
                            ? 'Listening'
                            : 'Ascolto'
                          : activeTimerSection === 'read'
                          ? lang === 'en'
                            ? 'Reading'
                            : 'Lettura'
                          : lang === 'en'
                          ? 'Writing'
                          : 'Scrittura';
                      const nextLabel =
                        nextSec === 'read'
                          ? lang === 'en'
                            ? `Reading (${levelSpec.readMinutes} min)`
                            : `Lettura (${levelSpec.readMinutes} min)`
                          : nextSec === 'write'
                          ? lang === 'en'
                            ? `Writing (${levelSpec.writeMinutes} min)`
                            : `Scrittura (${levelSpec.writeMinutes} min)`
                          : '';
                      return (
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-[4px] border border-[var(--hsk-red)]/40 bg-[#FAF7F1] px-3.5 py-2.5">
                          <span className="text-[13px] font-semibold text-[var(--ink)]">
                            {lang === 'en'
                              ? `${finishedLabel} time is up.`
                              : `Tempo ${finishedLabel} terminato.`}
                          </span>
                          {nextSec ? (
                            <button
                              type="button"
                              onClick={() => {
                                const targetIdx = currentPool.findIndex(
                                  (item) => item._kind === 'exam' && item.section === nextSec
                                );
                                if (targetIdx >= 0) setCurrentIndex(targetIdx);
                                setActiveTimerSection(nextSec);
                                setTimerSeconds(getExamDurationSeconds(state.level, nextSec));
                                setTimerRunning(true);
                              }}
                              className="rounded-[4px] bg-[var(--hsk-red)] px-3 py-1.5 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                            >
                              {lang === 'en' ? `Go to ${nextLabel}` : `Passa a ${nextLabel}`}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={submitDeferredExam}
                              className="rounded-[4px] bg-[var(--hsk-red)] px-3 py-1.5 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                            >
                              {lang === 'en' ? 'Submit Exam' : 'Consegna Esame'}
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    <div className="pill-row mb-2.5">
                      {EXAM_TRACKS.map((tr) => {
                        const unlocked = canAccessTrack(
                          isPro ? 'pro' : 'free',
                          tr.key,
                          waitlistUnlocked,
                          state.level
                        );
                        const trackInfo = getTrackInfo(lang, tr.key);
                        const trackItems = activeExamBank.filter((q) => q.exam === tr.key);
                        const targetItems =
                          state.examSection === 'all'
                            ? trackItems
                            : trackItems.filter((q) => q.section === state.examSection);
                        const done = targetItems.filter((q) => Boolean(state.examAnswers[q.id])).length;
                        return (
                          <button
                            key={tr.key}
                            type="button"
                            onClick={() => {
                              if (!unlocked) {
                                setPendingExamLaunch({
                                  examTrack: tr.key,
                                  examSection: state.examSection,
                                });
                                openPaywall('exam_prova2_5');
                                return;
                              }
                              setCurrentIndex(0);
                              setState((prev) => ({ ...prev, examTrack: tr.key }));
                            }}
                            className={`filter-pill ${
                              state.examTrack === tr.key ? 'active-red' : ''
                            }`}
                          >
                            <span>
                              {unlocked
                                ? trackInfo.label
                                : IS_WAITLIST_LAUNCH
                                ? `${trackInfo.short} (${lang === 'en' ? 'Free · Email' : 'Gratis · Email'})`
                                : `${trackInfo.short} (Pro)`}
                            </span>
                            <span className="pill-num">
                              {done}/{targetItems.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className="filter-header"
                      style={{
                        marginTop: '10px',
                        paddingTop: '10px',
                        borderTop: '1px dashed var(--border)',
                      }}
                    >
                      <span>{ui.selectModeHeader}</span>
                    </div>

                    <div className="pill-row mb-2">
                      {getExamSectionsForLevel(state.level).map((sec) => (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(0);
                            setTimerRunning(false);
                            setSectionTimerMode(false);
                            setTimerSeconds(getExamDurationSeconds(state.level, sec.key));
                            setState((prev) => ({
                              ...prev,
                              examSection: sec.key,
                              examSubPart: 'all',
                            }));
                          }}
                          className={`filter-pill ${
                            state.examSection === sec.key ? 'active-teal' : ''
                          }`}
                        >
                          {getSectionLabel(lang, sec.key, state.level)}
                        </button>
                      ))}
                    </div>

                    <div className="pill-row">
                      {getExamSubPartsForLevel(state.level, state.examSection).map((sp) => (
                        <button
                          key={sp.key}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(0);
                            setState((prev) => ({ ...prev, examSubPart: sp.key }));
                          }}
                          className={`filter-pill ${
                            state.examSubPart === sp.key ? 'active-gold' : ''
                          }`}
                        >
                          {getSubPartLabel(lang, state.examSection, sp.key, state.level)}
                        </button>
                      ))}
                    </div>

                    {/* SCOREBOARD & QUESTION NAVIGATOR */}
                    <div className="exam-dashboard">
                      {isExamDeferred &&
                      (trackDraftCount > 0 || trackScoreboard.answeredInTrack === 0) ? (
                        <div className="score-summary-bar">
                          <div className="score-chips">
                            <span className="s-chip">
                              {lang === 'en'
                                ? `Real Exam · Answered: ${poolDraftCount}/${currentPool.length}`
                                : `Esame Reale · Compilate: ${poolDraftCount}/${currentPool.length}`}
                            </span>
                            {trackDraftCount > poolDraftCount && (
                              <span className="s-chip">
                                {lang === 'en'
                                  ? `Total test: ${trackDraftCount}/${trackExamQuestions.length}`
                                  : `Totale prova: ${trackDraftCount}/${trackExamQuestions.length}`}
                              </span>
                            )}
                            <span className="text-[12px] font-medium text-[var(--muted)]">
                              {lang === 'en'
                                ? 'No right/wrong clues during the exam — review 5-by-5 on submit'
                                : 'Nessun indizio durante la prova · Correzione finale di 5 in 5'}
                            </span>
                          </div>
                          {trackDraftCount > 0 && (
                            <button
                              type="button"
                              onClick={submitDeferredExam}
                              className="inline-flex items-center gap-1.5 rounded bg-[var(--hsk-red)] px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[var(--hsk-red-dark)] cursor-pointer tabular-nums"
                            >
                              <Check size={14} strokeWidth={2} />
                              <span>
                                {lang === 'en'
                                  ? `Submit & Grade (${trackDraftCount})`
                                  : `Consegna e Correggi (${trackDraftCount})`}
                              </span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="score-summary-bar">
                          <div className="score-chips">
                            <span className="s-chip">
                              {ui.listeningLabel}: {trackScoreboard.listenPts} / 100 (
                              {trackScoreboard.listenOk}/{levelSpec.listenCount})
                            </span>
                            <span className="s-chip">
                              {ui.readingLabel}: {trackScoreboard.readPts} / 100 (
                              {trackScoreboard.readOk}/{levelSpec.readCount})
                            </span>
                            {levelSpec.writeCount > 0 && (
                              <span className="s-chip">
                                {ui.writingLabel}: {trackScoreboard.writePts} / 100 (
                                {trackScoreboard.writeOk}/{levelSpec.writeCount})
                              </span>
                            )}
                            <span
                              className={`s-chip ${
                                trackScoreboard.answeredInTrack > 0
                                  ? trackScoreboard.totalPts >= levelSpec.passScore
                                    ? 'pass'
                                    : 'fail'
                                  : ''
                              }`}
                            >
                              {ui.totalLabel}: {trackScoreboard.totalPts} / {levelSpec.maxScore} (
                              {lang === 'en'
                                ? `Pass ≥ ${levelSpec.passScore}`
                                : `Soglia ≥ ${levelSpec.passScore}`}
                              )
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            {isExamDeferred && trackScoreboard.answeredInTrack > 0 && (
                              <button
                                type="button"
                                onClick={() => setReportModalOpen(true)}
                                className="inline-flex items-center gap-1 rounded bg-[var(--ink)] px-2.5 py-1 text-[12px] font-semibold text-[var(--paper)] hover:opacity-90 cursor-pointer"
                              >
                                <BarChart3 size={13} strokeWidth={1.6} />
                                <span>
                                  {lang === 'en' ? 'Open 5-by-5 Review' : 'Apri Revisione 5 in 5'}
                                </span>
                              </button>
                            )}
                            <span className="text-[12px] font-medium text-[var(--muted)]">
                              {ui.jumpPrompt}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="q-grid-40">
                        {trackScoreboard.visibleCells.map((q) => {
                          const ans = state.examAnswers[q.id];
                          const isDraft = Boolean(examDrafts[q.id]);
                          const hideGrading =
                            isExamDeferred &&
                            (trackDraftCount > 0 || trackScoreboard.answeredInTrack === 0);
                          const isCurrent = currentItem?.id === q.id;
                          const cellClass = [
                            'q-cell',
                            hideGrading
                              ? isDraft
                                ? 'draft'
                                : ''
                              : ans
                              ? ans.isCorrect
                                ? 'ok'
                                : 'err'
                              : '',
                            isCurrent ? 'current' : '',
                          ]
                            .filter(Boolean)
                            .join(' ');
                          return (
                            <button
                              key={q.id}
                              type="button"
                              className={cellClass}
                              title={`${ui.questionWord} ${q.num} (${
                                q.section === 'listen'
                                  ? ui.listeningLabel
                                  : q.section === 'write'
                                  ? ui.writingLabel
                                  : ui.readingLabel
                              })`}
                              onClick={() => {
                                const idx = currentPool.findIndex((it) => it.id === q.id);
                                if (idx !== -1) {
                                  setCurrentIndex(idx);
                                } else {
                                  setState((prev) => ({ ...prev, examSubPart: 'all' }));
                                  const fullIdx = trackScoreboard.visibleCells.findIndex(
                                    (item) => item.id === q.id
                                  );
                                  if (fullIdx !== -1) setCurrentIndex(fullIdx);
                                }
                              }}
                            >
                              {q.num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={isMobileView ? 'mt-3 pt-3 border-t border-[var(--border)]/70' : ''}>
                    <div className="filter-header">
                      <span>{ui.filterCategoryHeader}</span>
                      <div className="flex flex-wrap items-center gap-2">
                        {state.level === 'hsk2' && (
                          <div
                            className="inline-flex rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] p-0.5 text-[12px]"
                            role="group"
                            aria-label={
                              lang === 'en' ? 'HSK 2 vocabulary scope' : 'Ambito lessico HSK 2'
                            }
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setState((prev) => ({ ...prev, hsk2IncludeHsk1: false }));
                              }}
                              className={`rounded-[3px] px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                                !state.hsk2IncludeHsk1
                                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {lang === 'en' ? '200 new HSK 2' : 'Solo 200 nuove'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setState((prev) => ({ ...prev, hsk2IncludeHsk1: true }));
                              }}
                              className={`rounded-[3px] px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                                state.hsk2IncludeHsk1
                                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {lang === 'en' ? 'All 500 (HSK 1+2)' : 'Tutte 500 (HSK 1+2)'}
                            </button>
                          </div>
                        )}
                        {state.level === 'hsk3' && (
                          <div
                            className="inline-flex rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] p-0.5 text-[12px]"
                            role="group"
                            aria-label={
                              lang === 'en' ? 'HSK 3 vocabulary scope' : 'Ambito lessico HSK 3'
                            }
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setState((prev) => ({ ...prev, hsk3IncludePrev: false }));
                              }}
                              className={`rounded-[3px] px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                                !state.hsk3IncludePrev
                                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {lang === 'en' ? '500 new HSK 3' : 'Solo 500 nuove'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setState((prev) => ({ ...prev, hsk3IncludePrev: true }));
                              }}
                              className={`rounded-[3px] px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                                state.hsk3IncludePrev
                                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {lang === 'en' ? 'All 1,000 (HSK 1–3)' : 'Tutte 1.000 (HSK 1–3)'}
                            </button>
                          </div>
                        )}
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentIndex(0);
                              setVocabOrderMode((m) =>
                                m === 'smart_random' ? 'standard' : 'smart_random'
                              );
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                              vocabOrderMode === 'smart_random'
                                ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                            title={
                              lang === 'en'
                                ? 'Smart random prioritizes unseen and missed words'
                                : 'Smart Random: mescola dando priorità a parole nuove e sbagliate'
                            }
                          >
                            <Shuffle size={13} strokeWidth={1.7} />
                            <span>
                              {vocabOrderMode === 'smart_random'
                                ? lang === 'en'
                                  ? 'Smart Random'
                                  : 'Smart Random'
                                : lang === 'en'
                                ? 'A–Z Order'
                                : 'Ordine A–Z'}
                            </span>
                          </button>
                          {vocabOrderMode === 'smart_random' && (
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setVocabShuffleSeed((s) => s + 1);
                              }}
                              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer"
                              title={lang === 'en' ? 'Reshuffle now' : 'Mescola di nuovo'}
                            >
                              <RotateCcw size={12} strokeWidth={1.7} />
                              <span>{lang === 'en' ? 'Reshuffle' : 'Mescola'}</span>
                            </button>
                          )}
                        </div>
                        <button type="button" onClick={handleResetClick} className="reset-link">
                          {resetConfirm ? ui.confirmResetText : ui.resetProgress}
                        </button>
                      </div>
                    </div>
                    <div className="pill-row">
                      {CATEGORIES.map((cat) => {
                        const count =
                          cat.key === 'all'
                            ? activeVocab.length
                            : activeVocab.filter((v) => v.category === cat.key).length;
                        if (cat.key !== 'all' && count === 0) return null;
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => {
                              setCurrentIndex(0);
                              setState((prev) => ({ ...prev, category: cat.key }));
                            }}
                            className={`filter-pill ${
                              state.category === cat.key ? 'active-teal' : ''
                            }`}
                          >
                            <span>{getCategoryLabelLocalized(lang, cat.key)}</span>
                            <span className="pill-num">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* ACTIVE ERROR FILTER BANNER IF FILTERED BY TRACK */}
            {state.mode === 'errors' && state.errorTrackFilter !== 'all' && (
              <section className="panel flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--hsk-red-dark)]">
                  <RotateCcw size={13} strokeWidth={1.6} />
                  {lang === 'en' ? 'Active filter: mistakes from ' : 'Filtro attivo: errori di '}
                  {getTrackInfo(lang, state.errorTrackFilter).label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({ ...prev, errorTrackFilter: 'all' }))
                  }
                  className="toggle-btn"
                >
                  {lang === 'en'
                    ? `Show all ${levelSpec.label} mistakes (${levelErrorIds.length})`
                    : `Mostra tutti gli errori ${levelSpec.label} (${levelErrorIds.length})`}
                </button>
              </section>
            )}

            {/* WORKSPACE CARD */}
            <section className="workspace-card">
              <div className="workspace-topbar">
                <div className="meta-tags">
                  <span className="tag-red">
                    {state.mode === 'challenge'
                      ? lang === 'en'
                        ? '5-Minute Quick Challenge'
                        : 'Sfida Rapida 5 Minuti'
                      : state.mode === 'listening_gym'
                      ? `${lang === 'en' ? 'Listening' : 'Ascolto'} · ${
                          lang === 'en'
                            ? LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelEn
                            : LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelIt
                        }`
                      : !currentItem
                      ? ui.errorsTitle
                      : currentItem._kind === 'exam'
                      ? getTrackInfo(lang, currentItem.exam).short
                      : getCategoryLabel(currentItem.category)}
                  </span>
                  <span className="tag-teal">
                    {state.mode === 'challenge'
                      ? lang === 'en'
                        ? '10 adaptive exercises • Daily streak'
                        : '10 esercizi adattivi • Serie giornaliera'
                      : !currentItem
                      ? lang === 'en'
                        ? '0 items'
                        : '0 elementi'
                      : state.mode === 'listening_gym' && currentItem._kind === 'exam'
                      ? `Q${currentItem.num} / 20 • ${getSubPartDesc(
                          lang,
                          currentItem.subPart,
                          state.level
                        )}`
                      : currentItem._kind === 'exam'
                      ? `Q${currentItem.num} / ${levelSpec.totalQuestions} • ${getSubPartDesc(
                          lang,
                          currentItem.subPart,
                          state.level
                        )}`
                      : `${currentItem.unit} • ${
                          effectiveMode === 'sentence'
                            ? ui.sentenceTitle
                            : effectiveMode === 'flash'
                            ? `${ui.flashTitle} (${srsDueInfo.dueCount} ${ui.todayLabel})`
                            : effectiveMode === 'pronunciation'
                            ? ui.pronTitle
                            : ui.vocabTitle
                        }`}
                  </span>
                  {state.toneColors && (
                    <span className="text-[11px] font-bold text-[var(--muted)] flex items-center gap-1.5 ml-1">
                      <span className="tone-1">1° ā</span>·
                      <span className="tone-2">2° á</span>·
                      <span className="tone-3">3° ǎ</span>·
                      <span className="tone-4">4° à</span>·
                      <span className="tone-5">5° a</span>
                    </span>
                  )}
                </div>

                {state.mode !== 'challenge' && (
                  <div className="progress-wrap">
                    <span className="progress-label">
                      {currentPool.length > 0
                        ? `${ui.questionWord} ${safeIndex + 1} / ${currentPool.length} (${completedInPool} ✓)`
                        : '0 / 0'}
                    </span>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {state.mode === 'challenge' ? (
                <div className="workspace-body">
                  <FiveMinuteChallengeView
                    level={state.level}
                    items={challengeItems}
                    allVocab={activeVocab}
                    dictationBank={activeDictationBank}
                    examBank={activeExamBank}
                    trapPairs={activeTrapPairs}
                    diagnosticHistory={state.diagnosticEvents || []}
                    audioSpeed={state.audioSpeed}
                    autoAudio={state.autoAudio}
                    blindMode={state.blindMode}
                    showPinyin={state.showPinyin}
                    showHanzi={showHanzi}
                    toneColors={state.toneColors}
                    dailyStreak={state.dailyChallenge.dailyStreak}
                    lang={lang}
                    connectedEmail={cloudUser?.email ?? null}
                    onSubscribed={setWaitlistEmail}
                    onRecordResult={updateProgressStats}
                    onRecordDiagnosticEvent={handleRecordDiagnosticEvent}
                    onCompleteChallenge={(okCnt) => handleCompleteChallenge(okCnt)}
                    onRestartChallenge={startAdaptiveChallenge}
                    onReviewErrors={() => launchActivity('errors', { errorTrackFilter: 'all' })}
                    onBackDashboard={openDashboard}
                  />
                </div>
              ) : state.mode === 'listening_gym' && listeningGymSummaryOpen ? (
                <div className="workspace-body">
                  <div className="w-full max-w-[680px] py-2 flex flex-col gap-4">
                    <div className="text-center">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--hsk-red)]">
                        <Headphones size={20} strokeWidth={1.6} />
                      </div>
                      <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                        {lang === 'en'
                          ? `${levelSpec.label} Listening Gym · ${
                              LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelEn
                            }`
                          : `Riepilogo Palestra Ascolto ${levelSpec.label} · ${
                              LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelIt
                            }`}
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                        {lang === 'en'
                          ? `Session results across Parts 1–${state.level === 'hsk1' ? '4' : '3'} · Overall progress in this tier: ${listeningGymStats.answeredInSet}/${listeningGymStats.activeSetQuestions.length} completed (${listeningGymStats.accuracyInSet}%).`
                          : `Risultati di questa sessione sulle Parti 1–${state.level === 'hsk1' ? '4' : '3'} · Progresso totale nella fascia: ${listeningGymStats.answeredInSet}/${listeningGymStats.activeSetQuestions.length} svolti (${listeningGymStats.accuracyInSet}%).`}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3 text-center">
                        <div className="text-[11px] font-bold uppercase text-[var(--muted)]">
                          {lang === 'en' ? 'Session Done' : 'Svolti Sessione'}
                        </div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--ink)]">
                          {listeningGymStats.answeredInSession}/
                          {listeningGymStats.sessionQuestions.length}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3 text-center">
                        <div className="text-[11px] font-bold uppercase text-[var(--muted)]">
                          {lang === 'en' ? 'Correct' : 'Corrette'}
                        </div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--forest-green)]">
                          {listeningGymStats.correctInSession}/
                          {listeningGymStats.answeredInSession}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3 text-center">
                        <div className="text-[11px] font-bold uppercase text-[var(--muted)]">
                          {lang === 'en' ? 'Accuracy' : 'Precisione'}
                        </div>
                        <div className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--slate-teal-dark)]">
                          {listeningGymStats.accuracyInSession}%
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {listeningGymStats.perSubPart
                        .filter((sp) => sp.total > 0)
                        .map((sp) => (
                          <button
                            key={sp.subPart}
                            type="button"
                            onClick={() => {
                              setListeningGymSummaryOpen(false);
                              setCurrentIndex(0);
                              setState((prev) => ({ ...prev, listeningSubPart: sp.subPart }));
                            }}
                            className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3 text-left hover:border-[var(--slate-teal)] transition cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs font-extrabold">
                              <span className="text-[var(--ink)]">
                                {sp.subPart} · {getSubPartDesc(lang, sp.subPart, state.level)}
                              </span>
                              <span className="tabular-nums text-[var(--slate-teal-dark)]">
                                {sp.ok}/{sp.total}
                              </span>
                            </div>
                            <div className="mt-2 h-2 w-full rounded-full bg-[#DDD5C7] overflow-hidden">
                              <div
                                className="h-full transition-all"
                                style={{
                                  width: `${sp.pct}%`,
                                  backgroundColor:
                                    sp.done === 0
                                      ? '#CBD5E1'
                                      : sp.pct >= 60
                                      ? 'var(--forest-green)'
                                      : 'var(--hsk-red)',
                                }}
                              />
                            </div>
                          </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      {(() => {
                        const missedInSession = listeningGymStats.sessionQuestions.filter(
                          (q) =>
                            state.listeningGymAnswers[q.id] &&
                            !state.listeningGymAnswers[q.id].isCorrect
                        );
                        if (missedInSession.length === 0) return null;
                        const missedTexts = missedInSession
                          .map((q) => q.scriptZh)
                          .filter((t): t is string => Boolean(t));
                        const previewCount = extractVocabIdsFromChineseTexts(
                          missedTexts,
                          activeVocab,
                          allVocab,
                          16
                        ).length;
                        if (previewCount === 0) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => handleQueueTextsToPrioritySrs(missedTexts, true)}
                            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--hsk-red)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--hsk-red-dark)] cursor-pointer whitespace-nowrap"
                          >
                            <Layers className="h-3.5 w-3.5" />
                            <span>
                              {lang === 'en'
                                ? `Send ${previewCount} missed words to SRS`
                                : `Invia ${previewCount} vocaboli degli errori in SRS`}
                            </span>
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => setListeningGymSummaryOpen(false)}
                        className="rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
                      >
                        {lang === 'en' ? '← Back to Questions' : '← Torna alle Domande'}
                      </button>
                      {listeningSessionSize !== 'all' &&
                        activeListeningFilteredPool.length > listeningSessionSize && (
                          <button
                            type="button"
                            onClick={() => startFreshListeningSession(listeningSessionSize, true)}
                            className="rounded-xl bg-[var(--slate-teal)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] cursor-pointer"
                          >
                            ↻{' '}
                            {lang === 'en'
                              ? `Next ${listeningSessionSize} Drills`
                              : `Prossime ${listeningSessionSize} Domande`}
                          </button>
                        )}
                      {state.listeningDifficulty !== 'hard' && (
                        <button
                          type="button"
                          onClick={() =>
                            launchActivity('listening_gym', {
                              listeningDifficulty:
                                state.listeningDifficulty === 'easy' ? 'medium' : 'hard',
                              listeningSubPart: 'all',
                            })
                          }
                          className="rounded-xl bg-[var(--hsk-red)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                        >
                          {state.listeningDifficulty === 'easy'
                            ? lang === 'en'
                              ? 'Next: Medium Level →'
                              : 'Passa al Livello Medio →'
                            : lang === 'en'
                            ? 'Next: Hard Level →'
                            : 'Passa al Livello Difficile →'}
                        </button>
                      )}
                      {levelErrorIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => launchActivity('errors', { errorTrackFilter: 'all' })}
                          className="rounded-xl border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2.5 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white cursor-pointer"
                        >
                          {lang === 'en'
                            ? `Review Mistakes (${levelErrorIds.length})`
                            : `Ripassa Errori (${levelErrorIds.length})`}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={openDashboard}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
                      >
                        {ui.backToDashBtn}
                      </button>
                    </div>

                    <UpdatesSignupBox
                      lang={lang}
                      sourceScreen={`listening_gym_${state.level}_${state.listeningDifficulty}`}
                      connectedEmail={cloudUser?.email ?? null}
                      onSubscribed={setWaitlistEmail}
                    />
                  </div>
                </div>
              ) : !currentItem ? (
                <div className="empty-state">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--forest-green)]">
                    <CheckCircle2 size={22} strokeWidth={1.6} />
                  </div>
                  <h2>{ui.noErrorsTitle}</h2>
                  <p>{ui.noErrorsDesc}</p>
                  <button
                    type="button"
                    onClick={openDashboard}
                    className="btn-audio"
                    style={{ margin: '0 auto' }}
                  >
                    {ui.backToDashBtn}
                  </button>
                </div>
              ) : (
                <div className="workspace-body">
                  {/* VIEW E: PRONUNCIATION STUDIO */}
                  {currentItem._kind !== 'exam' && effectiveMode === 'pronunciation' && (
                    <PronunciationStudio
                      item={currentItem}
                      toneColors={state.toneColors}
                      showPinyin={state.showPinyin}
                      showHanzi={showHanzi}
                      onSuccess={() => updateProgressStats(currentItem.id, true, 'quiz')}
                    />
                  )}
                  {/* VIEW A: EXAM QUESTION (LISTENING OR READING) */}
                  {currentItem._kind === 'exam' && (
                    <div className="w-full flex flex-col items-center">
                      <div className="exam-stim-card">
                        <div
                          className={`exam-part-badge ${
                            currentItem.section === 'read' ? 'reading' : ''
                          }`}
                        >
                          {state.mode === 'listening_gym'
                            ? `${levelSpec.label} · ${
                                lang === 'en'
                                  ? LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelEn
                                  : LISTENING_DIFFICULTY_MAP[state.listeningDifficulty].labelIt
                              } — Q${currentItem.num}/20 • ${getSubPartDesc(
                                lang,
                                currentItem.subPart,
                                state.level
                              )}`
                            : `${levelSpec.label} · ${getTrackInfo(lang, currentItem.exam).short} — Q${
                                currentItem.num
                              } • ${getSubPartDesc(lang, currentItem.subPart, state.level)}`}
                        </div>

                        {currentItem.section === 'listen' ? (
                          <div>
                            <div className="listen-controls-row">
                              <button
                                type="button"
                                onClick={() =>
                                  playExamListening2x(
                                    currentItem.segments,
                                    0.92 * state.audioSpeed,
                                    2,
                                    setIsSpeaking2x,
                                    {
                                      questionNum:
                                        state.mode === 'exam' ? currentItem.num : undefined,
                                      subPart: currentItem.subPart,
                                      onPhaseChange: setListeningPhase,
                                    }
                                  )
                                }
                                className={`btn-play-2x ${isSpeaking2x ? 'speaking' : ''}`}
                              >
                                <Volume2 size={16} strokeWidth={1.7} />
                                <span>
                                  {isSpeaking2x && listeningPhase
                                    ? `${lang === 'en' ? 'Playing' : 'In corso'} · ${listeningPhase.stepLabel}`
                                    : lang === 'en'
                                    ? `Play 2x (${state.audioSpeed === 1 ? '1.0x' : `${state.audioSpeed}x`})`
                                    : `Ascolta 2x (${state.audioSpeed === 1 ? '1.0x' : `${state.audioSpeed}x`})`}
                                </span>
                              </button>
                              <div className="listen-secondary-row">
                                <div
                                  role="group"
                                  aria-label={lang === 'en' ? 'Playback speed' : 'Velocità audio'}
                                  className="inline-flex items-center rounded border border-[var(--border)] bg-[var(--paper-card)] p-0.5"
                                >
                                  {([0.8, 1, 1.15] as AudioSpeed[]).map((spd) => (
                                    <button
                                      key={spd}
                                      type="button"
                                      onClick={() => {
                                        setAudioSpeed(spd);
                                        playExamListening2x(
                                          currentItem.segments,
                                          0.92 * spd,
                                          1,
                                          setIsSpeaking2x,
                                          {
                                            subPart: currentItem.subPart,
                                            onPhaseChange: setListeningPhase,
                                          }
                                        );
                                      }}
                                      className={`px-2 py-1.5 rounded-[3px] text-[12px] font-semibold tabular-nums transition cursor-pointer ${
                                        state.audioSpeed === spd
                                          ? 'bg-[var(--ink)] text-[var(--paper)]'
                                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                                      }`}
                                    >
                                      {spd === 1 ? '1.0x' : `${spd}x`}
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={toggleAutoAudio}
                                  className={`toggle-btn ${state.autoAudio ? 'active-green' : ''}`}
                                >
                                  <Volume2 size={14} strokeWidth={1.6} />
                                  <span>
                                    {isMobileView
                                      ? state.autoAudio
                                        ? 'Auto ON'
                                        : 'Auto OFF'
                                      : state.autoAudio
                                      ? 'Audio Auto: ON'
                                      : 'Audio Auto: OFF'}
                                  </span>
                                </button>
                              </div>
                            </div>

                            <div className="blind-script-box">
                              {!blindRevealed ? (
                                <div className="blind-mask">
                                  <Headphones size={16} strokeWidth={1.6} />
                                  <span>
                                    {currentItem.visualPrompt?.layout === 'match5'
                                      ? lang === 'en'
                                        ? 'Listen to the dialogue and match the right image (A–E)'
                                        : 'Ascolta il dialogo e abbina l’immagine corretta (A–E)'
                                      : currentItem.visualPrompt?.layout === 'grid3'
                                      ? lang === 'en'
                                        ? 'Listen to the audio and choose the matching image (A, B or C)'
                                        : 'Ascolta l’audio e scegli l’immagine corretta (A, B o C)'
                                      : lang === 'en'
                                      ? 'Script hidden (Blind Mode ON) — Listen and choose A, B or C'
                                      : 'Testo nascosto (Modalità Cieca ON) — Ascolta e scegli A, B o C'}
                                  </span>
                                </div>
                              ) : (
                                <div>
                                  <div className="script-py-main">
                                    <PinyinText
                                      text={
                                        currentItem.scriptPinyin ||
                                        hanziToPinyin(currentItem.scriptZh || '')
                                      }
                                      toneColors={state.toneColors}
                                    />
                                  </div>
                                  {showHanzi && currentItem.scriptZh && (
                                    <div className="script-zh-sub">{currentItem.scriptZh}</div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : currentItem.section === 'write' && currentItem.writingPrompt ? (
                          <div className="reading-passage-box">
                            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-2">
                              <PenTool size={14} strokeWidth={1.6} />
                              <span>
                                {currentItem.writingPrompt.kind === 'complete_char'
                                  ? lang === 'en'
                                    ? 'Choose the missing component (A–F)'
                                    : 'Scegli la parte mancante del carattere (A–F)'
                                  : w2AssistedMode
                                  ? lang === 'en'
                                    ? 'Assisted mode · Choose the missing character'
                                    : 'Modalità assistita · Scegli il carattere mancante'
                                  : lang === 'en'
                                  ? 'Type the missing Chinese character from the pinyin clue'
                                  : 'Scrivi il carattere cinese mancante dal pinyin'}
                              </span>
                            </div>

                            {currentItem.writingPrompt.kind === 'complete_char' ? (
                              <div className="flex flex-col items-center gap-2 py-2">
                                <div className="inline-flex items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--paper-card)] px-6 py-3 font-chinese text-4xl font-semibold text-[var(--ink)] tracking-wider">
                                  {currentItem.passageZh || `${currentItem.writingPrompt.basePart || ''} + ___`}
                                </div>
                                <div className="text-[14px] font-medium text-[var(--muted)]">
                                  <PinyinText
                                    text={currentItem.writingPrompt.pinyinHint}
                                    toneColors={state.toneColors}
                                  />
                                  {currentItem.passageIt && (
                                    <>
                                      {' · '}
                                      <span>{currentItem.passageIt}</span>
                                    </>
                                  )}
                                </div>
                                {isResolved && (
                                  <div className="text-xl font-chinese font-semibold text-[var(--jade-green)]">
                                    {currentItem.writingPrompt.targetChar}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-2 py-1">
                                <div className="hanzi-reading-main">
                                  {currentItem.passageZh}
                                </div>
                                <div className="inline-flex items-center gap-2 rounded border border-[var(--border)] bg-[var(--paper-card)] px-3 py-1 text-[14px] font-semibold text-[var(--ink)]">
                                  <span className="text-[12px] font-medium text-[var(--muted)]">
                                    Pinyin:
                                  </span>
                                  <PinyinText
                                    text={currentItem.writingPrompt.pinyinHint}
                                    toneColors={state.toneColors}
                                  />
                                </div>
                                {pinyinVisible && currentItem.passagePy && (
                                  <div className="script-py">
                                    <PinyinText
                                      text={currentItem.passagePy}
                                      toneColors={state.toneColors}
                                    />
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="mt-2.5 flex justify-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() =>
                                  speakSingleText(
                                    currentItem.writingPrompt?.targetChar ||
                                      currentItem.passageZh ||
                                      '',
                                    0.9 * state.audioSpeed
                                  )
                                }
                                className="btn-audio"
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              >
                                <Volume2 size={14} strokeWidth={1.6} />
                                <span>{lang === 'en' ? 'Listen' : 'Ascolta'}</span>
                              </button>
                              {currentItem.writingPrompt.kind === 'fill_hanzi' && isResolved && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFlashWritingTarget({
                                      zh: currentItem.writingPrompt!.targetChar,
                                      py: currentItem.writingPrompt!.pinyinHint,
                                      it: currentItem.passageIt || '',
                                    })
                                  }
                                  className="btn-audio-slow"
                                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                                >
                                  <PenTool size={13} strokeWidth={1.6} />
                                  <span>{lang === 'en' ? 'Practice on Tianzige' : 'Pratica su Tianzige'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="reading-passage-box">
                            {(pinyinVisible || !showHanzi) && (
                              <div className="pinyin-reading-main">
                                <PinyinText
                                  text={
                                    currentItem.passagePy ||
                                    hanziToPinyin(currentItem.passageZh || '')
                                  }
                                  toneColors={state.toneColors}
                                />
                              </div>
                            )}
                            {showHanzi && currentItem.passageZh && (
                              <div
                                className={
                                  pinyinVisible ? 'hanzi-reading-sub' : 'hanzi-reading-main'
                                }
                              >
                                {currentItem.passageZh}
                              </div>
                            )}
                            {(currentItem.questionPy || currentItem.questionZh) && (
                              <div className="reading-question-line">
                                {(pinyinVisible || !showHanzi) && (
                                  <div className="text-sm sm:text-base font-bold text-[var(--ink)]">
                                    <PinyinText
                                      text={
                                        currentItem.questionPy ||
                                        hanziToPinyin(currentItem.questionZh || '')
                                      }
                                      toneColors={state.toneColors}
                                    />
                                  </div>
                                )}
                                {showHanzi && currentItem.questionZh && (
                                  <div
                                    className={
                                      pinyinVisible
                                        ? 'hanzi-text text-xs font-medium text-[var(--muted)] mt-1'
                                        : 'hanzi-text'
                                    }
                                  >
                                    {currentItem.questionZh}
                                  </div>
                                )}
                              </div>
                            )}
                            <div className="mt-2.5 flex justify-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() =>
                                  speakSingleText(
                                    currentItem.passageZh || '',
                                    0.94 * state.audioSpeed
                                  )
                                }
                                className="btn-audio"
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              >
                                <Volume2 size={14} strokeWidth={1.6} />
                                <span>{lang === 'en' ? 'Listen' : 'Ascolta frase'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => speakSingleText(currentItem.passageZh || '', 0.72)}
                                className="btn-audio-slow"
                                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                              >
                                0.8x
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {currentItem.visualPrompt?.format === 'image_choice' ? (
                        <ExamImageChoiceGrid
                          layout={currentItem.visualPrompt.layout}
                          options={examOpts.filter(
                            (o): o is typeof o & ExamImageChoiceItem => Boolean(o.sceneId)
                          )}
                          resolved={isResolved}
                          selectedIdx={selectedExamOptIdx}
                          lang={lang}
                          toneColors={state.toneColors}
                          isMobileView={isMobileView}
                          onSelect={resolveExamQuestion}
                        />
                      ) : currentItem.section === 'write' &&
                        currentItem.writingPrompt?.kind === 'fill_hanzi' &&
                        !w2AssistedMode ? (
                        <div className="flex flex-col items-center gap-3 pt-1">
                          <PinyinCharInput
                            value={w2TypedChar}
                            onChange={setW2TypedChar}
                            onSubmit={(val) => resolveExamWrittenChar(val)}
                            disabled={isResolved}
                            questionId={currentItem.id}
                            lang={lang}
                            savedDraftChar={
                              state.mode === 'exam' && state.examDeferredGrading !== false
                                ? examDrafts[currentItem.id]?.selectedZh
                                : undefined
                            }
                            submitLabel={
                              state.mode === 'exam' && state.examDeferredGrading !== false
                                ? examDrafts[currentItem.id]
                                  ? lang === 'en'
                                    ? 'Update'
                                    : 'Aggiorna'
                                  : lang === 'en'
                                  ? 'Save answer'
                                  : 'Salva risposta'
                                : lang === 'en'
                                ? 'Check'
                                : 'Verifica'
                            }
                          />
                          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--muted)]">
                            <button
                              type="button"
                              onClick={() => setW2AssistedMode(true)}
                              className="font-semibold text-[var(--hsk-red)] underline underline-offset-4 hover:text-[var(--hsk-red-dark)] cursor-pointer"
                            >
                              {lang === 'en'
                                ? 'Switch to assisted mode (A/B/C)'
                                : 'Passa alla modalità assistita (A/B/C)'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2.5">
                          <div
                            className={
                              currentItem.section === 'write'
                                ? `grid gap-2.5 ${
                                    examOpts.length > 3
                                      ? 'grid-cols-2 sm:grid-cols-3'
                                      : 'grid-cols-1 sm:grid-cols-3'
                                  }`
                                : 'exam-options-grid'
                            }
                          >
                            {examOpts.map((opt, idx) => {
                              const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
                              let stateCls = '';
                              let badgeText = letters[idx] || String(idx + 1);
                              const isNeutralSelected = !isResolved && selectedExamOptIdx === idx;
                              const isWriteOpt = currentItem.section === 'write';

                              if (isResolved) {
                                if (opt.isCorrect) {
                                  stateCls = 'correct';
                                  badgeText = '✓';
                                } else if (selectedExamOptIdx === idx) {
                                  stateCls = 'wrong';
                                  badgeText = '✗';
                                } else {
                                  stateCls = 'dimmed';
                                }
                              } else if (isNeutralSelected) {
                                stateCls = 'selected-neutral';
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={isResolved}
                                  aria-pressed={isNeutralSelected}
                                  onClick={() => resolveExamQuestion(idx)}
                                  className={`exam-opt-btn ${stateCls}`}
                                >
                                  <span className="opt-letter">{badgeText}</span>
                                  <div className="opt-content flex-1">
                                    {isWriteOpt ? (
                                      <>
                                        <span className="font-chinese text-2xl font-semibold text-[var(--ink)] leading-tight">
                                          {opt.zh || opt.py}
                                        </span>
                                        {isResolved && (
                                          <>
                                            {opt.py && (
                                              <span className="opt-py text-xs">
                                                <PinyinText
                                                  text={opt.py}
                                                  toneColors={state.toneColors}
                                                />
                                              </span>
                                            )}
                                            {opt.it && <span className="opt-it">{opt.it}</span>}
                                          </>
                                        )}
                                      </>
                                    ) : (
                                      <>
                                        <span
                                          className="opt-py"
                                          style={{
                                            fontSize: isResolved ? '0.88rem' : '1.04rem',
                                            fontWeight: 800,
                                            color: 'var(--ink)',
                                          }}
                                        >
                                          <PinyinText
                                            text={opt.py || ''}
                                            toneColors={state.toneColors}
                                          />
                                        </span>
                                        {isResolved && (
                                          <>
                                            {showHanzi && opt.zh && (
                                              <span className="hanzi-text text-xs font-medium text-[var(--muted)]">
                                                {opt.zh}
                                              </span>
                                            )}
                                            <span className="opt-it">{opt.it}</span>
                                          </>
                                        )}
                                      </>
                                    )}
                                  </div>
                                  {isNeutralSelected && (
                                    <span className="shrink-0 text-[11px] font-bold text-[var(--slate-teal-dark)]">
                                      {lang === 'en' ? 'Selected' : 'Scelta'}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {currentItem.section === 'write' &&
                            currentItem.writingPrompt?.kind === 'fill_hanzi' && (
                              <div className="flex justify-center">
                                <button
                                  type="button"
                                  onClick={() => setW2AssistedMode(false)}
                                  className="text-xs font-semibold text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)] cursor-pointer"
                                >
                                  {lang === 'en'
                                    ? 'Switch back to free character input'
                                    : 'Torna a scrittura libera del carattere'}
                                </button>
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* WORD DISPLAY HEADER FOR QUIZ & FLASHCARD */}
                  {currentItem._kind !== 'exam' &&
                    (effectiveMode === 'quiz' || effectiveMode === 'flash') && (
                      <div className="w-full text-center">
                        {effectiveMode === 'flash' && (
                          <div className="mb-2 flex flex-wrap justify-center items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setState((prev) => ({ ...prev, flashAudioOnly: false }))
                              }
                              className={`filter-pill ${
                                !state.flashAudioOnly ? 'active-teal' : ''
                              }`}
                            >
                              {lang === 'en' ? 'Visual Mode' : 'Modalità Visiva'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setState((prev) => ({ ...prev, flashAudioOnly: true }))
                              }
                              className={`filter-pill ${
                                state.flashAudioOnly ? 'active-red' : ''
                              }`}
                            >
                              {lang === 'en' ? 'Audio Only' : 'Solo Ascolto'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(0);
                                setState((prev) => ({
                                  ...prev,
                                  flashSrsSort: !prev.flashSrsSort,
                                }));
                              }}
                              className={`filter-pill ${state.flashSrsSort ? 'active-gold' : ''}`}
                              title="Prioritizza le carte da imparare oggi"
                            >
                              {state.flashSrsSort
                                ? lang === 'en'
                                  ? `To learn (${srsDueInfo.dueCount})`
                                  : `Da imparare (${srsDueInfo.dueCount})`
                                : lang === 'en'
                                ? 'Standard order'
                                : 'Ordine standard'}
                            </button>
                            <span className="text-[12px] font-medium text-[var(--muted)]">
                              {getSrsCardStatus(state.srsCards[currentItem.id]).label}
                            </span>
                          </div>
                        )}

                        {effectiveMode === 'flash' && state.flashAudioOnly && !flashRevealed ? (
                          <div className="mx-auto my-4 max-w-md rounded border border-dashed border-[var(--border-strong)] bg-[var(--paper)] px-6 py-7">
                            <div className="flex justify-center mb-2 text-[var(--hsk-red)]">
                              <Headphones size={26} strokeWidth={1.6} />
                            </div>
                            <div className="text-[14px] font-semibold text-[var(--ink)]">
                              {lang === 'en'
                                ? 'Word hidden (Audio-Only Mode)'
                                : 'Parola nascosta (Modalità Solo Ascolto)'}
                            </div>
                            <p className="mt-1 text-[13px] text-[var(--muted)]">
                              {lang === 'en'
                                ? 'Listen to the pronunciation, recall the meaning, then reveal the card.'
                                : 'Ascolta la pronuncia, richiama il significato e poi svela la carta.'}
                            </p>
                          </div>
                        ) : (
                          <>
                            {(pinyinVisible || !showHanzi) && (
                              <div className="pinyin-hero">
                                <PinyinText
                                  text={currentItem.pinyin}
                                  toneColors={state.toneColors}
                                />
                              </div>
                            )}
                            {showHanzi && (
                              <div className={pinyinVisible ? 'hanzi-sub-hero' : 'hanzi-hero'}>
                                {currentItem.hanzi}
                              </div>
                            )}
                          </>
                        )}

                        <div className="audio-row">
                          <button
                            type="button"
                            onClick={() =>
                              speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed)
                            }
                            className="btn-audio"
                          >
                            <Volume2 size={15} strokeWidth={1.6} />
                            <span>{lang === 'en' ? 'Listen' : 'Ascolta'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => speakSingleText(currentItem.hanzi, 0.72)}
                            className="btn-audio-slow"
                          >
                            <span>{lang === 'en' ? 'Slow (0.8x)' : 'Lento (0.8x)'}</span>
                          </button>
                          {effectiveMode === 'flash' && (
                            <button
                              type="button"
                              onClick={() =>
                                setFlashWritingTarget({
                                  zh: currentItem.hanzi.split('/')[0].trim(),
                                  py: currentItem.pinyin.split('/')[0].trim(),
                                  it: currentItem.meaning,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-2 text-xs font-semibold text-[var(--hsk-red)] hover:border-[var(--hsk-red)] hover:bg-[var(--hsk-red-light)] transition cursor-pointer"
                            >
                              <PenTool className="h-3.5 w-3.5" strokeWidth={1.6} />
                              <span>{lang === 'en' ? 'Write (Tianzige)' : 'Scrivi (Tianzige)'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleFavoriteVocab(currentItem.id)}
                            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                              (state.favoriteVocabIds || []).includes(currentItem.id)
                                ? 'border-[#C98A1A] bg-[#FBF4E4] text-[#8A5A0A]'
                                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                            title={lang === 'en' ? 'Toggle favorite' : 'Salva nei preferiti'}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              strokeWidth={1.6}
                              fill={
                                (state.favoriteVocabIds || []).includes(currentItem.id)
                                  ? 'currentColor'
                                  : 'none'
                              }
                            />
                            <span>
                              {(state.favoriteVocabIds || []).includes(currentItem.id)
                                ? lang === 'en'
                                  ? 'Starred'
                                  : 'Preferito'
                                : lang === 'en'
                                ? 'Star'
                                : 'Salva'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (vocabNoteEditingId === currentItem.id) {
                                setVocabNoteEditingId(null);
                              } else {
                                setVocabNoteDraft(state.vocabNotes?.[currentItem.id] || '');
                                setVocabNoteEditingId(currentItem.id);
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                              state.vocabNotes?.[currentItem.id]
                                ? 'border-[var(--ink)] bg-[var(--bg-sand)] text-[var(--ink)]'
                                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <StickyNote className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span>
                              {state.vocabNotes?.[currentItem.id]
                                ? lang === 'en'
                                  ? 'My note'
                                  : 'Mia nota'
                                : lang === 'en'
                                ? 'Add note'
                                : 'Nota'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={toggleAutoAudio}
                            className={`toggle-btn ${state.autoAudio ? 'active-green' : ''}`}
                            style={{ padding: '8px 12px' }}
                          >
                            {state.autoAudio ? (
                              <Volume2 size={14} strokeWidth={1.6} />
                            ) : (
                              <VolumeX size={14} strokeWidth={1.6} />
                            )}
                            <span>{state.autoAudio ? 'Audio Auto: ON' : 'Audio Auto: OFF'}</span>
                          </button>
                        </div>

                        {vocabNoteEditingId === currentItem.id ? (
                          <div className="mx-auto mt-3 max-w-lg rounded border border-[var(--border-strong)] bg-[var(--paper)] p-3 text-left">
                            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)] mb-1.5">
                              {lang === 'en'
                                ? 'Personal mnemonic note'
                                : 'Nota mnemotecnica personale'}
                            </label>
                            <textarea
                              rows={2}
                              value={vocabNoteDraft}
                              onChange={(e) => setVocabNoteDraft(e.target.value)}
                              placeholder={
                                lang === 'en'
                                  ? 'Write a personal memory hook or example...'
                                  : 'Scrivi un trucco per ricordare questa parola...'
                              }
                              className="w-full rounded border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-2 text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                            />
                            <div className="mt-2 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setVocabNoteEditingId(null)}
                                className="px-3 py-1.5 rounded border border-[var(--border)] bg-[var(--card-white)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                              >
                                {lang === 'en' ? 'Cancel' : 'Annulla'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleSaveVocabNote(currentItem.id, vocabNoteDraft);
                                  setVocabNoteEditingId(null);
                                }}
                                className="px-3 py-1.5 rounded bg-[var(--ink)] text-xs font-semibold text-[var(--paper)] hover:opacity-90 cursor-pointer"
                              >
                                {lang === 'en' ? 'Save note' : 'Salva nota'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          state.vocabNotes?.[currentItem.id] &&
                          (effectiveMode === 'quiz' || flashRevealed) && (
                            <div className="mx-auto mt-3 max-w-lg rounded border border-[var(--border)] bg-[#FBF8F1] px-3 py-2 text-left text-[13px] text-[var(--ink-soft)]">
                              <span className="font-semibold text-[var(--ink)]">
                                {lang === 'en' ? 'Note: ' : 'Nota: '}
                              </span>
                              {state.vocabNotes[currentItem.id]}
                            </div>
                          )
                        )}
                      </div>
                    )}

                  {/* VIEW B: VOCAB QUIZ */}
                  {currentItem._kind !== 'exam' && effectiveMode === 'quiz' && (
                    <div className="mc-grid">
                      {quizOpts.map((opt, idx) => {
                        let cls = '';
                        let badge = String(idx + 1);
                        if (isResolved) {
                          if (opt.id === currentItem.id) {
                            cls = 'correct';
                            badge = '✓';
                          } else if (selectedQuizId === opt.id) {
                            cls = 'wrong';
                            badge = '✗';
                          } else {
                            cls = 'dimmed';
                          }
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isResolved}
                            onClick={() => resolveQuiz(opt)}
                            className={`mc-option ${cls}`}
                          >
                            <span className="mc-num">{badge}</span>
                            <span className="flex flex-col items-start text-left">
                              <span>{opt.meaning}</span>
                              {isResolved && (
                                <span className="mt-0.5 text-[12px] font-medium opacity-80">
                                  {opt.pinyin}
                                  {showHanzi ? ` (${opt.hanzi})` : ''}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* VIEW C: SENTENCE BUILDER */}
                  {currentItem._kind !== 'exam' && effectiveMode === 'sentence' && (
                    <div className="sb-wrapper">
                      <div className="sb-prompt-box">
                        <div className="sb-prompt-label">
                          Traduci e costruisci la frase in cinese
                        </div>
                        <div className="sb-prompt-it">{currentItem.sentenceIt}</div>
                        <div className="sb-grammar-hint">
                          Parola chiave: {currentItem.pinyin}
                          {showHanzi ? ` (${currentItem.hanzi})` : ''} — {currentItem.meaning} •
                          Ordine: Soggetto + Tempo + Luogo + Verbo + Oggetto
                        </div>
                      </div>

                      <div>
                        <div className="sb-zone-label">
                          <span>La tua frase (clicca una tessera per rimuoverla)</span>
                          <span className="tabular-nums">{sbAnswerTiles.length} tessere</span>
                        </div>
                        <div
                          className={`sb-answer-area ${
                            sbValidation === 'ok'
                              ? 'validated-ok'
                              : sbValidation === 'err'
                              ? 'validated-err'
                              : sbAnswerTiles.length > 0
                              ? 'has-tiles'
                              : ''
                          }`}
                        >
                          {sbAnswerTiles.length === 0 ? (
                            <span className="sb-placeholder">
                              Clicca sulle tessere qui sotto per comporre la frase nell’ordine
                              corretto...
                            </span>
                          ) : (
                            sbAnswerTiles.map((tile, ansIdx) => (
                              <button
                                key={`${tile.uid}_${ansIdx}`}
                                type="button"
                                disabled={isResolved}
                                onClick={() => {
                                  if (isResolved) return;
                                  setSbBankTiles((prev) =>
                                    prev.map((t, i) =>
                                      i === tile.bankIdx ? { ...t, used: false } : t
                                    )
                                  );
                                  setSbAnswerTiles((prev) => prev.filter((_, i) => i !== ansIdx));
                                }}
                                className="word-tile in-answer"
                              >
                                {(pinyinVisible || !showHanzi) && (
                                  <span className="tile-py-main">
                                    <PinyinText
                                      text={tile.py || hanziToPinyin(tile.text)}
                                      toneColors={state.toneColors}
                                    />
                                  </span>
                                )}
                                {showHanzi && (
                                  <span
                                    className={pinyinVisible ? 'tile-hanzi-sub' : 'tile-hanzi'}
                                  >
                                    {tile.text}
                                  </span>
                                )}
                              </button>
                            ))
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="sb-zone-label">
                          <span>Tessere disponibili (attenzione alle parole-trappola!)</span>
                        </div>
                        <div className="sb-bank-area">
                          {sbBankTiles.map((tile, bankIdx) => (
                            <button
                              key={tile.uid}
                              type="button"
                              disabled={isResolved || tile.used}
                              onClick={() => {
                                if (isResolved || tile.used) return;
                                setSbBankTiles((prev) =>
                                  prev.map((t, i) => (i === bankIdx ? { ...t, used: true } : t))
                                );
                                setSbAnswerTiles((prev) => [
                                  ...prev,
                                  { uid: tile.uid, text: tile.text, py: tile.py, bankIdx },
                                ]);
                                if (state.autoAudio) speakSingleText(tile.text, 0.96);
                              }}
                              className={`word-tile ${tile.used ? 'used-ghost' : ''}`}
                            >
                              {(pinyinVisible || !showHanzi) && (
                                <span className="tile-py-main">
                                  <PinyinText
                                    text={tile.py || hanziToPinyin(tile.text)}
                                    toneColors={state.toneColors}
                                  />
                                </span>
                              )}
                              {showHanzi && (
                                <span
                                  className={pinyinVisible ? 'tile-hanzi-sub' : 'tile-hanzi'}
                                >
                                  {tile.text}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="sb-actions">
                        <button
                          type="button"
                          disabled={isResolved}
                          onClick={() => {
                            if (isResolved) return;
                            setSbBankTiles((prev) => prev.map((t) => ({ ...t, used: false })));
                            setSbAnswerTiles([]);
                          }}
                          className="btn-clear"
                        >
                          ↺ Svuota
                        </button>
                        <button
                          type="button"
                          disabled={isResolved || sbAnswerTiles.length === 0}
                          onClick={verifySentenceBuilder}
                          className="btn-check"
                        >
                          ✓ Verifica Frase
                        </button>
                      </div>
                    </div>
                  )}

                  {/* VIEW D: FLASHCARDS WITH SM-2 SRS */}
                  {currentItem._kind !== 'exam' && effectiveMode === 'flash' && (
                    <div className="flash-box">
                      {!flashRevealed ? (
                        <button
                          type="button"
                          onClick={handleFlashReveal}
                          className="btn-reveal"
                        >
                          Mostra significato e frase d’esempio (Spazio)
                        </button>
                      ) : (
                        <div className="flash-revealed">
                          <div className="example-label">Significato in Italiano</div>
                          <div className="flash-meaning">{currentItem.meaning}</div>

                          <div className="mb-3 text-[11px] font-bold text-[var(--muted)]">
                            Valuta la memoria (Ripetizione Dilazionata SRS):
                          </div>
                          {(() => {
                            const intervals = previewSrsIntervals(state.srsCards[currentItem.id]);
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSrsRate(currentItem.id, 'again')}
                                  className="rounded-xl border border-[#F3C6C6] bg-[var(--hsk-red-light)] px-2.5 py-2.5 text-center cursor-pointer hover:border-[var(--hsk-red)] transition"
                                >
                                  <div className="text-xs font-extrabold text-[var(--hsk-red-dark)]">
                                    Di nuovo
                                  </div>
                                  <div className="text-[10px] font-bold text-[var(--muted)] tabular-nums">
                                    {intervals.again}
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSrsRate(currentItem.id, 'hard')}
                                  className="rounded-xl border border-[#EBD6B3] bg-[var(--gold-light)] px-2.5 py-2.5 text-center cursor-pointer hover:border-[var(--gold)] transition"
                                >
                                  <div className="text-xs font-extrabold text-[#7C4F0E]">
                                    Difficile
                                  </div>
                                  <div className="text-[10px] font-bold text-[var(--muted)] tabular-nums">
                                    {intervals.hard}
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSrsRate(currentItem.id, 'good')}
                                  className="rounded-xl border border-[#C3DFE3] bg-[var(--slate-teal-light)] px-2.5 py-2.5 text-center cursor-pointer hover:border-[var(--slate-teal)] transition"
                                >
                                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                                    Bene
                                  </div>
                                  <div className="text-[10px] font-bold text-[var(--muted)] tabular-nums">
                                    {intervals.good}
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSrsRate(currentItem.id, 'easy')}
                                  className="rounded-xl border border-[#86EFAC] bg-[var(--forest-green)] px-2.5 py-2.5 text-center cursor-pointer hover:opacity-95 transition"
                                >
                                  <div className="text-xs font-extrabold text-white">Facile</div>
                                  <div className="text-[10px] font-bold text-emerald-100 tabular-nums">
                                    {intervals.easy}
                                  </div>
                                </button>
                              </div>
                            );
                          })()}

                          <InlinePronunciationChecker
                            targetZh={currentItem.hanzi}
                            isPro={isPro}
                            onRequirePro={() => openPaywall('pronunciation_lab')}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* FEEDBACK & EXPLANATION BOX */}
                  {feedback && (
                    <div className={`feedback-box ${feedback.isOk ? 'ok' : 'err'}`}>
                      <div className="feedback-header">
                        <div>
                          <div className="feedback-title">
                            {feedback.isOk ? '✓ ' : '✗ '}
                            {feedback.title}
                          </div>
                          <div className="feedback-sub">{feedback.subtitle}</div>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (currentItem._kind === 'exam' && currentItem.segments) {
                                playExamListening2x(
                                  currentItem.segments,
                                  0.92 * state.audioSpeed,
                                  1,
                                  setIsSpeaking2x,
                                  {
                                    subPart: currentItem.subPart,
                                    onPhaseChange: setListeningPhase,
                                  }
                                );
                              } else {
                                speakSingleText(feedback.zh, 0.92 * state.audioSpeed);
                              }
                            }}
                            className="btn-audio"
                            style={{ padding: '6px 11px', fontSize: '0.75rem' }}
                          >
                            <Volume2 size={13} strokeWidth={1.6} />
                            <span>Riascolta</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (currentItem._kind === 'exam' && currentItem.segments) {
                                playExamListening2x(
                                  currentItem.segments,
                                  0.66,
                                  1,
                                  setIsSpeaking2x,
                                  {
                                    subPart: currentItem.subPart,
                                    onPhaseChange: setListeningPhase,
                                  }
                                );
                              } else {
                                speakSingleText(feedback.zh, 0.66);
                              }
                            }}
                            className="btn-audio-slow"
                            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                          >
                            0.7x
                          </button>
                        </div>
                      </div>

                      {!feedback.isOk && feedback.wrongChoice && (
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[5px] border border-[#E6B8B3] bg-[#FDF6F5] px-3.5 py-2.5 text-[13px] text-[var(--ink)]">
                          <div className="min-w-0">
                            <span className="font-bold text-[var(--hsk-red)]">
                              {lang === 'en' ? 'You picked: ' : 'Hai scelto: '}
                            </span>
                            <span className="font-semibold">
                              <PinyinText
                                text={feedback.wrongChoice.pinyin}
                                toneColors={state.toneColors}
                              />
                            </span>
                            {showHanzi && (
                              <span className="hanzi-text ml-1 text-[12px] text-[var(--muted)]">
                                ({feedback.wrongChoice.hanzi})
                              </span>
                            )}
                            <span className="mx-1.5 text-[var(--muted)]">→</span>
                            <span>{feedback.wrongChoice.meaning}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              speakSingleText(
                                feedback.wrongChoice!.hanzi,
                                0.92 * state.audioSpeed
                              )
                            }
                            className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer shrink-0"
                          >
                            <Volume2 size={12} strokeWidth={1.6} />
                            <span>{lang === 'en' ? 'Hear' : 'Ascolta'}</span>
                          </button>
                        </div>
                      )}

                      <div className="example-card">
                        <div className="example-label">Trascrizione e Traduzione</div>
                        <div className="example-py-main">
                          <PinyinText
                            text={feedback.py || hanziToPinyin(feedback.zh)}
                            toneColors={state.toneColors}
                          />
                        </div>
                        {showHanzi && feedback.zh && (
                          <div className="example-zh-sub">{feedback.zh}</div>
                        )}
                        <div className="example-it">{feedback.it}</div>
                      </div>

                      {(feedback.quickTip || feedback.note) && (
                        <div className="trap-note">
                          <strong>
                            {feedback.quickTip
                              ? lang === 'en'
                                ? 'Quick recognition tip: '
                                : 'Tip rapida di riconoscimento: '
                              : lang === 'en'
                              ? 'Study note: '
                              : 'Nota didattica: '}
                          </strong>
                          <PinyinProse
                            text={feedback.quickTip || feedback.note || ''}
                            toneColors={state.toneColors}
                            showHanzi={showHanzi}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* BOTTOM NAVIGATION BAR */}
                  <div className="bottom-bar">
                    <div className="shortcuts-hint">
                      {lang === 'en' ? (
                        <>
                          Shortcuts: <kbd>1–3</kbd> / <kbd>A–C</kbd> Answer • <kbd>R</kbd> Replay •{' '}
                          <kbd>Enter</kbd> Next
                        </>
                      ) : (
                        <>
                          Scorciatoie: <kbd>1–3</kbd> / <kbd>A–C</kbd> Risposta • <kbd>R</kbd>{' '}
                          Riascolta • <kbd>Invio</kbd> Prossima
                        </>
                      )}
                    </div>
                    <div className="nav-btns">
                      {state.mode === 'listening_gym' &&
                        (safeIndex === currentPool.length - 1 ||
                          listeningGymStats.answeredInSession >=
                            listeningGymStats.sessionQuestions.length) &&
                        isResolved && (
                          <button
                            type="button"
                            onClick={() => setListeningGymSummaryOpen(true)}
                            className="btn-prev inline-flex items-center gap-1.5"
                            style={{
                              borderColor: 'var(--slate-teal)',
                              color: 'var(--slate-teal-dark)',
                            }}
                          >
                            <BarChart3 size={14} strokeWidth={1.6} />
                            <span>{lang === 'en' ? 'Set Summary' : 'Riepilogo Set'}</span>
                          </button>
                        )}
                      {isExamDeferred && trackDraftCount > 0 && safeIndex < currentPool.length - 1 && (
                        <button
                          type="button"
                          onClick={submitDeferredExam}
                          className="btn-prev inline-flex items-center gap-1.5"
                          style={{
                            borderColor: 'var(--hsk-red)',
                            color: 'var(--hsk-red)',
                            fontWeight: 700,
                          }}
                        >
                          <Check size={14} strokeWidth={2} />
                          <span>
                            {lang === 'en'
                              ? `Submit (${trackDraftCount}/${trackExamQuestions.length})`
                              : `Consegna (${trackDraftCount}/${trackExamQuestions.length})`}
                          </span>
                        </button>
                      )}
                      {state.mode === 'exam' &&
                        !isExamDeferred &&
                        safeIndex === currentPool.length - 1 &&
                        isResolved && (
                          <button
                            type="button"
                            onClick={() => setReportModalOpen(true)}
                            className="btn-prev"
                            style={{
                              borderColor: 'var(--slate-teal)',
                              color: 'var(--slate-teal-dark)',
                            }}
                          >
                            {ui.seeReportBtn}
                          </button>
                        )}
                      <button
                        type="button"
                        disabled={safeIndex <= 0}
                        onClick={goPrev}
                        className="btn-prev"
                      >
                        {ui.prevBtn}
                      </button>
                      {isExamDeferred && safeIndex === currentPool.length - 1 ? (
                        trackDraftCount > 0 ? (
                          <button
                            type="button"
                            onClick={submitDeferredExam}
                            className="btn-next"
                            style={{ background: 'var(--hsk-red)' }}
                          >
                            <span>
                              {lang === 'en'
                                ? `Submit & Grade (${trackDraftCount})`
                                : `Consegna e Correggi (${trackDraftCount})`}
                            </span>
                            <span>→</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReportModalOpen(true)}
                            className="btn-next"
                          >
                            <span>
                              {lang === 'en' ? '5-by-5 Results' : 'Risultati 5 in 5'}
                            </span>
                            <span>→</span>
                          </button>
                        )
                      ) : (
                        <button type="button" onClick={goNext} className="btn-next">
                          <span>{ui.nextBtn}</span>
                          <span>→</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* EXPANDABLE INDEX DRAWER */}
            {state.mode !== 'challenge' && (
              <section className="panel">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((prev) => !prev)}
                  className="drawer-toggle"
                >
                  <span>
                    {ui.indexDrawerTitle} ({currentPool.length})
                  </span>
                  <span style={{ color: 'var(--slate-teal)', fontSize: '0.78rem' }}>
                    {drawerOpen ? ui.hide : ui.show}
                  </span>
                </button>

                {drawerOpen && (
                  <div className="drawer-list">
                    {currentPool.length === 0 ? (
                      <div className="p-3.5 text-center text-xs text-[var(--muted)]">
                        {lang === 'en'
                          ? 'No items in the current selection.'
                          : 'Nessun elemento nella selezione attuale.'}
                      </div>
                    ) : (
                      currentPool.map((item, idx) => {
                        const isExam = item._kind === 'exam';
                        const isLg = item.id.startsWith('lg1_') || item.id.startsWith('lg2_');
                        const hideDrawerSpoilers =
                          isExam &&
                          isExamDeferred &&
                          (trackDraftCount > 0 || trackScoreboard.answeredInTrack === 0);
                        const isDraftItem = isExam && Boolean(examDrafts[item.id]);
                        const mastered = isExam
                          ? isLg
                            ? Boolean(state.listeningGymAnswers[item.id]?.isCorrect)
                            : Boolean(state.examAnswers[item.id]?.isCorrect)
                          : state.masteredIds.includes(item.id);
                        const titleZh = isExam
                          ? hideDrawerSpoilers && item.section === 'listen'
                            ? lang === 'en'
                              ? `Listening · Q${item.num} (${item.subPart})`
                              : `Ascolto · Domanda Q${item.num} (${item.subPart})`
                            : item.section === 'listen'
                            ? item.scriptZh || ''
                            : item.passageZh || ''
                          : item.hanzi;
                        const titlePy = isExam
                          ? hideDrawerSpoilers && item.section === 'listen'
                            ? ''
                            : item.section === 'listen'
                            ? item.scriptPinyin || ''
                            : item.passagePy || ''
                          : item.pinyin;
                        const correctOpt = isExam ? item.options[item.correctIndex] : null;
                        const subIt = isExam
                          ? hideDrawerSpoilers
                            ? `Q${item.num} (${
                                item.section === 'listen' ? ui.listeningLabel : ui.readingLabel
                              }) · ${
                                isDraftItem
                                  ? lang === 'en'
                                    ? 'Answered (saved)'
                                    : 'Risposta salvata'
                                  : lang === 'en'
                                  ? 'Not answered yet'
                                  : 'Da completare'
                              }`
                            : `Q${item.num} (${
                                item.section === 'listen' ? ui.listeningLabel : ui.readingLabel
                              }) — ${correctOpt?.py ? correctOpt.py + ' ' : ''}${
                                showHanzi && correctOpt?.zh ? `(${correctOpt.zh}) ` : ''
                              }${correctOpt?.it || ''}`
                          : item.meaning;

                        return (
                          <div key={item.id} className="drawer-row">
                            <div className="drawer-row-left">
                              <button
                                type="button"
                                className="mini-speak"
                                title={lang === 'en' ? 'Listen' : 'Ascolta'}
                                onClick={() => {
                                  if (isExam && item.segments) {
                                    playExamListening2x(
                                      item.segments,
                                      0.92 * state.audioSpeed,
                                      1,
                                      setIsSpeaking2x,
                                      {
                                        subPart: item.subPart,
                                        onPhaseChange: setListeningPhase,
                                      }
                                    );
                                  } else if (isExam && item.passageZh) {
                                    speakSingleText(item.passageZh, 0.94 * state.audioSpeed);
                                  } else if (!isExam) {
                                    speakSingleText(item.hanzi, 0.94 * state.audioSpeed);
                                  }
                                }}
                              >
                                <Volume2 size={14} strokeWidth={1.6} />
                              </button>
                              <div
                                className="min-w-0 cursor-pointer"
                                onClick={() => setCurrentIndex(idx)}
                              >
                                <div className="flex flex-wrap items-baseline gap-2">
                                  {titlePy ? (
                                    <>
                                      <span className="text-sm font-bold text-[var(--ink)]">
                                        <PinyinText text={titlePy} toneColors={state.toneColors} />
                                      </span>
                                      {showHanzi && titleZh && (
                                        <span className="hanzi-text text-xs text-[var(--muted)]">
                                          {titleZh}
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    <span className="text-sm font-semibold text-[var(--ink)]">
                                      {titleZh}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-[var(--muted)]">{subIt}</div>
                              </div>
                            </div>
                            <span
                              className="shrink-0 text-xs font-extrabold tabular-nums"
                              style={{
                                color: hideDrawerSpoilers
                                  ? isDraftItem
                                    ? 'var(--slate-teal-dark)'
                                    : '#CCC'
                                  : mastered
                                  ? 'var(--forest-green)'
                                  : '#CCC',
                              }}
                            >
                              {hideDrawerSpoilers
                                ? isDraftItem
                                  ? lang === 'en'
                                    ? '● Saved'
                                    : '● Scelta'
                                  : `Q${item.num}`
                                : mastered
                                ? '✓ OK'
                                : isExam
                                ? `Q${item.num}`
                                : `#${idx + 1}`}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div>
          {lang === 'en'
            ? 'HSK Master · HSK 3.0 Exam Preparation (HSK 1, HSK 2 & HSK 3)'
            : 'HSK Master · Preparazione Esame HSK 3.0 (HSK 1, HSK 2 e HSK 3)'}
        </div>
        <div className="disclaimer">{ui.footerDisclaimer}</div>
        <div className="mt-2 flex items-center justify-center gap-3 text-[12px] font-medium">
          <button
            type="button"
            onClick={() => openLegal('privacy')}
            className="text-[var(--muted)] underline hover:text-[var(--ink)] cursor-pointer"
          >
            {ui.privacyPolicy}
          </button>
          <span className="text-[var(--border-strong)]">·</span>
          <button
            type="button"
            onClick={() => openLegal('terms')}
            className="text-[var(--muted)] underline hover:text-[var(--ink)] cursor-pointer"
          >
            {ui.termsOfService}
          </button>
        </div>
      </footer>

      {/* MOBILE BOTTOM 4-TAB NAVIGATION BAR */}
      {isMobileView && (
        <nav
          className="mobile-bottom-nav"
          aria-label={lang === 'en' ? 'Mobile navigation' : 'Menu mobile'}
        >
          {navTabs.map((t) => {
            const isActive = state.screen === 'dashboard' && activeTab === t.key;
            const Icon =
              t.key === 'home'
                ? Home
                : t.key === 'study'
                ? BookOpen
                : t.key === 'practice'
                ? Dumbbell
                : FileCheck2;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => navigateDashboardTab(t.key)}
                className={`mobile-bottom-tab ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.6} />
                <span>{lang === 'en' ? t.labelEn : t.labelIt}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* DIAGNOSTIC REPORT & 5-BY-5 REVIEW MODAL */}
      <ExamReportModal
        open={reportModalOpen}
        lang={lang}
        level={state.level}
        toneColors={state.toneColors}
        audioSpeed={state.audioSpeed}
        onClose={() => setReportModalOpen(false)}
        trackKey={state.examTrack}
        questions={activeExamBank}
        examAnswers={state.examAnswers}
        connectedEmail={cloudUser?.email ?? null}
        onSubscribed={setWaitlistEmail}
        onReviewTrackErrors={(track) =>
          launchActivity('errors', { errorTrackFilter: track })
        }
        onRetakeTrack={retakeExamTrack}
        onJumpToSubPart={(section, subPart) =>
          launchActivity('exam', {
            examTrack: state.examTrack,
            examSection: section,
            examSubPart: subPart,
          })
        }
      />

      {/* GOLDEN GRAMMAR RULES MODAL */}
      <GrammarGuideModal
        open={grammarModalOpen}
        lang={lang}
        level={state.level}
        audioSpeed={state.audioSpeed}
        onClose={() => setGrammarModalOpen(false)}
        toneColors={state.toneColors}
        showHanzi={showHanzi}
      />

      {/* 2-MINUTE PLACEMENT CHECK MODAL (HSK 1 vs HSK 2) */}
      <PlacementTestModal
        open={placementModalOpen}
        lang={lang}
        audioSpeed={state.audioSpeed}
        onClose={() => setPlacementModalOpen(false)}
        onSelectRecommendedLevel={(lvl) => switchLevel(lvl)}
      />

      {/* QUICK TIANZIGE CHARACTER WRITING MODAL (FROM SRS FLASHCARDS) */}
      <WritingQuickModal
        target={flashWritingTarget}
        lang={lang}
        audioSpeed={state.audioSpeed}
        toneColors={state.toneColors}
        practicedChars={state.practicedChars || []}
        onClose={() => setFlashWritingTarget(null)}
        onCharCompleted={handleMarkCharPracticed}
      />

      {/* FREEMIUM PRO PAYWALL / WAITLIST MODAL (kept in code standby, hidden in free_open mode) */}
      {!IS_FREE_OPEN_MODE && (
        <PaywallModal
          open={paywallOpen}
          lang={lang}
          triggerFeature={paywallFeature}
          optionalForHsk1={paywallOptionalHsk1}
          isAdmin={isAdmin}
          connectedEmail={cloudUser?.email ?? null}
          onClose={() => {
            setPaywallOpen(false);
            setPaywallOptionalHsk1(false);
            setPendingExamLaunch(null);
          }}
          onContinueFree={continuePendingExamFree}
          onWaitlistJoined={handleWaitlistJoined}
          onActivatePreviewPro={(cycle) => handleChangePreviewPlan('pro', cycle)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenPrivacy={() => openLegal('privacy')}
        />
      )}

      {/* OFFLINE HSK 1-2 DICTIONARY, FAVORITES & PERSONAL NOTES MODAL */}
      <DictionaryModal
        open={dictionaryOpen}
        lang={lang}
        audioSpeed={state.audioSpeed}
        toneColors={state.toneColors}
        showHanzi={showHanzi}
        allVocab={allVocab}
        srsCards={state.srsCards}
        favoriteVocabIds={state.favoriteVocabIds || []}
        vocabNotes={state.vocabNotes || {}}
        initialFilter={dictionaryInitialFilter}
        onClose={() => setDictionaryOpen(false)}
        onToggleFavorite={handleToggleFavoriteVocab}
        onSaveNote={handleSaveVocabNote}
        onAddVocabToSrs={handleAddVocabToSrs}
        onOpenWritingModal={(target) => {
          setDictionaryOpen(false);
          setFlashWritingTarget(target);
        }}
      />

      {/* SETTINGS, PLAN, OPTIONAL CLOUD SYNC & ADMIN WAITLIST MODAL */}
      <SettingsModal
        open={settingsOpen}
        lang={lang}
        onChangeLanguage={setLanguage}
        showHanzi={showHanzi}
        onChangeShowHanzi={(nextShow) =>
          setState((prev) => ({ ...prev, showHanzi: nextShow }))
        }
        onClose={() => setSettingsOpen(false)}
        subscription={{
          ...state.subscription,
          plan: isPro ? 'pro' : 'free',
        }}
        isAdmin={isAdmin}
        cloudUserEmail={cloudUser?.email ?? null}
        cloudSyncing={cloudSyncing}
        lastCloudSyncAt={lastCloudSyncAt}
        onConnectCloudAccount={handleConnectCloudAccount}
        onDisconnectCloudAccount={handleDisconnectCloudAccount}
        onDeleteCloudAccountData={handleDeleteCloudAccountData}
        onManualCloudSync={handleManualCloudSync}
        onChangePreviewPlan={handleChangePreviewPlan}
        onOpenPaywall={() => openPaywall('exam_prova2_5')}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetScope={handleResetScope}
        preferredVoiceUri={state.preferredVoiceUri || ''}
        audioSpeed={state.audioSpeed}
        onChangePreferredVoiceUri={(uri) =>
          setState((prev) => ({ ...prev, preferredVoiceUri: uri }))
        }
        statsSummary={{
          examAnswered: Object.keys(state.examAnswers).length,
          srsReviewed: Object.keys(state.srsCards).length,
          dailyStreak: state.dailyChallenge.dailyStreak,
        }}
      />

      {/* LEGAL (PRIVACY POLICY & TERMS) MODAL */}
      <LegalModal
        open={legalModalOpen}
        lang={lang}
        tab={legalTab}
        onChangeTab={setLegalTab}
        onClose={() => setLegalModalOpen(false)}
      />

      {/* NON-INTRUSIVE OFFLINE STATUS INDICATOR */}
      <OfflineIndicator lang={lang} />
    </div>
  );
}
