# Translation Providers & Fallback Architecture

Babel Translate is a 100% client-side application. Translation requests are sent directly from your browser to external public endpoints, with an automatic fallback chain and bounded retries.

---

## Provider Chain

### 1. Google Translate GTX (Primary)

- **Endpoint:** `https://translate.googleapis.com/translate_a/single?client=gtx&sl=<src>&tl=<tgt>&dt=t&q=<chunk>`
- **Capabilities:** Supports `Auto-Detect` (`sl=auto`) and all **109** languages in `LANGUAGES`.
- **Chunk Budget:** `GOOGLE_CHUNK_SIZE = 1500` URI-encoded bytes per request (`encodeURIComponent(chunk).length <= 1500`).
- **Response Parsing:** Concatenates `gData[0].map(part => part[0])` and reads `gData[2]` as `detectedLang` when available.

### 2. MyMemory (Automatic Fallback)

- **Endpoint:** `https://api.mymemory.translated.net/get?q=<chunk>&langpair=<src>|<tgt>`
- **When Used:** Automatically triggered when Google Translate GTX fails (network error, HTTP error, timeout, or `REJECT` quality verdict) **and** `#source-lang` is not `auto`.
- **Auto-Detect Guard:** MyMemory does **not** support `Auto-Detect`. When `src === "auto"`, MyMemory is skipped entirely and the user is instructed to select a specific source language.
- **Chunk Budget:** `MYMEMORY_CHUNK_SIZE = 450` URI-encoded bytes per request.
- **Response Validation:** Checks `res.ok`, `Number(data.responseStatus) === 200`, and non-empty `data.responseData.translatedText`. Non-200 `responseStatus` values inside an HTTP `200` JSON body (for example, `429` quota warnings) are rejected.
- **Quality Warning:** Every accepted MyMemory translation automatically receives a `WARN` quality verdict: `"Fallback provider MyMemory was used; verify output carefully."`

### 3. Offline Phrasebook (Last-Resort Fallback)

- **When Used:** Only when both Google Translate GTX and MyMemory fail (and `src !== "auto"`).
- **Coverage:** Exact case-insensitive match for 6 phrases (`hello`, `thank you`, `goodbye`, `please`, `yes`, `no`) across 6 English-to-target pairs:
  - `en|es`, `en|fr`, `en|de`, `en|it`, `en|pt`, `en|ja`
- **Status:** Sets `#translation-status` to `PHRASEBOOK` and `#provider-badge` to `PROVIDER: OFFLINE PHRASEBOOK` with an amber warning banner.
- **No Fabricated Output:** If no phrasebook match exists, Babel Translate does **not** echo the source text or invent a translation; it reports `UNAVAILABLE` (or `PARTIAL` if earlier chunks succeeded).

---

## Automatic Fallback Flow

```text
translate({ text, src, tgt, glossary })
  ├─ Empty text ───────────────────────────► status: "empty"
  ├─ src === tgt ──────────────────────────► status: "identical" (PROVIDER: NONE)
  └─ Mask glossary (__BABEL_TERM_N__)
       │
       ▼
  [1] Google Translate GTX (chunks <= 1500 encoded bytes)
       ├─ Success & quality != REJECT ─────► Restore glossary ─► DONE / WARN
       └─ Error or REJECT
            ├─ src === "auto" ─────────────► Skip MyMemory ─► REJECTED / PARTIAL / UNAVAILABLE
            └─ src !== "auto"
                 │
                 ▼
            [2] MyMemory (chunks <= 450 encoded bytes)
                 ├─ Success & quality != REJECT ─► Restore glossary ─► WARN · MYMEMORY
                 └─ Error or REJECT
                      │
                      ▼
                 [3] Offline Phrasebook (if not REJECT from MyMemory)
                      ├─ Exact match ──────► PHRASEBOOK
                      └─ No match ─────────► REJECTED / PARTIAL / UNAVAILABLE
```

---

## Retries, Timeouts, and `AbortController`

`fetchWithTimeoutAndRetry` wraps every provider HTTP call with the following defaults in `createTranslator`:

- **Per-Attempt Timeout:** `timeoutMs = 8000` (8 seconds) enforced by an internal `AbortController`. If a single attempt times out, it is treated as a `TimeoutError` and retried if attempts remain.
- **Bounded Retries:** `maxRetries = 2` (up to `3` total attempts per chunk).
- **Retry Conditions:**
  - HTTP `429` (Too Many Requests) or HTTP `500`–`599` (server errors)
  - Network errors or per-attempt timeouts
  - Non-transient HTTP `4xx` errors (other than `429`) are **not** retried.
- **Backoff & `Retry-After`:** Honors numeric or HTTP-date `Retry-After` response headers (capped at `10,000ms`). Otherwise uses linear backoff: `retryDelayMs * (attempt + 1)` with `retryDelayMs = 250` (`250ms`, then `500ms`).
- **Stale-Response Cancellation:** Each call to `translator.translate()` increments `latestRequestId` and aborts the previous `activeController`. Aborted requests return `{ status: "aborted", aborted: true }` and never update the DOM.
- **In-Memory Session Cache:** `tmCache` (`Map`) caches successful chunk responses by `provider:src:tgt:chunk` within the current page session.

---

## Network Requirements

- Active internet access is required for Google Translate GTX and MyMemory.
- The Content Security Policy in `index.html` restricts `connect-src` to:
  - `'self'`
  - `https://translate.googleapis.com`
  - `https://api.mymemory.translated.net`
- Corporate proxies, ad blockers, or strict firewalls that block either domain will trigger fallback or `UNAVAILABLE`.

---

## Error Handling & Target Preservation

- **`REJECT` (Quality Guard Failure):** If a provider returns empty/whitespace text, HTML, `[object Object]`, or a MyMemory error payload, `#translation-status` becomes `REJECTED` and **existing `#source-text` and `#target-text` are preserved** rather than overwritten.
- **`PARTIAL`:** If a multi-chunk document fails partway through (and wasn't rejected by the quality guard), completed chunks are restored with the glossary and shown with status `PARTIAL`.
- **`UNAVAILABLE`:** When all applicable providers fail without partial output, `#target-text` is cleared and `#status-msg` explains why (for example, that MyMemory does not support `Auto-Detect`).

---

## Availability & Third-Party Privacy Implications

- Both Google Translate GTX and MyMemory are unauthenticated public endpoints. Rate limits, temporary blocks (`429`/`403`), or upstream outages can occur at any time.
- **Privacy:** Because requests go directly from your browser to Google and MyMemory servers, **do not submit confidential, personal, proprietary, or regulated data**.
- Translation history (`babel_translate_history_v1`) and glossary terms (`babel_translate_glossary_v1`) are stored locally in your browser's `localStorage` and are never uploaded to a Babel Translate backend.
