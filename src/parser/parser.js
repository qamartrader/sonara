'use strict';
/**
 * Sonara — local command parser (pure JS, zero dependencies).
 *
 * Understands everyday commands in Hindi, Roman Urdu, Urdu script
 * and English, and turns them into structured actions:
 *
 *   parseCommand('Chrome kholo')
 *   // => { type: 'open_app', app: 'chrome', raw: 'Chrome kholo', language: 'roman-urdu' }
 *
 * Nothing here touches the OS. The executor decides how (and whether)
 * an action runs, and anything risky is flagged `requiresApproval`.
 */

// Canonical app id -> spoken aliases (Hindi / Roman Urdu / English / Urdu).
const APP_ALIASES = {
  chrome: ['chrome', 'google chrome', 'کروم', 'क्रोम'],
  edge: ['edge', 'microsoft edge'],
  firefox: ['firefox', 'فائر فاکس'],
  notepad: ['notepad', 'note pad', 'نوٹ پیڈ', 'नोटपैड'],
  calculator: ['calculator', 'calc', 'کیلکولیٹر', 'hisaab wali machine', 'कैलकुलेटर'],
  explorer: ['explorer', 'file explorer', 'files', 'my computer', 'فائل ایکسپلورر'],
  whatsapp: ['whatsapp', 'whats app', 'واٹس ایپ', 'व्हाट्सएप'],
  youtube: ['youtube', 'you tube', 'یوٹیوب', 'यूट्यूब'],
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
  'کھولو', 'کھول دو', 'چلاؤ', 'شروع کرو', 'खोलो', 'खोल दो', 'चलाओ', 'शुरू करो',
];
const CLOSE_VERBS = [
  'band karo', 'band kar do', 'band kar de', 'band kar', 'close karo',
  'close kar do', 'close', 'بند کرو', 'بند کر دو', 'बंद करो', 'बंद कर दो',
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

// Spoken numbers (Hindi / Roman Urdu / English) for timers.
const NUMBER_WORDS = {
  ek: 1, ik: 1, one: 1, do: 2, two: 2, teen: 3, three: 3, chaar: 4, char: 4,
  four: 4, paanch: 5, panch: 5, five: 5, chhe: 6, chay: 6, six: 6,
  saat: 7, seven: 7, aath: 8, eight: 8, nau: 9, nine: 9, das: 10, ten: 10,
  pandrah: 15, fifteen: 15, bees: 20, twenty: 20, tees: 30, thirty: 30,
  chaalees: 40, forty: 40, pachaas: 50, fifty: 50, saath: 60, sixty: 60,
};

function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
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

  // 0) Wake phrase: "Sonara, Chrome kholo" / "Hey Sonara, awaz barhao".
  // Bare "Sonara" just wakes the bar; with a command, parse the rest.
  const wake = text.match(/^(?:hey |hi |oye |o )?sonara[\s,]+(.+)$/);
  if (wake) {
    const inner = parseCommand(wake[1]);
    return { ...inner, raw, wakePhrase: true };
  }
  if (/^(?:hey |hi )?sonara$/.test(text)) {
    return { ...base, type: 'wake', wakePhrase: true };
  }

  // 0b) Reminder: "das minute baad yaad dilao paani peena hai",
  // "remind me in 10 minutes to drink water", "5 minute baad yaad dilana meeting".
  const rem = text.match(/^(?:remind me in|yaad dilao|yaad dilana)\s+(\d{1,3}|[a-z]+)\s*(?:minutes|minute|min)\b\s*(?:baad|mein|later)?\s*(?:to\s+)?(.+)$/)
    || text.match(/^(\d{1,3}|[a-z]+)\s*(?:minutes|minute|min)\b\s+baad\s+(?:yaad dilao|yaad dilana|remind karo)\s+(.+)$/);
  if (rem) {
    const minutes = /^\d+$/.test(rem[1]) ? Number(rem[1]) : NUMBER_WORDS[rem[1]];
    if (minutes && minutes >= 1 && minutes <= 1440 && rem[2].trim()) {
      return { ...base, type: 'reminder', minutes, text: rem[2].trim() };
    }
    return { ...base, type: 'reminder', minutes: null, reason: 'minutes_missing' };
  }

  // 0c) Lock the PC: "pc lock karo", "computer lock kar do", "lock screen".
  if (/\b(pc|computer|screen|windows)\s+lock\b/.test(text) ||
      /\block\s+(karo|kar do|the pc|my pc|screen)\b/.test(text) ||
      text.includes('کمپیوٹر لاک')) {
    return { ...base, type: 'lock_pc' };
  }

  // 0d) Clipboard (v0.4.0): dictation tools live on copy/paste, so Sonara
  // speaks it too. "copy karo <text>" puts text on the clipboard verbatim
  // (safe even if the text itself mentions delete/send), bare "copy karo"
  // copies the current selection, "paste karo" / "chipka do" pastes.
  const clipSet = text.match(
    /^(?:copy karo|copy kar do|clipboard mein likho|clipboard me likho|clipboard par likho|clipboard mein daalo|copy this|कॉपी करो|کلپ بورڈ میں لکھو)\s*:?\s+(.+)$/,
  );
  if (clipSet) {
    const idx = raw.toLowerCase().indexOf(clipSet[1]);
    return { ...base, type: 'clipboard_set',
             text: idx >= 0 ? raw.slice(idx).trim() : clipSet[1] };
  }
  if (/^(?:paste karo|paste kar do|paste|chipka do|chipkao|पेस्ट करो|چسپاں کرو)$/.test(text)) {
    return { ...base, type: 'clipboard_paste' };
  }
  if (/^(?:ye copy karo|copy karo|copy kar do|copy selection|selected copy karo|कॉपी करो|کاپی کرو)$/.test(text)) {
    return { ...base, type: 'clipboard_copy' };
  }
  if (/^(?:sab select karo|select all|sab chun lo|सब चुनो|سارا منتخب کرو)$/.test(text)) {
    return { ...base, type: 'select_all' };
  }
  if (/^(?:clipboard parho|clipboard mein kya hai|clipboard me kya hai|what'?s in (?:the )?clipboard|read (?:the )?clipboard|کلپ بورڈ پڑھو)$/.test(text)) {
    return { ...base, type: 'clipboard_read' };
  }

  // 0e) Voice snippets (v0.5.0): trending dictation tools ship spoken
  // snippets/shortcuts. "Snippet banao salaam: Assalam o Alaikum" saves,
  // "Snippet salaam likho" types it, "Snippets dikhao" lists names.
  // Saved text is typed verbatim later, so save/use parse before risky
  // verbs: a snippet containing "delete" must never trigger approval.
  const snipSave = text.match(/^(?:snippet|shortcut) (?:banao|bana do|save karo)\s+([^:]{1,40})\s*:\s*(.+)$/)
    || text.match(/^yaad rakho\s+(.{1,40}?)\s+matlab\s+(.+)$/);
  if (snipSave) {
    const idx = raw.toLowerCase().lastIndexOf(snipSave[2]);
    return { ...base, type: 'snippet_save', name: snipSave[1].trim(),
             text: idx >= 0 ? raw.slice(idx).trim() : snipSave[2].trim() };
  }
  if (/^(?:snippets? (?:dikhao|list karo|batao)|meray snippets|mere snippets)$/.test(text)) {
    return { ...base, type: 'snippet_list' };
  }
  const snipUse = text.match(/^(?:snippet|shortcut)\s+(.{1,40}?)\s+(?:likho|chalao|type karo)$/)
    || text.match(/^(.{1,40}?)\s+(?:snippet|shortcut)\s+(?:likho|chalao)$/);
  if (snipUse) return { ...base, type: 'snippet_use', name: snipUse[1].trim() };

  // 0g) Voice macros (v0.7.0): leading voice tools ship multi-step
  // macros. "Macro banao subah: Chrome kholo; awaz barhao" saves a
  // chain (steps split on ';' or ' phir '), "Macro subah chalao" runs
  // it, "Macros dikhao" lists names. Steps are validated against this
  // same parser before saving/running (src/macros): risky or nested
  // macro steps are refused, so a chain cannot bypass approval.
  const macroSave = text.match(/^(?:macro|routine) (?:banao|bana do|save karo|create)\s+([^:]{1,40})\s*:\s*(.+)$/);
  if (macroSave) {
    const steps = macroSave[2].split(/;|\s+phir\s+/).map((x) => x.trim()).filter(Boolean);
    return { ...base, type: 'macro_save', name: macroSave[1].trim(), steps };
  }
  if (/^(?:macros? (?:dikhao|list karo|batao)|meray macros|mere macros|मैक्रोज़ दिखाओ|میکروز دکھاؤ)$/.test(text)) {
    return { ...base, type: 'macro_list' };
  }
  const macroRun = text.match(/^(?:macro|routine)\s+(.{1,40}?)\s+(?:chalao|chala do|run karo|run)$/)
    || text.match(/^(.{1,40}?)\s+(?:macro|routine)\s+(?:chalao|chala do)$/);
  if (macroRun) return { ...base, type: 'macro_run', name: macroRun[1].trim() };

  // 0h) Personal dictionary (v0.8.0): trending dictation tools ship a
  // custom dictionary so names are spelled right every time.
  // "Dictionary banao qamar: Qamar" saves spoken -> written;
  // "Dictionary dikhao" lists pairs. Applied when typing/copying text,
  // parsed before risky verbs so a spelling can never trigger approval.
  const dictSave = text.match(/^(?:dictionary|lafz) (?:banao|bana do|add karo|save karo)\s+([^:]{1,40})\s*:\s*(.+)$/)
    || text.match(/^dictionary mein (?:daalo|add karo)\s+(.{1,40}?)\s+matlab\s+(.+)$/);
  if (dictSave) {
    const idx = raw.toLowerCase().lastIndexOf(dictSave[2]);
    return { ...base, type: 'dictionary_save', spoken: dictSave[1].trim(),
             written: idx >= 0 ? raw.slice(idx).trim() : dictSave[2].trim() };
  }
  if (/^(?:dictionary (?:dikhao|list karo|batao)|meri dictionary|मेरी डिक्शनरी|ڈکشنری دکھاؤ)$/.test(text)) {
    return { ...base, type: 'dictionary_list' };
  }

  // 0i) Dictation history (v0.9.0): trending dictation tools keep a
  // searchable history so lost text can be copied again. Exact
  // phrases only, parsed before risky verbs.
  if (/^(?:history dikhao|dictation history|meri history|history list karo|इतिहास दिखाओ|ہسٹری دکھاؤ)$/.test(text)) {
    return { ...base, type: 'history_list' };
  }
  const histSearch = text.match(/^(?:history mein dhoondo|history me dhoondo|history search karo|search history)\s+(.+)$/);
  if (histSearch) return { ...base, type: 'history_search', query: histSearch[1].trim() };
  if (/^(?:history export karo|history export|export history|इतिहास निर्यात करो|ہسٹری ایکسپورٹ کرو)$/.test(text)) {
    return { ...base, type: 'history_export' };
  }
  if (/^(?:pichli dictation copy karo|aakhri dictation copy karo|last dictation copy karo|copy last dictation|पिछली डिक्टेशन कॉपी करो|پچھلی ڈکٹیشن کاپی کرو)$/.test(text)) {
    return { ...base, type: 'history_copy_latest' };
  }

  // 0j) Writing modes (v1.0.0): trending dictation tools format
  // per context. "Mode professional lagao", "Notes mode lagao",
  // "Mode band karo" (normal), "Mode dikhao". Mode shapes typed/
  // copied text only; commands are never rewritten.
  const modeSet = text.match(/^(?:mode\s+)?(professional|casual|notes?|code|normal|daftar|dostana|chat|email|points|coding)(?:\s+mode)?\s+(?:lagao|laga do|on karo|chalao)$/)
    || text.match(/^mode\s+(professional|casual|notes?|code|normal)$/);
  if (modeSet) return { ...base, type: 'mode_set', mode: modeSet[1] };
  if (/^(?:mode band karo|mode off karo|mode normal karo|मोड बंद करो|موڈ بند کرو)$/.test(text)) {
    return { ...base, type: 'mode_set', mode: 'normal' };
  }
  if (/^(?:mode dikhao|kaunsa mode hai|konsa mode hai|current mode|मोड दिखाओ|موڈ دکھاؤ)$/.test(text)) {
    return { ...base, type: 'mode_show' };
  }

  // 0k) Dictation polish + stats (v1.2.0): trending dictation tools
  // lead with AI filler cleanup and usage stats. Sonara cleans filler
  // words locally (typed/copied/snippet text only, never commands,
  // never code mode) and counts stats from local history.
  if (/^(?:polish on karo|polish lagao|polish chalu karo|polish on|पॉलिश चालू करो|پالش آن کرو)$/.test(text)) {
    return { ...base, type: 'polish_set', polish: true };
  }
  if (/^(?:polish band karo|polish off karo|polish hatao|polish off|पॉलिश बंद करो|پالش بند کرو)$/.test(text)) {
    return { ...base, type: 'polish_set', polish: false };
  }
  if (/^(?:polish dikhao|polish on hai|polish status|पॉलिश दिखाओ|پالش دکھاؤ)$/.test(text)) {
    return { ...base, type: 'polish_show' };
  }
  if (/^(?:stats dikhao|meray stats|mere stats|kitna likha hai|dictation stats|show stats|आँकड़े दिखाओ|اعداد دکھاؤ)$/.test(text)) {
    return { ...base, type: 'stats_show' };
  }

  // 0l) Smart numbers (v1.3.0): trending dictation tools write spoken
  // numbers as digits. Sonara does it locally in all four languages
  // (typed/copied/snippet text only, never commands, never code mode).
  if (/^(?:numbers on karo|number on karo|ank on karo|numbers on|नंबर चालू करो|نمبر آن کرو)$/.test(text)) {
    return { ...base, type: 'numbers_set', numbers: true };
  }
  if (/^(?:numbers band karo|number band karo|ank band karo|numbers off karo|numbers off|नंबर बंद करो|نمبر بند کرو)$/.test(text)) {
    return { ...base, type: 'numbers_set', numbers: false };
  }
  if (/^(?:numbers dikhao|number dikhao|numbers status|नंबर दिखाओ|نمبر دکھاؤ)$/.test(text)) {
    return { ...base, type: 'numbers_show' };
  }

  // 0m) Spoken punctuation (v1.4.0): trending dictation tools turn
  // spoken marks into real punctuation. Sonara does it locally in
  // all four languages (typed/copied/snippet text only).
  if (/^(?:punctuation on karo|punctuation lagao|punctuation on|विराम चिह्न चालू करो|رموز اوقاف آن کرو)$/.test(text)) {
    return { ...base, type: 'punctuation_set', punctuation: true };
  }
  if (/^(?:punctuation band karo|punctuation off karo|punctuation off|विराम चिह्न बंद करो|رموز اوقاف بند کرو)$/.test(text)) {
    return { ...base, type: 'punctuation_set', punctuation: false };
  }
  if (/^(?:punctuation dikhao|punctuation status|विराम चिह्न दिखाओ|رموز اوقاف دکھاؤ)$/.test(text)) {
    return { ...base, type: 'punctuation_show' };
  }

  // 0n) Smart contacts (v1.5.0): spoken email/website addresses in
  // typed/copied/snippet text become real addresses, locally.
  if (/^(?:contacts on karo|email format on karo|email on|ईमेल चालू करो|ای میل آن کرو)$/.test(text)) {
    return { ...base, type: 'contacts_set', contacts: true };
  }
  if (/^(?:email band karo|contacts band karo|email format band karo|email off karo|email off|ईमेल बंद करो|ای میل بند کرو)$/.test(text)) {
    return { ...base, type: 'contacts_set', contacts: false };
  }
  if (/^(?:email dikhao|contacts dikhao|email status|ईमेल दिखाओ|ای میل دکھاؤ)$/.test(text)) {
    return { ...base, type: 'contacts_show' };
  }

  // 0f) Voice editing (v0.6.0): dictation tools lead with undo/redo/save.
  // Anchored exact phrases only, parsed before risky verbs so
  // "akhri lafz mitao" edits text, while "file delete karo" stays risky.
  const EDITING = [
    ['undo', /^(?:undo karo|undo|wapas lo|wapis lo|peeche karo|पूर्ववत करो|واپس لو)$/],
    ['redo', /^(?:redo karo|redo|phir se karo|dobara karo|फिर से करो|دوبارہ کرو)$/],
    ['save', /^(?:save karo|save kar do|save|file save karo|सेव करो|محفوظ کرو|فائل محفوظ کرو)$/],
    ['delete_last_word', /^(?:akhri lafz mitao|akhri lafz hatao|last word delete karo|delete last word|आखिरी शब्द मिटाओ|آخری لفظ مٹاؤ)$/],
    ['new_line', /^(?:nayi line|nai line|new line|नई लाइन|نئی لائن)$/],
    ['new_paragraph', /^(?:naya paragraph|new paragraph|नया पैराग्राफ|نیا پیراگراف)$/],
  ];
  for (const [action, re] of EDITING) {
    if (re.test(text)) return { ...base, type: 'edit', action };
  }

  // 1) Risky verbs first: they must be flagged even inside other phrasing.
  for (const { verb, re } of RISKY_PATTERNS) {
    if (re.test(text)) {
      return { ...base, type: 'risky', verb, requiresApproval: true };
    }
  }

  // 2) Screenshot: "screenshot lo", "tasveer kheench lo", "اسکرین شاٹ لو"
  if (/\b(screenshot|screen shot|tasveer kheench|tasveer lo)\b/.test(text) ||
      text.includes('اسکرین شاٹ') || text.includes('स्क्रीनशॉट')) {
    return { ...base, type: 'screenshot' };
  }

  // 3) Side by side: "Chrome aur Notepad side by side laga do"
  if (/\b(side by side|saath saath|barabar laga)\b/.test(text) ||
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
    if (/\b(left|baayein|bayen)\b/.test(text) || text.includes('بائیں')) position = 'left';
    if (/\b(right|daayein|dayen)\b/.test(text) || text.includes('دائیں')) position = 'right';
    if (/\b(maximize|bari kar|full screen|poori screen)\b/.test(text)) position = 'maximize';
    if (/\b(minimize|chhoti kar)\b/.test(text)) position = 'minimize';
    if (position) return { ...base, type: 'window_arrange', position, apps: [] };
  }

  // 5) New tab: "naya tab kholo", "new tab mein youtube", "نیا ٹیب"
  if (/\b(naya tab|naye tab|new tab|nayi tab)\b/.test(text) ||
      text.includes('نیا ٹیب')) {
    const app = findApp(text);
    const query = stripWords(text, [
      'naya tab', 'naye tab', 'new tab', 'nayi tab', 'mein', 'me', 'kholo',
      'khol do', 'open karo', 'open', 'karo', 'نیا ٹیب', 'کھولو', 'میں',
      ...(app ? APP_ALIASES[app] : []),
    ]);
    return { ...base, type: 'new_tab', app, query: query || null };
  }

  // 5b) Timer: "5 minute ka timer lagao", "das minute timer", "timer 10 minutes"
  if (/\b(timer|alarm)\b/.test(text) || text.includes('ٹائمر')) {
    const digit = text.match(/(\d{1,3})\s*(?:minute|minutes|min|mint)/);
    const word = Object.entries(NUMBER_WORDS)
      .find(([w]) => new RegExp(`\\b${w}\\s+(?:minute|minutes|min|mint)\\b`).test(text));
    const minutes = digit ? Number(digit[1]) : word ? word[1] : null;
    if (minutes && minutes >= 1 && minutes <= 180) {
      return { ...base, type: 'timer', minutes };
    }
    return { ...base, type: 'timer', minutes: null, reason: 'minutes_missing' };
  }

  // 5c) Media: "gana chalao", "pause karo", "agla gana", "next song"
  if (/\b(agla gana|agla song|next song|next track|agla chalao)\b/.test(text) ||
      text.includes('اگلا گانا')) {
    return { ...base, type: 'media', action: 'next' };
  }
  if (/\b(pichla gana|pichla song|previous song|previous track|peeche wala gana)\b/.test(text)) {
    return { ...base, type: 'media', action: 'previous' };
  }
  if (/\b(pause karo|pause kar do|gana roko|music roko|pause)\b/.test(text) ||
      text.includes('روکو')) {
    return { ...base, type: 'media', action: 'play_pause' };
  }
  if (/\b(gana chalao|music chalao|play karo|play kar do|gana bajao)\b/.test(text) ||
      text.includes('گانا چلاؤ')) {
    return { ...base, type: 'media', action: 'play_pause' };
  }

  // 5d) Brightness: "roshni barhao", "brightness kam karo"
  if (/\b(brightness|roshni|screen light)\b/.test(text) || text.includes('روشنی')) {
    if (/\b(kam|ghat|down|halki)\b/.test(text) || text.includes('کم')) {
      return { ...base, type: 'brightness', direction: 'down' };
    }
    return { ...base, type: 'brightness', direction: 'up' };
  }

  // 6) Volume: "awaz barhao", "volume kam karo", "mute kar do", "آواز بڑھاؤ"
  if (/\b(volume|awaz|awaaz|sound)\b/.test(text) || text.includes('آواز') || text.includes('आवाज़') || text.includes('आवाज') ||
      /\b(mute|unmute)\b/.test(text)) {
    if (/\b(mute|band kar do|chup)\b/.test(text) && !/\bunmute\b/.test(text)) {
      return { ...base, type: 'volume', direction: 'mute' };
    }
    if (/\b(barhao|barha do|zyada|up|tez)\b/.test(text) || text.includes('بڑھاؤ') || text.includes('बढ़ाओ')) {
      return { ...base, type: 'volume', direction: 'up' };
    }
    if (/\b(kam karo|kam kar do|ghat|down|halki|نیچے)\b/.test(text) || text.includes('کم کرو') || text.includes('कम करो')) {
      return { ...base, type: 'volume', direction: 'down' };
    }
    if (/\bunmute\b/.test(text)) return { ...base, type: 'volume', direction: 'unmute' };
  }

  // 7) Scroll: "neeche scroll karo", "aadha page upar", "نیچے سکرول", "नीचे स्क्रॉल करो"
  if (/\b(scroll|neeche jao|upar jao)\b/.test(text) ||
      text.includes('سکرول') || text.includes('स्क्रॉल')) {
    const up = /\b(upar|up)\b/.test(text) || text.includes('اوپر') || text.includes('ऊपर');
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
