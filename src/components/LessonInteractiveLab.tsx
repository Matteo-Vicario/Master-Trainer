import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { AppLanguage, AudioSpeed, LessonLabKind } from '../types';
import { speakSingleText } from '../utils/audioEngine';
import { PinyinText } from '../utils/toneColor';
import { PinyinProse } from '../utils/pinyinProse';

interface LessonInteractiveLabProps {
  kind: LessonLabKind;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  showHanzi?: boolean;
}

const TONE_SETS = [
  {
    base: 'ma',
    items: [
      { tone: 1, zh: '妈', py: 'mā', it: 'mamma', en: 'mother', pitch: '55', path: 'M 20 26 L 140 26', descIt: 'Alto e piatto', descEn: 'High & flat' },
      { tone: 2, zh: '麻', py: 'má', it: 'canapa / intorpidito', en: 'hemp / numb', pitch: '35', path: 'M 20 68 Q 80 56 140 26', descIt: 'Sale deciso (come "Eh?")', descEn: 'Rising sharply ("What?")' },
      { tone: 3, zh: '马', py: 'mǎ', it: 'cavallo', en: 'horse', pitch: '214', path: 'M 20 68 Q 75 94 140 46', descIt: 'Scende in basso e risale', descEn: 'Dips low then rises' },
      { tone: 4, zh: '骂', py: 'mà', it: 'rimproverare', en: 'to scold', pitch: '51', path: 'M 20 24 L 140 88', descIt: 'Scende netto e rapido', descEn: 'Sharp, decisive drop' },
    ],
  },
  {
    base: 'ba',
    items: [
      { tone: 1, zh: '八', py: 'bā', it: 'otto (8)', en: 'eight (8)', pitch: '55', path: 'M 20 26 L 140 26', descIt: 'Alto e costante', descEn: 'High & steady' },
      { tone: 2, zh: '拔', py: 'bá', it: 'tirare su / estrarre', en: 'to pull out', pitch: '35', path: 'M 20 68 Q 80 56 140 26', descIt: 'Ascendente netto', descEn: 'Clean rising pitch' },
      { tone: 3, zh: '把', py: 'bǎ', it: 'afferrare / manico', en: 'to hold / handle', pitch: '214', path: 'M 20 68 Q 75 94 140 46', descIt: 'Basso e profondo', descEn: 'Low dipping pitch' },
      { tone: 4, zh: '爸', py: 'bà', it: 'papà', en: 'dad', pitch: '51', path: 'M 20 24 L 140 88', descIt: 'Caduta secca', descEn: 'Crisp falling tone' },
    ],
  },
  {
    base: 'shi',
    items: [
      { tone: 1, zh: '师', py: 'shī', it: 'maestro (lǎoshī)', en: 'master (lǎoshī)', pitch: '55', path: 'M 20 26 L 140 26', descIt: 'Alto e piatto', descEn: 'High & level' },
      { tone: 2, zh: '十', py: 'shí', it: 'dieci (10)', en: 'ten (10)', pitch: '35', path: 'M 20 68 Q 80 56 140 26', descIt: 'Sale rapidamente', descEn: 'Rising pitch' },
      { tone: 3, zh: '史', py: 'shǐ', it: 'storia', en: 'history', pitch: '214', path: 'M 20 68 Q 75 94 140 46', descIt: 'Scende e risale', descEn: 'Dipping tone' },
      { tone: 4, zh: '是', py: 'shì', it: 'essere', en: 'to be', pitch: '51', path: 'M 20 24 L 140 88', descIt: 'Caduta netta', descEn: 'Falling tone' },
    ],
  },
];

const ZH_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const PY_DIGITS = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];

function buildNumberZhPy(n: number): { zh: string; py: string } {
  if (n === 0) return { zh: '零', py: 'líng' };
  if (n < 10) return { zh: ZH_DIGITS[n], py: PY_DIGITS[n] };
  if (n === 10) return { zh: '十', py: 'shí' };
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const zhTens = tens === 1 ? '十' : `${ZH_DIGITS[tens]}十`;
  const pyTens = tens === 1 ? 'shí' : `${PY_DIGITS[tens]}shí`;
  if (ones === 0) return { zh: zhTens, py: pyTens };
  return { zh: `${zhTens}${ZH_DIGITS[ones]}`, py: `${pyTens} ${PY_DIGITS[ones]}` };
}

const WEEKDAYS = [
  { zh: '星期一', py: 'xīngqīyī', it: 'Lunedì', en: 'Monday' },
  { zh: '星期二', py: 'xīngqī’èr', it: 'Martedì', en: 'Tuesday' },
  { zh: '星期三', py: 'xīngqīsān', it: 'Mercoledì', en: 'Wednesday' },
  { zh: '星期四', py: 'xīngqīsì', it: 'Giovedì', en: 'Thursday' },
  { zh: '星期五', py: 'xīngqīwǔ', it: 'Venerdì', en: 'Friday' },
  { zh: '星期六', py: 'xīngqīliù', it: 'Sabato', en: 'Saturday' },
  { zh: '星期天', py: 'xīngqītiān', it: 'Domenica', en: 'Sunday' },
];

const TIME_PERIODS = [
  { zh: '早上', py: 'zǎoshang', it: 'Mattina presto', en: 'Early morning' },
  { zh: '上午', py: 'shàngwǔ', it: 'Mattina', en: 'Morning' },
  { zh: '下午', py: 'xiàwǔ', it: 'Pomeriggio', en: 'Afternoon' },
  { zh: '晚上', py: 'wǎnshang', it: 'Sera', en: 'Evening' },
];

export const LessonInteractiveLab: React.FC<LessonInteractiveLabProps> = ({
  kind,
  lang,
  audioSpeed,
  toneColors,
  showHanzi = true,
}) => {
  const isEn = lang === 'en';

  // Lab 1: Tones
  const [toneSetIdx, setToneSetIdx] = useState(0);
  const [selectedToneIdx, setSelectedToneIdx] = useState(0);

  // Lab 2: Numbers & 二 vs 两
  const [numVal, setNumVal] = useState(2);
  const [withClassifier, setWithClassifier] = useState(true);
  const [classifierIdx, setClassifierIdx] = useState(0);
  const classifiers = [
    { zh: '个人', py: 'gè rén', it: 'persone', en: 'people' },
    { zh: '本书', py: 'běn shū', it: 'libri', en: 'books' },
    { zh: '杯茶', py: 'bēi chá', it: 'tazze di tè', en: 'cups of tea' },
  ];

  // Lab 3: Dates
  const [month, setMonth] = useState(10);
  const [day, setDay] = useState(8);
  const [weekdayIdx, setWeekdayIdx] = useState(2);

  // Lab 4: Time
  const [periodIdx, setPeriodIdx] = useState(2);
  const [hour, setHour] = useState(2);
  const [minute, setMinute] = useState(30);

  // Lab 5: Prices
  const [yuan, setYuan] = useState(6);
  const [jiao, setJiao] = useState(5);

  const speak = (zh: string, slow = false) => {
    const rate = slow ? 0.72 : 0.92 * audioSpeed;
    speakSingleText(zh, rate);
  };

  const numberOutput = useMemo(() => {
    if (!withClassifier) {
      const base = buildNumberZhPy(numVal);
      return {
        zh: base.zh,
        py: base.py,
        noteIt: numVal === 2 ? 'Nel conteggio puro si usa sempre 二 (èr).' : `Numero puro: ${numVal}`,
        noteEn: numVal === 2 ? 'In pure counting, always use 二 (èr).' : `Pure number: ${numVal}`,
      };
    }
    const cls = classifiers[classifierIdx];
    if (numVal === 2) {
      return {
        zh: `两${cls.zh}`,
        py: `liǎng ${cls.py}`,
        noteIt: 'Davanti a un classificatore (个, 本, 杯) il 2 diventa SEMPRE 两 (liǎng)!',
        noteEn: 'Before a measure word (个, 本, 杯), 2 always becomes 两 (liǎng)!',
      };
    }
    const base = buildNumberZhPy(numVal);
    return {
      zh: `${base.zh}${cls.zh}`,
      py: `${base.py} ${cls.py}`,
      noteIt: `${numVal} ${cls.it} — schema: [Numero + Classificatore + Nome]`,
      noteEn: `${numVal} ${cls.en} — pattern: [Number + Measure Word + Noun]`,
    };
  }, [classifierIdx, numVal, withClassifier]);

  const dateOutput = useMemo(() => {
    const m = buildNumberZhPy(month);
    const d = buildNumberZhPy(day);
    const wd = WEEKDAYS[weekdayIdx];
    return {
      zh: `今天${m.zh}月${d.zh}号，${wd.zh}。`,
      py: `Jīntiān ${m.py}yuè ${d.py}hào, ${wd.py}.`,
      it: `Oggi è il ${day}/${month}, ${wd.it.toLowerCase()}.`,
      en: `Today is ${month}/${day}, ${wd.en}.`,
    };
  }, [month, day, weekdayIdx]);

  const timeOutput = useMemo(() => {
    const p = TIME_PERIODS[periodIdx];
    const hZh = hour === 2 ? '两' : buildNumberZhPy(hour).zh;
    const hPy = hour === 2 ? 'liǎng' : buildNumberZhPy(hour).py;
    let mZh = '';
    let mPy = '';
    if (minute === 30) {
      mZh = '半';
      mPy = 'bàn';
    } else if (minute > 0 && minute < 10) {
      const m = buildNumberZhPy(minute);
      mZh = `零${m.zh}分`;
      mPy = `líng ${m.py} fēn`;
    } else if (minute > 0) {
      const m = buildNumberZhPy(minute);
      mZh = `${m.zh}分`;
      mPy = `${m.py} fēn`;
    }
    const zh = `${p.zh}${hZh}点${mZh}`;
    const py = `${p.py} ${hPy} diǎn${mPy ? ` ${mPy}` : ''}`;
    const formattedClock = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    return { zh, py, formattedClock, period: p };
  }, [hour, minute, periodIdx]);

  const priceOutput = useMemo(() => {
    const yZh = yuan === 2 ? '两' : buildNumberZhPy(yuan).zh;
    const yPy = yuan === 2 ? 'liǎng' : buildNumberZhPy(yuan).py;
    if (jiao === 0) {
      return {
        spokenZh: `${yZh}块钱`,
        spokenPy: `${yPy} kuài qián`,
        writtenZh: `${yZh}元`,
        writtenPy: `${yPy} yuán`,
        numeric: `¥${yuan}.00`,
      };
    }
    const j = buildNumberZhPy(jiao);
    return {
      spokenZh: `${yZh}块${j.zh}`,
      spokenPy: `${yPy} kuài ${j.py}`,
      writtenZh: `${yZh}元${j.zh}角`,
      writtenPy: `${yPy} yuán ${j.py} jiǎo`,
      numeric: `¥${yuan}.${jiao}0`,
    };
  }, [yuan, jiao]);

  // =========================================================================
  // 1. TONES LAB
  // =========================================================================
  if (kind === 'tones') {
    const activeSet = TONE_SETS[toneSetIdx];
    const activeItem = activeSet.items[selectedToneIdx];
    const toneColorHex = ['#B91C1C', '#0F766E', '#1D4ED8', '#9333EA'][selectedToneIdx];

    return (
      <div className="rounded-2xl border border-[#C3DFE3] bg-[var(--slate-teal-light)]/55 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
              {isEn ? 'Interactive Lab · 4 Tones Studio' : 'Mini-Laboratorio · I 4 Toni dal vivo'}
            </div>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              {isEn
                ? 'Pick a syllable and tap each tone to hear and see how pitch changes meaning.'
                : 'Scegli una sillaba e tocca i 4 toni per vedere la curva vocale e sentire il cambio di significato.'}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-[var(--border)]">
            {TONE_SETS.map((s, idx) => (
              <button
                key={s.base}
                type="button"
                onClick={() => {
                  setToneSetIdx(idx);
                  speak(s.items[selectedToneIdx].zh);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition whitespace-nowrap ${
                  toneSetIdx === idx
                    ? 'bg-[var(--slate-teal)] text-white'
                    : 'text-[var(--ink)] hover:bg-[var(--bg-cream)]'
                }`}
              >
                {s.base}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* Pitch SVG Stage */}
          <div className="rounded-xl border border-[var(--border)] bg-white p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold" style={{ color: toneColorHex }}>
                  {activeItem.py}
                </div>
                {showHanzi && (
                  <div className="hanzi-text text-sm font-medium text-[var(--muted)] mt-0.5">
                    {activeItem.zh}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => speak(activeItem.zh, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer shrink-0"
              >
                <Volume2 className="h-4 w-4" />
                {isEn ? 'Listen' : 'Ascolta'}
              </button>
            </div>

            <svg
              viewBox="0 0 160 105"
              className="w-full h-24 rounded-lg bg-[var(--bg-cream)] border border-[var(--border)]/70"
              aria-label={`Tone ${activeItem.tone} pitch contour`}
            >
              {[24, 45, 66, 87].map((y, idx) => (
                <line
                  key={y}
                  x1="14"
                  y1={y}
                  x2="148"
                  y2={y}
                  stroke="#DDD5C7"
                  strokeWidth="1"
                  strokeDasharray={idx === 0 || idx === 3 ? 'none' : '3 3'}
                />
              ))}
              <path
                d={activeItem.path}
                fill="none"
                stroke={toneColorHex}
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[var(--ink)]">
                {isEn ? activeItem.en : activeItem.it}
              </span>
              <span className="text-[var(--muted)]">
                {isEn ? activeItem.descEn : activeItem.descIt} · {activeItem.pitch}
              </span>
            </div>
          </div>

          {/* 4 Tone Selector Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            {activeSet.items.map((item, idx) => {
              const active = selectedToneIdx === idx;
              return (
                <button
                  key={item.tone}
                  type="button"
                  onClick={() => {
                    setSelectedToneIdx(idx);
                    speak(item.zh, true);
                  }}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer flex flex-col justify-between min-h-[82px] ${
                    active
                      ? 'bg-white border-[var(--slate-teal)] ring-2 ring-[var(--slate-teal)]/20'
                      : 'bg-white/80 border-[var(--border)] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-[var(--muted)] tabular-nums">
                      {isEn ? `Tone ${item.tone}` : `${item.tone}° Tono`}
                    </span>
                    {showHanzi && (
                      <span className="hanzi-text text-xs font-medium text-[var(--muted)]">
                        {item.zh}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-[var(--hsk-red)]">{item.py}</div>
                    <div className="text-[11px] text-[var(--muted)] truncate">
                      {isEn ? item.en : item.it}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. NUMBERS & 二 vs 两 LAB
  // =========================================================================
  if (kind === 'numbers') {
    const presets = [1, 2, 5, 10, 12, 20, 25, 48, 99];
    return (
      <div className="rounded-2xl border border-[#C3DFE3] bg-[var(--slate-teal-light)]/55 p-4 sm:p-5">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
          <PinyinProse
            text={isEn ? 'Interactive Lab · Numbers & 二 vs 两' : 'Mini-Laboratorio · Numeri e regola 二 vs 两'}
            toneColors={toneColors}
            showHanzi={showHanzi}
          />
        </div>
        <p className="text-xs text-[var(--muted)] mt-0.5 mb-3">
          <PinyinProse
            text={
              isEn
                ? 'Toggle the measure word ON/OFF and select 2 to see 二 transform into 两 live.'
                : 'Attiva o disattiva il classificatore e prova il numero 2 per vedere 二 diventare 两.'
            }
            toneColors={toneColors}
            showHanzi={showHanzi}
          />
        </p>

        <div className="rounded-xl border border-[var(--border)] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
              <PinyinText text={numberOutput.py} toneColors={toneColors} />
            </div>
            {showHanzi && (
              <div className="hanzi-text text-sm font-medium text-[var(--muted)] mt-0.5">
                {numberOutput.zh}
              </div>
            )}
            <div className="text-xs text-[var(--muted)] mt-1">
              <PinyinProse
                text={isEn ? numberOutput.noteEn : numberOutput.noteIt}
                toneColors={toneColors}
                showHanzi={showHanzi}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => speak(numberOutput.zh)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer shrink-0"
          >
            <Volume2 className="h-4 w-4" />
            {isEn ? 'Speak' : 'Ascolta'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWithClassifier((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
              withClassifier
                ? 'bg-[var(--slate-teal)] border-[var(--slate-teal)] text-white'
                : 'bg-white border-[var(--border)] text-[var(--ink)]'
            }`}
          >
            {withClassifier
              ? isEn
                ? 'Measure Word: ON'
                : 'Con Classificatore: ON'
              : isEn
              ? 'Pure Counting (no MW)'
              : 'Conteggio puro (senza classif.)'}
          </button>
          {withClassifier &&
            classifiers.map((c, idx) => (
              <button
                key={c.zh}
                type="button"
                onClick={() => setClassifierIdx(idx)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  classifierIdx === idx
                    ? 'bg-[var(--gold-light)] border-[var(--gold)] text-[#7C4F0E]'
                    : 'bg-white border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                {c.py} ({isEn ? c.en : c.it})
              </button>
            ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {presets.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setNumVal(n);
                const zhToSpeak =
                  withClassifier && n === 2
                    ? `两${classifiers[classifierIdx].zh}`
                    : withClassifier
                    ? `${buildNumberZhPy(n).zh}${classifiers[classifierIdx].zh}`
                    : buildNumberZhPy(n).zh;
                speak(zhToSpeak);
              }}
              className={`min-w-[40px] px-2.5 py-1.5 rounded-lg text-xs font-extrabold border tabular-nums cursor-pointer transition ${
                numVal === n
                  ? 'bg-[var(--hsk-red)] border-[var(--hsk-red)] text-white'
                  : 'bg-white border-[var(--border)] text-[var(--ink)] hover:bg-[var(--bg-cream)]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. DATES LAB
  // =========================================================================
  if (kind === 'dates') {
    return (
      <div className="rounded-2xl border border-[#C3DFE3] bg-[var(--slate-teal-light)]/55 p-4 sm:p-5">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
          {isEn ? 'Interactive Lab · Chinese Date Builder' : 'Mini-Laboratorio · Costruttore di Date'}
        </div>
        <p className="text-xs text-[var(--muted)] mt-0.5 mb-3">
          {isEn
            ? 'Select month, day, and weekday to practice big-to-small Chinese date order.'
            : 'Seleziona mese, giorno e giorno della settimana per fissare l’ordine dal grande al piccolo.'}
        </p>

        <div className="rounded-xl border border-[var(--border)] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
              <PinyinText text={dateOutput.py} toneColors={toneColors} />
            </div>
            {showHanzi && (
              <div className="hanzi-text text-sm font-medium text-[var(--muted)] mt-0.5">
                {dateOutput.zh}
              </div>
            )}
            <div className="text-xs text-[var(--muted)] mt-1">
              {isEn ? dateOutput.en : dateOutput.it}
            </div>
          </div>
          <button
            type="button"
            onClick={() => speak(dateOutput.zh)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer shrink-0"
          >
            <Volume2 className="h-4 w-4" />
            {isEn ? 'Listen' : 'Ascolta'}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
            <span>{isEn ? `Month (${month} yuè)` : `Mese (${month} yuè)`}</span>
            <input
              type="range"
              min={1}
              max={12}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="accent-[var(--slate-teal)] cursor-pointer"
            />
          </label>
          <label className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
            <span>{isEn ? `Day (${day} hào)` : `Giorno (${day} hào)`}</span>
            <input
              type="range"
              min={1}
              max={31}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="accent-[var(--slate-teal)] cursor-pointer"
            />
          </label>
          <div className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
            <span>{isEn ? 'Weekday' : 'Settimana'}</span>
            <select
              value={weekdayIdx}
              onChange={(e) => setWeekdayIdx(Number(e.target.value))}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] px-2 py-1 text-xs font-extrabold text-[var(--ink)]"
            >
              {WEEKDAYS.map((w, i) => (
                <option key={w.zh} value={i}>
                  {w.py} · {isEn ? w.en : w.it}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. TIME / CLOCK LAB
  // =========================================================================
  if (kind === 'time') {
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minAngle = minute * 6;
    return (
      <div className="rounded-2xl border border-[#C3DFE3] bg-[var(--slate-teal-light)]/55 p-4 sm:p-5">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
          {isEn ? 'Interactive Lab · Mandarin Clock' : 'Mini-Laboratorio · Orologio e Orari'}
        </div>
        <p className="text-xs text-[var(--muted)] mt-0.5 mb-3">
          <PinyinProse
            text={
              isEn
                ? 'Adjust period, hour, and minutes to hear 两点, 半, and 零五分 automatically.'
                : 'Muovi fascia, ora e minuti per praticare 两点 (2:00), 半 (:30) e 零五分 (:05).'
            }
            toneColors={toneColors}
            showHanzi={showHanzi}
          />
        </p>

        <div className="rounded-xl border border-[var(--border)] bg-white p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 100 100" className="w-20 h-20 shrink-0" aria-label="Clock face">
              <circle cx="50" cy="50" r="45" fill="#FAF4E8" stroke="#1A1D21" strokeWidth="3" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="50"
                  y1="10"
                  x2="50"
                  y2={deg % 90 === 0 ? '17' : '14'}
                  stroke="#5A606B"
                  strokeWidth={deg % 90 === 0 ? '2.5' : '1.5'}
                  transform={`rotate(${deg} 50 50)`}
                />
              ))}
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="26"
                stroke="#1A1D21"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${hourAngle} 50 50)`}
              />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="16"
                stroke="#A82424"
                strokeWidth="2.5"
                strokeLinecap="round"
                transform={`rotate(${minAngle} 50 50)`}
              />
              <circle cx="50" cy="50" r="3.5" fill="#A82424" />
            </svg>
            <div>
              <div className="text-xs font-extrabold text-[var(--muted)] tabular-nums">
                {timeOutput.formattedClock} · {isEn ? timeOutput.period.en : timeOutput.period.it}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                <PinyinText text={timeOutput.py} toneColors={toneColors} />
              </div>
              {showHanzi && (
                <div className="hanzi-text text-sm font-medium text-[var(--muted)]">
                  {timeOutput.zh}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => speak(timeOutput.zh)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer shrink-0"
          >
            <Volume2 className="h-4 w-4" />
            {isEn ? 'Speak Time' : 'Ascolta ora'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {TIME_PERIODS.map((p, idx) => (
            <button
              key={p.zh}
              type="button"
              onClick={() => setPeriodIdx(idx)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                periodIdx === idx
                  ? 'bg-[var(--slate-teal)] border-[var(--slate-teal)] text-white'
                  : 'bg-white border-[var(--border)] text-[var(--ink)]'
              }`}
            >
              {p.py} ({isEn ? p.en : p.it})
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
            <span>{isEn ? `Hour: ${hour}` : `Ora: ${hour}`}</span>
            <input
              type="range"
              min={1}
              max={12}
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="accent-[var(--hsk-red)] cursor-pointer"
            />
          </label>
          <div className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1.5">
            <span>{isEn ? 'Minutes' : 'Minuti'}</span>
            <div className="flex flex-wrap gap-1.5">
              {[0, 5, 15, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMinute(m)}
                  className={`px-2.5 py-1 rounded-md text-xs font-extrabold border tabular-nums cursor-pointer ${
                    minute === m
                      ? 'bg-[var(--hsk-red)] border-[var(--hsk-red)] text-white'
                      : 'bg-[var(--bg-cream)] border-[var(--border)] text-[var(--ink)]'
                  }`}
                >
                  :{String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. PRICES (RMB) LAB
  // =========================================================================
  return (
    <div className="rounded-2xl border border-[#C3DFE3] bg-[var(--slate-teal-light)]/55 p-4 sm:p-5">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
        {isEn ? 'Interactive Lab · RMB Price Reader' : 'Mini-Laboratorio · Prezzi in Yuan (RMB)'}
      </div>
      <p className="text-xs text-[var(--muted)] mt-0.5 mb-3">
        <PinyinProse
          text={
            isEn
              ? 'Compare spoken prices (块/毛) with written price tags (元/角) and listen live.'
              : 'Confronta il prezzo parlato (块/毛) con quello scritto sui cartellini (元/角) e ascoltalo.'
          }
          toneColors={toneColors}
          showHanzi={showHanzi}
        />
      </p>

      <div className="rounded-xl border border-[var(--border)] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[var(--muted)] tabular-nums">
            {priceOutput.numeric} · {isEn ? 'Spoken vs Written' : 'Parlato vs Scritto'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-0.5">
            <PinyinText text={priceOutput.spokenPy} toneColors={toneColors} />{' '}
            <span className="text-sm font-semibold text-[var(--muted)]">({priceOutput.writtenPy})</span>
          </div>
          {showHanzi && (
            <div className="hanzi-text text-sm font-medium text-[var(--muted)] mt-0.5">
              {priceOutput.spokenZh} ({priceOutput.writtenZh})
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => speak(priceOutput.spokenZh)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--slate-teal)] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer shrink-0"
        >
          <Volume2 className="h-4 w-4" />
          {isEn ? 'Listen' : 'Ascolta'}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
          <span>{isEn ? `Yuan (kuài): ${yuan}` : `Yuan (kuài): ${yuan}`}</span>
          <input
            type="range"
            min={1}
            max={50}
            value={yuan}
            onChange={(e) => setYuan(Number(e.target.value))}
            className="accent-[var(--slate-teal)] cursor-pointer"
          />
        </label>
        <label className="rounded-xl bg-white border border-[var(--border)] p-2.5 text-xs font-bold text-[var(--muted)] flex flex-col gap-1">
          <span>{isEn ? `Jiao / Tenths (máo): .${jiao}0` : `Decimi (máo): ,${jiao}0`}</span>
          <input
            type="range"
            min={0}
            max={9}
            value={jiao}
            onChange={(e) => setJiao(Number(e.target.value))}
            className="accent-[var(--gold)] cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
