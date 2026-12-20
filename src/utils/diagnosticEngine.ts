import type {
  DiagnosticEvent,
  DiagnosticMistakeType,
  DiagnosticReport,
  DiagnosticSource,
  DiagnosticStrength,
  DiagnosticTopic,
  DiagnosticWeakness,
  DictationItem,
  ExamQuestion,
  FocusedReviewItem,
  HskLevel,
  TokenDiffResult,
  TrapPairItem,
  VocabCategoryKey,
  VocabItem,
} from '../types';
import { getTokenPinyin } from '../data/vocabData';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_STORED_EVENTS = 260;

export const DIAGNOSTIC_TOPIC_META: Record<
  DiagnosticTopic,
  { labelIt: string; labelEn: string; tipIt: string; tipEn: string }
> = {
  directions_places: {
    labelIt: 'Direzioni, posizioni e luoghi',
    labelEn: 'Directions, positions & places',
    tipIt: 'Fai attenzione a 里/外, 前/后, 这边/那边 e alla posizione di 在 + luogo prima del verbo.',
    tipEn: 'Watch 里/外, 前/后, 这边/那边 and placing 在 + location before the verb.',
  },
  time_dates: {
    labelIt: 'Tempo, ore e date',
    labelEn: 'Time, hours & dates',
    tipIt: 'Distingui subito 昨天/今天/明天, ore con 点/半 e ricorda che il tempo precede il verbo.',
    tipEn: 'Distinguish 昨天/今天/明天, hours with 点/半, and place time before the verb.',
  },
  numbers_classifiers: {
    labelIt: 'Numeri, prezzi e classificatori',
    labelEn: 'Numbers, prices & measure words',
    tipIt: 'Controlla 两 vs 二, i prezzi con 块/元 e i classificatori specifici (个, 本, 件, 只).',
    tipEn: 'Check 两 vs 二, prices with 块/元, and specific measure words (个, 本, 件, 只).',
  },
  negation_modals: {
    labelIt: 'Negazioni e verbi modali',
    labelEn: 'Negations & modal verbs',
    tipIt: 'Separa bene 不 (presente/abitudine) da 没/没有 (passato/possesso) e 会/能/可以.',
    tipEn: 'Separate 不 (present/habit) from 没/没有 (past/possession) and 会/能/可以.',
  },
  tones_pinyin: {
    labelIt: 'Toni e Pinyin all’ascolto',
    labelEn: 'Tones & listening Pinyin',
    tipIt: 'Ascolta la curva del 2° tono (sale) vs 3° tono (scende basso) e 4° tono (secco).',
    tipEn: 'Contrast 2nd tone (rising) vs 3rd tone (low dip) and sharp 4th tone.',
  },
  verbs_actions: {
    labelIt: 'Verbi e azioni quotidiane',
    labelEn: 'Daily verbs & actions',
    tipIt: 'Fissa le coppie simili come 买/卖, 来/去, 看/看见, 听/听见.',
    tipEn: 'Lock down close pairs like 买/卖, 来/去, 看/看见, 听/听见.',
  },
  daily_vocab: {
    labelIt: 'Lessico quotidiano e persone',
    labelEn: 'Everyday vocabulary & people',
    tipIt: 'Collega ogni parola alla frase d’uso reale con ascolto ripetuto.',
    tipEn: 'Anchor each word to a real sentence with repeated audio.',
  },
};

const DIRECTIONS_REGEX =
  /这边|那边|这里|那里|哪儿|哪里|外边|里面|前面|后面|左边|右边|旁边|对面|医院|学校|饭店|商店|超市|书店|电影院|房间|公司|机场|火车|地铁|公园|北京|上海|中国|[里外前后上下边左右旁离往]/;
const TIME_REGEX =
  /今天|明天|昨天|今年|明年|去年|早上|上午|中午|下午|晚上|白天|星期|现在|时候|时间|分钟|小时|几点|[点分半号月年]/;
const NUMBERS_REGEX =
  /多少|便宜|一块|两|几|块钱|百|千|零|岁|[个本件只口块元]/;
const NEGATION_MODAL_REGEX =
  /没有|不要|不客气|没关系|没事|可以|应该|可能|[不没会能想要别]/;
const VERBS_REGEX =
  /打电话|吃饭|做饭|看病|看见|听见|上班|下班|上课|下课|上学|起床|睡觉|读书|说话|开车|学习|休息|认识|喜欢|觉得|知道|工作|[买卖出回坐开看听读写说唱玩找给穿喝吃]/;

export function pruneDiagnosticEvents(
  events: DiagnosticEvent[] | undefined,
  now = Date.now()
): DiagnosticEvent[] {
  if (!Array.isArray(events) || events.length === 0) return [];
  const cutoff = now - SEVEN_DAYS_MS;
  const fresh = events.filter(
    (e) =>
      e &&
      typeof e.ts === 'number' &&
      e.ts >= cutoff &&
      (e.level === 'hsk1' || e.level === 'hsk2' || e.level === 'hsk3') &&
      typeof e.isCorrect === 'boolean'
  );
  if (fresh.length <= MAX_STORED_EVENTS) return fresh;
  return fresh.slice(fresh.length - MAX_STORED_EVENTS);
}

export function createDiagnosticEvent(params: {
  level: HskLevel;
  source: DiagnosticSource;
  isCorrect: boolean;
  topic: DiagnosticTopic;
  mistakeType?: DiagnosticMistakeType;
  missedWords?: string[];
  wrongWords?: string[];
  itemId?: string;
  sampleZh?: string;
  ts?: number;
}): DiagnosticEvent {
  const ts = params.ts ?? Date.now();
  return {
    id: `dg_${ts}_${Math.random().toString(36).slice(2, 7)}`,
    ts,
    level: params.level,
    source: params.source,
    isCorrect: params.isCorrect,
    topic: params.topic,
    ...(params.mistakeType ? { mistakeType: params.mistakeType } : {}),
    ...(params.missedWords && params.missedWords.length > 0
      ? { missedWords: params.missedWords }
      : {}),
    ...(params.wrongWords && params.wrongWords.length > 0
      ? { wrongWords: params.wrongWords }
      : {}),
    ...(params.itemId ? { itemId: params.itemId } : {}),
    ...(params.sampleZh ? { sampleZh: params.sampleZh } : {}),
  };
}

export function detectTopicFromText(
  zh?: string,
  categoryHint?: VocabCategoryKey | string,
  forceTones = false
): DiagnosticTopic {
  if (forceTones) return 'tones_pinyin';
  if (categoryHint === 'places') return 'directions_places';
  if (categoryHint === 'time') return 'time_dates';
  if (categoryHint === 'grammar') {
    if (zh && NEGATION_MODAL_REGEX.test(zh)) return 'negation_modals';
    return 'numbers_classifiers';
  }
  if (categoryHint === 'verbs') {
    if (zh && NEGATION_MODAL_REGEX.test(zh)) return 'negation_modals';
    return 'verbs_actions';
  }

  const text = (zh || '').trim();
  if (!text) return 'daily_vocab';

  // Prioritize spatial/direction words since beginners frequently confuse them
  if (DIRECTIONS_REGEX.test(text)) return 'directions_places';
  if (TIME_REGEX.test(text)) return 'time_dates';
  if (NEGATION_MODAL_REGEX.test(text)) return 'negation_modals';
  if (NUMBERS_REGEX.test(text)) return 'numbers_classifiers';
  if (VERBS_REGEX.test(text)) return 'verbs_actions';
  return 'daily_vocab';
}

function lookupWordPinyin(word: string, customMap?: Record<string, string>): string {
  if (customMap && customMap[word]) return customMap[word];
  const fromVocab = getTokenPinyin(word);
  if (fromVocab) return fromVocab;
  // Fallback: join per-char pinyin if available
  const chars = [...word];
  const parts = chars.map((c) => getTokenPinyin(c)).filter(Boolean);
  return parts.length === chars.length ? parts.join(' ') : '';
}

/**
 * Compares expected token sequence vs user-assembled token sequence in Dictation or Sentence Builder.
 * Explicitly identifies single-word omission, multiple omissions, distractor pick, or inverted word order.
 */
export function analyzeTokenDiff(
  expectedTokens: string[],
  userTokens: string[],
  distractorTokens: string[] = [],
  tokenPinyins?: Record<string, string>
): TokenDiffResult {
  const cleanExp = expectedTokens.filter((t) => !['，', '。', '？', '！'].includes(t));
  const cleanUser = userTokens.filter((t) => !['，', '。', '？', '！'].includes(t));

  if (cleanExp.join('') === cleanUser.join('')) {
    return {
      isExact: true,
      missedWords: [],
      extraWords: [],
      summaryIt: 'Frase ricostruita in modo esatto!',
      summaryEn: 'Sentence rebuilt accurately!',
    };
  }

  // Multiset counts
  const expCounts = new Map<string, number>();
  for (const t of cleanExp) expCounts.set(t, (expCounts.get(t) || 0) + 1);

  const userCounts = new Map<string, number>();
  for (const t of cleanUser) userCounts.set(t, (userCounts.get(t) || 0) + 1);

  const missedWords: string[] = [];
  for (const [tok, cnt] of expCounts.entries()) {
    const have = userCounts.get(tok) || 0;
    for (let i = 0; i < cnt - have; i += 1) {
      missedWords.push(tok);
    }
  }

  const extraWords: string[] = [];
  for (const [tok, cnt] of userCounts.entries()) {
    const need = expCounts.get(tok) || 0;
    for (let i = 0; i < cnt - need; i += 1) {
      extraWords.push(tok);
    }
  }

  const distractorSet = new Set(distractorTokens);
  const pickedDistractors = extraWords.filter((w) => distractorSet.has(w));

  const formatWord = (w: string) => {
    const py = lookupWordPinyin(w, tokenPinyins);
    return py ? `「${w}」 (${py})` : `「${w}」`;
  };

  // Case 1: Exactly 1 word forgotten and no distractor extras
  if (missedWords.length === 1 && extraWords.length === 0) {
    const w = formatWord(missedWords[0]);
    return {
      isExact: false,
      mistakeType: 'missing_single_word',
      missedWords,
      extraWords,
      summaryIt: `Hai dimenticato solo 1 parola: ${w}. Riascolta bene dove si inserisce nella frase.`,
      summaryEn: `You only missed 1 word: ${w}. Listen again for where it fits in the phrase.`,
    };
  }

  // Case 2: All exact tokens present, but wrong order
  if (missedWords.length === 0 && extraWords.length === 0) {
    return {
      isExact: false,
      mistakeType: 'word_order',
      missedWords: [],
      extraWords: [],
      summaryIt:
        'Hai preso tutte le parole giuste, ma l’ordine è invertito (ricorda: Soggetto + Tempo + Luogo + Verbo).',
      summaryEn:
        'You chose all the right words, but the word order is swapped (remember: Subject + Time + Place + Verb).',
    };
  }

  // Case 3: Picked a distractor token (e.g. 卖 instead of 买, or wrong direction/time)
  if (pickedDistractors.length > 0) {
    const extraFmt = pickedDistractors.map(formatWord).join(', ');
    const missedFmt =
      missedWords.length > 0 ? missedWords.slice(0, 2).map(formatWord).join(', ') : '';
    return {
      isExact: false,
      mistakeType: 'distractor_pick',
      missedWords,
      extraWords,
      summaryIt: missedFmt
        ? `Hai inserito il distrattore ${extraFmt} al posto di ${missedFmt}.`
        : `Attenzione al distrattore ${extraFmt} che non era presente nell’audio.`,
      summaryEn: missedFmt
        ? `You picked the distractor ${extraFmt} instead of ${missedFmt}.`
        : `Watch out for the distractor ${extraFmt}, which wasn't in the audio.`,
    };
  }

  // Case 4: Missed 1 word plus an accidental extra token
  if (missedWords.length === 1) {
    const w = formatWord(missedWords[0]);
    return {
      isExact: false,
      mistakeType: 'missing_single_word',
      missedWords,
      extraWords,
      summaryIt: `Ti mancava la parola ${w} nella ricostruzione della frase.`,
      summaryEn: `You missed the word ${w} while rebuilding the sentence.`,
    };
  }

  // Case 5: Multiple words missed
  const missedFmt = missedWords.slice(0, 3).map(formatWord).join(', ');
  return {
    isExact: false,
    mistakeType: 'missing_multiple_words',
    missedWords,
    extraWords,
    summaryIt: missedFmt
      ? `Hai saltato alcune parole chiave: ${missedFmt}. Riascolta a velocità lenta (0.7x).`
      : 'La sequenza non coincide con l’audio: confronta con la frase completa qui sotto.',
    summaryEn: missedFmt
      ? `You skipped key words: ${missedFmt}. Replay at slow speed (0.7x).`
      : 'The sequence does not match the audio: compare with the exact sentence below.',
  };
}

/**
 * Builds the combined Strengths & Weaknesses report from:
 * - Current session events (highest priority)
 * - Rolling 7-day history for the active level
 */
export function buildDiagnosticReport(params: {
  level: HskLevel;
  sessionEvents?: DiagnosticEvent[];
  historyEvents?: DiagnosticEvent[];
  now?: number;
}): DiagnosticReport {
  const { level, sessionEvents = [], historyEvents = [], now = Date.now() } = params;
  const recent7d = pruneDiagnosticEvents(historyEvents, now).filter((e) => e.level === level);
  const sessionLevel = sessionEvents.filter((e) => e.level === level);

  // Deduplicate by event id when combining session + 7d history
  const seenIds = new Set<string>();
  const combined: DiagnosticEvent[] = [];
  for (const ev of [...recent7d, ...sessionLevel]) {
    if (!seenIds.has(ev.id)) {
      seenIds.add(ev.id);
      combined.push(ev);
    }
  }

  const sessionIdSet = new Set(sessionLevel.map((e) => e.id));
  const sessionCorrect = sessionLevel.filter((e) => e.isCorrect).length;
  const sessionAccuracy =
    sessionLevel.length > 0 ? Math.round((sessionCorrect / sessionLevel.length) * 100) : 0;

  const weekCorrect = combined.filter((e) => e.isCorrect).length;
  const weekAccuracy = combined.length > 0 ? Math.round((weekCorrect / combined.length) * 100) : 0;

  // Topic stats
  const topicStats = new Map<
    DiagnosticTopic,
    { total: number; correct: number; errors: number; sessionErrors: number }
  >();
  // Mistake pattern stats
  const patternCounts = new Map<
    DiagnosticMistakeType,
    { total: number; session: number }
  >();
  // Missed word frequency
  const missedWordCounts = new Map<string, number>();

  for (const ev of combined) {
    const t = topicStats.get(ev.topic) || {
      total: 0,
      correct: 0,
      errors: 0,
      sessionErrors: 0,
    };
    t.total += 1;
    if (ev.isCorrect) {
      t.correct += 1;
    } else {
      t.errors += 1;
      if (sessionIdSet.has(ev.id)) t.sessionErrors += 1;
    }
    topicStats.set(ev.topic, t);

    if (!ev.isCorrect && ev.mistakeType) {
      const p = patternCounts.get(ev.mistakeType) || { total: 0, session: 0 };
      p.total += 1;
      if (sessionIdSet.has(ev.id)) p.session += 1;
      patternCounts.set(ev.mistakeType, p);
    }

    if (!ev.isCorrect && ev.missedWords) {
      for (const w of ev.missedWords) {
        if (!w || ['，', '。', '？', '！'].includes(w)) continue;
        missedWordCounts.set(w, (missedWordCounts.get(w) || 0) + 1);
      }
    }
  }

  const topMissedWords = [...missedWordCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([zh, count]) => ({
      zh,
      py: lookupWordPinyin(zh),
      count,
    }));

  // 1) Strengths: topics with >= 78% accuracy (preferring those with >= 2 attempts)
  const strengths: DiagnosticStrength[] = [...topicStats.entries()]
    .map(([topic, st]) => ({
      topic,
      accuracy: Math.round((st.correct / Math.max(1, st.total)) * 100),
      count: st.total,
    }))
    .filter((x) => x.accuracy >= 78 && x.count >= 1)
    .sort((a, b) => b.accuracy - a.accuracy || b.count - a.count)
    .slice(0, 3)
    .map((x) => ({
      key: `str_${x.topic}`,
      labelIt: DIAGNOSTIC_TOPIC_META[x.topic].labelIt,
      labelEn: DIAGNOSTIC_TOPIC_META[x.topic].labelEn,
      accuracy: x.accuracy,
      count: x.count,
    }));

  // 2) Weaknesses: combine structural mistake patterns (e.g. forgotten single word, word order) + weak topics
  const weaknessCandidates: (DiagnosticWeakness & { severity: number })[] = [];

  const singleMissing = patternCounts.get('missing_single_word');
  if (singleMissing && singleMissing.total >= 1) {
    const wordsText = topMissedWords
      .slice(0, 3)
      .map((w) => (w.py ? `${w.zh} (${w.py})` : w.zh))
      .join(' · ');
    weaknessCandidates.push({
      key: 'pat_missing_single_word',
      kind: 'pattern',
      mistakeType: 'missing_single_word',
      labelIt: 'Singola parola dimenticata nel dettato/frasi',
      labelEn: 'Single word skipped in dictation/sentences',
      detailIt: wordsText
        ? `Capita di saltare una sola tessera: ${wordsText}. Riascolta la 2ª passata controllando particelle e preposizioni.`
        : 'Capita di saltare una sola parola nella ricostruzione della frase.',
      detailEn: wordsText
        ? `A single token was often omitted: ${wordsText}. Use pass 2 to double-check particles and prepositions.`
        : 'A single word was skipped while rebuilding sentences.',
      errorCount: singleMissing.total,
      sessionErrorCount: singleMissing.session,
      highlightedWords: topMissedWords.slice(0, 4),
      severity: singleMissing.session * 5 + singleMissing.total * 3 + 2,
    });
  }

  const wordOrder = patternCounts.get('word_order');
  if (wordOrder && wordOrder.total >= 1) {
    weaknessCandidates.push({
      key: 'pat_word_order',
      kind: 'pattern',
      mistakeType: 'word_order',
      labelIt: 'Ordine delle parole invertito',
      labelEn: 'Swapped Chinese word order',
      detailIt:
        'Le parole ci sono tutte ma la sequenza cambia: fissa Soggetto + Tempo + 在 Luogo + Verbo.',
      detailEn:
        'All words were right, but sequence slipped: lock Subject + Time + 在 Place + Verb.',
      errorCount: wordOrder.total,
      sessionErrorCount: wordOrder.session,
      severity: wordOrder.session * 4 + wordOrder.total * 2.5 + 1,
    });
  }

  const distractorPick = patternCounts.get('distractor_pick');
  if (distractorPick && distractorPick.total >= 1) {
    weaknessCandidates.push({
      key: 'pat_distractor_pick',
      kind: 'pattern',
      mistakeType: 'distractor_pick',
      labelIt: 'Parole simili e distrattori audio',
      labelEn: 'Lookalike words & audio distractors',
      detailIt:
        'Un distrattore dal suono o significato vicino ti ha tratto in inganno: fai attenzione ai toni e agli opposti.',
      detailEn:
        'A close-sounding or opposite distractor slipped in: verify tones and opposite pairs carefully.',
      errorCount: distractorPick.total,
      sessionErrorCount: distractorPick.session,
      highlightedWords: topMissedWords.slice(0, 3),
      severity: distractorPick.session * 4 + distractorPick.total * 2.2,
    });
  }

  // Topic-based weaknesses (e.g. directions/places, time, negations, tones)
  for (const [topic, st] of topicStats.entries()) {
    if (st.errors === 0) continue;
    const acc = Math.round((st.correct / Math.max(1, st.total)) * 100);
    if (acc < 80 || st.errors >= 2 || st.sessionErrors >= 1) {
      const meta = DIAGNOSTIC_TOPIC_META[topic];
      weaknessCandidates.push({
        key: `top_${topic}`,
        kind: 'topic',
        topic,
        labelIt: meta.labelIt,
        labelEn: meta.labelEn,
        detailIt: meta.tipIt,
        detailEn: meta.tipEn,
        errorCount: st.errors,
        sessionErrorCount: st.sessionErrors,
        accuracy: acc,
        severity: st.sessionErrors * 4.5 + st.errors * 2.4 + (100 - acc) / 25,
      });
    }
  }

  const weaknesses: DiagnosticWeakness[] = weaknessCandidates
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 3)
    .map(({ severity: _s, ...rest }) => rest);

  // Recommended focus summary
  let recommendedFocusIt = 'Consolidamento rapido sui punti chiave del livello';
  let recommendedFocusEn = 'Quick consolidation on core level skills';
  if (weaknesses.length > 0) {
    const topTwoIt = weaknesses.slice(0, 2).map((w) => w.labelIt).join(' + ');
    const topTwoEn = weaknesses.slice(0, 2).map((w) => w.labelEn).join(' + ');
    recommendedFocusIt = `Focus mirato: ${topTwoIt}`;
    recommendedFocusEn = `Targeted focus: ${topTwoEn}`;
  }

  return {
    level,
    totalTracked: combined.length,
    sessionCount: sessionLevel.length,
    sessionCorrect,
    sessionAccuracy,
    weekCount: combined.length,
    weekAccuracy,
    strengths,
    weaknesses,
    topMissedWords,
    recommendedFocusIt,
    recommendedFocusEn,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a 3–5 item "Zero-Error Mastery" Focused Review Round tailored to:
 * 1. Exact missed single words from dictation/sentences (re-drilling them with 2x audio)
 * 2. Top weak thematic areas (e.g. directions & places, time, negations, tones)
 * 3. Recently missed specific items in the session or 7-day window
 */
export function buildFocusedReviewRound(params: {
  level: HskLevel;
  report: DiagnosticReport;
  sessionEvents?: DiagnosticEvent[];
  historyEvents?: DiagnosticEvent[];
  dictationBank: DictationItem[];
  examBank: ExamQuestion[];
  vocabList: VocabItem[];
  trapPairs: TrapPairItem[];
  targetSize?: number;
}): FocusedReviewItem[] {
  const {
    level,
    report,
    sessionEvents = [],
    historyEvents = [],
    dictationBank,
    examBank,
    vocabList,
    trapPairs,
    targetSize = 4,
  } = params;

  const picked: FocusedReviewItem[] = [];
  const usedIds = new Set<string>();
  const clampedTarget = Math.max(3, Math.min(5, targetSize));

  const recentErrors = [
    ...sessionEvents.filter((e) => e.level === level && !e.isCorrect),
    ...pruneDiagnosticEvents(historyEvents).filter((e) => e.level === level && !e.isCorrect),
  ];

  const missedItemIds = new Set(recentErrors.map((e) => e.itemId).filter(Boolean) as string[]);
  const weakTopics = report.weaknesses
    .filter((w) => w.topic)
    .map((w) => w.topic as DiagnosticTopic);
  const topMissed = report.topMissedWords.map((w) => w.zh);
  const hasToneWeakness =
    weakTopics.includes('tones_pinyin') ||
    recentErrors.some((e) => e.mistakeType === 'tone_pinyin');
  const hasMissingWordWeakness =
    report.weaknesses.some((w) => w.mistakeType === 'missing_single_word') ||
    topMissed.length > 0;

  // Priority 1: Dictation 2x targeting exact forgotten words or missed dictation items
  if (hasMissingWordWeakness || recentErrors.some((e) => e.source === 'dictation')) {
    const scoredDict = dictationBank
      .map((d) => {
        let score = 0;
        let matchedWord: string | undefined;
        if (missedItemIds.has(d.id)) score += 6;
        for (const w of topMissed) {
          if (d.tokens.includes(w) || d.hanzi.includes(w)) {
            score += 5;
            if (!matchedWord) matchedWord = w;
          }
        }
        const dTopic = detectTopicFromText(d.hanzi);
        if (weakTopics.includes(dTopic)) score += 2;
        return { d, score, matchedWord };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of scoredDict.slice(0, 2)) {
      if (picked.length >= clampedTarget) break;
      if (usedIds.has(entry.d.id)) continue;
      usedIds.add(entry.d.id);
      const py = entry.matchedWord ? lookupWordPinyin(entry.matchedWord, entry.d.tokenPinyins) : '';
      picked.push({
        uid: `fr_dt_${entry.d.id}`,
        kind: 'dictation_tiles',
        item: entry.d,
        highlightWord: entry.matchedWord,
        focusReasonIt: entry.matchedWord
          ? `Focus parola dimenticata: 「${entry.matchedWord}」${py ? ` (${py})` : ''}`
          : 'Focus dettato 2x su errore recente',
        focusReasonEn: entry.matchedWord
          ? `Forgotten word focus: 「${entry.matchedWord}」${py ? ` (${py})` : ''}`
          : '2x Dictation focus on recent mistake',
      });
    }
  }

  // Priority 2: Tone/Pinyin focus (dictation_pinyin or trap_quiz)
  if (hasToneWeakness && picked.length < clampedTarget) {
    const toneDict = shuffle(dictationBank).find((d) => !usedIds.has(d.id));
    if (toneDict) {
      usedIds.add(toneDict.id);
      picked.push({
        uid: `fr_dp_${toneDict.id}`,
        kind: 'dictation_pinyin',
        item: toneDict,
        focusReasonIt: 'Focus toni e Pinyin all’ascolto',
        focusReasonEn: 'Listening tones & Pinyin focus',
      });
    }
  }

  // Priority 3: Trap Pairs matching weak topics (e.g., directions/places, negation, numbers)
  if (picked.length < clampedTarget && trapPairs.length > 0) {
    const matchingTrap = shuffle(trapPairs).find((pair) => {
      const combinedZh = `${pair.sideA.zh}${pair.sideB.zh}${pair.sideA.exampleZh}${pair.sideB.exampleZh}`;
      const pairTopic = detectTopicFromText(combinedZh);
      return weakTopics.includes(pairTopic) && pair.quiz.length > 0;
    });
    if (matchingTrap) {
      const q = matchingTrap.quiz[0];
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        const pairTopic = detectTopicFromText(
          `${matchingTrap.sideA.zh}${matchingTrap.sideB.zh}${matchingTrap.sideA.exampleZh}`
        );
        picked.push({
          uid: `fr_tr_${q.id}`,
          kind: 'trap_quiz',
          pair: matchingTrap,
          quizItem: q,
          focusReasonIt: `Focus ${DIAGNOSTIC_TOPIC_META[pairTopic].labelIt}`,
          focusReasonEn: `Focus: ${DIAGNOSTIC_TOPIC_META[pairTopic].labelEn}`,
        });
      }
    }
  }

  // Priority 4: Exam MCQ (listening or reading) matching missed exam IDs or top weak topic (e.g. directions/places)
  if (picked.length < clampedTarget) {
    const scoredExam = examBank
      .map((q) => {
        let score = 0;
        if (missedItemIds.has(q.id)) score += 7;
        const text = `${q.scriptZh || ''}${q.passageZh || ''}${q.questionZh || ''}`;
        const topic = detectTopicFromText(text);
        if (weakTopics[0] && topic === weakTopics[0]) score += 4;
        else if (weakTopics.includes(topic)) score += 2;
        return { q, score, topic };
      })
      .filter((x) => x.score > 0 && !usedIds.has(x.q.id))
      .sort((a, b) => b.score - a.score);

    for (const entry of scoredExam.slice(0, 2)) {
      if (picked.length >= clampedTarget) break;
      usedIds.add(entry.q.id);
      const topicMeta = DIAGNOSTIC_TOPIC_META[entry.topic];
      picked.push({
        uid: `fr_ex_${entry.q.id}`,
        kind: 'exam_mcq',
        question: entry.q,
        focusReasonIt: missedItemIds.has(entry.q.id)
          ? `Riprova errore: ${topicMeta.labelIt}`
          : `Focus: ${topicMeta.labelIt}`,
        focusReasonEn: missedItemIds.has(entry.q.id)
          ? `Retry mistake: ${topicMeta.labelEn}`
          : `Focus: ${topicMeta.labelEn}`,
      });
    }
  }

  // Priority 5: Sentence Builder / Vocab Quiz targeting top weak topic or missed word order
  const needWordOrder = report.weaknesses.some((w) => w.mistakeType === 'word_order');
  if (picked.length < clampedTarget) {
    const scoredVocab = shuffle(vocabList)
      .map((v) => {
        let score = 0;
        if (missedItemIds.has(v.id)) score += 6;
        if (topMissed.includes(v.hanzi) || v.sentenceTokens.some((t) => topMissed.includes(t))) {
          score += 5;
        }
        const topic = detectTopicFromText(`${v.hanzi}${v.exampleHanzi}`, v.category);
        if (weakTopics.includes(topic)) score += 3;
        return { v, score, topic };
      })
      .sort((a, b) => b.score - a.score);

    for (const entry of scoredVocab) {
      if (picked.length >= clampedTarget) break;
      if (usedIds.has(entry.v.id)) continue;
      usedIds.add(entry.v.id);
      const topicMeta = DIAGNOSTIC_TOPIC_META[entry.topic];
      if (needWordOrder || picked.length % 2 === 0) {
        picked.push({
          uid: `fr_sb_${entry.v.id}`,
          kind: 'sentence',
          vocab: entry.v,
          highlightWord: topMissed.find((w) => entry.v.sentenceTokens.includes(w)),
          focusReasonIt: needWordOrder
            ? 'Focus ordine frase (S + Tempo + Luogo + Verbo)'
            : `Focus frase: ${topicMeta.labelIt}`,
          focusReasonEn: needWordOrder
            ? 'Word order focus (S + Time + Place + Verb)'
            : `Sentence focus: ${topicMeta.labelEn}`,
        });
      } else {
        picked.push({
          uid: `fr_vq_${entry.v.id}`,
          kind: 'vocab_quiz',
          vocab: entry.v,
          focusReasonIt: `Rinforzo vocabolo: ${topicMeta.labelIt}`,
          focusReasonEn: `Vocab reinforcement: ${topicMeta.labelEn}`,
        });
      }
    }
  }

  // Fallback fill to always guarantee at least 3 high-value items (e.g. if user had 100% accuracy!)
  if (picked.length < 3) {
    const fallbackDict = shuffle(dictationBank).find((d) => !usedIds.has(d.id));
    if (fallbackDict) {
      usedIds.add(fallbackDict.id);
      picked.push({
        uid: `fr_fb_dt_${fallbackDict.id}`,
        kind: 'dictation_tiles',
        item: fallbackDict,
        focusReasonIt: 'Rinforzo lampo: Dettato 2x',
        focusReasonEn: 'Quick booster: 2x Dictation',
      });
    }
    const fallbackExam = shuffle(examBank).find((q) => !usedIds.has(q.id));
    if (fallbackExam && picked.length < 3) {
      usedIds.add(fallbackExam.id);
      picked.push({
        uid: `fr_fb_ex_${fallbackExam.id}`,
        kind: 'exam_mcq',
        question: fallbackExam,
        focusReasonIt: 'Rinforzo lampo: Esame HSK',
        focusReasonEn: 'Quick booster: HSK Exam',
      });
    }
    const fallbackVocab = shuffle(vocabList).find((v) => !usedIds.has(v.id));
    if (fallbackVocab && picked.length < 3) {
      usedIds.add(fallbackVocab.id);
      picked.push({
        uid: `fr_fb_vq_${fallbackVocab.id}`,
        kind: 'vocab_quiz',
        vocab: fallbackVocab,
        focusReasonIt: 'Rinforzo lampo: Vocabolario',
        focusReasonEn: 'Quick booster: Vocabulary',
      });
    }
  }

  return picked.slice(0, clampedTarget);
}
