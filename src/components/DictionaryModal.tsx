import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  BookText,
  Check,
  PenTool,
  Search,
  Star,
  StickyNote,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  AudioSpeed,
  HskLevel,
  SrsCardState,
  VocabItem,
  WritingTargetItem,
} from '../types';
import { GRADED_STORIES } from '../data/gradedStoriesData';
import { getLessonsByLevel } from '../data/hsk2LessonsBank';
import { speakSingleText } from '../utils/audioEngine';
import { PinyinProse } from '../utils/pinyinProse';
import { PinyinText } from '../utils/toneColor';

interface DictionaryModalProps {
  open: boolean;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
  allVocab: VocabItem[];
  srsCards: Record<string, SrsCardState>;
  favoriteVocabIds: string[];
  vocabNotes: Record<string, string>;
  initialFilter?: 'all' | 'hsk1' | 'hsk2' | 'hsk3' | 'favorites' | 'notes';
  onClose: () => void;
  onToggleFavorite: (vocabId: string) => void;
  onSaveNote: (vocabId: string, note: string) => void;
  onAddVocabToSrs: (vocabId: string) => void;
  onOpenWritingModal: (target: WritingTargetItem) => void;
}

function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[üǖǘǚǜ]/gi, 'u')
    .toLowerCase();
}

export const DictionaryModal: React.FC<DictionaryModalProps> = ({
  open,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
  allVocab,
  srsCards,
  favoriteVocabIds,
  vocabNotes,
  initialFilter = 'all',
  onClose,
  onToggleFavorite,
  onSaveNote,
  onAddVocabToSrs,
  onOpenWritingModal,
}) => {
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'hsk1' | 'hsk2' | 'hsk3' | 'favorites' | 'notes'>(
    initialFilter
  );
  const [selectedId, setSelectedId] = useState<string>('');
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const favoriteSet = useMemo(() => new Set(favoriteVocabIds), [favoriteVocabIds]);

  useEffect(() => {
    if (open) {
      setFilter(initialFilter);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [open, initialFilter]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const indexedVocab = useMemo(
    () =>
      allVocab.map((v) => ({
        item: v,
        searchPy: stripDiacritics(v.pinyin).replace(/\s+/g, ''),
        searchPySpaced: stripDiacritics(v.pinyin),
        searchMeaning: stripDiacritics(v.meaning),
        cleanHanzi: v.hanzi.split('/')[0].trim(),
      })),
    [allVocab]
  );

  const filtered = useMemo(() => {
    const qRaw = query.trim();
    const qNorm = stripDiacritics(qRaw);
    const qCompact = qNorm.replace(/\s+/g, '');

    return indexedVocab
      .filter(({ item, searchPy, searchPySpaced, searchMeaning }) => {
        const lvl: HskLevel = item.level || 'hsk1';
        if (filter === 'hsk1' && lvl !== 'hsk1') return false;
        if (filter === 'hsk2' && lvl !== 'hsk2') return false;
        if (filter === 'hsk3' && lvl !== 'hsk3') return false;
        if (filter === 'favorites' && !favoriteSet.has(item.id)) return false;
        if (filter === 'notes' && !(vocabNotes[item.id] || '').trim()) return false;
        if (!qRaw) return true;
        return (
          searchPy.includes(qCompact) ||
          searchPySpaced.includes(qNorm) ||
          searchMeaning.includes(qNorm) ||
          item.hanzi.includes(qRaw)
        );
      })
      .map((entry) => entry.item);
  }, [indexedVocab, query, filter, favoriteSet, vocabNotes]);

  const activeWord: VocabItem | null = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((v) => v.id === selectedId) || filtered[0];
  }, [filtered, selectedId]);

  useEffect(() => {
    if (activeWord) {
      setNoteDraft(vocabNotes[activeWord.id] || '');
      setNoteSavedFlash(false);
    }
  }, [activeWord?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cross-references in lessons & stories for the selected word
  const appearances = useMemo(() => {
    if (!activeWord) return { lessons: [] as string[], stories: [] as string[] };
    const cleanZh = activeWord.hanzi.split('/')[0].trim();
    const allLessons = [
      ...getLessonsByLevel('hsk1'),
      ...getLessonsByLevel('hsk2'),
      ...getLessonsByLevel('hsk3'),
    ];
    const matchedLessons = allLessons
      .filter(
        (l) =>
          l.vocab.some((lv) => lv.zh.includes(cleanZh)) ||
          l.keyPhrase.zh.includes(cleanZh)
      )
      .slice(0, 3)
      .map((l) => `${l.id.startsWith('hsk3') ? 'HSK 3' : l.id.startsWith('hsk2') ? 'HSK 2' : 'HSK 1'} L${l.number}`);

    const matchedStories = GRADED_STORIES.filter((s) =>
      s.sentences.some((sent) => sent.tokens.some((t) => t.zh === cleanZh))
    )
      .slice(0, 3)
      .map((s) => (isEn ? s.titleEn : s.titleIt));

    return { lessons: matchedLessons, stories: matchedStories };
  }, [activeWord, isEn]);

  if (!open) return null;

  const handleSaveCurrentNote = () => {
    if (!activeWord) return;
    onSaveNote(activeWord.id, noteDraft.trim());
    setNoteSavedFlash(true);
    window.setTimeout(() => setNoteSavedFlash(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-dict-title"
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[8px] border border-[var(--border)] bg-[var(--paper-bg)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header + Search */}
        <div className="p-4 sm:p-5 border-b border-[var(--border)] bg-[var(--card-white)] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {isEn
                  ? `100% Offline Glossary · ${allVocab.length} Words`
                  : `Glossario 100% Offline · ${allVocab.length} Vocaboli`}
              </div>
              <h2
                id="offline-dict-title"
                className="font-editorial text-xl font-semibold text-[var(--ink)]"
              >
                {isEn ? 'HSK 1–3 Instant Dictionary' : 'Dizionario Rapido HSK 1–3'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              aria-label={isEn ? 'Close dictionary' : 'Chiudi dizionario'}
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search pinyin (no tones needed), meaning, or hanzi...'
                    : 'Cerca per pinyin (anche senza accenti), italiano o hanzi...'
                }
                className="w-full min-h-[42px] rounded-[5px] border border-[var(--border-strong)] bg-[var(--paper-bg)] pl-9 pr-3 py-2 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-light)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1" role="tablist">
              {(
                [
                  { id: 'all', it: `Tutti (${allVocab.length})`, en: `All (${allVocab.length})` },
                  { id: 'hsk1', it: 'HSK 1', en: 'HSK 1' },
                  { id: 'hsk2', it: 'HSK 2', en: 'HSK 2' },
                  { id: 'hsk3', it: 'HSK 3', en: 'HSK 3' },
                  {
                    id: 'favorites',
                    it: `Preferiti (${favoriteVocabIds.length})`,
                    en: `Favorites (${favoriteVocabIds.length})`,
                  },
                  {
                    id: 'notes',
                    it: `Note (${Object.values(vocabNotes).filter((n) => n.trim()).length})`,
                    en: `Notes (${Object.values(vocabNotes).filter((n) => n.trim()).length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[38px] rounded-[4px] border px-2.5 py-1 text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    filter === tab.id
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isEn ? tab.en : tab.it}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Body: Two-Zone Master / Detail */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left list */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[var(--border)] overflow-y-auto max-h-[34vh] md:max-h-none divide-y divide-[var(--border)] bg-[var(--paper-bg)]">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[var(--muted)]">
                {filter === 'favorites'
                  ? isEn
                    ? 'No favorite words yet. Tap the star icon on any word to save it here.'
                    : 'Nessun preferito salvato. Tocca la stellina su una parola per aggiungerla qui.'
                  : filter === 'notes'
                  ? isEn
                    ? 'No personal notes yet. Select any word and write a mnemonic note.'
                    : 'Nessuna nota personale salvata. Seleziona una parola e aggiungi un trucco mnemonico.'
                  : isEn
                  ? 'No matching words found.'
                  : 'Nessuna parola trovata con questa ricerca.'}
              </div>
            ) : (
              filtered.slice(0, 120).map((word) => {
                const isSelected = activeWord?.id === word.id;
                const isFav = favoriteSet.has(word.id);
                const hasNote = Boolean((vocabNotes[word.id] || '').trim());
                return (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => setSelectedId(word.id)}
                    className={`w-full px-4 py-3 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--card-white)] border-r-2 border-r-[var(--hsk-red)]'
                        : 'hover:bg-[var(--bg-sand)]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-[15px] font-bold text-[var(--ink)]">
                          <PinyinText text={word.pinyin} toneColors={toneColors} />
                        </span>
                        {showHanzi && (
                          <span className="font-chinese text-[13px] text-[var(--muted)]">
                            {word.hanzi}
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[var(--muted)] truncate mt-0.5">
                        {word.meaning}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {hasNote && (
                        <StickyNote className="h-3.5 w-3.5 text-[var(--slate-teal)]" strokeWidth={1.7} />
                      )}
                      {isFav && (
                        <Star className="h-3.5 w-3.5 text-[var(--gold)] fill-[var(--gold)]" strokeWidth={1.7} />
                      )}
                      <span className="text-[10px] font-bold uppercase text-[var(--muted-light)]">
                        {(word.level || 'hsk1').toUpperCase()}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
            {filtered.length > 120 && (
              <div className="px-4 py-2.5 text-[11px] text-center text-[var(--muted)]">
                {isEn
                  ? `Showing first 120 of ${filtered.length} matches — refine your search.`
                  : `Mostrati i primi 120 di ${filtered.length} risultati — affina la ricerca.`}
              </div>
            )}
          </div>

          {/* Right detail panel */}
          <div className="md:col-span-7 overflow-y-auto p-4 sm:p-6 bg-[var(--card-white)]">
            {activeWord ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {(activeWord.level || 'hsk1').toUpperCase()} · {activeWord.category}
                      {activeWord.tones ? ` · Toni ${activeWord.tones}` : ''}
                    </div>
                    <div className="mt-1 text-[28px] sm:text-[32px] font-extrabold leading-tight text-[var(--ink)]">
                      <PinyinText text={activeWord.pinyin} toneColors={toneColors} />
                    </div>
                    {showHanzi && (
                      <div className="font-chinese text-[18px] text-[var(--muted)] mt-0.5">
                        {activeWord.hanzi}
                      </div>
                    )}
                    <div className="mt-1.5 text-[16px] font-semibold text-[var(--ink)]">
                      {activeWord.meaning}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakSingleText(activeWord.hanzi, 0.94 * audioSpeed, 'n')}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--slate-teal)] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[var(--slate-teal-dark)] cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" strokeWidth={1.7} />
                      <span>{isEn ? 'Listen' : 'Ascolta'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakSingleText(activeWord.hanzi, 0.7, 'n')}
                      className="min-h-[40px] rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-2 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                    >
                      0.7×
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(activeWord.id)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-2 text-[12px] font-semibold cursor-pointer transition-colors ${
                        favoriteSet.has(activeWord.id)
                          ? 'border-[var(--gold)] bg-[var(--gold-light)] text-[#7C4F0E]'
                          : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          favoriteSet.has(activeWord.id) ? 'fill-[var(--gold)] text-[var(--gold)]' : ''
                        }`}
                        strokeWidth={1.7}
                      />
                      <span>
                        {favoriteSet.has(activeWord.id)
                          ? isEn
                            ? 'Favorited'
                            : 'Preferito'
                          : isEn
                          ? 'Favorite'
                          : 'Salva'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Example sentence */}
                <div className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {isEn ? 'Example in context' : 'Frase d’esempio'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakSingleText(activeWord.exampleHanzi, 0.9 * audioSpeed, 'f')
                      }
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--slate-teal-dark)] hover:underline cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>{isEn ? 'Play sentence' : 'Ascolta frase'}</span>
                    </button>
                  </div>
                  <div className="text-[16px] font-bold text-[var(--ink)]">
                    <PinyinText text={activeWord.examplePinyin} toneColors={toneColors} />
                  </div>
                  {showHanzi && (
                    <div className="font-chinese text-[13px] text-[var(--muted)]">
                      {activeWord.exampleHanzi}
                    </div>
                  )}
                  <div className="text-[13px] text-[var(--muted)]">{activeWord.exampleIt}</div>
                </div>

                {/* Trap / Grammar Note */}
                {activeWord.trapNote && (
                  <div className="rounded-[5px] border border-[#E8D2AC] bg-[var(--gold-light)]/75 p-3.5 text-[13px] text-[#5C3D0A] leading-relaxed">
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#8A5B10] mb-1">
                      {isEn ? 'Usage & exam note' : 'Nota d’uso e d’esame'}
                    </div>
                    <PinyinProse
                      text={activeWord.trapNote}
                      toneColors={toneColors}
                      showHanzi={showHanzi}
                    />
                  </div>
                )}

                {/* Cross references (Lessons / Stories) */}
                {(appearances.lessons.length > 0 || appearances.stories.length > 0) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--muted)]">
                    {appearances.lessons.length > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                        <span>
                          {isEn ? 'Lessons:' : 'Lezioni:'}{' '}
                          <strong className="text-[var(--ink)]">
                            {appearances.lessons.join(' · ')}
                          </strong>
                        </span>
                      </span>
                    )}
                    {appearances.stories.length > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <BookText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                        <span>
                          {isEn ? 'Stories:' : 'Storie:'}{' '}
                          <strong className="text-[var(--ink)]">
                            {appearances.stories.join(' · ')}
                          </strong>
                        </span>
                      </span>
                    )}
                  </div>
                )}

                {/* Quick Study Actions (SRS + Tianzige) */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddVocabToSrs(activeWord.id)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors ${
                      srsCards[activeWord.id]
                        ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]'
                        : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    {srsCards[activeWord.id] ? (
                      <BookmarkCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
                    ) : (
                      <BookmarkPlus className="h-3.5 w-3.5" strokeWidth={1.7} />
                    )}
                    <span>
                      {srsCards[activeWord.id]
                        ? isEn
                          ? 'In SRS Flashcards'
                          : 'Già in Flashcard SRS'
                        : isEn
                        ? 'Add to SRS Flashcards'
                        : 'Aggiungi a Flashcard SRS'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenWritingModal({
                        zh: activeWord.hanzi.split('/')[0].trim(),
                        py: activeWord.pinyin,
                        it: activeWord.meaning,
                      })
                    }
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                  >
                    <PenTool className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>{isEn ? 'Practice Tianzige' : 'Scrivi su Tianzige'}</span>
                  </button>
                </div>

                {/* Personal Mnemonic Note Editor */}
                <div className="pt-4 border-t border-[var(--border)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dict-personal-note"
                      className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]"
                    >
                      {isEn ? 'Personal mnemonic note (saved locally)' : 'Nota mnemonica personale (salvata in locale)'}
                    </label>
                    {noteSavedFlash && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--forest-green)]">
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        {isEn ? 'Saved' : 'Salvata'}
                      </span>
                    )}
                  </div>
                  <textarea
                    id="dict-personal-note"
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Write your own memory trick, association, or reminder...'
                        : 'Scrivi un tuo trucco mnemonico, associazione o appunto personale...'
                    }
                    className="w-full rounded-[5px] border border-[var(--border)] bg-[var(--paper-bg)] p-2.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted-light)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    {noteDraft.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          setNoteDraft('');
                          onSaveNote(activeWord.id, '');
                        }}
                        className="min-h-[34px] rounded-[4px] border border-[var(--border)] px-3 py-1 text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        {isEn ? 'Clear' : 'Cancella'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveCurrentNote}
                      className="min-h-[34px] rounded-[4px] bg-[var(--ink)] px-3.5 py-1 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                    >
                      {isEn ? 'Save note' : 'Salva nota'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-[13px] text-[var(--muted)]">
                {isEn
                  ? 'Select a word from the list to inspect its details.'
                  : 'Seleziona una parola dall’elenco per vedere dettagli, audio e note.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
