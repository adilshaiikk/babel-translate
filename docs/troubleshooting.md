# Troubleshooting

## Provider & Network Issues

### `UNAVAILABLE`: "MyMemory does not support Auto-Detect"
- **Cause:** Google Translate GTX failed (for example, network error, `429` rate limit, or timeout) while `#source-lang` was set to `Auto-Detect`.
- **Fix:** Select a specific source language in `#source-lang` (or via `Ctrl+K`) so Babel Translate can fall back to MyMemory or the Offline Phrasebook.

### `UNAVAILABLE`: Both Google GTX and MyMemory Failed
- **Cause:** No internet connection, corporate proxy/firewall blocking `translate.googleapis.com` or `api.mymemory.translated.net`, or upstream rate limits (`429`).
- **Fix:** Check network connectivity and browser DevTools Network tab. Retry after a short pause if rate-limited.

### `PARTIAL`: Only Part of a Long Document Translated
- **Cause:** A later chunk failed after earlier chunks succeeded.
- **Fix:** Copy the partial output if needed, or retry with a shorter selection.

---

## Quality Guard & Glossary Issues

### `WARN · <ENGINE>`: "Output is identical to source text..."
- **Cause:** The provider returned the exact same string as the source text across differing languages (see `docs/images/glossary-warning.png`).
- **Fix:** Check for typos or gibberish in the source text, or switch source/target languages if the wrong language was selected.

### `WARN · <ENGINE>`: "Target language (...) typically uses non-Latin script, but output is ASCII-only."
- **Cause:** The target language expects a non-Latin script (such as Hindi, Japanese, Arabic, or Russian), but the response only contained ASCII characters.
- **Fix:** Verify the output manually or retry the translation.

### `REJECTED` Status (Target Text Unchanged)
- **Cause:** The provider returned an empty string, HTML error page, `[object ...]`, or a MyMemory warning/error payload. Babel Translate preserves your existing `#source-text` and `#target-text` instead of overwriting them with corrupt output.
- **Fix:** Wait a moment and retry, or switch to an explicit source language if `Auto-Detect` was active.

### Glossary Warning (`__BABEL_TERM_N__` Lost or Corrupted)
- **Cause:** Machine translation altered or dropped a `__BABEL_TERM_N__` placeholder.
- **Fix:** Inspect `#target-text` and manually re-insert the protected term, or rephrase the surrounding sentence so the term sits cleanly on word boundaries.

---

## Subtitle Issues

### `INVALID SUBTITLES`: "No valid subtitle cues found"
- **Cause:** The uploaded `.srt` or `.vtt` file had no lines matching `HH:MM:SS,mmm --> HH:MM:SS,mmm` (or `MM:SS.mmm`).
- **Fix:** Verify the file uses standard `.srt` or `.vtt` timestamp formatting and is saved as UTF-8 text.

### `Export SRT/VTT` Button Disappeared
- **Cause:** Editing `#source-text` manually or clicking a history item exits subtitle mode (`activeSubtitleDoc = null`).
- **Fix:** Re-upload the `.srt` or `.vtt` file to re-enter subtitle mode.

---

## Voice & TTS Issues

### Voice Button (`#mic-btn`) Disabled
- **Cause:** Your browser does not implement `SpeechRecognition` or `webkitSpeechRecognition`.
- **Fix:** Use a browser with Web Speech API support (for example, Chromium-based desktop browsers) or type/paste text directly.

### "Voice input blocked" or "No microphone detected"
- **Cause:** Browser microphone permission was denied, no audio input device is connected, or the page is not served over `https://` / `localhost`.
- **Fix:** Allow microphone access in browser site settings, verify your OS audio input device, and ensure you are on `https://` or `localhost`.

### Speak Button (`#speak-btn`) Produces No Audio
- **Cause:** Your OS/browser may lack a TTS voice pack for the selected `#target-lang`, or system audio is muted.
- **Fix:** Check system volume and installed OS speech voices.
