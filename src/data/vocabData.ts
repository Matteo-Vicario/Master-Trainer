import type { VocabCategoryKey, VocabItem } from '../types';
import { HSK1_VOCAB_PART_1, type Hsk1Tuple } from './hsk1VocabPart1';
import { HSK1_VOCAB_PART_2 } from './hsk1VocabPart2';
import { HSK2_VOCAB } from './hsk2VocabData';
import { HSK3_VOCAB, HSK3_EXTRA_TOKEN_PINYIN } from './hsk3VocabData';

export const CATEGORIES: { key: VocabCategoryKey; label: string }[] = [
  { key: 'all', label: 'Tutte le categorie' },
  { key: 'verbs', label: '1. Verbi e Modali' },
  { key: 'time', label: '2. Tempo, Ore e Giorni' },
  { key: 'places', label: '3. Luoghi e Posizioni' },
  { key: 'pronouns', label: '4. Domande, Dimostrativi e Pronomi' },
  { key: 'people', label: '5. Famiglia, Persone e Professioni' },
  { key: 'objects', label: '6. Cibo, Oggetti e Animali' },
  { key: 'adjectives', label: '7. Aggettivi' },
  { key: 'grammar', label: '8. Numeri, Classificatori e Particelle' },
  { key: 'proper', label: '9. Lingua, Cina e Nazioni' },
];

const HSK1_RAW_TUPLES: Hsk1Tuple[] = [...HSK1_VOCAB_PART_1, ...HSK1_VOCAB_PART_2];

/** Official HSK 3.0 (2025) HSK 1 Vocabulary Bank — all 300 official words */
export const RAW_VOCAB: VocabItem[] = HSK1_RAW_TUPLES.map(
  ([
    id,
    category,
    hanzi,
    pinyin,
    tones,
    meaning,
    unit,
    exampleHanzi,
    examplePinyin,
    exampleIt,
    sentenceTokens,
    distractors,
    trapNote,
  ]) => ({
    id,
    level: 'hsk1',
    category,
    hanzi,
    pinyin,
    tones,
    meaning,
    unit,
    exampleHanzi,
    examplePinyin,
    exampleIt,
    sentenceTokens,
    sentencePinyin: examplePinyin,
    sentenceIt: exampleIt,
    distractors,
    trapNote,
  })
);

const EXTRA_TOKEN_PINYIN: Record<string, string> = {
  '，': '',
  '。': '',
  '？': '',
  '！': '',
  '没': 'méi',
  '我的': 'wǒ de',
  '你的': 'nǐ de',
  '我们的': 'wǒmen de',
  '我家': 'wǒ jiā',
  '你家': 'nǐ jiā',
  '在家': 'zài jiā',
  '回家': 'huí jiā',
  '这是': 'zhè shì',
  '这件': 'zhè jiàn',
  '这家': 'zhè jiā',
  '这本': 'zhè běn',
  '这杯': 'zhè bēi',
  '那只': 'nà zhī',
  '一个': 'yí gè',
  '两个': 'liǎng gè',
  '三个': 'sān gè',
  '四个': 'sì gè',
  '八个': 'bā gè',
  '一杯': 'yì bēi',
  '一只': 'yì zhī',
  '两只': 'liǎng zhī',
  '一件': 'yí jiàn',
  '两本': 'liǎng běn',
  '三本': 'sān běn',
  '一百': 'yì bǎi',
  '买了': 'mǎi le',
  '买的': 'mǎi de',
  '吃了': 'chī le',
  '去了': 'qù le',
  '住了': 'zhù le',
  '玩了': 'wán le',
  '读了': 'dú le',
  '做的': 'zuò de',
  '唱的': 'chàng de',
  '写的': 'xiě de',
  '男的': 'nán de',
  '不去': 'bú qù',
  '很多': 'hěn duō',
  '桌子上': 'zhuōzi shang',
  '椅子上': 'yǐzi shang',
  '吃饭': 'chīfàn',
  '喝茶': 'hē chá',
  '喝水': 'hē shuǐ',
  '看书': 'kànshū',
  '写字': 'xiězì',
  '唱歌': 'chànggē',
  '下雪': 'xiàxuě',
  '小猫': 'xiǎo māo',
  '小狗': 'xiǎo gǒu',
  '同学们': 'tóngxuémen',
  '几点': 'jǐ diǎn',
  '一点': 'yì diǎn',
  '两点': 'liǎng diǎn',
  '三点': 'sān diǎn',
  '四点': 'sì diǎn',
  '五点': 'wǔ diǎn',
  '六点': 'liù diǎn',
  '七点': 'qī diǎn',
  '七点半': 'qī diǎn bàn',
  '八点': 'bā diǎn',
  '九点': 'jiǔ diǎn',
  '十点': 'shí diǎn',
  '十一点': 'shíyī diǎn',
  '十一点半': 'shíyī diǎn bàn',
  '十二点': 'shí’èr diǎn',
  '五月': 'wǔ yuè',
  '十月': 'shí yuè',
  '星期三': 'xīngqīsān',
  '星期六': 'xīngqīliù',
  '北京': 'Běijīng',
  '王': 'Wáng',
  '李': 'Lǐ',
  '林': 'Lín',
  '张': 'Zhāng',
  '陈': 'Chén',
  '王老师': 'Wáng lǎoshī',
  '李老师': 'Lǐ lǎoshī',
  '林老师': 'Lín lǎoshī',
  '王先生': 'Wáng xiānsheng',
  '张先生': 'Zhāng xiānsheng',
  '林医生': 'Lín yīshēng',
  '林女士': 'Lín nǚshì',
  '李明': 'Lǐ Míng',
  '大卫': 'Dàwèi',
};

export const TOKEN_PINYIN_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = { ...EXTRA_TOKEN_PINYIN, ...HSK3_EXTRA_TOKEN_PINYIN };
  for (const item of RAW_VOCAB) {
    if (!map[item.hanzi]) map[item.hanzi] = item.pinyin;
  }
  for (const item of HSK2_VOCAB) {
    if (!map[item.hanzi]) map[item.hanzi] = item.pinyin;
  }
  for (const item of HSK3_VOCAB) {
    if (!map[item.hanzi]) map[item.hanzi] = item.pinyin;
  }
  return map;
})();

export function getTokenPinyin(tok: string): string {
  if (!tok) return '';
  if (tok in TOKEN_PINYIN_MAP) return TOKEN_PINYIN_MAP[tok];
  // Greedy longest-match fallback for multi-character tokens made of known HSK 1-3 parts
  const parts: string[] = [];
  let i = 0;
  while (i < tok.length) {
    let matched = '';
    for (let len = Math.min(4, tok.length - i); len >= 1; len--) {
      const sub = tok.slice(i, i + len);
      if (TOKEN_PINYIN_MAP[sub]) {
        matched = TOKEN_PINYIN_MAP[sub];
        i += len;
        break;
      }
    }
    if (!matched) {
      return '';
    }
    parts.push(matched);
  }
  return parts.join(' ');
}
