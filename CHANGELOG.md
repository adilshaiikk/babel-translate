# Changelog

All notable changes to this project will be documented in this file.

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
