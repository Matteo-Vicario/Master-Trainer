import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  PenTool,
  Play,
  Shuffle,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  GradedStory,
  HskLevel,
  SrsCardState,
  StoryQuizQuestion,
  StoryToken,
  VocabItem,
  WritingTargetItem,
} from '../types';
import { GRADED_STORIES, getStoriesByLevel } from '../data/gradedStoriesData';
import { speakSingleText, stopAudio } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse, hanziToPinyin } from '../utils/pinyinProse';

interface StoriesViewProps {
  level: HskLevel;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  showPinyin: boolean;
  showHanzi?: boolean;
  toneColors: boolean;
  allVocab: VocabItem[];
  srsCards: Record<string, SrsCardState>;
  completedStoryIds: string[];
  storyQuizBest: Record<string, number>;
  favoriteVocabIds?: string[];
  vocabNotes?: Record<string, string>;
  onToggleFavoriteVocab?: (vocabId: string) => void;
  onSaveVocabNote?: (vocabId: string, note: string) => void;
  onRecordReadingGymStep?: (isCorrect: boolean) => void;
  onBack: () => void;
  onAddVocabToSrs: (vocabId: string) => void;
  onOpenWritingModal: (target: WritingTargetItem) => void;
  onStoryCompleted: (storyId: string, quizScore: number) => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  level,
  lang,
  audioSpeed,
  showPinyin: _initialPinyin,
  showHanzi: globalShowHanzi = true,
  toneColors: initialToneColors,
  allVocab,
  srsCards,
  completedStoryIds,
  storyQuizBest,
  favoriteVocabIds = [],
  vocabNotes = {},
  onToggleFavoriteVocab,
  onSaveVocabNote,
  onRecordReadingGymStep,
  onBack,
  onAddVocabToSrs,
  onOpenWritingModal,
  onStoryCompleted,
}) => {
  const isEn = lang === 'en';
  const [filterLevel, setFilterLevel] = useState<HskLevel>(level);
  const [libraryTab, setLibraryTab] = useState<'stories' | 'reading_gym'>('stories');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [showPinyin, setShowPinyin] = useState(globalShowHanzi);
  const [toneColors, setToneColors] = useState(initialToneColors);
  const [showTranslations, setShowTranslations] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  // Reading Fluency Gym (Palestra di Lettura) state
  const [gymSeed, setGymSeed] = useState(1);
  const [gymCursor, setGymCursor] = useState(0);
  const [gymPicked, setGymPicked] = useState<number | null>(null);
  const [gymShowPinyinLine, setGymShowPinyinLine] = useState(true);
  const [gymShowTrans, setGymShowTrans] = useState(false);
  const [gymCorrect, setGymCorrect] = useState(0);
  const [gymAnswered, setGymAnswered] = useState(0);
  const [gymStartTs, setGymStartTs] = useState<number>(() => Date.now());
  const [gymLastSecs, setGymLastSecs] = useState<number | null>(null);
  const [gymInspectedTok, setGymInspectedTok] = useState<StoryToken | null>(null);

  useEffect(() => {
    setShowPinyin(globalShowHanzi);
  }, [globalShowHanzi]);

  const [selectedToken, setSelectedToken] = useState<{
    token: StoryToken;
    sentenceId: string;
  } | null>(null);
  const [playingSentenceIdx, setPlayingSentenceIdx] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const playTokenRef = useRef(0);

  // Story comprehension quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setFilterLevel(level);
  }, [level]);

  // Clean up audio on unmount or story switch
  useEffect(() => {
    return () => {
      playTokenRef.current += 1;
      stopAudio();
    };
  }, []);

  const vocabByHanzi = useMemo(() => {
    const map = new Map<string, VocabItem>();
    for (const v of allVocab) {
      const clean = v.hanzi.split('/')[0].trim();
      if (!map.has(clean)) map.set(clean, v);
      if (v.hanzi !== clean && !map.has(v.hanzi)) map.set(v.hanzi, v);
    }
    return map;
  }, [allVocab]);

  const storiesForLevel = useMemo(
    () => getStoriesByLevel(filterLevel),
    [filterLevel]
  );

  const activeStory: GradedStory | null = useMemo(
    () => GRADED_STORIES.find((s) => s.id === activeStoryId) || null,
    [activeStoryId]
  );

  const completedSet = useMemo(() => new Set(completedStoryIds), [completedStoryIds]);

  const stopStoryPlayback = () => {
    playTokenRef.current += 1;
    stopAudio();
    setIsPlayingAll(false);
    setPlayingSentenceIdx(null);
  };

  const openStory = (story: GradedStory) => {
    stopStoryPlayback();
    setActiveStoryId(story.id);
    setSelectedToken(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const effectiveRate = slowMode ? 0.72 : Math.min(1.05, audioSpeed * 0.92);

  const playSentence = (idx: number) => {
    if (!activeStory) return;
    stopStoryPlayback();
    const sent = activeStory.sentences[idx];
    if (!sent) return;
    const text = sent.tokens.map((t) => t.zh).join('');
    const myRun = ++playTokenRef.current;
    setPlayingSentenceIdx(idx);
    speakSingleText(text, effectiveRate, sent.speaker || 'n', () => {
      if (playTokenRef.current === myRun) {
        setPlayingSentenceIdx(null);
      }
    });
  };

  const togglePlayFullStory = () => {
    if (!activeStory) return;
    if (isPlayingAll) {
      stopStoryPlayback();
      return;
    }
    stopStoryPlayback();
    const myRun = ++playTokenRef.current;
    setIsPlayingAll(true);

    const playNext = (idx: number) => {
      if (playTokenRef.current !== myRun || idx >= activeStory.sentences.length) {
        if (playTokenRef.current === myRun) {
          setIsPlayingAll(false);
          setPlayingSentenceIdx(null);
        }
        return;
      }
      const sent = activeStory.sentences[idx];
      const text = sent.tokens.map((t) => t.zh).join('');
      setPlayingSentenceIdx(idx);
      speakSingleText(text, effectiveRate, sent.speaker || 'n', () => {
        if (playTokenRef.current !== myRun) return;
        window.setTimeout(() => {
          if (playTokenRef.current === myRun) {
            playNext(idx + 1);
          }
        }, 420);
      });
    };

    playNext(0);
  };

  const handleTokenClick = (token: StoryToken, sentenceId: string) => {
    if (token.isPunct) return;
    stopStoryPlayback();
    setSelectedToken({ token, sentenceId });
    speakSingleText(token.zh, slowMode ? 0.72 : 0.9, 'n');
  };

  const matchedVocab: VocabItem | null = useMemo(() => {
    if (!selectedToken) return null;
    const { token } = selectedToken;
    if (token.vocabId) {
      const exact = allVocab.find((v) => v.id === token.vocabId);
      if (exact) return exact;
    }
    return vocabByHanzi.get(token.zh) || null;
  }, [selectedToken, allVocab, vocabByHanzi]);

  const isSelectedInSrs = Boolean(matchedVocab && srsCards[matchedVocab.id]);
  const favoriteSet = useMemo(() => new Set(favoriteVocabIds), [favoriteVocabIds]);
  const isSelectedFav = Boolean(matchedVocab && favoriteSet.has(matchedVocab.id));

  // Build randomized Reading Fluency Gym deck from all stories of the selected level
  const readingGymDeck = useMemo(() => {
    const items: { story: GradedStory; question: StoryQuizQuestion; key: string }[] = [];
    for (const story of storiesForLevel) {
      for (const q of story.quiz) {
        items.push({ story, question: q, key: `${story.id}_${q.id}` });
      }
    }
    // Deterministic-per-seed Fisher-Yates shuffle
    let s = gymSeed * 9301 + (filterLevel === 'hsk3' ? 79193 : filterLevel === 'hsk2' ? 49297 : 1237);
    const nextRand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }, [storiesForLevel, gymSeed, filterLevel]);

  const currentGymItem =
    readingGymDeck.length > 0 ? readingGymDeck[gymCursor % readingGymDeck.length] : null;

  const handlePickGymOption = (oIdx: number) => {
    if (gymPicked !== null || !currentGymItem) return;
    const elapsed = Math.max(1, Math.round((Date.now() - gymStartTs) / 1000));
    setGymLastSecs(elapsed);
    setGymPicked(oIdx);
    setGymAnswered((n) => n + 1);
    const isCorrect = oIdx === currentGymItem.question.correctIndex;
    if (isCorrect) {
      setGymCorrect((n) => n + 1);
    }
    onRecordReadingGymStep?.(isCorrect);
  };

  const handleNextGymItem = () => {
    stopStoryPlayback();
    setGymPicked(null);
    setGymShowTrans(false);
    setGymInspectedTok(null);
    setGymLastSecs(null);
    setGymStartTs(Date.now());
    setGymCursor((c) => c + 1);
  };

  const handleShuffleGym = () => {
    stopStoryPlayback();
    setGymSeed((n) => n + 1);
    setGymCursor(0);
    setGymPicked(null);
    setGymShowTrans(false);
    setGymInspectedTok(null);
    setGymLastSecs(null);
    setGymStartTs(Date.now());
  };

  const handleSubmitQuiz = () => {
    if (!activeStory) return;
    let right = 0;
    activeStory.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) right += 1;
    });
    setQuizSubmitted(true);
    onStoryCompleted(activeStory.id, right);
  };

  // =========================================================================
  // VIEW 1: STORY LIBRARY + READING FLUENCY GYM
  // =========================================================================
  if (!activeStory) {
    const doneCount = storiesForLevel.filter((s) => completedSet.has(s.id)).length;

    return (
      <div className="space-y-6 min-w-0 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            <span>{isEn ? 'Back to Study' : 'Torna a Studio'}</span>
          </button>

          <div
            className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-0.5"
            role="tablist"
            aria-label={isEn ? 'Story level' : 'Livello storie'}
          >
            {(['hsk1', 'hsk2', 'hsk3'] as HskLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={filterLevel === lvl}
                onClick={() => setFilterLevel(lvl)}
                className={`min-h-[34px] px-3.5 py-1 text-[13px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                  filterLevel === lvl
                    ? 'bg-[var(--ink)] text-[#FAF7F1]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lvl === 'hsk1' ? 'HSK 1' : lvl === 'hsk2' ? 'HSK 2' : 'HSK 3'}
              </button>
            ))}
          </div>
        </div>

        <header className="space-y-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {filterLevel === 'hsk1' ? 'HSK 1' : filterLevel === 'hsk2' ? 'HSK 2' : 'HSK 3'} ·{' '}
              {isEn ? 'Graded Reading' : 'Letture graduate'} ·{' '}
              <span className="tabular-nums">
                {doneCount}/{storiesForLevel.length}
              </span>
            </div>
            <h1 className="font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
              {isEn
                ? 'Graded Stories & Reading Gym'
                : 'Storie graduate e Palestra di Lettura'}
            </h1>
            <p className="text-[14px] text-[var(--muted)] max-w-2xl leading-relaxed">
              {isEn
                ? 'Read 20 original HSK 1–2 short stories with instant tap translation, or train reading speed and comprehension in randomized Reading Gym sprints.'
                : 'Leggi 20 racconti originali HSK 1–2 con traduzione al tocco e salvataggio SRS, oppure allena la lettura fluida nella Palestra di Lettura randomizzata.'}
            </p>
          </div>

          <div
            className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-1 gap-1"
            role="tablist"
            aria-label={isEn ? 'Reading mode' : 'Modalità lettura'}
          >
            <button
              type="button"
              role="tab"
              aria-selected={libraryTab === 'stories'}
              onClick={() => setLibraryTab('stories')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                libraryTab === 'stories'
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn
                ? `Story Library (${storiesForLevel.length})`
                : `Storie graduate (${storiesForLevel.length})`}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={libraryTab === 'reading_gym'}
              onClick={() => {
                setLibraryTab('reading_gym');
                setGymStartTs(Date.now());
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                libraryTab === 'reading_gym'
                  ? 'bg-[var(--hsk-red)] text-[#FAF7F1]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn ? 'Reading Fluency Gym' : 'Palestra di Lettura'}
            </button>
          </div>
        </header>

        {libraryTab === 'reading_gym' && currentGymItem ? (
          <div className="space-y-5">
            {/* Sprint status & toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] px-4 py-3">
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-[var(--muted)] tabular-nums">
                <span>
                  {isEn ? 'Passage' : 'Brano'}{' '}
                  <strong className="text-[var(--ink)]">
                    {(gymCursor % readingGymDeck.length) + 1}/{readingGymDeck.length}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn ? 'Accuracy' : 'Precisione'}{' '}
                  <strong className="text-[var(--ink)]">
                    {gymAnswered > 0 ? `${Math.round((gymCorrect / gymAnswered) * 100)}%` : '—'}
                  </strong>{' '}
                  ({gymCorrect}/{gymAnswered})
                </span>
                {gymLastSecs !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isEn ? 'Read time' : 'Tempo'}{' '}
                      <strong className="text-[var(--ink)]">{gymLastSecs}s</strong>
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGymShowPinyinLine((v) => !v)}
                  className={`min-h-[34px] rounded-[4px] border px-2.5 py-1 text-[12px] font-semibold cursor-pointer whitespace-nowrap ${
                    gymShowPinyinLine
                      ? 'border-[var(--ink)] bg-[var(--bg-sand)] text-[var(--ink)]'
                      : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)]'
                  }`}
                >
                  Pinyin {gymShowPinyinLine ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinyin((v) => !v)}
                  className={`min-h-[34px] rounded-[4px] border px-2.5 py-1 text-[12px] font-semibold cursor-pointer whitespace-nowrap ${
                    showPinyin
                      ? 'border-[var(--ink)] bg-[var(--bg-sand)] text-[var(--ink)]'
                      : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)]'
                  }`}
                >
                  {isEn ? 'Hanzi' : 'Caratteri'} {showPinyin ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={handleShuffleGym}
                  className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{isEn ? 'Shuffle' : 'Mescola'}</span>
                </button>
              </div>
            </div>

            {/* Reading Passage + Question */}
            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                    {currentGymItem.story.level.toUpperCase()} ·{' '}
                    {isEn ? currentGymItem.story.themeEn : currentGymItem.story.themeIt}
                  </div>
                  <h2 className="mt-0.5 text-[18px] font-bold text-[var(--ink)]">
                    <PinyinText text={currentGymItem.story.titlePy} toneColors={toneColors} />
                    {showPinyin && (
                      <span className="font-chinese text-[14px] font-normal text-[var(--muted)] ml-2">
                        ({currentGymItem.story.titleZh})
                      </span>
                    )}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const fullZh = currentGymItem.story.sentences
                      .map((s) => s.tokens.map((t) => t.zh).join(''))
                      .join(' ');
                    speakSingleText(fullZh, effectiveRate, 'n');
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{isEn ? 'Listen passage' : 'Ascolta brano'}</span>
                </button>
              </div>

              {/* Tappable fluent text block */}
              <div className="space-y-3">
                {currentGymItem.story.sentences.map((sent) => (
                  <div key={sent.id} className="space-y-1">
                    <div className="flex flex-wrap items-end gap-x-1.5 gap-y-2 leading-snug">
                      {sent.tokens.map((tok, idx) => {
                        if (tok.isPunct) {
                          return (
                            <span
                              key={`${sent.id}_g_${idx}`}
                              className="text-[17px] text-[var(--muted)] select-none self-center"
                            >
                              {tok.zh}
                            </span>
                          );
                        }
                        const isInsp = gymInspectedTok?.zh === tok.zh && gymInspectedTok?.py === tok.py;
                        return (
                          <button
                            key={`${sent.id}_g_${idx}`}
                            type="button"
                            onClick={() => {
                              setGymInspectedTok(tok);
                              speakSingleText(tok.zh, 0.88, 'n');
                            }}
                            className={`inline-flex flex-col items-center rounded-[4px] px-1.5 py-0.5 transition-colors cursor-pointer ${
                              isInsp
                                ? 'bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] ring-1 ring-[var(--hsk-red)]/40'
                                : 'hover:bg-[var(--bg-sand)] text-[var(--ink)]'
                            }`}
                          >
                            {(gymShowPinyinLine || !showPinyin) && (
                              <span className="text-[15px] sm:text-[16px] font-semibold leading-tight">
                                <PinyinText text={tok.py || tok.zh} toneColors={toneColors} />
                              </span>
                            )}
                            {showPinyin && (
                              <span
                                className={`font-chinese leading-tight ${
                                  gymShowPinyinLine
                                    ? 'text-[13px] text-[var(--muted)] mt-0.5'
                                    : 'text-[19px] font-medium text-[var(--ink)]'
                                }`}
                              >
                                {tok.zh}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {gymShowTrans && (
                      <p className="text-[12px] text-[var(--muted)]">
                        {isEn ? sent.en : sent.it}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Inline tap-word tooltip */}
              {gymInspectedTok && (
                <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5 text-[13px]">
                    <span className="font-bold text-[16px] text-[var(--ink)]">
                      <PinyinText text={gymInspectedTok.py || gymInspectedTok.zh} toneColors={toneColors} />
                    </span>
                    <span className="font-chinese text-[15px] text-[var(--muted)]">
                      {gymInspectedTok.zh}
                    </span>
                    <span className="text-[var(--ink)] font-medium">
                      — {isEn ? gymInspectedTok.en : gymInspectedTok.it}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGymInspectedTok(null)}
                    className="text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {isEn ? 'Hide' : 'Chiudi'}
                  </button>
                </div>
              )}

              {/* Focused comprehension question */}
              <div className="pt-4 border-t border-[var(--border)] space-y-3">
                <div className="text-[14px] font-bold text-[var(--ink)]">
                  <PinyinProse
                    text={
                      isEn
                        ? currentGymItem.question.promptEn
                        : currentGymItem.question.promptIt
                    }
                    toneColors={toneColors}
                    showHanzi={showPinyin}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {currentGymItem.question.options.map((opt, oIdx) => {
                    const isPicked = gymPicked === oIdx;
                    const isRight = oIdx === currentGymItem.question.correctIndex;
                    let cls =
                      'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]';
                    if (gymPicked !== null) {
                      if (isRight) {
                        cls =
                          'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]';
                      } else if (isPicked && !isRight) {
                        cls =
                          'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                      }
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={gymPicked !== null}
                        onClick={() => handlePickGymOption(oIdx)}
                        className={`min-h-[46px] rounded-[5px] border px-3 py-2 text-left text-[13px] font-semibold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <div>{isEn ? opt.en : opt.it}</div>
                        {opt.zh && (
                          <div className="text-[12px] opacity-85 mt-0.5">
                            <span>{hanziToPinyin(opt.zh)}</span>
                            {showPinyin && (
                              <span className="font-chinese opacity-75 ml-1">({opt.zh})</span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {gymPicked !== null && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 max-w-xl">
                      <div
                        className={`text-[13px] font-bold ${
                          gymPicked === currentGymItem.question.correctIndex
                            ? 'text-[var(--forest-green)]'
                            : 'text-[var(--hsk-red-dark)]'
                        }`}
                      >
                        {gymPicked === currentGymItem.question.correctIndex
                          ? isEn
                            ? 'Correct comprehension!'
                            : 'Comprensione corretta!'
                          : isEn
                          ? 'Review the key sentence:'
                          : 'Rivedi la frase chiave:'}
                      </div>
                      <p className="text-[12px] text-[var(--muted)]">
                        <PinyinProse
                          text={
                            isEn
                              ? currentGymItem.question.explanationEn
                              : currentGymItem.question.explanationIt
                          }
                          toneColors={toneColors}
                          showHanzi={showPinyin}
                        />
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setGymShowTrans((v) => !v)}
                        className="min-h-[38px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer whitespace-nowrap"
                      >
                        {gymShowTrans
                          ? isEn
                            ? 'Hide IT/EN'
                            : 'Nascondi traduzione'
                          : isEn
                          ? 'Show translation'
                          : 'Mostra traduzione'}
                      </button>
                      <button
                        type="button"
                        onClick={handleNextGymItem}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-1.5 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer whitespace-nowrap"
                      >
                        <span>{isEn ? 'Next passage' : 'Prossimo brano'}</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
        <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
          {storiesForLevel.map((story) => {
            const isDone = completedSet.has(story.id);
            const best = storyQuizBest[story.id];
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(story)}
                className="group w-full py-4 px-1 text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-[var(--bg-sand)]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-6 pt-1 text-xs font-semibold text-[var(--muted)] tabular-nums shrink-0">
                    {String(story.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-[17px] font-bold text-[var(--ink)]">
                        <PinyinText text={story.titlePy} toneColors={toneColors} />
                      </span>
                      <span className="text-[14px] font-medium text-[var(--muted)]">
                        — {isEn ? story.titleEn : story.titleIt}
                      </span>
                      {showPinyin && (
                        <span className="font-chinese text-[13px] text-[var(--muted-light)]">
                          ({story.titleZh})
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-[var(--muted)]">
                      <span>{isEn ? story.themeEn : story.themeIt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {story.sentences.length} {isEn ? 'sentences' : 'frasi'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">~{story.minutes} min</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-9 sm:pl-0 shrink-0">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--forest-green)] tabular-nums">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.7} />
                      <span>
                        {typeof best === 'number'
                          ? `${best}/${story.quiz.length}`
                          : isEn
                          ? 'Completed'
                          : 'Letta'}
                      </span>
                    </span>
                  ) : (
                    <span className="text-[12px] font-semibold text-[var(--hsk-red)] group-hover:underline">
                      {isEn ? 'Read story' : 'Leggi storia'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE STORY TWO-ZONE READER
  // =========================================================================
  const allQuizAnswered = activeStory.quiz.every(
    (q) => typeof quizAnswers[q.id] === 'number'
  );
  const quizCorrectCount = activeStory.quiz.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            stopStoryPlayback();
            setActiveStoryId(null);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'All stories' : 'Tutte le storie'}</span>
        </button>

        {/* Reader controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlayFullStory}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingAll
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'bg-[var(--hsk-red)] text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)]'
            }`}
          >
            {isPlayingAll ? (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
            ) : (
              <Play className="h-3.5 w-3.5" strokeWidth={1.8} />
            )}
            <span>
              {isPlayingAll
                ? isEn
                  ? 'Stop audio'
                  : 'Ferma audio'
                : isEn
                ? 'Listen all'
                : 'Ascolta tutta'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`min-h-[38px] rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              slowMode
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)] hover:border-[var(--ink)]'
            }`}
          >
            {slowMode ? '0.7×' : '1.0×'}
          </button>

          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className={`min-h-[38px] rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              showPinyin
                ? 'border-[var(--ink)] bg-[var(--bg-sand)] text-[var(--ink)]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)]'
            }`}
          >
            {isEn ? 'Characters' : 'Caratteri'} {showPinyin ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setToneColors((v) => !v)}
            className={`min-h-[38px] rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              toneColors
                ? 'border-[var(--slate-teal)] bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]'
                : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)]'
            }`}
          >
            {isEn ? 'Tones' : 'Toni'}
          </button>

          <button
            type="button"
            onClick={() => setShowTranslations((v) => !v)}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {showTranslations ? (
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
            <span>{isEn ? 'Translation' : 'Traduzione'}</span>
          </button>
        </div>
      </div>

      {/* Story Title Header (Pinyin-first) */}
      <header className="space-y-1">
        <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
          {activeStory.level === 'hsk1' ? 'HSK 1' : activeStory.level === 'hsk2' ? 'HSK 2' : 'HSK 3'} ·{' '}
          {isEn ? `Story ${activeStory.order}` : `Storia ${activeStory.order}`} ·{' '}
          {isEn ? activeStory.themeEn : activeStory.themeIt}
        </div>
        <h1 className="text-[26px] sm:text-[32px] font-bold text-[var(--ink)] leading-snug">
          <PinyinText text={activeStory.titlePy} toneColors={toneColors} />
        </h1>
        {showPinyin && (
          <div className="font-chinese text-[16px] font-medium text-[var(--muted)]">
            {activeStory.titleZh}
          </div>
        )}
        <p className="font-editorial text-[16px] text-[var(--muted)]">
          {isEn ? activeStory.titleEn : activeStory.titleIt}
        </p>
      </header>

      {/* Two-Zone Sandbox: Reading Sheet + Contextual Word Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Zone: Interactive Story Sheet */}
        <section
          className="lg:col-span-8 rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5"
          aria-label={isEn ? 'Story text' : 'Testo della storia'}
        >
          <div className="text-[12px] text-[var(--muted)] pb-3 border-b border-[var(--border)] flex items-center justify-between gap-2">
            <span>
              {isEn
                ? 'Tap any Chinese word for instant meaning and pronunciation.'
                : 'Tocca qualsiasi parola cinese per traduzione, pronuncia e salvataggio SRS.'}
            </span>
          </div>

          <div className="space-y-5">
            {activeStory.sentences.map((sentence, idx) => {
              const isActiveAudio = playingSentenceIdx === idx;
              return (
                <div
                  key={sentence.id}
                  className={`rounded-[5px] p-3 transition-colors ${
                    isActiveAudio
                      ? 'bg-[var(--bg-sand)]/70'
                      : 'hover:bg-[var(--bg-cream)]/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => playSentence(idx)}
                      aria-label={
                        isEn
                          ? `Listen sentence ${idx + 1}`
                          : `Ascolta frase ${idx + 1}`
                      }
                      className={`mt-1 h-9 w-9 rounded-[5px] border shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                        isActiveAudio
                          ? 'border-[var(--hsk-red)] bg-[var(--hsk-red)] text-[#FAF7F1]'
                          : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-end gap-x-1.5 gap-y-2.5 leading-snug">
                        {sentence.tokens.map((tok, tIdx) => {
                          if (tok.isPunct) {
                            return (
                              <span
                                key={`${sentence.id}_${tIdx}`}
                                className="text-[18px] text-[var(--muted)] select-none pr-0.5 self-center"
                              >
                                {tok.zh === '，'
                                  ? ','
                                  : tok.zh === '。'
                                  ? '.'
                                  : tok.zh === '？'
                                  ? '?'
                                  : tok.zh === '！'
                                  ? '!'
                                  : tok.zh}
                              </span>
                            );
                          }
                          const isSelected =
                            selectedToken?.sentenceId === sentence.id &&
                            selectedToken.token.zh === tok.zh &&
                            selectedToken.token.py === tok.py;
                          return (
                            <button
                              key={`${sentence.id}_${tIdx}`}
                              type="button"
                              onClick={() => handleTokenClick(tok, sentence.id)}
                              className={`inline-flex flex-col items-center rounded-[4px] px-1.5 py-1 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)] ring-1 ring-[var(--hsk-red)]/50'
                                  : 'hover:bg-[var(--bg-sand)] text-[var(--ink)]'
                              }`}
                            >
                              <span className="text-[17px] sm:text-[19px] font-semibold leading-tight">
                                <PinyinText text={tok.py || tok.zh} toneColors={toneColors} />
                              </span>
                              {showPinyin && (
                                <span className="font-chinese text-[13px] font-normal text-[var(--muted)] leading-tight mt-0.5">
                                  {tok.zh}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showTranslations && (
                        <p className="mt-2 text-[13px] text-[var(--muted)] leading-relaxed">
                          {isEn ? sentence.en : sentence.it}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Zone: Contextual Word Inspector (Pinyin-first) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[76px]">
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5">
            {selectedToken ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border)]">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {isEn ? 'Selected word' : 'Parola selezionata'}
                    </div>
                    {selectedToken.token.py && (
                      <div className="mt-1 text-[28px] font-bold leading-tight text-[var(--ink)]">
                        <PinyinText text={selectedToken.token.py} toneColors={toneColors} />
                      </div>
                    )}
                    {showPinyin && (
                      <div className="mt-0.5 font-chinese text-[17px] font-medium text-[var(--muted)]">
                        {selectedToken.token.zh}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedToken(null)}
                    aria-label={isEn ? 'Close word panel' : 'Chiudi scheda parola'}
                    className="h-8 w-8 rounded-[5px] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                    {isEn ? 'Meaning' : 'Significato'}
                  </div>
                  <p className="mt-1 text-[16px] font-semibold text-[var(--ink)]">
                    {isEn
                      ? selectedToken.token.en || matchedVocab?.meaning
                      : selectedToken.token.it || matchedVocab?.meaning}
                  </p>
                  {matchedVocab && (
                    <p className="mt-2 text-[12px] text-[var(--muted)] leading-relaxed">
                      {isEn ? 'HSK Dictionary match:' : 'Presente nel lessico HSK:'}{' '}
                      <span className="font-semibold text-[var(--ink)]">
                        {matchedVocab.examplePinyin}
                      </span>
                      {showPinyin && (
                        <>
                          {' '}
                          <span className="font-chinese text-[11px] opacity-75">
                            ({matchedVocab.exampleHanzi})
                          </span>
                        </>
                      )}{' '}
                      — {matchedVocab.exampleIt}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(selectedToken.token.zh, 0.9, 'n')
                      }
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" strokeWidth={1.6} />
                      <span>{isEn ? 'Normal' : 'Ascolta'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(selectedToken.token.zh, 0.65, 'n')
                      }
                      className="min-h-[40px] inline-flex items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer tabular-nums"
                    >
                      0.7×
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenWritingModal({
                        zh: selectedToken.token.zh,
                        py: selectedToken.token.py || '',
                        it: selectedToken.token.it || '',
                        en: selectedToken.token.en || '',
                      })
                    }
                    className="min-h-[40px] w-full inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-2 text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/60 transition-colors cursor-pointer"
                  >
                    <PenTool className="h-4 w-4 text-[var(--muted)]" strokeWidth={1.6} />
                    <span>{isEn ? 'Practice writing (Tianzige)' : 'Esercita scrittura Tianzige'}</span>
                  </button>

                  {matchedVocab && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAddVocabToSrs(matchedVocab.id)}
                        className={`min-h-[42px] w-full inline-flex items-center justify-center gap-1.5 rounded-[5px] px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                          isSelectedInSrs
                            ? 'border border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]'
                            : 'bg-[var(--ink)] text-[#FAF7F1] hover:bg-[#302E2B]'
                        }`}
                      >
                        {isSelectedInSrs ? (
                          <BookmarkCheck className="h-4 w-4" strokeWidth={1.7} />
                        ) : (
                          <BookmarkPlus className="h-4 w-4" strokeWidth={1.7} />
                        )}
                        <span>
                          {isSelectedInSrs
                            ? isEn
                              ? 'Saved in SRS Flashcards'
                              : 'Nel mazzo Flashcard SRS'
                            : isEn
                            ? 'Save to SRS Flashcards'
                            : 'Aggiungi alle Flashcard SRS'}
                        </span>
                      </button>

                      {onToggleFavoriteVocab && (
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteVocab(matchedVocab.id)}
                          className={`min-h-[38px] w-full inline-flex items-center justify-center gap-1.5 rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                            isSelectedFav
                              ? 'border-[var(--gold)] bg-[var(--gold-light)] text-[var(--ink)]'
                              : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isSelectedFav ? 'fill-[var(--gold)] text-[var(--gold)]' : ''}`}
                            strokeWidth={1.7}
                          />
                          <span>
                            {isSelectedFav
                              ? isEn
                                ? 'Saved in Favorites'
                                : 'Nei tuoi Preferiti'
                              : isEn
                              ? 'Add to Favorites'
                              : 'Aggiungi ai Preferiti'}
                          </span>
                        </button>
                      )}

                      {onSaveVocabNote && (
                        <div className="pt-1">
                          <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)] mb-1">
                            {isEn ? 'Personal mnemonic note' : 'Nota mnemonica personale'}
                          </label>
                          <input
                            type="text"
                            value={vocabNotes[matchedVocab.id] || ''}
                            onChange={(e) => onSaveVocabNote(matchedVocab.id, e.target.value)}
                            placeholder={
                              isEn ? 'Add your own memory cue...' : 'Scrivi un trucco per ricordarla...'
                            }
                            className="w-full min-h-[36px] rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1.5 text-[12px] text-[var(--ink)] placeholder:text-[var(--muted-light)] focus:border-[var(--ink)] focus:outline-none"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <BookOpen
                  className="h-7 w-7 mx-auto text-[var(--muted)]"
                  strokeWidth={1.5}
                />
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  {isEn ? 'Tap a word to inspect it' : 'Tocca una parola del testo'}
                </div>
                <p className="text-[12px] text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? 'You will see its Pinyin, translation, slow audio, Tianzige stroke guide, and one-click SRS flashcard saving.'
                    : 'Vedrai subito pinyin, significato, audio lento, guida tratti Tianzige e salvataggio rapido nelle Flashcard SRS.'}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Comprehension Mini-Quiz (3 questions) */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Comprehension check' : 'Verifica comprensione'}
            </div>
            <h2 className="font-editorial text-[20px] font-semibold text-[var(--ink)]">
              {isEn ? '3 quick questions on the story' : '3 domande lampo sulla storia'}
            </h2>
          </div>
          {quizSubmitted && (
            <span className="text-[13px] font-bold text-[var(--forest-green)] tabular-nums">
              {quizCorrectCount}/{activeStory.quiz.length}{' '}
              {isEn ? 'correct' : 'corrette'}
            </span>
          )}
        </div>

        <div className="space-y-5">
          {activeStory.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[q.id];
            return (
              <div key={q.id} className="space-y-2.5">
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  <span className="text-[var(--muted)] tabular-nums mr-1.5">
                    0{qIdx + 1}.
                  </span>
                  <PinyinProse
                    text={isEn ? q.promptEn : q.promptIt}
                    toneColors={toneColors}
                    showHanzi={showPinyin}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = chosen === oIdx;
                    const isRight = oIdx === q.correctIndex;
                    let cls =
                      'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]';
                    if (quizSubmitted) {
                      if (isRight) {
                        cls =
                          'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]';
                      } else if (isPicked && !isRight) {
                        cls =
                          'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]';
                      }
                    } else if (isPicked) {
                      cls = 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                        }
                        className={`min-h-[44px] rounded-[5px] border px-3 py-2 text-left text-[13px] font-semibold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <div>
                          <PinyinProse
                            text={isEn ? opt.en : opt.it}
                            toneColors={toneColors}
                            showHanzi={showPinyin}
                          />
                        </div>
                        {opt.zh && (
                          <div className="text-[12px] opacity-85 mt-0.5">
                            <span className="font-semibold">
                              {hanziToPinyin(opt.zh)}
                            </span>
                            {showPinyin && (
                              <>
                                {' '}
                                <span className="font-chinese opacity-75">({opt.zh})</span>
                              </>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-[12px] text-[var(--muted)]">
                    <PinyinProse
                      text={isEn ? q.explanationEn : q.explanationIt}
                      toneColors={toneColors}
                      showHanzi={showPinyin}
                    />
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          {!quizSubmitted ? (
            <button
              type="button"
              disabled={!allQuizAnswered}
              onClick={handleSubmitQuiz}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] disabled:opacity-45 transition-colors cursor-pointer"
            >
              <Check className="h-4 w-4" strokeWidth={1.8} />
              <span>{isEn ? 'Check answers & complete story' : 'Controlla risposte e completa'}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--forest-green)]">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} />
                <span>
                  {isEn ? 'Story marked as completed' : 'Storia segnata come completata'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  stopStoryPlayback();
                  setActiveStoryId(null);
                }}
                className="min-h-[40px] rounded-[5px] border border-[var(--ink)] px-4 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-sand)]/70 transition-colors cursor-pointer"
              >
                {isEn ? 'Choose next story' : 'Scegli un’altra storia'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
