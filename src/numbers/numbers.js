'use strict';
/** Smart numbers (v1.3.0): trending dictation tools (Handy, OpenWhispr,
 * Psyflow) write numbers the way you would type them. Sonara does it
 * locally with plain rules — no cloud, no LLM, no key: spoken numbers
 * in typed/copied/snippet text become digits ("panch sau rupay" ->
 * "500 rupay", "twenty five percent" -> "25%"), in Hindi, Roman Urdu,
 * Urdu and English. Commands are never rewritten and code mode stays
 * exact. "Numbers band karo" turns it off.
 * Pure helpers; main.js owns Documents/Sonara/numbers.json. */

// Small values: 0-19 and the round tens, in all four languages.
const SMALL = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
  // Roman Urdu / Hindi transliteration
  sifar: 0, ek: 1, do: 2, teen: 3, chaar: 4, char: 4, paanch: 5, panch: 5,
  chhe: 6, chhay: 6, saat: 7, aath: 8, nau: 9, das: 10, gyarah: 11,
  barah: 12, terah: 13, chaudah: 14, pandrah: 15, solah: 16, satrah: 17,
  atharah: 18, unnees: 19, bees: 20, ikkees: 21, baees: 22, taees: 23,
  chaubees: 24, pachchees: 25, chhabbees: 26, sattaees: 27, athaees: 28,
  untees: 29, tees: 30, iktees: 31, battees: 32, taintees: 33,
  chauntees: 34, paintees: 35, chhattees: 36, saintees: 37, arhtees: 38,
  untaalees: 39, chalees: 40, iktaalees: 41, bayalees: 42, taintalees: 43,
  chavalees: 44, paintalees: 45, chhiyalees: 46, saintalees: 47,
  arhtalees: 48, unchaas: 49, pachaas: 50, pachas: 50, ikyavan: 51,
  bavan: 52, tirpan: 53, chauvan: 54, pachpan: 55, chhappan: 56,
  satavan: 57, athavan: 58, unsath: 59, saath: 60, iksath: 61, basath: 62,
  tirsath: 63, chaunsath: 64, painsath: 65, chhiyasath: 66, sarsath: 67,
  arsath: 68, unhattar: 69, sattar: 70, ikhattar: 71, bahattar: 72,
  tihattar: 73, chauhattar: 74, pachhattar: 75, chhihattar: 76,
  sathattar: 77, athhattar: 78, unasi: 79, unnavve: 79, assi: 80, ikasi: 81, bayasi: 82,
  tirasi: 83, chaurasi: 84, pachasi: 85, chhiyasi: 86, satasi: 87,
  athasi: 88, navasi: 89, nawasi: 89, navvay: 90, nabbay: 90, navve: 90,
  navay: 90, nabbe: 90, ikyanvay: 91, ikyanve: 91,
  banvay: 92, banve: 92, tiranvay: 93, tiranve: 93, chauranvay: 94,
  chauranve: 94, pachanvay: 95, pachanve: 95, chhiyanvay: 96, chhiyanve: 96,
  satanvay: 97, satanve: 97, athanvay: 98, athanve: 98, ninyanvay: 99, ninyanve: 99,
  // Hindi (Devanagari)
  'शून्य': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
  'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'ग्यारह': 11,
  'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'सोलह': 16,
  'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20, 'पच्चीस': 25,
  'तीस': 30, 'चालीस': 40, 'पचास': 50, 'साठ': 60, 'सत्तर': 70,
  'अस्सी': 80, 'नब्बे': 90,
  // Urdu script
  'صفر': 0, 'ایک': 1, 'دو': 2, 'تین': 3, 'چار': 4, 'پانچ': 5, 'چھ': 6,
  'سات': 7, 'آٹھ': 8, 'نو': 9, 'دس': 10, 'گیارہ': 11, 'بارہ': 12,
  'تیرہ': 13, 'چودہ': 14, 'پندرہ': 15, 'سولہ': 16, 'سترہ': 17,
  'اٹھارہ': 18, 'انیس': 19, 'بیس': 20, 'پچیس': 25, 'تیس': 30,
  'چالیس': 40, 'پچاس': 50, 'ساٹھ': 60, 'ستر': 70, 'اسی': 80, 'نوے': 90,
};
// Scales multiply what came before (or stand alone: "hazaar" = 1000).
const SCALE = {
  hundred: 100, sau: 100, 'सौ': 100, 'سو': 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, 'हज़ार': 1000, 'हजार': 1000,
  'ہزار': 1000,
  lakh: 100000, lac: 100000, 'लाख': 100000, 'لاکھ': 100000,
  million: 1000000,
  crore: 10000000, karor: 10000000, 'करोड़': 10000000, 'کروڑ': 10000000,
  billion: 1000000000,
};
// Everyday halves people actually dictate, only before a unit.
const FRACTION = { dedh: 1.5, dhai: 2.5, 'डेढ़': 1.5, 'ढाई': 2.5,
  'ڈیڑھ': 1.5, 'ڈھائی': 2.5 };
// A lone small number ("das") is only a number when a unit follows —
// otherwise "ek banda aaya" stays words, the way you would write it.
const UNITS = new Set([
  'minute', 'minutes', 'min', 'ghanta', 'ghante', 'ghanton', 'hour',
  'hours', 'second', 'seconds', 'sec', 'din', 'dino', 'day', 'days',
  'hafta', 'hafte', 'week', 'weeks', 'mahina', 'mahine', 'month', 'months',
  'saal', 'year', 'years', 'rupay', 'rupees', 'rupee', 'rs', 'pkr',
  'dollar', 'dollars', 'percent', 'feesad', '%', 'kilo', 'kg', 'gram',
  'grams', 'litre', 'liter', 'litres', 'liters', 'meter', 'metre',
  'meters', 'metres', 'km', 'baje', 'log', 'people', 'dafa', 'times',
  'page', 'pages', 'item', 'items', 'mb', 'gb', 'tb',
  'मिनट', 'घंटे', 'घंटा', 'रुपये', 'प्रतिशत', 'साल', 'दिन', 'बजे', 'लोग',
  'منٹ', 'گھنٹے', 'گھنٹا', 'روپے', 'فیصد', 'سال', 'دن', 'بجے', 'لوگ',
]);
const PERCENT = new Set(['percent', 'feesad', 'प्रतिशत', 'فیصد']);
const CONNECTORS = new Set(['and', 'aur', 'और', 'اور']);

// Devanagari, Urdu and Arabic-Indic digits become plain digits too.
function normalizeDigits(text) {
  return String(text || '').replace(/[०-९۰-۹٠-٩]/g, (ch) => {
    const code = ch.codePointAt(0);
    if (code >= 0x966 && code <= 0x96f) return String(code - 0x966);
    if (code >= 0x6f0 && code <= 0x6f9) return String(code - 0x6f0);
    return String(code - 0x660);
  });
}

function wordValue(word) {
  if (Object.hasOwn(SMALL, word)) return { kind: 'small', value: SMALL[word] };
  if (Object.hasOwn(SCALE, word)) return { kind: 'scale', value: SCALE[word] };
  if (Object.hasOwn(FRACTION, word)) return { kind: 'fraction', value: FRACTION[word] };
  return null;
}

// "panch sau pachaas" -> 550, "do lakh" -> 200000, "twenty five" -> 25.
function phraseValue(words) {
  let total = 0;
  let current = 0;
  let lastScale = 0;
  for (const word of words) {
    const part = wordValue(word);
    if (!part) return null;
    if (part.kind === 'fraction') {
      if (words.length !== 1) return null;
      return part.value;
    }
    if (part.kind === 'small') {
      current += part.value;
    } else if (part.value === 100) {
      current = (current || 1) * 100;
    } else {
      // Scales must descend: "do lakh pachaas hazaar" is a number,
      // "hazaar lakh" is not.
      if (lastScale && part.value >= lastScale) return null;
      total += (current || 1) * part.value;
      current = 0;
      lastScale = part.value;
    }
  }
  return total + current;
}

function formatNumbers(text) {
  const source = normalizeDigits(text);
  // Tokens with their separators, so spacing and punctuation survive.
  const tokens = [];
  const re = /[^\s]+/g;
  let match;
  let lastEnd = 0;
  while ((match = re.exec(source)) !== null) {
    tokens.push({ sep: source.slice(lastEnd, match.index), raw: match[0] });
    lastEnd = match.index + match[0].length;
  }
  const tail = source.slice(lastEnd);
  const core = (raw) => raw.replace(/^[("'`]+/, '').replace(/[.,!?;:)"'`]+$/, '');
  const lead = (raw) => raw.slice(0, raw.length - raw.replace(/^[("'`]+/, '').length);
  const trail = (raw) => raw.slice(lead(raw).length + core(raw).length);
  const wordsOf = (raw) => core(raw).toLowerCase().split('-').filter(Boolean);
  const isNumberToken = (raw) => {
    const words = wordsOf(raw);
    return words.length > 0 && words.every((w) => wordValue(w));
  };

  let out = '';
  let i = 0;
  while (i < tokens.length) {
    if (!isNumberToken(tokens[i].raw)) {
      out += tokens[i].sep + tokens[i].raw;
      i += 1;
      continue;
    }
    // Grow the longest number phrase: number words, with an optional
    // "and/aur" between them ("one hundred and five").
    let j = i;
    const words = [];
    while (j < tokens.length) {
      if (isNumberToken(tokens[j].raw)) {
        words.push(...wordsOf(tokens[j].raw));
        j += 1;
      } else if (CONNECTORS.has(core(tokens[j].raw).toLowerCase()) &&
                 j + 1 < tokens.length && isNumberToken(tokens[j + 1].raw) &&
                 words.some((w) => wordValue(w).kind === 'scale')) {
        j += 1; // skip the connector, keep growing
      } else break;
    }
    let value = phraseValue(words);
    let end = j; // first token after the phrase
    // Decimal: "do point paanch" -> 2.5 (single digits after point).
    if (value !== null && Number.isInteger(value) && end < tokens.length &&
        ['point', 'dot'].includes(core(tokens[end].raw).toLowerCase())) {
      const digits = [];
      let k = end + 1;
      while (k < tokens.length && isNumberToken(tokens[k].raw)) {
        const w = wordsOf(tokens[k].raw);
        if (w.length !== 1 || !(w[0] in SMALL) || SMALL[w[0]] > 9) break;
        digits.push(String(SMALL[w[0]]));
        k += 1;
      }
      if (digits.length) {
        value = Number(`${value}.${digits.join('')}`);
        end = k;
      }
    }
    const nextCore = end < tokens.length
      ? core(tokens[end].raw).toLowerCase() : '';
    const hasScale = words.some((w) => wordValue(w).kind === 'scale');
    const isFraction = words.some((w) => wordValue(w).kind === 'fraction');
    if (value === null) { // not a real number phrase: leave it as spoken
      for (let k = i; k < j; k += 1) out += tokens[k].sep + tokens[k].raw;
      i = j;
      continue;
    }
    const convert = value !== null && (
      hasScale || words.length > 1 || value >= 20 ||
      UNITS.has(nextCore) || nextCore === '%');
    if (!convert || (isFraction && !UNITS.has(nextCore))) {
      out += tokens[i].sep + tokens[i].raw;
      i += 1;
      continue;
    }
    out += tokens[i].sep + lead(tokens[i].raw) + String(value) +
      trail(tokens[end - 1].raw);
    i = end;
    // "pachaas percent" reads better as "50%".
    if (i < tokens.length && PERCENT.has(core(tokens[i].raw).toLowerCase())) {
      out += '%' + trail(tokens[i].raw);
      i += 1;
    }
  }
  return out + tail;
}

function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    return !(data && data.numbers === false); // default ON
  } catch { return true; }
}
module.exports = { SMALL, SCALE, UNITS, formatNumbers, normalizeDigits, parseStore };
