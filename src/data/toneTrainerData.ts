import type { ToneDrillCategory } from '../types';

export interface SingleToneDrill {
  id: string;
  baseSyllable: string;
  targetTone: 1 | 2 | 3 | 4;
  zh: string;
  py: string;
  it: string;
  en: string;
  /** All 4 tonal variants for side-by-side comparison after answering */
  variants: {
    tone: 1 | 2 | 3 | 4;
    zh: string;
    py: string;
    it: string;
    en: string;
  }[];
}

export interface TonePairDrill {
  id: string;
  pattern: string; // e.g. '2-3'
  zh: string;
  py: string;
  it: string;
  en: string;
  choices: string[]; // 4 tone patterns like ['2-3', '3-2', '2-1', '4-3']
  noteIt: string;
  noteEn: string;
}

export interface MinimalPairDrill {
  id: string;
  category: Exclude<ToneDrillCategory, 'tones_single' | 'tones_pair'>;
  pairLabel: string;
  sideA: { zh: string; py: string; it: string; en: string };
  sideB: { zh: string; py: string; it: string; en: string };
  tipIt: string;
  tipEn: string;
}

export const TONE_CATEGORY_META: Record<
  ToneDrillCategory,
  { labelIt: string; labelEn: string; shortIt: string; shortEn: string }
> = {
  tones_single: {
    labelIt: '4 Toni Singoli',
    labelEn: '4 Single Tones',
    shortIt: '4 Toni',
    shortEn: '4 Tones',
  },
  tones_pair: {
    labelIt: 'Coppie di Toni (2 sillabe)',
    labelEn: '2-Syllable Tone Pairs',
    shortIt: 'Coppie Toni',
    shortEn: 'Tone Pairs',
  },
  z_zh: {
    labelIt: 'z / zh (dentale vs retroflessa)',
    labelEn: 'z / zh (dental vs retroflex)',
    shortIt: 'z / zh',
    shortEn: 'z / zh',
  },
  c_ch: {
    labelIt: 'c / ch (aspirate)',
    labelEn: 'c / ch (aspirated)',
    shortIt: 'c / ch',
    shortEn: 'c / ch',
  },
  s_sh: {
    labelIt: 's / sh (sibilanti)',
    labelEn: 's / sh (sibilants)',
    shortIt: 's / sh',
    shortEn: 's / sh',
  },
  j_q_x: {
    labelIt: 'j / q / x vs zh / ch / sh',
    labelEn: 'j / q / x vs zh / ch / sh',
    shortIt: 'j / q / x',
    shortEn: 'j / q / x',
  },
  bp_dt_ng: {
    labelIt: 'b/p · d/t · an/ang',
    labelEn: 'b/p · d/t · an/ang',
    shortIt: 'b/p · n/ng',
    shortEn: 'b/p · n/ng',
  },
};

const MA_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '妈', py: 'mā', it: 'mamma', en: 'mom' },
  { tone: 2, zh: '麻', py: 'má', it: 'canapa / intorpidito', en: 'hemp / numb' },
  { tone: 3, zh: '马', py: 'mǎ', it: 'cavallo', en: 'horse' },
  { tone: 4, zh: '骂', py: 'mà', it: 'rimproverare', en: 'to scold' },
];

const SHI_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '师', py: 'shī', it: 'maestro (老师)', en: 'teacher (in 老师)' },
  { tone: 2, zh: '十', py: 'shí', it: 'dieci', en: 'ten' },
  { tone: 3, zh: '使', py: 'shǐ', it: 'usare / far sì che', en: 'to use / cause' },
  { tone: 4, zh: '是', py: 'shì', it: 'essere', en: 'to be' },
];

const YI_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '一', py: 'yī', it: 'uno', en: 'one' },
  { tone: 2, zh: '姨', py: 'yí', it: 'zia', en: 'aunt' },
  { tone: 3, zh: '椅', py: 'yǐ', it: 'sedia (椅子)', en: 'chair (in 椅子)' },
  { tone: 4, zh: '意', py: 'yì', it: 'significato (意思)', en: 'meaning' },
];

const SHU_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '书', py: 'shū', it: 'libro', en: 'book' },
  { tone: 2, zh: '熟', py: 'shú', it: 'familiare / cotto', en: 'familiar / cooked' },
  { tone: 3, zh: '数', py: 'shǔ', it: 'contare', en: 'to count' },
  { tone: 4, zh: '树', py: 'shù', it: 'albero', en: 'tree' },
];

const XIE_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '些', py: 'xiē', it: 'alcuni (一些)', en: 'some' },
  { tone: 2, zh: '鞋', py: 'xié', it: 'scarpe', en: 'shoes' },
  { tone: 3, zh: '写', py: 'xiě', it: 'scrivere', en: 'to write' },
  { tone: 4, zh: '谢', py: 'xiè', it: 'ringraziare (谢谢)', en: 'to thank' },
];

const WEN_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '温', py: 'wēn', it: 'tiepido / temperatura', en: 'warm / temperature' },
  { tone: 2, zh: '文', py: 'wén', it: 'lingua / testo (中文)', en: 'language / text' },
  { tone: 3, zh: '稳', py: 'wěn', it: 'stabile', en: 'steady' },
  { tone: 4, zh: '问', py: 'wèn', it: 'chiedere', en: 'to ask' },
];

const QI_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '七', py: 'qī', it: 'sette', en: 'seven' },
  { tone: 2, zh: '骑', py: 'qí', it: 'andare in bici', en: 'to ride (bike)' },
  { tone: 3, zh: '起', py: 'qǐ', it: 'alzarsi (起床)', en: 'to rise / get up' },
  { tone: 4, zh: '气', py: 'qì', it: 'aria / tempo (天气)', en: 'air / weather' },
];

const TANG_SET: SingleToneDrill['variants'] = [
  { tone: 1, zh: '汤', py: 'tāng', it: 'zuppa', en: 'soup' },
  { tone: 2, zh: '糖', py: 'táng', it: 'zucchero / caramella', en: 'sugar / candy' },
  { tone: 3, zh: '躺', py: 'tǎng', it: 'sdraiarsi', en: 'to lie down' },
  { tone: 4, zh: '烫', py: 'tàng', it: 'bollente', en: 'scalding hot' },
];

function buildSingleDrills(
  prefix: string,
  baseSyllable: string,
  variants: SingleToneDrill['variants']
): SingleToneDrill[] {
  return variants.map((v) => ({
    id: `${prefix}_t${v.tone}`,
    baseSyllable,
    targetTone: v.tone,
    zh: v.zh,
    py: v.py,
    it: v.it,
    en: v.en,
    variants,
  }));
}

export const SINGLE_TONE_DRILLS: SingleToneDrill[] = [
  ...buildSingleDrills('ma', 'ma', MA_SET),
  ...buildSingleDrills('shi', 'shi', SHI_SET),
  ...buildSingleDrills('yi', 'yi', YI_SET),
  ...buildSingleDrills('shu', 'shu', SHU_SET),
  ...buildSingleDrills('xie', 'xie', XIE_SET),
  ...buildSingleDrills('wen', 'wen', WEN_SET),
  ...buildSingleDrills('qi', 'qi', QI_SET),
  ...buildSingleDrills('tang', 'tang', TANG_SET),
];

export const TONE_PAIR_DRILLS: TonePairDrill[] = [
  {
    id: 'tp_1',
    pattern: '1-2',
    zh: '中国',
    py: 'Zhōngguó',
    it: 'Cina',
    en: 'China',
    choices: ['1-2', '1-3', '2-2', '4-2'],
    noteIt: '1° tono piatto e alto (Zhōng) seguito da 2° tono ascendente deciso (guó).',
    noteEn: 'High level 1st tone (Zhōng) followed by a clear rising 2nd tone (guó).',
  },
  {
    id: 'tp_2',
    pattern: '3-1',
    zh: '老师',
    py: 'lǎoshī',
    it: 'insegnante',
    en: 'teacher',
    choices: ['3-1', '2-1', '3-4', '1-1'],
    noteIt: 'Mezzo 3° tono basso (lǎo) prima del 1° tono alto (shī): non risalire su lǎo.',
    noteEn: 'Half 3rd tone low dip (lǎo) before high 1st tone (shī)—stay low on lǎo.',
  },
  {
    id: 'tp_3',
    pattern: '2-1',
    zh: '明天',
    py: 'míngtiān',
    it: 'domani',
    en: 'tomorrow',
    choices: ['2-1', '3-1', '2-4', '4-1'],
    noteIt: 'míng sale come una domanda; tiān resta alto e stabile in cima.',
    noteEn: 'míng rises smoothly up into the high level pitch of tiān.',
  },
  {
    id: 'tp_4',
    pattern: '4-3',
    zh: '电脑',
    py: 'diànnǎo',
    it: 'computer',
    en: 'computer',
    choices: ['4-3', '4-2', '1-3', '3-4'],
    noteIt: 'Caduta secca sul 4° tono (diàn) poi scende ancora sul registro basso del 3° (nǎo).',
    noteEn: 'Sharp fall on 4th tone (diàn), then low dipping 3rd tone (nǎo).',
  },
  {
    id: 'tp_5',
    pattern: '3-1',
    zh: '北京',
    py: 'Běijīng',
    it: 'Pechino',
    en: 'Beijing',
    choices: ['3-1', '2-1', '4-1', '3-2'],
    noteIt: 'Běi resta grave e breve (mezzo 3° tono), poi salto verso l’alto su jīng.',
    noteEn: 'Běi stays short and low (half 3rd tone), jumping up to jīng.',
  },
  {
    id: 'tp_6',
    pattern: '1-4',
    zh: '天气',
    py: 'tiānqì',
    it: 'tempo atmosferico',
    en: 'weather',
    choices: ['1-4', '1-2', '4-4', '2-4'],
    noteIt: 'Parti piatto in alto (tiān) e scendi deciso fino in fondo (qì).',
    noteEn: 'Start high and flat (tiān), then drop sharply to the bottom (qì).',
  },
  {
    id: 'tp_7',
    pattern: '1-4',
    zh: '医院',
    py: 'yīyuàn',
    it: 'ospedale',
    en: 'hospital',
    choices: ['1-4', '2-4', '1-3', '3-4'],
    noteIt: '1° tono lungo e piatto su yī, seguito dalla discesa netta su yuàn.',
    noteEn: 'Long flat 1st tone on yī, followed by a crisp fall on yuàn.',
  },
  {
    id: 'tp_8',
    pattern: '2-3',
    zh: '水果',
    py: 'shuǐguǒ (sandhi → 2-3)',
    it: 'frutta (due 3° toni → 2°+3°)',
    en: 'fruit (3+3 tone sandhi → 2+3)',
    choices: ['2-3', '3-1', '4-3', '1-3'],
    noteIt: 'Regola del sandhi: due 3° toni di fila (shuǐ + guǒ) si pronunciano 2° + 3°!',
    noteEn: 'Tone sandhi rule: two 3rd tones in a row (shuǐ + guǒ) sound like 2nd + 3rd!',
  },
  {
    id: 'tp_9',
    pattern: '1-1',
    zh: '飞机',
    py: 'fēijī',
    it: 'aereo',
    en: 'airplane',
    choices: ['1-1', '1-2', '4-1', '2-1'],
    noteIt: 'Due 1° toni consecutivi: mantieni la voce alta e lineare su entrambe le sillabe.',
    noteEn: 'Two consecutive 1st tones: keep pitch high and steady across both syllables.',
  },
  {
    id: 'tp_10',
    pattern: '3-1',
    zh: '手机',
    py: 'shǒujī',
    it: 'cellulare',
    en: 'mobile phone',
    choices: ['3-1', '2-1', '3-4', '1-4'],
    noteIt: 'Contrasto nettissimo tra il registro basso di shǒu e quello alto di jī.',
    noteEn: 'Clear low-to-high contrast between shǒu (3rd) and jī (1st).',
  },
  {
    id: 'tp_11',
    pattern: '4-2',
    zh: '问题',
    py: 'wèntí',
    it: 'domanda / problema',
    en: 'question / problem',
    choices: ['4-2', '4-3', '2-2', '1-2'],
    noteIt: 'Scendi netto su wèn (4°) e risali subito su tí (2°), come una V aperta.',
    noteEn: 'Drop crisply on wèn (4th) and rise right back on tí (2nd).',
  },
  {
    id: 'tp_12',
    pattern: '3-4',
    zh: '准备',
    py: 'zhǔnbèi',
    it: 'preparare',
    en: 'to prepare',
    choices: ['3-4', '2-4', '3-2', '4-4'],
    noteIt: 'zhǔn resta basso (mezzo 3°), bèi parte alto e cade deciso.',
    noteEn: 'zhǔn stays low (half 3rd), then bèi starts high and falls sharply.',
  },
  {
    id: 'tp_13',
    pattern: '1-4',
    zh: '高兴',
    py: 'gāoxìng',
    it: 'felice',
    en: 'happy',
    choices: ['1-4', '1-1', '2-4', '4-1'],
    noteIt: 'gāo piatto in alto, xìng scende rapidamente.',
    noteEn: 'gāo stays flat and high, xìng drops sharply.',
  },
  {
    id: 'tp_14',
    pattern: '2-3',
    zh: '旅游',
    py: 'lǚyóu → 3-2',
    it: 'viaggiare',
    en: 'to travel',
    choices: ['3-2', '2-3', '2-2', '3-4'],
    noteIt: 'Attenzione: lǚ (3° basso) + yóu (2° ascendente). Non confondere 3-2 con 2-3!',
    noteEn: 'Watch out: lǚ (low 3rd) + yóu (rising 2nd). Do not mix 3-2 with 2-3!',
  },
  {
    id: 'tp_15',
    pattern: '4-4',
    zh: '电影',
    py: 'diànyǐng → 4-3',
    it: 'film',
    en: 'movie',
    choices: ['4-3', '4-4', '4-2', '1-3'],
    noteIt: 'diàn cade deciso (4°), yǐng scende morbido nel registro grave (3°).',
    noteEn: 'diàn drops sharply (4th), yǐng dips low (3rd).',
  },
  {
    id: 'tp_16',
    pattern: '4-4',
    zh: '运动',
    py: 'yùndòng',
    it: 'sport / esercizio',
    en: 'exercise / sports',
    choices: ['4-4', '4-1', '1-4', '2-4'],
    noteIt: 'Doppio 4° tono: due discese energiche consecutive (yùn! dòng!).',
    noteEn: 'Double 4th tone: two crisp downward drops in a row (yùn! dòng!).',
  },
  {
    id: 'tp_17',
    pattern: '2-3',
    zh: '你好',
    py: 'nǐ hǎo (sandhi → 2-3)',
    it: 'ciao (due 3° toni → 2°+3°)',
    en: 'hello (3+3 tone sandhi → 2+3)',
    choices: ['2-3', '3-1', '4-3', '2-4'],
    noteIt: 'Due 3° toni (nǐ + hǎo): il primo si trasforma automaticamente in 2° tono (ní hǎo).',
    noteEn: 'Two 3rd tones (nǐ + hǎo): the first automatically shifts to 2nd tone (ní hǎo).',
  },
  {
    id: 'tp_18',
    pattern: '2-4',
    zh: '学习',
    py: 'xuéxí → 2-2',
    it: 'studiare',
    en: 'to study',
    choices: ['2-2', '2-4', '3-2', '1-2'],
    noteIt: 'Due 2° toni ascendenti consecutivi (xué↑ xí↑).',
    noteEn: 'Two consecutive rising 2nd tones (xué↑ xí↑).',
  },
];

// Normalize pattern for drills where the real pattern is 3-2 / 4-3 / 2-2
TONE_PAIR_DRILLS[13].pattern = '3-2';
TONE_PAIR_DRILLS[14].pattern = '4-3';
TONE_PAIR_DRILLS[17].pattern = '2-2';

export const MINIMAL_PAIR_DRILLS: MinimalPairDrill[] = [
  // z / zh
  {
    id: 'mp_zzh_1',
    category: 'z_zh',
    pairLabel: 'z vs zh',
    sideA: { zh: '早', py: 'zǎo', it: 'presto / mattina', en: 'early / morning' },
    sideB: { zh: '找', py: 'zhǎo', it: 'cercare', en: 'to look for' },
    tipIt: 'Per z la lingua tocca dietro i denti (come la "z" di "zucchero"); per zh si piega indietro verso il palato.',
    tipEn: 'For z keep the tongue flat behind the teeth; for zh curl the tongue tip slightly back.',
  },
  {
    id: 'mp_zzh_2',
    category: 'z_zh',
    pairLabel: 'z vs zh',
    sideA: { zh: '做', py: 'zuò', it: 'fare', en: 'to do / make' },
    sideB: { zh: '桌', py: 'zhuō', it: 'tavolo (桌子)', en: 'table (桌子)' },
    tipIt: 'zuò ha punta della lingua piatta sui denti; zhuō ha suono più pieno e retroflesso.',
    tipEn: 'zuò has a crisp dental onset; zhuō sounds deeper with a curled tongue.',
  },
  {
    id: 'mp_zzh_3',
    category: 'z_zh',
    pairLabel: 'z vs zh',
    sideA: { zh: '字', py: 'zì', it: 'carattere', en: 'character' },
    sideB: { zh: '只', py: 'zhǐ', it: 'solo / soltanto', en: 'only' },
    tipIt: 'In entrambi la "i" è una vocale centrale sorda, ma cambia la posizione della lingua (dentale vs retroflessa).',
    tipEn: 'Both keep a buzzed vowel, distinguished by tongue position (dental vs retroflex).',
  },
  {
    id: 'mp_zzh_4',
    category: 'z_zh',
    pairLabel: 'z vs zh',
    sideA: { zh: '坐', py: 'zuò', it: 'sedersi', en: 'to sit' },
    sideB: { zh: '住', py: 'zhù', it: 'abitare', en: 'to live' },
    tipIt: 'Coppia frequentissima in HSK 1: 坐 (zuò, dentale) vs 住 (zhù, retroflessa).',
    tipEn: 'Frequent HSK 1 pair: 坐 (zuò, dental) vs 住 (zhù, retroflex).',
  },
  // c / ch
  {
    id: 'mp_cch_1',
    category: 'c_ch',
    pairLabel: 'c vs ch',
    sideA: { zh: '菜', py: 'cài', it: 'piatto / verdura', en: 'dish / vegetable' },
    sideB: { zh: '茶', py: 'chá', it: 'tè', en: 'tea' },
    tipIt: 'Entrambe sono fortemente aspirate (soffio d’aria!). c è sui denti ("ts+aria"), ch è con lingua piegata indietro.',
    tipEn: 'Both are strongly aspirated: c is dental ("ts+air"), ch curls the tongue back.',
  },
  {
    id: 'mp_cch_2',
    category: 'c_ch',
    pairLabel: 'c vs ch',
    sideA: { zh: '次', py: 'cì', it: 'volta', en: 'time / occurrence' },
    sideB: { zh: '吃', py: 'chī', it: 'mangiare', en: 'to eat' },
    tipIt: 'cì è secco e dentale (4° tono); chī ha la lingua arricciata indietro e 1° tono alto.',
    tipEn: 'cì is sharp dental (4th tone); chī curls the tongue back with high 1st tone.',
  },
  {
    id: 'mp_cch_3',
    category: 'c_ch',
    pairLabel: 'c vs ch',
    sideA: { zh: '错', py: 'cuò', it: 'sbagliato', en: 'wrong' },
    sideB: { zh: '出', py: 'chū', it: 'uscire', en: 'to go out' },
    tipIt: 'Senti il soffio d’aria su entrambe: cuò parte dai denti, chū dal palato.',
    tipEn: 'Feel the puff of air on both: cuò starts at the teeth, chū further back.',
  },
  {
    id: 'mp_cch_4',
    category: 'c_ch',
    pairLabel: 'c vs ch',
    sideA: { zh: '从', py: 'cóng', it: 'da (provenienza)', en: 'from' },
    sideB: { zh: '长', py: 'cháng', it: 'lungo', en: 'long' },
    tipIt: 'Stesso 2° tono ascendente: l’indizio decisivo è la retroflessione di ch in cháng.',
    tipEn: 'Same rising 2nd tone—listen for the retroflex ch in cháng.',
  },
  // s / sh
  {
    id: 'mp_ssh_1',
    category: 's_sh',
    pairLabel: 's vs sh',
    sideA: { zh: '四', py: 'sì', it: 'quattro', en: 'four' },
    sideB: { zh: '十', py: 'shí', it: 'dieci', en: 'ten' },
    tipIt: 'Il classico scioglilingua cinese! sì = "s" dentale + 4° tono; shí = "sh" retroflessa + 2° tono.',
    tipEn: 'The classic Mandarin pair! sì = dental s + 4th tone; shí = retroflex sh + 2nd tone.',
  },
  {
    id: 'mp_ssh_2',
    category: 's_sh',
    pairLabel: 's vs sh',
    sideA: { zh: '三', py: 'sān', it: 'tre', en: 'three' },
    sideB: { zh: '山', py: 'shān', it: 'montagna', en: 'mountain' },
    tipIt: 'Stesso 1° tono e stessa finale -an: sān è una "s" nitida sui denti, shān ha suono più scuro e arretrato.',
    tipEn: 'Same 1st tone and -an ending: sān is crisp dental s; shān is darker and retroflex.',
  },
  {
    id: 'mp_ssh_3',
    category: 's_sh',
    pairLabel: 's vs sh',
    sideA: { zh: '岁', py: 'suì', it: 'anni (età)', en: 'years old' },
    sideB: { zh: '水', py: 'shuǐ', it: 'acqua', en: 'water' },
    tipIt: 'Attenzione: suì (età, s piatta + 4°) vs shuǐ (acqua, sh retroflessa + 3°).',
    tipEn: 'Careful: suì (age, dental s + 4th) vs shuǐ (water, retroflex sh + 3rd).',
  },
  {
    id: 'mp_ssh_4',
    category: 's_sh',
    pairLabel: 's vs sh',
    sideA: { zh: '送', py: 'sòng', it: 'regalare / accompagnare', en: 'to gift / escort' },
    sideB: { zh: '说', py: 'shuō', it: 'parlare / dire', en: 'to speak / say' },
    tipIt: 'sòng parte con una "s" italiana pura; shuō arrotonda leggermente le labbra con lingua indietro.',
    tipEn: 'sòng opens with a clean dental s; shuō pulls the tongue back.',
  },
  // j / q / x vs zh / ch / sh
  {
    id: 'mp_jqx_1',
    category: 'j_q_x',
    pairLabel: 'q vs j',
    sideA: { zh: '七', py: 'qī', it: 'sette', en: 'seven' },
    sideB: { zh: '机', py: 'jī', it: 'macchina (飞机)', en: 'machine (飞机)' },
    tipIt: 'j e q usano la stessa posizione (sorriso piatto), ma q ha un forte soffio d’aria e j no.',
    tipEn: 'j and q share the same flat tongue position, but q has a strong puff of air and j does not.',
  },
  {
    id: 'mp_jqx_2',
    category: 'j_q_x',
    pairLabel: 'x vs sh',
    sideA: { zh: '西', py: 'xī', it: 'ovest (东西)', en: 'west (东西)' },
    sideB: { zh: '师', py: 'shī', it: 'maestro (老师)', en: 'teacher (老师)' },
    tipIt: 'x si pronuncia sorridendo (punta della lingua dietro i denti inferiori); sh piega la punta verso l’alto.',
    tipEn: 'x is pronounced with spread lips and tongue tip down; sh curls the tongue tip up.',
  },
  {
    id: 'mp_jqx_3',
    category: 'j_q_x',
    pairLabel: 'q vs ch',
    sideA: { zh: '去', py: 'qù', it: 'andare', en: 'to go' },
    sideB: { zh: '出', py: 'chū', it: 'uscire', en: 'to exit' },
    tipIt: 'Dopo q la "u" si pronuncia sempre "ü" (come u francese); dopo ch resta una "u" piena.',
    tipEn: 'After q, "u" is always pronounced ü (rounded front vowel); after ch it is a full back u.',
  },
  {
    id: 'mp_jqx_4',
    category: 'j_q_x',
    pairLabel: 'x vs j',
    sideA: { zh: '下', py: 'xià', it: 'sotto / scendere', en: 'down / next' },
    sideB: { zh: '家', py: 'jiā', it: 'casa / famiglia', en: 'home / family' },
    tipIt: 'xià è fricativa continua (aria che scorre); jiā parte con una leggera chiusura prima del rilascio.',
    tipEn: 'xià is a smooth fricative; jiā starts with a light stop before releasing.',
  },
  // b/p, d/t, an/ang
  {
    id: 'mp_bp_1',
    category: 'bp_dt_ng',
    pairLabel: 'b vs p',
    sideA: { zh: '八', py: 'bā', it: 'otto', en: 'eight' },
    sideB: { zh: '怕', py: 'pà', it: 'temere', en: 'to fear' },
    tipIt: 'In mandarino b è una "p" morbida senza aria; p esplode con un forte soffio d’aria.',
    tipEn: 'Mandarin b is unaspirated; p releases a strong burst of air.',
  },
  {
    id: 'mp_bp_2',
    category: 'bp_dt_ng',
    pairLabel: 'd vs t',
    sideA: { zh: '大', py: 'dà', it: 'grande', en: 'big' },
    sideB: { zh: '他', py: 'tā', it: 'lui', en: 'he' },
    tipIt: 'd è senza aspirazione (più vicino a una "t" dolce italiana); t ha un soffio d’aria molto evidente.',
    tipEn: 'd is unaspirated; t is strongly aspirated.',
  },
  {
    id: 'mp_bp_3',
    category: 'bp_dt_ng',
    pairLabel: 'an vs ang',
    sideA: { zh: '饭', py: 'fàn', it: 'pasto / riso', en: 'meal / rice' },
    sideB: { zh: '放', py: 'fàng', it: 'mettere / posare', en: 'to put / place' },
    tipIt: '-an chiude con la punta della lingua sui denti; -ang lascia la bocca aperta e risuona in fondo al palato.',
    tipEn: '-an finishes with the tongue tip at the teeth; -ang resonates openly at the back.',
  },
  {
    id: 'mp_bp_4',
    category: 'bp_dt_ng',
    pairLabel: 'in vs ing',
    sideA: { zh: '新', py: 'xīn', it: 'nuovo', en: 'new' },
    sideB: { zh: '星', py: 'xīng', it: 'stella (星期)', en: 'star (星期)' },
    tipIt: 'Stesso 1° tono: xīn chiude breve e anteriore, xīng risuona nasale e più ampio.',
    tipEn: 'Same 1st tone: xīn closes crisply in front, xīng rings nasally in the back.',
  },
];
