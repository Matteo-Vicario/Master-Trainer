import type { AppLanguage, VocabItem } from '../types';

function stripToneMarks(py: string): string {
  return py
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[üǖǘǚǜ]/gi, 'u')
    .toLowerCase()
    .trim();
}

function detectToneNumbers(py: string, hanziLen: number): number[] {
  const clean = py.split('/')[0].trim();
  const marks = clean.match(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/gi) || [];
  const tones: number[] = marks.map((ch) => {
    const low = ch.toLowerCase();
    if ('āēīōūǖ'.includes(low)) return 1;
    if ('áéíóúǘ'.includes(low)) return 2;
    if ('ǎěǐǒǔǚ'.includes(low)) return 3;
    return 4;
  });
  if (tones.length === 0) return [5];
  if (hanziLen > tones.length && tones.length < 4) {
    tones.push(5);
  }
  return tones;
}

function formatToneContour(tones: number[], lang: AppLanguage): string {
  const labelsIt: Record<number, string> = {
    1: '1° (alto piatto)',
    2: '2° (sale)',
    3: '3° (scende-sale)',
    4: '4° (secco giù)',
    5: 'neutro',
  };
  const labelsEn: Record<number, string> = {
    1: '1st (high flat)',
    2: '2nd (rising)',
    3: '3rd (dipping)',
    4: '4th (sharp fall)',
    5: 'neutral',
  };
  const map = lang === 'en' ? labelsEn : labelsIt;
  if (tones.length === 1) return map[tones[0]] || '';
  return tones.map((t) => (t === 5 ? '·' : `${t}°`)).join(' + ');
}

interface PatternHint {
  test: (item: VocabItem) => boolean;
  it: (item: VocabItem) => string;
  en: (item: VocabItem) => string;
}

const PATTERN_HINTS: PatternHint[] = [
  {
    test: (v) => v.hanzi.endsWith('来') && v.hanzi.length >= 2,
    it: () => 'Finisce in -lái (来): indica un movimento che si avvicina a chi parla.',
    en: () => 'Ends in -lái (来): signals movement toward the speaker.',
  },
  {
    test: (v) => v.hanzi.endsWith('去') && v.hanzi.length >= 2,
    it: () => 'Finisce in -qù (去): indica un movimento che si allontana da chi parla.',
    en: () => 'Ends in -qù (去): signals movement away from the speaker.',
  },
  {
    test: (v) => v.hanzi.endsWith('色') && v.hanzi.length >= 2,
    it: () => 'Suffisso -sè (色 = colore): la prima sillaba identifica subito la tinta.',
    en: () => 'Suffix -sè (色 = color): the first syllable directly names the color.',
  },
  {
    test: (v) => v.hanzi.endsWith('茶') && v.hanzi.length >= 2,
    it: () => 'Suffisso -chá (茶 = tè): indica sempre una bevanda a base di tè.',
    en: () => 'Suffix -chá (茶 = tea): always marks a tea-based drink.',
  },
  {
    test: (v) => (v.hanzi.endsWith('面') || v.hanzi.endsWith('边')) && v.hanzi.length >= 2,
    it: () => 'Suffisso di posizione (-miàn / -bian): indica un punto nello spazio (davanti, dietro, lato).',
    en: () => 'Position suffix (-miàn / -bian): marks a spatial location or side.',
  },
  {
    test: (v) => v.hanzi.endsWith('店') && v.hanzi.length >= 2,
    it: () => 'Finisce in -diàn (店 = negozio/locale): identifica sempre un esercizio commerciale.',
    en: () => 'Ends in -diàn (店 = shop/venue): always points to a shop or business.',
  },
  {
    test: (v) => v.hanzi.endsWith('场') && v.hanzi.length >= 2,
    it: () => 'Finisce in -chǎng (场 = grande spazio): usato per grandi luoghi pubblici (aeroporto, centro commerciale).',
    en: () => 'Ends in -chǎng (场 = large venue): used for major public places (airport, mall).',
  },
  {
    test: (v) => v.hanzi.endsWith('馆') && v.hanzi.length >= 2,
    it: () => 'Finisce in -guǎn (馆 = struttura/locale): indica edifici di servizio come ristoranti o biblioteche.',
    en: () => 'Ends in -guǎn (馆 = hall/venue): marks service venues like restaurants or libraries.',
  },
  {
    test: (v) => v.hanzi.endsWith('站') && v.hanzi.length >= 2,
    it: () => 'Finisce in -zhàn (站 = fermata/stazione): riguarda sempre trasporti o stazioni.',
    en: () => 'Ends in -zhàn (站 = stop/station): always relates to transit stops or stations.',
  },
  {
    test: (v) => v.hanzi.endsWith('票') && v.hanzi.length >= 2,
    it: () => 'Finisce in -piào (票 = biglietto): la prima parte dice per cosa vale il biglietto.',
    en: () => 'Ends in -piào (票 = ticket): the first syllable tells you what the ticket is for.',
  },
  {
    test: (v) => v.hanzi.endsWith('球') && v.hanzi.length >= 2,
    it: () => 'Finisce in -qiú (球 = palla): indica subito uno sport con la palla.',
    en: () => 'Ends in -qiú (球 = ball): immediately points to a ball sport.',
  },
  {
    test: (v) => v.hanzi.endsWith('车') && v.hanzi.length >= 2,
    it: () => 'Finisce in -chē (车 = veicolo): segnala sempre un mezzo di trasporto su ruote/rotaie.',
    en: () => 'Ends in -chē (车 = vehicle): always marks a wheeled or rail vehicle.',
  },
  {
    test: (v) => v.hanzi.endsWith('子') && v.hanzi.length >= 2,
    it: () => 'Suffisso nominale -zi (子, tono neutro): trasforma la radice in un sostantivo concreto.',
    en: () => 'Noun suffix -zi (子, neutral tone): turns the root into a concrete noun.',
  },
  {
    test: (v) => v.hanzi.endsWith('儿') && v.hanzi.length >= 2,
    it: () => 'Suffisso -r (儿, erhua): forma parlata tipica di Pechino; concentrati sulla radice che precede la -r.',
    en: () => 'Suffix -r (儿, erhua): northern spoken ending; anchor on the root syllable before -r.',
  },
  {
    test: (v) => v.category === 'grammar' && v.hanzi.length === 1,
    it: () => 'Parola funzionale breve (1 sillaba): riconoscila dalla posizione fissa nella frase e dal tono.',
    en: () => 'Short 1-syllable function word: anchor it by its fixed sentence position and tone.',
  },
  {
    test: (v) => v.category === 'time',
    it: () => 'Indicatore di tempo: in cinese compare quasi sempre all’inizio della frase o subito dopo il soggetto.',
    en: () => 'Time marker: in Chinese it almost always appears at the start of the sentence or right after the subject.',
  },
  {
    test: (v) => v.category === 'adjectives',
    it: () => 'Aggettivo/stato: spesso preceduto da hěn (很), zhēn (真) o yǒudiǎnr (有点儿) invece del verbo shì (是).',
    en: () => 'Adjective/state: typically preceded by hěn (很), zhēn (真), or yǒudiǎnr (有点儿) instead of shì (是).',
  },
];

function isGenericSyllabusNote(note?: string): boolean {
  if (!note) return true;
  return /Parola del sillabo ufficiale HSK/i.test(note);
}

/**
 * Builds a concise, genuinely helpful recognition tip for any HSK 1–2 vocabulary item.
 * When the user picked a wrong option, adds a direct contrast cue if they share sounds or category.
 */
export function buildVocabRecognitionTip(
  target: VocabItem,
  lang: AppLanguage,
  wrongChoice?: VocabItem
): string {
  const parts: string[] = [];

  // 1. If the user confused two words with similar sound or initials, highlight the exact difference first
  if (wrongChoice && wrongChoice.id !== target.id) {
    const tPlain = stripToneMarks(target.pinyin);
    const wPlain = stripToneMarks(wrongChoice.pinyin);
    if (tPlain === wPlain) {
      parts.push(
        lang === 'en'
          ? `Same base sound (${tPlain}), different tone: ${target.pinyin} = "${target.meaning}" vs ${wrongChoice.pinyin} = "${wrongChoice.meaning}".`
          : `Stesso suono base (${tPlain}), tono diverso: ${target.pinyin} = "${target.meaning}" ≠ ${wrongChoice.pinyin} = "${wrongChoice.meaning}".`
      );
    } else if (tPlain[0] && tPlain[0] === wPlain[0]) {
      parts.push(
        lang === 'en'
          ? `Don’t mix ${target.pinyin} (${target.meaning}) with ${wrongChoice.pinyin} (${wrongChoice.meaning}): lock onto the ending sound and tone.`
          : `Attenzione a non confondere ${target.pinyin} (${target.meaning}) con ${wrongChoice.pinyin} (${wrongChoice.meaning}): fissa la parte finale e il tono.`
      );
    }
  }

  // 2. Use curated trapNote if it's genuinely informative (not the boilerplate HSK2 fallback)
  if (target.trapNote && !isGenericSyllabusNote(target.trapNote)) {
    parts.push(target.trapNote);
  } else {
    // 3. Otherwise derive a concrete structural + tone recognition clue
    const matched = PATTERN_HINTS.find((h) => h.test(target));
    if (matched) {
      parts.push(lang === 'en' ? matched.en(target) : matched.it(target));
    }
    const tones = detectToneNumbers(
      target.pinyin,
      target.hanzi.replace(/儿$/, '').length
    );
    const contour = formatToneContour(tones, lang);
    if (contour) {
      parts.push(
        lang === 'en'
          ? `Audio hook — tone pattern: ${contour} (${target.pinyin}).`
          : `Aggancio rapido — profilo toni: ${contour} (${target.pinyin}).`
      );
    }
  }

  return parts.join(' ');
}
