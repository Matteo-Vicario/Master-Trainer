import type { LessonModule, LessonUnit } from '../types';
import { HSK1_LESSONS_PART1 } from './hsk1LessonsPart1';
import { HSK1_LESSONS_PART2 } from './hsk1LessonsPart2';

export const HSK1_LESSONS: LessonUnit[] = [
  ...HSK1_LESSONS_PART1,
  ...HSK1_LESSONS_PART2,
];

export const HSK1_LESSON_MODULES: LessonModule[] = [
  {
    id: 'mod1',
    number: 1,
    titleIt: 'Primi Passi & Identità',
    titleEn: 'First Steps & Identity',
    subtitleIt: 'Saluti, 4 toni, nomi, nazionalità e domande base con 吗 e 的.',
    subtitleEn: 'Greetings, 4 tones, names, nationalities, and core 吗 & 的 patterns.',
    lessonIds: ['hsk1_l01', 'hsk1_l02', 'hsk1_l03'],
  },
  {
    id: 'mod2',
    number: 2,
    titleIt: 'Numeri, Tempo & Quotidianità',
    titleEn: 'Numbers, Dates & Daily Life',
    subtitleIt: 'Famiglia, classificatori, date, abilità 会, desideri 想 e verbi in serie.',
    subtitleEn: 'Family, measure words, dates, skills 会, desires 想, and serial verbs.',
    lessonIds: ['hsk1_l04', 'hsk1_l05', 'hsk1_l06'],
  },
  {
    id: 'mod3',
    number: 3,
    titleIt: 'Spazio, Routine & Azioni',
    titleEn: 'Space, Routine & Actions',
    subtitleIt: 'Orari, proposte 吧, posizioni, preposizione 在 e formula d’oro Tempo-Luogo.',
    subtitleEn: 'Telling time, 吧 suggestions, positions, 在 locations, and Time-Place order.',
    lessonIds: ['hsk1_l07', 'hsk1_l08', 'hsk1_l09'],
  },
  {
    id: 'mod4',
    number: 4,
    titleIt: 'Acquisti, Azioni in Corso & Meteo',
    titleEn: 'Shopping, Ongoing Actions & Weather',
    subtitleIt: 'Prezzi RMB, aggettivi senza 是, azioni in corso 正在, domande A-non-A e 了.',
    subtitleEn: 'RMB prices, adjectives without 是, ongoing 正在, A-not-A questions, and 了.',
    lessonIds: ['hsk1_l10', 'hsk1_l11', 'hsk1_l12'],
  },
  {
    id: 'mod5',
    number: 5,
    titleIt: 'Vita Sociale, Passato & Viaggi',
    titleEn: 'Social Life, Past Actions & Travel',
    subtitleIt: 'Ordinare al bar, doppio oggetto 给, azioni completate 了, verbi separabili e viaggi.',
    subtitleEn: 'Ordering drinks, double objects 给, completed 了, separable verbs, and travel.',
    lessonIds: ['hsk1_l13', 'hsk1_l14', 'hsk1_l15'],
  },
];

export interface Hsk2PreviewModule {
  number: number;
  titleIt: string;
  titleEn: string;
  topicsIt: string;
  topicsEn: string;
}

export const HSK2_LESSONS_PREVIEW_MODULES: Hsk2PreviewModule[] = [
  {
    number: 1,
    titleIt: 'Confronti & Esperienze',
    titleEn: 'Comparisons & Experiences',
    topicsIt: 'Frasi comparative con 比, particella 过 per esperienze passate e risultati.',
    topicsEn: 'Comparative 比 sentences, past experience particle 过, and results.',
  },
  {
    number: 2,
    titleIt: 'Complementi & Sfumature',
    titleEn: 'Complements & Nuance',
    topicsIt: 'Complemento di grado 得, complemento direzionale 来/去 e azioni continue 着.',
    topicsEn: 'Degree complement 得, directional 来/去, and continuous state 着.',
  },
  {
    number: 3,
    titleIt: 'Connettori & Conversazione Fluida',
    titleEn: 'Connectors & Fluent Conversation',
    topicsIt: 'Strutture 虽然……但是……, 因为……所以……, 就 vs 才 e dialoghi reali.',
    topicsEn: 'Structures 虽然…但是…, 因为…所以…, 就 vs 才, and real-world dialogues.',
  },
];

export function getLessonById(id: string): LessonUnit {
  return HSK1_LESSONS.find((l) => l.id === id) || HSK1_LESSONS[0];
}
