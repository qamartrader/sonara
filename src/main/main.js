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
const { upsertSnippet, findSnippet, listSnippets, parseStore } =
  require('../snippets/snippets');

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

ipcMain.handle('sonara:command', async (_event, text) => {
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
    return executor.execute({ type: 'type_text', text: found.text, raw: action.raw });
  }
  return executor.execute(action);
});
ipcMain.handle('sonara:stop', () => { executor.stop(); return { status: 'stopped' }; });
ipcMain.handle('sonara:hide', () => { win.hide(); return { status: 'hidden' }; });
