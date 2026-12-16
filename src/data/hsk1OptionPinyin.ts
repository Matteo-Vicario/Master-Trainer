/**
 * Fallback Pinyin map for HSK 1 exam options.
 * All 200 HSK 1 exam questions in prova1..prova5 now carry inline official HSK 1 Hanzi + Pinyin,
 * so this fallback map stays intentionally clean with zero stale non-HSK 1 entries.
 */
export const HSK1_OPTION_PINYIN: Record<string, Record<number, string>> = {};
