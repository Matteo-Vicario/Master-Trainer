import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PenTool,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  HanziStructureKind,
  HskLevel,
  RadicalArea,
  RadicalEntry,
  WritingTargetItem,
} from '../types';
import { RADICALS_DATA, RADICAL_AREA_LABELS } from '../data/radicalsData';
import {
  CONFUSABLE_CHAR_GROUPS,
  type ConfusableCharGroup,
  type ConfusableCharItem,
} from '../data/confusableCharsData';
import { speakSingleText } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';

export type RadicalsViewTab =
  | 'atlas'
  | 'confusables'
  | 'quiz_confusables'
  | 'quiz_meaning'
  | 'quiz_intruder';

interface RadicalsViewProps {
  lang: AppLanguage;
  toneColors: boolean;
  masteredRadicalIds: string[];
  masteredConfusableIds?: string[];
  initialTab?: RadicalsViewTab;
  onMarkRadicalMastered: (radicalId: string) => void;
  onMarkConfusableMastered?: (groupId: string) => void;
  onOpenWritingModal: (target: WritingTargetItem) => void;
  onBack: () => void;
}

type ViewTab = RadicalsViewTab;

function StructureDiagram({
  kind,
  lang,
}: {
  kind: HanziStructureKind;
  lang: AppLanguage;
}) {
  const isEn = lang === 'en';
  const label =
    kind === 'left_right'
      ? isEn
        ? 'Left–Right'
        : 'Sinistra–Destra'
      : kind === 'top_bottom'
      ? isEn
        ? 'Top–Bottom'
        : 'Sopra–Sotto'
      : kind === 'enclosure'
      ? isEn
        ? 'Enclosure'
        : 'Cornice'
      : isEn
      ? 'Single unit'
      : 'Unitario';

  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)]">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="14"
          height="14"
          rx="1.5"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
        />
        {kind === 'left_right' && (
          <>
            <rect x="2" y="2" width="4.5" height="12" fill="var(--hsk-red)" fillOpacity="0.25" />
            <line x1="7" y1="1" x2="7" y2="15" stroke="var(--border-strong)" strokeWidth="1" />
          </>
        )}
        {kind === 'top_bottom' && (
          <>
            <rect x="2" y="2" width="12" height="4.5" fill="var(--hsk-red)" fillOpacity="0.25" />
            <line x1="1" y1="7" x2="15" y2="7" stroke="var(--border-strong)" strokeWidth="1" />
          </>
        )}
        {kind === 'enclosure' && (
          <path
            d="M2 14 V2 H14 V5 H5 V14 Z"
            fill="var(--hsk-red)"
            fillOpacity="0.28"
          />
        )}
        {kind === 'single' && (
          <rect x="3" y="3" width="10" height="10" fill="var(--slate-teal)" fillOpacity="0.22" />
        )}
      </svg>
      <span>{label}</span>
    </span>
  );
}

interface MeaningQuizItem {
  target: RadicalEntry;
  options: RadicalEntry[];
}

interface IntruderQuizItem {
  family: RadicalEntry;
  intruder: RadicalEntry;
  cards: {
    char: string;
    wordZh: string;
    py: string;
    it: string;
    en: string;
    isIntruder: boolean;
    radicalGlyph: string;
  }[];
}

function buildMeaningQuiz(indexSeed: number): MeaningQuizItem {
  const target = RADICALS_DATA[indexSeed % RADICALS_DATA.length];
  const distractors: RadicalEntry[] = [];
  let cursor = (indexSeed * 7 + 3) % RADICALS_DATA.length;
  while (distractors.length < 3) {
    const cand = RADICALS_DATA[cursor];
    if (cand.id !== target.id && !distractors.some((d) => d.id === cand.id)) {
      distractors.push(cand);
    }
    cursor = (cursor + 5) % RADICALS_DATA.length;
  }
  const options = [target, ...distractors].sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  // Rotate deterministically based on seed so position varies
  const shift = indexSeed % options.length;
  return {
    target,
    options: [...options.slice(shift), ...options.slice(0, shift)],
  };
}

function buildIntruderQuiz(indexSeed: number): IntruderQuizItem {
  const eligible = RADICALS_DATA.filter((r) => r.examples.length >= 3);
  const family = eligible[indexSeed % eligible.length];
  let intruderIdx = (indexSeed * 5 + 4) % RADICALS_DATA.length;
  while (RADICALS_DATA[intruderIdx].id === family.id) {
    intruderIdx = (intruderIdx + 1) % RADICALS_DATA.length;
  }
  const intruder = RADICALS_DATA[intruderIdx];
  const intruderEx = intruder.examples[0];

  const cards = [
    ...family.examples.slice(0, 3).map((ex) => ({
      char: ex.char,
      wordZh: ex.wordZh,
      py: ex.py,
      it: ex.it,
      en: ex.en,
      isIntruder: false,
      radicalGlyph: family.variants?.[0] || family.radical,
    })),
    {
      char: intruderEx.char,
      wordZh: intruderEx.wordZh,
      py: intruderEx.py,
      it: intruderEx.it,
      en: intruderEx.en,
      isIntruder: true,
      radicalGlyph: intruder.variants?.[0] || intruder.radical,
    },
  ];
  const shift = (indexSeed + 1) % cards.length;
  return {
    family,
    intruder,
    cards: [...cards.slice(shift), ...cards.slice(0, shift)],
  };
}

interface ConfusableQuizRound {
  group: ConfusableCharGroup;
  target: ConfusableCharItem;
  choices: ConfusableCharItem[];
}

function buildConfusableQuizRound(seed: number, roundIdx: number): ConfusableQuizRound {
  const flat: { group: ConfusableCharGroup; target: ConfusableCharItem }[] = [];
  for (const g of CONFUSABLE_CHAR_GROUPS) {
    for (const item of g.items) {
      flat.push({ group: g, target: item });
    }
  }
  let s = seed * 7919 + 104729;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const shuffled = [...flat];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }
  const picked = shuffled[roundIdx % shuffled.length];
  // Use the character's exact look-alike twins, padding to 3–4 choices if it's a 2-char pair
  const choices: ConfusableCharItem[] = [...picked.group.items];
  if (choices.length < 3) {
    const extraGroup =
      CONFUSABLE_CHAR_GROUPS[
        (CONFUSABLE_CHAR_GROUPS.findIndex((g) => g.id === picked.group.id) +
          1 +
          (roundIdx % (CONFUSABLE_CHAR_GROUPS.length - 1))) %
          CONFUSABLE_CHAR_GROUPS.length
      ];
    const extra = extraGroup.items[roundIdx % extraGroup.items.length];
    if (extra && !choices.some((c) => c.char === extra.char)) {
      choices.push(extra);
    }
  }
  // Shuffle choice order deterministically
  let cs = (roundIdx + 1) * 3571 + seed * 131;
  const cRand = () => {
    cs = (cs * 16807) % 2147483647;
    return (cs - 1) / 2147483646;
  };
  for (let i = choices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(cRand() * (i + 1));
    const tmp = choices[i];
    choices[i] = choices[j];
    choices[j] = tmp;
  }
  return { group: picked.group, target: picked.target, choices };
}

export const RadicalsView: React.FC<RadicalsViewProps> = ({
  lang,
  toneColors,
  masteredRadicalIds,
  masteredConfusableIds = [],
  initialTab = 'atlas',
  onMarkRadicalMastered,
  onMarkConfusableMastered,
  onOpenWritingModal,
  onBack,
}) => {
  const isEn = lang === 'en';
  const [viewTab, setViewTab] = useState<ViewTab>(initialTab);
  const [areaFilter, setAreaFilter] = useState<RadicalArea | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(RADICALS_DATA[0].id);

  // Confusables state
  const [confLevelFilter, setConfLevelFilter] = useState<'all' | HskLevel>('all');
  const [confSeed, setConfSeed] = useState(1);
  const [confRoundIdx, setConfRoundIdx] = useState(0);
  const [confPickedChar, setConfPickedChar] = useState<string | null>(null);
  const [confAudioChallenge, setConfAudioChallenge] = useState(false);
  const [confScore, setConfScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    setViewTab(initialTab);
  }, [initialTab]);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [meaningPickedId, setMeaningPickedId] = useState<string | null>(null);
  const [intruderPickedIdx, setIntruderPickedIdx] = useState<number | null>(null);

  const masteredSet = useMemo(() => new Set(masteredRadicalIds), [masteredRadicalIds]);
  const masteredConfSet = useMemo(
    () => new Set(masteredConfusableIds),
    [masteredConfusableIds]
  );

  const filteredConfGroups = useMemo(() => {
    if (confLevelFilter === 'all') return CONFUSABLE_CHAR_GROUPS;
    return CONFUSABLE_CHAR_GROUPS.filter((g) => g.level === confLevelFilter);
  }, [confLevelFilter]);

  const confQuiz = useMemo(
    () => buildConfusableQuizRound(confSeed, confRoundIdx),
    [confSeed, confRoundIdx]
  );

  const filteredRadicals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RADICALS_DATA.filter((r) => {
      if (areaFilter !== 'all' && r.area !== areaFilter) return false;
      if (!q) return true;
      return (
        r.radical.includes(q) ||
        (r.variants || []).some((v) => v.includes(q)) ||
        r.pinyin.toLowerCase().includes(q) ||
        r.nameIt.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.meaningIt.toLowerCase().includes(q) ||
        r.meaningEn.toLowerCase().includes(q) ||
        r.examples.some((ex) => ex.char.includes(q) || ex.wordZh.includes(q))
      );
    });
  }, [areaFilter, searchQuery]);

  const activeRadical: RadicalEntry = useMemo(
    () =>
      filteredRadicals.find((r) => r.id === selectedId) ||
      filteredRadicals[0] ||
      RADICALS_DATA[0],
    [filteredRadicals, selectedId]
  );

  const meaningQuiz = useMemo(() => buildMeaningQuiz(quizIdx), [quizIdx]);
  const intruderQuiz = useMemo(() => buildIntruderQuiz(quizIdx), [quizIdx]);

  const handlePickMeaning = (opt: RadicalEntry) => {
    if (meaningPickedId !== null) return;
    setMeaningPickedId(opt.id);
    if (opt.id === meaningQuiz.target.id) {
      onMarkRadicalMastered(meaningQuiz.target.id);
    }
  };

  const handlePickIntruder = (idx: number) => {
    if (intruderPickedIdx !== null) return;
    setIntruderPickedIdx(idx);
    if (intruderQuiz.cards[idx]?.isIntruder) {
      onMarkRadicalMastered(intruderQuiz.family.id);
    }
  };

  const handlePickConfusable = (item: ConfusableCharItem) => {
    if (confPickedChar !== null) return;
    setConfPickedChar(item.char);
    const isRight = item.char === confQuiz.target.char;
    setConfScore((prev) => ({
      correct: prev.correct + (isRight ? 1 : 0),
      total: prev.total + 1,
    }));
    speakSingleText(confQuiz.target.wordZh, 0.88, 'n');
    if (isRight) {
      onMarkConfusableMastered?.(confQuiz.group.id);
    }
  };

  const nextConfRound = () => {
    setConfPickedChar(null);
    setConfRoundIdx((i) => i + 1);
  };

  const nextQuiz = () => {
    setMeaningPickedId(null);
    setIntruderPickedIdx(null);
    setQuizIdx((i) => i + 1);
  };

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Back to Study' : 'Torna a Studio'}</span>
        </button>

        <div className="text-[13px] text-[var(--muted)] tabular-nums">
          {isEn ? 'Radicals:' : 'Radicali:'}{' '}
          <strong className="text-[var(--ink)]">
            {masteredSet.size}/{RADICALS_DATA.length}
          </strong>
          <span aria-hidden="true" className="mx-1.5">·</span>
          {isEn ? 'Confusables:' : 'Confusabili:'}{' '}
          <strong className="text-[var(--ink)]">
            {masteredConfSet.size}/{CONFUSABLE_CHAR_GROUPS.length}
          </strong>
        </div>
      </div>

      {/* Header + Mode tabs */}
      <header className="space-y-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            HSK 1–2 · {RADICALS_DATA.length} {isEn ? 'Core Radicals' : 'Radicali chiave'} ·{' '}
            {CONFUSABLE_CHAR_GROUPS.length}{' '}
            {isEn ? 'Confusable Sets' : 'Famiglie confusabili'}
          </div>
          <h1 className="mt-1 font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
            {isEn
              ? 'Radicals & Confusable Characters'
              : 'Radicali e Caratteri Confusabili'}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)] max-w-2xl">
            {isEn
              ? 'Decode Hanzi into semantic radicals, compare notoriously similar look-alike pairs side by side (买/卖, 大/太/天, 午/牛), and test yourself in rapid-fire drills.'
              : 'Scomponi i caratteri nei radicali chiave, confronta faccia a faccia i caratteri che si scambiano più spesso (买/卖, 大/太/天, 午/牛) e allenati col quiz lampo.'}
          </p>
        </div>

        <div
          className="flex flex-wrap sm:inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-1 gap-1 max-w-full"
          role="tablist"
        >
          {(
            [
              { id: 'atlas', it: 'Atlante Radicali', en: 'Radicals Atlas' },
              { id: 'confusables', it: 'Caratteri confusabili', en: 'Confusable Hanzi' },
              { id: 'quiz_confusables', it: 'Quiz lampo confusabili', en: 'Confusables Drill' },
              { id: 'quiz_meaning', it: 'Quiz Radicale', en: 'Match Radical' },
              { id: 'quiz_intruder', it: 'Trova l’intruso', en: 'Odd One Out' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={viewTab === t.id}
              onClick={() => {
                setViewTab(t.id);
                setMeaningPickedId(null);
                setIntruderPickedIdx(null);
                setConfPickedChar(null);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewTab === t.id
                  ? t.id === 'confusables' || t.id === 'quiz_confusables'
                    ? 'bg-[var(--hsk-red)] text-[#FAF7F1]'
                    : 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn ? t.en : t.it}
            </button>
          ))}
        </div>
      </header>

      {/* =================================================================== */}
      {/* TAB 1: ATLAS (TWO-ZONE SANDBOX)                                     */}
      {/* =================================================================== */}
      {viewTab === 'atlas' && (
        <div className="space-y-4">
          {/* Filter + Search bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'people', 'nature', 'actions', 'objects'] as const).map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAreaFilter(area)}
                  className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    areaFilter === area
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                      : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isEn ? RADICAL_AREA_LABELS[area].en : RADICAL_AREA_LABELS[area].it}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search radical, meaning, char...' : 'Cerca radicale, senso, hanzi...'}
                className="w-full min-h-[38px] rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] pl-9 pr-3 py-1.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted-light)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone: Radical Selector Grid */}
            <div className="lg:col-span-5 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
              {filteredRadicals.map((rad) => {
                const isActive = rad.id === activeRadical.id;
                const isMastered = masteredSet.has(rad.id);
                return (
                  <button
                    key={rad.id}
                    type="button"
                    onClick={() => setSelectedId(rad.id)}
                    className={`min-h-[78px] rounded-[5px] border p-2.5 text-left transition-colors cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                        : 'border-[var(--border)] bg-[var(--card-white)] text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-chinese text-[26px] font-bold leading-none">
                        {rad.variants?.[0] || rad.radical}
                      </span>
                      {isMastered && (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-[#86EFAC]' : 'text-[var(--forest-green)]'
                          }`}
                          strokeWidth={1.8}
                        />
                      )}
                    </div>
                    <div className="mt-1.5">
                      <div
                        className={`text-[11px] font-semibold truncate ${
                          isActive ? 'text-[#FAF7F1]/90' : 'text-[var(--ink)]'
                        }`}
                      >
                        {isEn ? rad.nameEn.split('(')[0] : rad.nameIt.split('(')[0]}
                      </div>
                      <div
                        className={`text-[10px] truncate ${
                          isActive ? 'text-[#FAF7F1]/70' : 'text-[var(--muted)]'
                        }`}
                      >
                        {rad.pinyin}
                      </div>
                    </div>
                  </button>
                );
              })}

              {filteredRadicals.length === 0 && (
                <div className="col-span-full py-8 text-center text-[13px] text-[var(--muted)] border border-[var(--border)] rounded-[6px] bg-[var(--card-white)]">
                  {isEn ? 'No radicals match your search.' : 'Nessun radicale trovato con questa ricerca.'}
                </div>
              )}
            </div>

            {/* Right Zone: Detailed Anatomy Inspector */}
            <section className="lg:col-span-7 lg:sticky lg:top-[76px] rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] flex flex-col items-center justify-center shrink-0">
                    <span className="font-chinese text-[42px] font-bold leading-none text-[var(--hsk-red)]">
                      {activeRadical.radical}
                    </span>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                      {isEn
                        ? RADICAL_AREA_LABELS[activeRadical.area].en
                        : RADICAL_AREA_LABELS[activeRadical.area].it}{' '}
                      · {activeRadical.pinyin}
                    </div>
                    <h2 className="mt-0.5 font-editorial text-[22px] font-semibold text-[var(--ink)]">
                      {isEn ? activeRadical.nameEn : activeRadical.nameIt}
                    </h2>
                    <p className="text-[13px] text-[var(--muted)] mt-0.5">
                      {isEn ? activeRadical.meaningEn : activeRadical.meaningIt}
                    </p>
                    {activeRadical.variants && activeRadical.variants.length > 0 && (
                      <div className="mt-1.5 text-[12px] text-[var(--ink)]">
                        <span className="text-[var(--muted)]">
                          {isEn ? 'Positional variant:' : 'Variante posizionale:'}
                        </span>{' '}
                        <span className="font-chinese text-[16px] font-bold text-[var(--hsk-red)]">
                          {activeRadical.variants.join(' / ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onMarkRadicalMastered(activeRadical.id)}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                    masteredSet.has(activeRadical.id)
                      ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]'
                      : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>
                    {masteredSet.has(activeRadical.id)
                      ? isEn
                        ? 'Known'
                        : 'Conosciuto'
                      : isEn
                      ? 'Mark as known'
                      : 'Segna come noto'}
                  </span>
                </button>
              </div>

              {/* Mnemonic */}
              <div className="rounded-[5px] bg-[var(--bg-cream)] border border-[var(--border)] p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                  {isEn ? 'Visual memory cue' : 'Chiave mnemonica'}
                </div>
                <p className="mt-1 text-[13px] text-[var(--ink)] leading-relaxed">
                  {isEn ? activeRadical.mnemonicEn : activeRadical.mnemonicIt}
                </p>
              </div>

              {/* HSK 1-2 Character Family Decomposition */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                  {isEn
                    ? 'HSK 1–2 Character Family & Structure'
                    : 'Famiglia di caratteri HSK 1–2 e scomposizione'}
                </div>

                <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {activeRadical.examples.map((ex) => (
                    <div
                      key={`${activeRadical.id}_${ex.char}`}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="h-12 w-12 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center shrink-0">
                          <span className="font-chinese text-[26px] font-bold text-[var(--ink)]">
                            {ex.char}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-chinese text-[16px] font-semibold text-[var(--ink)]">
                              {ex.wordZh}
                            </span>
                            <span className="text-[13px] font-semibold">
                              <PinyinText text={ex.py} toneColors={toneColors} />
                            </span>
                            <span className="text-[13px] text-[var(--muted)]">
                              — {isEn ? ex.en : ex.it}
                            </span>
                            <span className="text-[11px] font-semibold text-[var(--muted-light)] uppercase">
                              · {ex.level}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <StructureDiagram kind={ex.structure} lang={lang} />
                            <span className="text-[12px] font-medium text-[var(--ink)]">
                              {ex.components}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[var(--muted)]">
                            {isEn ? ex.noteEn : ex.noteIt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-0 sm:pl-0 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakSingleText(ex.wordZh, 0.88, 'n')}
                          aria-label={isEn ? `Play ${ex.wordZh}` : `Ascolta ${ex.wordZh}`}
                          className="h-9 w-9 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenWritingModal({
                              zh: ex.char,
                              py: ex.py,
                              it: ex.it,
                              en: ex.en,
                            })
                          }
                          title={isEn ? 'Practice writing' : 'Scrivi su griglia Tianzige'}
                          className="h-9 px-2.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                        >
                          <PenTool className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                          <span>{isEn ? 'Write' : 'Scrivi'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB: CONFUSABLE CHARACTERS SIDE-BY-SIDE VISUAL DECK                 */}
      {/* =================================================================== */}
      {viewTab === 'confusables' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-0.5">
              {(
                [
                  { id: 'all', label: isEn ? `All (${CONFUSABLE_CHAR_GROUPS.length})` : `Tutte (${CONFUSABLE_CHAR_GROUPS.length})` },
                  { id: 'hsk1', label: 'HSK 1' },
                  { id: 'hsk2', label: 'HSK 2' },
                  { id: 'hsk3', label: 'HSK 3' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setConfLevelFilter(opt.id)}
                  className={`min-h-[34px] px-3 py-1 text-[12px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                    confLevelFilter === opt.id
                      ? 'bg-[var(--ink)] text-[#FAF7F1]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setViewTab('quiz_confusables');
                setConfPickedChar(null);
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--hsk-red)] px-3.5 py-1.5 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] cursor-pointer whitespace-nowrap"
            >
              <span>{isEn ? 'Start rapid-fire drill' : 'Avvia quiz lampo confusabili'}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>

          <div className="space-y-5">
            {filteredConfGroups.map((group) => {
              const isMastered = masteredConfSet.has(group.id);
              return (
                <section
                  key={group.id}
                  className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
                    <div className="space-y-1 min-w-0">
                      <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                        {group.level.toUpperCase()} · {group.items.length}{' '}
                        {isEn ? 'look-alike characters' : 'caratteri simili'}
                      </div>
                      <h2 className="font-editorial text-[19px] font-semibold text-[var(--ink)]">
                        {isEn ? group.titleEn : group.titleIt}
                      </h2>
                      <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                        {isEn ? group.trapSummaryEn : group.trapSummaryIt}
                      </p>
                    </div>

                    {onMarkConfusableMastered && (
                      <button
                        type="button"
                        onClick={() => onMarkConfusableMastered(group.id)}
                        className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-[5px] border px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                          isMastered
                            ? 'border-[var(--forest-green)] bg-[var(--forest-green-light)] text-[var(--forest-green)]'
                            : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:border-[var(--ink)]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>
                          {isMastered
                            ? isEn
                              ? 'Mastered'
                              : 'Padroneggiata'
                            : isEn
                            ? 'Mark mastered'
                            : 'Segna padroneggiata'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      group.items.length === 2
                        ? 'sm:grid-cols-2'
                        : group.items.length === 3
                        ? 'sm:grid-cols-3'
                        : 'sm:grid-cols-2 lg:grid-cols-4'
                    }`}
                  >
                    {group.items.map((item) => (
                      <div
                        key={`${group.id}_${item.char}`}
                        className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-chinese text-[42px] font-bold leading-none text-[var(--ink)]">
                                {item.char}
                              </span>
                              <div>
                                <div className="text-[15px] font-bold">
                                  <PinyinText text={item.py} toneColors={toneColors} />
                                </div>
                                <div className="text-[13px] font-semibold text-[var(--ink)]">
                                  {isEn ? item.en : item.it}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold uppercase text-[var(--muted)]">
                              {item.level}
                            </span>
                          </div>

                          <p className="text-[12px] text-[var(--ink)] leading-relaxed pt-1 border-t border-[var(--border)]">
                            <strong className="text-[var(--hsk-red)]">
                              {isEn ? 'Visual cue:' : 'Dettaglio chiave:'}
                            </strong>{' '}
                            {isEn ? item.visualCueEn : item.visualCueIt}
                          </p>

                          <div className="text-[12px] text-[var(--muted)] leading-snug">
                            <div className="font-semibold text-[var(--ink)]">
                              {item.examplePy}{' '}
                              <span className="font-chinese font-normal text-[var(--muted)]">
                                ({item.exampleZh})
                              </span>
                            </div>
                            <div>{isEn ? item.exampleEn : item.exampleIt}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => speakSingleText(item.exampleZh, 0.88, 'n')}
                            className="flex-1 min-h-[34px] inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span>{isEn ? 'Listen' : 'Ascolta'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenWritingModal({
                                zh: item.char,
                                py: item.py,
                                it: item.it,
                                en: item.en,
                              })
                            }
                            className="min-h-[34px] inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                          >
                            <PenTool className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                            <span>{isEn ? 'Write' : 'Scrivi'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB: RAPID-FIRE CONFUSABLE CHARACTERS QUIZ                          */}
      {/* =================================================================== */}
      {viewTab === 'quiz_confusables' && (
        <section className="max-w-2xl rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
                {isEn ? 'Rapid Visual Discrimination Drill' : 'Quiz lampo caratteri confusabili'} ·{' '}
                <span className="tabular-nums">
                  {confScore.correct}/{confScore.total}
                  {confScore.total > 0
                    ? ` (${Math.round((confScore.correct / confScore.total) * 100)}%)`
                    : ''}
                </span>
              </div>
              <h2 className="mt-1 font-editorial text-[22px] font-semibold text-[var(--ink)]">
                {isEn ? (
                  <>
                    Tap the character for «{confQuiz.target.en}»
                  </>
                ) : (
                  <>
                    Tocca il carattere per «{confQuiz.target.it}»
                  </>
                )}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                {!confAudioChallenge && (
                  <span className="text-[18px] font-bold">
                    <PinyinText text={confQuiz.target.py} toneColors={toneColors} />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => speakSingleText(confQuiz.target.wordZh, 0.85, 'n')}
                  className="min-h-[34px] inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{isEn ? 'Hear word' : 'Ascolta parola'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfAudioChallenge((v) => !v)}
                className={`min-h-[34px] rounded-[4px] border px-2.5 py-1 text-[12px] font-semibold cursor-pointer whitespace-nowrap ${
                  confAudioChallenge
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FAF7F1]'
                    : 'border-[var(--border)] bg-[var(--bg-cream)] text-[var(--muted)]'
                }`}
              >
                {confAudioChallenge
                  ? isEn
                    ? 'Pinyin hidden'
                    : 'Pinyin nascosto'
                  : isEn
                  ? 'Hide Pinyin'
                  : 'Nascondi Pinyin'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfSeed((s) => s + 1);
                  setConfRoundIdx(0);
                  setConfPickedChar(null);
                }}
                aria-label={isEn ? 'Shuffle drill' : 'Mescola domande'}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--bg-cream)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <div
            className={`grid gap-3 ${
              confQuiz.choices.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
            }`}
          >
            {confQuiz.choices.map((opt) => {
              const isPicked = confPickedChar === opt.char;
              const isRight = opt.char === confQuiz.target.char;
              let cls =
                'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (confPickedChar !== null) {
                if (isRight) {
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked && !isRight) {
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                }
              }
              return (
                <button
                  key={opt.char}
                  type="button"
                  disabled={confPickedChar !== null}
                  onClick={() => handlePickConfusable(opt)}
                  className={`min-h-[120px] rounded-[6px] border p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-chinese text-[46px] font-bold leading-none text-[var(--ink)]">
                    {opt.char}
                  </span>
                  {confPickedChar !== null && (
                    <>
                      <span className="text-[13px] font-bold">
                        <PinyinText text={opt.py} toneColors={toneColors} />
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">
                        {isEn ? opt.en : opt.it}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {confPickedChar !== null && (
            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="flex items-start gap-2.5">
                {confPickedChar === confQuiz.target.char ? (
                  <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0 mt-0.5" strokeWidth={1.8} />
                ) : (
                  <XCircle className="h-5 w-5 text-[var(--hsk-red)] shrink-0 mt-0.5" strokeWidth={1.8} />
                )}
                <div className="space-y-1 text-[13px]">
                  <div
                    className={`font-bold ${
                      confPickedChar === confQuiz.target.char
                        ? 'text-[var(--forest-green)]'
                        : 'text-[var(--hsk-red-dark)]'
                    }`}
                  >
                    {confPickedChar === confQuiz.target.char
                      ? isEn
                        ? `Spot on! ${confQuiz.target.char} (${confQuiz.target.py}) = ${confQuiz.target.en}`
                        : `Esatto! ${confQuiz.target.char} (${confQuiz.target.py}) = ${confQuiz.target.it}`
                      : isEn
                      ? `Watch the stroke! You picked ${confPickedChar}, but ${confQuiz.target.en} is ${confQuiz.target.char}`
                      : `Occhio al tratto! Hai scelto ${confPickedChar}, ma «${confQuiz.target.it}» è ${confQuiz.target.char}`}
                  </div>
                  <p className="text-[var(--ink)]">
                    <strong>{confQuiz.target.char}:</strong>{' '}
                    {isEn ? confQuiz.target.visualCueEn : confQuiz.target.visualCueIt}
                  </p>
                  <p className="text-[12px] text-[var(--muted)]">
                    {isEn ? confQuiz.group.trapSummaryEn : confQuiz.group.trapSummaryIt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenWritingModal({
                      zh: confQuiz.target.char,
                      py: confQuiz.target.py,
                      it: confQuiz.target.it,
                      en: confQuiz.target.en,
                    })
                  }
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                >
                  <PenTool className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                  <span>
                    {isEn ? `Practice ${confQuiz.target.char}` : `Scrivi ${confQuiz.target.char}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={nextConfRound}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
                >
                  <span>{isEn ? 'Next pair' : 'Prossima coppia'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 2: MINI-QUIZ MEANING -> RADICAL                                 */}
      {/* =================================================================== */}
      {viewTab === 'quiz_meaning' && (
        <section className="max-w-2xl rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Radical Recognition Quiz' : 'Quiz riconoscimento radicale'}
            </div>
            <h2 className="mt-1 font-editorial text-[22px] font-semibold text-[var(--ink)]">
              {isEn
                ? `Which radical signals "${meaningQuiz.target.meaningEn}"?`
                : `Quale radicale indica «${meaningQuiz.target.meaningIt}»?`}
            </h2>
            <p className="mt-1 text-[13px] text-[var(--muted)]">
              {isEn ? meaningQuiz.target.mnemonicEn : meaningQuiz.target.mnemonicIt}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {meaningQuiz.options.map((opt) => {
              const isPicked = meaningPickedId === opt.id;
              const isCorrect = opt.id === meaningQuiz.target.id;
              let cls =
                'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (meaningPickedId !== null) {
                if (isCorrect) {
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked && !isCorrect) {
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={meaningPickedId !== null}
                  onClick={() => handlePickMeaning(opt)}
                  className={`min-h-[92px] rounded-[6px] border p-4 text-left flex items-center gap-3.5 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-chinese text-[36px] font-bold text-[var(--ink)] shrink-0">
                    {opt.variants?.[0] || opt.radical}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--ink)]">
                      {opt.pinyin}
                    </div>
                    {opt.variants && (
                      <div className="text-[11px] text-[var(--muted)]">
                        ({opt.radical})
                      </div>
                    )}
                    {meaningPickedId !== null && (
                      <div className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
                        {isEn ? opt.nameEn.split('(')[0] : opt.nameIt.split('(')[0]}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {meaningPickedId !== null && (
            <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                {meaningPickedId === meaningQuiz.target.id ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)]" strokeWidth={1.8} />
                    <span className="text-[var(--forest-green)]">
                      {isEn ? 'Correct! Examples:' : 'Esatto! Esempi:'}{' '}
                      <span className="font-chinese text-[16px]">
                        {meaningQuiz.target.examples.map((e) => e.char).join(' · ')}
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[var(--hsk-red)]" strokeWidth={1.8} />
                    <span className="text-[var(--hsk-red-dark)]">
                      {isEn ? 'Correct radical:' : 'Radicale corretto:'}{' '}
                      <span className="font-chinese text-[18px]">
                        {meaningQuiz.target.variants?.[0] || meaningQuiz.target.radical}
                      </span>{' '}
                      ({isEn ? meaningQuiz.target.nameEn : meaningQuiz.target.nameIt})
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={nextQuiz}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
              >
                <span>{isEn ? 'Next question' : 'Prossima domanda'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>
          )}
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 3: MINI-QUIZ ODD ONE OUT                                        */}
      {/* =================================================================== */}
      {viewTab === 'quiz_intruder' && (
        <section className="max-w-2xl rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isEn ? 'Semantic Family Drill' : 'Trova l’intruso semantico'}
            </div>
            <h2 className="mt-1 font-editorial text-[22px] font-semibold text-[var(--ink)]">
              {isEn
                ? 'Three characters share the same radical. Tap the odd one out.'
                : 'Tre caratteri condividono lo stesso radicale. Tocca l’intruso.'}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {intruderQuiz.cards.map((card, idx) => {
              const isPicked = intruderPickedIdx === idx;
              let cls =
                'border-[var(--border)] bg-[var(--bg-cream)] hover:border-[var(--ink)]';
              if (intruderPickedIdx !== null) {
                if (card.isIntruder) {
                  cls = 'border-[var(--forest-green)] bg-[var(--forest-green-light)]';
                } else if (isPicked && !card.isIntruder) {
                  cls = 'border-[var(--hsk-red)] bg-[var(--hsk-red-light)]';
                }
              }
              return (
                <button
                  key={`${card.char}_${idx}`}
                  type="button"
                  disabled={intruderPickedIdx !== null}
                  onClick={() => handlePickIntruder(idx)}
                  className={`min-h-[116px] rounded-[6px] border p-3.5 text-center flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-chinese text-[38px] font-bold text-[var(--ink)] leading-none">
                    {card.char}
                  </span>
                  <span className="text-[12px] font-semibold mt-1">
                    <PinyinText text={card.py} toneColors={toneColors} />
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    {isEn ? card.en : card.it}
                  </span>
                  {intruderPickedIdx !== null && (
                    <span className="mt-1 text-[11px] font-bold text-[var(--hsk-red)]">
                      {isEn ? 'Radical:' : 'Rad:'} {card.radicalGlyph}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {intruderPickedIdx !== null && (
            <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px]">
                <Sparkles className="h-4 w-4 text-[var(--gold)] shrink-0" strokeWidth={1.7} />
                <span className="text-[var(--ink)]">
                  {isEn ? (
                    <>
                      Family radical:{' '}
                      <strong className="font-chinese text-[15px]">
                        {intruderQuiz.family.variants?.[0] || intruderQuiz.family.radical}
                      </strong>{' '}
                      ({intruderQuiz.family.nameEn.split('(')[0]}) · Intruder uses{' '}
                      <strong className="font-chinese text-[15px]">
                        {intruderQuiz.intruder.variants?.[0] || intruderQuiz.intruder.radical}
                      </strong>
                    </>
                  ) : (
                    <>
                      Radicale della famiglia:{' '}
                      <strong className="font-chinese text-[15px]">
                        {intruderQuiz.family.variants?.[0] || intruderQuiz.family.radical}
                      </strong>{' '}
                      ({intruderQuiz.family.nameIt.split('(')[0]}) · L’intruso usa{' '}
                      <strong className="font-chinese text-[15px]">
                        {intruderQuiz.intruder.variants?.[0] || intruderQuiz.intruder.radical}
                      </strong>
                    </>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={nextQuiz}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--ink)] px-4 py-2 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#302E2B] cursor-pointer"
              >
                <span>{isEn ? 'Next round' : 'Prossimo giro'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
