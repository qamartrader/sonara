'use strict';
/**
 * Sonara — local command parser (pure JS, zero dependencies).
 *
 * Understands everyday commands in Roman Urdu, Urdu script, Punjabi
 * (Roman) and English, and turns them into structured actions:
 *
 *   parseCommand('Chrome kholo')
 *   // => { type: 'open_app', app: 'chrome', raw: 'Chrome kholo', language: 'roman-urdu' }
 *
 * Nothing here touches the OS. The executor decides how (and whether)
 * an action runs, and anything risky is flagged `requiresApproval`.
 */

// Canonical app id -> spoken aliases (Roman Urdu / Punjabi / English / Urdu).
const APP_ALIASES = {
  chrome: ['chrome', 'google chrome', 'کروم'],
  edge: ['edge', 'microsoft edge'],
  firefox: ['firefox', 'فائر فاکس'],
  notepad: ['notepad', 'note pad', 'نوٹ پیڈ'],
  calculator: ['calculator', 'calc', 'کیلکولیٹر', 'hisaab wali machine'],
  explorer: ['explorer', 'file explorer', 'files', 'my computer', 'فائل ایکسپلورر'],
  whatsapp: ['whatsapp', 'whats app', 'واٹس ایپ'],
  youtube: ['youtube', 'you tube', 'یوٹیوب'],
  vscode: ['vs code', 'vscode', 'visual studio code', 'code editor'],
  paint: ['paint', 'ms paint', 'پینٹ'],
  settings: ['settings', 'setting', 'سیٹنگز'],
  word: ['word', 'ms word', 'microsoft word'],
  excel: ['excel', 'ms excel', 'microsoft excel'],
  powerpoint: ['powerpoint', 'power point', 'ppt'],
  spotify: ['spotify'],
  terminal: ['terminal', 'cmd', 'command prompt', 'powershell', 'ٹرمینل'],
  camera: ['camera', 'کیمرہ'],
  photos: ['photos', 'gallery', 'تصاویر'],
};

// Verbs that mean "open / launch" across the supported languages.
const OPEN_VERBS = [
  'kholo', 'khol do', 'khol de', 'khol', 'chalao', 'chala do', 'start karo',
  'open karo', 'open kar do', 'open', 'launch karo', 'launch', 'lao', 'le aao',
  'کھولو', 'کھول دو', 'چلاؤ', 'شروع کرو',
];
const CLOSE_VERBS = [
  'band karo', 'band kar do', 'band kar de', 'band kar', 'close karo',
  'close kar do', 'close', 'بند کرو', 'بند کر دو',
];

// Actions that must never run without the user saying yes first.
const RISKY_PATTERNS = [
  { verb: 'send', re: /(?:\b(?:bhej do|bhej dena|send karo|send kar do|send it)\b|بھیج دو)/ },
  { verb: 'delete', re: /(?:\b(?:delete karo|delete kar do|delete|hata do|mita do)\b|ڈیلیٹ کرو|حذف کرو)/ },
  { verb: 'purchase', re: /(?:\b(?:khareedo|kharid lo|buy karo|buy|order karo|order kar do|checkout)\b|خریدو|آرڈر کرو)/ },
  { verb: 'pay', re: /(?:\b(?:payment karo|pay karo|pay kar do|paise bhej)\b|رقم بھیجو|ادائیگی کرو)/ },
  { verb: 'shutdown', re: /\b(shutdown karo|shut down|computer band|pc band|restart karo|restart)\b/ },
];

function normalize(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[.!?،۔]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectLanguage(text) {
  if (/[\u0600-\u06FF]/.test(text)) return 'urdu';
  if (/\b(kholo|karo|kar do|neeche|upar|awaz|likho|banao|band|lo)\b/.test(text)) {
    return 'roman-urdu';
  }
  return 'english';
}

function findApp(text) {
  // Longest alias first so "google chrome" wins over "chrome".
  const entries = Object.entries(APP_ALIASES)
    .flatMap(([app, aliases]) => aliases.map((alias) => [alias, app]))
    .sort((a, b) => b[0].length - a[0].length);
  for (const [alias, app] of entries) {
    if (text.includes(alias)) return app;
  }
  return null;
}

function stripWords(text, words) {
  let out = ` ${text} `;
  for (const w of words) out = out.split(` ${w} `).join(' ');
  return out.trim().replace(/\s+/g, ' ');
}

/**
 * Parse one spoken/typed command into a structured action.
 * Always returns an object; unknown input => { type: 'unknown' }.
 */
function parseCommand(input) {
  const raw = String(input || '').trim();
  const text = normalize(raw);
  const base = { raw, language: detectLanguage(text) };
  if (!text) return { ...base, type: 'unknown', reason: 'empty' };

  // 1) Risky verbs first: they must be flagged even inside other phrasing.
  for (const { verb, re } of RISKY_PATTERNS) {
    if (re.test(text)) {
      return { ...base, type: 'risky', verb, requiresApproval: true };
    }
  }

  // 2) Screenshot: "screenshot lo", "tasveer kheench lo", "اسکرین شاٹ لو"
  if (/\b(screenshot|screen shot|tasveer kheench|tasveer lo)\b/.test(text) ||
      text.includes('اسکرین شاٹ')) {
    return { ...base, type: 'screenshot' };
  }

  // 3) Side by side: "Chrome aur Notepad side by side laga do"
  if (/\b(side by side|saath saath|naal naal|barabar laga)\b/.test(text) ||
      text.includes('ساتھ ساتھ')) {
    const apps = [];
    for (const [app, aliases] of Object.entries(APP_ALIASES)) {
      if (aliases.some((a) => text.includes(a))) apps.push(app);
    }
    return { ...base, type: 'window_arrange', position: 'side_by_side', apps };
  }

  // 4) Window position: "window left kar do", "daayein taraf", "بائیں طرف"
  if (/\b(window|khidki)\b/.test(text) || /\b(left|right|daayein|baayein|dayen|bayen)\b.*\b(kar do|karo|laga do)\b/.test(text) ||
      text.includes('بائیں طرف') || text.includes('دائیں طرف')) {
    let position = null;
    if (/\b(left|baayein|bayen|khabe)\b/.test(text) || text.includes('بائیں')) position = 'left';
    if (/\b(right|daayein|dayen|sajje)\b/.test(text) || text.includes('دائیں')) position = 'right';
    if (/\b(maximize|bari kar|full screen|poori screen)\b/.test(text)) position = 'maximize';
    if (/\b(minimize|chhoti kar)\b/.test(text)) position = 'minimize';
    if (position) return { ...base, type: 'window_arrange', position, apps: [] };
  }

  // 5) New tab: "naya tab kholo", "new tab mein youtube", "نیا ٹیب"
  if (/\b(naya tab|naye tab|new tab|nayi tab|ik hor tab)\b/.test(text) ||
      text.includes('نیا ٹیب')) {
    const app = findApp(text);
    const query = stripWords(text, [
      'naya tab', 'naye tab', 'new tab', 'nayi tab', 'ik hor tab', 'mein', 'me', 'kholo',
      'khol do', 'open karo', 'open', 'karo', 'نیا ٹیب', 'کھولو', 'میں',
      ...(app ? APP_ALIASES[app] : []),
    ]);
    return { ...base, type: 'new_tab', app, query: query || null };
  }

  // 6) Volume: "awaz barhao", "volume kam karo", "mute kar do", "آواز بڑھاؤ"
  if (/\b(volume|awaz|awaaz|sound)\b/.test(text) || text.includes('آواز') ||
      /\b(mute|unmute)\b/.test(text)) {
    if (/\b(mute|band kar do|chup)\b/.test(text) && !/\bunmute\b/.test(text)) {
      return { ...base, type: 'volume', direction: 'mute' };
    }
    if (/\b(barhao|barha do|zyada|up|tez|vadda|وڈا)\b/.test(text) || text.includes('بڑھاؤ')) {
      return { ...base, type: 'volume', direction: 'up' };
    }
    if (/\b(kam karo|kam kar do|ghat|down|halki|نیچے)\b/.test(text) || text.includes('کم کرو')) {
      return { ...base, type: 'volume', direction: 'down' };
    }
    if (/\bunmute\b/.test(text)) return { ...base, type: 'volume', direction: 'unmute' };
  }

  // 7) Scroll: "neeche scroll karo", "aadha page upar", "thalle jao", "نیچے سکرول"
  if (/\b(scroll|neeche jao|upar jao|thalle|utte)\b/.test(text) ||
      text.includes('سکرول')) {
    const up = /\b(upar|up|utte|اوپر)\b/.test(text) || text.includes('اوپر');
    const amount = /\b(aadha|half|adha)\b/.test(text) ? 'half'
      : /\b(poora|full|akhir|end)\b/.test(text) ? 'full' : 'step';
    return { ...base, type: 'scroll', direction: up ? 'up' : 'down', amount };
  }

  // 8) Search: "search karo lahore weather", "google par ... dhoondo", "تلاش کرو"
  const searchMatch = text.match(
    /^(?:search karo|search kar do|search|google karo|google par|dhoondo|dhoondho|talash karo|تلاش کرو)\s+(.+)$/,
  ) || text.match(/^(.+?)\s+(?:search karo|google karo|dhoondo|تلاش کرو)$/);
  if (searchMatch) {
    return { ...base, type: 'search', query: searchMatch[1].trim() };
  }

  // 9) Note: "note banao meeting kal das baje", "note likho ...", "نوٹ بناؤ ..."
  const noteMatch = text.match(
    /^(?:note banao|note bana do|note likho|note karo|yaad dehani|نوٹ بناؤ|نوٹ لکھو)\s*:?\s*(.*)$/,
  );
  if (noteMatch) {
    return { ...base, type: 'note', text: noteMatch[1].trim() || null };
  }

  // 10) Type: "likho hello doston", "type karo ...", "لکھو ..."
  const typeMatch = text.match(/^(?:likho|likh do|type karo|type kar do|type|لکھو)\s*:?\s+(.+)$/);
  if (typeMatch) {
    // Keep the user's original casing for the typed text.
    const idx = raw.toLowerCase().indexOf(typeMatch[1]);
    return { ...base, type: 'type_text', text: idx >= 0 ? raw.slice(idx).trim() : typeMatch[1] };
  }

  // 11) Press enter / click basics.
  if (/\b(enter dabao|enter karo|press enter)\b/.test(text)) {
    return { ...base, type: 'press_key', key: 'enter' };
  }
  if (/\b(click karo|click kar do|click)\b/.test(text)) {
    return { ...base, type: 'click' };
  }

  // 12) Close: "chrome band karo", "window band kar do", "بند کرو"
  if (CLOSE_VERBS.some((v) => text.includes(v))) {
    return { ...base, type: 'close_app', app: findApp(text) };
  }

  // 13) Open app / site: "chrome kholo", "youtube chalao", "کروم کھولو"
  const app = findApp(text);
  if (app && (OPEN_VERBS.some((v) => text.includes(v)) || text.split(' ').length <= 3)) {
    return { ...base, type: 'open_app', app };
  }
  if (OPEN_VERBS.some((v) => text.includes(v))) {
    const target = stripWords(text, OPEN_VERBS);
    if (target) return { ...base, type: 'open_app', app: null, target };
  }

  return { ...base, type: 'unknown' };
}

module.exports = { parseCommand, normalize, APP_ALIASES };
