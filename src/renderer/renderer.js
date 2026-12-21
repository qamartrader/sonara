'use strict';
const input = document.getElementById('cmd');
const status = document.getElementById('status');
const micBtn = document.getElementById('mic');

const STATUS_UR = {
  done: 'Ho gaya ✅',
  dry_run: 'Preview tayyar hai',
  needs_approval: 'Roka gaya — ijazat nahi mili',
  approved_manual: 'Ijazat mil gayi — aakhri click khud karo',
  note_saved: 'Note save ho gaya 📝',
  unsupported: 'Ye command abhi nahi samajh aayi',
  unsupported_platform: 'Ye sirf Windows par chalta hai',
  stopped: 'Sab rok diya ⛔',
  error: 'Kuch ghalat ho gaya',
  awake: 'Haan, sun raha hoon — bolo 🎙️',
  timer_set: 'Timer lag gaya ⏰',
  reminder_set: 'Yaad dehani lag gayi 🔔',
};

async function run(text) {
  const cmd = String(text || '').trim();
  if (!cmd) return;
  status.textContent = `Samajh raha hoon: “${cmd}” …`;
  try {
    const result = await window.sonara.command(cmd);
    status.textContent =
      `${STATUS_UR[result.status] || result.status} — ${cmd}`;
    if (result.status === 'done') input.value = '';
  } catch (err) {
    status.textContent = `Masla: ${err.message}`;
  }
}

// Command history: Up/Down recalls earlier commands this session.
// Kept in memory only — nothing is written to disk.
const history = [];
let historyAt = -1;
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const cmd = input.value.trim();
    if (cmd && history[history.length - 1] !== cmd) history.push(cmd);
    historyAt = history.length;
    run(input.value);
  }
  if (e.key === 'ArrowUp' && history.length) {
    e.preventDefault();
    historyAt = Math.max(0, historyAt - 1);
    input.value = history[historyAt];
  }
  if (e.key === 'ArrowDown' && history.length) {
    e.preventDefault();
    historyAt = Math.min(history.length, historyAt + 1);
    input.value = historyAt === history.length ? '' : history[historyAt];
  }
  if (e.key === 'Escape') window.sonara.hide();
});
document.querySelectorAll('.chips button').forEach((b) =>
  b.addEventListener('click', () => run(b.dataset.cmd)));
document.getElementById('stop').addEventListener('click', async () => {
  await window.sonara.stop();
  status.textContent = STATUS_UR.stopped;
});

// Voice input via the browser speech engine when available (ur-PK first).
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Recognition) {
  const rec = new Recognition();
  rec.lang = 'ur-PK';
  rec.interimResults = false;
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    input.value = text;
    run(text);
  };
  rec.onend = () => micBtn.classList.remove('listening');
  rec.onerror = () => {
    micBtn.classList.remove('listening');
    status.textContent = 'Mic nahi chala — likh kar command do';
  };
  micBtn.addEventListener('click', () => {
    micBtn.classList.add('listening');
    status.textContent = 'Sun raha hoon… bolo 🎙️';
    rec.start();
  });
} else {
  micBtn.disabled = true;
  micBtn.title = 'Is build mein voice input available nahi';
}
input.focus();
