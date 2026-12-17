export type ExamTrackKey = 'prova1' | 'prova2' | 'prova3' | 'prova4' | 'prova5';
export type ExamSectionKey = 'listen' | 'read' | 'write' | 'all';
export type ExamSubPartKey = 'all' | 'L1' | 'L2' | 'L3' | 'L4' | 'R1' | 'R2' | 'R3' | 'R4' | 'W1' | 'W2';
export type ListeningSubPartKey = 'all' | 'L1' | 'L2' | 'L3' | 'L4';
export type ListeningDifficulty = 'easy' | 'medium' | 'hard';
export type DashboardTab = 'home' | 'study' | 'practice' | 'exams';
export type TrainingMode =
  | 'exam'
  | 'listening_gym'
  | 'lessons'
  | 'dictation'
  | 'traps'
  | 'writing'
  | 'quiz'
  | 'sentence'
  | 'flash'
  | 'pronunciation'
  | 'challenge'
  | 'focused_review'
  | 'errors';
export type DailyPlanMinutes = 5 | 10 | 20;
export type ScreenView = 'dashboard' | 'training';
export type VocabCategoryKey =
  | 'all'
  | 'verbs'
  | 'time'
  | 'places'
  | 'pronouns'
  | 'people'
  | 'objects'
  | 'adjectives'
  | 'grammar'
  | 'proper';

export type HskLevel = 'hsk1' | 'hsk2';
export type AudioSpeed = 0.8 | 1 | 1.15;
export type AppLanguage = 'it' | 'en';
export type PlanTier = 'free' | 'pro';
export type BillingCycle = 'monthly' | 'yearly';
export type ProFeatureKey =
  | 'exam_prova2_5'
  | 'pronunciation_lab'
  | 'quick_challenge_5m'
  | 'full_diagnostic_report';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt: number;
}

export interface DailyChallengeState {
  dailyStreak: number;
  lastCompletedDate: string | null;
  totalCompleted: number;
}

export interface SubscriptionState {
  plan: PlanTier;
  billingCycle: BillingCycle;
  source: 'local_preview' | 'cloud_verified';
  cloudConnected: boolean;
  cloudEmail: string | null;
}

export interface SpeechSegment {
  role: 'n' | 'f' | 'm';
  text: string;
}

export type ExamSceneId =
  | 'milk_drink'
  | 'cooking_dinner'
  | 'two_books'
  | 'sleeping_bed'
  | 'wooden_chair'
  | 'library_reading'
  | 'cold_winter'
  | 'five_chairs'
  | 'headphones_music'
  | 'fruit_basket'
  | 'hospital'
  | 'white_dog'
  | 'black_cat'
  | 'clothes_shop'
  | 'polite_bow'
  | 'locked_door'
  | 'cinema_screen'
  | 'father_daughter'
  | 'bicycle'
  | 'breakfast_table'
  | 'hot_sun'
  | 'clock_608'
  | 'doctor_patient'
  | 'train_station'
  | 'birthday_cake'
  | 'smartphone'
  | 'black_car'
  | 'soccer_play'
  | 'airplane'
  | 'rice_veggies'
  | 'supermarket'
  | 'waitress_tray'
  | 'park_walk'
  | 'taxi_station'
  | 'keys_chair'
  | 'airport_gate'
  | 'sick_bed'
  | 'shanghai_travel'
  | 'morning_jog'
  | 'subway_home'
  | 'chopsticks_bowl'
  | 'restaurant_table'
  | 'coffee_two_books'
  | 'tired_clock12'
  | 'bank_left'
  | 'classroom_exam'
  | 'wide_road'
  | 'sunglasses_sun'
  | 'cruise_ship'
  | 'family_photo'
  | 'painting_easel'
  | 'swimming_pool'
  | 'map_directions'
  | 'classroom_light'
  | 'beach_sea'
  | 'thick_dictionary'
  | 'writing_desk'
  | 'single_cup'
  | 'tea_cup'
  | 'open_door'
  | 'snowfall'
  | 'rain_umbrella'
  | 'clock_920'
  | 'sister_brother'
  | 'steamed_buns'
  | 'phone_two_cups'
  | 'dumplings_plate'
  | 'laptop_night'
  | 'two_matching_cups'
  | 'eggs_milk'
  | 'cat_sofa'
  | 'student_computer'
  | 'moving_house'
  | 'two_blue_cups'
  | 'hotpot_dinner'
  | 'office_phone_call'
  | 'noodles_water'
  | 'reading_newspaper'
  | 'speaking_chinese'
  | 'wristwatch'
  | 'hotel_room'
  | 'overcoat'
  | 'office_files'
  | 'tall_son_dad'
  | 'city_bus'
  | 'lecture_hall'
  | 'reception_form';

export interface ExamImageChoice {
  sceneId: ExamSceneId;
  captionZh: string;
  captionPy: string;
  captionIt: string;
  captionEn: string;
  isCorrect: boolean;
}

export interface ExamVisualPrompt {
  format: 'image_choice';
  /** 'grid3' = 3-image choice (A/B/C) for L1; 'match5' = 5-image panel (A–E) for L3 & R1 */
  layout: 'grid3' | 'match5';
  choices: ExamImageChoice[];
}

export interface ExamOption {
  zh?: string;
  py?: string;
  it: string;
  en?: string;
  sceneId?: ExamSceneId;
}

export interface ExamWritingPrompt {
  kind: 'complete_char' | 'fill_hanzi';
  targetChar: string;
  basePart?: string;
  pinyinHint: string;
}

export interface ExamQuestion {
  id: string;
  level?: HskLevel;
  exam: ExamTrackKey;
  examName: string;
  num: number;
  section: 'listen' | 'read' | 'write';
  subPart: 'L1' | 'L2' | 'L3' | 'L4' | 'R1' | 'R2' | 'R3' | 'R4' | 'W1' | 'W2';
  visualPrompt?: ExamVisualPrompt;
  writingPrompt?: ExamWritingPrompt;
  extraOptions?: ExamOption[];
  segments?: SpeechSegment[];
  scriptZh?: string;
  scriptPinyin?: string;
  scriptTones?: string;
  scriptIt?: string;
  passageZh?: string;
  passagePy?: string;
  passageIt?: string;
  questionZh?: string;
  questionPy?: string;
  options: [ExamOption, ExamOption, ExamOption];
  correctIndex: 0 | 1 | 2;
  note: string;
}

export interface ListeningGymQuestion extends ExamQuestion {
  level: HskLevel;
  section: 'listen';
  subPart: 'L1' | 'L2' | 'L3' | 'L4';
  difficulty: ListeningDifficulty;
  recommendedSpeed: number;
}

export interface VocabItem {
  id: string;
  level?: HskLevel;
  category: Exclude<VocabCategoryKey, 'all'>;
  hanzi: string;
  pinyin: string;
  tones: string;
  meaning: string;
  unit: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleIt: string;
  sentenceTokens: string[];
  sentencePinyin: string;
  sentenceIt: string;
  distractors: string[];
  trapNote: string;
}

export interface GrammarRuleCard {
  id: string;
  title: string;
  pattern: string;
  summary: string;
  watchOut: string;
  examples: {
    zh: string;
    py: string;
    it: string;
  }[];
}

export type LessonLabKind = 'tones' | 'numbers' | 'dates' | 'time' | 'prices';

export type GrammarBlockRole =
  | 'subject'
  | 'time'
  | 'place'
  | 'verb'
  | 'object'
  | 'particle'
  | 'adverb'
  | 'modifier';

export interface LessonGrammarBlock {
  role: GrammarBlockRole;
  zh: string;
  py: string;
  labelIt: string;
  labelEn: string;
}

export interface LessonExample {
  zh: string;
  py: string;
  it: string;
  en: string;
}

export interface LessonGrammarPoint {
  id: string;
  titleIt: string;
  titleEn: string;
  formulaIt: string;
  formulaEn: string;
  explanationIt: string;
  explanationEn: string;
  blocks: LessonGrammarBlock[];
  examples: LessonExample[];
}

export interface LessonMistakeAlert {
  titleIt: string;
  titleEn: string;
  wrongZh: string;
  wrongPy: string;
  rightZh: string;
  rightPy: string;
  whyIt: string;
  whyEn: string;
}

export interface LessonVocabEntry {
  zh: string;
  py: string;
  it: string;
  en: string;
  tipIt?: string;
  tipEn?: string;
}

export interface LessonDialogueLine {
  speaker: 'f' | 'm';
  nameZh: string;
  namePy: string;
  zh: string;
  py: string;
  it: string;
  en: string;
}

export interface LessonQuizOption {
  zh: string;
  py?: string;
  it?: string;
  en?: string;
}

export interface LessonQuizItem {
  id: string;
  promptIt: string;
  promptEn: string;
  contextZh?: string;
  contextPy?: string;
  options: [LessonQuizOption, LessonQuizOption, LessonQuizOption];
  correctIndex: 0 | 1 | 2;
  explanationIt: string;
  explanationEn: string;
}

export interface LessonUnit {
  id: string;
  number: number;
  moduleId: string;
  sceneId: ExamSceneId;
  titleIt: string;
  titleEn: string;
  subtitleIt: string;
  subtitleEn: string;
  keyPhrase: LessonExample;
  objectivesIt: string[];
  objectivesEn: string[];
  grammarPoints: LessonGrammarPoint[];
  mistakeAlert: LessonMistakeAlert;
  interactiveLab?: LessonLabKind;
  vocab: LessonVocabEntry[];
  dialogueTitleIt: string;
  dialogueTitleEn: string;
  dialogue: LessonDialogueLine[];
  cultureTitleIt: string;
  cultureTitleEn: string;
  cultureBodyIt: string;
  cultureBodyEn: string;
  quiz: LessonQuizItem[];
}

export interface LessonModule {
  id: string;
  number: number;
  titleIt: string;
  titleEn: string;
  subtitleIt: string;
  subtitleEn: string;
  lessonIds: string[];
}

export interface TrapPairSide {
  zh: string;
  py: string;
  it: string;
  en: string;
  exampleZh: string;
  examplePy: string;
  exampleIt: string;
  exampleEn: string;
}

export interface TrapPairQuizItem {
  id: string;
  audioZh: string;
  audioPy: string;
  translationIt: string;
  translationEn: string;
  correctSide: 'A' | 'B';
  hintIt: string;
  hintEn: string;
}

export interface TrapPairItem {
  id: string;
  level: HskLevel;
  categoryIt: string;
  categoryEn: string;
  titleIt: string;
  titleEn: string;
  ruleIt: string;
  ruleEn: string;
  italianTrapIt: string;
  italianTrapEn: string;
  sideA: TrapPairSide;
  sideB: TrapPairSide;
  quiz: TrapPairQuizItem[];
}

export interface DictationItem {
  id: string;
  level: HskLevel;
  hanzi: string;
  pinyin: string;
  meaningIt: string;
  meaningEn: string;
  tokens: string[];
  tokenPinyins: Record<string, string>;
  distractorTokens: string[];
  pinyinChoices: [string, string, string];
  correctPinyinIndex: 0 | 1 | 2;
  tipIt: string;
  tipEn: string;
}

export interface WritingTargetItem {
  zh: string;
  py: string;
  it: string;
  en?: string;
}

export interface DailyActivityLog {
  date: string;
  lessonsDone: number;
  listeningDone: number;
  dictationDone: number;
  trapsDone: number;
  writingDone: number;
  flashDone: number;
  errorsDone: number;
}

export interface ExamAnswerRecord {
  isCorrect: boolean;
  selectedZh?: string;
  selectedPy?: string;
  selectedIt?: string;
  selectedEn?: string;
}

export type DiagnosticTopic =
  | 'directions_places'
  | 'time_dates'
  | 'numbers_classifiers'
  | 'negation_modals'
  | 'tones_pinyin'
  | 'verbs_actions'
  | 'daily_vocab';

export type DiagnosticMistakeType =
  | 'missing_single_word'
  | 'missing_multiple_words'
  | 'word_order'
  | 'distractor_pick'
  | 'tone_pinyin'
  | 'comprehension';

export type DiagnosticSource =
  | 'dictation'
  | 'challenge'
  | 'listening_gym'
  | 'traps'
  | 'quiz'
  | 'sentence'
  | 'exam'
  | 'focused_review';

export interface DiagnosticEvent {
  id: string;
  ts: number;
  level: HskLevel;
  source: DiagnosticSource;
  isCorrect: boolean;
  topic: DiagnosticTopic;
  mistakeType?: DiagnosticMistakeType;
  missedWords?: string[];
  wrongWords?: string[];
  itemId?: string;
  sampleZh?: string;
}

export interface TokenDiffResult {
  isExact: boolean;
  mistakeType?: DiagnosticMistakeType;
  missedWords: string[];
  extraWords: string[];
  summaryIt: string;
  summaryEn: string;
}

export interface DiagnosticStrength {
  key: string;
  labelIt: string;
  labelEn: string;
  accuracy: number;
  count: number;
}

export interface DiagnosticWeakness {
  key: string;
  kind: 'pattern' | 'topic';
  topic?: DiagnosticTopic;
  mistakeType?: DiagnosticMistakeType;
  labelIt: string;
  labelEn: string;
  detailIt: string;
  detailEn: string;
  errorCount: number;
  sessionErrorCount: number;
  accuracy?: number;
  highlightedWords?: { zh: string; py: string; count: number }[];
}

export interface DiagnosticReport {
  level: HskLevel;
  totalTracked: number;
  sessionCount: number;
  sessionCorrect: number;
  sessionAccuracy: number;
  weekCount: number;
  weekAccuracy: number;
  strengths: DiagnosticStrength[];
  weaknesses: DiagnosticWeakness[];
  topMissedWords: { zh: string; py: string; count: number }[];
  recommendedFocusIt: string;
  recommendedFocusEn: string;
}

export type FocusedReviewItem =
  | {
      uid: string;
      kind: 'dictation_tiles';
      item: DictationItem;
      focusReasonIt: string;
      focusReasonEn: string;
      highlightWord?: string;
    }
  | {
      uid: string;
      kind: 'dictation_pinyin';
      item: DictationItem;
      focusReasonIt: string;
      focusReasonEn: string;
    }
  | {
      uid: string;
      kind: 'trap_quiz';
      pair: TrapPairItem;
      quizItem: TrapPairQuizItem;
      focusReasonIt: string;
      focusReasonEn: string;
    }
  | {
      uid: string;
      kind: 'exam_mcq';
      question: ExamQuestion;
      focusReasonIt: string;
      focusReasonEn: string;
    }
  | {
      uid: string;
      kind: 'sentence';
      vocab: VocabItem;
      focusReasonIt: string;
      focusReasonEn: string;
      highlightWord?: string;
    }
  | {
      uid: string;
      kind: 'vocab_quiz';
      vocab: VocabItem;
      focusReasonIt: string;
      focusReasonEn: string;
    };

export interface AppState {
  level: HskLevel;
  screen: ScreenView;
  mode: TrainingMode;
  examTrack: ExamTrackKey;
  examSection: ExamSectionKey;
  examSubPart: ExamSubPartKey;
  listeningDifficulty: ListeningDifficulty;
  listeningSubPart: ListeningSubPartKey;
  errorTrackFilter: ExamTrackKey | 'all';
  category: VocabCategoryKey;
  autoAudio: boolean;
  audioSpeed: AudioSpeed;
  blindMode: boolean;
  examDeferredGrading?: boolean;
  showPinyin: boolean;
  toneColors: boolean;
  flashAudioOnly: boolean;
  flashSrsSort: boolean;
  score: number;
  streak: number;
  answered: number;
  correct: number;
  masteredIds: string[];
  errorIds: string[];
  errorKinds: Record<string, 'exam' | 'quiz' | 'sentence'>;
  examAnswers: Record<string, ExamAnswerRecord>;
  listeningGymAnswers: Record<string, ExamAnswerRecord>;
  completedLessonIds: string[];
  activeLessonId: string;
  srsCards: Record<string, SrsCardState>;
  dailyChallenge: DailyChallengeState;
  dailyPlanMinutes?: DailyPlanMinutes;
  practicedChars?: string[];
  dailyActivityLog?: DailyActivityLog;
  diagnosticEvents?: DiagnosticEvent[];
  subscription: SubscriptionState;
  language: AppLanguage;
}
