/**
 * Server-side translation utility for YamiShop (FR <-> AR).
 * Uses:
 *   1. Built-in e-commerce dictionary (0ms)
 *   2. In-memory cache (0ms)
 *   3. Google Translate GTX endpoint (fast & accurate)
 *   4. MyMemory API as fallback
 */

const { translate: vitaletsTranslate } = require('@vitalets/google-translate-api');

const BUILTIN_DICT = {
  'mode': { fr: 'Mode', ar: 'الموضة والملابس' },
  'vêtements': { fr: 'Vêtements', ar: 'الملابس' },
  'vetements': { fr: 'Vêtements', ar: 'الملابس' },
  'électronique': { fr: 'Électronique', ar: 'إلكترونيات' },
  'electronique': { fr: 'Électronique', ar: 'إلكترونيات' },
  'maison': { fr: 'Maison', ar: 'الأجهزة المنزلية' },
  'beauté': { fr: 'Beauté', ar: 'مستحضرات التجميل' },
  'beaute': { fr: 'Beauté', ar: 'مستحضرات التجميل' },
  'cosmétiques': { fr: 'Cosmétiques', ar: 'مستحضرات التجميل' },
  'accessoires': { fr: 'Accessoires', ar: 'إكسسوارات' },
  'chaussures': { fr: 'Chaussures', ar: 'الأحذية' },
  'parfum': { fr: 'Parfum', ar: 'عطور' },
  'parfums': { fr: 'Parfums', ar: 'العطور' },
  'homme': { fr: 'Homme', ar: 'رجالي' },
  'femme': { fr: 'Femme', ar: 'نسائي' },
  'enfant': { fr: 'Enfant', ar: 'أطفال' },
  'unisexe': { fr: 'Unisexe', ar: 'للجنسين' },
};

const cache = new Map();
const MAX_CACHE_SIZE = 5000;

function setCache(key, value) {
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, value);
}

const hasArabicChars = (text) => /[\u0600-\u06FF]/.test(String(text || ''));
const hasLatinChars = (text) => /[A-Za-zÀ-ÿ]/.test(String(text || ''));

/**
 * Detects dominant script ('ar' or 'fr') by counting Arabic vs Latin letters.
 */
function detectLang(text) {
  if (!text || typeof text !== 'string') return 'fr';
  const arMatches = text.match(/[\u0600-\u06FF]/g) || [];
  const latinMatches = text.match(/[A-Za-zÀ-ÿ]/g) || [];
  return arMatches.length > latinMatches.length ? 'ar' : 'fr';
}

/**
 * Returns true if the text needs translation to reach targetLang.
 * - For 'fr': needs translation if it contains ANY Arabic character (even mixed with brand names like "عطر Dior").
 * - For 'ar': needs translation if it contains Latin letters and isn't already predominantly Arabic (or mixed French+brand).
 */
function needsTranslation(text, targetLang) {
  if (!text) return false;
  if (targetLang === 'fr') return hasArabicChars(text);
  if (targetLang === 'ar') return hasLatinChars(text) && !hasArabicChars(text);
  return false;
}

function lookupDict(text, targetLang) {
  const clean = text.trim().toLowerCase();
  if (BUILTIN_DICT[clean]) {
    return BUILTIN_DICT[clean][targetLang];
  }
  for (const entry of Object.values(BUILTIN_DICT)) {
    if (entry.ar.toLowerCase() === clean || entry.fr.toLowerCase() === clean) {
      return entry[targetLang];
    }
  }
  return null;
}

async function fetchWithTimeout(url, timeoutMs = 4500, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        ...headers,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function translateViaGoogle(text, src, tgt) {
  const sl = src || 'auto';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tgt}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`Google status ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data) && Array.isArray(data[0])) {
    const joined = data[0].map((chunk) => (Array.isArray(chunk) ? chunk[0] : '')).join('').trim();
    if (joined) return joined;
  }
  throw new Error('Invalid Google response');
}

async function translateViaVitalets(text, tgt) {
  const res = await vitaletsTranslate(text, { to: tgt });
  if (res && res.text && res.text.trim()) {
    return res.text.trim();
  }
  throw new Error('Invalid vitalets response');
}

async function translateViaMyMemory(text, src, tgt) {
  const pairSrc = src === 'auto' ? (hasArabicChars(text) ? 'ar' : 'fr') : src;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${pairSrc}|${tgt}&de=support@yamishop.store`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`MyMemory status ${res.status}`);
  const data = await res.json();
  if (data?.responseStatus && Number(data.responseStatus) !== 200) {
    throw new Error(`MyMemory ${data.responseStatus}: ${data.responseDetails || ''}`);
  }
  const translated = data?.responseData?.translatedText;
  if (translated && translated.trim()) return translated.trim();
  throw new Error('Invalid MyMemory response');
}

/**
 * Translates a single text to targetLang ('fr' | 'ar').
 * Never throws: falls back to original text if all providers fail.
 */
async function translateText(text, targetLang) {
  if (!text || typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (!trimmed) return '';

  if (!needsTranslation(trimmed, targetLang)) {
    return trimmed;
  }

  const dictHit = lookupDict(trimmed, targetLang);
  if (dictHit) return dictHit;

  const isMixed = hasArabicChars(trimmed) && hasLatinChars(trimmed);
  const srcLang = isMixed ? 'auto' : (hasArabicChars(trimmed) ? 'ar' : 'fr');
  const cacheKey = `${srcLang}:${targetLang}:${trimmed}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  const providers = [
    () => translateViaGoogle(trimmed, srcLang, targetLang),
    () => translateViaVitalets(trimmed, targetLang),
    () => translateViaMyMemory(trimmed, srcLang, targetLang),
  ];

  for (const runProvider of providers) {
    try {
      const result = await runProvider();
      if (result && result !== trimmed) {
        setCache(cacheKey, result);
        return result;
      }
    } catch {
      // Try next provider
    }
  }

  return trimmed;
}

/**
 * Given a primary text and optional manual overrides (fr, ar),
 * returns { fr, ar }. Never stores untranslated Arabic inside `fr`.
 */
async function buildBilingualPair(primaryText, manualFr, manualAr) {
  const base = (primaryText || manualFr || manualAr || '').trim();
  if (!base) return { fr: '', ar: '' };

  const frInput = (manualFr && manualFr.trim() && !hasArabicChars(manualFr))
    ? manualFr.trim()
    : (!hasArabicChars(base) ? base : '');
  const arInput = (manualAr && manualAr.trim() && hasArabicChars(manualAr))
    ? manualAr.trim()
    : (hasArabicChars(base) && !hasLatinChars(base) ? base : '');

  const [frRaw, arRaw] = await Promise.all([
    frInput ? Promise.resolve(frInput) : translateText(base, 'fr'),
    arInput ? Promise.resolve(arInput) : translateText(base, 'ar'),
  ]);

  const fr = frRaw && !hasArabicChars(frRaw) ? frRaw : '';
  const ar = arRaw || base;

  return { fr, ar };
}

/**
 * Batch translates an array of texts to targetLang.
 */
async function translateBatch(texts, targetLang) {
  if (!Array.isArray(texts) || !['fr', 'ar'].includes(targetLang)) return {};
  const unique = [...new Set(texts.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim()))].slice(0, 50);
  const entries = await Promise.all(
    unique.map(async (text) => [text, await translateText(text, targetLang)])
  );
  return Object.fromEntries(entries);
}

module.exports = {
  detectLang,
  translateText,
  buildBilingualPair,
  translateBatch,
};
