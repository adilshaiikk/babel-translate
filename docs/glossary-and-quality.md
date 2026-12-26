# Glossary & Quality Guard

Babel Translate includes two safeguards to keep terminology intact and surface suspicious machine-translation responses: **placeholder-based glossary protection** and the **conservative quality guard** (`validateTranslationQuality`).

---

## Glossary Configuration

- **Storage:** Saved in browser `localStorage` under the key `babel_translate_glossary_v1` as a JSON array of `{ source, target }` objects (maximum `100` entries).
- **Example Entry Format:**
  ```json
  [
    { "source": "NovaCLI", "target": "NovaCLI" },
    { "source": "fast", "target": "veloz" }
  ]
  ```
- **Adding & Removing:**
  - Leave **Preferred term (optional)** blank to protect the source term as-is (`target` defaults to `source`).
  - Adding a term with the same `source` (case-insensitive) replaces the existing entry and places it at the top of `#glossary-list`.
  - `loadGlossary()` filters out malformed or non-object entries (such as `null` or arrays).
  - Rendered HTML is escaped via `escapeHtml()` in `formatGlossaryItemHtml()`.

---

## Placeholder Protection (`__BABEL_TERM_N__`)

Before text is sent to a translation provider, `protectWithGlossary(text, glossary)` masks matching terms:

1. **Longest-First Sorting:** Glossary entries are sorted by `source.length` descending so longer phrases match before shorter sub-terms.
2. **Unicode Word Boundaries:** Terms starting or ending with letters/numbers/underscores use Unicode lookbehind/lookahead boundaries (`(?<![\p{L}\p{N}_])` and `(?![\p{L}\p{N}_])`) so partial words are not accidentally replaced.
3. **Single-Pass Replacement:** A combined case-insensitive Unicode regex (`giu`) replaces matches in one pass with `__BABEL_TERM_0__`, `__BABEL_TERM_1__`, etc.
4. **User Literal Protection:** Any literal `__BABEL_TERM_N__` already present in the user's input is also captured and marked `isUserPlaceholder: true` so it is not overwritten or flagged as a missing glossary term.
5. **Chunk Boundary Safety:** `chunkText()` checks natural split points so it never splits inside a `__BABEL_TERM_N__` placeholder.
6. **Post-Translation Restoration:** `restoreGlossaryWithReport(translatedText, tokens)` matches `_{1,2}\s*BABEL_TERM_N\s*_{1,2}` case-insensitively (tolerating spaces or dropped underscores added by machine translation) and substitutes `token.target`.

---

## `glossaryWarnings`

If a non-user placeholder (`!token.isUserPlaceholder`) cannot be found in the translated output after restoration, `restoreGlossaryWithReport` records it in `missingTokens`, and `translate()` returns its placeholder name(s) in `glossaryWarnings`.

When `glossaryWarnings.length > 0`:
- `#translation-status` displays `WARN · <ENGINE>` (or `WARN · SUBTITLES` for subtitle files).
- `#status-banner` switches to `status-warn` and appends:
  `Glossary warning: <count> protected term placeholder(s) lost or corrupted (__BABEL_TERM_0__, ...)`

---

## Quality Guard (`ACCEPT` / `WARN` / `REJECT`)

`validateTranslationQuality(source, translated, sourceLang, targetLang, provider)` returns `{ outcome, reasons }`:

### `REJECT`
Triggered only when output is clearly unusable or an error payload:
- Empty or whitespace-only string
- Replacement/control characters only (`\uFFFD`, `\u0000`–`\u001F`, `\u007F`)
- MyMemory warning/error strings (`MYMEMORY WARNING:...`, `QUERY LENGTH LIMIT EXCEEDED...`)
- JavaScript `[object ...]` coercion strings (when the source was not `[object ...]`)
- HTML error pages (`<!doctype html...` or `<html...`)

When `REJECT` occurs, `#translation-status` becomes `REJECTED` and **existing `#source-text` and `#target-text` are preserved**.

### `WARN`
Output is displayed, but `#status-banner` highlights the warning and `#translation-status` shows `WARN · <ENGINE>`:
1. **MyMemory Fallback:** Always warns when `provider` matches `/mymemory/i`:
   `"Fallback provider MyMemory was used; verify output carefully."`
2. **Identical-Output Warning:** When `sourceLang !== targetLang`, `translated.trim() === source.trim()`, the source has at least `2` non-numeric/non-URL words (`countNonNumericNonUrlWords >= 2`), and the text is not purely brand names, numbers, URLs, emails, or technical tokens (`!isPurelyBrandNumberUrlOrTechTokens`).
3. **Non-Latin Script ASCII-Only Warning:** When the target language is in `NON_LATIN_TARGET_LANGS` (such as `hi`, `ja`, `ko`, `zh`, `ar`, `ru`, `te`, `th`, etc.) and the output is strictly ASCII (`^[\x00-\x7F]+$`), unless the output consists purely of brand/tech/URL/number tokens.

### `ACCEPT`
Returned when no `REJECT` or `WARN` conditions match. Valid short translations, CJK/non-Latin scripts, emoji, numbers, URLs, and brand/technical terms pass as `ACCEPT` without false rejection.

---

## Honest Interpretation Caveats

- **Surface Heuristics Only:** `validateTranslationQuality` checks structure, known provider error strings, script ranges, and exact source-output equality. It **cannot** evaluate semantic accuracy, grammar, tone, or context.
- **Accept ≠ Guaranteed Correctness:** An `ACCEPT` verdict means the response passed structural checks, not that the translation is human-verified.
- **Review `WARN` Outputs:** Treat `WARN` banners as a prompt to inspect the translation, especially when MyMemory fallback was used or a glossary placeholder was lost.
