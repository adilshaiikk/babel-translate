# Architecture

Babel Translate (`v1.3.1`) is a static, zero-dependency web application consisting of three core files: `index.html`, `app.js`, and `styles.css`.

---

## File Layout

| Path | Purpose |
| :--- | :--- |
| `index.html` | Semantic HTML5 layout, CSP `<meta>` tag, Google Fonts links, privacy notice, status banner, source/target panes, glossary panel, history panel, and `Ctrl+K` Language Palette modal. |
| `app.js` | Translation engine (`createTranslator`), chunking (`chunkText`), glossary masking/restoration (`protectWithGlossary`, `restoreGlossaryWithReport`), subtitle parser/exporter (`parseSubtitles`, `exportSubtitles`), quality guard (`validateTranslationQuality`), DOM wiring, and CommonJS exports (`module.exports`) for Node.js tests. |
| `styles.css` | Glassmorphism styling, ambient background, status banner states (`.status-ok`, `.status-warn`, `.status-error`), `:focus-visible` outlines, `@media (max-width: 768px)` responsive rules, and `@media (prefers-reduced-motion: reduce)`. |
| `tests/smoke.test.mjs` | Unit and DOM-wiring tests using `node:test`, `node:assert/strict`, and `node:vm`. |
| `tests/docs.test.mjs` | Automated documentation QA checks for links, images, and JSON examples. |

---

## Content Security Policy (CSP)

`index.html` enforces a strict `<meta http-equiv="Content-Security-Policy">` policy:

- `default-src 'self'`
- `script-src 'self'` (no inline scripts)
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `img-src 'self' data: blob:`
- `media-src 'self' blob:` (for local `URL.createObjectURL` audio/video previews)
- `connect-src 'self' https://translate.googleapis.com https://api.mymemory.translated.net`

---

## Client-Side State & `localStorage`

- **Translation History (`babel_translate_history_v1`):**
  - Stores up to `MAX_HISTORY = 25` entries (`{ src, tgt, source, target, engine, ts }`).
  - Deduplicates consecutive identical `(source, tgt)` pairs.
  - Exportable as `babel-translate-history.json` (`#export-history-btn`).
  - Example history JSON item:
    ```json
    {
      "src": "en",
      "tgt": "es",
      "source": "Hello",
      "target": "Hola",
      "engine": "Google GTX",
      "ts": 1700000000000
    }
    ```
- **Glossary (`babel_translate_glossary_v1`):**
  - Stores up to `100` entries (`{ source, target }`).
- **XSS Protection:** `renderGlossary()`, `renderHistory()`, and `renderPaletteList()` escape all dynamic strings with `escapeHtml()` before setting `innerHTML`.
- **In-Memory Session Cache:** `createTranslator()` maintains a per-session `tmCache` (`Map`) keyed by `provider:src:tgt:chunk`.

---

## Dual Browser / Node.js Export Pattern

In `app.js`, DOM listeners are registered only when `typeof document !== "undefined"`, while pure functions and factories are exported when `typeof module !== "undefined" && module.exports`:

- `LANGUAGES`, `LONG_DOC_WARNING_CHARS`
- `escapeHtml`, `formatGlossaryItemHtml`, `formatHistoryItemHtml`
- `loadGlossary`, `saveGlossary`, `protectWithGlossary`, `restoreGlossary`, `applyGlossary`
- `canSwapLanguages`, `resolveVoiceInputLang`, `offlineFallback`
- `chunkText`, `parseSubtitles`, `exportSubtitles`
- `fetchWithTimeoutAndRetry`, `validateTranslationQuality`, `createTranslator`

This allows `tests/smoke.test.mjs` to test both pure functions directly and full DOM wiring inside `vm.runInNewContext`.
