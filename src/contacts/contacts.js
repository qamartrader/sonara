'use strict';
/** Smart contacts (v1.5.0): trending dictation tools (VoxScribe,
 * OpenDictate, Amical) lead with smart formatting that writes text
 * the way you would type it. Sonara does the contact part locally
 * in Hindi, Roman Urdu, Urdu and English: spoken email and website
 * addresses become real addresses — "qamar at gmail dot com" ->
 * "qamar@gmail.com", "github dot com slash qamartrader" ->
 * "github.com/qamartrader". Only a spoken dot before a known ending
 * (com, pk, org, ...) triggers it, so ordinary sentences that merely
 * contain "at" or "dot" stay untouched. Typed/copied/snippet text
 * only; commands are never rewritten and code mode stays exact.
 * "Email band karo" turns it off. Pure helpers; main.js owns
 * contacts.json. */

const DOT = '(?:dot|ڈاٹ|डॉट|बिंदु)';
const AT = '(?:at the rate|at sign|at|ایٹ|एट द रेट|एट)';
const SLASH = '(?:slash|سلیش|स्लैश)';
const UNDERSCORE = '(?:underscore|انڈر اسکور|अंडरस्कोर)';
const DASH = '(?:dash|hyphen|ڈیش|डैश)';
const WORD = '[\\p{L}\\p{N}]+(?:[-_][\\p{L}\\p{N}]+)*';
const TLD = '(?:com|pk|org|net|io|ai|co|in|edu|gov|info|me|dev|app|xyz|online|site|tech|store)';

// One address chunk: word (dot word)* dot TLD, with an optional
// spoken slash path after it ("github dot com slash qamartrader").
const DOMAIN = `${WORD}(?:\\s+${DOT}\\s+${WORD})*?\\s+${DOT}\\s+${TLD}` +
  `(?:\\s+${SLASH}\\s+${WORD}(?:\\s+${SLASH}\\s+${WORD})*)?`;

function joinAddress(spoken) {
  return spoken
    .replace(new RegExp(`\\s+${DOT}\\s+`, 'giu'), '.')
    .replace(new RegExp(`\\s+${SLASH}\\s+`, 'giu'), '/')
    .replace(/\s+/g, '');
}

function formatContacts(text) {
  let out = String(text || '');
  // Email: local part may itself use spoken underscore/dash/dot.
  const local = `${WORD}(?:\\s+(?:${UNDERSCORE}|${DASH}|${DOT})\\s+${WORD})*`;
  out = out.replace(
    new RegExp(`(?<![\\p{L}\\p{N}])(${local})\\s+${AT}\\s+(${DOMAIN})(?![\\p{L}\\p{N}])`, 'giu'),
    (_m, user, domain) => {
      const name = user
        .replace(new RegExp(`\\s+${UNDERSCORE}\\s+`, 'giu'), '_')
        .replace(new RegExp(`\\s+${DASH}\\s+`, 'giu'), '-')
        .replace(new RegExp(`\\s+${DOT}\\s+`, 'giu'), '.')
        .replace(/\s+/g, '');
      return `${name}@${joinAddress(domain)}`;
    });
  // Website: "www dot github dot com" or a bare "github dot com".
  out = out.replace(
    new RegExp(`(?<![\\p{L}\\p{N}@.])(www\\s+${DOT}\\s+${DOMAIN}|${DOMAIN})(?![\\p{L}\\p{N}])`, 'giu'),
    (m) => joinAddress(m));
  return out;
}

function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    return !(data && data.contacts === false); // default ON
  } catch { return true; }
}
module.exports = { formatContacts, parseStore };
