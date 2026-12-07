const path = require('path');
const fs = require('fs');
const { convertArabic } = require('arabic-reshaper');
const bidiFactory = require('bidi-js');

const bidi = bidiFactory();

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const FONT_PATH = path.join(__dirname, '../assets/fonts/Almarai-Regular.ttf');

function hasArabic(text) {
  return ARABIC_REGEX.test(String(text || ''));
}

/**
 * Reshapes Arabic letters into connected presentation forms and applies
 * Unicode Bidi reordering so PDFKit renders Arabic & mixed Arabic/French text cleanly.
 */
function shapePdfText(text) {
  if (!text) return '';
  const str = String(text);
  if (!hasArabic(str)) return str;

  const lines = str.split('\n');
  return lines
    .map((line) => {
      if (!hasArabic(line)) return line;
      const reshaped = convertArabic(line);
      const levels = bidi.getEmbeddingLevels(reshaped, 'ltr');
      const indices = bidi.getReorderedIndices(reshaped, levels);
      return indices.map((i) => reshaped[i]).join('');
    })
    .join('\n');
}

function getArabicFontPath() {
  return fs.existsSync(FONT_PATH) ? FONT_PATH : null;
}

module.exports = {
  hasArabic,
  shapePdfText,
  getArabicFontPath,
};
