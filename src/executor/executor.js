'use strict';
/**
 * Sonara — Windows action executor.
 *
 * Runs parsed actions with built-in Windows tools only (PowerShell,
 * SendKeys, .NET). No third-party automation library, nothing is
 * downloaded, and every command is built from an allow-list:
 * spoken text is never pasted into a shell string unescaped.
 *
 * Safety model:
 *  - Actions flagged `requiresApproval` (send / delete / buy / pay /
 *    shutdown) never run unless the caller's `approve(action)` returns
 *    true. The Electron shell shows a dialog for this.
 *  - `stop()` (Esc in the UI) kills the running child process and
 *    blocks the rest of the queue.
 *  - `dryRun: true` returns the exact command that would run, without
 *    running it — used by tests and by the preview in the UI.
 */
const { spawn } = require('node:child_process');
const os = require('node:os');
const path = require('node:path');

// Allow-list: canonical app id -> how Windows launches it.
const APP_LAUNCH = {
  chrome: 'chrome.exe',
  edge: 'msedge.exe',
  firefox: 'firefox.exe',
  notepad: 'notepad.exe',
  calculator: 'calc.exe',
  explorer: 'explorer.exe',
  whatsapp: 'whatsapp://',
  youtube: 'https://www.youtube.com',
  vscode: 'code',
  paint: 'mspaint.exe',
  settings: 'ms-settings:',
  word: 'winword.exe',
  excel: 'excel.exe',
  powerpoint: 'powerpnt.exe',
  spotify: 'spotify:',
  terminal: 'wt.exe',
  camera: 'microsoft.windows.camera:',
  photos: 'ms-photos:',
};

const PROCESS_NAMES = {
  chrome: 'chrome', edge: 'msedge', firefox: 'firefox', notepad: 'notepad',
  calculator: 'CalculatorApp', paint: 'mspaint', word: 'WINWORD',
  excel: 'EXCEL', powerpoint: 'POWERPNT', vscode: 'Code',
};

/** Escape a string for a PowerShell single-quoted literal. */
function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

/** Escape SendKeys control characters so typed text stays literal. */
function sendKeysEscape(value) {
  return String(value).replace(/([+^%~(){}[\]])/g, '{$1}');
}

function sendKeysScript(keys) {
  return [
    'Add-Type -AssemblyName System.Windows.Forms;',
    `[System.Windows.Forms.SendKeys]::SendWait(${psQuote(keys)})`,
  ].join(' ');
}

/** Virtual-key press via keybd_event (for Win+Arrow snapping, volume). */
function vkScript(codes) {
  const presses = codes.map((c) => `[K]::keybd_event(${c},0,0,0)`).join(';');
  const releases = [...codes].reverse()
    .map((c) => `[K]::keybd_event(${c},0,2,0)`).join(';');
  return [
    'Add-Type -TypeDefinition "using System;using System.Runtime.InteropServices;',
    'public class K{[DllImport(\\"user32.dll\\")]',
    'public static extern void keybd_event(byte b,byte s,uint f,UIntPtr e);}";',
    `${presses}; Start-Sleep -Milliseconds 60; ${releases}`,
  ].join(' ');
}

const VK = { WIN: 0x5b, LEFT: 0x25, RIGHT: 0x27, UP: 0x26, DOWN: 0x28,
             VOL_UP: 0xaf, VOL_DOWN: 0xae, VOL_MUTE: 0xad,
             MEDIA_PLAY_PAUSE: 0xb3, MEDIA_NEXT: 0xb0, MEDIA_PREV: 0xb1 };

/**
 * Build the PowerShell command for an action, or null when the action
 * is handled in-app (note) or not supported yet (click targeting).
 */
function buildCommand(action, options = {}) {
  const pictures = options.picturesDir ||
    path.join(os.homedir(), 'Pictures', 'Sonara');
  switch (action.type) {
    case 'open_app': {
      const target = APP_LAUNCH[action.app];
      if (!target) return null; // unknown spoken target: never guess a shell command
      return `Start-Process ${psQuote(target)}`;
    }
    case 'close_app': {
      const proc = PROCESS_NAMES[action.app];
      if (!proc) return sendKeysScript('%{F4}'); // close focused window
      return `Get-Process -Name ${psQuote(proc)} -ErrorAction SilentlyContinue | ` +
        'ForEach-Object { $_.CloseMainWindow() | Out-Null }';
    }
    case 'new_tab': {
      const url = action.app === 'youtube' ? 'https://www.youtube.com'
        : action.query
          ? `https://www.google.com/search?q=${encodeURIComponent(action.query)}`
          : null;
      return url
        ? `Start-Process ${psQuote(url)}`
        : sendKeysScript('^t');
    }
    case 'search':
      return 'Start-Process ' + psQuote(
        `https://www.google.com/search?q=${encodeURIComponent(action.query || '')}`);
    case 'scroll': {
      const key = action.direction === 'up' ? '{PGUP}' : '{PGDN}';
      const times = action.amount === 'full' ? 6 : action.amount === 'half' ? 2 : 1;
      return sendKeysScript(key.repeat(times));
    }
    case 'type_text':
      return sendKeysScript(sendKeysEscape(action.text || ''));
    case 'press_key':
      return sendKeysScript(action.key === 'enter' ? '{ENTER}' : '');
    case 'volume': {
      const code = action.direction === 'up' ? VK.VOL_UP
        : action.direction === 'down' ? VK.VOL_DOWN : VK.VOL_MUTE;
      return vkScript([code]);
    }
    case 'media': {
      const code = action.action === 'next' ? VK.MEDIA_NEXT
        : action.action === 'previous' ? VK.MEDIA_PREV
        : VK.MEDIA_PLAY_PAUSE;
      return vkScript([code]);
    }
    case 'brightness': {
      const delta = action.direction === 'down' ? -10 : 10;
      // Laptop panels expose WMI brightness; external monitors may not,
      // in which case PowerShell errors and the shell reports it honestly.
      return [
        '$m = Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightness;',
        '$methods = Get-WmiObject -Namespace root/WMI ' +
          '-Class WmiMonitorBrightnessMethods;',
        `if ($m -and $methods) { $level = [Math]::Max(0, ` +
          `[Math]::Min(100, $m.CurrentBrightness + (${delta}))); ` +
          '$methods.WmiSetBrightness(1, $level) }',
      ].join(' ');
    }
    case 'window_arrange': {
      if (action.position === 'left') return vkScript([VK.WIN, VK.LEFT]);
      if (action.position === 'right') return vkScript([VK.WIN, VK.RIGHT]);
      if (action.position === 'maximize') return vkScript([VK.WIN, VK.UP]);
      if (action.position === 'minimize') return vkScript([VK.WIN, VK.DOWN]);
      return null; // side_by_side needs per-app focus: handled by the shell (v0.2)
    }
    case 'screenshot': {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const file = path.join(pictures, `sonara-${stamp}.png`);
      return [
        `New-Item -ItemType Directory -Force -Path ${psQuote(pictures)} | Out-Null;`,
        'Add-Type -AssemblyName System.Windows.Forms,System.Drawing;',
        '$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds;',
        '$img = New-Object System.Drawing.Bitmap $b.Width, $b.Height;',
        '$g = [System.Drawing.Graphics]::FromImage($img);',
        '$g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size);',
        `$img.Save(${psQuote(file)}, [System.Drawing.Imaging.ImageFormat]::Png);`,
        `Write-Output ${psQuote(file)}`,
      ].join(' ');
    }
    case 'clipboard_set':
      // Spoken text goes through psQuote, never raw into the shell.
      return `Set-Clipboard -Value ${psQuote(action.text || '')}`;
    case 'clipboard_paste':
      return sendKeysScript('^v');
    case 'clipboard_copy':
      return sendKeysScript('^c');
    case 'select_all':
      return sendKeysScript('^a');
    case 'clipboard_read':
      return 'Get-Clipboard';
    case 'edit': {
      const keys = { undo: '^z', redo: '^y', save: '^s',
        delete_last_word: '^+{LEFT}{BACKSPACE}',
        new_line: '{ENTER}', new_paragraph: '{ENTER}{ENTER}' }[action.action];
      return keys ? sendKeysScript(keys) : null;
    }
    case 'lock_pc':
      // Locking is safe and reversible (the user signs back in).
      return 'rundll32.exe user32.dll,LockWorkStation';
    default:
      return null;
  }
}

class Executor {
  constructor(options = {}) {
    this.dryRun = Boolean(options.dryRun);
    this.approve = options.approve || (async () => false); // deny by default
    this.child = null;
    this.stopped = false;
  }

  /** Esc: kill whatever is running and refuse further actions. */
  stop() {
    this.stopped = true;
    if (this.child) this.child.kill();
  }

  reset() { this.stopped = false; }

  async execute(action) {
    if (this.stopped) return { status: 'stopped', action };
    if (action.requiresApproval || action.type === 'risky') {
      const ok = await this.approve(action);
      if (!ok) return { status: 'needs_approval', action };
      // Approved risky actions still have no automatic implementation:
      // the user performs the final click themselves. By design.
      return { status: 'approved_manual', action };
    }
    if (action.type === 'note') return { status: 'note_saved', action };
    if (action.type === 'wake') return { status: 'awake', action };
    if (action.type === 'reminder') {
      return action.minutes
        ? { status: 'reminder_set', action, minutes: action.minutes }
        : { status: 'unsupported', action, reason: 'minutes_missing' };
    }
    if (action.type === 'timer') {
      // The shell owns the countdown + notification; never block here.
      return action.minutes
        ? { status: 'timer_set', action, minutes: action.minutes }
        : { status: 'unsupported', action, reason: 'minutes_missing' };
    }
    const command = buildCommand(action);
    if (!command) return { status: 'unsupported', action };
    if (this.dryRun) return { status: 'dry_run', action, command };
    if (process.platform !== 'win32') {
      return { status: 'unsupported_platform', action, command };
    }
    return new Promise((resolve) => {
      this.child = spawn('powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command', command],
        { windowsHide: true });
      let out = '';
      this.child.stdout.on('data', (d) => { out += d; });
      this.child.on('error', (err) =>
        resolve({ status: 'error', action, error: String(err) }));
      this.child.on('close', (code) => {
        this.child = null;
        resolve({ status: code === 0 ? 'done' : 'error', action,
                  output: out.trim(), exitCode: code });
      });
    });
  }
}

module.exports = { Executor, buildCommand, psQuote, sendKeysEscape, APP_LAUNCH };
