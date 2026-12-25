# Changelog

All notable changes to this project will be documented in this file.

## [1.3.1] - 2026-12-25

### Added
- Added a conservative translation quality guard (`validateTranslationQuality`) returning `ACCEPT`, `WARN`, or `REJECT` verdicts without false-rejecting valid short translations, CJK/non-Latin scripts, emoji, numbers, or brand/technical terms.
- Added provider and translation status UI badges (`#provider-badge`, `#translation-status`) alongside `#status-banner` updates for `READY`, `TRANSLATING`, `DONE`, `WARNING`, `PARTIAL`, and `REJECTED` / `ERROR` states.

### Changed / Fixed
- Surfaced explicit warnings when falling back to MyMemory (`"Fallback provider MyMemory was used; verify output carefully."`) and on suspicious outputs (unchanged prose, ASCII-only output for non-Latin targets, or MyMemory placeholder/error text).
- Hardened quality-guard handling for brand/technical tokens, partial chunked/subtitle translations (`PARTIAL` status and per-cue warnings), and malformed subtitle parse errors.
- Preserved `#source-text` and `#target-text` when a primary provider `REJECT`s and fallback is unavailable, across normal, long-text, and subtitle translations.
- Expanded `tests/smoke.test.mjs` with quality-guard unit tests and DOM wiring tests covering provider badges, status banner states, partial subtitles, and target preservation.

## [1.3.0] - 2026-12-24

### Fixed (P0)
- Escaped all HTML-interpolated fields in `renderGlossary()` and `renderHistory()` (`formatGlossaryItemHtml`, `formatHistoryItemHtml`, `escapeHtml`) to prevent stored XSS.
- Removed duplicate `#media-*` IDs (`media-preview`, `media-file-name`, `media-clear-btn`, `media-player-wrap`) from `#target-pane` in `index.html`.
- Restored `<option value="auto">Auto-Detect</option>` in `populateLanguages()` with explicit guards on `#swap-btn`, `#mic-btn`, and MyMemory (MyMemory is skipped when `auto` is selected).
- Verified `data.responseStatus === 200` on MyMemory responses before accepting translated text.
- Removed invented `"High confidence"` / `"Standard confidence"` / `"Low confidence"` labels and removed `[Offline]` echo output; unavailable translations now show an explicit error/unavailable state in the dedicated status banner.
- Upgraded glossary preservation to placeholder-based pre-translation masking (`protectWithGlossary`) and post-translation restoration (`restoreGlossary`).
- Added an explicit third-party API privacy notice (`#privacy-notice`) and dedicated status banner (`#status-banner`).

### Added (P1)
- Added `AbortController` per-attempt request timeout, bounded retries on transient failures (`429`, `5xx`, network/timeout), and stale-response cancellation (`fetchWithTimeoutAndRetry`, `createTranslator`).
- Added `>5000`-character warning and sentence/line-aware chunked batching (`chunkText`) for long documents without silent truncation.
- Added timestamp-preserving `.srt` and `.vtt` subtitle parser (`parseSubtitles`), exporter (`exportSubtitles`), and `#export-subtitles-btn` UI control.
- Added behavioral unit tests in `tests/smoke.test.mjs`.

## [1.2.1] - 2026-12-24

### Fixed
- Replaced MyMemory as primary translation endpoint with Google Translate (`translate.googleapis.com/translate_a/single?client=gtx`) for accurate translations, falling back to MyMemory API and then offline phrasebook.
- Fixed mobile horizontal overflow in `styles.css` by enforcing `min-width: 0; max-width: 100%` on `.translator-grid`, `.translator-panel`, `.panel-header`, `.panel-footer`, `.pane`, `.pane-header`, `.pane-footer`, and `select`.

## [1.2.0] - 2026-12-24

### Added
- Responsive mobile breakpoints (`@media (max-width: 768px)`) in `styles.css` for `.app-shell`, `.topbar`, `.panel`, `.panel-header`, `.text-input`, `.panel-footer`, and `.history-item`.
- `@media (prefers-reduced-motion: reduce)` support in `styles.css` to disable animations, transitions, and swap rotation for users who prefer reduced motion.

## [1.1.0] - 2026-12-24

### Added
- Media upload (`#media-upload`) supporting `.txt`, `.md`, `.srt`, `.vtt`, `.json`, and `audio/*` / `video/*` files with subtitle/JSON text extraction and inline media preview + transcript input.

### Fixed
- Wired up the `Ctrl+K` Language Palette modal (`#lang-palette`, `#palette-trigger`, `#palette-search`, `#palette-list`, source/target mode toggle).
- Updated `#latency-badge` with actual translation request latency in milliseconds.
- Restored `READY` status when source text is cleared and added error handling around `SpeechRecognition.start()`.

## [1.0.0] - 2026-12-24

### Added
- 100+ world languages with ISO codes and native names in `#source-lang` and `#target-lang`.
- Real-time debounced translation via MyMemory public API with offline phrasebook fallback.
- Web Speech API text-to-speech (`#speak-btn`) and voice input (`#mic-btn`).
- Language/text swap (`#swap-btn`) and clipboard copy (`#copy-btn`).
- `localStorage`-backed translation history (`#history-list`).
