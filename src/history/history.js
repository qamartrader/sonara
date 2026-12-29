'use strict';
/** Dictation history: recent typed/copied text, local only.
 * Trending dictation tools keep a searchable history so a lost
 * dictation can be copied again in one click. Sonara keeps the
 * last 50 entries in Documents/Sonara/history.json — no cloud.
 * Pure helpers (no fs) so they are unit-testable; main.js owns file. */
const MAX_ENTRIES = 50;
const MAX_TEXT = 2000;
function cleanEntry(e) {
  if (!e || typeof e.text !== 'string' || !e.text.trim()) return null;
  return { text: e.text.trim().slice(0, MAX_TEXT),
    kind: e.kind === 'clipboard' ? 'clipboard' : 'typed',
    at: typeof e.at === 'string' ? e.at : null };
}
/** Newest first. Consecutive duplicates collapse (re-typing the same
 * line must not flood history); list is capped at MAX_ENTRIES. */
function addEntry(entries, text, kind, at) {
  const entry = cleanEntry({ text, kind, at: at || new Date().toISOString() });
  const list = (Array.isArray(entries) ? entries : []).map(cleanEntry).filter(Boolean);
  if (!entry) return list.slice(0, MAX_ENTRIES);
  if (list[0] && list[0].text === entry.text) return list.slice(0, MAX_ENTRIES);
  return [entry, ...list].slice(0, MAX_ENTRIES);
}
function searchHistory(entries, query) {
  const q = String(query || '').toLowerCase().trim();
  const list = (Array.isArray(entries) ? entries : []).map(cleanEntry).filter(Boolean);
  if (!q) return list;
  return list.filter((e) => e.text.toLowerCase().includes(q));
}
function latestEntry(entries) {
  const list = (Array.isArray(entries) ? entries : []).map(cleanEntry).filter(Boolean);
  return list[0] || null;
}
function parseStore(json) {
  try {
    const data = JSON.parse(json || '[]');
    if (!Array.isArray(data)) return [];
    return data.map(cleanEntry).filter(Boolean).slice(0, MAX_ENTRIES);
  } catch { return []; }
}
/** History export (v1.1.0): trending dictation tools export history
 * (Markdown/JSON/CSV). Sonara writes one readable Markdown file the
 * user owns; newest first, kind and time kept, nothing uploaded. */
function formatExport(entries, exportedAt) {
  const list = (Array.isArray(entries) ? entries : [])
    .map(cleanEntry).filter(Boolean);
  const lines = ['# Sonara dictation history', '',
    `Exported: ${exportedAt || new Date().toISOString()}`,
    `Entries: ${list.length}`, ''];
  for (const e of list) {
    lines.push(`- [${e.kind}]${e.at ? ` ${e.at}` : ''} — ${e.text}`);
  }
  return lines.join('\n') + '\n';
}
/** Dictation stats (v1.2.0): trending dictation tools show usage
 * stats (words dictated, time saved). Computed from the local
 * history only; typing estimate is 40 words per minute. */
function stats(entries) {
  const list = (Array.isArray(entries) ? entries : [])
    .map(cleanEntry).filter(Boolean);
  let words = 0, characters = 0, typed = 0, clipboard = 0, longest = 0;
  for (const e of list) {
    const w = e.text.split(/\s+/).filter(Boolean).length;
    words += w; characters += e.text.length;
    if (e.kind === 'clipboard') clipboard++; else typed++;
    if (w > longest) longest = w;
  }
  return { entries: list.length, words, characters, typed, clipboard,
    longestWords: longest,
    typingMinutesSaved: Math.round(words / 40 * 10) / 10 };
}
module.exports = { MAX_ENTRIES, addEntry, searchHistory, latestEntry,
  parseStore, formatExport, stats };
