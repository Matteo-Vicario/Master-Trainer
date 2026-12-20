import type { HskLevel, LessonModule, LessonUnit } from '../types';
import { HSK1_LESSONS, HSK1_LESSON_MODULES } from './hsk1LessonsBank';
import { HSK2_LESSONS_PART1 } from './hsk2LessonsPart1';
import { HSK2_LESSONS_PART2 } from './hsk2LessonsPart2';
import { HSK3_LESSONS, HSK3_LESSON_MODULES } from './hsk3LessonsBank';

export const HSK2_LESSONS: LessonUnit[] = [
  ...HSK2_LESSONS_PART1,
  ...HSK2_LESSONS_PART2,
];

export const HSK2_LESSON_MODULES: LessonModule[] = [
  {
    id: 'hsk2_mod1',
    number: 1,
    titleIt: 'Confronti, Esperienze & Frequenza',
    titleEn: 'Comparisons, Experiences & Frequency',
    subtitleIt: 'Comparativi con 比 e 没有, esperienze passate 过 e routine con 每…都 e 次.',
    subtitleEn: 'Comparatives with 比/没有, past experiences 过, and routines with 每…都 and 次.',
    lessonIds: ['hsk2_l01', 'hsk2_l02', 'hsk2_l03'],
  },
  {
    id: 'hsk2_mod2',
    number: 2,
    titleIt: 'Tempo Preciso, 就 vs 才 & Durata',
    titleEn: 'Precise Timing, 就 vs 才 & Duration',
    subtitleIt: 'Presto vs tardi con 就 e 才, azioni imminenti 快要…了, 已经…了 e durata delle azioni.',
    subtitleEn: 'Early vs late with 就/才, imminent 快要…了, 已经…了, and action duration.',
    lessonIds: ['hsk2_l04', 'hsk2_l05', 'hsk2_l06'],
  },
  {
    id: 'hsk2_mod3',
    number: 3,
    titleIt: 'Complementi di Risultato, Grado & Stato',
    titleEn: 'Result, Degree & State Complements',
    subtitleIt: 'Risultati (完/懂/到/好), valutazione delle azioni con 得 e stato continuo con 着.',
    subtitleEn: 'Result complements (完/懂/到/好), degree complement 得, and continuous state 着.',
    lessonIds: ['hsk2_l07', 'hsk2_l08', 'hsk2_l09'],
  },
  {
    id: 'hsk2_mod4',
    number: 4,
    titleIt: 'Direzione, Connettori & Condizioni',
    titleEn: 'Direction, Connectors & Conditions',
    subtitleIt: 'Movimento con 来/去, coppie 因为…所以… e 虽然…但是…, ipotesi 如果…就… e 除了…以外.',
    subtitleEn: 'Direction with 来/去, 因为…所以…, 虽然…但是…, conditionals 如果…就…, and 除了…以外.',
    lessonIds: ['hsk2_l10', 'hsk2_l11', 'hsk2_l12'],
  },
  {
    id: 'hsk2_mod5',
    number: 5,
    titleIt: 'Frasi Pivotali, Progressione & Ponte HSK 3',
    titleEn: 'Pivotal Sentences, Progression & HSK 3 Bridge',
    subtitleIt: 'Chiedere e aiutare con 让/帮, 越来越, 一边…一边…, introduzione a 把 e piani futuri.',
    subtitleEn: 'Asking and helping with 让/帮, 越来越, 一边…一边…, intro to 把, and future plans.',
    lessonIds: ['hsk2_l13', 'hsk2_l14', 'hsk2_l15'],
  },
];

export function getLessonsByLevel(level: HskLevel): LessonUnit[] {
  if (level === 'hsk3') return HSK3_LESSONS;
  if (level === 'hsk2') return HSK2_LESSONS;
  return HSK1_LESSONS;
}

export function getLessonModulesByLevel(level: HskLevel): LessonModule[] {
  if (level === 'hsk3') return HSK3_LESSON_MODULES;
  if (level === 'hsk2') return HSK2_LESSON_MODULES;
  return HSK1_LESSON_MODULES;
}

export function getLessonByIdAnyLevel(id: string): LessonUnit {
  return (
    HSK1_LESSONS.find((l) => l.id === id) ||
    HSK2_LESSONS.find((l) => l.id === id) ||
    HSK3_LESSONS.find((l) => l.id === id) ||
    HSK1_LESSONS[0]
  );
}

export function getLevelForLessonId(id: string): HskLevel {
  if (id.startsWith('hsk3_')) return 'hsk3';
  if (id.startsWith('hsk2_')) return 'hsk2';
  return 'hsk1';
}
