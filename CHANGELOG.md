# Changelog

## v1.5.0 — 2027-01-03

Research: trending dictation tools (VoxScribe, OpenDictate, Amical)
lead with smart formatting that writes text the way you would type
it. Sonara does the contact part locally with plain rules — no
cloud, no LLM, no key.

- Smart contacts: in typed/copied/snippet text, spoken email and
  website addresses become real addresses in Hindi, Roman Urdu,
  Urdu and English ("qamar at gmail dot com" -> "qamar@gmail.com",
  "qamar underscore trader at the rate gmail dot com" ->
  "qamar_trader@gmail.com", "github dot com slash qamartrader" ->
  "github.com/qamartrader"). Only a spoken dot before a known
  ending (com, pk, org, ...) triggers it, so ordinary sentences
  containing "at" or "dot" stay untouched. Commands are never
  rewritten and code mode stays exact. "Email band karo" turns it
  off, "Email on karo" back on, "Email dikhao" shows the state
  (Documents/Sonara/contacts.json, on by default)
- Tests: 44 -> 45, all passing

## v1.4.0 — 2027-01-01

Research: trending dictation tools (notype, VoiceFlow, opentypeless)
turn spoken marks into real punctuation. Sonara does it locally
with plain rules — no cloud, no LLM, no key.

- Spoken punctuation: in typed/copied/snippet text, spoken marks
  become real punctuation in Hindi, Roman Urdu, Urdu and English
  ("kal aao ga full stop" -> "kal aao ga.", "theek hai sawaliya
  nishan" -> "theek hai?", comma/koma, colon, semicolon, brackets,
  "nayi line" / "naya paragraph"); spacing is tidied automatically.
  Commands are never rewritten and code mode stays exact.
  "Punctuation band karo" turns it off, "Punctuation on karo" back
  on, "Punctuation dikhao" shows the state
  (Documents/Sonara/punctuation.json, on by default)
- Bug fix: smart numbers now understand "nawasi" (89) and
  "navve"/"navay"/"nabbe" (90) and the -ve spellings up to 99
  ("nawasi rupay" -> "89 rupay", "navve feesad" -> "90%")
- Tests: 43 -> 44, all passing

## v1.3.0 — 2026-12-31

Research: trending dictation tools (Handy, OpenWhispr, Psyflow) write
numbers the way you would type them. Sonara does it locally with
plain rules — no cloud, no LLM, no key.

- Smart numbers: spoken numbers in typed/copied/snippet text become
  digits in Hindi, Roman Urdu, Urdu and English ("panch sau rupay"
  -> "500 rupay", "twenty five percent" -> "25%", "do lakh pachaas
  hazaar" -> "250000", "do point paanch kilo" -> "2.5 kilo", "dedh
  ghanta" -> "1.5 ghanta"); Devanagari/Urdu digits normalize too.
  A lone small number only converts before a unit, so "ek banda"
  stays words; commands are never rewritten and code mode is exact.
  "Numbers band karo" turns it off, "Numbers on karo" back on,
  "Numbers dikhao" shows the state (Documents/Sonara/numbers.json,
  on by default)
- Tests: 42 -> 43, all passing

## v1.2.0 — 2026-12-29

Research: trending dictation tools (OpenDictate, SayIt, VoiceDeck,
Amical) lead with AI cleanup of filler words and usage stats.
Sonara does the safe part locally — no cloud, no LLM, no key.

- Dictation polish: filler words/phrases (um, uh, hmm, you know,
  i mean, matlab ke, yaani ke, Hindi/Urdu fillers) and stuttered
  repeated words are removed from typed/copied/snippet text only;
  commands are never rewritten and code mode stays exact.
  "Polish band karo" turns it off, "Polish on karo" back on,
  "Polish dikhao" shows the state (Documents/Sonara/polish.json,
  on by default)
- "Stats dikhao" / "Kitna likha hai": entries, words, characters,
  typed vs clipboard, longest line and typing minutes saved
  (40 wpm estimate), computed from local history only
- Tests: 41 -> 42, all passing

## v1.1.0 — 2026-12-26

Research: trending dictation tools (VoxScribe, VoxiType, dictate)
lead with fill-in templates and history export (Markdown/JSON/CSV)
so repeated text and past dictation stay useful. Sonara gets both,
local-only.

- Snippet templates: {date}, {time} and {day} inside a snippet are
  filled with the current local values when it is typed; unknown
  placeholders are left exactly as written
- "History export karo" / "export history" writes the dictation
  history (newest first, kind + time) to
  Documents/Sonara/history-export.md — a file the user owns,
  nothing uploaded
- Tests: 40 -> 41, all passing

## v1.0.0 — 2026-12-25

Research: trending dictation tools (Trueears, NeuroPen, OpenDictate)
lead with per-app profiles / writing modes — the same dictation
formatted differently for email, chat, notes or code. Sonara gets
local writing modes, no cloud and no LLM.

- "Mode professional lagao": sentence case, standalone i -> I,
  ending full stop. "Mode casual lagao": tidy chat text.
  "Mode notes lagao": bullet points. "Mode code lagao": text and
  identifiers kept exact (dictionary skipped too)
- "Mode band karo" returns to normal, "Mode dikhao" shows the
  current mode; choice saved locally in Documents/Sonara/mode.json
- Modes shape typed, copied and snippet text only — commands
  themselves are never rewritten; risky commands still ask first
- Tests: 39 -> 40, all passing

## v0.9.0 — 2026-12-25

Research: trending dictation tools (dictate, typeless-but-free,
OpenWispr, WhisPaste) lead with searchable dictation history —
every dictation kept, one action to copy it again. Sonara gets
one, local-only.

- Typed and copied text is recorded automatically (last 50 entries,
  consecutive duplicates collapsed) in Documents/Sonara/history.json
- "History dikhao" lists entries, "History mein dhoondo <lafz>"
  searches them, "Pichli dictation copy karo" puts the latest
  entry back on the clipboard
- Local only — no cloud, no account; exact phrases only, real
  delete/send still asks for approval first
- Tests: 38 -> 39, all passing

## v0.8.0 — 2026-12-24

Research: trending dictation tools (Handy, OpenWhispr, OpenDictate,
Voquill) lead with a personal/custom dictionary so names and terms
are spelled right every time. Sonara gets one, local-only.

- "Dictionary banao qamar: Qamar" saves spoken -> exact written form;
  "Dictionary mein daalo sonara matlab Sonara" phrasing too;
  "Dictionary dikhao" lists saved pairs
- Applied automatically when Sonara types dictated text or puts text
  on the clipboard; whole words only, longest phrase first, commands
  themselves are never rewritten
- Stored locally only in Documents/Sonara/dictionary.json — no cloud,
  no account; a spelling mentioning risky words never triggers approval
- Tests: 37 -> 38, all passing

## v0.7.0 — 2026-12-23

Research: current voice/dictation tools (YazSes, Voquill, Samsara)
lead with multi-step voice macros — one spoken name runs a chain.

- Voice macros: "Macro banao subah: Chrome kholo; awaz barhao;
  screenshot lo" (steps split on ';' or ' phir '), "Macro subah
  chalao" runs the chain in order, "Macros dikhao" lists names
- Stored locally only in Documents/Sonara/macros.json, max 8 steps
- Safety: every step is validated with the real parser on save AND
  on run — risky (send/delete/buy/pay/shutdown), unknown or nested
  macro steps are refused; Esc stops the rest of the chain
- Tests: 36 → 37, all passing

## v0.6.0 — 2026-12-23

Research-driven update: current voice/dictation tools (Wheelhouse,
SpeakoFlow, OpenDictate) lead with voice editing — undo, redo, save,
fix the last word without touching the keyboard. Sonara now edits too.

- "Undo karo" / "Wapas lo", "Redo karo" / "Phir se karo",
  "Save karo", "Akhri lafz mitao", "Nayi line", "Naya paragraph"
  in Hindi, Roman Urdu, Urdu and English
- Exact phrases only: "ye file delete karo" still needs approval,
  editing never weakens the safety flow
- Tests: 34 → 36, all passing

## v0.5.0 — 2026-12-22

Research-driven update: leading dictation/voice tools (OpenWhisper,
light-whisper, Jarvis) now lead with spoken snippets, personal
dictionaries and reusable text. Sonara gets voice snippets.

- "Snippet banao salaam: Assalam o Alaikum doston" saves a short spoken
  name for a full text; "Snippet salaam likho" types it anywhere
- "Yaad rakho address matlab Lahore, Pakistan" phrasing too;
  "Snippets dikhao" lists saved names
- Stored locally only in Documents/Sonara/snippets.json — no cloud,
  no account; snippet text mentioning risky words never triggers
  the approval flow, it is typed verbatim
- Tests: 33 → 34, all passing

## v0.4.0 — 2026-12-22

Research-driven update: today's leading voice tools (OpenWhispr, Dictum,
Swift Speak) are built around dictation into the clipboard — speak, then
paste anywhere. Sonara now speaks clipboard in all four languages.

- "Copy karo <text>" / "Clipboard mein likho <text>" puts text on the
  clipboard verbatim (escaped, never raw into the shell)
- Bare "Copy karo" copies the selection; "Paste karo" / "Chipka do"
  pastes; "Sab select karo" selects all; "Clipboard mein kya hai" reads it
- Hindi (कॉपी करो / पेस्ट करो) and Urdu (کاپی کرو / چسپاں کرو) phrasings too
- Tests: 31 → 33, all passing

## v0.3.0 — 2026-12-21

Research-driven update: wake phrases, reminders and command history are
what current voice assistants lead with, so Sonara now has them — plus a
fix so timers actually notify instead of silently expiring.

- Wake phrase: "Sonara, Chrome kholo" / "Hey Sonara, awaz barhao";
  bare "Sonara" wakes the bar. Risky commands still need approval.
- Reminders: "Das minute baad yaad dilao paani peena hai" and
  "Remind me in 5 minutes to call ammi" — Windows notification at due time
- Timer fix: the shell now schedules the countdown and notifies
- "PC lock karo" locks Windows (safe, reversible)
- Command history with Up/Down keys, in memory only
- Tests: 26 → 31, all passing

## v0.2.1 — 2026-12-21

- Hindi language added: Devanagari commands like "क्रोम खोलो" and "नीचे स्क्रॉल करो"
- Punjabi removed; supported languages are now Hindi, Roman Urdu, Urdu and English

## v0.2.0 — 2026-12-21

Research-driven update: media, timer and brightness are the offline
commands every leading voice-control assistant ships, so Sonara now has
them in Hindi, Roman Urdu, Urdu and English.

- Media controls: “Gana chalao”, “Pause karo”, “Agla gana”, “Pichla gana”
  (Windows media keys, works with Spotify / YouTube / any player)
- Timers: “Das minute timer lagao” — spoken numbers and digits, 1–180 min;
  the shell owns the countdown, the executor never blocks
- Brightness: “Roshni barhao” / “Brightness kam karo” via laptop WMI
- GitHub Actions CI running the test suite on Node 20 and 22
- Tests: 21 → 26, all passing

## v0.1.0 — 2026-12-20

First release of Sonara AI Assistant.

- Floating command bar for Windows (Ctrl+Space to show, Esc to stop)
- Local commands in Hindi, Roman Urdu, Urdu and English — no API key needed
- Open apps, new tab, scroll, screenshot, type, arrange windows, volume, search, notes
- Safety approvals: send / delete / purchase / payment / shutdown commands always ask first
- 21 automated tests for the command parser and executor

### Coming next

- AI brain with free Gemini / OpenRouter models, so natural sentences work too
- Always-listening "Hey Sonara" with local speech recognition (wake phrase parsing shipped in v0.3.0)
- Click targeting ("Review button par click karo")
- Windows installer release
