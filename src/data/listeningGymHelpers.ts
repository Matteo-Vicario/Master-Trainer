import type {
  ExamImageChoice,
  ExamOption,
  ExamSceneId,
  HskLevel,
  ListeningDifficulty,
  ListeningGymQuestion,
  SpeechSegment,
} from '../types';
import { GYM_SCENE_META, HSK1_GYM_SCENE_META } from './listeningGymHsk1';

const DIFF_LABEL: Record<ListeningDifficulty, { label: string; speed: number }> = {
  easy: { label: 'Palestra Ascolto · Facile', speed: 0.9 },
  medium: { label: 'Palestra Ascolto · Medio', speed: 1.0 },
  hard: { label: 'Palestra Ascolto · Difficile', speed: 1.05 },
};

function sceneChoice(sceneId: ExamSceneId, isCorrect: boolean, level: HskLevel): ExamImageChoice {
  const m = (level === 'hsk1' && HSK1_GYM_SCENE_META[sceneId]) || GYM_SCENE_META[sceneId];
  return {
    sceneId,
    captionZh: m.zh,
    captionPy: m.py,
    captionIt: m.it,
    captionEn: m.en,
    isCorrect,
  };
}

export type OptTuple = [zh: string, py: string, it: string, en: string];

function toOpt([zh, py, it, en]: OptTuple): ExamOption {
  return { zh, py, it, en };
}

export type L1Tuple = [
  id: string,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId],
  correctIdx: 0 | 1 | 2,
  note: string,
];

export type L2Tuple = [
  id: string,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  options: [OptTuple, OptTuple, OptTuple],
  correctIdx: 0 | 1 | 2,
  note: string,
];

export type L3Tuple = [
  id: string,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId],
  correctSceneIdx: 0 | 1 | 2 | 3 | 4,
  note: string,
];

export type L4Tuple = [
  id: string,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  questionZh: string,
  questionPy: string,
  options: [OptTuple, OptTuple, OptTuple],
  correctIdx: 0 | 1 | 2,
  note: string,
];

export function buildL1List(
  level: HskLevel,
  difficulty: ListeningDifficulty,
  rows: L1Tuple[]
): ListeningGymQuestion[] {
  return rows.map(
    ([id, num, segments, scriptZh, scriptPinyin, scriptIt, scenes, correctIdx, note]) => {
      const choices = scenes.map((s, idx) => sceneChoice(s, idx === correctIdx, level));
      const options = choices.map((c) => ({
        zh: c.captionZh,
        py: c.captionPy,
        it: c.captionIt,
        en: c.captionEn,
        sceneId: c.sceneId,
      })) as [ExamOption, ExamOption, ExamOption];

      return {
        id,
        level,
        exam: 'prova1',
        examName: DIFF_LABEL[difficulty].label,
        num,
        section: 'listen',
        subPart: 'L1',
        difficulty,
        recommendedSpeed: DIFF_LABEL[difficulty].speed,
        visualPrompt: { format: 'image_choice', layout: 'grid3', choices },
        segments,
        scriptZh,
        scriptPinyin,
        scriptIt,
        options,
        correctIndex: correctIdx,
        note,
      };
    }
  );
}

export function buildL2List(
  level: HskLevel,
  difficulty: ListeningDifficulty,
  rows: L2Tuple[]
): ListeningGymQuestion[] {
  return rows.map(
    ([id, num, segments, scriptZh, scriptPinyin, scriptIt, opts, correctIdx, note]) => ({
      id,
      level,
      exam: 'prova1',
      examName: DIFF_LABEL[difficulty].label,
      num,
      section: 'listen',
      subPart: 'L2',
      difficulty,
      recommendedSpeed: DIFF_LABEL[difficulty].speed,
      segments,
      scriptZh,
      scriptPinyin,
      scriptIt,
      options: [toOpt(opts[0]), toOpt(opts[1]), toOpt(opts[2])],
      correctIndex: correctIdx,
      note,
    })
  );
}

export function buildL3List(
  level: HskLevel,
  difficulty: ListeningDifficulty,
  rows: L3Tuple[]
): ListeningGymQuestion[] {
  return rows.map(
    ([id, num, segments, scriptZh, scriptPinyin, scriptIt, scenes, correctSceneIdx, note]) => {
      const choices = scenes.map((s, idx) => sceneChoice(s, idx === correctSceneIdx, level));
      const correctChoice = choices[correctSceneIdx];
      const distractors = choices.filter((_, i) => i !== correctSceneIdx).slice(0, 2);
      const options: [ExamOption, ExamOption, ExamOption] = [
        {
          zh: correctChoice.captionZh,
          py: correctChoice.captionPy,
          it: correctChoice.captionIt,
          en: correctChoice.captionEn,
          sceneId: correctChoice.sceneId,
        },
        {
          zh: distractors[0].captionZh,
          py: distractors[0].captionPy,
          it: distractors[0].captionIt,
          en: distractors[0].captionEn,
          sceneId: distractors[0].sceneId,
        },
        {
          zh: distractors[1].captionZh,
          py: distractors[1].captionPy,
          it: distractors[1].captionIt,
          en: distractors[1].captionEn,
          sceneId: distractors[1].sceneId,
        },
      ];

      return {
        id,
        level,
        exam: 'prova1',
        examName: DIFF_LABEL[difficulty].label,
        num,
        section: 'listen',
        subPart: 'L3',
        difficulty,
        recommendedSpeed: DIFF_LABEL[difficulty].speed,
        visualPrompt: { format: 'image_choice', layout: 'match5', choices },
        segments,
        scriptZh,
        scriptPinyin,
        scriptIt,
        options,
        correctIndex: 0,
        note,
      };
    }
  );
}

export function buildL4List(
  level: HskLevel,
  difficulty: ListeningDifficulty,
  rows: L4Tuple[]
): ListeningGymQuestion[] {
  return rows.map(
    ([
      id,
      num,
      segments,
      scriptZh,
      scriptPinyin,
      scriptIt,
      questionZh,
      questionPy,
      opts,
      correctIdx,
      note,
    ]) => ({
      id,
      level,
      exam: 'prova1',
      examName: DIFF_LABEL[difficulty].label,
      num,
      section: 'listen',
      subPart: 'L4',
      difficulty,
      recommendedSpeed: DIFF_LABEL[difficulty].speed,
      segments,
      scriptZh,
      scriptPinyin,
      scriptIt,
      questionZh,
      questionPy,
      options: [toOpt(opts[0]), toOpt(opts[1]), toOpt(opts[2])],
      correctIndex: correctIdx,
      note,
    })
  );
}
