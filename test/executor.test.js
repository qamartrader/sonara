'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Executor, buildCommand, psQuote, sendKeysEscape } =
  require('../src/executor/executor');
const { parseCommand } = require('../src/parser/parser');

test('dry run builds a command without running it', async () => {
  const ex = new Executor({ dryRun: true });
  const r = await ex.execute(parseCommand('chrome kholo'));
  assert.equal(r.status, 'dry_run');
  assert.match(r.command, /Start-Process 'chrome\.exe'/);
});

test('unknown spoken target never becomes a shell command', () => {
  assert.equal(buildCommand({ type: 'open_app', app: null, target: 'rm -rf' }), null);
});

test('spoken text is escaped for PowerShell and SendKeys', () => {
  assert.equal(psQuote("a'b"), "'a''b'");
  assert.equal(sendKeysEscape('a+b{c}'), 'a{+}b{{}c{}}');
  const cmd = buildCommand({ type: 'type_text', text: "it's +100%" });
  assert.ok(!cmd.includes("it's +100%")); // raw text must not appear unescaped
});

test('risky action is denied without approval', async () => {
  const ex = new Executor({ dryRun: true }); // approve defaults to deny
  const r = await ex.execute(parseCommand('message bhej do'));
  assert.equal(r.status, 'needs_approval');
});

test('approved risky action still stays manual', async () => {
  const ex = new Executor({ dryRun: true, approve: async () => true });
  const r = await ex.execute(parseCommand('order kar do'));
  assert.equal(r.status, 'approved_manual');
});

test('stop() blocks further actions (Esc)', async () => {
  const ex = new Executor({ dryRun: true });
  ex.stop();
  const r = await ex.execute(parseCommand('chrome kholo'));
  assert.equal(r.status, 'stopped');
});

test('screenshot command saves a PNG under Pictures/Sonara', () => {
  const cmd = buildCommand({ type: 'screenshot' }, { picturesDir: 'C:\\Pics' });
  assert.ok(cmd.includes('Pics'));
  assert.match(cmd, /\.png/);
});

test('media and brightness build allow-listed commands', async () => {
  const ex = new Executor({ dryRun: true });
  const media = await ex.execute(parseCommand('agla gana'));
  assert.equal(media.status, 'dry_run');
  assert.match(media.command, /keybd_event\(176/); // VK_MEDIA_NEXT_TRACK
  const bright = await ex.execute(parseCommand('roshni barhao'));
  assert.match(bright.command, /WmiSetBrightness/);
});

test('timer is handed to the shell, never blocks the executor', async () => {
  const ex = new Executor({ dryRun: true });
  const r = await ex.execute(parseCommand('das minute timer lagao'));
  assert.equal(r.status, 'timer_set');
  assert.equal(r.minutes, 10);
});

test('lock pc builds the Windows lock command', () => {
  assert.match(buildCommand({ type: 'lock_pc' }), /LockWorkStation/);
});
test('reminder and wake are handled without a shell command', async () => {
  const ex = new Executor({ dryRun: true });
  assert.equal((await ex.execute({ type: 'wake' })).status, 'awake');
  const r = await ex.execute({ type: 'reminder', minutes: 10, text: 'paani' });
  assert.equal(r.status, 'reminder_set'); assert.equal(r.minutes, 10);
});

test('clipboard builds allow-listed, escaped commands', async () => {
  const ex = new Executor({ dryRun: true });
  const set = await ex.execute(parseCommand("copy karo it's ready"));
  assert.equal(set.status, 'dry_run');
  assert.match(set.command, /Set-Clipboard -Value 'it''s ready'/);
  assert.match(buildCommand({ type: 'clipboard_paste' }), /\^v/);
  assert.match(buildCommand({ type: 'clipboard_copy' }), /\^c/);
  assert.match(buildCommand({ type: 'select_all' }), /\^a/);
  assert.equal(buildCommand({ type: 'clipboard_read' }), 'Get-Clipboard');
});

test('voice editing builds allow-listed key commands (v0.6.0)', () => {
  assert.match(buildCommand({ type: 'edit', action: 'undo' }), /\^z/);
  assert.match(buildCommand({ type: 'edit', action: 'redo' }), /\^y/);
  assert.match(buildCommand({ type: 'edit', action: 'save' }), /\^s/);
  assert.match(buildCommand({ type: 'edit', action: 'delete_last_word' }), /BACKSPACE/);
  assert.equal(buildCommand({ type: 'edit', action: 'nope' }), null);
});
