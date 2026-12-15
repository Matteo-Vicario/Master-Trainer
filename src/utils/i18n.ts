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
  const isH2 = level === 'hsk2';
  const lRange = isH2 ? 'Q1–35' : 'Q1–20';
  const rRange = isH2 ? 'Q36–60' : 'Q21–40';
  const aRange = isH2 ? 'Q1–60' : 'Q1–40';
  if (lang === 'en') {
    if (key === 'listen') return `🎧 Listening Only (${lRange})`;
    if (key === 'read') return `📖 Reading Only (${rRange})`;
    return `📝 Full Exam (${aRange})`;
  }
  if (key === 'listen') return `🎧 Solo Audio (${lRange})`;
  if (key === 'read') return `📖 Solo Lettura (${rRange})`;
  return `📝 Esame Completo (${aRange})`;
}

export function getSubPartLabel(
  lang: AppLanguage,
  section: ExamSectionKey,
  key: ExamSubPartKey,
  level: HskLevel = 'hsk1'
): string {
  const isH2 = level === 'hsk2';
  if (lang === 'en') {
    if (key === 'all') {
      if (section === 'listen') return isH2 ? 'All Listening (Q1–35)' : 'All Listening (Q1–20)';
      if (section === 'read') return isH2 ? 'All Reading (Q36–60)' : 'All Reading (Q21–40)';
      return isH2 ? 'All 8 Parts (Q1–60)' : 'All 8 Parts (Q1–40)';
    }
    const map: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
      ? {
          L1: 'Part 1: 3 Images A/B/C (Q1–10)',
          L2: 'Part 2: Short Dialogue (Q11–20)',
          L3: 'Part 3: Q&A Dialogue (Q21–30)',
          L4: 'Part 4: Extended Dialogue (Q31–35)',
          R1: 'Part 1: Context Match (Q36–40)',
          R2: 'Part 2: Fill in the Blank (Q41–45)',
          R3: 'Part 3: Inference (Q46–50)',
          R4: 'Part 4: Passage & Reply (Q51–60)',
        }
      : {
          L1: 'Part 1: 3 Images A/B/C (Q1–5)',
          L2: 'Part 2: Short Response (Q6–10)',
          L3: 'Part 3: 5 Images A–E (Q11–15)',
          L4: 'Part 4: Comprehension (Q16–20)',
          R1: 'Part 1: 5 Images A–E (Q21–25)',
          R2: 'Part 2: Question → Answer (Q26–30)',
          R3: 'Part 3: Fill in the Blank (Q31–35)',
          R4: 'Part 4: Reading Passage (Q36–40)',
        };
    return map[key];
  }
  if (key === 'all') {
    if (section === 'listen') return isH2 ? 'Tutto Ascolto (Q1–35)' : 'Tutto Ascolto (Q1–20)';
    if (section === 'read') return isH2 ? 'Tutta Lettura (Q36–60)' : 'Tutta Lettura (Q21–40)';
    return isH2 ? 'Tutte le 8 Parti (Q1–60)' : 'Tutte le 8 Parti (Q1–40)';
  }
  const mapIt: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
    ? {
        L1: 'Parte 1: 3 Immagini A/B/C (Q1–10)',
        L2: 'Parte 2: Dialogo Breve (Q11–20)',
        L3: 'Parte 3: Dialogo & Domanda (Q21–30)',
        L4: 'Parte 4: Dialogo Esteso (Q31–35)',
        R1: 'Parte 1: Frase → Contesto (Q36–40)',
        R2: 'Parte 2: Riempi Spazio (Q41–45)',
        R3: 'Parte 3: Deduzione (Q46–50)',
        R4: 'Parte 4: Risposte & Brani (Q51–60)',
      }
    : {
        L1: 'Parte 1: 3 Immagini A/B/C (Q1–5)',
        L2: 'Parte 2: Risposta Breve (Q6–10)',
        L3: 'Parte 3: 5 Immagini A–E (Q11–15)',
        L4: 'Parte 4: Comprensione (Q16–20)',
        R1: 'Parte 1: 5 Immagini A–E (Q21–25)',
        R2: 'Parte 2: Domanda → Risposta (Q26–30)',
        R3: 'Parte 3: Riempi Spazio (Q31–35)',
        R4: 'Parte 4: Comprensione Testo (Q36–40)',
      };
  return mapIt[key];
}

export function getSubPartDesc(
  lang: AppLanguage,
  key: Exclude<ExamSubPartKey, 'all'>,
  level: HskLevel = 'hsk1'
): string {
  const isH2 = level === 'hsk2';
  if (lang === 'en') {
    const map: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
      ? {
          L1: 'Listening · Part 1: Audio → Choose 1 of 3 Images (A/B/C · Q1–10)',
          L2: 'Listening · Part 2: Short Dialogue → Scene (Q11–20)',
          L3: 'Listening · Part 3: 2-Turn Dialogue → Detail (Q21–30)',
          L4: 'Listening · Part 4: Extended Dialogue (Q31–35)',
          R1: 'Reading · Part 1: Sentence → Meaning Match (Q36–40)',
          R2: 'Reading · Part 2: Fill in the Blank (Q41–45)',
          R3: 'Reading · Part 3: Passage Inference (Q46–50)',
          R4: 'Reading · Part 4: Dialogue Reply & Reading (Q51–60)',
        }
      : {
          L1: 'Listening · Part 1: Audio → Choose 1 of 3 Images (A/B/C · Q1–5)',
          L2: 'Listening · Part 2: Sentence/Question → Short Reply (Q6–10)',
          L3: 'Listening · Part 3: Dialogue → Match 5 Images (A–E · Q11–15)',
          L4: 'Listening · Part 4: Comprehension (Q16–20)',
          R1: 'Reading · Part 1: Sentence → Match 5 Images (A–E · Q21–25)',
          R2: 'Reading · Part 2: Question → Logical Reply (Q26–30)',
          R3: 'Reading · Part 3: Fill in the Blank (Q31–35)',
          R4: 'Reading · Part 4: Text Comprehension (Q36–40)',
        };
    return map[key];
  }
  const mapIt: Record<Exclude<ExamSubPartKey, 'all'>, string> = isH2
    ? {
        L1: 'Ascolto · Parte 1: Audio → Scegli tra 3 Immagini (A/B/C · Q1–10)',
        L2: 'Ascolto · Parte 2: Dialogo Breve → Scena (Q11–20)',
        L3: 'Ascolto · Parte 3: Dialogo a 2 Turni → Dettaglio (Q21–30)',
        L4: 'Ascolto · Parte 4: Dialogo Esteso (Q31–35)',
        R1: 'Lettura · Parte 1: Frase → Significato (Q36–40)',
        R2: 'Lettura · Parte 2: Riempi lo Spazio Vuoto (Q41–45)',
        R3: 'Lettura · Parte 3: Comprensione e Deduzione (Q46–50)',
        R4: 'Lettura · Parte 4: Risposta Logica & Brani (Q51–60)',
      }
    : {
        L1: 'Ascolto · Parte 1: Audio → Scegli tra 3 Immagini (A/B/C · Q1–5)',
        L2: 'Ascolto · Parte 2: Frase/Domanda → Risposta Breve (Q6–10)',
        L3: 'Ascolto · Parte 3: Dialogo → Abbina 5 Immagini (A–E · Q11–15)',
        L4: 'Ascolto · Parte 4: Comprensione (Q16–20)',
        R1: 'Lettura · Parte 1: Frase → Abbina 5 Immagini (A–E · Q21–25)',
        R2: 'Lettura · Parte 2: Domanda → Risposta Logica (Q26–30)',
        R3: 'Lettura · Parte 3: Riempi lo Spazio Vuoto (Q31–35)',
        R4: 'Lettura · Parte 4: Comprensione del Testo (Q36–40)',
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
  verbs: '1. Verbi e Modali',
  time: '2. Tempo, Ore e Giorni',
  places: '3. Luoghi e Posizioni',
  pronouns: '4. Domande, Dimostrativi e Pronomi',
  people: '5. Famiglia, Persone e Professioni',
  objects: '6. Cibo, Oggetti e Animali',
  adjectives: '7. Aggettivi',
  grammar: '8. Numeri, Classificatori e Particelle',
  proper: '9. Nomi Propri e Geografia',
};

export function getCategoryLabelLocalized(lang: AppLanguage, key: VocabCategoryKey): string {
  return lang === 'en' ? CATEGORIES_EN[key] : CATEGORIES_IT[key];
}

export const UI_STRINGS = {
  it: {
    brandTitle: 'HSK 1 Master Trainer — Centro di Studio & Simulazione',
    brandSubtitle: '5 Simulazioni Originali (200 quesiti) • 9 Categorie Lessicali Livello 1',
    backHomeTitle: 'Torna alla Dashboard Principale',
    points: 'Punti',
    streak: 'Serie',
    timer: 'Timer',
    dashboard: '🏠 Dashboard',
    goldenRules: '📘 Regole d’Oro',
    goldenRulesTitle: 'Consulta le 8 Regole d’Oro HSK 1 con esempi audio',
    autoAudioOn: 'Audio Auto: ON',
    autoAudioOff: 'Audio Auto: OFF',
    autoAudioFullOn: 'Audio Automatico: ON',
    autoAudioFullOff: 'Audio Automatico: OFF',
    blindOn: 'Cieca: ON',
    blindOff: 'Cieca: OFF',
    pinyinOn: 'Pinyin: ON',
    pinyinOff: 'Pinyin: OFF',
    tonesOn: 'Toni: ON',
    tonesOff: 'Toni: OFF',
    proActive: 'PRO Attivo',
    proWaitlist: 'Lista d’attesa Pro',
    upgradePro: 'Passa a Pro',
    settings: 'Impostazioni',
    heroTitle: 'Benvenuto nel tuo Centro di Preparazione HSK 1',
    heroDesc:
      'Scegli se allenarti sulle Prove Audio (Listening), sulle Prove Reading (Lettura), affrontare un Esame Completo da 40 domande oppure consolidare vocaboli, toni e regole grammaticali.',
    guideBtn: 'Guida Regole d’Oro',
    challengeTitle: '⚡ Sfida Rapida da 5 Minuti',
    challengeDescPrefix: '10 esercizi misti adattivi (ascolto, vocaboli SRS, frasi e lettura) • Serie giornaliera:',
    challengeDoneToday: '✓ Completata oggi',
    proUnlocked: 'PRO SBLOCCATO',
    startArrow: 'Avvia →',
    srsTitle: '🧠 Ripasso Flashcard SRS di Oggi',
    srsCardsReady: 'carte',
    srsDescSuffix: 'pronte da ripassare oggi con intervalli intelligenti SM-2.',
    reviewArrow: 'Ripassa →',
    kpiTotalScore: 'Punteggio Totale',
    kpiScoreSub: 'Punti accumulati',
    kpiDailyStreak: 'Serie Giornaliera',
    kpiAnswerStreak: 'Serie risposte:',
    kpiExamsDone: 'Simulazioni Completate',
    kpiAvgStarted: 'Media prove avviate:',
    kpiErrorsReview: 'Errori da Ripassare',
    kpiSrsToday: 'SRS oggi:',
    sectionATitle: '🎓 A. Area Simulazioni d’Esame (5 Prove Originali — 200 Quesiti)',
    passThreshold: 'Soglia superamento esame: 120 / 200 punti',
    audioCardTag: '5 Prove • 100 Q',
    audioCardTitle: 'Solo Prove Audio / Listening (tīnglì • 听力)',
    audioCardDesc:
      'Esercitati esclusivamente sull’ascolto delle 5 simulazioni (Q1–20, 100 punti, ~12 min). Doppia ripetizione automatica con voci distinte e modalità cieca.',
    audioCardCta: 'Avvia Prove Audio →',
    readCardTag: '5 Prove • 100 Q',
    readCardTitle: 'Solo Prove Reading / Lettura (yuèdú • 阅读)',
    readCardDesc:
      'Allena la comprensione scritta sulle 4 parti dell’esame (Q21–40, 100 punti, 20 min): abbinamento scene, risposte logiche, spazi vuoti e brevi brani.',
    readCardCta: 'Avvia Prove Reading →',
    fullCardTag: '5 Prove • 40 Q/Esame',
    fullCardTitle: 'Simulazione Esame Completo',
    fullCardDesc:
      'Affronta una prova intera da 40 domande (Ascolto Q1–20 + Lettura Q21–40) con timer da 40 minuti, griglia navigabile, voto su 200 e report per sotto-parte.',
    fullCardCta: 'Avvia Esame Completo →',
    directAccessTitle: 'Accesso Diretto alle 5 Simulazioni (Audio, Reading o Esame Intero)',
    directAccessSub: '100% quesiti originali calibrati HSK 1',
    miniAll: 'Tutto',
    sectionBTitle: '📚 B. Area Allenamento & Vocabolario (9 Categorie — Lessico HSK 1)',
    vocabTag: '9 Categorie',
    vocabTitle: 'Quiz Vocaboli',
    vocabDesc:
      'Scegli la categoria (Verbi, Ore, Luoghi, Famiglia, Cibo, Grammatica) e indovina il significato esatto.',
    vocabCta: 'Inizia Quiz →',
    sentenceTag: 'Sintassi',
    sentenceTitle: 'Componi Frasi',
    sentenceDesc:
      'Ordina le tessere evitando le parole-trappola (mǎi/mài 买/卖, èr/liǎng 二/两, bù/méi 不/没).',
    sentenceCta: 'Componi Frasi →',
    flashTagPrefix: 'SRS •',
    todayLabel: 'oggi',
    flashTitle: 'Flashcard SRS',
    flashDesc:
      'Ripetizione dilazionata SM-2 (Di nuovo, Difficile, Bene, Facile), toni colorati e modalità Solo Ascolto.',
    flashCta: 'Apri Flashcard →',
    pronTitle: 'Pronuncia Vocale',
    pronDesc:
      'Parla al microfono in mandarino sulle frasi HSK 1 e ricevi un punteggio immediato carattere per carattere.',
    pronCtaPro: 'Allena Pronuncia →',
    pronCtaLocked: 'Lista d’attesa Pro →',
    errorsTag: 'Errori',
    errorsTitle: 'Ripasso Errori',
    errorsDesc:
      'Rivedi esclusivamente le domande d’esame, i vocaboli e le frasi sbagliate finché non li padroneggi.',
    errorsCta: 'Ripassa Errori →',
    backToDash: '← Torna alla Dashboard',
    navAudio: '🎧 Solo Audio',
    navRead: '📖 Solo Reading',
    navFull: '📝 Esame Completo',
    navQuiz: '🎯 Quiz Vocaboli',
    navSentence: '🧩 Frasi',
    navFlash: '🗂️ Flashcard SRS',
    navPron: 'Pronuncia',
    navChallenge: 'Sfida 5m',
    navErrors: '🔁 Errori',
    selectTestHeader: '1. Seleziona la Prova (Simulazione #1 Free • #2–#5 Pro)',
    reportBtn: 'Report Prova',
    timeUp: 'Tempo Scaduto',
    examTimerOn: 'Timer Esame: ON',
    examTimerOff: 'Timer Esame: OFF',
    confirmResetText: 'Sicuro? Clicca di nuovo',
    resetExamResults: 'Azzera risultati prova',
    resetProgress: 'Azzera progressi',
    selectModeHeader: '2. Modalità Prova (Solo Audio, Solo Reading, Esame Completo) e Sotto-parti',
    listeningLabel: 'Ascolto',
    readingLabel: 'Lettura',
    totalLabel: 'Totale',
    thresholdShort: 'Soglia 120',
    jumpPrompt: 'Clicca un numero per saltare alla domanda:',
    filterCategoryHeader: 'Filtra per Categoria Lessicale HSK 1 (9 Unità Tematiche)',
    questionWord: 'Domanda',
    noErrorsTitle: 'Nessun errore da ripassare!',
    noErrorsDesc:
      'Ottimo lavoro: la coda degli errori è vuota. Ogni domanda sbagliata nelle prove Audio, Reading, Quiz o Frasi verrà salvata qui automaticamente.',
    backToDashBtn: 'Torna alla Dashboard',
    prevBtn: '← Indietro',
    nextBtn: 'Prossima',
    seeReportBtn: '📊 Vedi Report Prova',
    shortcutsHint: 'Scorciatoie: 1–5 / A–E Risposta • R Riascolta • Invio Prossima',
    indexDrawerTitle: '📖 Indice domande della selezione attiva',
    show: 'Mostra ▼',
    hide: 'Nascondi ▲',
    footerLine:
      'HSK 1 Master Trainer • 5 Simulazioni Originali (200 quesiti di Ascolto e Lettura), Allenamento Lessicale, Toni a Colori e Regole d’Oro',
    footerDisclaimer:
      'Materiale didattico 100% originale e indipendente per lo studio della lingua cinese mandarino livello principiante (HSK 1), non affiliato né approvato da enti certificatori ufficiali.',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Termini di Servizio',
    dayShort: 'g',
  },
  en: {
    brandTitle: 'HSK 1 Master Trainer — Study & Exam Simulator',
    brandSubtitle: '5 Original Simulations (200 questions) • 9 Level 1 Vocabulary Categories',
    backHomeTitle: 'Return to Main Dashboard',
    points: 'Points',
    streak: 'Streak',
    timer: 'Timer',
    dashboard: '🏠 Dashboard',
    goldenRules: '📘 Golden Rules',
    goldenRulesTitle: 'Review the 8 HSK 1 Golden Grammar Rules with audio examples',
    autoAudioOn: 'Auto Audio: ON',
    autoAudioOff: 'Auto Audio: OFF',
    autoAudioFullOn: 'Auto Audio: ON',
    autoAudioFullOff: 'Auto Audio: OFF',
    blindOn: 'Blind: ON',
    blindOff: 'Blind: OFF',
    pinyinOn: 'Pinyin: ON',
    pinyinOff: 'Pinyin: OFF',
    tonesOn: 'Tones: ON',
    tonesOff: 'Tones: OFF',
    proActive: 'PRO Active',
    proWaitlist: 'Pro Waitlist',
    upgradePro: 'Upgrade to Pro',
    settings: 'Settings',
    heroTitle: 'Welcome to your HSK 1 Preparation Hub',
    heroDesc:
      'Choose whether to practice Listening Exams, Reading Exams, take a Full 40-Question Exam, or master vocabulary, Mandarin tones, and core grammar rules.',
    guideBtn: 'Golden Rules Guide',
    challengeTitle: '⚡ 5-Minute Quick Challenge',
    challengeDescPrefix: '10 adaptive mixed exercises (listening, SRS vocab, sentences & reading) • Daily streak:',
    challengeDoneToday: '✓ Done today',
    proUnlocked: 'PRO UNLOCKED',
    startArrow: 'Start →',
    srsTitle: '🧠 Today’s SRS Flashcard Review',
    srsCardsReady: 'cards',
    srsDescSuffix: 'ready for review today using smart SM-2 spaced intervals.',
    reviewArrow: 'Review →',
    kpiTotalScore: 'Total Score',
    kpiScoreSub: 'Points earned',
    kpiDailyStreak: 'Daily Streak',
    kpiAnswerStreak: 'Answer streak:',
    kpiExamsDone: 'Exam Progress',
    kpiAvgStarted: 'Avg started tests:',
    kpiErrorsReview: 'Mistakes to Review',
    kpiSrsToday: 'SRS due today:',
    sectionATitle: '🎓 A. Exam Simulations (5 Original Tests — 200 Questions)',
    passThreshold: 'Passing score: 120 / 200 points',
    audioCardTag: '5 Tests • 100 Q',
    audioCardTitle: 'Listening Practice Only (tīnglì • 听力)',
    audioCardDesc:
      'Train exclusively on listening across 5 simulations (Q1–20, 100 pts, ~12 min). Automatic 2x playback with dual voices and blind mode.',
    audioCardCta: 'Start Listening →',
    readCardTag: '5 Tests • 100 Q',
    readCardTitle: 'Reading Practice Only (yuèdú • 阅读)',
    readCardDesc:
      'Build reading comprehension across all 4 exam parts (Q21–40, 100 pts, 20 min): scene matching, logical replies, fill-in-the-blank, and passages.',
    readCardCta: 'Start Reading →',
    fullCardTag: '5 Tests • 40 Q/Test',
    fullCardTitle: 'Full Exam Simulation',
    fullCardDesc:
      'Take a complete 40-question exam (Listening Q1–20 + Reading Q21–40) with a 40-minute timer, question navigator, 200-pt score, and sub-part report.',
    fullCardCta: 'Start Full Exam →',
    directAccessTitle: 'Direct Access to All 5 Simulations (Listening, Reading or Full Exam)',
    directAccessSub: '100% original HSK 1 calibrated questions',
    miniAll: 'Full',
    sectionBTitle: '📚 B. Vocabulary & Skills Practice (9 Categories — HSK 1 Lexicon)',
    vocabTag: '9 Categories',
    vocabTitle: 'Vocabulary Quiz',
    vocabDesc:
      'Pick a topic (Verbs, Time, Places, Family, Food, Grammar) and test your recognition of Mandarin words.',
    vocabCta: 'Start Quiz →',
    sentenceTag: 'Syntax',
    sentenceTitle: 'Sentence Builder',
    sentenceDesc:
      'Arrange word tiles while avoiding common traps (mǎi/mài 买/卖, èr/liǎng 二/两, bù/méi 不/没).',
    sentenceCta: 'Build Sentences →',
    flashTagPrefix: 'SRS •',
    todayLabel: 'today',
    flashTitle: 'SRS Flashcards',
    flashDesc:
      'SM-2 spaced repetition (Again, Hard, Good, Easy), 4-tone color coding, and Audio-Only training mode.',
    flashCta: 'Open Flashcards →',
    pronTitle: 'Voice Pronunciation',
    pronDesc:
      'Speak HSK 1 Mandarin phrases into your microphone and get instant character-by-character accuracy feedback.',
    pronCtaPro: 'Train Speaking →',
    pronCtaLocked: 'Join Pro Waitlist →',
    errorsTag: 'Mistakes',
    errorsTitle: 'Mistake Review',
    errorsDesc:
      'Focus exclusively on missed exam questions, vocabulary items, and sentences until you master them.',
    errorsCta: 'Review Mistakes →',
    backToDash: '← Back to Dashboard',
    navAudio: '🎧 Listening',
    navRead: '📖 Reading',
    navFull: '📝 Full Exam',
    navQuiz: '🎯 Vocab Quiz',
    navSentence: '🧩 Sentences',
    navFlash: '🗂️ SRS Flashcards',
    navPron: 'Speaking',
    navChallenge: '5m Challenge',
    navErrors: '🔁 Mistakes',
    selectTestHeader: '1. Select Simulation (Test #1 Free • #2–#5 Pro)',
    reportBtn: 'Test Report',
    timeUp: 'Time Up',
    examTimerOn: 'Exam Timer: ON',
    examTimerOff: 'Exam Timer: OFF',
    confirmResetText: 'Sure? Click again',
    resetExamResults: 'Reset test scores',
    resetProgress: 'Reset progress',
    selectModeHeader: '2. Exam Mode (Listening Only, Reading Only, Full Exam) & Sub-parts',
    listeningLabel: 'Listening',
    readingLabel: 'Reading',
    totalLabel: 'Total',
    thresholdShort: 'Pass 120',
    jumpPrompt: 'Click a number to jump to a question:',
    filterCategoryHeader: 'Filter by HSK 1 Vocabulary Category (9 Thematic Units)',
    questionWord: 'Question',
    noErrorsTitle: 'No mistakes to review!',
    noErrorsDesc:
      'Great job: your mistake queue is empty. Any missed Listening, Reading, Quiz, or Sentence item will automatically appear here.',
    backToDashBtn: 'Back to Dashboard',
    prevBtn: '← Previous',
    nextBtn: 'Next',
    seeReportBtn: '📊 View Test Report',
    shortcutsHint: 'Shortcuts: 1–5 / A–E Answer • R Replay • Enter Next',
    indexDrawerTitle: '📖 Question index for current selection',
    show: 'Show ▼',
    hide: 'Hide ▲',
    footerLine:
      'HSK 1 Master Trainer • 5 Original Simulations (200 Listening & Reading questions), Vocabulary Trainer, Tone Colors & Golden Rules',
    footerDisclaimer:
      '100% original, independent learning material for beginner Mandarin Chinese (HSK 1). Not affiliated with or endorsed by official testing organizations.',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    dayShort: 'd',
  },
} as const;
