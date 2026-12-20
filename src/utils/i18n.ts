import type {
  AppLanguage,
  ExamSectionKey,
  ExamSubPartKey,
  ExamTrackKey,
  GrammarRuleCard,
  HskLevel,
  VocabCategoryKey,
} from '../types';
import { GRAMMAR_RULES } from '../data/grammarRules';
import { HSK2_GRAMMAR_RULES_EN, HSK2_GRAMMAR_RULES_IT } from '../data/hsk2GrammarRules';
import { HSK3_GRAMMAR_RULES_EN, HSK3_GRAMMAR_RULES_IT } from '../data/hsk3GrammarRules';

export const GRAMMAR_RULES_EN: GrammarRuleCard[] = [
  {
    id: 'gr1',
    title: '1. Core Sentence Order (S + Time + Place + V + O)',
    pattern: 'Subject + Time + zài (在) Place + Verb + Object',
    summary:
      'In Mandarin, when and where an action takes place always come BEFORE the verb—never at the end of the sentence.',
    watchOut:
      'Common mistake: placing "zài jiā lǐ (在家里)" or "jīntiān (今天)" at the end of the sentence.',
    examples: [
      {
        zh: '我明天在学校学习汉语。',
        py: 'Wǒ míngtiān zài xuéxiào xuéxí Hànyǔ.',
        it: 'Tomorrow I study Chinese at school.',
      },
      {
        zh: '晚上爸爸在厨房做饭。',
        py: 'Wǎnshang bàba zài chúfáng zuò fàn.',
        it: 'In the evening Dad cooks in the kitchen.',
      },
    ],
  },
  {
    id: 'gr2',
    title: '2. Negation: bù (不) vs méi / méiyǒu (没 / 没有)',
    pattern: 'bù (不) + present/future/habits/adjectives  |  méi (没) + past & yǒu (有)',
    summary:
      'Use bù (不) to negate present states, future intentions, habits, and adjectives — e.g. bù máng (不忙), bú qù (不去). Use méi / méiyǒu (没 / 没有) for past actions and ALWAYS with yǒu (有, to have).',
    watchOut:
      'Never say "bù yǒu (不有)" or "wǒ zuótiān bú qù (我昨天不去)": say "méiyǒu (没有)" and "wǒ zuótiān méi qù (我昨天没去)".',
    examples: [
      {
        zh: '我明天不去公司，今天也没去。',
        py: 'Wǒ míngtiān bú qù gōngsī, jīntiān yě méi qù.',
        it: 'I am not going to the office tomorrow, and I did not go today either.',
      },
      {
        zh: '家里没有牛奶了。',
        py: 'Jiā lǐ méiyǒu niúnǎi le.',
        it: 'There is no milk left at home.',
      },
    ],
  },
  {
    id: 'gr3',
    title: '3. When to use èr (二) vs liǎng (两)',
    pattern: 'liǎng (两) + Measure Word  |  èr (二) for counting, dates & ordinals',
    summary:
      'Before any measure word — e.g. liǎng gè (两个), liǎng běn (两本) — and for "2 o’clock" liǎng diǎn (两点), use liǎng (两). For counting yī, èr, sān (一、二、三), compound numbers shí’èr / èrshí (十二 / 二十), and ordinals dì-èr / èr yuè (第二 / 二月), use èr (二).',
    watchOut:
      'Remember: say "liǎng gè píngguǒ (两个苹果)" and "liǎng diǎn bàn (两点半)", never with èr (二).',
    examples: [
      {
        zh: '下午两点我买了两本书。',
        py: 'Xiàwǔ liǎng diǎn wǒ mǎi le liǎng běn shū.',
        it: 'At 2 PM I bought two books.',
      },
      {
        zh: '今天是二月十二号。',
        py: 'Jīntiān shì èr yuè shí’èr hào.',
        it: 'Today is February 12th.',
      },
    ],
  },
  {
    id: 'gr4',
    title: '4. Adjective Sentences (Never use shì 是!)',
    pattern: 'Subject + hěn (很) / fēicháng (非常) / tài...le (太...了) + Adjective',
    summary:
      'Mandarin adjectives act as predicates directly. Do not link them with shì (是): insert a degree adverb like hěn (很, neutral), fēicháng (非常, very), or tài...le (太...了, too).',
    watchOut:
      'Common trap: translating "I am very busy" as "wǒ shì hěn máng (我是很忙)". Correct: "wǒ hěn máng (我很忙)".',
    examples: [
      {
        zh: '今天的天气非常好。',
        py: 'Jīntiān de tiānqì fēicháng hǎo.',
        it: 'Today’s weather is really great.',
      },
      {
        zh: '这件衣服不贵，很好看。',
        py: 'Zhè jiàn yīfu bú guì, hěn hǎokàn.',
        it: 'This piece of clothing is not expensive and looks very nice.',
      },
    ],
  },
  {
    id: 'gr5',
    title: '5. Essential HSK 1 Measure Words',
    pattern: 'Number / zhè (这) / nà (那) + Measure Word + Noun',
    summary:
      'A measure word is required between a number (or demonstrative) and a noun: gè (个, general), běn (本, books), jiàn (件, clothes), bēi (杯, cups/drinks), zhī (只, small animals), kǒu (口, family members).',
    watchOut:
      'Remember: shū (书, book) takes běn (本), yīfu (衣服, clothes) takes jiàn (件), māo/gǒu (猫/狗) take zhī (只).',
    examples: [
      {
        zh: '我家有四口人，还有一只小猫。',
        py: 'Wǒ jiā yǒu sì kǒu rén, hái yǒu yì zhī xiǎo māo.',
        it: 'There are four people in my family, plus a kitten.',
      },
      {
        zh: '请给我一杯热茶和两个面包。',
        py: 'Qǐng gěi wǒ yì bēi rè chá hé liǎng gè miànbāo.',
        it: 'Please give me a cup of hot tea and two bread rolls.',
      },
    ],
  },
  {
    id: 'gr6',
    title: '6. The Particle le (了): Completion & Change of State',
    pattern: 'Verb + le (了) + Object  |  Sentence + le (了, new situation)',
    summary:
      'Right after a verb it marks a completed action; at the end of a sentence it signals a new state ("it started raining", "there is none left", "it became...").',
    watchOut:
      'When negating a past event with méi (没), drop le (了): "wǒ méi mǎi (我没买)".',
    examples: [
      {
        zh: '外边下雨了，快回家吧。',
        py: 'Wàibian xiàyǔ le, kuài huí jiā ba.',
        it: 'It started raining outside, let’s head home quickly.',
      },
      {
        zh: '我昨天买了一部新手机。',
        py: 'Wǒ zuótiān mǎi le yí bù xīn shǒujī.',
        it: 'Yesterday I bought a new phone.',
      },
    ],
  },
  {
    id: 'gr7',
    title: '7. yǒudiǎnr (有点儿) vs yìdiǎnr (一点儿)',
    pattern: 'yǒudiǎnr (有点儿) + Adjective  |  Verb / Adjective + yìdiǎnr (一点儿)',
    summary:
      'yǒudiǎnr (有点儿) goes BEFORE an adjective, often expressing a slightly undesirable feeling (a bit cold, a bit expensive). yìdiǎnr (一点儿) goes AFTER a verb or comparative adjective.',
    watchOut:
      'Do not swap them: "yǒudiǎnr lěng (有点儿冷)" = a bit cold; "piányi yìdiǎnr (便宜一点儿)" = a bit cheaper.',
    examples: [
      {
        zh: '房间里有点儿冷。',
        py: 'Fángjiān lǐ yǒudiǎnr lěng.',
        it: 'It is a bit cold in the room.',
      },
      {
        zh: '你可以喝一点儿热水。',
        py: 'Nǐ kěyǐ hē yìdiǎnr rè shuǐ.',
        it: 'You can drink a little hot water.',
      },
    ],
  },
  {
    id: 'gr8',
    title: '8. Final Particles: ma (吗), ne (呢), ba (吧)',
    pattern: 'ma (吗, yes/no)  |  ne (呢, and you? / ongoing)  |  ba (吧, suggestion)',
    summary:
      'ma (吗) turns a statement into a yes/no question; ne (呢) bounces a question back or pairs with zài...ne (在...呢); ba (吧) softens a suggestion or seeks confirmation.',
    watchOut:
      'Never use ma (吗) when the sentence already contains a question word like shénme (什么), shéi (谁), nǎr (哪儿), or jǐ (几).',
    examples: [
      {
        zh: '我很好，你呢？',
        py: 'Wǒ hěn hǎo, nǐ ne?',
        it: 'I am doing well, and you?',
      },
      {
        zh: '我们坐地铁去吧！',
        py: 'Wǒmen zuò dìtiě qù ba!',
        it: 'Let’s take the subway there!',
      },
    ],
  },
];

export function getGrammarRules(lang: AppLanguage, level: HskLevel = 'hsk1'): GrammarRuleCard[] {
  if (level === 'hsk3') {
    return lang === 'en' ? HSK3_GRAMMAR_RULES_EN : HSK3_GRAMMAR_RULES_IT;
  }
  if (level === 'hsk2') {
    return lang === 'en' ? HSK2_GRAMMAR_RULES_EN : HSK2_GRAMMAR_RULES_IT;
  }
  return lang === 'en' ? GRAMMAR_RULES_EN : GRAMMAR_RULES;
}

const TRACK_LABELS_EN: Record<ExamTrackKey, { short: string; label: string }> = {
  prova1: { short: 'Test 1', label: 'Test 1 — Simulation #1' },
  prova2: { short: 'Test 2', label: 'Test 2 — Simulation #2' },
  prova3: { short: 'Test 3', label: 'Test 3 — Simulation #3' },
  prova4: { short: 'Test 4', label: 'Test 4 — Simulation #4' },
  prova5: { short: 'Test 5', label: 'Test 5 — Simulation #5' },
};

const TRACK_LABELS_IT: Record<ExamTrackKey, { short: string; label: string }> = {
  prova1: { short: 'Prova 1', label: 'Prova 1 — Simulazione #1' },
  prova2: { short: 'Prova 2', label: 'Prova 2 — Simulazione #2' },
  prova3: { short: 'Prova 3', label: 'Prova 3 — Simulazione #3' },
  prova4: { short: 'Prova 4', label: 'Prova 4 — Simulazione #4' },
  prova5: { short: 'Prova 5', label: 'Prova 5 — Simulazione #5' },
};

export function getTrackInfo(lang: AppLanguage, key: ExamTrackKey) {
  return lang === 'en' ? TRACK_LABELS_EN[key] : TRACK_LABELS_IT[key];
}

export function getSectionLabel(
  lang: AppLanguage,
  key: ExamSectionKey,
  level: HskLevel = 'hsk1'
): string {
  const is60Q = level === 'hsk2' || level === 'hsk3';
  const lRange = is60Q ? 'Q1–25' : 'Q1–20';
  const rRange = is60Q ? 'Q26–50' : 'Q21–40';
  const wRange = 'Q51–60';
  const aRange = is60Q ? 'Q1–60' : 'Q1–40';
  if (lang === 'en') {
    if (key === 'listen') return `Listening (${lRange})`;
    if (key === 'read') return `Reading (${rRange})`;
    if (key === 'write') return `Writing (${wRange})`;
    return `Full Exam (${aRange})`;
  }
  if (key === 'listen') return `Ascolto (${lRange})`;
  if (key === 'read') return `Lettura (${rRange})`;
  if (key === 'write') return `Scrittura (${wRange})`;
  return `Completo (${aRange})`;
}

export function getSubPartLabel(
  lang: AppLanguage,
  section: ExamSectionKey,
  key: ExamSubPartKey,
  level: HskLevel = 'hsk1'
): string {
  const isH2 = level === 'hsk2' || level === 'hsk3';
  if (lang === 'en') {
    if (key === 'all') {
      if (section === 'listen') return isH2 ? 'All Listening (Q1–25)' : 'All Listening (Q1–20)';
      if (section === 'read') return isH2 ? 'All Reading (Q26–50)' : 'All Reading (Q21–40)';
      if (section === 'write') return 'All Writing (Q51–60)';
      return isH2 ? 'All Parts (Q1–60)' : 'All Parts (Q1–40)';
    }
    const map: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
      ? {
          L1: 'Part 1: 3 Images (Q1–5)',
          L2: 'Part 2: Dialogues & Images (Q6–15)',
          L3: 'Part 3: Dialogue & Question (Q16–25)',
          L4: 'Part 4 (Q16–25)',
          R1: 'Part 1: Sentence → Image (Q26–30)',
          R2: 'Part 2: Fill in the Blank (Q31–35)',
          R3: 'Part 3: Sentence → Reply (Q36–45)',
          R4: 'Part 4: Short Passage (Q46–50)',
          W1: 'Part 1: Complete Character (Q51–55)',
          W2: 'Part 2: Write Character from Pinyin (Q56–60)',
        }
      : {
          L1: 'Part 1: 3 Images (Q1–5)',
          L2: 'Part 2: Short Response (Q6–10)',
          L3: 'Part 3: 5 Images (Q11–15)',
          L4: 'Part 4: Comprehension (Q16–20)',
          R1: 'Part 1: 5 Images (Q21–25)',
          R2: 'Part 2: Question → Answer (Q26–30)',
          R3: 'Part 3: Fill in the Blank (Q31–35)',
          R4: 'Part 4: Reading Passage (Q36–40)',
          W1: 'Part 1 (Q51–55)',
          W2: 'Part 2 (Q56–60)',
        };
    return map[key];
  }
  if (key === 'all') {
    if (section === 'listen') return isH2 ? 'Tutto Ascolto (Q1–25)' : 'Tutto Ascolto (Q1–20)';
    if (section === 'read') return isH2 ? 'Tutta Lettura (Q26–50)' : 'Tutta Lettura (Q21–40)';
    if (section === 'write') return 'Tutta Scrittura (Q51–60)';
    return isH2 ? 'Tutte le parti (Q1–60)' : 'Tutte le parti (Q1–40)';
  }
  const mapIt: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
    ? {
        L1: 'Parte 1: 3 Immagini (Q1–5)',
        L2: 'Parte 2: Dialoghi e Immagini (Q6–15)',
        L3: 'Parte 3: Dialogo e Domanda (Q16–25)',
        L4: 'Parte 4 (Q16–25)',
        R1: 'Parte 1: Frase → Immagine (Q26–30)',
        R2: 'Parte 2: Riempi Spazio (Q31–35)',
        R3: 'Parte 3: Frase → Risposta (Q36–45)',
        R4: 'Parte 4: Breve Testo (Q46–50)',
        W1: 'Parte 1: Completa Carattere (Q51–55)',
        W2: 'Parte 2: Carattere da Pinyin (Q56–60)',
      }
    : {
        L1: 'Parte 1: 3 Immagini (Q1–5)',
        L2: 'Parte 2: Risposta Breve (Q6–10)',
        L3: 'Parte 3: 5 Immagini (Q11–15)',
        L4: 'Parte 4: Comprensione (Q16–20)',
        R1: 'Parte 1: 5 Immagini (Q21–25)',
        R2: 'Parte 2: Domanda → Risposta (Q26–30)',
        R3: 'Parte 3: Riempi Spazio (Q31–35)',
        R4: 'Parte 4: Comprensione Testo (Q36–40)',
        W1: 'Parte 1 (Q51–55)',
        W2: 'Parte 2 (Q56–60)',
      };
  return mapIt[key];
}

export function getSubPartDesc(
  lang: AppLanguage,
  key: Exclude<ExamSubPartKey, 'all'>,
  level: HskLevel = 'hsk1'
): string {
  const isH2 = level === 'hsk2' || level === 'hsk3';
  if (lang === 'en') {
    const map: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
      ? {
          L1: 'Listening · Part 1: Sentence → 1 of 3 images (Q1–5)',
          L2: 'Listening · Part 2: Short dialogues → image match (Q6–15)',
          L3: 'Listening · Part 3: Dialogue + question → 3 answers (Q16–25)',
          L4: 'Listening · Part 4 (Q16–25)',
          R1: 'Reading · Part 1: Match sentence to image (Q26–30)',
          R2: 'Reading · Part 2: Fill in the blank from word list (Q31–35)',
          R3: 'Reading · Part 3: Match sentence to reply (Q36–45)',
          R4: 'Reading · Part 4: Short text + question (Q46–50)',
          W1: 'Writing · Part 1: Complete character from 6 parts (Q51–55)',
          W2: 'Writing · Part 2: Missing character from pinyin (Q56–60)',
        }
      : {
          L1: 'Listening · Part 1: Audio → 1 of 3 images (Q1–5)',
          L2: 'Listening · Part 2: Sentence or question → short reply (Q6–10)',
          L3: 'Listening · Part 3: Dialogue → 5 images (Q11–15)',
          L4: 'Listening · Part 4: Comprehension (Q16–20)',
          R1: 'Reading · Part 1: Sentence → 5 images (Q21–25)',
          R2: 'Reading · Part 2: Question → logical reply (Q26–30)',
          R3: 'Reading · Part 3: Fill in the blank (Q31–35)',
          R4: 'Reading · Part 4: Text comprehension (Q36–40)',
          W1: 'Writing · Part 1 (Q51–55)',
          W2: 'Writing · Part 2 (Q56–60)',
        };
    return map[key];
  }
  const mapIt: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
    ? {
        L1: 'Ascolto · Parte 1: Ascolti una frase e scegli tra 3 immagini (Q1–5)',
        L2: 'Ascolto · Parte 2: Brevi dialoghi abbinati alle immagini (Q6–15)',
        L3: 'Ascolto · Parte 3: Dialogo e domanda con 3 risposte (Q16–25)',
        L4: 'Ascolto · Parte 4 (Q16–25)',
        R1: 'Lettura · Parte 1: Abbini ogni frase a un’immagine (Q26–30)',
        R2: 'Lettura · Parte 2: Riempi lo spazio dall’elenco di parole (Q31–35)',
        R3: 'Lettura · Parte 3: Abbini ogni frase alla sua risposta (Q36–45)',
        R4: 'Lettura · Parte 4: Breve testo e domanda (Q46–50)',
        W1: 'Scrittura · Parte 1: Completi il carattere scegliendo la parte mancante (Q51–55)',
        W2: 'Scrittura · Parte 2: Carattere mancante nella frase dal pinyin (Q56–60)',
      }
    : {
        L1: 'Ascolto · Parte 1: Ascolta e scegli tra 3 immagini (Q1–5)',
        L2: 'Ascolto · Parte 2: Frase o domanda → risposta breve (Q6–10)',
        L3: 'Ascolto · Parte 3: Dialogo → abbina 5 immagini (Q11–15)',
        L4: 'Ascolto · Parte 4: Comprensione (Q16–20)',
        R1: 'Lettura · Parte 1: Frase → abbina 5 immagini (Q21–25)',
        R2: 'Lettura · Parte 2: Domanda → risposta logica (Q26–30)',
        R3: 'Lettura · Parte 3: Riempi lo spazio vuoto (Q31–35)',
        R4: 'Lettura · Parte 4: Comprensione del testo (Q36–40)',
        W1: 'Scrittura · Parte 1 (Q51–55)',
        W2: 'Scrittura · Parte 2 (Q56–60)',
      };
  return mapIt[key];
}

const CATEGORIES_EN: Record<VocabCategoryKey, string> = {
  all: 'All Categories',
  verbs: '1. Verbs & Modals',
  time: '2. Time, Hours & Days',
  places: '3. Places & Positions',
  pronouns: '4. Questions, Demonstratives & Pronouns',
  people: '5. Family, People & Professions',
  objects: '6. Food, Objects & Animals',
  adjectives: '7. Adjectives',
  grammar: '8. Numbers, Measure Words & Particles',
  proper: '9. Proper Nouns & Geography',
};

const CATEGORIES_IT: Record<VocabCategoryKey, string> = {
  all: 'Tutte le categorie',
  verbs: '1. Verbi e modali',
  time: '2. Tempo, ore e giorni',
  places: '3. Luoghi e posizioni',
  pronouns: '4. Domande e pronomi',
  people: '5. Famiglia e persone',
  objects: '6. Cibo, oggetti e animali',
  adjectives: '7. Aggettivi',
  grammar: '8. Numeri, classificatori e particelle',
  proper: '9. Nomi propri e geografia',
};

export function getCategoryLabelLocalized(lang: AppLanguage, key: VocabCategoryKey): string {
  return lang === 'en' ? CATEGORIES_EN[key] : CATEGORIES_IT[key];
}

export const UI_STRINGS = {
  it: {
    brandTitle: 'HSK Master',
    brandSubtitle: 'Preparazione esame HSK 3.0',
    backHomeTitle: 'Torna alla Home',
    points: 'Punti',
    streak: 'Serie',
    timer: 'Timer',
    dashboard: 'Home',
    goldenRules: 'Regole',
    goldenRulesTitle: 'Consulta le regole grammaticali con esempi audio',
    autoAudioOn: 'Audio auto: attivo',
    autoAudioOff: 'Audio auto: spento',
    autoAudioFullOn: 'Audio automatico: attivo',
    autoAudioFullOff: 'Audio automatico: spento',
    blindOn: 'Cieca: attiva',
    blindOff: 'Cieca: spenta',
    pinyinOn: 'Pinyin: visibile',
    pinyinOff: 'Pinyin: nascosto',
    tonesOn: 'Toni: a colori',
    tonesOff: 'Toni: neutri',
    proActive: 'Pro attivo',
    proWaitlist: 'Lista d’attesa Pro',
    upgradePro: 'Passa a Pro',
    settings: 'Impostazioni',
    heroTitle: 'Preparazione esame HSK 3.0',
    heroDesc:
      'Simulazioni d’esame, lezioni, ascolto, scrittura e ripasso in un unico spazio.',
    guideBtn: 'Regole grammaticali',
    challengeTitle: 'Sfida rapida da 5 minuti',
    challengeDescPrefix: '10 esercizi misti adattivi · Serie giornaliera:',
    challengeDoneToday: 'Completata oggi',
    proUnlocked: 'Pro attivo',
    startArrow: 'Avvia',
    srsTitle: 'Ripasso flashcard',
    srsCardsReady: 'carte',
    srsDescSuffix: 'da ripassare oggi.',
    reviewArrow: 'Ripassa',
    kpiTotalScore: 'Punteggio',
    kpiScoreSub: 'Punti accumulati',
    kpiDailyStreak: 'Serie giornaliera',
    kpiAnswerStreak: 'Serie risposte:',
    kpiExamsDone: 'Simulazioni',
    kpiAvgStarted: 'Media prove:',
    kpiErrorsReview: 'Errori da rivedere',
    kpiSrsToday: 'Carte da imparare:',
    sectionATitle: 'Simulazioni d’esame',
    passThreshold: 'Soglia superamento: 120 / 200',
    audioCardTag: '5 prove',
    audioCardTitle: 'Solo Ascolto',
    audioCardDesc:
      'Prove di ascolto con doppia ripetizione automatica e modalità cieca (20 min).',
    audioCardCta: 'Avvia Ascolto',
    readCardTag: '5 prove',
    readCardTitle: 'Solo Lettura',
    readCardDesc:
      'Comprensione scritta sulle parti dell’esame (20 min).',
    readCardCta: 'Avvia Lettura',
    fullCardTag: '5 prove',
    fullCardTitle: 'Esame Completo',
    fullCardDesc:
      'Prova completa con timer reale, griglia domande e revisione finale 5 in 5.',
    fullCardCta: 'Avvia Completo',
    directAccessTitle: 'Le 5 simulazioni',
    directAccessSub: 'Ascolto, Lettura o Completo',
    miniAll: 'Completo',
    sectionBTitle: 'Allenamento e vocabolario',
    vocabTag: '9 categorie',
    vocabTitle: 'Quiz vocaboli',
    vocabDesc: 'Riconosci il significato delle parole del sillabo 3.0.',
    vocabCta: 'Inizia quiz',
    sentenceTag: 'Sintassi',
    sentenceTitle: 'Costruzione frasi',
    sentenceDesc: 'Riordina le parole evitando le trappole frequenti.',
    sentenceCta: 'Componi frasi',
    flashTagPrefix: 'Carte ·',
    todayLabel: 'da imparare',
    flashTitle: 'Flashcard',
    flashDesc: 'Ripetizione spaziata con audio e colori dei toni.',
    flashCta: 'Apri flashcard',
    pronTitle: 'Pronuncia',
    pronDesc: 'Leggi al microfono le frasi e verifica la pronuncia.',
    pronCtaPro: 'Allena pronuncia',
    pronCtaLocked: 'Lista d’attesa Pro',
    errorsTag: 'Errori',
    errorsTitle: 'Errori da rivedere',
    errorsDesc: 'Ripassa solo le domande e i vocaboli sbagliati.',
    errorsCta: 'Rivedi errori',
    backToDash: 'Torna indietro',
    navAudio: 'Ascolto',
    navRead: 'Lettura',
    navFull: 'Completo',
    navQuiz: 'Quiz',
    navSentence: 'Frasi',
    navFlash: 'Flashcard',
    navPron: 'Pronuncia',
    navChallenge: 'Sfida 5 min',
    navErrors: 'Errori',
    selectTestHeader: 'Seleziona la simulazione',
    reportBtn: 'Risultati 5 in 5',
    timeUp: 'Tempo scaduto',
    examTimerOn: 'Timer attivo',
    examTimerOff: 'Avvia timer',
    confirmResetText: 'Conferma azzeramento',
    resetExamResults: 'Azzera risultati',
    resetProgress: 'Azzera progressi',
    selectModeHeader: 'Sezione e parti della prova',
    listeningLabel: 'Ascolto',
    readingLabel: 'Lettura',
    writingLabel: 'Scrittura',
    totalLabel: 'Totale',
    thresholdShort: 'Soglia 120',
    jumpPrompt: 'Seleziona un numero per passare alla domanda',
    filterCategoryHeader: 'Filtra per categoria lessicale',
    questionWord: 'Domanda',
    noErrorsTitle: 'Nessun errore da rivedere',
    noErrorsDesc:
      'Ogni domanda sbagliata in esame, ascolto, quiz o frasi verrà salvata qui.',
    backToDashBtn: 'Torna alla Home',
    prevBtn: 'Indietro',
    nextBtn: 'Avanti',
    seeReportBtn: 'Risultati 5 in 5',
    shortcutsHint: 'Tastiera: 1–5 / A–E risposta · R riascolta · Invio avanti',
    indexDrawerTitle: 'Indice domande',
    show: 'Mostra',
    hide: 'Nascondi',
    footerLine: 'HSK Master Trainer · Preparazione esame HSK 3.0 (HSK 1, HSK 2 e HSK 3)',
    footerDisclaimer:
      'App didattica indipendente per la preparazione HSK 3.0. Non affiliata né approvata da CTI, CLEC o Hanban.',
    privacyPolicy: 'Privacy',
    termsOfService: 'Termini',
    dayShort: 'g',
  },
  en: {
    brandTitle: 'HSK Master',
    brandSubtitle: 'HSK 3.0 Exam Preparation',
    backHomeTitle: 'Return to Home',
    points: 'Points',
    streak: 'Streak',
    timer: 'Timer',
    dashboard: 'Home',
    goldenRules: 'Grammar',
    goldenRulesTitle: 'Review grammar rules with audio examples',
    autoAudioOn: 'Auto audio: on',
    autoAudioOff: 'Auto audio: off',
    autoAudioFullOn: 'Auto audio: on',
    autoAudioFullOff: 'Auto audio: off',
    blindOn: 'Blind: on',
    blindOff: 'Blind: off',
    pinyinOn: 'Pinyin: on',
    pinyinOff: 'Pinyin: off',
    tonesOn: 'Tones: color',
    tonesOff: 'Tones: plain',
    proActive: 'Pro active',
    proWaitlist: 'Pro waitlist',
    upgradePro: 'Upgrade to Pro',
    settings: 'Settings',
    heroTitle: 'HSK 3.0 Exam Preparation',
    heroDesc: 'Simulations, lessons, listening, writing, and review in one place.',
    guideBtn: 'Grammar rules',
    challengeTitle: '5-minute quick sprint',
    challengeDescPrefix: '10 adaptive mixed exercises · Daily streak:',
    challengeDoneToday: 'Done today',
    proUnlocked: 'Pro active',
    startArrow: 'Start',
    srsTitle: 'Flashcards review',
    srsCardsReady: 'cards',
    srsDescSuffix: 'ready to review today.',
    reviewArrow: 'Review',
    kpiTotalScore: 'Score',
    kpiScoreSub: 'Points earned',
    kpiDailyStreak: 'Daily streak',
    kpiAnswerStreak: 'Answer streak:',
    kpiExamsDone: 'Simulations',
    kpiAvgStarted: 'Average score:',
    kpiErrorsReview: 'Errors to review',
    kpiSrsToday: 'Cards to learn:',
    sectionATitle: 'Exam simulations',
    passThreshold: 'Passing score: 120 / 200',
    audioCardTag: '5 tests',
    audioCardTitle: 'Listening only',
    audioCardDesc: 'Listening sections with 2x exam playback and blind mode.',
    audioCardCta: 'Start Listening',
    readCardTag: '5 tests',
    readCardTitle: 'Reading only',
    readCardDesc: 'Written comprehension across all exam parts.',
    readCardCta: 'Start Reading',
    fullCardTag: '5 tests',
    fullCardTitle: 'Full exam',
    fullCardDesc: 'Complete timed test with question navigator and 5-by-5 review.',
    fullCardCta: 'Start Full Exam',
    directAccessTitle: 'The 5 simulations',
    directAccessSub: 'Listening, Reading, or Full',
    miniAll: 'Full',
    sectionBTitle: 'Practice & vocabulary',
    vocabTag: '9 categories',
    vocabTitle: 'Vocabulary quiz',
    vocabDesc: 'Test word recognition across the HSK 3.0 list.',
    vocabCta: 'Start quiz',
    sentenceTag: 'Syntax',
    sentenceTitle: 'Sentence builder',
    sentenceDesc: 'Order sentence tiles and avoid common traps.',
    sentenceCta: 'Build sentences',
    flashTagPrefix: 'Cards ·',
    todayLabel: 'to learn',
    flashTitle: 'Flashcards',
    flashDesc: 'Spaced repetition with audio and tone colors.',
    flashCta: 'Open flashcards',
    pronTitle: 'Pronunciation',
    pronDesc: 'Read phrases aloud and check syllable accuracy.',
    pronCtaPro: 'Practice speaking',
    pronCtaLocked: 'Pro waitlist',
    errorsTag: 'Mistakes',
    errorsTitle: 'Errors to review',
    errorsDesc: 'Focus only on missed exam questions and words.',
    errorsCta: 'Review errors',
    backToDash: 'Back',
    navAudio: 'Listening',
    navRead: 'Reading',
    navFull: 'Full',
    navQuiz: 'Quiz',
    navSentence: 'Sentences',
    navFlash: 'Flashcards',
    navPron: 'Speaking',
    navChallenge: '5m Sprint',
    navErrors: 'Errors',
    selectTestHeader: 'Select simulation',
    reportBtn: '5-by-5 Results',
    timeUp: 'Time up',
    examTimerOn: 'Timer on',
    examTimerOff: 'Start timer',
    confirmResetText: 'Confirm reset',
    resetExamResults: 'Reset results',
    resetProgress: 'Reset progress',
    selectModeHeader: 'Section and parts',
    listeningLabel: 'Listening',
    readingLabel: 'Reading',
    writingLabel: 'Writing',
    totalLabel: 'Total',
    thresholdShort: 'Pass 120',
    jumpPrompt: 'Select a number to jump to a question',
    filterCategoryHeader: 'Filter by vocabulary category',
    questionWord: 'Question',
    noErrorsTitle: 'No errors to review',
    noErrorsDesc: 'Any missed exam, listening, quiz, or sentence item will appear here.',
    backToDashBtn: 'Back to Home',
    prevBtn: 'Back',
    nextBtn: 'Next',
    seeReportBtn: '5-by-5 Results',
    shortcutsHint: 'Keys: 1–5 / A–E answer · R replay · Enter next',
    indexDrawerTitle: 'Question index',
    show: 'Show',
    hide: 'Hide',
    footerLine: 'HSK Master Trainer · HSK 3.0 Exam Preparation (HSK 1, HSK 2 & HSK 3)',
    footerDisclaimer:
      'Independent HSK 3.0 study app. Not affiliated with or endorsed by CTI, CLEC, or Hanban.',
    privacyPolicy: 'Privacy',
    termsOfService: 'Terms',
    dayShort: 'd',
  },
} as const;
