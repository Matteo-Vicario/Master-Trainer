import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppLanguage,
  AppState,
  AudioSpeed,
  BillingCycle,
  DailyActivityLog,
  DailyPlanMinutes,
  DiagnosticEvent,
  ExamOption,
  ExamQuestion,
  ExamSectionKey,
  ExamSubPartKey,
  ExamTrackKey,
  FocusedReviewItem,
  HskLevel,
  ListeningDifficulty,
  ListeningSubPartKey,
  PlanTier,
  ProFeatureKey,
  SrsCardState,
  SrsRating,
  TrainingMode,
  VocabCategoryKey,
  VocabItem,
  WritingTargetItem,
} from './types';
import {
  EXAM_SECTIONS,
  EXAM_SUBPARTS,
  EXAM_TRACKS,
  getExamBankByLevel,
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
import {
  type ListeningPhase,
  playExamListening2x,
  speakSingleText,
  stopAudio,
} from './utils/audioEngine';
import { PinyinText } from './utils/toneColor';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isAdminUser } from './firebase';
import {
  extractCloudProgress,
  loadUserProgressFromCloud,
  mergeLocalAndCloudProgress,
  saveUserProgressToCloud,
  signInWithGooglePopup,
  signOutCloudAccount,
} from './utils/cloudSync';
import {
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
  getSrsCardStatus,
  previewSrsIntervals,
  reviewSrsCard,
  sortVocabBySrsPriority,
} from './utils/srsEngine';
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
import { OfficialAudioReferenceBar } from './components/OfficialAudioReferenceBar';
import { UpdatesSignupBox } from './components/UpdatesSignupBox';
import { LessonsView } from './components/LessonsView';
import { DictationView } from './components/DictationView';
import { TrapPairsView } from './components/TrapPairsView';
import { WritingStudioView } from './components/WritingStudioView';
import { WritingQuickModal } from './components/WritingQuickModal';
import { DailyStudyPlanCard } from './components/DailyStudyPlanCard';
import { FocusedReviewView } from './components/FocusedReviewView';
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
  getLessonModulesByLevel,
  getLessonsByLevel,
  getLevelForLessonId,
} from './data/hsk2LessonsBank';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Monitor,
  PenTool,
  Smartphone,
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
  showPinyin: true,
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
  diagnosticEvents: [],
  subscription: {
    plan: 'free',
    billingCycle: 'yearly',
    source: 'local_preview',
    cloudConnected: false,
    cloudEmail: null,
  },
  language: 'it',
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
      const safeLevel: HskLevel = parsed.level === 'hsk2' ? 'hsk2' : 'hsk1';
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
        examTrack: safeTrack,
        listeningDifficulty: safeDiff,
        listeningSubPart: safeListeningSubPart,
        listeningGymAnswers: parsed.listeningGymAnswers || {},
        completedLessonIds: Array.isArray(parsed.completedLessonIds)
          ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
          : [],
        activeLessonId:
          typeof parsed.activeLessonId === 'string' &&
          (parsed.activeLessonId.startsWith('hsk1_l') || parsed.activeLessonId.startsWith('hsk2_l'))
            ? parsed.activeLessonId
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
        diagnosticEvents: pruneDiagnosticEvents(parsed.diagnosticEvents),
        subscription: mergedSub,
        language: safeLang,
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
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isResolved, setIsResolved] = useState(false);
  const [isSpeaking2x, setIsSpeaking2x] = useState(false);
  const [listeningPhase, setListeningPhase] = useState<ListeningPhase | null>(null);

  // Shuffled options & selections for current question
  const [examOpts, setExamOpts] = useState<ShuffledExamOpt[]>([]);
  const [selectedExamOptIdx, setSelectedExamOptIdx] = useState<number | null>(null);

  const [quizOpts, setQuizOpts] = useState<VocabItem[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);

  const [sbBankTiles, setSbBankTiles] = useState<SbTile[]>([]);
  const [sbAnswerTiles, setSbAnswerTiles] = useState<SbAnswerTile[]>([]);
  const [sbValidation, setSbValidation] = useState<'idle' | 'ok' | 'err'>('idle');

  const [flashRevealed, setFlashRevealed] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  // Timer state (40 minutes exam countdown)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(40 * 60);

  // Drawers, modals & reset confirmation
  const {
    viewMode,
    detectedMode,
    isMobileView,
    isManualOverride,
    toggleViewMode,
    setViewModePreference,
  } = useDeviceViewMode();
  const [mobileHeaderOpen, setMobileHeaderOpen] = useState(false);
  const [desktopHeaderCollapsed, setDesktopHeaderCollapsed] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [grammarModalOpen, setGrammarModalOpen] = useState(false);
  const [flashWritingTarget, setFlashWritingTarget] = useState<WritingTargetItem | null>(null);
  const [lessonsInitialView, setLessonsInitialView] = useState<'map' | 'lesson'>('map');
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
      `${state.score}|${state.streak}|${state.answered}|${state.correct}|${state.masteredIds.length}|${state.errorIds.length}|${Object.keys(state.examAnswers).length}|${Object.keys(state.srsCards).length}|${state.dailyChallenge.totalCompleted}`,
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

  // Level-scoped data banks & specifications (HSK 1 vs HSK 2)
  const activeExamBank = useMemo(() => getExamBankByLevel(state.level), [state.level]);
  const activeListeningGym = useMemo(() => getListeningGymByLevel(state.level), [state.level]);
  const activeVocab = useMemo(
    () => (state.level === 'hsk2' ? HSK2_VOCAB : RAW_VOCAB),
    [state.level]
  );
  const levelSpec = useMemo(() => getLevelExamSpec(state.level), [state.level]);

  const vocabPinyinMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of [...RAW_VOCAB, ...HSK2_VOCAB]) {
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
    (tok: string): string => getTokenPinyin(tok) || vocabPinyinMap.get(tok) || '',
    [vocabPinyinMap]
  );

  const activeListeningFilteredPool = useMemo(() => {
    let list = activeListeningGym.filter((q) => q.difficulty === state.listeningDifficulty);
    if (state.listeningSubPart !== 'all') {
      list = list.filter((q) => q.subPart === state.listeningSubPart);
    }
    return list;
  }, [activeListeningGym, state.listeningDifficulty, state.listeningSubPart]);

  useEffect(() => {
    const nextIds = pickListeningSessionIds(
      activeListeningFilteredPool,
      listeningSessionSize,
      stateRef.current.listeningGymAnswers
    );
    setListeningSessionIds(nextIds);
  }, [activeListeningFilteredPool, listeningSessionSize]);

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

  // Build active pool
  const currentPool: PoolItem[] = useMemo(() => {
    if (
      state.mode === 'challenge' ||
      state.mode === 'lessons' ||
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

    const baseList =
      state.category === 'all'
        ? activeVocab
        : activeVocab.filter((v) => v.category === state.category);
    const list =
      state.mode === 'flash' && state.flashSrsSort
        ? sortVocabBySrsPriority(baseList, state.srsCards)
        : baseList;
    const kind: 'quiz' | 'sentence' | 'flash' | 'pronunciation' =
      state.mode === 'sentence'
        ? 'sentence'
        : state.mode === 'flash'
        ? 'flash'
        : state.mode === 'pronunciation'
        ? 'pronunciation'
        : 'quiz';
    return list.map((v) => ({ ...v, _kind: kind }));
  }, [
    activeExamBank,
    activeListeningGym,
    activeVocab,
    state.mode,
    state.examTrack,
    state.examSection,
    state.examSubPart,
    state.listeningDifficulty,
    state.listeningSubPart,
    state.errorTrackFilter,
    state.errorIds,
    state.errorKinds,
    state.category,
    state.flashSrsSort,
    state.srsCards,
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

  // Reset question UI whenever active item identity, level, or mode changes
  const activeItemKey = currentItem
    ? `${state.level}_${state.screen}_${state.mode}_${currentItem.id}_${safeIndex}`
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
      if (currentItem.visualPrompt?.format === 'image_choice') {
        const mappedChoices = currentItem.visualPrompt.choices.map((c, idx) => ({
          sceneId: c.sceneId,
          zh: c.captionZh,
          py: c.captionPy,
          it: c.captionIt,
          en: c.captionEn,
          isCorrect: c.isCorrect,
          origIdx: idx,
        }));
        setExamOpts(
          currentItem.visualPrompt.layout === 'grid3' ? shuffle(mappedChoices) : mappedChoices
        );
      } else {
        const shuffledOpts = shuffle(
          currentItem.options.map((opt, idx) => ({
            ...opt,
            isCorrect: idx === currentItem.correctIndex,
            origIdx: idx,
          }))
        );
        setExamOpts(shuffledOpts);
      }

      if (currentItem.section === 'listen' && autoAudioRef.current && currentItem.segments) {
        const segs = currentItem.segments;
        const qNum = currentItem.num;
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
    return spec.fullMinutes * 60;
  }, []);

  const switchLevel = useCallback(
    (nextLevel: HskLevel) => {
      if (nextLevel === state.level) return;
      stopAudio(() => setIsSpeaking2x(false));
      setCurrentIndex(0);
      setTimerRunning(false);
      setTimerSeconds(getExamDurationSeconds(nextLevel, state.examSection));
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
                  questionNum: currentItem.num,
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
    (itemId: string, isCorrect: boolean, errType: 'exam' | 'quiz' | 'sentence') => {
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
        const nextExamAnswers =
          errType === 'exam' && !isListeningGymItem
            ? { ...prev.examAnswers, [itemId]: { isCorrect } }
            : prev.examAnswers;
        const nextListeningGymAnswers = isListeningGymItem
          ? { ...prev.listeningGymAnswers, [itemId]: { isCorrect } }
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
        };
      });
    },
    []
  );

  const resolveExamQuestion = useCallback(
    (optIdx: number) => {
      if (isResolved || !currentItem || currentItem._kind !== 'exam') return;
      const chosen = examOpts[optIdx];
      if (!chosen) return;

      setIsResolved(true);
      setSelectedExamOptIdx(optIdx);
      stopAudio(() => setIsSpeaking2x(false));

      const correctIdx = examOpts.findIndex((o) => o.isCorrect);
      const correctOpt = correctIdx >= 0 ? examOpts[correctIdx] : undefined;
      const letters = ['A', 'B', 'C', 'D', 'E'];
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

      updateProgressStats(currentItem.id, chosen.isCorrect, 'exam');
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
      state.language,
      state.level,
      updateProgressStats,
      handleRecordDiagnosticEvent,
    ]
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

      setFeedback({
        isOk: ok,
        title: ok ? 'Risposta corretta!' : `Risposta esatta: ${currentItem.meaning}`,
        subtitle: `${currentItem.hanzi} (${currentItem.pinyin}) = ${currentItem.meaning}`,
        zh: currentItem.exampleHanzi,
        py: currentItem.examplePinyin,
        it: currentItem.exampleIt,
        note: currentItem.trapNote,
      });

      if (state.autoAudio) {
        speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed);
      }
    },
    [
      isResolved,
      currentItem,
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
        ? `Hai costruito: ${fullTargetZh}`
        : `La frase corretta è: ${fullTargetZh}`,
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
      title: `${currentItem.hanzi} — ${currentItem.pinyin}`,
      subtitle: 'Valuta se la conoscevi per aggiornare i progressi.',
      zh: currentItem.exampleHanzi,
      py: currentItem.examplePinyin,
      it: currentItem.exampleIt,
      note: currentItem.trapNote,
    });
    if (state.autoAudio) {
      speakSingleText(currentItem.hanzi, 0.94 * state.audioSpeed);
    }
  }, [currentItem, state.autoAudio, state.audioSpeed]);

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

  const handleExportBackup = useCallback(() => {
    const payload = {
      schemaVersion: 1,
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
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hsk1-master-trainer-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const handleImportBackup = useCallback((rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, message: 'Formato backup non valido.' };
      }
      const isStrArr = (v: unknown): v is string[] =>
        Array.isArray(v) && v.every((x) => typeof x === 'string' && x.length <= 64);

      const validExamAnswers: Record<string, { isCorrect: boolean }> = {};
      if (parsed.examAnswers && typeof parsed.examAnswers === 'object' && !Array.isArray(parsed.examAnswers)) {
        for (const [k, v] of Object.entries(parsed.examAnswers as Record<string, unknown>)) {
          if (k.length <= 32 && v && typeof v === 'object' && typeof (v as { isCorrect?: unknown }).isCorrect === 'boolean') {
            validExamAnswers[k] = { isCorrect: (v as { isCorrect: boolean }).isCorrect };
          }
        }
      }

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

      const dc = parsed.dailyChallenge as Partial<AppState['dailyChallenge']> | undefined;

      setState((prev) => ({
        ...prev,
        score: typeof parsed.score === 'number' && Number.isFinite(parsed.score) ? Math.max(0, Math.round(parsed.score)) : prev.score,
        streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? Math.max(0, Math.round(parsed.streak)) : prev.streak,
        answered: typeof parsed.answered === 'number' && Number.isFinite(parsed.answered) ? Math.max(0, Math.round(parsed.answered)) : prev.answered,
        correct: typeof parsed.correct === 'number' && Number.isFinite(parsed.correct) ? Math.max(0, Math.round(parsed.correct)) : prev.correct,
        masteredIds: isStrArr(parsed.masteredIds) ? parsed.masteredIds : prev.masteredIds,
        errorIds: isStrArr(parsed.errorIds) ? parsed.errorIds : prev.errorIds,
        examAnswers: Object.keys(validExamAnswers).length > 0 ? validExamAnswers : prev.examAnswers,
        srsCards: Object.keys(validSrs).length > 0 ? validSrs : prev.srsCards,
        dailyChallenge:
          dc && typeof dc.dailyStreak === 'number' && typeof dc.totalCompleted === 'number'
            ? {
                dailyStreak: Math.max(0, Math.round(dc.dailyStreak)),
                lastCompletedDate: typeof dc.lastCompletedDate === 'string' ? dc.lastCompletedDate : null,
                totalCompleted: Math.max(0, Math.round(dc.totalCompleted)),
              }
            : prev.dailyChallenge,
      }));
      return { ok: true, message: 'Backup importato e validato con successo!' };
    } catch {
      return { ok: false, message: 'Il file selezionato non è un JSON valido.' };
    }
  }, []);

  const handleResetScope = useCallback(
    (scope: 'srs' | 'exams' | 'all') => {
      setCurrentIndex(0);
      if (scope === 'srs') {
        setState((prev) => ({ ...prev, srsCards: {} }));
      } else if (scope === 'exams') {
        setTimerRunning(false);
        setTimerSeconds(levelSpec.fullMinutes * 60);
        setState((prev) => ({ ...prev, examAnswers: {} }));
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
        state.mode === 'dictation' ||
        state.mode === 'traps' ||
        state.mode === 'writing' ||
        Boolean(flashWritingTarget) ||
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
    state.audioSpeed,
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
      const lPts = Math.round((lOk / Math.max(1, levelSpec.listenCount)) * 100);
      const rPts = Math.round((rOk / Math.max(1, levelSpec.readCount)) * 100);
      const pts = lPts + rPts;
      if (answered.length > 0) {
        startedExams += 1;
        sumExamPts += pts;
        if (pts > bestPts) bestPts = pts;
      }
      return {
        ...tr,
        lOk,
        rOk,
        pts,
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
  }, [activeExamBank, levelSpec.listenCount, levelSpec.readCount, state.examAnswers]);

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
        ? Math.min(100, Math.round((dashboardStats.bestPts / 200) * 100))
        : 0;
    const readinessPct =
      dashboardStats.startedExams > 0
        ? Math.round(vocabPct * 0.45 + examPct * 0.55)
        : Math.round(vocabPct * 0.5);
    return { vocabMasteredCount, vocabTotal: activeVocab.length, vocabPct, examPct, readinessPct };
  }, [activeVocab, dashboardStats.bestPts, dashboardStats.startedExams, state.masteredIds]);

  // Active exam scoreboard metrics (scaled /100 per section for both HSK 1 & HSK 2)
  const trackScoreboard = useMemo(() => {
    const trackQuestions = activeExamBank.filter((q) => q.exam === state.examTrack);
    let listenOk = 0;
    let readOk = 0;
    let answeredInTrack = 0;

    trackQuestions.forEach((q) => {
      const ans = state.examAnswers[q.id];
      if (ans) {
        answeredInTrack += 1;
        if (ans.isCorrect) {
          if (q.section === 'listen') listenOk += 1;
          else readOk += 1;
        }
      }
    });

    const listenPts = Math.round((listenOk / Math.max(1, levelSpec.listenCount)) * 100);
    const readPts = Math.round((readOk / Math.max(1, levelSpec.readCount)) * 100);
    const totalPts = listenPts + readPts;
    const visibleCells =
      state.examSection === 'all'
        ? trackQuestions
        : trackQuestions.filter((q) => q.section === state.examSection);

    return { listenOk, readOk, listenPts, readPts, totalPts, answeredInTrack, visibleCells };
  }, [
    activeExamBank,
    levelSpec.listenCount,
    levelSpec.readCount,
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

  const todayChallengeDone = state.dailyChallenge.lastCompletedDate === getLocalDateKey();

  const progressPct =
    currentPool.length > 0 ? Math.round((completedInPool / currentPool.length) * 100) : 0;

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'it';
  const ui = UI_STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({ ...prev, language: prev.language === 'en' ? 'it' : 'en' }));
  }, []);

  const setLanguage = useCallback((nextLang: AppLanguage) => {
    setState((prev) => ({ ...prev, language: nextLang }));
  }, []);

  const getCategoryLabel = (key: VocabCategoryKey) => getCategoryLabelLocalized(lang, key);

  const blindRevealed = !state.blindMode || isResolved;
  const pinyinVisible = state.showPinyin || isResolved;

  return (
    <div
      className={`min-h-screen flex flex-col ${isMobileView ? 'view-mobile' : 'view-desktop'}`}
      data-view-mode={viewMode}
    >
      {/* PERSISTENT CLEAN HEADER */}
      <header className="app-header">
        {isMobileView ? (
          /* ULTRA-SLIM COLLAPSIBLE DROPDOWN MAIN BAR ("A TENDINA") ON MOBILE */
          <div className="mobile-dropdown-shell">
            <div className="app-container mobile-header-slim">
              <div className="flex items-center gap-1.5 min-w-0">
                {state.screen === 'training' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileHeaderOpen(false);
                      openDashboard();
                    }}
                    className="mobile-slim-back"
                    title={ui.backHomeTitle}
                    aria-label={ui.backHomeTitle}
                  >
                    ←
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileHeaderOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 min-w-0 bg-transparent border-0 p-0 cursor-pointer text-left"
                >
                  <span className="mobile-mini-badge">汉语</span>
                  <span className="text-xs font-extrabold text-[var(--ink)] truncate">
                    {levelSpec.label}
                  </span>
                  {state.screen === 'training' && (
                    <span className="text-[11px] font-bold text-[var(--hsk-red)] tabular-nums">
                      · {formatTime(timerSeconds)}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileHeaderOpen((prev) => !prev)}
                  className={`mobile-dropdown-toggle ${mobileHeaderOpen ? 'open' : ''}`}
                  aria-expanded={mobileHeaderOpen}
                  aria-label={
                    mobileHeaderOpen
                      ? lang === 'en'
                        ? 'Collapse main bar'
                        : 'Chiudi barra principale'
                      : lang === 'en'
                      ? 'Expand main bar'
                      : 'Apri barra principale'
                  }
                >
                  <span>
                    {mobileHeaderOpen
                      ? lang === 'en'
                        ? 'Close'
                        : 'Chiudi'
                      : lang === 'en'
                      ? 'Menu'
                      : 'Barra'}
                  </span>
                  {mobileHeaderOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>

            {mobileHeaderOpen && (
              <>
                <div
                  className="mobile-dropdown-backdrop"
                  onClick={() => setMobileHeaderOpen(false)}
                />
                <div className="mobile-dropdown-panel">
                  <div className="app-container py-3 flex flex-col gap-3">
                    {/* Row 1: Brand/Home + HSK 1 | HSK 2 Switcher */}
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileHeaderOpen(false);
                          openDashboard();
                        }}
                        className="brand mobile-brand"
                        title={ui.backHomeTitle}
                      >
                        <div className="brand-badge mobile-brand-badge">
                          <span>汉语</span>
                          <span>{levelSpec.label}</span>
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-extrabold text-[var(--ink)] leading-tight">
                            HSK Master Trainer
                          </div>
                          <div className="text-[10px] font-semibold text-[var(--muted)]">
                            {lang === 'en' ? 'Tap for Dashboard' : 'Tocca per Home'}
                          </div>
                        </div>
                      </button>

                      <div
                        role="group"
                        aria-label={lang === 'en' ? 'Select HSK Level' : 'Seleziona livello HSK'}
                        className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-0.5 shrink-0"
                      >
                        {(['hsk1', 'hsk2'] as HskLevel[]).map((lvl) => {
                          const active = state.level === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => switchLevel(lvl)}
                              className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[var(--hsk-red)] text-white shadow-xs'
                                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {lvl === 'hsk1' ? 'HSK 1' : 'HSK 2'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Row 2: Training Quick Mode Switcher & Study Controls (only when in training) */}
                    {state.screen === 'training' && (
                      <div className="pt-2.5 border-t border-[var(--border)]/70 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--muted)] tabular-nums">
                          <span>
                            {lang === 'en' ? 'Training Mode' : 'Sezione Allenamento'}
                          </span>
                          <span className="text-[var(--ink)]">
                            {ui.points}: {state.score} ·{' '}
                            <span className="text-[var(--hsk-red)]">{formatTime(timerSeconds)}</span>
                          </span>
                        </div>
                        <div className="quick-switch-row">
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('listening_gym');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${
                              state.mode === 'listening_gym' ? 'active-teal' : ''
                            }`}
                          >
                            🎧 {lang === 'en' ? 'Listening Gym' : 'Palestra Ascolto'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('exam', { examSection: 'listen' });
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${
                              state.mode === 'exam' && state.examSection === 'listen' ? 'active' : ''
                            }`}
                          >
                            {ui.navAudio}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('exam', { examSection: 'read' });
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${
                              state.mode === 'exam' && state.examSection === 'read' ? 'active' : ''
                            }`}
                          >
                            {ui.navRead}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('exam', { examSection: 'all' });
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${
                              state.mode === 'exam' && state.examSection === 'all' ? 'active' : ''
                            }`}
                          >
                            {ui.navFull}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('quiz');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'quiz' ? 'active-teal' : ''}`}
                          >
                            {ui.navQuiz}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('sentence');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'sentence' ? 'active-teal' : ''}`}
                          >
                            {ui.navSentence}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('flash');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'flash' ? 'active-teal' : ''}`}
                          >
                            {ui.navFlash}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('dictation');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'dictation' ? 'active-teal' : ''}`}
                          >
                            ✍️ {lang === 'en' ? 'Dictation' : 'Dettato'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('traps');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'traps' ? 'active-teal' : ''}`}
                          >
                            ⚖️ {lang === 'en' ? 'Trap Pairs' : 'Coppie Trappola'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('writing');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'writing' ? 'active-teal' : ''}`}
                          >
                            🖌️ {lang === 'en' ? 'Writing' : 'Scrittura'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('pronunciation');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${
                              state.mode === 'pronunciation' ? 'active-teal' : ''
                            }`}
                          >
                            {IS_FREE_OPEN_MODE || isPro ? `🎤 ${ui.navPron}` : `🔒 ${ui.navPron}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('challenge');
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'challenge' ? 'active' : ''}`}
                          >
                            {IS_FREE_OPEN_MODE || isPro
                              ? `⚡ ${ui.navChallenge}`
                              : `🔒 ${ui.navChallenge}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              launchActivity('errors', { errorTrackFilter: 'all' });
                              setMobileHeaderOpen(false);
                            }}
                            className={`qswitch-btn ${state.mode === 'errors' ? 'active' : ''}`}
                          >
                            {ui.navErrors} ({levelErrorIds.length})
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <div
                            role="group"
                            aria-label={lang === 'en' ? 'Audio speed' : 'Velocità audio'}
                            className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] p-0.5"
                          >
                            {([0.8, 1, 1.15] as AudioSpeed[]).map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setAudioSpeed(spd)}
                                className={`min-h-[34px] px-2 py-1 rounded-md text-[11px] font-extrabold tabular-nums transition cursor-pointer ${
                                  state.audioSpeed === spd
                                    ? 'bg-[var(--slate-teal)] text-white'
                                    : 'text-[var(--muted)]'
                                }`}
                              >
                                {spd === 1 ? '1.0x' : `${spd}x`}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setState((prev) => ({ ...prev, showPinyin: !prev.showPinyin }))
                            }
                            className={`toggle-btn ${!state.showPinyin ? 'active-red' : 'active-teal'}`}
                          >
                            <span>
                              {state.showPinyin
                                ? 'Pinyin ON'
                                : lang === 'en'
                                ? 'Hanzi Only'
                                : 'Solo Hanzi'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setState((prev) => ({ ...prev, blindMode: !prev.blindMode }))
                            }
                            className={`toggle-btn ${state.blindMode ? 'active-red' : ''}`}
                          >
                            <span>{state.blindMode ? ui.blindOn : ui.blindOff}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setState((prev) => ({ ...prev, toneColors: !prev.toneColors }))
                            }
                            className={`toggle-btn ${state.toneColors ? 'active-teal' : ''}`}
                          >
                            <span>{state.toneColors ? ui.tonesOn : ui.tonesOff}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Row 3: Display Mode Switcher (Auto / Mobile / PC) */}
                    <div className="pt-2.5 border-t border-[var(--border)]/70">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                        {lang === 'en' ? 'Display Mode' : 'Modalità Visualizzazione'}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewModePreference('auto')}
                          className={`min-h-[38px] rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                            !isManualOverride
                              ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                              : 'bg-[var(--bg-cream)] text-[var(--ink)] border-[var(--border)]'
                          }`}
                        >
                          Auto ({detectedMode === 'mobile' ? 'Tel' : 'PC'})
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewModePreference('mobile')}
                          className={`min-h-[38px] rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                            isManualOverride && isMobileView
                              ? 'bg-[var(--hsk-red)] text-white border-[var(--hsk-red)]'
                              : 'bg-[var(--bg-cream)] text-[var(--ink)] border-[var(--border)]'
                          }`}
                        >
                          <Smartphone size={13} />
                          <span>Mobile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileHeaderOpen(false);
                            setViewModePreference('desktop');
                          }}
                          className={`min-h-[38px] rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                            isManualOverride && !isMobileView
                              ? 'bg-[var(--slate-teal)] text-white border-[var(--slate-teal)]'
                              : 'bg-[var(--bg-cream)] text-[var(--ink)] border-[var(--border)]'
                          }`}
                        >
                          <Monitor size={13} />
                          <span>PC</span>
                        </button>
                      </div>
                    </div>

                    {/* Row 4: Utilities (Rules, IT/EN, Settings) */}
                    <div
                      className={`pt-2.5 border-t border-[var(--border)]/70 grid gap-1.5 ${
                        IS_FREE_OPEN_MODE ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setMobileHeaderOpen(false);
                          setGrammarModalOpen(true);
                        }}
                        className="toggle-btn justify-center"
                      >
                        <span>📘</span>
                        <span>{lang === 'en' ? 'Rules' : 'Regole'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleLanguage}
                        className="toggle-btn justify-center"
                      >
                        <span className={lang === 'it' ? 'text-[var(--hsk-red)]' : 'opacity-45'}>
                          IT
                        </span>
                        <span className="opacity-35">/</span>
                        <span className={lang === 'en' ? 'text-[var(--hsk-red)]' : 'opacity-45'}>
                          EN
                        </span>
                      </button>

                      {!IS_FREE_OPEN_MODE && (
                        <button
                          type="button"
                          onClick={() => {
                            setMobileHeaderOpen(false);
                            if (isPro) {
                              setSettingsOpen(true);
                            } else {
                              openPaywall('exam_prova2_5');
                            }
                          }}
                          className={`toggle-btn justify-center ${
                            isPro ? 'active-gold' : waitlistUnlocked ? 'active-teal' : 'active-red'
                          }`}
                        >
                          <span>{isPro ? '👑' : waitlistUnlocked ? '✓' : '👑'}</span>
                          <span>
                            {isPro
                              ? 'PRO'
                              : waitlistUnlocked
                              ? lang === 'en'
                                ? '10 Free'
                                : '10 Gratis'
                              : lang === 'en'
                              ? 'Free 10 Tests'
                              : 'Sblocca 10'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setMobileHeaderOpen(false);
                          setSettingsOpen(true);
                        }}
                        className="toggle-btn justify-center"
                      >
                        <span>⚙️</span>
                        <span>{ui.settings}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileHeaderOpen(false)}
                      className="w-full min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] text-xs font-extrabold text-[var(--muted)] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ChevronUp size={14} />
                      <span>{lang === 'en' ? 'Collapse bar' : 'Riduci barra'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : desktopHeaderCollapsed ? (
          /* COLLAPSED DESKTOP HEADER STRIP (reclaims vertical space in PC mode too) */
          <div className="app-container mobile-header-slim">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={openDashboard}
                className="flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer"
                title={ui.backHomeTitle}
              >
                <span className="mobile-mini-badge">汉语</span>
                <span className="text-xs font-extrabold text-[var(--ink)]">
                  HSK Master Trainer · {levelSpec.label}
                </span>
              </button>
              {state.screen === 'training' && (
                <span className="text-xs font-bold text-[var(--hsk-red)] tabular-nums">
                  · {formatTime(timerSeconds)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleViewMode}
                className="mobile-dropdown-toggle"
                title={
                  lang === 'en'
                    ? 'Switch manually to Mobile view'
                    : 'Passa manualmente alla vista Mobile'
                }
              >
                <Smartphone size={13} />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setDesktopHeaderCollapsed(false)}
                className="mobile-dropdown-toggle"
                aria-expanded={false}
              >
                <span>{lang === 'en' ? 'Expand bar' : 'Apri barra'}</span>
                <ChevronDown size={14} />
              </button>
            </div>
          </div>
        ) : (
          /* FULL DESKTOP HEADER */
          <div className="app-container py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 flex-wrap">
              <button
                type="button"
                onClick={openDashboard}
                className="brand"
                title={ui.backHomeTitle}
              >
                <div className="brand-badge">
                  <span>汉语</span>
                  <span>{levelSpec.label}</span>
                </div>
                <div className="brand-title">
                  <h1>HSK Master Trainer</h1>
                  <p>
                    {lang === 'en'
                      ? 'HSK 1 & 2 · Official-Style Study'
                      : 'HSK 1 & 2 · Esami e Lessico'}
                  </p>
                </div>
              </button>

              {/* PERSISTENT HSK 1 | HSK 2 LEVEL SWITCHER */}
              <div
                role="group"
                aria-label={lang === 'en' ? 'Select HSK Level' : 'Seleziona livello HSK'}
                className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-1"
              >
                {(['hsk1', 'hsk2'] as HskLevel[]).map((lvl) => {
                  const active = state.level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => switchLevel(lvl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[var(--hsk-red)] text-white shadow-xs'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {lvl === 'hsk1' ? 'HSK 1' : 'HSK 2'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {state.screen === 'training' && (
                <>
                  <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[var(--bg-cream)] border border-[var(--border)] text-xs font-bold text-[var(--ink)] tabular-nums">
                    <span>
                      <span className="text-[var(--muted)] font-semibold mr-1">{ui.points}</span>
                      {state.score}
                    </span>
                    <span className="text-[var(--border)]">·</span>
                    <span className="text-[var(--hsk-red)]">{formatTime(timerSeconds)}</span>
                  </div>

                  {/* Audio Speed Selector (0.8x / 1.0x / 1.15x) */}
                  <div
                    role="group"
                    aria-label={lang === 'en' ? 'Audio speed' : 'Velocità audio'}
                    className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] p-0.5"
                  >
                    {([0.8, 1, 1.15] as AudioSpeed[]).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setAudioSpeed(spd)}
                        className={`px-2 py-1 rounded-md text-[11px] font-extrabold tabular-nums transition cursor-pointer ${
                          state.audioSpeed === spd
                            ? 'bg-[var(--slate-teal)] text-white'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                        title={lang === 'en' ? `Audio speed ${spd}x` : `Velocità audio ${spd}x`}
                      >
                        {spd === 1 ? '1.0x' : `${spd}x`}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, showPinyin: !prev.showPinyin }))}
                    className={`toggle-btn ${!state.showPinyin ? 'active-red' : 'active-teal'}`}
                    title={
                      lang === 'en'
                        ? 'Toggle Pinyin visibility (Hanzi-only challenge)'
                        : 'Attiva/disattiva Pinyin (modalità Solo Hanzi)'
                    }
                  >
                    <span>
                      {state.showPinyin
                        ? 'Pinyin ON'
                        : lang === 'en'
                        ? 'Hanzi Only'
                        : 'Solo Hanzi'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, blindMode: !prev.blindMode }))}
                    className={`toggle-btn ${state.blindMode ? 'active-red' : ''}`}
                  >
                    <span>{state.blindMode ? ui.blindOn : ui.blindOff}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, toneColors: !prev.toneColors }))}
                    className={`toggle-btn ${state.toneColors ? 'active-teal' : ''}`}
                  >
                    <span>{state.toneColors ? ui.tonesOn : ui.tonesOff}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setGrammarModalOpen(true)}
                className="toggle-btn"
                title={ui.goldenRulesTitle}
              >
                <span>📘</span>
                <span>{lang === 'en' ? 'Rules' : 'Regole'}</span>
              </button>

              <button
                type="button"
                onClick={toggleLanguage}
                className="toggle-btn"
                title={
                  lang === 'it'
                    ? 'Cambia lingua interfaccia in English'
                    : 'Switch interface language to Italiano'
                }
                aria-label={
                  lang === 'it' ? 'Cambia lingua in English' : 'Switch language to Italiano'
                }
              >
                <span className={lang === 'it' ? 'text-[var(--hsk-red)]' : 'opacity-45'}>IT</span>
                <span className="opacity-35">/</span>
                <span className={lang === 'en' ? 'text-[var(--hsk-red)]' : 'opacity-45'}>EN</span>
              </button>

              {/* MANUAL MODE SWITCHER BUTTON (PC -> Mobile) */}
              <button
                type="button"
                onClick={toggleViewMode}
                className="toggle-btn"
                title={
                  lang === 'en'
                    ? 'Switch manually to Mobile view'
                    : 'Passa manualmente alla vista Mobile'
                }
                aria-label={
                  lang === 'en' ? 'Switch to Mobile view' : 'Passa a modalità Mobile'
                }
              >
                <Smartphone size={14} />
                <span>Mobile</span>
              </button>

              {!IS_FREE_OPEN_MODE && (
                <button
                  type="button"
                  onClick={() => (isPro ? setSettingsOpen(true) : openPaywall('exam_prova2_5'))}
                  className={`toggle-btn ${
                    isPro ? 'active-gold' : waitlistUnlocked ? 'active-teal' : 'active-red'
                  }`}
                  title={
                    isPro
                      ? ui.proActive
                      : waitlistUnlocked
                      ? lang === 'en'
                        ? 'All 10 tests unlocked via Waitlist'
                        : 'Tutte le 10 Prove sbloccate gratis'
                      : IS_WAITLIST_LAUNCH
                      ? ui.proWaitlist
                      : ui.upgradePro
                  }
                >
                  <span>{isPro ? '👑' : waitlistUnlocked ? '✓' : '👑'}</span>
                  <span>
                    {isPro
                      ? 'PRO'
                      : waitlistUnlocked
                      ? lang === 'en'
                        ? '10 Tests Free'
                        : '10 Prove Gratis'
                      : IS_WAITLIST_LAUNCH
                      ? lang === 'en'
                        ? 'Free 10 Tests'
                        : 'Sblocca 10 Prove'
                      : ui.upgradePro}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="toggle-btn"
                title={ui.settings}
                aria-label={ui.settings}
              >
                <span>⚙️</span>
              </button>

              <button
                type="button"
                onClick={() => setDesktopHeaderCollapsed(true)}
                className="toggle-btn"
                title={lang === 'en' ? 'Collapse top bar' : 'Riduci barra principale'}
                aria-label={lang === 'en' ? 'Collapse top bar' : 'Riduci barra principale'}
              >
                <ChevronUp size={14} />
                <span>{lang === 'en' ? 'Hide' : 'Riduci'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="app-container app-main">
        {/* ====================================================================
            1. CLEAN HOME DASHBOARD (READINESS STRIP + 2 PILLARS)
            ==================================================================== */}
        {state.screen === 'dashboard' ? (
          <div className={isMobileView ? 'flex flex-col gap-3.5' : 'flex flex-col gap-5'}>
            {/* COMPACT HERO & EXAM READINESS STRIP */}
            <section
              className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs ${
                isMobileView ? 'p-4' : 'p-5 sm:p-6'
              }`}
            >
              <div
                className={
                  isMobileView
                    ? 'flex flex-col gap-3.5'
                    : 'flex flex-col md:flex-row md:items-center md:justify-between gap-4'
                }
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--hsk-red)]">
                    {lang === 'en' ? 'Active Study Path' : 'Percorso Attivo'}
                  </div>
                  <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                    {state.level === 'hsk2'
                      ? lang === 'en'
                        ? 'HSK 2 · Elementary Mandarin'
                        : 'HSK 2 · Livello Elementare'
                      : lang === 'en'
                      ? 'HSK 1 · Foundation Mandarin'
                      : 'HSK 1 · Livello Base'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] tabular-nums">
                    {lang === 'en'
                      ? `5 simulations · ${levelSpec.totalQuestions} questions (${levelSpec.listenCount} audio + ${levelSpec.readCount} reading) · ${activeVocab.length} words · Pass ${levelSpec.passScore}/200`
                      : `5 simulazioni · ${levelSpec.totalQuestions} quesiti (${levelSpec.listenCount} ascolto + ${levelSpec.readCount} lettura) · ${activeVocab.length} vocaboli · Soglia ${levelSpec.passScore}/200`}
                  </p>
                </div>

                <div
                  className={
                    isMobileView
                      ? 'grid grid-cols-1 gap-2 w-full'
                      : 'flex flex-wrap items-center gap-2.5 shrink-0'
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      launchActivity('exam', {
                        examTrack: canAccessTrack(
                          isPro ? 'pro' : 'free',
                          state.examTrack,
                          waitlistUnlocked,
                          state.level
                        )
                          ? state.examTrack
                          : 'prova1',
                        examSection: 'all',
                      })
                    }
                    className={`rounded-xl bg-[var(--hsk-red)] text-white text-sm font-extrabold hover:bg-[var(--hsk-red-dark)] transition cursor-pointer shadow-xs ${
                      isMobileView ? 'w-full min-h-[48px] px-4 py-3 text-center' : 'px-4 py-2.5'
                    }`}
                  >
                    {dashboardStats.totalExamAnswered > 0
                      ? lang === 'en'
                        ? `Resume ${levelSpec.label} Exam →`
                        : `Riprendi Esame ${levelSpec.label} →`
                      : lang === 'en'
                      ? `Start ${levelSpec.label} Test 1 →`
                      : `Inizia Prova 1 ${levelSpec.label} →`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlacementModalOpen(true)}
                    className={`rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] text-xs sm:text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer ${
                      isMobileView ? 'w-full min-h-[44px] px-3.5 py-2.5 text-center' : 'px-3.5 py-2.5'
                    }`}
                  >
                    {lang === 'en' ? '2-Min Level Check' : 'Test di Livello (2 min)'}
                  </button>
                </div>
              </div>

              {/* Readiness Progress Bar + Quiet Telemetry */}
              <div className="mt-5 pt-4 border-t border-[var(--border)]/70">
                <div className="flex items-center justify-between gap-3 text-xs font-extrabold">
                  <span className="text-[var(--ink)]">
                    {lang === 'en'
                      ? `${levelSpec.label} Exam Readiness`
                      : `Prontezza esame ${levelSpec.label}`}
                  </span>
                  <span className="text-[var(--slate-teal-dark)] tabular-nums">
                    {readinessStats.readinessPct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(readinessStats.readinessPct, 2)}%`,
                      backgroundColor:
                        readinessStats.readinessPct >= 60
                          ? 'var(--forest-green)'
                          : 'var(--slate-teal)',
                    }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[var(--muted)] tabular-nums">
                  <span>
                    {lang === 'en'
                      ? `Vocab mastered: ${readinessStats.vocabMasteredCount}/${readinessStats.vocabTotal} · Exam questions: ${dashboardStats.totalExamAnswered}/${dashboardStats.totalExamPossible} · Best score: ${dashboardStats.bestPts}/200`
                      : `Vocaboli appresi: ${readinessStats.vocabMasteredCount}/${readinessStats.vocabTotal} · Quesiti svolti: ${dashboardStats.totalExamAnswered}/${dashboardStats.totalExamPossible} · Miglior punteggio: ${dashboardStats.bestPts}/200`}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 font-extrabold">
                    {srsDueInfo.dueCount > 0 && (
                      <button
                        type="button"
                        onClick={() => launchActivity('flash')}
                        className="text-[var(--slate-teal-dark)] hover:underline cursor-pointer"
                      >
                        {lang === 'en'
                          ? `${srsDueInfo.dueCount} SRS cards due today →`
                          : `${srsDueInfo.dueCount} carte SRS oggi →`}
                      </button>
                    )}
                    {levelErrorIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => launchActivity('errors', { errorTrackFilter: 'all' })}
                        className="text-[var(--hsk-red)] hover:underline cursor-pointer"
                      >
                        {lang === 'en'
                          ? `Review ${levelErrorIds.length} mistakes →`
                          : `Rivedi ${levelErrorIds.length} errori →`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ADAPTIVE DAILY STUDY PLAN (5 / 10 / 20 MIN) */}
            <DailyStudyPlanCard
              level={state.level}
              lang={lang}
              minutes={state.dailyPlanMinutes || 10}
              completedLessonIds={state.completedLessonIds}
              dueFlashCount={srsDueInfo.dueCount}
              errorCount={levelErrorIds.length}
              todayLog={ensureTodayLog(state.dailyActivityLog)}
              isMobileView={isMobileView}
              toneColors={state.toneColors}
              diagnosticReport={dashboardDiagnosticReport}
              focusedReviewCount={dashboardFocusedReviewCount}
              onChangeMinutes={handleChangeDailyPlanMinutes}
              onLaunchNextLesson={(lessonId) => openLessonsSection('lesson', lessonId)}
              onLaunchListening={() => launchActivity('listening_gym')}
              onLaunchDictation={() => launchActivity('dictation')}
              onLaunchTraps={() => launchActivity('traps')}
              onLaunchWriting={() => launchActivity('writing')}
              onLaunchFlash={() => launchActivity('flash')}
              onLaunchFocusedReview={() => launchFocusedReview()}
            />

            {/* DEDICATED LESSONS SECTION (FULL 15-LESSON COURSE FOR BOTH HSK 1 & HSK 2) */}
            <section
              className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs ${
                isMobileView ? 'p-4' : 'p-5 sm:p-6'
              }`}
            >
              {(() => {
                const levelLessons = getLessonsByLevel(state.level);
                const levelModules = getLessonModulesByLevel(state.level);
                const completedSet = new Set(state.completedLessonIds);
                const completedCount = levelLessons.filter((l) => completedSet.has(l.id)).length;
                const totalLessons = levelLessons.length;
                const lessonsPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);
                const nextLesson =
                  levelLessons.find((l) => !completedSet.has(l.id)) || levelLessons[0];
                return (
                  <>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--hsk-red)]">
                          {lang === 'en'
                            ? `Guided Course · ${levelSpec.label} Interactive Lessons`
                            : `Corso Guidato · Sezione Lezioni ${levelSpec.label}`}
                        </div>
                        <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)] flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-[var(--hsk-red)] shrink-0" />
                          <span>
                            {lang === 'en'
                              ? `${levelSpec.label} Lessons · Rules, Audio & Dialogues`
                              : `Lezioni ${levelSpec.label} · Regole, Audio e Dialoghi`}
                          </span>
                        </h3>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {lang === 'en'
                            ? '15 step-by-step lessons in 5 modules with visual grammar blocks, 2-voice dialogues, Tianzige character writing, and mini-quizzes.'
                            : '15 lezioni progressive in 5 moduli con schemi grammaticali visivi, dialoghi a 2 voci, scrittura caratteri Tianzige e verifiche lampo.'}
                        </p>
                      </div>

                      <div
                        className={
                          isMobileView
                            ? 'grid grid-cols-1 gap-2 w-full'
                            : 'flex flex-wrap items-center gap-2 shrink-0'
                        }
                      >
                        <button
                          type="button"
                          onClick={() => openLessonsSection('lesson', nextLesson.id)}
                          className={`rounded-xl bg-[var(--hsk-red)] text-white text-xs sm:text-sm font-extrabold hover:bg-[var(--hsk-red-dark)] transition cursor-pointer whitespace-nowrap ${
                            isMobileView ? 'w-full min-h-[44px] px-4 py-2.5' : 'px-4 py-2.5'
                          }`}
                        >
                          {completedCount === 0
                            ? lang === 'en'
                              ? 'Start Lesson 1 →'
                              : 'Inizia Lezione 1 →'
                            : completedCount >= totalLessons
                            ? lang === 'en'
                              ? 'Review Course →'
                              : 'Ripassa il Corso →'
                            : lang === 'en'
                            ? `Continue Lesson ${nextLesson.number} →`
                            : `Continua Lezione ${nextLesson.number} →`}
                        </button>
                        <button
                          type="button"
                          onClick={() => openLessonsSection('map')}
                          className={`rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] text-xs sm:text-sm font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] transition cursor-pointer whitespace-nowrap ${
                            isMobileView ? 'w-full min-h-[42px] px-3.5 py-2' : 'px-3.5 py-2.5'
                          }`}
                        >
                          {lang === 'en' ? 'All 15 Lessons' : 'Tutte le 15 Lezioni'}
                        </button>
                      </div>
                    </div>

                    {/* Progress + 5 Clickable Modules */}
                    <div className="mt-4 pt-3.5 border-t border-[var(--border)]/70">
                      <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                        <span className="text-[var(--muted)]">
                          {lang === 'en' ? '5 Thematic Modules' : '5 Moduli Tematici'}
                        </span>
                        <span className="text-[var(--forest-green)] tabular-nums">
                          {completedCount}/{totalLessons}{' '}
                          {lang === 'en' ? 'completed' : 'completate'} ({lessonsPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-sand)] overflow-hidden mb-3">
                        <div
                          className="h-full rounded-full bg-[var(--forest-green)] transition-all duration-300"
                          style={{ width: `${Math.max(lessonsPct, 2)}%` }}
                        />
                      </div>

                      <div
                        className={`grid gap-2.5 ${
                          isMobileView ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                        }`}
                      >
                        {levelModules.map((mod) => {
                          const doneInMod = mod.lessonIds.filter((id) =>
                            completedSet.has(id)
                          ).length;
                          const targetId =
                            mod.lessonIds.find((id) => !completedSet.has(id)) ||
                            mod.lessonIds[0];
                          const allDone = doneInMod === mod.lessonIds.length;
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onClick={() => openLessonsSection('lesson', targetId)}
                              className={`rounded-xl border p-3 text-left transition cursor-pointer flex flex-col justify-between gap-1.5 hover:shadow-xs ${
                                allDone
                                  ? 'border-[#86EFAC] bg-[var(--forest-green-light)]/50'
                                  : 'border-[var(--border)] bg-[var(--bg-cream)]/60 hover:bg-white hover:border-[var(--hsk-red)]'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between text-[11px] font-extrabold tabular-nums">
                                  <span className="text-[var(--hsk-red)]">
                                    {lang === 'en' ? `Mod. ${mod.number}` : `Modulo ${mod.number}`}
                                  </span>
                                  <span
                                    className={
                                      allDone ? 'text-[var(--forest-green)]' : 'text-[var(--muted)]'
                                    }
                                  >
                                    {doneInMod}/3 {allDone ? '✓' : ''}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-xs font-extrabold text-[var(--ink)] leading-snug">
                                  {lang === 'en' ? mod.titleEn : mod.titleIt}
                                </div>
                              </div>
                              <div className="text-[11px] font-bold text-[var(--slate-teal-dark)]">
                                {lang === 'en'
                                  ? `L${(mod.number - 1) * 3 + 1}–L${mod.number * 3} →`
                                  : `Lez. ${(mod.number - 1) * 3 + 1}–${mod.number * 3} →`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </section>

            {/* NEW INTERACTIVE LABS: DICTATION, TRAP PAIRS & TIANZIGE WRITING */}
            <section
              className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs ${
                isMobileView ? 'p-4' : 'p-5 sm:p-6'
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                    {lang === 'en'
                      ? `Interactive Skill Labs · ${levelSpec.label}`
                      : `Laboratori Interattivi · ${levelSpec.label}`}
                  </div>
                  <h3 className="mt-0.5 text-lg font-extrabold text-[var(--ink)]">
                    {lang === 'en'
                      ? 'Dictation, Trap Pairs & Tianzige Writing'
                      : 'Dettato Audio, Coppie Trappola & Scrittura Caratteri'}
                  </h3>
                </div>
              </div>

              <div
                className={`grid gap-3 ${
                  isMobileView ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                }`}
              >
                <button
                  type="button"
                  onClick={() => launchActivity('dictation')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 text-left hover:bg-white hover:border-[var(--slate-teal)] transition cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                      ✍️ {lang === 'en' ? '2 Modes · Pinyin ON/OFF' : '2 Modalità · Pinyin ON/OFF'}
                    </div>
                    <div className="mt-1 text-base font-extrabold text-[var(--ink)]">
                      {lang === 'en' ? 'Audio Dictation' : 'Dettato Audio con Pinyin'}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)] m-0 leading-relaxed">
                      {lang === 'en'
                        ? 'Listen and rebuild sentences with clickable word tiles or test exact Pinyin & tone marks.'
                        : 'Ascolta e ricomponi le frasi con tessere cliccabili oppure affronta la sfida su Pinyin e toni.'}
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)]">
                    {lang === 'en' ? 'Start Dictation →' : 'Avvia Dettato →'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => launchActivity('traps')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 text-left hover:bg-white hover:border-[var(--hsk-red)] transition cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--hsk-red)]">
                      ⚖️ {lang === 'en' ? '12 Minimal Pairs + Ear Quiz' : '12 Coppie + Quiz Orecchio'}
                    </div>
                    <div className="mt-1 text-base font-extrabold text-[var(--ink)]">
                      {lang === 'en' ? 'False Friends & Trap Pairs' : 'Falsi Amici & Coppie Trappola'}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)] m-0 leading-relaxed">
                      {lang === 'en'
                        ? 'Compare 买/卖, 哪儿/那儿, 就/才, 了/过 side by side with A/B audio and ear drills.'
                        : 'Confronta audio A vs B su 买/卖, 哪儿/那儿, 就/才, 了/过 e allena l’orecchio sulle trappole tipiche.'}
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-[var(--hsk-red)]">
                    {lang === 'en' ? 'Open Trap Lab →' : 'Apri Coppie Trappola →'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => launchActivity('writing')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 text-left hover:bg-white hover:border-[var(--ink)] transition cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--ink)] tabular-nums">
                      🖌️ {(state.practicedChars || []).length}{' '}
                      {lang === 'en' ? 'chars practiced' : 'caratteri praticati'}
                    </div>
                    <div className="mt-1 text-base font-extrabold text-[var(--ink)]">
                      {lang === 'en' ? 'Tianzige Writing Studio' : 'Scrittura Caratteri (Tianzige)'}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)] m-0 leading-relaxed">
                      {lang === 'en'
                        ? 'Animated stroke order, ghost tracing guide, and real stroke verification on traditional 田字格 paper.'
                        : 'Griglia 田字格 con animazione ordine tratti, carattere fantasma ON/OFF e verifica guidata.'}
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-[var(--ink)]">
                    {lang === 'en' ? 'Open Writing Studio →' : 'Apri Laboratorio Scrittura →'}
                  </div>
                </button>
              </div>
            </section>

            {/* NEW: PALESTRA SOLO ASCOLTO (60 ESERCIZI PER LIVELLO: FACILE / MEDIO / DIFFICILE) */}
            <section
              className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs ${
                isMobileView ? 'p-4' : 'p-5 sm:p-6'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                    {lang === 'en'
                      ? `Dedicated Audio Lab · ${levelSpec.label}`
                      : `Nuovo · Palestra Solo Ascolto ${levelSpec.label}`}
                  </div>
                  <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                    🎧{' '}
                    {lang === 'en'
                      ? 'Listening Gym · 3 Difficulty Levels'
                      : 'Allenamento Solo Ascolto · 3 Livelli di Difficoltà'}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {lang === 'en'
                      ? `${listeningGymStats.totalPossibleAll} listening drills per HSK level (90 Easy, 50 Medium, 25 Hard) across all 4 official exam formats (L1–L4), playable in 10, 20, or full-set sessions.`
                      : `${listeningGymStats.totalPossibleAll} esercizi di ascolto per livello (90 Facili, 50 Medi, 25 Difficili) in tutti e 4 i formati d’esame (L1–L4), in sessioni da 10, 20 o set completo.`}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[var(--slate-teal-dark)] tabular-nums">
                  {listeningGymStats.totalAnsweredAll}/{listeningGymStats.totalPossibleAll}{' '}
                  {lang === 'en' ? 'completed' : 'svolti'}
                </span>
              </div>

              <div
                className={`mt-4 grid gap-3 ${
                  isMobileView ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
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
                    className="rounded-xl border p-3.5 text-left transition hover:shadow-sm cursor-pointer flex flex-col justify-between gap-2"
                    style={{
                      backgroundColor: tier.accentBg,
                      borderColor: tier.accentBorder,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-sm font-extrabold"
                          style={{ color: tier.badgeColor }}
                        >
                          {tier.key === 'easy'
                            ? '🟢'
                            : tier.key === 'medium'
                            ? '🟡'
                            : '🔴'}{' '}
                          {lang === 'en' ? tier.labelEn : tier.labelIt}
                        </span>
                        <span className="text-[11px] font-extrabold text-[var(--ink)] tabular-nums">
                          {tier.speedLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink)]/80 leading-snug">
                        {lang === 'en' ? tier.shortDescEn : tier.shortDescIt}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-black/10 flex items-center justify-between text-xs font-extrabold tabular-nums">
                      <span className="text-[var(--ink)]">
                        {tier.answeredCount}/{tier.total}{' '}
                        {lang === 'en' ? 'done' : 'svolti'}
                        {tier.answeredCount > 0 ? ` · ${tier.accuracyPct}%` : ''}
                      </span>
                      <span style={{ color: tier.badgeColor }}>
                        {lang === 'en' ? 'Start →' : 'Inizia →'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* TWO DOMINANT PILLAR CARDS */}
            <div
              className={
                isMobileView
                  ? 'grid grid-cols-1 gap-3.5'
                  : 'grid grid-cols-1 lg:grid-cols-2 items-stretch gap-5'
              }
            >
              {/* PILLAR 1: SIMULAZIONE ESAME */}
              <section
                className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs flex flex-col justify-between ${
                  isMobileView ? 'p-4' : 'p-5 sm:p-6'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--hsk-red)]">
                        {lang === 'en' ? 'Pillar 1 · Exam Simulator' : 'Pilastro 1 · Simulazione'}
                      </div>
                      <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                        {lang === 'en'
                          ? `${levelSpec.label} Exam Simulations`
                          : `Simulazione Esame ${levelSpec.label}`}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {lang === 'en'
                          ? `2x listening audio, real ${levelSpec.fullMinutes}-min countdown & diagnostic score report.`
                          : `Ascolto 2x stile esame, timer reale (${levelSpec.fullMinutes} min) e report diagnostico.`}
                      </p>
                    </div>
                  </div>

                  {/* Primary Full Exam CTA + 2 Section Triggers */}
                  <div className="mt-4 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => launchActivity('exam', { examSection: 'all' })}
                      className="w-full flex items-center justify-between gap-3 rounded-xl bg-[var(--hsk-red)] px-4 py-3.5 text-left text-white hover:bg-[var(--hsk-red-dark)] transition cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-extrabold">
                          {lang === 'en'
                            ? `Full ${levelSpec.label} Simulation`
                            : `Esame Completo ${levelSpec.label}`}
                        </div>
                        <div className="text-[11px] text-white/85 tabular-nums">
                          {lang === 'en'
                            ? `${levelSpec.totalQuestions} questions · ${levelSpec.fullMinutes} min · Scaled /200`
                            : `${levelSpec.totalQuestions} quesiti · ${levelSpec.fullMinutes} min · Punteggio /200`}
                        </div>
                      </div>
                      <span className="text-sm font-extrabold">→</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => launchActivity('exam', { examSection: 'listen' })}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-3 text-left hover:border-[var(--slate-teal)] hover:bg-[var(--slate-teal-light)]/50 transition cursor-pointer"
                      >
                        <div className="text-xs font-extrabold text-[var(--ink)]">
                          🎧 {lang === 'en' ? 'Listening Only' : 'Solo Ascolto'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)] tabular-nums">
                          Q1–{levelSpec.listenCount} · {levelSpec.listenMinutes} min
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => launchActivity('exam', { examSection: 'read' })}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-3 text-left hover:border-[var(--gold)] hover:bg-[var(--gold-light)]/60 transition cursor-pointer"
                      >
                        <div className="text-xs font-extrabold text-[var(--ink)]">
                          📖 {lang === 'en' ? 'Reading Only' : 'Solo Lettura'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)] tabular-nums">
                          Q{levelSpec.listenCount + 1}–{levelSpec.totalQuestions} ·{' '}
                          {levelSpec.readMinutes} min
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Clean Hairline-Separated 5-Test List */}
                  <div className="mt-5 pt-3 border-t border-[var(--border)]/80">
                    <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1">
                      <span>
                        {lang === 'en' ? '5 Original Tests' : 'Le 5 Simulazioni Originali'}
                      </span>
                      <span
                        className={
                          IS_FREE_OPEN_MODE || state.level === 'hsk1' || isPro || waitlistUnlocked
                            ? 'text-[var(--forest-green)]'
                            : ''
                        }
                      >
                        {IS_FREE_OPEN_MODE
                          ? lang === 'en'
                            ? 'All 5 Tests Open ✓'
                            : 'Tutte e 5 Aperte ✓'
                          : state.level === 'hsk1'
                          ? lang === 'en'
                            ? 'All 5 Tests Free ✓'
                            : 'Tutte e 5 Gratis ✓'
                          : isPro || waitlistUnlocked
                          ? lang === 'en'
                            ? 'All 5 Tests Open ✓'
                            : 'Tutte e 5 Aperte ✓'
                          : IS_WAITLIST_LAUNCH
                          ? lang === 'en'
                            ? 'Test 1 Open · 2–5 Free via Email'
                            : 'Prova 1 Aperta · 2–5 Gratis con Email'
                          : lang === 'en'
                          ? 'Test 1 Free · 2–5 Pro'
                          : 'Prova 1 Free · 2–5 Pro'}
                      </span>
                    </div>
                    <div className="divide-y divide-[var(--border)]/70">
                      {dashboardStats.perTrack.map((tr) => {
                        const unlocked = canAccessTrack(
                          isPro ? 'pro' : 'free',
                          tr.key,
                          waitlistUnlocked,
                          state.level
                        );
                        const trackLoc = getTrackInfo(lang, tr.key);
                        return (
                          <div
                            key={tr.key}
                            className={`py-2.5 flex ${
                              isMobileView
                                ? 'flex-col gap-2'
                                : 'items-center justify-between gap-2'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-[var(--ink)]">
                                  {trackLoc.short}
                                </span>
                                {!IS_FREE_OPEN_MODE && (
                                  <span
                                    className={`text-[11px] font-extrabold ${
                                      state.level === 'hsk1' ||
                                      tr.key === 'prova1' ||
                                      (unlocked && !isPro)
                                        ? 'text-[var(--forest-green)]'
                                        : unlocked
                                        ? 'text-[var(--gold)]'
                                        : IS_WAITLIST_LAUNCH
                                        ? 'text-[var(--slate-teal-dark)]'
                                        : 'text-[var(--muted)]'
                                    }`}
                                  >
                                    {state.level === 'hsk1' || tr.key === 'prova1'
                                      ? 'Free'
                                      : isPro
                                      ? 'Pro'
                                      : unlocked
                                      ? lang === 'en'
                                        ? 'Free ✓'
                                        : 'Gratis ✓'
                                      : IS_WAITLIST_LAUNCH
                                      ? lang === 'en'
                                        ? '✉️ Free w/ Email'
                                        : '✉️ Gratis (Email)'
                                      : '🔒 Pro'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-[var(--muted)] tabular-nums">
                                {tr.answeredCount}/{tr.totalCount}{' '}
                                {lang === 'en' ? 'done' : 'svolti'} ·{' '}
                                <strong className="text-[var(--ink)]">{tr.pts}/200 pt</strong>
                              </div>
                            </div>
                            <div
                              className={
                                isMobileView
                                  ? 'grid grid-cols-3 gap-2 w-full'
                                  : 'flex items-center gap-1.5 shrink-0'
                              }
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  launchActivity('exam', {
                                    examTrack: tr.key,
                                    examSection: 'listen',
                                  })
                                }
                                className={`rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] text-[11px] font-extrabold text-[var(--ink)] hover:border-[var(--slate-teal)] hover:text-[var(--slate-teal-dark)] transition cursor-pointer ${
                                  isMobileView ? 'min-h-[40px] px-2 py-2 text-center' : 'px-2.5 py-1.5'
                                }`}
                              >
                                {unlocked ? 'Audio' : IS_WAITLIST_LAUNCH ? 'Audio' : '🔒 Audio'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  launchActivity('exam', {
                                    examTrack: tr.key,
                                    examSection: 'read',
                                  })
                                }
                                className={`rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] text-[11px] font-extrabold text-[var(--ink)] hover:border-[var(--slate-teal)] hover:text-[var(--slate-teal-dark)] transition cursor-pointer ${
                                  isMobileView ? 'min-h-[40px] px-2 py-2 text-center' : 'px-2.5 py-1.5'
                                }`}
                              >
                                {unlocked ? 'Read' : IS_WAITLIST_LAUNCH ? 'Read' : '🔒 Read'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  launchActivity('exam', {
                                    examTrack: tr.key,
                                    examSection: 'all',
                                  })
                                }
                                className={`rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                                  isMobileView ? 'min-h-[40px] px-2 py-2 text-center' : 'px-2.5 py-1.5'
                                } ${
                                  unlocked
                                    ? 'bg-[var(--ink)] text-white hover:bg-[#30353C]'
                                    : 'border border-[var(--border)] bg-white text-[var(--slate-teal-dark)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)]'
                                }`}
                              >
                                {unlocked
                                  ? ui.miniAll
                                  : IS_WAITLIST_LAUNCH
                                  ? `✉️ ${ui.miniAll}`
                                  : `🔒 ${ui.miniAll}`}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* PILLAR 2: ESERCIZI & ALLENAMENTO */}
              <section
                className={`rounded-2xl border border-[var(--border)] bg-white shadow-xs flex flex-col justify-between ${
                  isMobileView ? 'p-4' : 'p-5 sm:p-6'
                }`}
              >
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                    {lang === 'en' ? 'Pillar 2 · Practice & Drills' : 'Pilastro 2 · Allenamento'}
                  </div>
                  <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                    {lang === 'en'
                      ? `${levelSpec.label} Exercises & Vocabulary`
                      : `Esercizi e Lessico ${levelSpec.label}`}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {lang === 'en'
                      ? 'Focused drills on vocabulary, word order, spaced repetition, and grammar traps.'
                      : 'Allenamento mirato su lessico, ordine della frase, flashcard SRS e regole grammaticali.'}
                  </p>

                  {/* Clean Hairline-Divided Interactive Rows */}
                  <div className="mt-4 divide-y divide-[var(--border)]/70 border-t border-[var(--border)]/70">
                    <button
                      type="button"
                      onClick={() => launchActivity('quiz')}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">🎯</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {ui.vocabTitle}
                          </div>
                          <div className="text-xs text-[var(--muted)] tabular-nums">
                            {lang === 'en'
                              ? `9 categories · ${activeVocab.length} ${levelSpec.label} words with audio`
                              : `9 categorie · ${activeVocab.length} vocaboli ${levelSpec.label} con audio`}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[var(--slate-teal-dark)] shrink-0">
                        {lang === 'en' ? 'Open →' : 'Apri →'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchActivity('sentence')}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">🧩</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {ui.sentenceTitle}
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            {lang === 'en'
                              ? 'Subject + Time + Place + Verb word order with distractor traps'
                              : 'Ordine Soggetto + Tempo + Luogo + Verbo con parole-trappola'}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[var(--slate-teal-dark)] shrink-0">
                        {lang === 'en' ? 'Open →' : 'Apri →'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchActivity('flash')}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">🗂️</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {ui.flashTitle}
                          </div>
                          <div className="text-xs text-[var(--muted)] tabular-nums">
                            {lang === 'en'
                              ? `${srsDueInfo.dueCount} cards due today · Spaced repetition (SM-2)`
                              : `${srsDueInfo.dueCount} carte in scadenza oggi · Algoritmo SRS`}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[var(--forest-green)] shrink-0">
                        {lang === 'en' ? 'Review →' : 'Ripassa →'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGrammarModalOpen(true)}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">📘</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {lang === 'en'
                              ? `${levelSpec.label} Golden Grammar Rules`
                              : `Regole d’Oro ${levelSpec.label}`}
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            {state.level === 'hsk2'
                              ? lang === 'en'
                                ? '比, 过/着, 得, 正在…呢, 因为…所以…, 虽然…但是…, 就/才'
                                : '比, 过/着, 得, 正在…呢, 因为…所以…, 虽然…但是…, 就/才'
                              : lang === 'en'
                              ? 'Word order, 不 vs 没, 两 vs 二, 的/吗/呢 & exam traps'
                              : 'Ordine frase, 不 vs 没, 两 vs 二, 的/吗/呢 e trappole d’esame'}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[var(--gold)] shrink-0">
                        {lang === 'en' ? 'Read →' : 'Leggi →'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchActivity('errors', { errorTrackFilter: 'all' })}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">🔁</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {ui.errorsTitle}
                          </div>
                          <div className="text-xs text-[var(--muted)] tabular-nums">
                            {lang === 'en'
                              ? `${levelErrorIds.length} saved mistakes in ${levelSpec.label}`
                              : `${levelErrorIds.length} errori salvati in ${levelSpec.label}`}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold shrink-0 ${
                          levelErrorIds.length > 0
                            ? 'text-[var(--hsk-red)]'
                            : 'text-[var(--forest-green)]'
                        }`}
                      >
                        {levelErrorIds.length > 0
                          ? lang === 'en'
                            ? 'Fix →'
                            : 'Correggi →'
                          : '0 ✓'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchActivity('pronunciation')}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">🎤</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {ui.pronTitle}
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            {lang === 'en'
                              ? 'Mandarin speech recognition (zh-CN) & accuracy feedback'
                              : 'Riconoscimento vocale mandarino (zh-CN) con feedback'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold shrink-0 ${
                          IS_FREE_OPEN_MODE ? 'text-[var(--slate-teal-dark)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {IS_FREE_OPEN_MODE
                          ? lang === 'en'
                            ? 'Open →'
                            : 'Apri →'
                          : isPro
                          ? 'PRO →'
                          : '🔒 Pro'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchActivity('challenge')}
                      className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-cream)] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0">⚡</span>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[var(--ink)]">
                            {lang === 'en' ? '5-Minute Daily Challenge' : 'Sfida Rapida 5 Minuti'}
                          </div>
                          <div className="text-xs text-[var(--muted)] tabular-nums">
                            {lang === 'en'
                              ? `10 adaptive items · Daily streak: ${state.dailyChallenge.dailyStreak}d${
                                  todayChallengeDone ? ' · Done today ✓' : ''
                                }`
                              : `10 esercizi adattivi · Serie giornaliera: ${state.dailyChallenge.dailyStreak}g${
                                  todayChallengeDone ? ' · Completata ✓' : ''
                                }`}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold shrink-0 ${
                          IS_FREE_OPEN_MODE ? 'text-[var(--hsk-red)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {IS_FREE_OPEN_MODE
                          ? lang === 'en'
                            ? 'Start →'
                            : 'Inizia →'
                          : isPro
                          ? 'PRO →'
                          : '🔒 Pro'}
                      </span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : state.mode === 'lessons' ? (
          <LessonsView
            level={state.level}
            lang={lang}
            audioSpeed={state.audioSpeed}
            toneColors={state.toneColors}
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
            isMobileView={isMobileView}
            connectedEmail={cloudUser?.email ?? null}
            onBackToDashboard={openDashboard}
            onRecordAnswer={handleRecordDictationAnswer}
            onLaunchFocusedReview={(evs) => launchFocusedReview(evs)}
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
            {/* SUB-NAV BAR (desktop only — on mobile it lives cleanly inside the top dropdown bar) */}
            {!isMobileView && (
              <section className="panel">
                <div className="subnav-bar">
                  <button type="button" onClick={openDashboard} className="btn-back-dash">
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
                      🎧 {lang === 'en' ? 'Listening Gym' : 'Palestra Ascolto'}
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
                      onClick={() => launchActivity('dictation')}
                      className="qswitch-btn"
                    >
                      ✍️ {lang === 'en' ? 'Dictation' : 'Dettato'}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('traps')}
                      className="qswitch-btn"
                    >
                      ⚖️ {lang === 'en' ? 'Trap Pairs' : 'Coppie Trappola'}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('writing')}
                      className="qswitch-btn"
                    >
                      🖌️ {lang === 'en' ? 'Writing' : 'Scrittura'}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('pronunciation')}
                      className={`qswitch-btn ${state.mode === 'pronunciation' ? 'active-teal' : ''}`}
                    >
                      {IS_FREE_OPEN_MODE || isPro ? `🎤 ${ui.navPron}` : `🔒 ${ui.navPron}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchActivity('challenge')}
                      className={`qswitch-btn ${state.mode === 'challenge' ? 'active' : ''}`}
                    >
                      {IS_FREE_OPEN_MODE || isPro
                        ? `⚡ ${ui.navChallenge}`
                        : `🔒 ${ui.navChallenge}`}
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
              </section>
            )}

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
                      <div className="text-xs font-extrabold text-[var(--ink)] truncate">
                        {state.mode === 'listening_gym'
                          ? `🎧 ${
                              lang === 'en' ? 'Listening Gym' : 'Palestra Ascolto'
                            } · ${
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
                      <div className="text-[11px] font-bold text-[var(--muted)] tabular-nums">
                        {state.mode === 'listening_gym'
                          ? `${listeningGymStats.answeredInSession}/${listeningGymStats.sessionQuestions.length} · ${listeningGymStats.accuracyInSession}%`
                          : state.mode === 'exam'
                          ? `${trackScoreboard.answeredInTrack}/${levelSpec.totalQuestions} · ${trackScoreboard.totalPts}/200 pt`
                          : `${currentPool.length} ${lang === 'en' ? 'items' : 'elementi'}`}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--slate-teal-dark)] shrink-0">
                      <span>
                        {mobileFiltersOpen
                          ? lang === 'en'
                            ? 'Hide'
                            : 'Chiudi'
                          : state.mode === 'listening_gym'
                          ? lang === 'en'
                            ? 'Levels & Grid'
                            : 'Livelli & Griglia'
                          : lang === 'en'
                          ? 'Tests & Grid'
                          : 'Prove & Griglia'}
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
                          ? `🎧 ${levelSpec.label} Listening Gym — Choose Difficulty`
                          : `🎧 Palestra Solo Ascolto ${levelSpec.label} — Scegli Difficoltà`}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setListeningGymSummaryOpen((prev) => !prev)}
                          className="toggle-btn active-teal"
                          style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                        >
                          <span>📊</span>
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
                            {tier.key === 'easy'
                              ? '🟢'
                              : tier.key === 'medium'
                              ? '🟡'
                              : '🔴'}{' '}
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
                        borderTop: '1px dashed var(--border)',
                      }}
                    >
                      <span>
                        {lang === 'en'
                          ? 'Session Length & Official Exam Format (L1–L4)'
                          : 'Sessione di Allenamento e Formato d’Esame (L1–L4)'}
                      </span>
                      {listeningSessionSize !== 'all' &&
                        activeListeningFilteredPool.length > listeningSessionSize && (
                          <button
                            type="button"
                            onClick={() => startFreshListeningSession(listeningSessionSize, true)}
                            className="toggle-btn"
                            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                          >
                            <span>↻</span>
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
                      {(
                        [
                          {
                            key: 'all' as ListeningSubPartKey,
                            labelIt: `Tutti i formati (${listeningGymStats.tierSubPartCounts.all})`,
                            labelEn: `All formats (${listeningGymStats.tierSubPartCounts.all})`,
                          },
                          {
                            key: 'L1' as ListeningSubPartKey,
                            labelIt: `L1 · 3 Immagini (${listeningGymStats.tierSubPartCounts.L1})`,
                            labelEn: `L1 · 3 Images (${listeningGymStats.tierSubPartCounts.L1})`,
                          },
                          {
                            key: 'L2' as ListeningSubPartKey,
                            labelIt: `L2 · Frase → A/B/C (${listeningGymStats.tierSubPartCounts.L2})`,
                            labelEn: `L2 · Phrase → A/B/C (${listeningGymStats.tierSubPartCounts.L2})`,
                          },
                          {
                            key: 'L3' as ListeningSubPartKey,
                            labelIt: `L3 · Dialogo → 5 Immagini (${listeningGymStats.tierSubPartCounts.L3})`,
                            labelEn: `L3 · Dialogue → 5 Images (${listeningGymStats.tierSubPartCounts.L3})`,
                          },
                          {
                            key: 'L4' as ListeningSubPartKey,
                            labelIt: `L4 · Dialogo + Domanda (${listeningGymStats.tierSubPartCounts.L4})`,
                            labelEn: `L4 · Dialogue + Question (${listeningGymStats.tierSubPartCounts.L4})`,
                          },
                        ] as const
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
                            🎧 {lang === 'en' ? 'Session' : 'Sessione'}:{' '}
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
                            ✓ {lang === 'en' ? 'Accuracy' : 'Precisione'}:{' '}
                            {listeningGymStats.correctInSession}/
                            {listeningGymStats.answeredInSession} (
                            {listeningGymStats.accuracyInSession}%)
                          </span>
                          <span className="s-chip">
                            📚 {lang === 'en' ? 'Tier total' : 'Totale fascia'}:{' '}
                            {listeningGymStats.answeredInSet}/
                            {listeningGymStats.activeSetQuestions.length}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-[var(--muted)]">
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
                      <div className="flex items-center gap-3 flex-wrap">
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
                          style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                        >
                          <span>📊</span>
                          <span>{ui.reportBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTimerRunning((prev) => !prev)}
                          className={`toggle-btn ${timerRunning ? 'active-gold' : ''}`}
                          style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                        >
                          <span>⏱️</span>
                          <span>
                            {timerSeconds === 0
                              ? ui.timeUp
                              : timerRunning
                              ? ui.examTimerOn
                              : ui.examTimerOff}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetClick}
                          className="reset-link"
                        >
                          {resetConfirm ? ui.confirmResetText : ui.resetExamResults}
                        </button>
                      </div>
                    </div>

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
                                ? `✉️ ${trackInfo.short} (${lang === 'en' ? 'Free · Email' : 'Gratis · Email'})`
                                : `🔒 ${trackInfo.short} (Pro)`}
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
                      {EXAM_SECTIONS.map((sec) => (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(0);
                            setTimerRunning(false);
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
                      {(EXAM_SUBPARTS[state.examSection] || []).map((sp) => (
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
                      <div className="score-summary-bar">
                        <div className="score-chips">
                          <span className="s-chip">
                            🎧 {ui.listeningLabel}: {trackScoreboard.listenPts} / 100 (
                            {trackScoreboard.listenOk}/{levelSpec.listenCount})
                          </span>
                          <span className="s-chip">
                            📖 {ui.readingLabel}: {trackScoreboard.readPts} / 100 (
                            {trackScoreboard.readOk}/{levelSpec.readCount})
                          </span>
                          <span
                            className={`s-chip ${
                              trackScoreboard.answeredInTrack > 0
                                ? trackScoreboard.totalPts >= 120
                                  ? 'pass'
                                  : 'fail'
                                : ''
                            }`}
                          >
                            🏆 {ui.totalLabel}: {trackScoreboard.totalPts} / 200 ({ui.thresholdShort})
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-[var(--muted)]">
                          {ui.jumpPrompt}
                        </span>
                      </div>

                      <div className="q-grid-40">
                        {trackScoreboard.visibleCells.map((q) => {
                          const ans = state.examAnswers[q.id];
                          const isCurrent = currentItem?.id === q.id;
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
                              title={`${ui.questionWord} ${q.num} (${
                                q.section === 'listen' ? ui.listeningLabel : ui.readingLabel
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
                      <button type="button" onClick={handleResetClick} className="reset-link">
                        {resetConfirm ? ui.confirmResetText : ui.resetProgress}
                      </button>
                    </div>
                    <div className="pill-row">
                      {CATEGORIES.map((cat) => {
                        const count =
                          cat.key === 'all'
                            ? activeVocab.length
                            : activeVocab.filter((v) => v.category === cat.key).length;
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
                <span className="text-xs font-extrabold text-[var(--hsk-red-dark)]">
                  🔁 {lang === 'en' ? 'Active filter: mistakes from ' : 'Filtro attivo: errori di '}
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
                      ? `🎧 ${lang === 'en' ? 'Listening' : 'Ascolto'} · ${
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
                      <div className="text-3xl">🎧</div>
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
                          ? `Session results across L1–L4 · Overall progress in this tier: ${listeningGymStats.answeredInSet}/${listeningGymStats.activeSetQuestions.length} completed (${listeningGymStats.accuracyInSet}%).`
                          : `Risultati di questa sessione sui formati L1–L4 · Progresso totale nella fascia: ${listeningGymStats.answeredInSet}/${listeningGymStats.activeSetQuestions.length} svolti (${listeningGymStats.accuracyInSet}%).`}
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
                  <div style={{ fontSize: '2.5rem' }}>🎉</div>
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
                                      questionNum: currentItem.num,
                                      subPart: currentItem.subPart,
                                      onPhaseChange: setListeningPhase,
                                    }
                                  )
                                }
                                className={`btn-play-2x ${isSpeaking2x ? 'speaking' : ''}`}
                              >
                                <span>🔊</span>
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
                                  className="inline-flex items-center rounded-xl border border-[var(--border)] bg-white p-0.5"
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
                                      className={`px-2 py-1.5 rounded-lg text-xs font-extrabold tabular-nums transition cursor-pointer ${
                                        state.audioSpeed === spd
                                          ? 'bg-[var(--slate-teal)] text-white'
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
                                  <span>{state.autoAudio ? '🔊' : '🔇'}</span>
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

                            {state.level === 'hsk1' && state.mode === 'exam' && (
                              <OfficialAudioReferenceBar
                                lang={lang}
                                activeSubPart={currentItem.subPart}
                              />
                            )}

                            <div className="blind-script-box">
                              {!blindRevealed ? (
                                <div className="blind-mask">
                                  <span>🎧</span>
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
                                  <div className="script-zh">{currentItem.scriptZh}</div>
                                  <div className="script-py">
                                    <PinyinText
                                      text={currentItem.scriptPinyin || ''}
                                      toneColors={state.toneColors}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="reading-passage-box">
                            <div className="hanzi-reading-main">{currentItem.passageZh}</div>
                            {pinyinVisible && (
                              <div className="script-py" style={{ marginTop: '6px' }}>
                                <PinyinText
                                  text={currentItem.passagePy || ''}
                                  toneColors={state.toneColors}
                                />
                              </div>
                            )}
                            {currentItem.questionZh && (
                              <div className="reading-question-line">
                                <div>{currentItem.questionZh}</div>
                                {pinyinVisible && currentItem.questionPy && (
                                  <div className="text-xs font-extrabold text-[var(--slate-teal-dark)] mt-1">
                                    <PinyinText
                                      text={currentItem.questionPy}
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
                                    currentItem.passageZh || '',
                                    0.94 * state.audioSpeed
                                  )
                                }
                                className="btn-audio"
                                style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                              >
                                🔊 {lang === 'en' ? 'Listen' : 'Ascolta frase'}
                              </button>
                              <button
                                type="button"
                                onClick={() => speakSingleText(currentItem.passageZh || '', 0.72)}
                                className="btn-audio-slow"
                                style={{ padding: '6px 11px', fontSize: '0.76rem' }}
                              >
                                🐢 0.8x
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
                      ) : (
                        <div className="exam-options-grid">
                          {examOpts.map((opt, idx) => {
                            const letters = ['A', 'B', 'C'];
                            let stateCls = '';
                            let badgeText = letters[idx];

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
                            }

                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={isResolved}
                                onClick={() => resolveExamQuestion(idx)}
                                className={`exam-opt-btn ${stateCls}`}
                              >
                                <span className="opt-letter">{badgeText}</span>
                                <div className="opt-content">
                                  <span
                                    className="opt-py"
                                    style={{
                                      fontSize: isResolved ? '0.88rem' : '1.04rem',
                                      fontWeight: 800,
                                      color: 'var(--ink)',
                                    }}
                                  >
                                    <PinyinText text={opt.py || ''} toneColors={state.toneColors} />
                                  </span>
                                  {isResolved && (
                                    <>
                                      {opt.zh && <span className="opt-zh text-sm">{opt.zh}</span>}
                                      <span className="opt-it">{opt.it}</span>
                                    </>
                                  )}
                                </div>
                              </button>
                            );
                          })}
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
                              👁️ Modalità Visiva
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
                              🎧 Solo Ascolto (Dettato)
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
                              title="Prioritizza le carte in scadenza SRS oggi"
                            >
                              {state.flashSrsSort
                                ? `🧠 Coda SRS (${srsDueInfo.dueCount} oggi)`
                                : 'Ordine Standard'}
                            </button>
                            <span className="text-[11px] font-bold text-[var(--muted)]">
                              {getSrsCardStatus(state.srsCards[currentItem.id]).label}
                            </span>
                          </div>
                        )}

                        {effectiveMode === 'flash' && state.flashAudioOnly && !flashRevealed ? (
                          <div className="mx-auto my-4 max-w-md rounded-2xl border border-dashed border-[#C8C0B2] bg-[var(--bg-cream)] px-6 py-7">
                            <div className="text-3xl mb-2">🎧</div>
                            <div className="text-sm font-extrabold text-[var(--ink)]">
                              Carattere nascosto (Modalità Solo Ascolto)
                            </div>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              Ascolta la pronuncia, richiama il significato e poi svela la carta.
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="hanzi-hero">{currentItem.hanzi}</div>
                            <div className={`pinyin-bar ${pinyinVisible ? '' : 'hidden-py'}`}>
                              <span className="py-main">
                                <PinyinText
                                  text={currentItem.pinyin}
                                  toneColors={state.toneColors}
                                />
                              </span>
                            </div>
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
                            <span>🔊 {lang === 'en' ? 'Listen' : 'Ascolta'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => speakSingleText(currentItem.hanzi, 0.72)}
                            className="btn-audio-slow"
                          >
                            <span>🐢 {lang === 'en' ? 'Slow (0.8x)' : 'Lento (0.8x)'}</span>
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
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs font-extrabold text-[var(--hsk-red)] hover:border-[var(--hsk-red)] hover:bg-[var(--hsk-red-light)]/40 transition cursor-pointer"
                            >
                              <PenTool className="h-3.5 w-3.5" />
                              <span>{lang === 'en' ? 'Write (Tianzige)' : 'Scrivi (Tianzige)'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={toggleAutoAudio}
                            className={`toggle-btn ${state.autoAudio ? 'active-green' : ''}`}
                            style={{ padding: '8px 12px' }}
                          >
                            <span>{state.autoAudio ? '🔊' : '🔇'}</span>
                            <span>{state.autoAudio ? 'Audio Auto: ON' : 'Audio Auto: OFF'}</span>
                          </button>
                        </div>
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
                            <span>{opt.meaning}</span>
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
                          Parola chiave: {currentItem.pinyin} ({currentItem.hanzi}) —{' '}
                          {currentItem.meaning} • Ordine: Soggetto + Tempo + Luogo + Verbo + Oggetto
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
                                <span className="tile-hanzi">{tile.text}</span>
                                {pinyinVisible && (
                                  <span className="tile-py">
                                    <PinyinText text={tile.py} toneColors={state.toneColors} />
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
                              <span className="tile-hanzi">{tile.text}</span>
                              {pinyinVisible && (
                                <span className="tile-py">
                                  <PinyinText text={tile.py} toneColors={state.toneColors} />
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
                            🔊 Riascolta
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
                            🐢 0.7x
                          </button>
                        </div>
                      </div>

                      <div className="example-card">
                        <div className="example-label">Trascrizione e Traduzione</div>
                        <div className="example-zh">{feedback.zh}</div>
                        <div className="example-py">
                          <PinyinText text={feedback.py} toneColors={state.toneColors} />
                        </div>
                        <div className="example-it">{feedback.it}</div>
                      </div>

                      {feedback.note && (
                        <div className="trap-note">💡 Nota didattica: {feedback.note}</div>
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
                            className="btn-prev"
                            style={{
                              borderColor: 'var(--slate-teal)',
                              color: 'var(--slate-teal-dark)',
                            }}
                          >
                            📊 {lang === 'en' ? 'Set Summary' : 'Riepilogo Set'}
                          </button>
                        )}
                      {state.mode === 'exam' && safeIndex === currentPool.length - 1 && isResolved && (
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
                      <button type="button" onClick={goNext} className="btn-next">
                        <span>{ui.nextBtn}</span>
                        <span>→</span>
                      </button>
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
                        const mastered = isExam
                          ? isLg
                            ? Boolean(state.listeningGymAnswers[item.id]?.isCorrect)
                            : Boolean(state.examAnswers[item.id]?.isCorrect)
                          : state.masteredIds.includes(item.id);
                        const titleZh = isExam
                          ? item.section === 'listen'
                            ? item.scriptZh || ''
                            : item.passageZh || ''
                          : item.hanzi;
                        const titlePy = isExam
                          ? item.section === 'listen'
                            ? item.scriptPinyin || ''
                            : item.passagePy || ''
                          : item.pinyin;
                        const correctOpt = isExam ? item.options[item.correctIndex] : null;
                        const subIt = isExam
                          ? `Q${item.num} (${
                              item.section === 'listen' ? ui.listeningLabel : ui.readingLabel
                            }) — ${correctOpt?.zh ? correctOpt.zh + ' ' : ''}${
                              correctOpt?.it || ''
                            }`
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
                                🔊
                              </button>
                              <div
                                className="min-w-0 cursor-pointer"
                                onClick={() => setCurrentIndex(idx)}
                              >
                                <div className="flex flex-wrap items-baseline gap-2">
                                  <span
                                    className="hanzi-text font-bold"
                                    style={{ fontSize: '1.05rem' }}
                                  >
                                    {titleZh}
                                  </span>
                                  <span className="text-xs font-extrabold text-[var(--hsk-red)]">
                                    <PinyinText text={titlePy} toneColors={state.toneColors} />
                                  </span>
                                </div>
                                <div className="text-xs text-[var(--muted)]">{subIt}</div>
                              </div>
                            </div>
                            <span
                              className="shrink-0 text-xs font-extrabold tabular-nums"
                              style={{ color: mastered ? 'var(--forest-green)' : '#CCC' }}
                            >
                              {mastered ? '✓ OK' : isExam ? `Q${item.num}` : `#${idx + 1}`}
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
            ? 'HSK Master Trainer · HSK 1 & HSK 2 · 10 Original Simulations (500 Questions) · Audio 2x & SRS'
            : 'HSK Master Trainer · HSK 1 & HSK 2 · 10 Simulazioni Originali (500 Quesiti) · Audio 2x & SRS'}
        </div>
        <div className="disclaimer">{ui.footerDisclaimer}</div>
        <div className="mt-2 flex items-center justify-center gap-3 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => openLegal('privacy')}
            className="text-[var(--slate-teal-dark)] underline hover:text-[var(--ink)] cursor-pointer"
          >
            {ui.privacyPolicy}
          </button>
          <span className="text-[var(--border)]">•</span>
          <button
            type="button"
            onClick={() => openLegal('terms')}
            className="text-[var(--slate-teal-dark)] underline hover:text-[var(--ink)] cursor-pointer"
          >
            {ui.termsOfService}
          </button>
        </div>
      </footer>

      {/* DIAGNOSTIC REPORT MODAL */}
      <ExamReportModal
        open={reportModalOpen}
        lang={lang}
        level={state.level}
        onClose={() => setReportModalOpen(false)}
        trackKey={state.examTrack}
        questions={activeExamBank}
        examAnswers={state.examAnswers}
        connectedEmail={cloudUser?.email ?? null}
        onSubscribed={setWaitlistEmail}
        onReviewTrackErrors={(track) =>
          launchActivity('errors', { errorTrackFilter: track })
        }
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

      {/* SETTINGS, PLAN, OPTIONAL CLOUD SYNC & ADMIN WAITLIST MODAL */}
      <SettingsModal
        open={settingsOpen}
        lang={lang}
        onChangeLanguage={setLanguage}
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
        onManualCloudSync={handleManualCloudSync}
        onChangePreviewPlan={handleChangePreviewPlan}
        onOpenPaywall={() => openPaywall('exam_prova2_5')}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetScope={handleResetScope}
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
    </div>
  );
}
