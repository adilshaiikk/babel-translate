# Subtitle Translation (`.srt` & `.vtt`)

Babel Translate supports client-side translation of SubRip (`.srt`) and WebVTT (`.vtt`) subtitle files while preserving cue IDs, timestamps, and WebVTT cue settings.

---

## Parsing `.srt` and `.vtt` Files

When you upload a `.srt` or `.vtt` file via **Media** (`#media-upload-btn`), `parseSubtitles(raw, formatHint)` processes the file as follows:

- Strips any leading UTF-8 BOM (`\uFEFF`), normalizes `\r\n` and `\r` line endings to `\n`, and trims leading/trailing blank lines.
- Detects WebVTT if `formatHint` is `"vtt"` or the first non-empty line starts with `WEBVTT`.
- Preserves the `WEBVTT` header block (including optional metadata lines in the first block) and skips WebVTT `NOTE` and `STYLE` blocks.
- Matches timestamp lines with `TIMESTAMP_LINE_RE`:
  - Supports `HH:MM:SS,mmm`, `HH:MM:SS.mmm`, `HHH:MM:SS.mmm`, and `MM:SS.mmm`
  - Captures optional trailing WebVTT cue settings (for example, `align:start position:0%`)
- Handles both blank-line-separated cues and tight consecutive cues without blank separator lines.
- Throws `"No valid subtitle cues found"` if zero cues are parsed, setting `#translation-status` to `INVALID SUBTITLES`.

---

## Cue Batching & Translation Flow

`translateSubtitlesDoc()` translates the parsed cues sequentially:

1. Sets `#translation-status` to `TRANSLATING` and `#provider-badge` to `PROVIDER: PENDING`.
2. Iterates through `docSnapshot.cues` from index `0` to `cues.length - 1`.
3. Calls `translator.translate({ text: cue.text, src, tgt, glossary })` for each cue, applying glossary placeholder protection (`__BABEL_TERM_N__`) and chunking if needed.
4. Tracks `activeSubtitleRunId` so changing languages, clearing, or editing `#source-text` cancels any in-progress subtitle run cleanly.
5. Collects all providers used (`enginesUsed`) and any per-cue warnings (`cueWarnings`).

---

## Timestamp Preservation & Export

Once all cues finish:

- `exportSubtitles(parsedDoc, translatedCueTexts)` reconstructs the `.srt` or `.vtt` file:
  - Keeps the original `WEBVTT` header for `.vtt` files.
  - Preserves each cue's original `id` (or assigns `1`-based sequential numbers for `.srt` cues without an ID).
  - Re-emits the exact original `start --> end` timestamps and any `settings`.
  - Replaces only the cue text with the translated cue text.
- `#target-text` displays the full reconstructed `.srt` / `.vtt` output.
- `#export-subtitles-btn` becomes visible; clicking it downloads `<base-filename>.<target-lang>.<ext>` (for example, `captions.es.vtt`).

---

## Warning & Error Behavior

- **`SUBTITLES READY`:** All cues translated with `ACCEPT` and no glossary warnings.
- **`WARN · SUBTITLES`:** Set (with `status-warn` banner) if any cue:
  - Triggered a quality guard `WARN` (such as MyMemory fallback or identical output),
  - Returned `status: "partial"`, or
  - Reported `glossaryWarnings` (lost or corrupted `__BABEL_TERM_N__` placeholders).
- **`REJECTED`:** If any cue is `REJECT`ed by the quality guard, subtitle translation stops immediately, `#translation-status` becomes `REJECTED`, and `#target-text` is preserved.
- **`UNAVAILABLE`:** If any cue fails with `unavailable`, `#target-text` is cleared and `#status-msg` displays the provider error.

---

## Limitations

- **Per-Cue Sequential Translation:** Cues are translated one at a time without surrounding cues as context, which can affect pronouns or split sentences across cue boundaries.
- **No `NOTE` / `STYLE` Re-Emission:** WebVTT `NOTE` and `STYLE` blocks are skipped during parsing and are not included in the exported `.vtt` file.
- **Manual Editing Exits Subtitle Mode:** Typing directly in `#source-text` clears the active subtitle document (`activeSubtitleDoc = null`) and hides `#export-subtitles-btn`.
- **Audio/Video Files Are Preview-Only:** Uploading `audio/*` or `video/*` files opens an HTML5 player for manual transcription in `#source-text`; it does not generate `.srt`/`.vtt` subtitles automatically.
