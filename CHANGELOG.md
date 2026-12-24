# Changelog

All notable changes to this project will be documented in this file.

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
