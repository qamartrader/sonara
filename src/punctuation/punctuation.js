'use strict';
/** Spoken punctuation (v1.4.0): trending dictation tools (notype,
 * VoiceFlow, opentypeless) turn spoken marks into real punctuation.
 * Sonara does it locally in Hindi, Roman Urdu, Urdu and English:
 * "kal aao ga full stop" -> "kal aao ga.", "theek hai sawaliya nishan"
 * -> "theek hai?". Typed/copied/snippet text only; commands are
 * never rewritten and code mode stays exact. "Punctuation band karo"
 * turns it off. Pure helpers; main.js owns punctuation.json. */

const MARKS = [
  // Longest phrases first so "question mark" wins over "mark"-like words.
  [/(?:question mark|sawaliya nishan|sawal ka nishan|प्रश्न चिह्न|प्रश्नचिह्न|سوالیہ نشان)/giu, '?'],
  [/(?:exclamation mark|exclamation point|hairat ka nishan|taajjub ka nishan|विस्मयादिबोधक चिह्न|فجائیہ نشان)/giu, '!'],
  [/(?:full stop|period|nuqta|khatma|पूर्ण विराम|فل اسٹاپ|ختمہ)/giu, '.'],
  [/(?:semi colon|semicolon|ardh viram|अर्ध विराम|نیم وقفہ)/giu, ';'],
  [/(?:comma|koma|alp viram|अल्प विराम|कॉमा|کاما)/giu, ','],
  [/(?:colon|do nuqtay|विसर्ग|دو نقطے)/giu, ':'],
  [/(?:open bracket|bracket kholo|कोष्ठक खोलो|بریکٹ کھولو)/giu, '('],
  [/(?:close bracket|bracket band karo|कोष्ठक बंद करो|بریکٹ بند کرو)/giu, ')'],
  [/(?:new paragraph|naya paragraph|naya para|नया पैराग्राफ|نیا پیراگراف)/giu, '\n\n'],
  [/(?:new line|nayi line|nai line|नई लाइन|نئی لائن)/giu, '\n'],
];

function formatPunctuation(text) {
  let out = String(text || '');
  for (const [pattern, mark] of MARKS) {
    if (mark === '(') {
      out = out.replace(new RegExp('\\s*' + pattern.source + '\\s*', 'gi'), ' (');
    } else if (mark === '\n' || mark === '\n\n') {
      out = out.replace(new RegExp('\\s*' + pattern.source + '\\s*', 'gi'), mark);
    } else {
      out = out.replace(new RegExp('\\s*' + '(?<![\\p{L}])' + pattern.source + '(?![\\p{L}])', 'giu'), mark);
    }
  }
  // Tidy: no space before closing marks, one space after sentence marks
  // when more text follows on the same line.
  out = out.replace(/\s+([.,!?;:)\]])/g, '$1');
  out = out.replace(/([.,!?;:])(?=[^\s\n])/g, '$1 ');
  out = out.replace(/\(\s+/g, '(').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n');
  return out.trim();
}

function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    return !(data && data.punctuation === false); // default ON
  } catch { return true; }
}
module.exports = { formatPunctuation, parseStore };
