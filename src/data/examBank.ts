import type {
  ExamOption,
  ExamQuestion,
  ExamSectionKey,
  ExamSubPartKey,
  ExamTrackKey,
  HskLevel,
} from '../types';
import { PROVA_1 } from './prova1';
import { PROVA_2 } from './prova2';
import { PROVA_3 } from './prova3';
import { PROVA_4 } from './prova4';
import { PROVA_5 } from './prova5';
import { HSK2_PROVA_1 } from './hsk2Prova1';
import { HSK2_PROVA_2 } from './hsk2Prova2';
import { HSK2_PROVA_3 } from './hsk2Prova3';
import { HSK2_PROVA_4 } from './hsk2Prova4';
import { HSK2_PROVA_5 } from './hsk2Prova5';
import { HSK1_OPTION_PINYIN } from './hsk1OptionPinyin';
import { HSK2_OPTION_PINYIN } from './hsk2OptionPinyin';
import { HSK3_EXAM_BANK } from './hsk3ExamPart2';
import { EXAM_VISUAL_PROMPTS } from './examVisualPrompts';

function enrichExamBank(
  questions: ExamQuestion[],
  pinyinMap: Record<string, Record<number, string>>,
  level?: HskLevel
): ExamQuestion[] {
  return questions.map((q) => {
    const mapped = pinyinMap[q.id];
    const enrich = (opt: ExamOption, idx: number): ExamOption => ({
      ...opt,
      py: opt.py && opt.py.trim() ? opt.py : mapped?.[idx] ?? opt.py,
    });
    const options: [ExamOption, ExamOption, ExamOption] = [
      enrich(q.options[0], 0),
      enrich(q.options[1], 1),
      enrich(q.options[2], 2),
    ];
    const visualPrompt = EXAM_VISUAL_PROMPTS[q.id];
    return {
      ...q,
      ...(level ? { level } : {}),
      ...(visualPrompt ? { visualPrompt } : {}),
      options,
    };
  });
}

export const EXAM_TRACKS: { key: ExamTrackKey; short: string; label: string }[] = [
  { key: 'prova1', short: 'Prova 1', label: 'Prova 1 — Simulazione 1' },
  { key: 'prova2', short: 'Prova 2', label: 'Prova 2 — Simulazione 2' },
  { key: 'prova3', short: 'Prova 3', label: 'Prova 3 — Simulazione 3' },
  { key: 'prova4', short: 'Prova 4', label: 'Prova 4 — Simulazione 4' },
  { key: 'prova5', short: 'Prova 5', label: 'Prova 5 — Simulazione 5' },
];

export const EXAM_SECTIONS: { key: ExamSectionKey; label: string }[] = [
  { key: 'listen', label: 'Ascolto' },
  { key: 'read', label: 'Lettura' },
  { key: 'all', label: 'Completo' },
];

export function getExamSectionsForLevel(level: HskLevel): { key: ExamSectionKey; label: string }[] {
  if (level === 'hsk2' || level === 'hsk3') {
    return [
      { key: 'listen', label: 'Ascolto' },
      { key: 'read', label: 'Lettura' },
      { key: 'write', label: 'Scrittura' },
      { key: 'all', label: 'Completo' },
    ];
  }
  return EXAM_SECTIONS;
}

export const EXAM_SUBPARTS: Record<ExamSectionKey, { key: ExamSubPartKey; label: string }[]> = {
  all: [{ key: 'all', label: 'Tutte le parti' }],
  listen: [
    { key: 'all', label: 'Tutto Ascolto' },
    { key: 'L1', label: 'Parte 1 (Q1–5)' },
    { key: 'L2', label: 'Parte 2 (Q6–10)' },
    { key: 'L3', label: 'Parte 3 (Q11–15)' },
    { key: 'L4', label: 'Parte 4 (Q16–20)' },
  ],
  read: [
    { key: 'all', label: 'Tutta Lettura' },
    { key: 'R1', label: 'Parte 1 (Q21–25)' },
    { key: 'R2', label: 'Parte 2 (Q26–30)' },
    { key: 'R3', label: 'Parte 3 (Q31–35)' },
    { key: 'R4', label: 'Parte 4 (Q36–40)' },
  ],
  write: [
    { key: 'all', label: 'Tutta Scrittura (Q51–60)' },
    { key: 'W1', label: 'Parte 1 (Q51–55)' },
    { key: 'W2', label: 'Parte 2 (Q56–60)' },
  ],
};

export function getExamSubPartsForLevel(
  level: HskLevel,
  section: ExamSectionKey
): { key: ExamSubPartKey; label: string }[] {
  if (level === 'hsk2' || level === 'hsk3') {
    if (section === 'listen') {
      return [
        { key: 'all', label: 'Tutto Ascolto (Q1–25)' },
        { key: 'L1', label: 'Parte 1 (Q1–5)' },
        { key: 'L2', label: 'Parte 2 (Q6–15)' },
        { key: 'L3', label: 'Parte 3 (Q16–25)' },
      ];
    }
    if (section === 'read') {
      return [
        { key: 'all', label: 'Tutta Lettura (Q26–50)' },
        { key: 'R1', label: 'Parte 1 (Q26–30)' },
        { key: 'R2', label: 'Parte 2 (Q31–35)' },
        { key: 'R3', label: 'Parte 3 (Q36–45)' },
        { key: 'R4', label: 'Parte 4 (Q46–50)' },
      ];
    }
    if (section === 'write') {
      return [
        { key: 'all', label: 'Tutta Scrittura (Q51–60)' },
        { key: 'W1', label: 'Parte 1 (Q51–55)' },
        { key: 'W2', label: 'Parte 2 (Q56–60)' },
      ];
    }
    return [{ key: 'all', label: 'Tutte le parti (Q1–60)' }];
  }
  return EXAM_SUBPARTS[section] || [];
}

export const SUBPART_DESCRIPTIONS: Record<Exclude<ExamSubPartKey, 'all'>, string> = {
  L1: 'Ascolto · Parte 1: Ascolta e scegli tra 3 immagini (Q1–5)',
  L2: 'Ascolto · Parte 2: Frase o domanda → risposta breve (Q6–10)',
  L3: 'Ascolto · Parte 3: Dialogo → abbina 5 immagini (Q11–15)',
  L4: 'Ascolto · Parte 4: Comprensione (Q16–20)',
  R1: 'Lettura · Parte 1: Frase → abbina 5 immagini (Q21–25)',
  R2: 'Lettura · Parte 2: Domanda → risposta logica (Q26–30)',
  R3: 'Lettura · Parte 3: Riempi lo spazio vuoto (Q31–35)',
  R4: 'Lettura · Parte 4: Comprensione del testo (Q36–40)',
  W1: 'Scrittura · Parte 1: Completa il carattere con la parte mancante (Q51–55)',
  W2: 'Scrittura · Parte 2: Inserisci il carattere mancante dal pinyin (Q56–60)',
};

export const HSK1_EXAM_BANK: ExamQuestion[] = enrichExamBank(
  [...PROVA_1, ...PROVA_2, ...PROVA_3, ...PROVA_4, ...PROVA_5],
  HSK1_OPTION_PINYIN,
  'hsk1'
);

export const HSK2_EXAM_BANK: ExamQuestion[] = enrichExamBank(
  [...HSK2_PROVA_1, ...HSK2_PROVA_2, ...HSK2_PROVA_3, ...HSK2_PROVA_4, ...HSK2_PROVA_5],
  HSK2_OPTION_PINYIN,
  'hsk2'
);

export { HSK3_EXAM_BANK };

/** Default export preserved for backwards compatibility (HSK 1 bank) */
export const EXAM_BANK: ExamQuestion[] = HSK1_EXAM_BANK;

export const ALL_EXAM_QUESTIONS: ExamQuestion[] = [
  ...HSK1_EXAM_BANK,
  ...HSK2_EXAM_BANK,
  ...HSK3_EXAM_BANK,
];

export function getExamBankByLevel(level: HskLevel): ExamQuestion[] {
  if (level === 'hsk3') return HSK3_EXAM_BANK;
  if (level === 'hsk2') return HSK2_EXAM_BANK;
  return HSK1_EXAM_BANK;
}

export interface LevelExamSpec {
  level: HskLevel;
  label: string;
  totalQuestions: number;
  listenCount: number;
  readCount: number;
  writeCount: number;
  fullMinutes: number;
  listenMinutes: number;
  readMinutes: number;
  writeMinutes: number;
  passScore: number;
  maxScore: number;
}

export function getLevelExamSpec(level: HskLevel): LevelExamSpec {
  if (level === 'hsk3') {
    return {
      level: 'hsk3',
      label: 'HSK 3',
      totalQuestions: 60,
      listenCount: 25,
      readCount: 25,
      writeCount: 10,
      fullMinutes: 65,
      listenMinutes: 20,
      readMinutes: 30,
      writeMinutes: 15,
      passScore: 180,
      maxScore: 300,
    };
  }
  if (level === 'hsk2') {
    return {
      level: 'hsk2',
      label: 'HSK 2',
      totalQuestions: 60,
      listenCount: 25,
      readCount: 25,
      writeCount: 10,
      fullMinutes: 55,
      listenMinutes: 17,
      readMinutes: 25,
      writeMinutes: 10,
      passScore: 180,
      maxScore: 300,
    };
  }
  return {
    level: 'hsk1',
    label: 'HSK 1',
    totalQuestions: 40,
    listenCount: 20,
    readCount: 20,
    writeCount: 0,
    fullMinutes: 40,
    listenMinutes: 20,
    readMinutes: 20,
    writeMinutes: 0,
    passScore: 120,
    maxScore: 200,
  };
}
