# Babel Translate Documentation

Welcome to the documentation for **Babel Translate (`v1.3.1`)**.

## Guides & References

| Document | Description |
| :--- | :--- |
| [User Guide](user-guide.md) | Step-by-step instructions for opening the app, selecting languages, entering text, translating, copying, managing the glossary, reading status and quality warnings, handling subtitles, using voice features, keyboard shortcuts, and mobile layout. |
| [Providers & Fallback](providers.md) | Details on Google Translate GTX, MyMemory fallback, the Offline Phrasebook, retry/timeout/`AbortController` mechanics, network requirements, error states, and third-party privacy implications. |
| [Glossary & Quality Guard](glossary-and-quality.md) | How `__BABEL_TERM_N__` placeholder protection works, `ACCEPT` / `WARN` / `REJECT` verdicts, `glossaryWarnings`, identical-output and script warnings, and interpretation caveats. |
| [Subtitles (`.srt` & `.vtt`)](subtitles.md) | Subtitle parsing, sequential cue batching, timestamp/ID/settings preservation, warning behavior (`WARN · SUBTITLES`), export format, and limitations. |
| [Voice Features](voice-features.md) | `SpeechRecognition` and `speechSynthesis` requirements, permissions, browser compatibility, isolated `Voice` error handling, privacy, and headless testing limitations. |
| [Architecture](architecture.md) | Code structure (`index.html`, `app.js`, `styles.css`), Content Security Policy, `localStorage` keys, and exported testable functions. |
| [Deployment](deployment.md) | Running locally, deploying static files (including GitHub Pages), and GitHub Actions CI checks. |
| [Phase 4 Production Readiness](phase4-production-readiness.md) | Unified Identity architecture, auth, CSP/GitHub Pages setup, schema, security, privacy (disabled history RLS + external MT providers), migration, export, account deletion, backup/DR, SMTP limits, monitoring, local dev, troubleshooting, and operational runbook. |
| [Troubleshooting](troubleshooting.md) | Diagnosing provider errors, `REJECT`/`WARN` messages, subtitle parse failures, glossary issues, and voice/TTS problems. |

## Project Root Files

- [Project README](../README.md)
- [Contributing Guide](../CONTRIBUTING.md)
- [Changelog](../CHANGELOG.md)
- [License (MIT)](../LICENSE)
