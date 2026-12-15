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
  { key: 'prova1', short: 'Prova 1', label: '📋 Prova 1 — Simulazione #1' },
  { key: 'prova2', short: 'Prova 2', label: '📋 Prova 2 — Simulazione #2' },
  { key: 'prova3', short: 'Prova 3', label: '📋 Prova 3 — Simulazione #3' },
  { key: 'prova4', short: 'Prova 4', label: '📋 Prova 4 — Simulazione #4' },
  { key: 'prova5', short: 'Prova 5', label: '📋 Prova 5 — Simulazione #5' },
];

export const EXAM_SECTIONS: { key: ExamSectionKey; label: string }[] = [
  { key: 'listen', label: '🎧 Solo Prove Audio (Q1–20)' },
  { key: 'read', label: '📖 Solo Prove Reading (Q21–40)' },
  { key: 'all', label: '📝 Esame Completo (Q1–40)' },
];

export const EXAM_SUBPARTS: Record<ExamSectionKey, { key: ExamSubPartKey; label: string }[]> = {
  all: [{ key: 'all', label: 'Tutte le 8 Parti (Q1–40)' }],
  listen: [
    { key: 'all', label: 'Tutto Ascolto (Q1–20)' },
    { key: 'L1', label: 'Parte 1: 3 Immagini A/B/C (Q1–5)' },
    { key: 'L2', label: 'Parte 2: Risposta Breve (Q6–10)' },
    { key: 'L3', label: 'Parte 3: 5 Immagini A–E (Q11–15)' },
    { key: 'L4', label: 'Parte 4: Comprensione (Q16–20)' },
  ],
  read: [
    { key: 'all', label: 'Tutta Lettura (Q21–40)' },
    { key: 'R1', label: 'Parte 1: 5 Immagini A–E (Q21–25)' },
    { key: 'R2', label: 'Parte 2: Domanda → Risposta (Q26–30)' },
    { key: 'R3', label: 'Parte 3: Riempi Spazio (Q31–35)' },
    { key: 'R4', label: 'Parte 4: Comprensione Testo (Q36–40)' },
  ],
};

export const SUBPART_DESCRIPTIONS: Record<Exclude<ExamSubPartKey, 'all'>, string> = {
  L1: 'Ascolto • Parte 1: Ascolta e scegli tra 3 Immagini (A/B/C · Q1–5)',
  L2: 'Ascolto • Parte 2: Frase/Domanda → Risposta Breve (Q6–10)',
  L3: 'Ascolto • Parte 3: Dialogo → Abbina 5 Immagini (A–E · Q11–15)',
  L4: 'Ascolto • Parte 4: Comprensione (Q16–20)',
  R1: 'Lettura • Parte 1: Frase → Abbina 5 Immagini (A–E · Q21–25)',
  R2: 'Lettura • Parte 2: Domanda → Risposta Logica (Q26–30)',
  R3: 'Lettura • Parte 3: Riempi lo Spazio Vuoto (Q31–35)',
  R4: 'Lettura • Parte 4: Comprensione del Testo (Q36–40)',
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

/** Default export preserved for backwards compatibility (HSK 1 bank) */
export const EXAM_BANK: ExamQuestion[] = HSK1_EXAM_BANK;

export const ALL_EXAM_QUESTIONS: ExamQuestion[] = [...HSK1_EXAM_BANK, ...HSK2_EXAM_BANK];

export function getExamBankByLevel(level: HskLevel): ExamQuestion[] {
  return level === 'hsk2' ? HSK2_EXAM_BANK : HSK1_EXAM_BANK;
}

export interface LevelExamSpec {
  level: HskLevel;
  label: string;
  totalQuestions: number;
  listenCount: number;
  readCount: number;
  fullMinutes: number;
  listenMinutes: number;
  readMinutes: number;
  passScore: number;
}

export function getLevelExamSpec(level: HskLevel): LevelExamSpec {
  if (level === 'hsk2') {
    return {
      level: 'hsk2',
      label: 'HSK 2',
      totalQuestions: 60,
      listenCount: 35,
      readCount: 25,
      fullMinutes: 55,
      listenMinutes: 25,
      readMinutes: 25,
      passScore: 120,
    };
  }
  return {
    level: 'hsk1',
    label: 'HSK 1',
    totalQuestions: 40,
    listenCount: 20,
    readCount: 20,
    fullMinutes: 40,
    listenMinutes: 12,
    readMinutes: 20,
    passScore: 120,
  };
}
