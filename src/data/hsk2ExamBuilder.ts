import type { ExamOption, ExamQuestion, ExamTrackKey, SpeechSegment } from '../types';
import { HSK2_WRITING_BY_TRACK } from './hsk2WritingBank';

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

/**
 * Builds an official HSK 2 (HSK 3.0) 60-question exam simulation:
 * - Listening (Q1–25, ~17 min):
 *   - L1 (Q1–5): Sentence -> 3 choices
 *   - L2 (Q6–15): Short dialogues -> scene match (2 sets of 5)
 *   - L3 (Q16–25): Dialogue + question -> 3 printed answers
 * - Reading (Q26–50, 25 min):
 *   - R1 (Q26–30): Sentence -> image/context match
 *   - R2 (Q31–35): Fill in the blank from word list
 *   - R3 (Q36–45): Sentence -> reply match (2 sets of 5)
 *   - R4 (Q46–50): Short passage + question
 * - Writing (Q51–60, 10 min):
 *   - W1 (Q51–55): Complete character (missing component among 6)
 *   - W2 (Q56–60): Fill missing character with pinyin hint
 */
export function buildHsk2Test(
  track: ExamTrackKey,
  listening: H2ListenSeed[],
  reading: H2ReadSeed[]
): ExamQuestion[] {
  const meta = TRACK_META[track];
  const pad = (n: number) => String(n).padStart(2, '0');

  // Map 25 Listening items to HSK 3.0 parts: L1 (Q1-5), L2 (Q6-15), L3 (Q16-25)
  const l1Seeds = listening.filter((q) => q.subPart === 'L1').slice(0, 5);
  const l2Seeds = listening.filter((q) => q.subPart === 'L2').slice(0, 10);
  const l3Seeds = [
    ...listening.filter((q) => q.subPart === 'L3').slice(0, 5),
    ...listening.filter((q) => q.subPart === 'L4').slice(0, 5),
  ].slice(0, 10);
  const selectedListening = [...l1Seeds, ...l2Seeds, ...l3Seeds];

  const listenQuestions: ExamQuestion[] = selectedListening.map((item, idx) => {
    const qNum = idx + 1;
    const subPart: 'L1' | 'L2' | 'L3' = qNum <= 5 ? 'L1' : qNum <= 15 ? 'L2' : 'L3';
    return {
      id: `${meta.prefix}_Q${pad(qNum)}`,
      level: 'hsk2',
      exam: track,
      examName: meta.name,
      num: qNum,
      section: 'listen',
      subPart,
      segments: item.segments,
      scriptZh: item.zh,
      scriptPinyin: item.py,
      scriptIt: item.it,
      options: item.options,
      correctIndex: item.correctIndex,
      note: item.note,
    };
  });

  // Map 25 Reading items to HSK 3.0 parts: R1 (Q26-30), R2 (Q31-35), R3 (Q36-45), R4 (Q46-50)
  const r1Seeds = reading.filter((q) => q.subPart === 'R1').slice(0, 5);
  const r2Seeds = reading.filter((q) => q.subPart === 'R2').slice(0, 5);
  const r3Seeds = reading.filter((q) => q.subPart === 'R4').slice(0, 10);
  const r4Seeds = reading.filter((q) => q.subPart === 'R3').slice(0, 5);
  const selectedReading = [...r1Seeds, ...r2Seeds, ...r3Seeds, ...r4Seeds];

  const readQuestions: ExamQuestion[] = selectedReading.map((item, idx) => {
    const qNum = 26 + idx;
    const subPart: 'R1' | 'R2' | 'R3' | 'R4' =
      qNum <= 30 ? 'R1' : qNum <= 35 ? 'R2' : qNum <= 45 ? 'R3' : 'R4';
    return {
      id: `${meta.prefix}_Q${pad(qNum)}`,
      level: 'hsk2',
      exam: track,
      examName: meta.name,
      num: qNum,
      section: 'read',
      subPart,
      passageZh: item.passageZh,
      passagePy: item.passagePy,
      passageIt: item.passageIt,
      questionZh: item.questionZh,
      questionPy: item.questionPy,
      options: item.options,
      correctIndex: item.correctIndex,
      note: item.note,
    };
  });

  // 10 Writing items (Q51-60: W1 Q51-55, W2 Q56-60)
  const writeSeeds = HSK2_WRITING_BY_TRACK[track] || [];
  const writeQuestions: ExamQuestion[] = writeSeeds.map((item) => ({
    id: `${meta.prefix}_Q${pad(item.num)}`,
    level: 'hsk2',
    exam: track,
    examName: meta.name,
    num: item.num,
    section: 'write',
    subPart: item.subPart,
    passageZh: item.passageZh,
    passagePy: item.passagePy,
    passageIt: item.passageIt,
    questionZh: item.questionZh,
    questionPy: item.questionPy,
    writingPrompt: item.writingPrompt,
    options: item.options,
    extraOptions: item.extraOptions,
    correctIndex: item.correctIndex,
    note: item.note,
  }));

  return [...listenQuestions, ...readQuestions, ...writeQuestions];
}

export const n = (text: string): SpeechSegment => ({ role: 'n', text });
export const f = (text: string): SpeechSegment => ({ role: 'f', text });
export const m = (text: string): SpeechSegment => ({ role: 'm', text });
export const o = (it: string, zh?: string, py?: string): ExamOption =>
  zh ? { zh, py, it } : { it };
