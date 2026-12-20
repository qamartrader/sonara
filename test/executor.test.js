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
