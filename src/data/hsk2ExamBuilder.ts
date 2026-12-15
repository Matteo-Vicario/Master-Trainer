import type { ExamOption, ExamQuestion, ExamTrackKey, SpeechSegment } from '../types';

export interface H2ListenSeed {
  num: number;
  subPart: 'L1' | 'L2' | 'L3' | 'L4';
  segments: SpeechSegment[];
  zh: string;
  py: string;
  it: string;
  options: [ExamOption, ExamOption, ExamOption];
  correctIndex: 0 | 1 | 2;
  note: string;
}

export interface H2ReadSeed {
  num: number;
  subPart: 'R1' | 'R2' | 'R3' | 'R4';
  passageZh: string;
  passagePy: string;
  passageIt: string;
  questionZh?: string;
  questionPy?: string;
  options: [ExamOption, ExamOption, ExamOption];
  correctIndex: 0 | 1 | 2;
  note: string;
}

const TRACK_META: Record<ExamTrackKey, { prefix: string; name: string }> = {
  prova1: { prefix: 'H2_P1', name: 'HSK 2 Prova 1 — Simulazione #1' },
  prova2: { prefix: 'H2_P2', name: 'HSK 2 Prova 2 — Simulazione #2' },
  prova3: { prefix: 'H2_P3', name: 'HSK 2 Prova 3 — Simulazione #3' },
  prova4: { prefix: 'H2_P4', name: 'HSK 2 Prova 4 — Simulazione #4' },
  prova5: { prefix: 'H2_P5', name: 'HSK 2 Prova 5 — Simulazione #5' },
};

export function buildHsk2Test(
  track: ExamTrackKey,
  listening: H2ListenSeed[],
  reading: H2ReadSeed[]
): ExamQuestion[] {
  const meta = TRACK_META[track];
  const pad = (n: number) => String(n).padStart(2, '0');

  const listenQuestions: ExamQuestion[] = listening.map((item) => ({
    id: `${meta.prefix}_Q${pad(item.num)}`,
    level: 'hsk2',
    exam: track,
    examName: meta.name,
    num: item.num,
    section: 'listen',
    subPart: item.subPart,
    segments: item.segments,
    scriptZh: item.zh,
    scriptPinyin: item.py,
    scriptIt: item.it,
    options: item.options,
    correctIndex: item.correctIndex,
    note: item.note,
  }));

  const readQuestions: ExamQuestion[] = reading.map((item) => ({
    id: `${meta.prefix}_Q${pad(item.num)}`,
    level: 'hsk2',
    exam: track,
    examName: meta.name,
    num: item.num,
    section: 'read',
    subPart: item.subPart,
    passageZh: item.passageZh,
    passagePy: item.passagePy,
    passageIt: item.passageIt,
    questionZh: item.questionZh,
    questionPy: item.questionPy,
    options: item.options,
    correctIndex: item.correctIndex,
    note: item.note,
  }));

  return [...listenQuestions, ...readQuestions];
}

export const n = (text: string): SpeechSegment => ({ role: 'n', text });
export const f = (text: string): SpeechSegment => ({ role: 'f', text });
export const m = (text: string): SpeechSegment => ({ role: 'm', text });
export const o = (it: string, zh?: string, py?: string): ExamOption =>
  zh ? { zh, py, it } : { it };
