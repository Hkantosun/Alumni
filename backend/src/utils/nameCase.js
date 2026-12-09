/**
 * Name casing for display: "HAKAN TOSUN" or "hakan tosun" becomes "Hakan Tosun".
 * Some accounts (for example university Google accounts) give names in capitals.
 * Turkish rules are used, so "İLKER IŞIK" becomes "İlker Işık".
 * A word with mixed case ("McDonald", "DeLuca") is left as it is.
 */
const LOCALE = 'tr-TR';

function fixWord(word) {
  const lower = word.toLocaleLowerCase(LOCALE);
  const upper = word.toLocaleUpperCase(LOCALE);
  if (word !== lower && word !== upper) return word;
  // Capitalise each part of a hyphenated or apostrophe name: "AYŞE-NUR" -> "Ayşe-Nur"
  return lower.replace(/(^|[-'’])(\p{L})/gu, (m, sep, ch) => sep + ch.toLocaleUpperCase(LOCALE));
}

function normalizeName(name) {
  if (typeof name !== 'string') return name;
  return name.trim().split(/\s+/).filter(Boolean).map(fixWord).join(' ');
}

module.exports = { normalizeName };
