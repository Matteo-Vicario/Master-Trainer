import type { VocabCategoryKey, VocabItem } from '../types';
import { RAW_VOCAB } from './vocabData';

// ============================================================================
// SHARED ANTI-REPETITION BAG SHUFFLER & PINYIN HELPERS
// ============================================================================

export function shuffleCopy<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Bag shuffler that guarantees every item in a pool is seen once before
 * reshuffling, and never puts the last drawn item first on the next cycle.
 */
export class NonRepeatingBag<T extends { id: string }> {
  private pool: T[];
  private queue: T[] = [];
  private lastId: string | null = null;

  constructor(items: readonly T[]) {
    this.pool = [...items];
    this.refill();
  }

  private refill(): void {
    const fresh = shuffleCopy(this.pool);
    if (fresh.length > 1 && this.lastId && fresh[0].id === this.lastId) {
      const swapIdx = 1 + Math.floor(Math.random() * (fresh.length - 1));
      [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
    }
    this.queue = fresh;
  }

  next(): T {
    if (this.pool.length === 0) {
      throw new Error('NonRepeatingBag initialized with empty pool');
    }
    if (this.queue.length === 0) {
      this.refill();
    }
    const item = this.queue.shift()!;
    this.lastId = item.id;
    return item;
  }
}

export function stripToneMarks(pinyin: string): string {
  return pinyin
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'‘]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizeMeaningKey(meaning: string): string {
  return meaning
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[;/,]/)[0]
    .trim();
}

// ============================================================================
// GAME 1: PINYIN MATCH BLITZ — NON-AMBIGUOUS WAVE GENERATOR
// ============================================================================

export interface MatchBlitzPair {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  category: VocabCategoryKey;
}

/**
 * Generates a 6-pair wave from HSK 1 vocabulary with strictly unique Pinyin
 * and strictly unique Italian meanings (preventing unfair ambiguity like
 * èr="due" & liǎng="due" appearing on the same board).
 */
export function buildMatchBlitzWave(
  category: VocabCategoryKey,
  recentlyUsedIds: Set<string>,
  pairCount = 6,
  excludeImmediateIds?: Set<string>,
  customPool?: VocabItem[]
): MatchBlitzPair[] {
  const basePool =
    customPool && customPool.length > 0
      ? customPool
      : category === 'all'
      ? RAW_VOCAB
      : RAW_VOCAB.filter((w) => w.category === category);

  const isImmediate = (id: string) => Boolean(excludeImmediateIds && excludeImmediateIds.has(id));
  const unseenNonImmediate = shuffleCopy(
    basePool.filter((w) => !recentlyUsedIds.has(w.id) && !isImmediate(w.id))
  );
  const seenNonImmediate = shuffleCopy(
    basePool.filter((w) => recentlyUsedIds.has(w.id) && !isImmediate(w.id))
  );
  const immediateFallback = shuffleCopy(basePool.filter((w) => isImmediate(w.id)));
  const ordered = [...unseenNonImmediate, ...seenNonImmediate, ...immediateFallback];

  const chosen: MatchBlitzPair[] = [];
  const usedPinyin = new Set<string>();
  const usedMeaning = new Set<string>();

  for (const w of ordered) {
    if (chosen.length >= pairCount) break;
    const pyKey = w.pinyin.toLowerCase().trim();
    const meanKey = normalizeMeaningKey(w.meaning);
    if (!meanKey || usedPinyin.has(pyKey) || usedMeaning.has(meanKey)) continue;
    usedPinyin.add(pyKey);
    usedMeaning.add(meanKey);
    chosen.push({
      id: w.id,
      hanzi: w.hanzi,
      pinyin: w.pinyin,
      meaning: w.meaning,
      category: w.category,
    });
  }

  // Fallback if a small category has fewer unique meanings than pairCount
  if (chosen.length < pairCount) {
    for (const w of shuffleCopy(RAW_VOCAB)) {
      if (chosen.length >= pairCount) break;
      const pyKey = w.pinyin.toLowerCase().trim();
      const meanKey = normalizeMeaningKey(w.meaning);
      if (usedPinyin.has(pyKey) || usedMeaning.has(meanKey)) continue;
      usedPinyin.add(pyKey);
      usedMeaning.add(meanKey);
      chosen.push({
        id: w.id,
        hanzi: w.hanzi,
        pinyin: w.pinyin,
        meaning: w.meaning,
        category: w.category,
      });
    }
  }

  return chosen;
}

// ============================================================================
// GAME 2: TONE DROP (PIOGGIA DEI 4 TONI) — 64 UNIQUE HSK 1 SYLLABLES & TWINS
// ============================================================================

export interface ToneDropItem {
  id: string;
  baseSyllable: string;
  tone: 1 | 2 | 3 | 4;
  pinyin: string;
  hanzi: string;
  meaningIt: string;
  meaningEn: string;
  isTwinPair: boolean;
  twinHintIt?: string;
  twinHintEn?: string;
}

const TONE_DROP_SEEDS: [
  string,
  string,
  1 | 2 | 3 | 4,
  string,
  string,
  string,
  string,
  boolean,
  string?,
  string?
][] = [
  // Twin-pair focused HSK 1 syllables (36 items)
  ['td_ma1', 'ma', 1, 'mā', '妈', 'mamma', 'mom', true, 'Non confondere con mǎ (cavallo)', 'Unlike mǎ (horse)'],
  ['td_ma3', 'ma', 3, 'mǎ', '马', 'cavallo', 'horse', true, 'Tono che scende e risale (mā = mamma)', 'Dipping tone (mā = mom)'],
  ['td_mai3', 'mai', 3, 'mǎi', '买', 'comprare', 'to buy', true, '3° tono = comprare · 4° mài = vendere', '3rd = buy · 4th mài = sell'],
  ['td_mai4', 'mai', 4, 'mài', '卖', 'vendere', 'to sell', true, '4° tono secco = vendere · 3° mǎi = comprare', 'Sharp 4th = sell · 3rd mǎi = buy'],
  ['td_shi1', 'shi', 1, 'shī', '师', 'maestro (lǎoshī)', 'teacher (lǎoshī)', true, 'Alto e piatto (shí = 10, shì = essere)', 'High flat (shí = 10, shì = to be)'],
  ['td_shi2', 'shi', 2, 'shí', '十', 'dieci (10)', 'ten (10)', true, 'Ascendente 2° tono (shì = essere)', 'Rising 2nd tone (shì = to be)'],
  ['td_shi4', 'shi', 4, 'shì', '是', 'essere', 'to be', true, 'Discendente deciso (shí = dieci)', 'Sharp falling (shí = ten)'],
  ['td_shui3', 'shui', 3, 'shuǐ', '水', 'acqua', 'water', true, '3° tono = acqua · 4° shuì = dormire', '3rd = water · 4th shuì = sleep'],
  ['td_shui4', 'shui', 4, 'shuì', '睡', 'dormire', 'to sleep', true, '4° tono = dormire · 3° shuǐ = acqua', '4th = sleep · 3rd shuǐ = water'],
  ['td_shu1', 'shu', 1, 'shū', '书', 'libro', 'book', true, '1° tono = libro · 4° shù = albero/numero', '1st = book · 4th shù = tree'],
  ['td_shu4', 'shu', 4, 'shù', '树', 'albero', 'tree', true, '4° tono = albero · 1° shū = libro', '4th = tree · 1st shū = book'],
  ['td_ba1', 'ba', 1, 'bā', '八', 'otto (8)', 'eight (8)', true, '1° tono = otto · 4° bà = papà', '1st = eight · 4th bà = dad'],
  ['td_ba4', 'ba', 4, 'bà', '爸', 'papà', 'dad', true, '4° tono = papà · 1° bā = otto', '4th = dad · 1st bā = eight'],
  ['td_qi1', 'qi', 1, 'qī', '七', 'sette (7)', 'seven (7)', true, '1° tono = sette · 3° qǐ = alzarsi', '1st = seven · 3rd qǐ = get up'],
  ['td_qi3', 'qi', 3, 'qǐ', '起', 'alzarsi (qǐchuáng)', 'get up', true, '3° tono = alzarsi · 1° qī = sette', '3rd = rise · 1st qī = seven'],
  ['td_yi1', 'yi', 1, 'yī', '一', 'uno (1)', 'one (1)', true, '1° tono = uno · 3° yǐ = sedia (yǐzi)', '1st = one · 3rd yǐ = chair'],
  ['td_yi3', 'yi', 3, 'yǐ', '椅', 'sedia (yǐzi)', 'chair (yǐzi)', true, '3° tono = sedia · 1° yī = uno', '3rd = chair · 1st yī = one'],
  ['td_da3', 'da', 3, 'dǎ', '打', 'colpire / telefonare', 'hit / call', true, '3° tono = dǎ · 4° dà = grande', '3rd = dǎ · 4th dà = big'],
  ['td_da4', 'da', 4, 'dà', '大', 'grande', 'big', true, '4° tono = grande · 3° dǎ = telefonare', '4th = big · 3rd dǎ = call'],
  ['td_hao3', 'hao', 3, 'hǎo', '好', 'buono / bene', 'good', true, '3° tono = bene · 4° hào = giorno/numero', '3rd = good · 4th hào = date/number'],
  ['td_hao4', 'hao', 4, 'hào', '号', 'numero / giorno del mese', 'number / date', true, '4° tono = numero · 3° hǎo = buono', '4th = date · 3rd hǎo = good'],
  ['td_wen4', 'wen', 4, 'wèn', '问', 'chiedere', 'to ask', true, '4° tono = chiedere · 2° wén = lingua', '4th = ask · 2nd wén = language'],
  ['td_wen2', 'wen', 2, 'wén', '文', 'lingua / testo (Zhōngwén)', 'language (Zhōngwén)', true, '2° tono = testo/lingua · 4° wèn = chiedere', '2nd = text · 4th wèn = ask'],
  ['td_hua1', 'hua', 1, 'huā', '花', 'fiore / spendere', 'flower / spend', true, '1° tono = fiore · 4° huà = parlare/dipingere', '1st = flower · 4th huà = speech'],
  ['td_hua4', 'hua', 4, 'huà', '话', 'parola / discorso (diànhuà)', 'speech (diànhuà)', true, '4° tono = discorso · 1° huā = fiore', '4th = speech · 1st huā = flower'],
  ['td_jia1', 'jia', 1, 'jiā', '家', 'casa / famiglia', 'home / family', true, '1° tono = casa · 4° jià = vacanza/prezzo', '1st = home · 4th jià = holiday'],
  ['td_si4', 'si', 4, 'sì', '四', 'quattro (4)', 'four (4)', true, '4° tono = quattro · attenzione a shí (10)', '4th = four · watch out for shí (10)'],
  ['td_san1', 'san', 1, 'sān', '三', 'tre (3)', 'three (3)', true, '1° tono = tre · 3° sǎn = ombrello', '1st = three · 3rd sǎn = umbrella'],
  ['td_qian2', 'qian', 2, 'qián', '钱', 'soldi / denaro', 'money', true, '2° tono ascendente = soldi / davanti', '2nd rising = money / front'],
  ['td_tian1', 'tian', 1, 'tiān', '天', 'giorno / cielo', 'day / sky', true, '1° tono = giorno · 2° tián = dolce', '1st = day · 2nd tián = sweet'],
  ['td_xian4', 'xian', 4, 'xiàn', '现', 'adesso (xiànzài)', 'now (xiànzài)', true, '4° tono = adesso · 1° xiān = prima', '4th = now · 1st xiān = first'],
  ['td_nian2', 'nian', 2, 'nián', '年', 'anno', 'year', true, '2° tono = anno · 4° niàn = leggere ad alta voce', '2nd = year · 4th niàn = read aloud'],
  ['td_zuo4', 'zuo', 4, 'zuò', '坐', 'sedersi / fare', 'sit / do', true, '4° tono = sedersi · 2° zuó = ieri (zuótiān)', '4th = sit · 2nd zuó = yesterday'],
  ['td_zuo2', 'zuo', 2, 'zuó', '昨', 'ieri (zuótiān)', 'yesterday', true, '2° tono = ieri · 4° zuò = sedersi/fare', '2nd = yesterday · 4th zuò = sit/do'],
  ['td_lai2', 'lai', 2, 'lái', '来', 'venire', 'to come', true, '2° tono ascendente = venire', '2nd rising = to come'],
  ['td_qu4', 'qu', 4, 'qù', '去', 'andare', 'to go', true, '4° tono secco = andare', '4th sharp = to go'],

  // Core HSK 1 everyday syllables across all 4 tones (28 items)
  ['td_chi1', 'chi', 1, 'chī', '吃', 'mangiare', 'to eat', false],
  ['td_he1', 'he', 1, 'hē', '喝', 'bere', 'to drink', false],
  ['td_ting1', 'ting', 1, 'tīng', '听', 'ascoltare', 'to listen', false],
  ['td_shuo1', 'shuo', 1, 'shuō', '说', 'parlare', 'to speak', false],
  ['td_kai1', 'kai', 1, 'kāi', '开', 'aprire / guidare', 'open / drive', false],
  ['td_duo1', 'duo', 1, 'duō', '多', 'molto / tanti', 'many / much', false],
  ['td_xin1', 'xin', 1, 'xīn', '新', 'nuovo', 'new', false],
  ['td_cha2', 'cha', 2, 'chá', '茶', 'tè', 'tea', false],
  ['td_xue2', 'xue', 2, 'xué', '学', 'studiare', 'to study', false],
  ['td_ren2', 'ren', 2, 'rén', '人', 'persona', 'person', false],
  ['td_hui2', 'hui', 2, 'huí', '回', 'tornare', 'to return', false],
  ['td_ming2', 'ming', 2, 'míng', '明', 'domani (míngtiān)', 'tomorrow', false],
  ['td_mang2', 'mang', 2, 'máng', '忙', 'impegnato', 'busy', false],
  ['td_nan2', 'nan', 2, 'nán', '男', 'maschio / uomo', 'male', false],
  ['td_wo3', 'wo', 3, 'wǒ', '我', 'io', 'I / me', false],
  ['td_ni3', 'ni', 3, 'nǐ', '你', 'tu', 'you', false],
  ['td_you3', 'you', 3, 'yǒu', '有', 'avere / esserci', 'to have', false],
  ['td_xiang3', 'xiang', 3, 'xiǎng', '想', 'volere / pensare', 'want / think', false],
  ['td_xie3', 'xie', 3, 'xiě', '写', 'scrivere', 'to write', false],
  ['td_leng3', 'leng', 3, 'lěng', '冷', 'freddo', 'cold', false],
  ['td_xiao3', 'xiao', 3, 'xiǎo', '小', 'piccolo', 'small', false],
  ['td_kan4', 'kan', 4, 'kàn', '看', 'guardare / leggere', 'look / read', false],
  ['td_ai4', 'ai', 4, 'ài', '爱', 'amare', 'to love', false],
  ['td_re4', 're', 4, 'rè', '热', 'caldo', 'hot', false],
  ['td_kuai4', 'kuai', 4, 'kuài', '快', 'veloce', 'fast', false],
  ['td_yao4', 'yao', 4, 'yào', '要', 'volere / dovere', 'to want / need', false],
  ['td_zai4', 'zai', 4, 'zài', '在', 'stare / a (luogo)', 'at / in', false],
  ['td_yue4', 'yue', 4, 'yuè', '月', 'mese / luna', 'month / moon', false],
];

export const TONE_DROP_BANK: ToneDropItem[] = TONE_DROP_SEEDS.map(
  ([id, baseSyllable, tone, pinyin, hanzi, meaningIt, meaningEn, isTwinPair, twinHintIt, twinHintEn]) => ({
    id,
    baseSyllable,
    tone,
    pinyin,
    hanzi,
    meaningIt,
    meaningEn,
    isTwinPair,
    twinHintIt,
    twinHintEn,
  })
);

// ============================================================================
// GAME 3: AUDIO SNIPER (ASCOLTO LAMPO) — CURATED TRAPS + DYNAMIC 300-WORD ENGINE
// ============================================================================

export interface AudioSniperOption {
  pinyin: string;
  hanzi: string;
  meaning: string;
}

export interface AudioSniperRound {
  id: string;
  target: AudioSniperOption;
  options: [AudioSniperOption, AudioSniperOption, AudioSniperOption, AudioSniperOption];
  correctIndex: number;
  trapLabelIt: string;
  trapLabelEn: string;
}

const AUDIO_SNIPER_CURATED_SEEDS: [
  string,
  [string, string, string],
  [string, string, string][],
  string,
  string
][] = [
  ['as_01', ['qī', '七', 'sette (7)'], [['jī', '机', 'macchina / aereo'], ['xī', '西', 'ovest'], ['chī', '吃', 'mangiare']], 'Contrasto j / q / x / ch', 'j / q / x / ch contrast'],
  ['as_02', ['shí', '十', 'dieci (10)'], [['sì', '四', 'quattro (4)'], ['shì', '是', 'essere'], ['xī', '西', 'ovest']], 'Contrasto s / sh e toni', 's / sh & tone contrast'],
  ['as_03', ['sì', '四', 'quattro (4)'], [['shí', '十', 'dieci (10)'], ['shì', '是', 'essere'], ['cì', '次', 'volta']], 'Sibilante s vs retroflessa sh', 'Dental s vs retroflex sh'],
  ['as_04', ['mǎi', '买', 'comprare'], [['mài', '卖', 'vendere'], ['mā', '妈', 'mamma'], ['máng', '忙', 'impegnato']], 'Coppia gemella mǎi vs mài', 'Twin pair mǎi vs mài'],
  ['as_05', ['mài', '卖', 'vendere'], [['mǎi', '买', 'comprare'], ['màn', '慢', 'lento'], ['māo', '猫', 'gatto']], '4° tono mài vs 3° tono mǎi', '4th mài vs 3rd mǎi'],
  ['as_06', ['chīfàn', '吃饭', 'mangiare / pranzare'], [['chī cài', '吃菜', 'mangiare pietanze'], ['qǐchuáng', '起床', 'alzarsi'], ['xǐhuān', '喜欢', 'piacere']], 'Aspirata ch- iniziale', 'Aspirated ch- initial'],
  ['as_07', ['zàijiàn', '再见', 'arrivederci'], [['zài jiā', '在家', 'a casa'], ['xiànzài', '现在', 'adesso'], ['zǎoshang', '早上', 'mattina']], 'Suono z- e posizione di zài', 'z- sound & zài compounds'],
  ['as_08', ['xuéxí', '学习', 'studiare'], [['xiūxi', '休息', 'riposare'], ['xuésheng', '学生', 'studente'], ['xǐhuan', '喜欢', 'piacere']], 'Coppia trappola xuéxí vs xiūxi', 'Trap pair xuéxí vs xiūxi'],
  ['as_09', ['xiūxi', '休息', 'riposare'], [['xuéxí', '学习', 'studiare'], ['xièxie', '谢谢', 'grazie'], ['xīngqī', '星期', 'settimana']], 'Suono x- con vocali simili', 'x- initial with close finals'],
  ['as_10', ['shuǐguǒ', '水果', 'frutta'], [['shuìjiào', '睡觉', 'dormire'], ['shuōhuà', '说话', 'parlare'], ['shūdiàn', '书店', 'libreria']], 'Contrasto shuǐ / shuì / shuō', 'shuǐ / shuì / shuō contrast'],
  ['as_11', ['shuìjiào', '睡觉', 'dormire'], [['shuǐguǒ', '水果', 'frutta'], ['shuōhuà', '说话', 'parlare'], ['shàngkè', '上课', 'fare lezione']], '4° tono shuì vs 3° shuǐ', '4th shuì vs 3rd shuǐ'],
  ['as_12', ['diànhuà', '电话', 'telefono'], [['diànnǎo', '电脑', 'computer'], ['diànshì', '电视', 'televisione'], ['diànyǐng', '电影', 'film']], 'Famiglia diàn- (elettrico)', 'diàn- word family'],
  ['as_13', ['diànnǎo', '电脑', 'computer'], [['diànhuà', '电话', 'telefono'], ['diànshì', '电视', 'TV'], ['diànyǐng', '电影', 'film']], 'Seconda sillaba nǎo vs huà/shì', 'Second syllable nǎo vs huà/shì'],
  ['as_14', ['diànyǐng', '电影', 'film'], [['diànshì', '电视', 'TV'], ['diànnǎo', '电脑', 'computer'], ['diànhuà', '电话', 'telefono']], 'Finale nasale -ing in yǐng', 'Nasal -ing ending in yǐng'],
  ['as_15', ['míngtiān', '明天', 'domani'], [['jīntiān', '今天', 'oggi'], ['zuótiān', '昨天', 'ieri'], ['míngzi', '名字', 'nome']], 'Giorni con -tiān e míng-', 'Days ending in -tiān'],
  ['as_16', ['zuótiān', '昨天', 'ieri'], [['jīntiān', '今天', 'oggi'], ['míngtiān', '明天', 'domani'], ['zuòfàn', '做饭', 'cucinare']], '2° tono zuó vs 4° zuò', '2nd zuó vs 4th zuò'],
  ['as_17', ['bēizi', '杯子', 'tazza / bicchiere'], [['zhuōzi', '桌子', 'tavolo'], ['yǐzi', '椅子', 'sedia'], ['bāozi', '包子', 'panino al vapore']], 'Oggetti in -zi · bēi vs bāo', '-zi nouns · bēi vs bāo'],
  ['as_18', ['zhuōzi', '桌子', 'tavolo'], [['yǐzi', '椅子', 'sedia'], ['bēizi', '杯子', 'bicchiere'], ['chēzi', '车子', 'veicolo']], 'Retroflessa zh- in zhuōzi', 'Retroflex zh- in zhuōzi'],
  ['as_19', ['lǎoshī', '老师', 'insegnante'], [['lǎorén', '老人', 'anziano'], ['láizì', '来自', 'provenire'], ['gāoxìng', '高兴', 'contento']], '3°+1° tono in lǎoshī', '3rd+1st tone in lǎoshī'],
  ['as_20', ['péngyou', '朋友', 'amico'], [['píngguǒ', '苹果', 'mela'], ['piàoliang', '漂亮', 'bello/carino'], ['bàba', '爸爸', 'papà']], 'Aspirata p- vs non aspirata b-', 'Aspirated p- vs unaspirated b-'],
  ['as_21', ['píngguǒ', '苹果', 'mela'], [['péngyou', '朋友', 'amico'], ['piàoliang', '漂亮', 'carino'], ['bīngshuǐ', '冰水', 'acqua fredda']], 'Finale -ing in píngguǒ', '-ing nasal in píngguǒ'],
  ['as_22', ['shāngdiàn', '商店', 'negozio'], [['shàngkè', '上课', 'fare lezione'], ['shàngwǔ', '上午', 'mattina'], ['shūdiàn', '书店', 'libreria']], 'shāng (1°) vs shàng (4°) vs shū', 'shāng vs shàng vs shū'],
  ['as_23', ['shàngwǔ', '上午', 'mattina'], [['xiàwǔ', '下午', 'pomeriggio'], ['zhōngwǔ', '中午', 'mezzogiorno'], ['shàngkè', '上课', 'lezione']], 'Fasce orarie con -wǔ', 'Time of day with -wǔ'],
  ['as_24', ['zhōngwǔ', '中午', 'mezzogiorno'], [['Zhōngguó', '中国', 'Cina'], ['Zhōngwén', '中文', 'cinese'], ['shàngwǔ', '上午', 'mattina']], 'Famiglia zhōng- (mezzo)', 'zhōng- compound family'],
  ['as_25', ['gōngzuò', '工作', 'lavorare / lavoro'], [['gōnggòng', '公共', 'pubblico'], ['gāoxìng', '高兴', 'felice'], ['kāichē', '开车', 'guidare']], 'Nasale -ong + z- in gōngzuò', 'Nasal -ong + z- in gōngzuò'],
  ['as_26', ['yīyuàn', '医院', 'ospedale'], [['yīshēng', '医生', 'medico'], ['yǐzi', '椅子', 'sedia'], ['yīfu', '衣服', 'vestiti']], 'Famiglia yī- (medicina/abiti)', 'yī- sound family'],
  ['as_27', ['yīshēng', '医生', 'dottore'], [['yīyuàn', '医院', 'ospedale'], ['xuésheng', '学生', 'studente'], ['yīfu', '衣服', 'vestiti']], 'yīshēng vs xuésheng vs yīyuàn', 'yīshēng vs xuésheng vs yīyuàn'],
  ['as_28', ['chūzūchē', '出租车', 'taxi'], [['huǒchē', '火车', 'treno'], ['qìchē', '汽车', 'auto'], ['kāichē', '开车', 'guidare']], 'Contrasto ch- / z- in chūzūchē', 'ch- / z- contrast in chūzūchē'],
  ['as_29', ['qǐngwèn', '请问', 'scusi / posso chiedere'], [['qǐngzuò', '请坐', 'prego si sieda'], ['tīngjiàn', '听见', 'sentire'], ['xīngqī', '星期', 'settimana']], 'Aspirata q- + nasale -ing', 'Aspirated q- + -ing'],
  ['as_30', ['duìbuqǐ', '对不起', 'mi dispiace'], [['méi guānxi', '没关系', 'non fa niente'], ['bú kèqi', '不客气', 'prego'], ['xièxie', '谢谢', 'grazie']], 'Espressioni di cortesia HSK 1', 'HSK 1 polite phrases'],
  ['as_31', ['shénme', '什么', 'che cosa'], [['zěnme', '怎么', 'come'], ['shéi', '谁', 'chi'], ['nǎr', '哪儿', 'dove']], 'Pronomi interrogativi shénme vs zěnme', 'Question words shénme vs zěnme'],
  ['as_32', ['zěnme', '怎么', 'come'], [['shénme', '什么', 'cosa'], ['zhème', '这么', 'così'], ['nàme', '那么', 'tanto/allora']], 'zěnme vs zhème vs shénme', 'zěnme vs zhème vs shénme'],
  ['as_33', ['duōshao', '多少', 'quanto / quanti'], [['duō dà', '多大', 'quanti anni'], ['dōu', '都', 'tutti'], ['tài duō', '太多', 'troppo']], 'Quantità duōshao vs duō dà', 'Quantity duōshao vs duō dà'],
  ['as_34', ['rènshi', '认识', 'conoscere'], [['rè', '热', 'caldo'], ['rén', '人', 'persona'], ['zhè shì', '这是', 'questo è']], 'Suono r- retroflesso', 'Retroflex r- initial'],
  ['as_35', ['fànguǎn', '饭馆', 'ristorante'], [['mǐfàn', '米饭', 'riso'], ['chīfàn', '吃饭', 'mangiare'], ['fēijī', '飞机', 'aereo']], 'Composti con fàn (pasto)', 'fàn (meal) compounds'],
  ['as_36', ['tiānqì', '天气', 'meteo / tempo'], [['jīntiān', '今天', 'oggi'], ['xīngqī', '星期', 'settimana'], ['kèqi', '客气', 'cortese']], 'Finale -qì vs -qī', '4th -qì vs 1st -qī'],
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

export const AUDIO_SNIPER_CURATED: AudioSniperRound[] = AUDIO_SNIPER_CURATED_SEEDS.map(
  ([id, targetSeed, distSeeds, trapLabelIt, trapLabelEn]) => {
    const target: AudioSniperOption = {
      pinyin: targetSeed[0],
      hanzi: targetSeed[1],
      meaning: targetSeed[2],
    };
    const allOpts = shuffleCopy([
      target,
      ...distSeeds.map(([pinyin, hanzi, meaning]) => ({ pinyin, hanzi, meaning })),
    ]) as [AudioSniperOption, AudioSniperOption, AudioSniperOption, AudioSniperOption];
    return {
      id,
      target,
      options: allOpts,
      correctIndex: allOpts.findIndex((o) => o.pinyin === target.pinyin && o.hanzi === target.hanzi),
      trapLabelIt,
      trapLabelEn,
    };
  }
);

/**
 * Generates an Audio Sniper round from ANY of the 300 HSK 1 words by selecting
 * the 3 phonetically closest distractors (same syllable count + lowest toneless
 * edit distance), ensuring virtually infinite non-repeating gameplay.
 */
export function buildDynamicAudioSniperRound(targetWord: VocabItem): AudioSniperRound {
  const targetClean = stripToneMarks(targetWord.pinyin);
  const targetLen = targetWord.hanzi.length;

  const scored = RAW_VOCAB.filter(
    (w) =>
      w.id !== targetWord.id &&
      w.pinyin.toLowerCase() !== targetWord.pinyin.toLowerCase() &&
      normalizeMeaningKey(w.meaning) !== normalizeMeaningKey(targetWord.meaning)
  ).map((w) => {
    const clean = stripToneMarks(w.pinyin);
    const sameFirst = clean[0] === targetClean[0] ? -1.4 : 0;
    const lenPenalty = Math.abs(w.hanzi.length - targetLen) * 1.6;
    const dist = levenshtein(targetClean, clean) + sameFirst + lenPenalty + Math.random() * 0.4;
    return { w, dist };
  });

  scored.sort((a, b) => a.dist - b.dist);

  const chosenDistractors: AudioSniperOption[] = [];
  const usedPy = new Set<string>([targetWord.pinyin.toLowerCase()]);
  for (const cand of scored) {
    if (chosenDistractors.length >= 3) break;
    const key = cand.w.pinyin.toLowerCase();
    if (usedPy.has(key)) continue;
    usedPy.add(key);
    chosenDistractors.push({
      pinyin: cand.w.pinyin,
      hanzi: cand.w.hanzi,
      meaning: cand.w.meaning,
    });
  }

  const target: AudioSniperOption = {
    pinyin: targetWord.pinyin,
    hanzi: targetWord.hanzi,
    meaning: targetWord.meaning,
  };
  const shuffled = shuffleCopy([target, ...chosenDistractors]) as [
    AudioSniperOption,
    AudioSniperOption,
    AudioSniperOption,
    AudioSniperOption
  ];

  return {
    id: `dyn_as_${targetWord.id}`,
    target,
    options: shuffled,
    correctIndex: shuffled.findIndex((o) => o.pinyin === target.pinyin && o.hanzi === target.hanzi),
    trapLabelIt: 'Suoni vicini · Vocabolario HSK 1',
    trapLabelEn: 'Close sounds · HSK 1 Vocabulary',
  };
}

// ============================================================================
// GAME 4: TRENO DELLA SINTASSI — 24 SLOT-FILL + 24 TRAIN-ORDER (48 UNIQUE)
// ============================================================================

export interface SyntaxSlotItem {
  id: string;
  kind: 'slot';
  beforePy: string;
  afterPy: string;
  fullZh: string;
  fullPy: string;
  meaningIt: string;
  meaningEn: string;
  options: { py: string; zh: string }[];
  correctIndex: number;
  ruleIt: string;
  ruleEn: string;
}

export interface SyntaxOrderItem {
  id: string;
  kind: 'order';
  tokens: { py: string; zh: string }[];
  fullZh: string;
  fullPy: string;
  meaningIt: string;
  meaningEn: string;
  patternIt: string;
  patternEn: string;
}

export type SyntaxTrainItem = SyntaxSlotItem | SyntaxOrderItem;

const SYNTAX_SLOT_SEEDS: [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  [string, string][],
  number,
  string,
  string
][] = [
  ['st_s01', 'Nǐ', 'Zhōngguó rén ma?', '你是中国人吗？', 'Nǐ shì Zhōngguó rén ma?', 'Sei cinese?', 'Are you Chinese?', [['shì', '是'], ['yǒu', '有'], ['zài', '在'], ['hěn', '很']], 0, 'Con due nomi (tu = cinese) si usa sempre shì (是).', 'Use shì (是) to equate two nouns.'],
  ['st_s02', 'Wǒ', 'yǒu xiǎo gǒu.', '我没有小狗。', 'Wǒ méiyǒu xiǎo gǒu.', 'Non ho un cagnolino.', 'I do not have a puppy.', [['bù', '不'], ['méi', '没'], ['ma', '吗'], ['de', '的']], 1, 'Il verbo yǒu (avere) si nega SEMPRE con méi (没), mai con bù!', 'Always negate yǒu with méi (没), never bù!'],
  ['st_s03', 'Tā jīntiān', 'gāoxìng.', '他今天很高兴。', 'Tā jīntiān hěn gāoxìng.', 'Oggi è molto contento.', 'He is very happy today.', [['shì', '是'], ['yǒu', '有'], ['hěn', '很'], ['le', '了']], 2, 'Con gli aggettivi (gāoxìng) si usa hěn (很), non shì!', 'Use hěn (很) before adjectives, not shì.'],
  ['st_s04', 'Wǒ māma', 'yīyuàn gōngzuò.', '我妈妈在医院工作。', 'Wǒ māma zài yīyuàn gōngzuò.', 'Mia mamma lavora in ospedale.', 'My mom works at the hospital.', [['shì', '是'], ['qù', '去'], ['zài', '在'], ['de', '的']], 2, 'zài + Luogo + Verbo indica dove avviene un’azione.', 'zài + Place + Verb states where an action happens.'],
  ['st_s05', 'Zhè shì wǒ', 'Hànyǔ shū.', '这是我的汉语书。', 'Zhè shì wǒ de Hànyǔ shū.', 'Questo è il mio libro di cinese.', 'This is my Chinese book.', [['de', '的'], ['le', '了'], ['ma', '吗'], ['ne', '呢']], 0, 'de (的) collega il possessore all’oggetto posseduto.', 'de (的) marks possession between owner and noun.'],
  ['st_s06', 'Nǐ xǐhuan hē chá', '?', '你喜欢喝茶吗？', 'Nǐ xǐhuan hē chá ma?', 'Ti piace bere il tè?', 'Do you like drinking tea?', [['ne', '呢'], ['ma', '吗'], ['de', '的'], ['ba', '吧']], 1, 'ma (吗) a fine frase trasforma un’affermazione in domanda sì/no.', 'ma (吗) turns a statement into a yes/no question.'],
  ['st_s07', 'Wǒ hěn hǎo, nǐ', '?', '我很好，你呢？', 'Wǒ hěn hǎo, nǐ ne?', 'Io sto benissimo, e tu?', 'I am great, and you?', [['ma', '吗'], ['de', '的'], ['ne', '呢'], ['le', '了']], 2, 'ne (呢) significa “e invece…?” per rimandare la domanda.', 'ne (呢) bounces the question back (“and you?”).'],
  ['st_s08', 'Míngtiān wǒ', 'qù Běijīng.', '明天我不去北京。', 'Míngtiān wǒ bú qù Běijīng.', 'Domani non vado a Pechino.', 'Tomorrow I am not going to Beijing.', [['bú', '不'], ['méi', '没'], ['zài', '在'], ['hěn', '很']], 0, 'Per azioni future o abitudini si usa bù (bú davanti al 4° tono qù).', 'Use bù (bú before 4th tone) for future/habitual negation.'],
  ['st_s09', 'Zuótiān wǒ', 'kàn diànyǐng.', '昨天我没看电影。', 'Zuótiān wǒ méi kàn diànyǐng.', 'Ieri non ho guardato un film.', 'Yesterday I did not watch a movie.', [['bù', '不'], ['méi', '没'], ['ma', '吗'], ['shì', '是']], 1, 'Per azioni non avvenute nel passato (zuótiān) si usa méi (没).', 'Use méi (没) to negate completed past actions.'],
  ['st_s10', 'Wǒ', 'shuō yìdiǎnr Hànyǔ.', '我会说一点儿汉语。', 'Wǒ huì shuō yìdiǎnr Hànyǔ.', 'So parlare un po’ di cinese.', 'I can speak a little Chinese.', [['huì', '会'], ['zài', '在'], ['shì', '是'], ['yǒu', '有']], 0, 'huì (会) esprime un’abilità appresa (saper fare qualcosa).', 'huì (会) expresses a learned skill.'],
  ['st_s11', 'Wǒmen qù chīfàn', '!', '我们去吃饭吧！', 'Wǒmen qù chīfàn ba!', 'Andiamo a mangiare, dai!', 'Let us go eat!', [['ma', '吗'], ['de', '的'], ['ba', '吧'], ['ne', '呢']], 2, 'ba (吧) a fine frase esprime una proposta amichevole.', 'ba (吧) softens a suggestion (“let’s...”).'],
  ['st_s12', 'Tā mǎi', 'sān běn xīn shū.', '他买了三本新书。', 'Tā mǎi le sān běn xīn shū.', 'Ha comprato tre libri nuovi.', 'He bought three new books.', [['ma', '吗'], ['le', '了'], ['ne', '呢'], ['zài', '在']], 1, 'Verbo + le (了) indica che l’azione è stata completata.', 'Verb + le (了) marks a completed action.'],
  ['st_s13', 'Zhège bēizi', 'qián?', '这个杯子多少钱？', 'Zhège bēizi duōshao qián?', 'Quanto costa questa tazza?', 'How much is this cup?', [['shénme', '什么'], ['duōshao', '多少'], ['shéi', '谁'], ['nǎr', '哪儿']], 1, 'Per chiedere il prezzo si usa sempre duōshao qián (多少钱).', 'Always ask prices with duōshao qián.'],
  ['st_s14', 'Nǐ jiā yǒu', 'kǒu rén?', '你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Quante persone ci sono nella tua famiglia?', 'How many people are in your family?', [['jǐ', '几'], ['shéi', '谁'], ['zěnme', '怎么'], ['shénme', '什么']], 0, 'jǐ (几) chiede un piccolo numero (<10) ed esige il classificatore (kǒu).', 'jǐ (几) asks for small counts and takes a classifier.'],
  ['st_s15', 'Wǒ', 'qù shāngdiàn mǎi shuǐguǒ.', '我想去商店买水果。', 'Wǒ xiǎng qù shāngdiàn mǎi shuǐguǒ.', 'Vorrei andare al negozio a comprare frutta.', 'I want to go buy fruit at the shop.', [['xiǎng', '想'], ['shì', '是'], ['yǒu', '有'], ['hěn', '很']], 0, 'xiǎng + Verbo indica un desiderio o un’intenzione (“vorrei”).', 'xiǎng + Verb expresses a wish or intention.'],
  ['st_s16', 'Nǐ', 'qù Běijīng? Zuò fēijī ma?', '你怎么去北京？坐飞机吗？', 'Nǐ zěnme qù Běijīng? Zuò fēijī ma?', 'Come vai a Pechino? In aereo?', 'How do you go to Beijing? By plane?', [['shénme', '什么'], ['shéi', '谁'], ['zěnme', '怎么'], ['nǎr', '哪儿']], 2, 'zěnme + Verbo chiede il modo o il mezzo (“come?”).', 'zěnme + Verb asks “how / by what means?”.'],
  ['st_s17', 'Xiànzài xià yǔ', ', wǒmen bù chūqù.', '现在下雨了，我们不出去。', 'Xiànzài xià yǔ le, wǒmen bù chūqù.', 'Adesso ha iniziato a piovere, non usciamo.', 'It started raining now, we are not going out.', [['le', '了'], ['de', '的'], ['ma', '吗'], ['ne', '呢']], 0, 'le (了) a fine frase segnala un cambiamento di situazione.', 'Sentence-final le (了) signals a change of state.'],
  ['st_s18', 'Tā jiào', 'míngzi?', '他叫什么名字？', 'Tā jiào shénme míngzi?', 'Come si chiama lui?', 'What is his name?', [['shéi', '谁'], ['shénme', '什么'], ['nǎr', '哪儿'], ['jǐ', '几']], 1, 'jiào shénme míngzi è la formula fissa per chiedere il nome.', 'jiào shénme míngzi is the standard way to ask a name.'],
  ['st_s19', 'Wǒmen', 'shì xuésheng.', '我们都是学生。', 'Wǒmen dōu shì xuésheng.', 'Siamo tutti studenti.', 'We are all students.', [['dōu', '都'], ['hěn', '很'], ['le', '了'], ['ba', '吧']], 0, 'dōu (都, tutti) si mette SEMPRE prima del verbo, mai prima del soggetto.', 'dōu (all) always goes right before the verb.'],
  ['st_s20', 'Māo zài zhuōzi', '.', '猫在桌子下面。', 'Māo zài zhuōzi xiàmian.', 'Il gatto è sotto il tavolo.', 'The cat is under the table.', [['xiàmian', '下面'], ['míngtiān', '明天'], ['zěnme', '怎么'], ['hěn', '很']], 0, 'In cinese la posizione (xiàmian = sotto) va DOPO il nome (zhuōzi).', 'Location words (xiàmian) follow the noun in Chinese.'],
  ['st_s21', 'Wǒ', 'hē yì bēi rè chá.', '我要喝一杯热茶。', 'Wǒ yào hē yì bēi rè chá.', 'Voglio bere una tazza di tè caldo.', 'I want to drink a cup of hot tea.', [['yào', '要'], ['shì', '是'], ['zài', '在'], ['de', '的']], 0, 'yào + Verbo esprime volontà decisa o ordinazione.', 'yào + Verb states a clear want or order.'],
  ['st_s22', 'Nàge rén shì', '?', '那个人是谁？', 'Nàge rén shì shéi?', 'Chi è quella persona?', 'Who is that person?', [['shénme', '什么'], ['shéi', '谁'], ['duōshao', '多少'], ['jǐ', '几']], 1, 'shéi (谁) significa “chi” e resta nella stessa posizione della risposta.', 'shéi (谁) means “who” and stays in-situ.'],
  ['st_s23', 'Jīntiān tiānqì', 'rè le!', '今天天气太热了！', 'Jīntiān tiānqì tài rè le!', 'Oggi il tempo è troppo caldo!', 'Today the weather is too hot!', [['tài', '太'], ['bù', '不'], ['méi', '没'], ['dōu', '都']], 0, 'La coppia fissa tài + Aggettivo + le significa “troppo…!”.', 'tài + Adjective + le means “too / overly...!”.'],
  ['st_s24', 'Wǒ mèimei jīnnián bā', '.', '我妹妹今年八岁。', 'Wǒ mèimei jīnnián bā suì.', 'Mia sorella minore quest’anno ha 8 anni.', 'My younger sister is 8 years old this year.', [['gè', '个'], ['kuài', '块'], ['suì', '岁'], ['běn', '本']], 2, 'Per l’età si usa direttamente Numero + suì (岁), senza shì!', 'State age with Number + suì (岁), no shì needed.'],
];

const SYNTAX_ORDER_SEEDS: [
  string,
  [string, string][],
  string,
  string,
  string,
  string,
  string,
  string
][] = [
  ['st_o01', [['Wǒ', '我'], ['míngtiān', '明天'], ['qù', '去'], ['xuéxiào', '学校']], '我明天去学校。', 'Wǒ míngtiān qù xuéxiào.', 'Domani vado a scuola.', 'Tomorrow I go to school.', 'Soggetto + Tempo + Verbo + Luogo', 'Subject + Time + Verb + Place'],
  ['st_o02', [['Tā', '他'], ['zài jiā', '在家'], ['kàn', '看'], ['diànshì', '电视']], '他在家看电视。', 'Tā zài jiā kàn diànshì.', 'Lui guarda la TV a casa.', 'He watches TV at home.', 'Soggetto + Luogo (zài) + Verbo + Oggetto', 'Subject + Place (zài) + Verb + Object'],
  ['st_o03', [['Wǒ', '我'], ['hěn', '很'], ['xǐhuan', '喜欢'], ['hē chá', '喝茶']], '我很喜欢喝茶。', 'Wǒ hěn xǐhuan hē chá.', 'Mi piace molto bere il tè.', 'I really like drinking tea.', 'Soggetto + hěn + Verbo psicologico + Azione', 'Subject + hěn + Verb + Action'],
  ['st_o04', [['Māma', '妈妈'], ['bā diǎn', '八点'], ['qù', '去'], ['yīyuàn', '医院']], '妈妈八点去医院。', 'Māma bā diǎn qù yīyuàn.', 'La mamma va in ospedale alle otto.', 'Mom goes to the hospital at eight.', 'Soggetto + Ora + Verbo + Destinazione', 'Subject + Time + Verb + Destination'],
  ['st_o05', [['Wǒmen', '我们'], ['dōu', '都'], ['shì', '是'], ['xuésheng', '学生']], '我们都是学生。', 'Wǒmen dōu shì xuésheng.', 'Siamo tutti studenti.', 'We are all students.', 'Soggetto + dōu + shì + Nome', 'Subject + dōu + shì + Noun'],
  ['st_o06', [['Bàba', '爸爸'], ['zuò fēijī', '坐飞机'], ['qù', '去'], ['Běijīng', '北京']], '爸爸坐飞机去北京。', 'Bàba zuò fēijī qù Běijīng.', 'Papà va a Pechino in aereo.', 'Dad goes to Beijing by plane.', 'Soggetto + Mezzo (zuò...) + qù + Luogo', 'Subject + Transport + qù + Place'],
  ['st_o07', [['Wǒ', '我'], ['xiǎng', '想'], ['mǎi', '买'], ['liǎng běn shū', '两本书']], '我想买两本书。', 'Wǒ xiǎng mǎi liǎng běn shū.', 'Vorrei comprare due libri.', 'I want to buy two books.', 'Soggetto + xiǎng + Verbo + Quantità + Nome', 'Subject + xiǎng + Verb + Qty + Noun'],
  ['st_o08', [['Jīntiān', '今天'], ['de tiānqì', '的天气'], ['hěn', '很'], ['lěng', '冷']], '今天的天气很冷。', 'Jīntiān de tiānqì hěn lěng.', 'Il tempo di oggi è molto freddo.', 'Today’s weather is very cold.', 'Modificatore + Nome + hěn + Aggettivo', 'Modifier + Noun + hěn + Adjective'],
  ['st_o09', [['Tā', '她'], ['huì', '会'], ['zuò', '做'], ['Zhōngguó cài', '中国菜']], '她会做中国菜。', 'Tā huì zuò Zhōngguó cài.', 'Lei sa cucinare piatti cinesi.', 'She can cook Chinese food.', 'Soggetto + huì + Verbo + Oggetto', 'Subject + huì + Verb + Object'],
  ['st_o10', [['Nǐ', '你'], ['shénme shíhou', '什么时候'], ['huí', '回'], ['jiā', '家']], '你什么时候回家？', 'Nǐ shénme shíhou huí jiā?', 'Quando torni a casa?', 'When do you go home?', 'Soggetto + Quando + Verbo + Oggetto', 'Subject + When + Verb + Object'],
  ['st_o11', [['Wǒ', '我'], ['zuótiān', '昨天'], ['mǎi le', '买了'], ['píngguǒ', '苹果']], '我昨天买了苹果。', 'Wǒ zuótiān mǎi le píngguǒ.', 'Ieri ho comprato delle mele.', 'Yesterday I bought apples.', 'Soggetto + Tempo passato + Verbo+le + Oggetto', 'Subject + Past Time + Verb+le + Object'],
  ['st_o12', [['Xiǎo māo', '小猫'], ['zài', '在'], ['yǐzi', '椅子'], ['shàngmian', '上面']], '小猫在椅子上面。', 'Xiǎo māo zài yǐzi shàngmian.', 'Il gattino è sopra la sedia.', 'The kitten is on top of the chair.', 'Soggetto + zài + Oggetto + Posizione', 'Subject + zài + Object + Position'],
  ['st_o13', [['Wǒ', '我'], ['méiyǒu', '没有'], ['Zhōngguó', '中国'], ['péngyou', '朋友']], '我没有中国朋友。', 'Wǒ méiyǒu Zhōngguó péngyou.', 'Non ho amici cinesi.', 'I do not have Chinese friends.', 'Soggetto + méiyǒu + Attributo + Nome', 'Subject + méiyǒu + Modifier + Noun'],
  ['st_o14', [['Zhège', '这个'], ['píngguǒ', '苹果'], ['duōshao', '多少'], ['qián', '钱']], '这个苹果多少钱？', 'Zhège píngguǒ duōshao qián?', 'Quanto costa questa mela?', 'How much is this apple?', 'Dimostrativo + Nome + duōshao + qián', 'Demonstrative + Noun + duōshao + qián'],
  ['st_o15', [['Lǎoshī', '老师'], ['xiànzài', '现在'], ['zài xuéxiào', '在学校'], ['shàngkè', '上课']], '老师现在在学校上课。', 'Lǎoshī xiànzài zài xuéxiào shàngkè.', 'L’insegnante ora fa lezione a scuola.', 'The teacher is teaching at school now.', 'Soggetto + Tempo + Luogo + Verbo', 'Subject + Time + Place + Verb'],
  ['st_o16', [['Wǒmen', '我们'], ['zhōngwǔ', '中午'], ['qù fànguǎn', '去饭馆'], ['chīfàn', '吃饭']], '我们中午去饭馆吃饭。', 'Wǒmen zhōngwǔ qù fànguǎn chīfàn.', 'A mezzogiorno andiamo al ristorante a mangiare.', 'At noon we go to the restaurant to eat.', 'Soggetto + Tempo + qù+Luogo + Azione', 'Subject + Time + qù+Place + Action'],
  ['st_o17', [['Nǐ', '你'], ['rènshi', '认识'], ['nàge', '那个'], ['yīshēng ma', '医生吗']], '你认识那个医生吗？', 'Nǐ rènshi nàge yīshēng ma?', 'Conosci quel dottore?', 'Do you know that doctor?', 'Soggetto + Verbo + Dimostrativo + Nome + ma', 'Subject + Verb + Demonstrative + Noun + ma'],
  ['st_o18', [['Wǒ', '我'], ['xiàwǔ', '下午'], ['qù shāngdiàn', '去商店'], ['mǎi yīfu', '买衣服']], '我下午去商店买衣服。', 'Wǒ xiàwǔ qù shāngdiàn mǎi yīfu.', 'Nel pomeriggio vado al negozio a comprare vestiti.', 'In the afternoon I go to the shop to buy clothes.', 'Soggetto + Tempo + Luogo + Scopo', 'Subject + Time + Place + Purpose'],
  ['st_o19', [['Zhè', '这'], ['bú shì', '不是'], ['wǒ de', '我的'], ['diànnǎo', '电脑']], '这不是我的电脑。', 'Zhè bú shì wǒ de diànnǎo.', 'Questo non è il mio computer.', 'This is not my computer.', 'Soggetto + bú shì + Possessivo + Nome', 'Subject + bú shì + Possessive + Noun'],
  ['st_o20', [['Tā', '他'], ['měitiān', '每天'], ['qī diǎn', '七点'], ['qǐchuáng', '起床']], '他每天七点起床。', 'Tā měitiān qī diǎn qǐchuáng.', 'Lui si alza ogni giorno alle sette.', 'He gets up at seven every day.', 'Soggetto + Tempo grande + Ora + Verbo', 'Subject + Big Time + Clock + Verb'],
  ['st_o21', [['Wǒ', '我'], ['bù', '不'], ['hē', '喝'], ['lěng shuǐ', '冷水']], '我不喝冷水。', 'Wǒ bù hē lěng shuǐ.', 'Non bevo acqua fredda.', 'I do not drink cold water.', 'Soggetto + bù + Verbo + Aggettivo+Nome', 'Subject + bù + Verb + Adj+Noun'],
  ['st_o22', [['Zhuōzi shang', '桌子上'], ['yǒu', '有'], ['yì bēi', '一杯'], ['rè chá', '热茶']], '桌子上有一杯热茶。', 'Zhuōzi shang yǒu yì bēi rè chá.', 'Sul tavolo c’è una tazza di tè caldo.', 'There is a cup of hot tea on the table.', 'Luogo + yǒu (c’è) + Quantità + Nome', 'Place + yǒu (there is) + Qty + Noun'],
  ['st_o23', [['Nǐ', '你'], ['néng', '能'], ['gěi wǒ', '给我'], ['dǎ diànhuà ma', '打电话吗']], '你能给我打电话吗？', 'Nǐ néng gěi wǒ dǎ diànhuà ma?', 'Puoi telefonarmi?', 'Can you call me?', 'Soggetto + néng + gěi+Persona + Verbo + ma', 'Subject + néng + gěi+Person + Verb + ma'],
  ['st_o24', [['Wǒ', '我'], ['zuótiān', '昨天'], ['méi qù', '没去'], ['kàn diànyǐng', '看电影']], '我昨天没去看电影。', 'Wǒ zuótiān méi qù kàn diànyǐng.', 'Ieri non sono andato al cinema.', 'Yesterday I did not go see a movie.', 'Soggetto + Tempo passato + méi + Azione', 'Subject + Past Time + méi + Action'],
];

export const SYNTAX_TRAIN_SLOTS: SyntaxSlotItem[] = SYNTAX_SLOT_SEEDS.map(
  ([id, beforePy, afterPy, fullZh, fullPy, meaningIt, meaningEn, opts, correctIndex, ruleIt, ruleEn]) => ({
    id,
    kind: 'slot',
    beforePy,
    afterPy,
    fullZh,
    fullPy,
    meaningIt,
    meaningEn,
    options: opts.map(([py, zh]) => ({ py, zh })),
    correctIndex,
    ruleIt,
    ruleEn,
  })
);

export const SYNTAX_TRAIN_ORDERS: SyntaxOrderItem[] = SYNTAX_ORDER_SEEDS.map(
  ([id, toks, fullZh, fullPy, meaningIt, meaningEn, patternIt, patternEn]) => ({
    id,
    kind: 'order',
    tokens: toks.map(([py, zh]) => ({ py, zh })),
    fullZh,
    fullPy,
    meaningIt,
    meaningEn,
    patternIt,
    patternEn,
  })
);

// ============================================================================
// GAME 5: CASSA & CLASSIFICATORI SPRINT — PROCEDURAL NUMBERS/CLOCKS/PRICES + 28 CLASSIFIERS
// ============================================================================

const DIGITS_ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DIGITS_PY = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];

export function numberToChinese(n: number): { zh: string; py: string } {
  if (n < 0 || n > 99) return { zh: String(n), py: String(n) };
  if (n <= 9) return { zh: DIGITS_ZH[n], py: DIGITS_PY[n] };
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (tens === 1) {
    if (ones === 0) return { zh: '十', py: 'shí' };
    return { zh: `十${DIGITS_ZH[ones]}`, py: `shí${DIGITS_PY[ones]}` };
  }
  if (ones === 0) {
    return { zh: `${DIGITS_ZH[tens]}十`, py: `${DIGITS_PY[tens]}shí` };
  }
  return {
    zh: `${DIGITS_ZH[tens]}十${DIGITS_ZH[ones]}`,
    py: `${DIGITS_PY[tens]}shí${DIGITS_PY[ones]}`,
  };
}

export interface CashRegisterChallenge {
  id: string;
  subKind: 'number' | 'price';
  promptPy: string;
  promptZh: string;
  hintIt: string;
  hintEn: string;
  /** Expected string user enters on keypad, e.g. "47" or "18.5" */
  expectedInput: string;
  displayAnswer: string;
}

export interface ClockSprintChallenge {
  id: string;
  hour: number; // 1..12
  minute: number; // 0..55 step 5
  promptPy: string;
  promptZh: string;
  options: { hour: number; minute: number; label: string }[];
  correctIndex: number;
  ruleIt: string;
  ruleEn: string;
}

export interface ClassifierSprintChallenge {
  id: string;
  qtyPy: string;
  qtyZh: string;
  nounPy: string;
  nounZh: string;
  meaningIt: string;
  meaningEn: string;
  correctClassifier: { py: string; zh: string };
  options: { py: string; zh: string }[];
  correctIndex: number;
  ruleIt: string;
  ruleEn: string;
}

let proceduralCounter = 1;

export function generateCashRegisterChallenge(
  prevExpected?: string
): CashRegisterChallenge {
  proceduralCounter += 1;
  const isPrice = Math.random() < 0.55;

  if (!isPrice) {
    let n = 11 + Math.floor(Math.random() * 88);
    if (String(n) === prevExpected) n = ((n + 13) % 88) + 11;
    const conv = numberToChinese(n);
    return {
      id: `cash_num_${proceduralCounter}_${n}`,
      subKind: 'number',
      promptPy: conv.py,
      promptZh: conv.zh,
      hintIt: 'Digita il numero esatto (1–99)',
      hintEn: 'Enter the exact number (1–99)',
      expectedInput: String(n),
      displayAnswer: String(n),
    };
  }

  // Price in kuài (and optional .5 máo for realistic shop prices)
  const useHalf = Math.random() < 0.4;
  let yuan = 2 + Math.floor(Math.random() * 87);
  if (String(yuan) === prevExpected || `${yuan}.5` === prevExpected) {
    yuan = ((yuan + 17) % 85) + 3;
  }

  const yuanConv =
    yuan === 2 ? { zh: '两', py: 'liǎng' } : numberToChinese(yuan);

  if (useHalf) {
    const expected = `${yuan}.5`;
    return {
      id: `cash_price_${proceduralCounter}_${expected}`,
      subKind: 'price',
      promptPy: `${yuanConv.py} kuài wǔ`,
      promptZh: `${yuanConv.zh}块五`,
      hintIt: 'Prezzo in RMB: kuài = intero, wǔ (máo) = .5',
      hintEn: 'RMB price: kuài = whole, wǔ (máo) = .5',
      expectedInput: expected,
      displayAnswer: `¥${yuan}.5`,
    };
  }

  return {
    id: `cash_price_${proceduralCounter}_${yuan}`,
    subKind: 'price',
    promptPy: `${yuanConv.py} kuài qián`,
    promptZh: `${yuanConv.zh}块钱`,
    hintIt: 'Prezzo in RMB (digita le cifre in kuài)',
    hintEn: 'RMB price (enter the kuài amount)',
    expectedInput: String(yuan),
    displayAnswer: `¥${yuan}`,
  };
}

function formatClockLabel(h: number, m: number): string {
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateClockSprintChallenge(
  prevLabel?: string
): ClockSprintChallenge {
  proceduralCounter += 1;
  const minuteTemplates = [0, 5, 10, 15, 20, 30, 40, 45, 50, 55];
  let hour = 1 + Math.floor(Math.random() * 12);
  let minute = minuteTemplates[Math.floor(Math.random() * minuteTemplates.length)];

  if (formatClockLabel(hour, minute) === prevLabel) {
    hour = (hour % 12) + 1;
  }

  const hourWord = hour === 2 ? { zh: '两', py: 'liǎng' } : numberToChinese(hour);
  let promptPy = '';
  let promptZh = '';
  let ruleIt = '';
  let ruleEn = '';

  if (minute === 0) {
    promptPy = `${hourWord.py} diǎn`;
    promptZh = `${hourWord.zh}点`;
    ruleIt = hour === 2 ? 'Per le 2:00 si dice sempre liǎng diǎn (两点), mai èr diǎn!' : 'Ora esatta: Numero + diǎn (点).';
    ruleEn = hour === 2 ? '2:00 is always liǎng diǎn (两点), never èr diǎn!' : 'On the hour: Number + diǎn (点).';
  } else if (minute === 30) {
    promptPy = `${hourWord.py} diǎn bàn`;
    promptZh = `${hourWord.zh}点半`;
    ruleIt = 'bàn (半) significa “e mezza” (:30).';
    ruleEn = 'bàn (半) means “half past” (:30).';
  } else if (minute === 15) {
    promptPy = `${hourWord.py} diǎn yí kè`;
    promptZh = `${hourWord.zh}点一刻`;
    ruleIt = 'yí kè (一刻) = un quarto d’ora (:15).';
    ruleEn = 'yí kè (一刻) = a quarter past (:15).';
  } else if (minute === 45) {
    const nextH = (hour % 12) + 1;
    const nextWord = nextH === 2 ? { zh: '两', py: 'liǎng' } : numberToChinese(nextH);
    if (Math.random() < 0.5) {
      promptPy = `chà yí kè ${nextWord.py} diǎn`;
      promptZh = `差一刻${nextWord.zh}点`;
      ruleIt = `chà yí kè ${nextWord.py} diǎn = mancano 15 min alle ${nextH}:00 → ${formatClockLabel(hour, 45)}.`;
      ruleEn = `chà yí kè ${nextWord.py} diǎn = 15 min to ${nextH}:00 → ${formatClockLabel(hour, 45)}.`;
    } else {
      promptPy = `${hourWord.py} diǎn sān kè`;
      promptZh = `${hourWord.zh}点三刻`;
      ruleIt = 'sān kè (三刻) = tre quarti d’ora (:45).';
      ruleEn = 'sān kè (三刻) = three quarters (:45).';
    }
  } else if (minute === 55) {
    const nextH = (hour % 12) + 1;
    const nextWord = nextH === 2 ? { zh: '两', py: 'liǎng' } : numberToChinese(nextH);
    promptPy = `chà wǔ fēn ${nextWord.py} diǎn`;
    promptZh = `差五分${nextWord.zh}点`;
    ruleIt = `chà wǔ fēn = mancano 5 minuti alle ${nextH}:00 → ${formatClockLabel(hour, 55)}.`;
    ruleEn = `chà wǔ fēn = 5 minutes to ${nextH}:00 → ${formatClockLabel(hour, 55)}.`;
  } else if (minute === 5) {
    promptPy = `${hourWord.py} diǎn líng wǔ fēn`;
    promptZh = `${hourWord.zh}点零五分`;
    ruleIt = 'Sotto i 10 minuti si inserisce líng (零): :05 = líng wǔ fēn.';
    ruleEn = 'Under 10 minutes, insert líng (零): :05 = líng wǔ fēn.';
  } else {
    const minConv = numberToChinese(minute);
    promptPy = `${hourWord.py} diǎn ${minConv.py} fēn`;
    promptZh = `${hourWord.zh}点${minConv.zh}分`;
    ruleIt = 'Struttura standard: Ore + diǎn (点) + Minuti + fēn (分).';
    ruleEn = 'Standard structure: Hour + diǎn (点) + Minutes + fēn (分).';
  }

  const target = { hour, minute, label: formatClockLabel(hour, minute) };
  const candidateDistractors: { hour: number; minute: number; label: string }[] = [];
  const usedLabels = new Set<string>([target.label]);

  const tweaks: [number, number][] = [
    [(hour % 12) + 1, minute],
    [hour === 1 ? 12 : hour - 1, minute],
    [hour, (minute + 15) % 60],
    [hour, (minute + 30) % 60],
    [(hour % 12) + 1, (minute + 45) % 60],
  ];
  for (const [dh, dm] of shuffleCopy(tweaks)) {
    if (candidateDistractors.length >= 3) break;
    const lbl = formatClockLabel(dh, dm);
    if (usedLabels.has(lbl)) continue;
    usedLabels.add(lbl);
    candidateDistractors.push({ hour: dh, minute: dm, label: lbl });
  }

  const options = shuffleCopy([target, ...candidateDistractors]);
  return {
    id: `clk_${proceduralCounter}_${target.label}`,
    hour,
    minute,
    promptPy,
    promptZh,
    options,
    correctIndex: options.findIndex((o) => o.label === target.label),
    ruleIt,
    ruleEn,
  };
}

const CLASSIFIER_SEEDS: [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  [string, string],
  [string, string][],
  string,
  string
][] = [
  ['cl_01', 'yì', '一', 'shū', '书', 'un libro', 'one book', ['běn', '本'], [['gè', '个'], ['bēi', '杯'], ['zhī', '只']], 'běn (本) si usa per libri, quaderni e dizionari rilegati.', 'běn (本) is for bound books & notebooks.'],
  ['cl_02', 'liǎng', '两', 'rè chá', '热茶', 'due tazze di tè caldo', 'two cups of hot tea', ['bēi', '杯'], [['běn', '本'], ['gè', '个'], ['kuài', '块']], 'bēi (杯) si usa per tazze e bicchieri di bevande.', 'bēi (杯) is for cups & glasses of drinks.'],
  ['cl_03', 'sān', '三', 'píngguǒ', '苹果', 'tre mele', 'three apples', ['gè', '个'], [['běn', '本'], ['zhī', '只'], ['bēi', '杯']], 'gè (个) è il classificatore jolly per frutti, persone e molti oggetti.', 'gè (个) is the general classifier for fruits & people.'],
  ['cl_04', 'yì', '一', 'xiǎo māo', '小猫', 'un gattino', 'one kitten', ['zhī', '只'], [['gè', '个'], ['běn', '本'], ['zhāng', '张']], 'zhī (只) si usa per piccoli animali come gatti, cani e uccelli.', 'zhī (只) is used for small animals like cats & dogs.'],
  ['cl_05', 'liǎng', '两', 'xiǎo gǒu', '小狗', 'due cagnolini', 'two puppies', ['zhī', '只'], [['bēi', '杯'], ['jiàn', '件'], ['běn', '本']], 'zhī (只) accompagna cani, gatti e animali domestici.', 'zhī (只) accompanies dogs, cats, and pets.'],
  ['cl_06', 'yí', '一', 'yīfu', '衣服', 'un capo di vestiario', 'one piece of clothing', ['jiàn', '件'], [['běn', '本'], ['zhāng', '张'], ['bēi', '杯']], 'jiàn (件) si usa per maglie, giacche, camicie e vestiti.', 'jiàn (件) is for tops, coats, and clothes.'],
  ['cl_07', 'yì', '一', 'zhuōzi', '桌子', 'un tavolo', 'one table', ['zhāng', '张'], [['běn', '本'], ['zhī', '只'], ['jiàn', '件']], 'zhāng (张) si usa per oggetti con superficie piatta (tavoli, biglietti, fogli).', 'zhāng (张) is for flat surfaces (tables, tickets, sheets).'],
  ['cl_08', 'wǔ', '五', 'rén (famiglia)', '人（家人）', 'cinque membri della famiglia', 'five family members', ['kǒu', '口'], [['běn', '本'], ['zhī', '只'], ['bēi', '杯']], 'kǒu (口, bocca) conta i membri della famiglia: wǔ kǒu rén.', 'kǒu (口) counts family members: wǔ kǒu rén.'],
  ['cl_09', 'yì', '一', 'kāfēi', '咖啡', 'una tazza di caffè', 'one cup of coffee', ['bēi', '杯'], [['gè', '个'], ['jiàn', '件'], ['zhāng', '张']], 'bēi (杯) per tutte le bevande in tazza o bicchiere.', 'bēi (杯) for all drinks in a cup or glass.'],
  ['cl_10', 'liǎng', '两', 'Hànyǔ cídiǎn', '汉语词典', 'due dizionari di cinese', 'two Chinese dictionaries', ['běn', '本'], [['gè', '个'], ['zhāng', '张'], ['jiàn', '件']], 'I dizionari rilegati usano sempre běn (本).', 'Bound dictionaries always take běn (本).'],
  ['cl_11', 'sì', '四', 'xuésheng', '学生', 'quattro studenti', 'four students', ['gè', '个'], [['zhī', '只'], ['běn', '本'], ['bēi', '杯']], 'gè (个) (o il cortese wèi 位) si usa per le persone.', 'gè (个) (or polite wèi 位) is used for people.'],
  ['cl_12', 'yì', '一', 'niúnǎi', '牛奶', 'un bicchiere di latte', 'one glass of milk', ['bēi', '杯'], [['zhī', '只'], ['běn', '本'], ['zhāng', '张']], 'Latte in bicchiere = yì bēi niúnǎi.', 'A glass of milk = yì bēi niúnǎi.'],
  ['cl_13', 'shí', '十', 'qián', '钱', 'dieci yuan (RMB)', 'ten yuan (RMB)', ['kuài', '块'], [['gè', '个'], ['suì', '岁'], ['běn', '本']], 'kuài (块) è l’unità parlata per gli yuan cinesi.', 'kuài (块) is the spoken unit for Chinese yuan.'],
  ['cl_14', 'liù', '六', '(età del bambino)', '（年龄）', 'sei anni di età', 'six years old', ['suì', '岁'], [['kuài', '块'], ['gè', '个'], ['diǎn', '点']], 'suì (岁) esprime gli anni di età senza bisogno di altro.', 'suì (岁) states years of age.'],
  ['cl_15', 'yì', '一', 'diànyǐngpiào', '电影票', 'un biglietto del cinema', 'one movie ticket', ['zhāng', '张'], [['běn', '本'], ['bēi', '杯'], ['zhī', '只']], 'I biglietti e le foto sono fogli piatti → zhāng (张).', 'Tickets and photos are flat sheets → zhāng (张).'],
  ['cl_16', 'yì', '一', 'yǐzi', '椅子', 'una sedia', 'one chair', ['bǎ', '把'], [['běn', '本'], ['bēi', '杯'], ['zhī', '只']], 'bǎ (把) si usa per oggetti con manico o schienale da afferrare (sedie, ombrelli).', 'bǎ (把) is for chairs, umbrellas, and items with handles.'],
  ['cl_17', 'sān', '三', 'lǎoshī (cortese)', '老师（礼貌）', 'tre insegnanti (forma cortese)', 'three teachers (polite)', ['wèi', '位'], [['zhī', '只'], ['běn', '本'], ['bēi', '杯']], 'wèi (位) è il classificatore rispettoso per insegnanti, ospiti e medici.', 'wèi (位) is the polite classifier for teachers and guests.'],
  ['cl_18', 'liǎng', '两', 'mǐfàn', '米饭', 'due ciotole di riso', 'two bowls of rice', ['wǎn', '碗'], [['bēi', '杯'], ['běn', '本'], ['zhāng', '张']], 'wǎn (碗) significa ciotola (riso, zuppa, noodles).', 'wǎn (碗) means bowl (rice, soup, noodles).'],
  ['cl_19', 'yí', '一', 'péngyou', '朋友', 'un amico', 'one friend', ['gè', '个'], [['zhī', '只'], ['běn', '本'], ['jiàn', '件']], 'yí gè péngyou: gè è il classificatore standard per gli amici.', 'yí gè péngyou: gè is standard for friends.'],
  ['cl_20', 'yì', '一', 'rè shuǐ', '热水', 'un bicchiere d’acqua calda', 'a glass of hot water', ['bēi', '杯'], [['wǎn', '碗'], ['zhāng', '张'], ['jiàn', '件']], 'bēi (杯) per l’acqua calda o fredda in bicchiere/tazza.', 'bēi (杯) for hot or cold water in a cup.'],
  ['cl_21', 'sān', '三', 'zhàopiàn', '照片', 'tre fotografie', 'three photos', ['zhāng', '张'], [['běn', '本'], ['zhī', '只'], ['bēi', '杯']], 'Le fotografie sono piatte → zhāng (张).', 'Photos are flat → zhāng (张).'],
  ['cl_22', 'liǎng', '两', 'xīn yīfu', '新衣服', 'due vestiti nuovi', 'two new clothes', ['jiàn', '件'], [['zhāng', '张'], ['wǎn', '碗'], ['běn', '本']], 'Vestiti e maglie usano sempre jiàn (件).', 'Clothes and shirts always use jiàn (件).'],
  ['cl_23', 'yì', '一', 'miàntiáo', '面条', 'una ciotola di noodles', 'a bowl of noodles', ['wǎn', '碗'], [['bēi', '杯'], ['zhāng', '张'], ['jiàn', '件']], 'I noodles si servono in ciotola → wǎn (碗).', 'Noodles are served in a bowl → wǎn (碗).'],
  ['cl_24', 'yì', '一', 'báimāo', '白猫', 'un gatto bianco', 'a white cat', ['zhī', '只'], [['wèi', '位'], ['běn', '本'], ['bēi', '杯']], 'Animali piccoli come i gatti usano zhī (只).', 'Small animals like cats use zhī (只).'],
  ['cl_25', 'sì', '四', 'bēizi', '杯子', 'quattro tazze (l’oggetto)', 'four cups (the object)', ['gè', '个'], [['běn', '本'], ['zhī', '只'], ['jiàn', '件']], 'Quando conti l’oggetto “tazza” (bēizi) usi gè: sì gè bēizi!', 'When counting cups as objects, use gè: sì gè bēizi!'],
  ['cl_26', 'liǎng', '两', 'yīshēng (cortese)', '医生（礼貌）', 'due medici (forma cortese)', 'two doctors (polite)', ['wèi', '位'], [['zhī', '只'], ['bēi', '杯'], ['zhāng', '张']], 'Con medici e figure rispettate si usa wèi (位).', 'Use polite wèi (位) for doctors and elders.'],
  ['cl_27', 'yì', '一', 'yǔsǎn', '雨伞', 'un ombrello', 'one umbrella', ['bǎ', '把'], [['běn', '本'], ['bēi', '杯'], ['zhāng', '张']], 'Gli ombrelli hanno il manico → bǎ (把).', 'Umbrellas have handles → bǎ (把).'],
  ['cl_28', 'sān', '三', 'kèběn', '课本', 'tre libri di testo', 'three textbooks', ['běn', '本'], [['zhāng', '张'], ['bēi', '杯'], ['zhī', '只']], 'kèběn contiene già běn: il classificatore è běn (本).', 'Textbooks take běn (本).'],
];

export const CLASSIFIER_SPRINT_BANK: ClassifierSprintChallenge[] = CLASSIFIER_SEEDS.map(
  ([id, qtyPy, qtyZh, nounPy, nounZh, meaningIt, meaningEn, correctPair, distPairs, ruleIt, ruleEn]) => {
    const correctClassifier = { py: correctPair[0], zh: correctPair[1] };
    const options = shuffleCopy([
      correctClassifier,
      ...distPairs.map(([py, zh]) => ({ py, zh })),
    ]);
    return {
      id,
      qtyPy,
      qtyZh,
      nounPy,
      nounZh,
      meaningIt,
      meaningEn,
      correctClassifier,
      options,
      correctIndex: options.findIndex((o) => o.py === correctClassifier.py),
      ruleIt,
      ruleEn,
    };
  }
);
