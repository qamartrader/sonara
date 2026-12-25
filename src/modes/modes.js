'use strict';
/** Writing modes: trending dictation tools format per app/context
 * (professional email, casual chat, structured notes, code).
 * Sonara does it locally with plain rules — no cloud, no LLM.
 * Pure helpers; main.js owns Documents/Sonara/mode.json. */
const MODES = ['normal', 'professional', 'casual', 'notes', 'code'];
const ALIASES = {
  normal: 'normal', aam: 'normal', off: 'normal', band: 'normal',
  professional: 'professional', daftar: 'professional', email: 'professional',
  casual: 'casual', dostana: 'casual', chat: 'casual',
  notes: 'notes', note: 'notes', points: 'notes',
  code: 'code', coding: 'code', programmer: 'code',
};
function normalizeMode(name) {
  return ALIASES[String(name || '').toLowerCase().trim()] || null;
}
function tidy(text) {
  return String(text || '').replace(/\s+/g, ' ')
    .replace(/\s+([,.!?;:])/g, '$1').trim();
}
function applyMode(text, mode) {
  const m = normalizeMode(mode) || 'normal';
  const raw = String(text || '');
  if (!raw.trim() || m === 'normal' || m === 'code') return raw.trim();
  if (m === 'casual') return tidy(raw);
  if (m === 'notes') {
    return tidy(raw).split(/(?<=[.!?])\s+/)
      .map((s) => s.replace(/[.!?]+$/, '').trim()).filter(Boolean)
      .map((s) => `- ${s}`).join('\n');
  }
  // professional: sentence case, standalone i -> I, ending period.
  let out = tidy(raw).replace(/\bi\b/g, 'I')
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g,
      (s) => s.toUpperCase());
  if (out && !/[.!?]$/.test(out)) out += '.';
  return out;
}
function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    return normalizeMode(data && data.mode) || 'normal';
  } catch { return 'normal'; }
}
module.exports = { MODES, normalizeMode, applyMode, parseStore };
