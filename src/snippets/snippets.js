'use strict';
/** Voice snippets: short spoken name -> full text, stored locally only.
 * Pure helpers (no fs) so they are unit-testable; main.js owns the file. */
function normalizeName(name) {
  return String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function upsertSnippet(store, name, text) {
  const key = normalizeName(name);
  const value = String(text || '').trim();
  if (!key || !value) return { ok: false, reason: 'name_or_text_missing' };
  if (key.length > 40 || value.length > 2000) return { ok: false, reason: 'too_long' };
  const next = { ...(store || {}), [key]: value };
  return { ok: true, store: next, name: key, text: value };
}
function findSnippet(store, name) {
  const key = normalizeName(name);
  const text = store && Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  return text ? { ok: true, name: key, text } : { ok: false, reason: 'not_found', name: key };
}
function listSnippets(store) {
  return Object.keys(store || {}).sort();
}
function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === 'string' && normalizeName(k)) clean[normalizeName(k)] = v;
    }
    return clean;
  } catch { return {}; }
}
/** Fill-in templates (v1.1.0): trending dictation tools ship
 * templates with placeholders. {date} {time} {day} in a snippet are
 * filled with the current local values when it is typed; unknown
 * placeholders are left exactly as written. */
function expandTemplate(text, now) {
  const d = now instanceof Date ? now : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const values = {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday',
      'Friday', 'Saturday'][d.getDay()],
  };
  return String(text || '').replace(/\{(date|time|day)\}/gi,
    (m, key) => values[key.toLowerCase()]);
}
module.exports = { normalizeName, upsertSnippet, findSnippet, listSnippets,
  parseStore, expandTemplate };
