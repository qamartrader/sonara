'use strict';
/**
 * Sonara — Electron main process.
 * Floating command bar (Ctrl+Space), Esc stops everything,
 * risky actions ask first. Local commands need no API key.
 */
const { app, BrowserWindow, globalShortcut, ipcMain, dialog, Notification } =
  require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { parseCommand } = require('../parser/parser');
const { Executor } = require('../executor/executor');
const { upsertSnippet, findSnippet, listSnippets, parseStore, expandTemplate } =
  require('../snippets/snippets');
const macros = require('../macros/macros');
const dictionary = require('../dictionary/dictionary');
const history = require('../history/history');
const modes = require('../modes/modes');
const polish = require('../polish/polish');
const numbers = require('../numbers/numbers');
const punctuation = require('../punctuation/punctuation');
const contacts = require('../contacts/contacts');

let win = null;
const executor = new Executor({
  approve: async (action) => {
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['Nahi, roko', 'Haan, aage barho'],
      defaultId: 0,
      cancelId: 0,
      title: 'Sonara — ijazat',
      message: `Ye kaam risky hai: "${action.raw}"`,
      detail: 'Sonara send / delete / khareedari / payment khud ' +
        'nahi karta. Haan kaho to bhi aakhri click tumhe khud karna hoga.',
    });
    return response === 1;
  },
});

function saveNote(text) {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'notes.txt');
  fs.appendFileSync(file, `[${new Date().toISOString()}] ${text}\n`, 'utf8');
  return file;
}

function snippetFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'snippets.json');
}
function loadSnippets() {
  try { return parseStore(fs.readFileSync(snippetFile(), 'utf8')); }
  catch { return {}; }
}
function macroFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'macros.json');
}
function loadMacros() {
  try { return macros.parseStore(fs.readFileSync(macroFile(), 'utf8')); }
  catch { return {}; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 640,
    height: 220,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  win.on('blur', () => win.hide());
}

app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('Control+Space', () => {
    if (win.isVisible()) win.hide();
    else { executor.reset(); win.show(); win.focus(); }
  });
  globalShortcut.register('Escape', () => executor.stop());
});

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());

// Timers and reminders actually fire: a Windows notification at the
// due time (the executor only validates; the shell owns the clock).
function scheduleNotice(minutes, title, body) {
  const ms = Math.min(minutes, 1440) * 60 * 1000;
  setTimeout(() => {
    if (Notification.isSupported()) new Notification({ title, body }).show();
    if (win) { win.show(); win.focus(); }
  }, ms);
  return new Date(Date.now() + ms).toISOString();
}

function dictionaryFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'dictionary.json');
}
function loadDictionary() {
  try { return dictionary.parseStore(fs.readFileSync(dictionaryFile(), 'utf8')); }
  catch { return {}; }
}

function historyFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'history.json');
}
function loadHistory() {
  try { return history.parseStore(fs.readFileSync(historyFile(), 'utf8')); }
  catch { return []; }
}
function modeFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'mode.json');
}
function loadMode() {
  try { return modes.parseStore(fs.readFileSync(modeFile(), 'utf8')); }
  catch { return 'normal'; }
}
function polishFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'polish.json');
}
function loadPolish() {
  try { return polish.parseStore(fs.readFileSync(polishFile(), 'utf8')); }
  catch { return true; }
}
function maybePolish(text, mode) {
  return mode !== 'code' && loadPolish() ? polish.polishText(text) : text;
}
function numbersFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'numbers.json');
}
function loadNumbers() {
  try { return numbers.parseStore(fs.readFileSync(numbersFile(), 'utf8')); }
  catch { return true; }
}
function maybeNumbers(text, mode) {
  return mode !== 'code' && loadNumbers() ? numbers.formatNumbers(text) : text;
}
function punctuationFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'punctuation.json');
}
function loadPunctuation() {
  try { return punctuation.parseStore(fs.readFileSync(punctuationFile(), 'utf8')); }
  catch { return true; }
}
function maybePunctuation(text, mode) {
  return mode !== 'code' && loadPunctuation()
    ? punctuation.formatPunctuation(text) : text;
}
function contactsFile() {
  const dir = path.join(app.getPath('documents'), 'Sonara');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'contacts.json');
}
function loadContacts() {
  try { return contacts.parseStore(fs.readFileSync(contactsFile(), 'utf8')); }
  catch { return true; }
}
function maybeContacts(text, mode) {
  return mode !== 'code' && loadContacts()
    ? contacts.formatContacts(text) : text;
}
function recordHistory(text, kind) {
  try {
    fs.writeFileSync(historyFile(),
      JSON.stringify(history.addEntry(loadHistory(), text, kind), null, 2), 'utf8');
  } catch { /* history is a convenience, never block the command */ }
}

async function runCommand(text) {
  const action = parseCommand(text);
  if (action.type === 'timer' && action.minutes) {
    const dueAt = scheduleNotice(action.minutes, 'Sonara timer',
      `${action.minutes} minute ka timer khatam ho gaya.`);
    return { status: 'timer_set', action, minutes: action.minutes, dueAt };
  }
  if (action.type === 'reminder' && action.minutes) {
    const dueAt = scheduleNotice(action.minutes, 'Sonara yaad dehani', action.text);
    return { status: 'reminder_set', action, minutes: action.minutes, dueAt };
  }
  if (action.type === 'note' && action.text) {
    return { status: 'note_saved', action, file: saveNote(action.text) };
  }
  if (action.type === 'snippet_save') {
    const result = upsertSnippet(loadSnippets(), action.name, action.text);
    if (!result.ok) return { status: 'unsupported', action, reason: result.reason };
    fs.writeFileSync(snippetFile(), JSON.stringify(result.store, null, 2), 'utf8');
    return { status: 'snippet_saved', action, name: result.name };
  }
  if (action.type === 'snippet_list') {
    return { status: 'snippet_list', action, names: listSnippets(loadSnippets()) };
  }
  if (action.type === 'snippet_use') {
    const found = findSnippet(loadSnippets(), action.name);
    if (!found.ok) return { status: 'unsupported', action, reason: 'snippet_not_found' };
    const mode = loadMode();
    const shaped = modes.applyMode(maybeContacts(maybePunctuation(maybeNumbers(maybePolish(expandTemplate(found.text), mode), mode), mode), mode), mode);
    recordHistory(shaped, 'typed');
    return executor.execute({ type: 'type_text', text: shaped, raw: action.raw });
  }
  if (action.type === 'macro_save') {
    const result = macros.upsertMacro(loadMacros(), action.name, action.steps, parseCommand);
    if (!result.ok) return { status: 'unsupported', action, reason: result.reason, step: result.step };
    fs.writeFileSync(macroFile(), JSON.stringify(result.store, null, 2), 'utf8');
    return { status: 'macro_saved', action, name: result.name, steps: result.steps };
  }
  if (action.type === 'macro_list') {
    return { status: 'macro_list', action, names: macros.listMacros(loadMacros()) };
  }
  if (action.type === 'macro_run') {
    const found = macros.findMacro(loadMacros(), action.name);
    if (!found.ok) return { status: 'unsupported', action, reason: 'macro_not_found' };
    // Re-validate at run time too: a hand-edited macros.json must not
    // smuggle a risky or nested step past the approval dialog.
    const check = macros.validateSteps(found.steps, parseCommand);
    if (!check.ok) return { status: 'unsupported', action, reason: check.reason, step: check.step };
    const results = [];
    for (const step of check.steps) {
      if (executor.stopped) break; // Esc stops the rest of the chain
      results.push(await runCommand(step));
    }
    return { status: 'macro_done', action, name: found.name, results };
  }
  if (action.type === 'dictionary_save') {
    const result = dictionary.upsertWord(loadDictionary(), action.spoken, action.written);
    if (!result.ok) return { status: 'unsupported', action, reason: result.reason };
    fs.writeFileSync(dictionaryFile(), JSON.stringify(result.store, null, 2), 'utf8');
    return { status: 'dictionary_saved', action, spoken: result.spoken, written: result.written };
  }
  if (action.type === 'dictionary_list') {
    return { status: 'dictionary_list', action, words: dictionary.listWords(loadDictionary()) };
  }
  if (action.type === 'history_list') {
    return { status: 'history_list', action, entries: history.searchHistory(loadHistory(), '') };
  }
  if (action.type === 'history_search') {
    return { status: 'history_search', action,
      entries: history.searchHistory(loadHistory(), action.query) };
  }
  if (action.type === 'history_copy_latest') {
    const latest = history.latestEntry(loadHistory());
    if (!latest) return { status: 'unsupported', action, reason: 'history_empty' };
    return executor.execute({ type: 'clipboard_set', text: latest.text, raw: action.raw });
  }
  if (action.type === 'history_export') {
    const entries = loadHistory();
    const file = path.join(app.getPath('documents'), 'Sonara',
      'history-export.md');
    fs.writeFileSync(file, history.formatExport(entries), 'utf8');
    return { status: 'history_exported', action, file,
      count: entries.length };
  }
  if (action.type === 'mode_set') {
    const mode = modes.normalizeMode(action.mode);
    if (!mode) return { status: 'unsupported', action, reason: 'mode_unknown' };
    fs.writeFileSync(modeFile(), JSON.stringify({ mode }, null, 2), 'utf8');
    return { status: 'mode_set', action, mode };
  }
  if (action.type === 'mode_show') {
    return { status: 'mode_show', action, mode: loadMode(), modes: modes.MODES };
  }
  if (action.type === 'polish_set') {
    fs.writeFileSync(polishFile(),
      JSON.stringify({ polish: action.polish }, null, 2), 'utf8');
    return { status: 'polish_set', action, polish: action.polish };
  }
  if (action.type === 'polish_show') {
    return { status: 'polish_show', action, polish: loadPolish() };
  }
  if (action.type === 'numbers_set') {
    fs.writeFileSync(numbersFile(),
      JSON.stringify({ numbers: action.numbers }, null, 2), 'utf8');
    return { status: 'numbers_set', action, numbers: action.numbers };
  }
  if (action.type === 'numbers_show') {
    return { status: 'numbers_show', action, numbers: loadNumbers() };
  }
  if (action.type === 'punctuation_set') {
    fs.writeFileSync(punctuationFile(),
      JSON.stringify({ punctuation: action.punctuation }, null, 2), 'utf8');
    return { status: 'punctuation_set', action, punctuation: action.punctuation };
  }
  if (action.type === 'punctuation_show') {
    return { status: 'punctuation_show', action, punctuation: loadPunctuation() };
  }
  if (action.type === 'contacts_set') {
    fs.writeFileSync(contactsFile(),
      JSON.stringify({ contacts: action.contacts }, null, 2), 'utf8');
    return { status: 'contacts_set', action, contacts: action.contacts };
  }
  if (action.type === 'contacts_show') {
    return { status: 'contacts_show', action, contacts: loadContacts() };
  }
  if (action.type === 'stats_show') {
    return { status: 'stats', action, stats: history.stats(loadHistory()) };
  }
  // Personal dictionary fixes spellings in dictated/copied text only —
  // commands themselves are never rewritten.
  if ((action.type === 'type_text' || action.type === 'clipboard_set') && action.text) {
    const mode = loadMode();
    // Code mode keeps identifiers exact: no dictionary, no formatting.
    const fixed = modes.applyMode(maybeContacts(maybePunctuation(maybeNumbers(maybePolish(
      mode === 'code' ? action.text
        : dictionary.applyDictionary(action.text, loadDictionary()), mode), mode), mode), mode), mode);
    recordHistory(fixed, action.type === 'clipboard_set' ? 'clipboard' : 'typed');
    return executor.execute({ ...action, text: fixed });
  }
  return executor.execute(action);
}
ipcMain.handle('sonara:command', (_event, text) => runCommand(text));
ipcMain.handle('sonara:stop', () => { executor.stop(); return { status: 'stopped' }; });
ipcMain.handle('sonara:hide', () => { win.hide(); return { status: 'hidden' }; });
