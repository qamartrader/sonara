'use strict';
/** Dictation polish (v1.2.0): trending dictation tools (OpenDictate,
 * SayIt, VoiceDeck, Amical) lead with AI cleanup of filler words and
 * stumbles. Sonara does the safe part locally with plain rules — no
 * cloud, no LLM, no key: filler sounds and repeated words are removed
 * from typed/copied/snippet text only, never from commands, and
 * never in code mode. "Polish band karo" turns it off.
 * Pure helpers; main.js owns Documents/Sonara/polish.json. */
// Filler sounds/phrases people say while thinking, in all four
// languages. Whole words only, so real words containing them survive.
const FILLERS = [
  'um', 'uh', 'uhm', 'erm', 'hmm', 'you know', 'i mean',
  'matlab ke', 'yaani ke', 'wo kya kehte hain',
  'मतलब', 'यानी', 'مطلب', 'یعنی',
];
function polishText(text) {
  let out = String(text || '');
  if (!out.trim()) return out.trim();
  for (const filler of FILLERS) {
    const escaped = filler.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Filler at the start, between commas, or standing alone.
    out = out.replace(new RegExp(`(^|[\\s,])${escaped}(?=[\\s,.!?;:]|$)`, 'gi'), '$1');
  }
  // Stuttered repeat: "the the report" -> "the report" (case-insensitive,
  // keeps the first spelling). Numbers and single letters are left alone.
  out = out.replace(/\b([A-Za-z\u0900-\u097F\u0600-\u06FF]{2,})(\s+)\1\b/gi, '$1');
  out = out.replace(/\s+/g, ' ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/([,.!?;:])\1+/g, '$1')
    .replace(/^[,;:\s]+/, '')
    .trim();
  return out;
}
function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    return !(data && data.polish === false); // default ON
  } catch { return true; }
}
module.exports = { FILLERS, polishText, parseStore };
