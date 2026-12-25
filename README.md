# Babel Translate (v1.3.1)

A fast, zero-dependency client-side translation web application supporting 100+ world languages, placeholder-protected glossary terminology, chunked long-document translation, timestamp-preserving SRT/VTT subtitles, Web Speech API voice/TTS, and `localStorage` history.

## Privacy Notice
Text entered for translation is transmitted directly from your browser to third-party translation APIs (Google Translate GTX and MyMemory). Do not enter confidential or sensitive data.

## Translation Providers & Fallback Behavior
- **Primary Provider (Google Translate GTX)**: Handles `Auto-Detect` and all supported language pairs, including chunked long documents.
- **Automatic Fallback (MyMemory)**: Used automatically when Google Translate GTX fails or is unavailable for explicit source-to-target language pairs (MyMemory does not support `Auto-Detect`).
- **Offline Phrasebook Fallback**: When both network providers are unavailable, a built-in offline phrasebook handles common greetings and phrases; otherwise, an explicit unavailable/error status is shown without fabricating translations.

## Features
- **100+ World Languages + Auto-Detect**: ISO-639-1 / BCP-47 language support with native names and `Auto-Detect` source mode (with explicit guards on language swap, voice input, and MyMemory).
- **Resilient Translation Engine**: `AbortController` request timeouts, bounded retries for transient errors, out-of-order response cancellation, and MyMemory `responseStatus === 200` verification.
- **Placeholder Glossary Preservation**: Pre-translation masking (`__BABEL_TERM_*__`) and post-translation restoration so protected/preferred terms survive machine translation intact.
- **Long Document Chunking**: Warns on inputs exceeding `5,000` characters and translates in sentence/line-aware chunks without silent truncation.
- **Timestamp-Preserving SRT/VTT Subtitles**: Parses `.srt` and `.vtt` cues, translates cue text, and exports valid subtitles with original cue IDs, timestamps, and settings intact.
- **Web Speech API & History**: Voice input (`#mic-btn`), TTS (`#speak-btn`), XSS-safe history & glossary rendering, and JSON history export.

## Usage
```bash
npx serve .
```

## Testing
```bash
node --check app.js
node --test tests/smoke.test.mjs
```

## License
MIT — see [LICENSE](LICENSE) for details.
