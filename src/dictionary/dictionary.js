'use strict';
/** Personal dictionary: spoken form -> exact written form, local only.
 * Names and terms voice tools keep misspelling ("qamar" -> "Qamar",
 * "sonara" -> "Sonara") are fixed when Sonara types or copies text.
 * Pure helpers (no fs) so they are unit-testable; main.js owns the file. */
function normalizeWord(word) {
  return String(word || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function upsertWord(store, spoken, written) {
  const key = normalizeWord(spoken);
  const value = String(written || '').trim();
  if (!key || !value) return { ok: false, reason: 'word_or_spelling_missing' };
  if (key.length > 40 || value.length > 80) return { ok: false, reason: 'too_long' };
  const next = { ...(store || {}), [key]: value };
  return { ok: true, store: next, spoken: key, written: value };
}
function listWords(store) {
  return Object.keys(store || {}).sort()
    .map((spoken) => ({ spoken, written: store[spoken] }));
}
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/** Replace whole spoken forms with their exact spelling. Longest first
 * so "agent house" wins over "agent"; never touches part of a word. */
function applyDictionary(text, store) {
  let out = String(text || '');
  const entries = Object.entries(store || {})
    .filter(([k, v]) => normalizeWord(k) && typeof v === 'string' && v.trim())
    .sort((a, b) => b[0].length - a[0].length);
  for (const [spoken, written] of entries) {
    const re = new RegExp(
      `(?<![\\p{L}\\p{N}_])${escapeRegExp(normalizeWord(spoken))}(?![\\p{L}\\p{N}_])`,
      'giu');
    out = out.replace(re, written.trim());
  }
  return out;
}
function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === 'string' && normalizeWord(k) && v.trim()) {
        clean[normalizeWord(k)] = v.trim();
      }
    }
    return clean;
  } catch { return {}; }
}
module.exports = { normalizeWord, upsertWord, listWords, applyDictionary, parseStore };
