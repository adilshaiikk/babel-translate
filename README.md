# Babel Translate (v1.3.1)

Babel Translate is a static, zero-dependency client-side translation web application built with plain HTML, CSS, and JavaScript. It runs directly in your browser without a backend server and supports 109 languages plus `Auto-Detect`, placeholder-protected glossary terms, chunked long-document translation, timestamp-preserving `.srt` and `.vtt` subtitle translation, Web Speech API voice input and text-to-speech, and `localStorage`-backed history.

**Live Application:** [https://adilshaiikk.github.io/babel-translate/](https://adilshaiikk.github.io/babel-translate/)

> **Third-Party API Privacy Notice:** Text submitted for translation is sent directly from your browser to external third-party translation services (Google Translate GTX and MyMemory). Do not enter confidential, personal, or sensitive data.

---

## Screenshots

![Babel Translate v1.3.1 translating English text to Hindi using Google Translate GTX with the Glossary panel below](docs/images/translation-gtx.png)

![Babel Translate v1.3.1 displaying a quality warning banner when Google Translate GTX returns output identical to the English source text](docs/images/glossary-warning.png)

---

## Supported Workflows

- **Interactive Text Translation:** Type or paste text for debounced (`450ms`) translation across 109 languages, with `Auto-Detect` on the source language, language/text swapping, clipboard copy, and a `Ctrl+K` Language Palette.
- **Terminology-Protected Translation:** Define protected or preferred terms in the Glossary panel so brand names, technical tokens, and domain terms are masked (`__BABEL_TERM_N__`) before machine translation and restored afterward.
- **Long Document Translation:** Paste or upload `.txt`, `.md`, or `.json` files; inputs over `5,000` characters trigger a warning and are split along paragraph, line, sentence, or word boundaries without silent truncation.
- **Subtitle Translation (`.srt` / `.vtt`):** Upload SubRip (`.srt`) or WebVTT (`.vtt`) files to translate cue text sequentially while keeping cue IDs, timestamps, and cue settings intact, then export the translated file.
- **Local Media Review & Voice:** Preview local `audio/*` and `video/*` files alongside a transcript box, dictate source text via browser `SpeechRecognition`, or listen to translated output via `speechSynthesis`.

## Capabilities

- **109 Languages + Auto-Detect:** Full ISO-639-1 / BCP-47 language list with native names and explicit `Auto-Detect` guards on language swapping, voice input locale selection, and MyMemory fallback.
- **Resilient Network Engine:** `AbortController` per-attempt timeouts (`8,000ms`), up to `2` bounded retries on HTTP `429` / `5xx` or network/timeout errors (honoring `Retry-After`), stale-request cancellation, and an in-memory translation cache per session.
- **Conservative Quality Guard:** Evaluates responses as `ACCEPT`, `WARN`, or `REJECT` to catch empty/malformed payloads, provider error strings, fallback usage, identical-to-source prose, and ASCII-only output for non-Latin target scripts—without false-rejecting valid short text, numbers, emoji, or brand tokens.
- **Accessible & Responsive UI:** Keyboard navigation (`Ctrl+K` palette with `ArrowUp`/`ArrowDown`/`Enter`/`Escape`), `:focus-visible` outlines, mobile layout rules (`@media (max-width: 768px)`), and `@media (prefers-reduced-motion: reduce)`.
- **Local Storage & Export:** Stores up to `25` recent translations (`babel_translate_history_v1`) and up to `100` glossary entries (`babel_translate_glossary_v1`) with HTML-escaped rendering and JSON history export (`babel-translate-history.json`).

---

## Translation Providers & Fallback Behavior

Babel Translate routes requests through a three-tier client-side fallback chain:

1. **Google Translate GTX (Primary):** Queries `translate.googleapis.com/translate_a/single?client=gtx` in chunks up to `1,500` encoded bytes. Supports `Auto-Detect` and all listed language pairs.
2. **MyMemory (Automatic Fallback):** Queries `api.mymemory.translated.net/get` in chunks up to `450` encoded bytes when Google Translate GTX fails for explicit source-to-target pairs. Verifies `responseStatus === 200` and surfaces a warning (`Fallback provider MyMemory was used; verify output carefully.`). Skipped when `Auto-Detect` is selected.
3. **Offline Phrasebook (Last-Resort Fallback):** Handles 6 common English phrases (`hello`, `thank you`, `goodbye`, `please`, `yes`, `no`) across 6 target languages (`es`, `fr`, `de`, `it`, `pt`, `ja`) when both network providers are unavailable. Otherwise, an explicit `UNAVAILABLE` or `PARTIAL` status is shown without fabricating output.

See [docs/providers.md](docs/providers.md) for full details on retries, timeouts, and error states.

---

## Quick Start

### Use Online

Open [https://adilshaiikk.github.io/babel-translate/](https://adilshaiikk.github.io/babel-translate/) in a modern desktop or mobile browser.

### Run Locally

No build step or runtime dependencies are required; any static HTTP server works:

```bash
git clone https://github.com/adilshaiikk/babel-translate.git
cd babel-translate
npx serve .
```

Then open the local URL printed by `serve` (for example, `http://localhost:3000`).

### Run Checks

```bash
node --check app.js
node --test tests/*.test.mjs
```

---

## Cross-Product Guide

Babel Translate can be used standalone or alongside PromptBench workflows:

| Tool | Primary Role | How It Connects to Babel Translate |
| :--- | :--- | :--- |
| **PromptBench** | Full prompt evaluation, benchmarking, and structured testing environment | Use Babel Translate to localize prompt templates, test inputs, or `.srt`/`.vtt` transcripts while protecting fixed variable names and brand terms in the Glossary. |
| **PromptBench Lite** | Lightweight browser-based prompt drafting and quick iteration | Pair with Babel Translate in another tab to translate draft prompts or check multilingual phrasing before running lightweight prompt checks. |
| **Babel Translate** | Dedicated client-side translation, glossary protection, and subtitle utility | Focuses strictly on browser-side translation, `.srt`/`.vtt` timestamp preservation, and quality/provider status visibility. |

---

## Documentation Index

Full documentation lives in [`docs/`](docs/README.md):

- [Documentation Index](docs/README.md) — Overview of all guides and references
- [User Guide](docs/user-guide.md) — Step-by-step walkthrough of every UI control, shortcut, and mobile behavior
- [Providers & Fallback](docs/providers.md) — Google Translate GTX, MyMemory, Offline Phrasebook, retries, and privacy
- [Glossary & Quality Guard](docs/glossary-and-quality.md) — Placeholder masking (`__BABEL_TERM_N__`), `ACCEPT`/`WARN`/`REJECT`, and warnings
- [Subtitles (`.srt` / `.vtt`)](docs/subtitles.md) — Parsing, cue translation, timestamp preservation, and export
- [Voice Features](docs/voice-features.md) — `SpeechRecognition`, `speechSynthesis`, permissions, and testing caveats
- [Architecture](docs/architecture.md) — Static module layout, CSP policy, state, and DOM wiring
- [Deployment](docs/deployment.md) — Local hosting, GitHub Pages, and CI checks
- [Phase 4 Production Readiness](docs/phase4-production-readiness.md) — Unified Identity, CSP/GitHub Pages setup, schema, security, privacy, migration, export, deletion, backup/DR, SMTP limits, and operational runbook
- [Troubleshooting](docs/troubleshooting.md) — Common provider, subtitle, glossary, and voice issues

---

## Limitations

- **Third-Party Public APIs:** Relies on unauthenticated public endpoints (`translate.googleapis.com` and `api.mymemory.translated.net`), which may rate-limit (`429`), block requests, or change behavior without notice.
- **No Semantic Verification:** The quality guard uses deterministic structural and script heuristics (`ACCEPT`/`WARN`/`REJECT`), which cannot verify translation accuracy or nuance.
- **Subtitle Context:** `.srt` and `.vtt` cues are translated one cue at a time, so context is not shared across cue boundaries.
- **Local Media Playback Only:** Uploading `audio/*` or `video/*` files provides a local HTML5 player for manual transcription; it does not run automatic speech-to-text on media files.
- **Limited Offline Phrasebook:** Offline mode only covers 6 English-to-target phrases across 6 languages.
- **Browser-Dependent Voice/TTS:** `SpeechRecognition` and `speechSynthesis` availability and voice quality vary by browser and OS, and physical microphone/audio hardware is not verified in headless CI tests.

---

## Contributing & License

- Contributions are welcome—see [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, test commands, and pull request guidelines.
- Licensed under the MIT License—see [LICENSE](LICENSE).
