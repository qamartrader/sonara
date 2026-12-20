# Changelog

## v0.2.0 — 2026-12-21

Research-driven update: media, timer and brightness are the offline
commands every leading voice-control assistant ships, so Sonara now has
them in Roman Urdu, Urdu, Punjabi and English.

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
- Local commands in Roman Urdu, Urdu, Punjabi and English — no API key needed
- Open apps, new tab, scroll, screenshot, type, arrange windows, volume, search, notes
- Safety approvals: send / delete / purchase / payment / shutdown commands always ask first
- 21 automated tests for the command parser and executor

### Coming next

- AI brain with free Gemini / OpenRouter models, so natural sentences work too
- "Hey Sonara" wake phrase with local speech recognition
- Click targeting ("Review button par click karo")
- Windows installer release
