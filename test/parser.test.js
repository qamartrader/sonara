'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseCommand } = require('../src/parser/parser');

test('Roman Urdu: open app', () => {
  assert.deepEqual(
    (({ type, app }) => ({ type, app }))(parseCommand('Chrome kholo')),
    { type: 'open_app', app: 'chrome' },
  );
  assert.equal(parseCommand('notepad chalao').app, 'notepad');
  assert.equal(parseCommand('calculator khol do').app, 'calculator');
  assert.equal(parseCommand('whatsapp kholo').app, 'whatsapp');
});

test('Urdu script: open app + language detection', () => {
  const a = parseCommand('کروم کھولو');
  assert.equal(a.type, 'open_app');
  assert.equal(a.app, 'chrome');
  assert.equal(a.language, 'urdu');
});

test('English: open app', () => {
  assert.equal(parseCommand('open chrome').app, 'chrome');
  assert.equal(parseCommand('launch spotify').app, 'spotify');
});

test('new tab with site', () => {
  const a = parseCommand('naye tab mein youtube kholo');
  assert.equal(a.type, 'new_tab');
  assert.equal(a.app, 'youtube');
  assert.equal(parseCommand('new tab').type, 'new_tab');
  assert.equal(parseCommand('نیا ٹیب کھولو').type, 'new_tab');
});

test('scroll directions and amounts', () => {
  assert.deepEqual(
    (({ type, direction, amount }) => ({ type, direction, amount }))(
      parseCommand('neeche scroll karo')),
    { type: 'scroll', direction: 'down', amount: 'step' },
  );
  assert.equal(parseCommand('aadha page upar scroll karo').direction, 'up');
  assert.equal(parseCommand('aadha page upar scroll karo').amount, 'half');
  assert.equal(parseCommand('नीचे स्क्रॉल करो').direction, 'down'); // Hindi
  assert.equal(parseCommand('क्रोम खोलो').app, 'chrome'); // Hindi
  assert.equal(parseCommand('क्रोम खोलो').language, 'hindi');
  assert.equal(parseCommand('نیچے سکرول کرو').type, 'scroll');
});

test('screenshot in three languages', () => {
  assert.equal(parseCommand('screenshot lo').type, 'screenshot');
  assert.equal(parseCommand('tasveer kheench lo').type, 'screenshot');
  assert.equal(parseCommand('اسکرین شاٹ لو').type, 'screenshot');
});

test('type text keeps original casing', () => {
  const a = parseCommand('likho Assalam o Alaikum doston');
  assert.equal(a.type, 'type_text');
  assert.equal(a.text, 'Assalam o Alaikum doston');
  assert.equal(parseCommand('type karo meeting at ten').text, 'meeting at ten');
});

test('window arrange: left, right, side by side', () => {
  assert.equal(parseCommand('window left kar do').position, 'left');
  assert.equal(parseCommand('window daayein taraf laga do').position, 'right');
  const s = parseCommand('chrome aur notepad side by side laga do');
  assert.equal(s.type, 'window_arrange');
  assert.equal(s.position, 'side_by_side');
  assert.deepEqual(s.apps.sort(), ['chrome', 'notepad']);
});

test('volume up/down/mute', () => {
  assert.equal(parseCommand('awaz barhao').direction, 'up');
  assert.equal(parseCommand('volume kam karo').direction, 'down');
  assert.equal(parseCommand('mute kar do').direction, 'mute');
  assert.equal(parseCommand('آواز بڑھاؤ').direction, 'up');
});

test('search keeps the query', () => {
  assert.equal(parseCommand('search karo lahore ka mausam').query, 'lahore ka mausam');
  assert.equal(parseCommand('google karo best chai recipe').query, 'best chai recipe');
});

test('note with text', () => {
  const a = parseCommand('note banao kal das baje meeting hai');
  assert.equal(a.type, 'note');
  assert.equal(a.text, 'kal das baje meeting hai');
});

test('close app', () => {
  const a = parseCommand('chrome band karo');
  assert.equal(a.type, 'close_app');
  assert.equal(a.app, 'chrome');
  assert.equal(parseCommand('window band kar do').type, 'close_app');
});

test('risky actions always need approval', () => {
  for (const cmd of ['message bhej do', 'ye file delete karo', 'order kar do',
                     'payment karo', 'پیغام بھیج دو']) {
    const a = parseCommand(cmd);
    assert.equal(a.type, 'risky', cmd);
    assert.equal(a.requiresApproval, true, cmd);
  }
});

test('unknown and empty input never crash', () => {
  assert.equal(parseCommand('').type, 'unknown');
  assert.equal(parseCommand('   ').type, 'unknown');
  assert.equal(parseCommand('aaj mausam kaisa hai').type, 'unknown');
  assert.equal(parseCommand(null).type, 'unknown');
});

test('media controls in Roman Urdu and English', () => {
  assert.deepEqual(
    (({ type, action }) => ({ type, action }))(parseCommand('gana chalao')),
    { type: 'media', action: 'play_pause' });
  assert.equal(parseCommand('pause karo').action, 'play_pause');
  assert.equal(parseCommand('agla gana chalao').action, 'next');
  assert.equal(parseCommand('next song').action, 'next');
  assert.equal(parseCommand('pichla gana').action, 'previous');
});

test('timer with digits and spoken numbers', () => {
  assert.equal(parseCommand('5 minute ka timer lagao').minutes, 5);
  assert.equal(parseCommand('das minute timer lagao').minutes, 10);
  assert.equal(parseCommand('timer lagao').minutes, null);
  assert.equal(parseCommand('999 minute timer').minutes, null);
});

test('brightness up and down', () => {
  assert.equal(parseCommand('roshni barhao').direction, 'up');
  assert.equal(parseCommand('brightness kam karo').direction, 'down');
});

test('wake phrase: Sonara prefix parses the real command', () => {
  const a = parseCommand('Sonara, Chrome kholo');
  assert.equal(a.type, 'open_app'); assert.equal(a.app, 'chrome');
  assert.equal(a.wakePhrase, true);
  assert.equal(parseCommand('Hey Sonara awaz barhao').type, 'volume');
  assert.equal(parseCommand('Sonara').type, 'wake');
  // Wake phrase must not bypass risky approval.
  assert.equal(parseCommand('Sonara, ye file delete karo').requiresApproval, true);
});

test('reminder with spoken and digit minutes', () => {
  const a = parseCommand('das minute baad yaad dilao paani peena hai');
  assert.deepEqual([a.type, a.minutes, a.text], ['reminder', 10, 'paani peena hai']);
  const b = parseCommand('remind me in 5 minutes to call ammi');
  assert.deepEqual([b.type, b.minutes, b.text], ['reminder', 5, 'call ammi']);
});

test('lock pc in Roman Urdu and English, not shutdown', () => {
  assert.equal(parseCommand('pc lock karo').type, 'lock_pc');
  assert.equal(parseCommand('lock the pc').type, 'lock_pc');
  assert.equal(parseCommand('computer band karo').type, 'risky');
});

test('clipboard commands in Roman Urdu, Hindi, Urdu and English', () => {
  const a = parseCommand('copy karo Assalamualaikum doston');
  assert.deepEqual([a.type, a.text], ['clipboard_set', 'Assalamualaikum doston']);
  assert.equal(parseCommand('clipboard mein likho hello').type, 'clipboard_set');
  assert.equal(parseCommand('copy karo').type, 'clipboard_copy');
  assert.equal(parseCommand('paste karo').type, 'clipboard_paste');
  assert.equal(parseCommand('chipka do').type, 'clipboard_paste');
  assert.equal(parseCommand('sab select karo').type, 'select_all');
  assert.equal(parseCommand('clipboard mein kya hai').type, 'clipboard_read');
  // Copying text that mentions a risky verb is still just clipboard text.
  assert.equal(parseCommand('copy karo ye file delete karo').type, 'clipboard_set');
  // Wake phrase works with clipboard too.
  assert.equal(parseCommand('Sonara, paste karo').type, 'clipboard_paste');
});

test('voice snippets save, use and list (v0.5.0)', () => {
  const { upsertSnippet, findSnippet, listSnippets, parseStore } =
    require('../src/snippets/snippets');
  const save = parseCommand('Snippet banao salaam: Assalam o Alaikum doston');
  assert.equal(save.type, 'snippet_save');
  assert.equal(save.name, 'salaam');
  assert.equal(save.text, 'Assalam o Alaikum doston');
  // Snippet text mentioning a risky word stays a snippet, not risky.
  assert.equal(parseCommand('Snippet banao note: delete wala button mat dabana').type,
    'snippet_save');
  assert.equal(parseCommand('Yaad rakho address matlab Lahore, Pakistan').type,
    'snippet_save');
  assert.deepEqual(
    (({ type, name }) => ({ type, name }))(parseCommand('Snippet salaam likho')),
    { type: 'snippet_use', name: 'salaam' });
  assert.equal(parseCommand('Snippets dikhao').type, 'snippet_list');
  const saved = upsertSnippet({}, ' Salaam ', 'Assalam o Alaikum');
  assert.equal(saved.ok, true);
  assert.equal(findSnippet(saved.store, 'salaam').text, 'Assalam o Alaikum');
  assert.deepEqual(listSnippets(saved.store), ['salaam']);
  assert.deepEqual(parseStore('not json'), {});
});

test('voice editing undo redo save delete-last-word (v0.6.0)', () => {
  assert.deepEqual([parseCommand('undo karo').type, parseCommand('undo karo').action], ['edit', 'undo']);
  assert.equal(parseCommand('wapas lo').action, 'undo');
  assert.equal(parseCommand('redo karo').action, 'redo');
  assert.equal(parseCommand('save karo').action, 'save');
  assert.equal(parseCommand('akhri lafz mitao').action, 'delete_last_word');
  assert.equal(parseCommand('nayi line').action, 'new_line');
  assert.equal(parseCommand('naya paragraph').action, 'new_paragraph');
  assert.equal(parseCommand('Sonara, undo karo').action, 'undo');
  // Editing phrases must not weaken risky approval for real deletions.
  assert.equal(parseCommand('ye file delete karo').type, 'risky');
  assert.equal(parseCommand('message bhej do').requiresApproval, true);
});

test('voice macros save, run and list (v0.7.0)', () => {
  const { upsertMacro, findMacro, listMacros, validateSteps } =
    require('../src/macros/macros');
  const save = parseCommand('Macro banao subah: Chrome kholo; awaz barhao; screenshot lo');
  assert.equal(save.type, 'macro_save');
  assert.equal(save.name, 'subah');
  assert.deepEqual(save.steps, ['chrome kholo', 'awaz barhao', 'screenshot lo']);
  assert.deepEqual(parseCommand('Macro banao kaam: notepad kholo phir save karo').steps,
    ['notepad kholo', 'save karo']);
  assert.deepEqual(
    (({ type, name }) => ({ type, name }))(parseCommand('Macro subah chalao')),
    { type: 'macro_run', name: 'subah' });
  assert.equal(parseCommand('Macros dikhao').type, 'macro_list');
  assert.equal(parseCommand('Sonara, macro subah chalao').type, 'macro_run');
  const saved = upsertMacro({}, 'Subah', save.steps, parseCommand);
  assert.equal(saved.ok, true);
  assert.deepEqual(findMacro(saved.store, 'subah').steps, save.steps);
  assert.deepEqual(listMacros(saved.store), ['subah']);
  // A chain can never smuggle a risky, unknown or nested-macro step.
  assert.equal(validateSteps(['chrome kholo', 'ye file delete karo'], parseCommand).reason, 'risky_step');
  assert.equal(validateSteps(['message bhej do'], parseCommand).reason, 'risky_step');
  assert.equal(validateSteps(['macro subah chalao'], parseCommand).reason, 'nested_macro');
  assert.equal(validateSteps(['blah blah blah'], parseCommand).reason, 'unknown_step');
  assert.equal(validateSteps(Array(9).fill('awaz barhao'), parseCommand).reason, 'too_many_steps');
  // Real risky commands still ask for approval outside macros.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('personal dictionary save, list and spelling fix (v0.8.0)', () => {
  const { upsertWord, listWords, applyDictionary, parseStore } =
    require('../src/dictionary/dictionary');
  const save = parseCommand('Dictionary banao qamar: Qamar');
  assert.deepEqual(
    (({ type, spoken, written }) => ({ type, spoken, written }))(save),
    { type: 'dictionary_save', spoken: 'qamar', written: 'Qamar' });
  assert.equal(parseCommand('dictionary mein daalo sonara matlab Sonara').written, 'Sonara');
  assert.equal(parseCommand('Dictionary dikhao').type, 'dictionary_list');
  assert.equal(parseCommand('Sonara, dictionary dikhao').type, 'dictionary_list');
  let store = upsertWord({}, 'Qamar', 'Qamar').store;
  store = upsertWord(store, 'agent house', 'Agent House').store;
  store = upsertWord(store, 'agent', 'Agent').store;
  assert.deepEqual(listWords(store).map((w) => w.spoken),
    ['agent', 'agent house', 'qamar']);
  // Whole words only, longest phrase first, exact spelling kept.
  assert.equal(applyDictionary('qamar ne agent house banaya, qamari nahi', store),
    'Qamar ne Agent House banaya, qamari nahi');
  assert.equal(applyDictionary('QAMAR', store), 'QAMAR'.replace('QAMAR', 'Qamar'));
  assert.deepEqual(parseStore('{" Sonara ":"Sonara","bad":3}'), { sonara: 'Sonara' });
  assert.deepEqual(parseStore('not json'), {});
  // Real risky commands still ask for approval outside the dictionary.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('dictation history list, search, copy latest (v0.9.0)', () => {
  const { addEntry, searchHistory, latestEntry, parseStore, MAX_ENTRIES } =
    require('../src/history/history');
  assert.equal(parseCommand('History dikhao').type, 'history_list');
  assert.equal(parseCommand('Sonara, history dikhao').type, 'history_list');
  assert.deepEqual(
    (({ type, query }) => ({ type, query }))(parseCommand('History mein dhoondo meeting')),
    { type: 'history_search', query: 'meeting' });
  assert.equal(parseCommand('Pichli dictation copy karo').type, 'history_copy_latest');
  let list = addEntry([], 'meeting kal das baje', 'typed', '2026-12-25T00:00:00Z');
  list = addEntry(list, 'meeting kal das baje', 'typed'); // consecutive dup collapses
  assert.equal(list.length, 1);
  list = addEntry(list, 'Assalam o Alaikum', 'clipboard');
  assert.equal(latestEntry(list).text, 'Assalam o Alaikum');
  assert.equal(searchHistory(list, 'MEETING').length, 1);
  assert.equal(searchHistory(list, '').length, 2);
  for (let i = 0; i < 60; i++) list = addEntry(list, 'line ' + i, 'typed');
  assert.equal(list.length, MAX_ENTRIES);
  assert.deepEqual(parseStore('not json'), []);
  assert.deepEqual(parseStore('[{"text":" ok "},{"bad":1}]').map((e) => e.text), ['ok']);
  // Real risky commands still ask for approval outside history.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('writing modes set, show and format text (v1.0.0)', () => {
  const { applyMode, normalizeMode, parseStore } = require('../src/modes/modes');
  assert.deepEqual(
    (({ type, mode }) => ({ type, mode }))(parseCommand('Mode professional lagao')),
    { type: 'mode_set', mode: 'professional' });
  assert.equal(parseCommand('Notes mode lagao').mode, 'notes');
  assert.equal(parseCommand('mode code').mode, 'code');
  assert.equal(parseCommand('Mode band karo').mode, 'normal');
  assert.equal(parseCommand('Mode dikhao').type, 'mode_show');
  assert.equal(parseCommand('Sonara, mode casual lagao').mode, 'casual');
  assert.equal(normalizeMode('daftar'), 'professional');
  assert.equal(normalizeMode('bogus'), null);
  assert.equal(applyMode('meeting kal hai. i will come', 'professional'),
    'Meeting kal hai. I will come.');
  assert.equal(applyMode('hello   doston , kaise ho', 'casual'),
    'hello doston, kaise ho');
  assert.equal(applyMode('doodh lena hai. meeting das baje.', 'notes'),
    '- doodh lena hai\n- meeting das baje');
  assert.equal(applyMode('const qamarCount = 1', 'code'), 'const qamarCount = 1');
  assert.equal(applyMode('  jaisa hai waisa  ', 'normal'), 'jaisa hai waisa');
  assert.equal(parseStore('{"mode":"notes"}'), 'notes');
  assert.equal(parseStore('not json'), 'normal');
  // Real risky commands still ask for approval outside modes.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('snippet templates and history export (v1.1.0)', () => {
  const { expandTemplate } = require('../src/snippets/snippets');
  const { formatExport } = require('../src/history/history');
  const when = new Date(2026, 11, 26, 9, 5); // Sat 26 Dec 2026, 09:05 local
  assert.equal(
    expandTemplate('Meeting {date} ko {time} baje, {day}. {naam} rehne do', when),
    'Meeting 2026-12-26 ko 09:05 baje, Saturday. {naam} rehne do');
  assert.equal(expandTemplate('{DATE} {Time}', when), '2026-12-26 09:05');
  assert.equal(parseCommand('History export karo').type, 'history_export');
  assert.equal(parseCommand('Sonara, history export karo').type, 'history_export');
  assert.equal(parseCommand('export history').type, 'history_export');
  const md = formatExport([
    { text: 'meeting kal hai', kind: 'typed', at: '2026-12-26T00:00:00Z' },
    { text: 'Assalam o Alaikum', kind: 'clipboard', at: null },
    { bad: 1 },
  ], '2026-12-26T00:00:00Z');
  assert.match(md, /# Sonara dictation history/);
  assert.match(md, /Entries: 2/);
  assert.match(md, /- \[typed\] 2026-12-26T00:00:00Z — meeting kal hai/);
  assert.match(md, /- \[clipboard\] — Assalam o Alaikum/);
  assert.match(formatExport([], '2026-12-26T00:00:00Z'), /Entries: 0/);
  // Real risky commands still ask for approval outside templates/export.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('dictation polish and stats (v1.2.0)', () => {
  const { polishText, parseStore: polishStore } = require('../src/polish/polish');
  const { stats } = require('../src/history/history');
  assert.deepEqual(
    (({ type, polish }) => ({ type, polish }))(parseCommand('Polish band karo')),
    { type: 'polish_set', polish: false });
  assert.equal(parseCommand('polish on karo').polish, true);
  assert.equal(parseCommand('Polish dikhao').type, 'polish_show');
  assert.equal(parseCommand('Stats dikhao').type, 'stats_show');
  assert.equal(parseCommand('Sonara, stats dikhao').type, 'stats_show');
  assert.equal(polishText('Um, meeting kal hai, you know, das baje.'),
    'meeting kal hai, das baje.');
  assert.equal(polishText('the the report report tayyar hai'),
    'the report tayyar hai');
  assert.equal(polishText('hmm matlab ke kaam ho gaya'), 'kaam ho gaya');
  assert.equal(polishText('Assalam o Alaikum doston'),
    'Assalam o Alaikum doston');
  assert.equal(polishText('umbrella uhde mein hai'), 'umbrella uhde mein hai');
  assert.equal(polishStore('{}'), true);
  assert.equal(polishStore('{"polish":false}'), false);
  assert.equal(polishStore('not json'), true);
  const st = stats([
    { text: 'meeting kal das baje hai', kind: 'typed' },
    { text: 'Assalam o Alaikum', kind: 'clipboard' },
    { bad: 1 },
  ]);
  assert.deepEqual(st, { entries: 2, words: 8, characters: 41, typed: 1,
    clipboard: 1, longestWords: 5, typingMinutesSaved: 0.2 });
  assert.equal(stats([]).words, 0);
  // Real risky commands still ask for approval outside polish/stats.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('smart numbers (v1.3.0)', () => {
  const { formatNumbers, parseStore: numbersStore } =
    require('../src/numbers/numbers');
  assert.deepEqual(
    (({ type, numbers }) => ({ type, numbers }))(parseCommand('Numbers band karo')),
    { type: 'numbers_set', numbers: false });
  assert.equal(parseCommand('numbers on karo').numbers, true);
  assert.equal(parseCommand('Numbers dikhao').type, 'numbers_show');
  assert.equal(parseCommand('Sonara, numbers dikhao').type, 'numbers_show');
  // Spoken numbers become digits in all four languages.
  assert.equal(formatNumbers('panch sau rupay bhej do'), '500 rupay bhej do');
  assert.equal(formatNumbers('meeting das minute mein hai'),
    'meeting 10 minute mein hai');
  assert.equal(formatNumbers('twenty five percent discount'),
    '25% discount');
  assert.equal(formatNumbers('do lakh pachaas hazaar ka budget'),
    '250000 ka budget');
  assert.equal(formatNumbers('one hundred and five pages'), '105 pages');
  assert.equal(formatNumbers('do point paanch kilo'), '2.5 kilo');
  assert.equal(formatNumbers('dedh ghanta laga'), '1.5 ghanta laga');
  assert.equal(formatNumbers('पांच सौ रुपये'), '500 रुपये');
  assert.equal(formatNumbers('پانچ سو روپے'), '500 روپے');
  assert.equal(formatNumbers('१२३ aur ۴۵۶'), '123 aur 456');
  // Words that are not amounts stay words.
  assert.equal(formatNumbers('ek banda aaya tha'), 'ek banda aaya tha');
  assert.equal(formatNumbers('Assalam o Alaikum doston'),
    'Assalam o Alaikum doston');
  assert.equal(formatNumbers('hazaar lakh galat hai'), 'hazaar lakh galat hai');
  assert.equal(numbersStore('{}'), true);
  assert.equal(numbersStore('{"numbers":false}'), false);
  assert.equal(numbersStore('not json'), true);
  // Real risky commands still ask for approval outside numbers.
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('spoken punctuation + nawasi/navve fix (v1.4.0)', () => {
  const { formatPunctuation, parseStore: punctStore } =
    require('../src/punctuation/punctuation');
  const { formatNumbers } = require('../src/numbers/numbers');
  assert.deepEqual(
    (({ type, punctuation }) => ({ type, punctuation }))(
      parseCommand('Punctuation band karo')),
    { type: 'punctuation_set', punctuation: false });
  assert.equal(parseCommand('punctuation on karo').punctuation, true);
  assert.equal(parseCommand('Punctuation dikhao').type, 'punctuation_show');
  assert.equal(formatPunctuation('kal aao ga full stop theek hai sawaliya nishan'),
    'kal aao ga. theek hai?');
  assert.equal(formatPunctuation('pehli baat comma dusri baat'),
    'pehli baat, dusri baat');
  assert.equal(formatPunctuation('wah kya baat hai exclamation mark'),
    'wah kya baat hai!');
  assert.equal(formatPunctuation('ek line nayi line dusri line'),
    'ek line\ndusri line');
  assert.equal(formatPunctuation('यह ठीक है पूर्ण विराम'), 'यह ठीक है.');
  assert.equal(formatPunctuation('یہ ٹھیک ہے سوالیہ نشان'), 'یہ ٹھیک ہے?');
  assert.equal(formatPunctuation('periodic table parho'), 'periodic table parho');
  assert.equal(punctStore('{}'), true);
  assert.equal(punctStore('{"punctuation":false}'), false);
  // nawasi/navve bug: spoken 89/90 spellings become digits.
  assert.equal(formatNumbers('nawasi rupay bhej do'), '89 rupay bhej do');
  assert.equal(formatNumbers('navve feesad kaam ho gaya'), '90% kaam ho gaya');
  assert.equal(formatNumbers('ninyanve minute lage'), '99 minute lage');
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});

test('smart contacts spoken email/website (v1.5.0)', () => {
  const { formatContacts, parseStore: contactsStore } =
    require('../src/contacts/contacts');
  assert.deepEqual(
    (({ type, contacts }) => ({ type, contacts }))(
      parseCommand('Email band karo')),
    { type: 'contacts_set', contacts: false });
  assert.equal(parseCommand('email format on karo').contacts, true);
  assert.equal(parseCommand('Email dikhao').type, 'contacts_show');
  assert.equal(formatContacts('mera email qamar at gmail dot com hai'),
    'mera email qamar@gmail.com hai');
  assert.equal(
    formatContacts('qamar underscore trader at the rate gmail dot com par bhejo'),
    'qamar_trader@gmail.com par bhejo');
  assert.equal(formatContacts('github dot com slash qamartrader kholo'),
    'github.com/qamartrader kholo');
  assert.equal(formatContacts('www dot example dot pk dekho'),
    'www.example.pk dekho');
  assert.equal(formatContacts('kal at five baje milna hai'),
    'kal at five baje milna hai');
  assert.equal(formatContacts('dot dot dot soch raha hoon'),
    'dot dot dot soch raha hoon');
  assert.equal(contactsStore('{}'), true);
  assert.equal(contactsStore('{"contacts":false}'), false);
  assert.equal(parseCommand('ye file delete karo').requiresApproval, true);
});
