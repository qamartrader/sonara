<div align="center">

# 🎙️ Sonara AI Assistant

**Bolo, ho jayega.**

Control your Windows PC by voice or text — in **Hindi, Roman Urdu, Urdu and English**.

![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D6?style=flat-square)
![Electron](https://img.shields.io/badge/Electron-33-47848F?style=flat-square&logo=electron&logoColor=white)
![Node](https://img.shields.io/badge/Node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)
![Tests](https://img.shields.io/badge/tests-43%20passing-brightgreen?style=flat-square)
![CI](https://github.com/qamartrader/sonara/actions/workflows/test.yml/badge.svg?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Status](https://img.shields.io/badge/status-v1.3.0-orange?style=flat-square)

</div>

> **“Chrome kholo.” → “Neeche scroll karo.” → “Screenshot lo.”**
> No API key, no account, no cloud — local commands just work.

Sonara is a small floating command bar for Windows. Press
**Ctrl + Space**, say or type a command the way you actually talk, and it
does the desktop action: opens apps, arranges windows, scrolls, types,
takes screenshots and saves notes. Press **Esc** any time to stop
everything instantly.

It was built for people who think in Hindi and Urdu, not in menu
English — so `awaz barhao`, `नीचे स्क्रॉल करो` and `کروم کھولو` are
first-class commands, not translations.

---

## ✨ What you can do in v1.3.0

- **Apps kholo** — “Chrome kholo”, “Notepad chalao”, “WhatsApp khol do”, “کروم کھولو”
- **Browse karo** — “Naya tab kholo”, “Search karo Lahore ka mausam”
- **Scroll** — “Neeche scroll karo”, “Aadha page upar”, “नीचे स्क्रॉल करो” (Hindi)
- **Screenshot** — “Screenshot lo” → PNG saved in `Pictures/Sonara`
- **Likho** — “Likho Assalam o Alaikum doston” types into the focused window
- **Windows sajao** — “Window left kar do”, “Chrome aur Notepad side by side laga do”
- **Awaz control** — “Awaz barhao”, “Volume kam karo”, “Mute kar do”
- **Note banao** — “Note banao kal das baje meeting hai” → saved in `Documents/Sonara/notes.txt`
- **Band karo** — “Chrome band karo”, “Window band kar do”
- **Gana control** — “Gana chalao”, “Pause karo”, “Agla gana”, “Pichla gana”
- **Timer** — “Das minute timer lagao” / “5 minute ka timer lagao”
- **Roshni** — “Roshni barhao”, “Brightness kam karo” (laptop screen)
- **Wake phrase** — “Sonara, Chrome kholo” / “Hey Sonara, awaz barhao” (risky commands still ask first)
- **Yaad dehani** — “Das minute baad yaad dilao paani peena hai” → Windows notification at the due time; timers now notify too
- **PC lock** — “PC lock karo” locks Windows instantly
- **Command history** — ↑ / ↓ recalls earlier commands this session (memory only, nothing stored)
- **Clipboard** — “Copy karo Assalamualaikum doston”, “Paste karo” / “Chipka do”, “Sab select karo”, “Clipboard mein kya hai”
- **Smart contacts** — spoken email and website addresses are written as real addresses in typed/copied/snippet text, in all four languages: "qamar at gmail dot com" → "qamar@gmail.com", "github dot com slash qamartrader" → "github.com/qamartrader" ("Email band karo" turns it off; ordinary sentences with "at"/"dot", commands and code mode stay exact)
- **Spoken punctuation** — say the mark, get the mark, in all four languages: "kal aao ga full stop" → "kal aao ga.", "theek hai sawaliya nishan" → "theek hai?", comma, colon, brackets and "nayi line" too ("Punctuation band karo" turns it off; commands and code mode stay exact)
- **Smart numbers** — spoken numbers are written as digits in typed/copied/snippet text, in all four languages: "panch sau rupay" → "500 rupay", "twenty five percent" → "25%", "do lakh pachaas hazaar" → "250000", "dedh ghanta" → "1.5 ghanta" ("Numbers band karo" turns it off, "Numbers dikhao" shows the state; commands and code mode stay exact, and "ek banda" stays words)
- **Dictation polish + stats** — filler words (“um”, “you know”, “matlab ke”, “hmm”) and stuttered repeats are cleaned from typed/copied/snippet text locally, no cloud and no LLM (“Polish band karo” turns it off, “Polish dikhao” shows the state; code mode stays exact); “Stats dikhao” counts your local dictation — entries, words, typed vs clipboard, longest line and typing minutes saved
- **Snippet templates + history export** — put `{date}`, `{time}` or `{day}` inside any snippet and Sonara fills today's values when typing it (“Snippet banao report: Aaj {date} ({day}) ki report”); “History export karo” writes your dictation history to `Documents/Sonara/history-export.md` (Markdown you own, nothing uploaded)
- **Writing modes** — “Mode professional lagao” (sentence case + full stop), “Mode casual lagao” (chat style), “Mode notes lagao” (bullet points), “Mode code lagao” (identifiers exact, no dictionary/formatting), “Mode band karo”, “Mode dikhao”; saved locally in `Documents/Sonara/mode.json`, shapes typed/copied/snippet text only
- **Dictation history** — every typed/copied line is kept locally (last 50, `Documents/Sonara/history.json`); “History dikhao” lists it, “History mein dhoondo meeting” searches it, “Pichli dictation copy karo” copies the latest again
- **Personal dictionary** — “Dictionary banao qamar: Qamar” once, then dictated/copied text spells it right every time; stored locally in `Documents/Sonara/dictionary.json`, “Dictionary dikhao” lists pairs, whole words only
- **Voice macros** — “Macro banao subah: Chrome kholo; awaz barhao; screenshot lo” once, then “Macro subah chalao” runs the whole chain (max 8 steps, stored locally in `Documents/Sonara/macros.json`, “Macros dikhao” lists them; risky or nested steps are refused, Esc stops the chain)
- **Voice editing** — “Undo karo” / “Wapas lo”, “Redo karo”, “Save karo”, “Akhri lafz mitao”, “Nayi line”, “Naya paragraph” (exact phrases only; real delete/send still asks first)
- **Voice snippets** — “Snippet banao salaam: Assalam o Alaikum doston” once, then “Snippet salaam likho” types the whole thing; stored locally in `Documents/Sonara/snippets.json`, “Snippets dikhao” lists them

Full list with every phrasing: **[docs/commands.md](docs/commands.md)**

## 🗣️ Command examples

| Hindi / Roman Urdu | English | Kya hoga |
| --- | --- | --- |
| `Chrome kholo` | Open Chrome | Chrome launch |
| `Naya tab kholo` | New tab | New browser tab |
| `Neeche scroll karo` | Scroll down | Page down |
| `Aadha page upar scroll karo` | Scroll up half a page | Half-page up |
| `Screenshot lo` | Take a screenshot | PNG in `Pictures/Sonara` |
| `Likho meeting kal das baje` | Type “meeting kal das baje” | Types into focused app |
| `Window left kar do` | Snap window left | Win + ← |
| `Chrome aur Notepad side by side laga do` | Put Chrome and Notepad side by side | Two windows arranged |
| `Awaz barhao` / `Volume kam karo` | Volume up / down | System volume |
| `Mute kar do` | Mute | Toggle mute |
| `Search karo best chai recipe` | Search best chai recipe | Google search |
| `Note banao doodh lena hai` | Note: buy milk | Note saved locally |
| `Chrome band karo` | Close Chrome | Graceful close |
| `Agla gana` / `Pause karo` | Next track / Pause | Media keys |
| `Das minute timer lagao` | 10-minute timer | Timer set |
| `Roshni barhao` | Brightness up | Laptop screen +10% |
| `کروم کھولو` | Open Chrome (Urdu script) | Chrome launch |
| `नीचे स्क्रॉल करो` | Scroll down (Hindi) | Page down |
| `Sonara, Chrome kholo` | Hey Sonara, open Chrome | Wake phrase + command |
| `Das minute baad yaad dilao paani peena hai` | Remind me in 10 minutes… | Notification in 10 min |
| `PC lock karo` | Lock the PC | Windows lock screen |
| `Copy karo Assalamualaikum doston` | Copy this text | Text on clipboard |
| `Paste karo` / `Chipka do` | Paste | Ctrl+V |
| `Sab select karo` | Select all | Ctrl+A |
| `Snippet banao salaam: Assalam o Alaikum` | Save a voice snippet | Stored locally |
| `Snippet salaam likho` | Type my salaam snippet | Full text typed |

## 🚀 Setup

You need **Windows 10/11** and **Node.js 20+** to run from source today
(a one-click installer is on the roadmap — see below).

```powershell
git clone https://github.com/qamartrader/sonara.git
cd sonara
npm install
npm start
```

Then press **Ctrl + Space** anywhere, type or speak a command, and hit
Enter. **Esc** stops the current action immediately.

Run the test suite (parser + executor safety, no Electron needed):

```powershell
npm test
```

## 🔑 API keys

| Option | Access | Notes |
| --- | --- | --- |
| **Local commands** | `Free · No key` | Everything in v1.5.0. Works offline. |
| Gemini (planned) | Limited free tier | For free-form “samajh kar karo” requests |
| OpenRouter (planned) | Selected `:free` models | Pick a model with tool support |

Local commands never leave your computer. If you later connect a model,
your key stays on your machine and is only used to talk to the provider
you chose. Check provider pricing before enabling live AI voice.

## 🔒 Privacy & safety

- **Offline by default.** Parsing and actions run locally with built-in
  Windows tools (PowerShell / SendKeys). Nothing is uploaded.
- **No analytics, no tracking, no account.**
- **Approvals mode is built in, not bolted on.** Send, delete, purchase,
  payment and shutdown commands are flagged *risky*: Sonara asks
  first — and even after “haan”, the final click is always yours. It
  never sends, buys or deletes on its own.
- **Esc stops everything.** The running action is killed and the queue
  is blocked until you reopen the bar.
- **Allow-list execution.** Spoken text is escaped and only known apps
  can be launched; a command can never turn into an arbitrary shell
  string. See [SECURITY.md](SECURITY.md).

## 🗺️ Roadmap

- [ ] v0.2 — side-by-side per-app focus, click targeting (“Review button par click karo”)
- [ ] v0.2 — wake phrase “Hey Sonara” with local speech recognition
- [ ] v0.3 — optional Gemini / OpenRouter brain for free-form requests
- [ ] v0.3 — signed Windows installer + portable ZIP releases
- [ ] Later — macOS support, custom command shortcuts

## 🛠️ Build from source

```powershell
npm install
npm test                 # 41 parser + executor tests
npm start                # run in development
npm run pack:win         # build Windows installer into dist/
```

Project layout:

```
src/parser/     pure-JS command parser (Hindi / Roman Urdu / Urdu / English)
src/executor/   Windows actions via PowerShell, approvals + Esc stop
src/main/       Electron main process, Ctrl+Space bar, approval dialog
src/dictionary/ local personal-dictionary store (pure helpers)
src/snippets/   local voice-snippet store (pure helpers)
src/renderer/   floating command bar UI
test/           node:test suites
docs/           command reference
```

## 🤝 Contributing

Issues and pull requests are welcome — especially new command phrasings
in Hindi, Roman Urdu and Urdu. Add a parser rule **and** a test for
it, and `npm test` must stay green.

## 📄 License

Released under the [MIT License](LICENSE). Free to use, copy and build on.

---

<div align="center">

**Bolo, ho jayega.** 🎙️

</div>
