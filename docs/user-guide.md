# User Guide

This guide walks through every feature in **Babel Translate (`v1.3.1`)**, based on the current browser interface.

---

## 1. Opening the App

- **Online:** Open [https://adilshaiikk.github.io/babel-translate/](https://adilshaiikk.github.io/babel-translate/) in your browser.
- **Locally:** Serve the repository with a static file server (for example, `npx serve .`) and open the displayed `localhost` URL.

At the top of the page, a **Third-Party API Privacy Notice** (`#privacy-notice`) reminds you that submitted text is sent directly from your browser to Google Translate GTX and MyMemory. Do not enter confidential, personal, or sensitive data.

---

## 2. Language Selection

- **Source Language (`#source-lang`):** Defaults to **English (`en`)**. You can choose **Auto-Detect (`auto`)** or any of the **109** languages in `LANGUAGES` (shown with English name and native script, e.g., `Japanese (日本語)`).
- **Target Language (`#target-lang`):** Defaults to **Spanish (`es`)**. Includes all 109 languages (`Auto-Detect` is not available as a target).
- **Swap Languages (`#swap-btn`):** Swaps `#source-lang` and `#target-lang` and, when `#target-text` has content (and no subtitle file is active), swaps the text as well and triggers re-translation.
  - **Auto-Detect Guard:** If `#source-lang` is set to `Auto-Detect`, clicking Swap displays a warning: *"Cannot swap languages while Source Language is Auto-Detect. Select a specific source language first."*

---

## 3. Text Entry

- Type or paste text into the **Source Text** box (`#source-text`).
- The character counter (`#char-count`) updates live:
  - Up to `5,000` characters: `<N> chars`
  - Over `5,000` characters: `<N> chars (>5000: chunked batching)` in amber text.
- Click the **Clear** button (`#clear-btn`, `✕`) to clear `#source-text`, `#target-text`, any active subtitle session, and reset the status banner to `Ready.` (`READY`, `PROVIDER: —`, `0ms`).
- You can also load text from `.txt`, `.md`, or `.json` files via the **Media** button (`#media-upload-btn`). For `.json` files, Babel Translate extracts non-empty string values recursively into newline-separated lines.

---

## 4. Translating

- **Automatic Debounced Translation:** Translation starts automatically `450ms` after you stop typing in `#source-text`, or immediately when you change `#source-lang`, `#target-lang`, or upload a text/subtitle file.
- **Stale Request Cancellation:** If you type or switch languages while a request is in flight, the previous `AbortController` request is cancelled so older responses never overwrite newer input.
- **Detected Language Badge (`#detected-lang`):** When Google Translate GTX returns a detected language (such as during `Auto-Detect`), the source pane badge updates from `SOURCE` to `DETECTED: <CODE>`.
- **Latency Badge (`#latency-badge`):** Shows the measured round-trip duration in milliseconds (for example, `590ms`).
- **Identical Languages:** If `#source-lang` and `#target-lang` are the same, `#target-text` mirrors the trimmed source text with status `IDENTICAL` and `PROVIDER: NONE`.

---

## 5. Copying

- Click **Copy** (`#copy-btn`) in the target pane footer to copy `#target-text` to your clipboard (`navigator.clipboard.writeText`, with `document.execCommand("copy")` fallback).
- If `#target-text` is empty, the status banner warns: *"Nothing to copy yet. Translate some text first."* without altering `#provider-badge` or `#translation-status`.

---

## 6. Glossary

The **Glossary & Terminology (Placeholder-Protected)** panel lets you protect brand names, code identifiers, or preferred translations:

1. Enter the source term in **Protected / source term** (`#glossary-source-input`).
2. Optionally enter a **Preferred term (optional)** (`#glossary-target-input`). If left blank, the source term itself is preserved unchanged.
3. Click **Add Term** (`#add-glossary-btn`). Duplicate source terms (case-insensitive) replace the older entry.
4. Click **Remove** next to any item in `#glossary-list` to delete it.

Glossary entries are saved in `localStorage` under `babel_translate_glossary_v1` (up to `100` entries). See [Glossary & Quality Guard](glossary-and-quality.md) for how `__BABEL_TERM_N__` masking works.

---

## 7. Status

The **Status Banner** (`#status-banner` / `#status-msg`) and target-pane badges (`#provider-badge` and `#translation-status`) report live state:

| `#translation-status` | Meaning |
| :--- | :--- |
| `READY` | Idle or cleared; waiting for input. |
| `TRANSLATING` | Standard translation request in progress. |
| `CHUNKING` | Input exceeds `5,000` characters; translating in batches. |
| `GOOGLE GTX` / `MYMEMORY` | Translation succeeded via that provider (`ACCEPT`). |
| `WARN · <ENGINE>` | Translation succeeded with one or more quality or glossary warnings. |
| `IDENTICAL` | Source and target languages match (`PROVIDER: NONE`). |
| `PHRASEBOOK` | Network providers failed; matched an entry in the Offline Phrasebook. |
| `PARTIAL` | Some chunks succeeded before a later chunk failed; partial output is shown. |
| `REJECTED` | Response failed the quality guard (`REJECT`); `#target-text` is preserved. |
| `UNAVAILABLE` | All providers failed and no offline phrasebook match was found. |
| `SUBTITLES READY` | All `.srt` / `.vtt` cues translated without warnings. |
| `WARN · SUBTITLES` | Subtitle translation finished with cue, fallback, or glossary warnings. |
| `INVALID SUBTITLES` | Uploaded `.srt` / `.vtt` contained no valid cues. |
| `UNSUPPORTED` | Uploaded file extension is not supported. |

---

## 8. Quality Warnings

When `validateTranslationQuality` or glossary restoration detects a potential issue, the status banner turns amber (`status-warn`) and `#translation-status` shows `WARN · <ENGINE>`:

- **MyMemory Fallback:** *"Fallback provider MyMemory was used; verify output carefully."*
- **Identical Output:** Output matches source text even though source and target languages differ (ignored for single words, numbers, URLs, emails, and brand/tech tokens).
- **Non-Latin Script Check:** Output is ASCII-only when the target language typically uses a non-Latin script (for example, Hindi, Japanese, Arabic, Russian), unless the text is purely brand/tech/URL/number tokens.
- **Glossary Warning:** One or more `__BABEL_TERM_N__` placeholders were lost or altered by machine translation.

See [Glossary & Quality Guard](glossary-and-quality.md) for details.

---

## 9. Subtitles (`.srt` / `.vtt`) & Media Upload

1. Click **Media** (`#media-upload-btn`) and select a `.srt` or `.vtt` file.
2. Babel Translate parses the cues, populates `#source-text` with the cue text, and translates each cue sequentially while keeping timestamps, cue IDs, and WebVTT cue settings intact.
3. Click **Export SRT/VTT** (`#export-subtitles-btn`, visible while a subtitle document is active) to download `<original-name>.<target-lang>.<ext>`.
4. If you upload an `audio/*` or `video/*` file instead, an inline HTML5 `<audio>` or `<video>` player opens in `#media-preview` so you can manually type or paste a transcript into `#source-text`.

See [Subtitles](subtitles.md) for format details and limitations.

---

## 10. Voice Features

- **Voice Input (`#mic-btn`):** Uses the browser's `SpeechRecognition` API to dictate into `#source-text` and trigger translation. If `Auto-Detect` is selected, it uses your browser locale (`navigator.language || "en-US"`) and displays a warning.
- **Text-to-Speech (`#speak-btn`):** Uses `window.speechSynthesis` to read `#target-text` aloud using the selected `#target-lang`.

See [Voice Features](voice-features.md) for browser compatibility, permissions, and hardware caveats.

---

## 11. Keyboard Shortcuts

- **`Ctrl+K` (or `Cmd+K` on macOS):** Toggles the **Language Palette** modal (`#lang-palette`). You can also click the **Language Palette** button (`#palette-trigger`) in the top bar.
- Inside the Language Palette:
  - Type in `#palette-search` to filter by English name, native name, or ISO/BCP-47 code.
  - Click **Source** (`#palette-mode-source`) or **Target** (`#palette-mode-target`) to choose which dropdown to update.
  - **`ArrowDown` / `ArrowUp`:** Move through the filtered language list (wraps at the top and bottom).
  - **`Enter`:** Select the highlighted language (or the first match if none is highlighted), close the palette, and translate.
  - **`Escape`:** Close the palette without changing the selection.
- **Focus Indicators:** All interactive controls use `:focus-visible` `2px solid` cyan outlines for keyboard navigation.

---

## 12. Mobile Usage

On screens `768px` wide or narrower (`@media (max-width: 768px)` in `styles.css`):

- The two-column translator grid stacks vertically with `min-width: 0; max-width: 100%` on panes, headers, footers, and `<select>` elements to prevent horizontal overflow.
- Top bar, pane headers, pane footers, and history items wrap cleanly.
- If your OS/browser has **Reduce Motion** enabled (`@media (prefers-reduced-motion: reduce)`), animations, transitions, and swap-button rotation are disabled.
