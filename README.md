# Babel Translate

A fast, zero-dependency client-side translation web application supporting 100+ world languages, real-time translation, voice input, text-to-speech, and local translation history.

## Features

- **100+ World Languages**: Full ISO-639-1 / BCP-47 language support with native script names.
- **Real-Time Translation**: Powered by the MyMemory Translation API with debounced input and graceful offline fallback.
- **Web Speech API**: Built-in voice input (`#mic-btn`) and text-to-speech (`#speak-btn`).
- **Quick Actions**: One-click language/text swap (`#swap-btn`) and clipboard copy (`#copy-btn`).
- **Translation History**: Persists recent translations in `localStorage` (`#history-list`) for instant recall.

## Usage

Open `index.html` in any modern web browser, or serve the directory locally:

```bash
npx serve .
```

## License

MIT — see [LICENSE](LICENSE) for details.
