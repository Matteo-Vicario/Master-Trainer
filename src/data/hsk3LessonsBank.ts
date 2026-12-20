import type { LessonModule, LessonUnit } from '../types';
import { HSK3_LESSONS_PART1 } from './hsk3LessonsPart1';
import { HSK3_LESSONS_PART2 } from './hsk3LessonsPart2';

export const HSK3_LESSONS: LessonUnit[] = [
  ...HSK3_LESSONS_PART1,
  ...HSK3_LESSONS_PART2,
];

export const HSK3_LESSON_MODULES: LessonModule[] = [
  {
    id: 'hsk3_mod1',
    number: 1,
    titleIt: '把, 被 e Sfumature del Tempo',
    titleEn: '把, 被 & Timing Nuances',
    subtitleIt: 'Manipolazione dell’oggetto con 把, forma passiva con 被 e differenze tra 刚, 刚才 e 终于.',
    subtitleEn: 'Object disposal with 把, passive voice with 被, and timing nuances (刚, 刚才, 终于).',
    lessonIds: ['hsk3_l01', 'hsk3_l02', 'hsk3_l03'],
  },
  {
    id: 'hsk3_mod2',
    number: 2,
    titleIt: 'Connettori Complessi & Condizioni',
    titleEn: 'Complex Connectors & Conditionals',
    subtitleIt: 'Argomentare con 不但…而且…, escludere/includere con 除了…以外 e 只要…就… vs 只有…才…',
    subtitleEn: 'Build nuanced arguments with 不但…而且…, 除了…以外, and 只要…就… vs 只有…才…',
    lessonIds: ['hsk3_l04', 'hsk3_l05', 'hsk3_l06'],
  },
  {
    id: 'hsk3_mod3',
    number: 3,
    titleIt: 'Progressioni, Sequenze e Scelte',
    titleEn: 'Progressions, Sequences & Choices',
    subtitleIt: 'Cambiamenti con 越…越… / 越来越, azioni simultanee 一边…一边…, 先…然后…最后… e 如果…的话.',
    subtitleEn: 'Trends with 越…越…, simultaneous actions 一边…一边…, sequences, and conditionals.',
    lessonIds: ['hsk3_l07', 'hsk3_l08', 'hsk3_l09'],
  },
  {
    id: 'hsk3_mod4',
    number: 4,
    titleIt: 'Opinioni, Scopi e Orientamento',
    titleEn: 'Opinions, Purpose & City Navigation',
    subtitleIt: '认为 vs 以为, preposizioni 为了/关于/根据 e punti cardinali 东/南/西/北 in città.',
    subtitleEn: 'Contrast 认为 vs 以为, frame with 为了/关于/根据, and navigate with compass directions.',
    lessonIds: ['hsk3_l10', 'hsk3_l11', 'hsk3_l12'],
  },
  {
    id: 'hsk3_mod5',
    number: 5,
    titleIt: 'Polisemia, Salute & Strategia Esame',
    titleEn: 'Polyphones, Wellness & Exam Mastery',
    subtitleIt: 'Classificatori chiave (遍/辆/封/双), parole con 心, salute e piano finale per superare l’HSK 3.',
    subtitleEn: 'Key measure words, heart-emotion family, healthcare dialogues, and HSK 3 exam strategy.',
    lessonIds: ['hsk3_l13', 'hsk3_l14', 'hsk3_l15'],
  },
];
