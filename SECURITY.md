# Security Policy

## Design

- **Local only by default.** Commands are parsed and executed on your
  machine with built-in Windows tools. No analytics, no account, no cloud.
- **Allow-list execution.** Only known apps can be launched, and all
  spoken/typed text is escaped before it reaches PowerShell or SendKeys.
  A voice command can never become an arbitrary shell command.
- **Approvals for risky actions.** Send, delete, purchase, payment and
  shutdown commands require explicit approval, and the final click is
  always performed by the user — Sonara never completes them.
- **Esc stops everything.** The running action is killed immediately.
- **API keys (future optional AI features)** stay on your computer and
  are only sent to the provider you chose. Never commit a key to git;
  `.env` files are git-ignored.

## Reporting a vulnerability

Please open a GitHub issue with the label `security`, or contact the
maintainer privately through GitHub. Do not include real API keys,
passwords or personal data in a report. We aim to acknowledge reports
within a few days.

## Supported versions

Only the latest release receives security fixes while the project is in
its 0.x phase.
