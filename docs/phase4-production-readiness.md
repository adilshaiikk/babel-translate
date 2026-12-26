# Phase 4 Production Readiness Guide (Babel Translate)

> **Current Production Status:** Cloud identity is **not yet activated** on [`https://adilshaiikk.github.io/babel-translate/`](https://adilshaiikk.github.io/babel-translate/). Until `window.__NVM_IDENTITY_CONFIG__` (or matching `<meta>` tags) is provided in production, Babel Translate operates in **local-only mode** with zero Supabase network requests.
>
> **Budget Constraint:** Target hosting, CI, auth, storage, and email architecture is strictly **₹0/month** (free tiers only). Do not deploy secrets or `service_role` keys to GitHub Pages or this repository.

---

## 1. Unified Identity Architecture

Babel Translate shares the NVM Unified Identity backend alongside PromptBench and PromptBench Lite while staying strictly zero-dependency (`index.html`, `styles.css`, `identityClient.js`, `app.js`).

| Component | Details |
| :--- | :--- |
| **Client Module** | [`identityClient.js`](../identityClient.js) (41 KB, UMD browser + Node.js, zero dependencies) |
| **App Integration** | [`app.js`](../app.js) binds `window.NvmIdentity` after `DOMContentLoaded` and isolates all auth/sync errors from core translation |
| **Core Backend** | Shared Supabase project: Auth (GoTrue), PostgreSQL with RLS, Storage (`avatars` bucket), `delete-account` Edge Function |
| **Session Storage** | `sessionStorage` by default (`nvm_identity_session_v1`); `localStorage` only when **Keep me signed in on this device** is checked (`nvm_identity_remember_me_v1 = "1"`) |
| **Origin Isolation** | Browser storage is strictly origin-scoped (`https://adilshaiikk.github.io/babel-translate/`). Users share one account across all three NVM products without automatic cross-origin silent SSO |
| **Local-Only Fallback** | Without `supabaseUrl` + `supabaseAnonKey`, `isConfigured()` returns `false`, `#account-unconfigured-note` is shown, the header button reads `Local Mode`, and `restoreSession()` makes zero network calls |

### Static Payload Footprint (Zero Runtime Dependencies)

| File | Role |
| :--- | :--- |
| `index.html` | Semantic shell, CSP `<meta>` tag, Account modal, Privacy notice, Status banner (~22 KB) |
| `styles.css` | Glassmorphism theme, responsive mobile rules, `:focus-visible`, reduced motion (~20 KB) |
| `identityClient.js` | Unified Identity client (~42 KB) |
| `app.js` | Translation engine, glossary guard, subtitle parser, voice/TTS, identity UI (~100 KB) |
| `config.example.js` | Public config template (~1 KB; **not** loaded by `index.html`) |

---

## 2. Authentication Guide

Supported flows in `identityClient.js`:

1. **Email + Password Sign-In / Sign-Up:** Calls `/auth/v1/token?grant_type=password` and `/auth/v1/signup`. When email confirmation is enabled, `signUp()` returns `{ confirmationRequired: true }` and the UI reveals `#resend-confirm-btn`.
2. **OAuth PKCE (`S256`):** `getOAuthSignInUrl()` generates a 48-byte CSPRNG verifier stored in `sessionStorage` (`nvm_identity_pkce_verifier_v1`) and derives a `SHA-256` base64url challenge (`code_challenge_method=S256`).
3. **Callback Exchange & URL Scrubbing:** On boot, `restoreSession()` reads `?code=...`, immediately calls `history.replaceState` to scrub `code`, `state`, `error`, `error_description`, and `#access_token=`/`#refresh_token=` fragments from the URL, and exchanges the code via `/auth/v1/token?grant_type=pkce`.
4. **Token Auto-Refresh & Expiry Recovery:** `scheduleAutoRefresh()` schedules renewal 60 seconds prior to `expires_at`. `apiFetch(..., { auth: true })` retries once on HTTP `401` after refreshing. If refresh fails (HTTP `401 invalid_grant` or network error), `clearStoredSession()` clears local tokens, emits `EXPIRED`, and switches the UI cleanly to signed-out/local mode without crashing translation.
5. **Password Reset, Resend, Email & Password Updates:**
   - `resetPasswordForEmail()` → `/auth/v1/recover`
   - `resendConfirmation()` → `/auth/v1/resend` (`type: "signup"`)
   - `updatePassword()` / `updateEmail()` → `PUT /auth/v1/user`
   - HTTP `429` responses throw a retryable error (`err.status = 429`, `err.retryable = true`) with a user-facing wait message.
6. **Sign Out Scopes:**
   - **This Device (`local`):** Clears client session storage and calls `/auth/v1/logout?scope=local` (best-effort).
   - **Everywhere (`global`):** Clears client session storage and calls `/auth/v1/logout?scope=global`.

---

## 3. Supabase & GitHub Pages Setup

### Configuration Initialization Order & CSP Constraint

`index.html` enforces a strict Content Security Policy:

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: blob: https://*.supabase.co;
media-src 'self' blob:;
connect-src 'self' https://translate.googleapis.com https://api.mymemory.translated.net https://*.supabase.co;
```

> **Important (`script-src 'self'`):** Do **NOT** paste an inline `<script>window.__NVM_IDENTITY_CONFIG__ = ...</script>` block into `index.html` — browsers enforcing `script-src 'self'` will block inline scripts.

Use one of these two CSP-compliant options before activating production cloud sync:

1. **External same-origin file (recommended):** Copy [`config.example.js`](../config.example.js) to `config.js` with **only** your public `supabaseUrl` and `supabaseAnonKey`, then add `<script src="config.js" defer></script>` **before** `<script src="identityClient.js" defer></script>` in `index.html`.
2. **HTML Meta Tags:** Add `<meta name="nvm-supabase-url" content="https://YOUR_PROJECT_REF.supabase.co">` and `<meta name="nvm-supabase-anon-key" content="YOUR_PUBLIC_ANON_KEY">` in `<head>`. `readIdentityConfig()` checks `window.__NVM_IDENTITY_CONFIG__` first and falls back to those meta tags without overwriting an existing config object.

Keep `config.example.js` unreferenced in `index.html` at all times.

### GitHub Pages Relative Paths & Supabase Redirect URLs

- All local assets in `index.html` (`styles.css`, `identityClient.js`, `app.js`) use relative paths so the app works under the repository subpath `/babel-translate/`.
- Add the exact deployed URL to **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**:
  - Production: `https://adilshaiikk.github.io/babel-translate/`
  - Local dev (only while testing): `http://localhost:3000/`
- Set **Site URL** carefully if shared across products, and always explicitly pass `redirect_to` inside `getOAuthSignInUrl()`.
- **Never** add `service_role` keys, DB passwords, or SMTP credentials anywhere in this repository or GitHub Pages.

---

## 4. Database Schema (Shared Unified Identity)

Tables accessed by Babel Translate's `identityClient.js`:

| Table / Function / Bucket | Key Columns Used by Babel Translate | Purpose |
| :--- | :--- | :--- |
| `public.profiles` | `id`, `username`, `display_name`, `bio`, `avatar_path`, `updated_at` | Shared user profile (`avatar_url` mapped to `avatar_path` in client) |
| `public.user_preferences` | `user_id`, `babel_history_enabled`, `updated_at` | Cross-device history privacy toggle |
| `public.babel_glossary_terms` | `user_id`, `source_term`, `target_term`, `created_at` | Unique on `(user_id, source_term)` for idempotent upsert |
| `public.babel_translation_history` | `user_id`, `source_lang`, `target_lang`, `source_text`, `translated_text`, `engine`, `created_at` | Cloud translation log (blocked by RLS when `babel_history_enabled = false`) |
| `rpc.migrate_local_batch` | `p_product = 'babel-translate'`, `p_fingerprint`, `p_payload` | Transactional, idempotent local-to-cloud migration |
| Storage bucket `avatars` | `{user_id}/avatar.{png\|jpg\|webp}` | Private avatar storage; rendered via 1-hour signed URLs (`createAvatarSignedUrl`) |
| Edge Function `delete-account` | `POST /functions/v1/delete-account` `{ "confirm": true }` | Deletes `auth.users` row (cascading owned database rows) after client Storage cleanup |

---

## 5. Security Architecture

- **Strict CSP:** `script-src 'self'` eliminates inline script execution; `connect-src` allowlists only `'self'`, Google Translate GTX, MyMemory, and `https://*.supabase.co`.
- **XSS Escaping:** All glossary items, history rows, and command-palette entries pass through `escapeHtml()` before rendering.
- **Avatar Magic-Byte Validation:** `validateAvatarBytes()` checks PNG (`89 50 4E 47 0D 0A 1A 0A`), JPEG (`FF D8 FF`), and WebP (`RIFF....WEBP`) headers, enforces a `2 MiB` cap (`MAX_AVATAR_BYTES`), and rejects SVG (`image/svg+xml` or spoofed SVG payload) and empty files before upload.
- **No Tokens in URLs or Logs:** OAuth uses `S256` PKCE, callback parameters and hash tokens are scrubbed immediately via `history.replaceState`, and secrets/tokens are never logged.
- **Row-Level Security (RLS):** Every user-owned table isolates rows by `auth.uid() = user_id` (or `id = auth.uid()` for `profiles`). Client never assumes UI gating replaces server-side RLS.
- **Public Key Discipline:** Only Supabase `anon` / publishable keys belong in browser configuration. Automated repository secret scans verify zero `service_role`, JWT, or credential literals are committed.

---

## 6. Privacy Guide (Disabled History RLS & External MT Providers)

Babel Translate has **two distinct privacy boundaries** that users must understand:

### A. Third-Party Machine Translation Providers (External Browser Requests)

- Text submitted for translation is sent **directly from the user's browser** to:
  1. `https://translate.googleapis.com` (Google Translate GTX — primary)
  2. `https://api.mymemory.translated.net` (MyMemory — automatic fallback for explicit language pairs only; skipped for `Auto-Detect`)
- Translation requests are **NOT** private from those external providers and do **NOT** pass through Supabase.
- `#privacy-notice` is persistently displayed at the top of the UI warning users never to enter confidential, personal, or sensitive data.
- See [Providers & Fallback](providers.md) for retry, timeout, and offline phrasebook limits.

### B. Disabled Translation History Privacy (`babel_history_enabled = false`)

When the user unchecks **`Save translation history (local & cloud)`** (`#history-enabled-toggle`):

1. **Local Persistence Blocked:** `localStorage` sets `babel_translate_history_enabled_v1 = "false"` and stops writing new entries to `babel_translate_history_v1`.
2. **Client-Side Cloud Persistence Blocked:** `insertTranslationHistory()` immediately returns `{ skipped: true, reason: "history_disabled" }` without issuing a `POST` request.
3. **Server-Side RLS Enforcement:** Syncing `user_preferences.babel_history_enabled = false` ensures PostgreSQL RLS on `babel_translation_history` also rejects direct `INSERT` attempts even if a modified client bypasses UI checks.
4. **Migration Respects History Toggle:** When `historyEnabled === false`, local-to-cloud migration uploads glossary terms only (`history: []`) and displays a notice that translation history was skipped.
5. **Translation Remains Functional:** Users can continue translating text, subtitles, and glossary-protected content normally while history is disabled.

---

## 7. Data Migration (Consent-Based)

Local browser keys tracked by `app.js`:

- `babel_translate_glossary_v1` (up to 100 entries)
- `babel_translate_history_v1` (up to 25 entries)
- `babel_translate_history_enabled_v1` (`"true"` / `"false"`)
- `babel_translate_cloud_migrated_v1` (set to `"1"` only after server-verified migration)

Migration UX & safety rules:

1. **Explicit Consent Required:** `#account-migration-section` displays exact counts of eligible glossary terms and history items (showing `0` history items if history saving is disabled) and keeps `#migrate-start-btn` **disabled** until `#migrate-consent-checkbox` is explicitly checked.
2. **Server-Verified RPC:** Clicking `Migrate Local Data to Cloud` calls `migrate_local_batch('babel-translate', fingerprint, payload)`.
3. **Failure Preservation:** If the RPC returns HTTP error, network failure, or `{ "ok": false }`, `babel_translate_cloud_migrated_v1` is **not** set, local `localStorage` data is **preserved untouched**, and the button label updates to `Retry Migration`.

---

## 8. Data Export

Users can export data via two controls:

- **History Panel (`#export-history-btn`):** Downloads `babel-translate-history.json` (local history array only).
- **Account Modal (`#account-export-btn`):** Downloads `babel-translate-account-export.json` containing timestamp, product ID, user ID/email, cloud profile (if signed in), `historyEnabled`, glossary, and local history. If fetching the cloud profile fails, local data is still exported with a `profileWarning` field and an error banner informs the user.

Example export structure (synthetic placeholder data):

```json
{
  "exportedAt": "2026-12-26T00:00:00.000Z",
  "product": "babel-translate",
  "user": {
    "id": "00000000-0000-0000-0000-000000000000",
    "email": "user@example.com"
  },
  "profile": {
    "username": "sample-user",
    "display_name": "Sample User"
  },
  "historyEnabled": true,
  "glossary": [
    {
      "source": "Aether OS",
      "target": "Aether OS"
    }
  ],
  "history": [
    {
      "src": "en",
      "tgt": "es",
      "source": "Hello",
      "target": "Hola",
      "engine": "Google GTX",
      "ts": 1700000000000
    }
  ]
}
```

Both exporters defer object URL revocation with `setTimeout(() => URL.revokeObjectURL(url), 1000)` to avoid cancelling downloads in browsers.

---

## 9. Account Deletion

Triggering **Delete Account** (`#account-delete-btn`) performs:

1. Explicit `window.confirm` disclosure covering permanent deletion of account, profile, avatar, and cloud data across **all three NVM products**, while noting that local browser data is unaffected and external backups may retain deleted records until rotated.
2. **Storage Cleanup First:** `deleteAvatar("", uid)` lists and deletes all files under `avatars/{uid}/` via the Supabase Storage API and clears `profiles.avatar_path`. If Storage deletion returns non-404 error, it throws a retryable error (`err.retryable = true`, `err.stage = "storage_cleanup"`) **before** deleting `auth.users`, preventing orphaned files.
3. **Edge Function Call:** `POST /functions/v1/delete-account` with `{ "confirm": true }` removes `auth.users` and cascades owned rows. If the Edge Function returns `5xx` or network failure, local session remains active so the user can retry.
4. On success, local session storage is cleared and `SIGNED_OUT` is emitted.

---

## 10. Backup & Restore

At **₹0/month**, Supabase Free does not guarantee automated point-in-time recovery (PITR). Maintain off-platform logical backups:

- Store backup scripts outside the public GitHub Pages repo (operator workstation or private ops repo).
- Never embed database passwords or `service_role` keys inside scripts; read them from runtime environment variables (`PGPASSWORD` / connection string prompt).
- Run periodic `pg_dump` exports (schema + data), compute SHA-256 checksums, and store encrypted archives off-device.
- Test restoration periodically against a **disposable** local PostgreSQL or staging database before trusting a backup.
- Local browser users can back up their own data anytime via **Export JSON** (`#export-history-btn`) and **Export My Data (JSON)** (`#account-export-btn`).

---

## 11. Disaster Recovery

| Scenario | RPO / RTO Target (₹0/month) | Action |
| :--- | :--- | :--- |
| **GitHub Pages / Static Issue** | RPO: 0 (Git history) / RTO: < 10 min | Revert offending commit on `master`; GitHub Pages redeploys automatically |
| **Supabase Free Inactivity Pause** | RPO: 0 / RTO: < 15 min | Restore project in Supabase Dashboard; Babel Translate stays usable in local/offline mode meanwhile |
| **Supabase Outage (`5xx` / DNS)** | RPO: 0 (local state) / RTO: Provider | Core translation continues via Google GTX / MyMemory; `identityClient.js` fails gracefully and surfaces errors without breaking translation |
| **Accidental Data Deletion / Bad Migration** | RPO: Last manual `pg_dump` / RTO: 30–60 min | Restore logical backup into clean staging DB, verify RLS & row counts, migrate recovered rows |
| **Backup Deletion-Retention Caveat** | N/A | Deleted user accounts may remain inside older encrypted backup snapshots until retention rotation expires them; never re-import deleted accounts unless required for legal recovery |

---

## 12. Email Configuration (SMTP Limits & Gated Registration)

- **Supabase Free Built-In SMTP Limit:** Strictly rate-limited (**2 emails/hour, org members only**) and suitable only for development/testing. Exceeding it returns HTTP `429`.
- **Client Handling:** `signUp()`, `resetPasswordForEmail()`, and `resendConfirmation()` detect HTTP `429` and throw a retryable error (`err.status = 429`, `err.retryable = true`) telling the user to wait.
- **Launch Gate:** Keep public registration **gated / closed** (or invite-only) until a custom zero-cost SMTP provider is configured with an **owned custom domain** and verified SPF, DKIM, and DMARC records (e.g., **Brevo Free** — up to 300 emails/day, or **Resend Free** — 3,000/month, 100/day; sending from `@gmail.com` fails DMARC alignment). Without a custom domain, **Gmail App Password SMTP** (500/day) is closed-beta only.
- Never store SMTP API keys or App Passwords in GitHub Pages or frontend files.

---

## 13. Production Deployment (₹0/month)

1. Verify CI passes on the PR (`node --check app.js`, `node --check identityClient.js`, `node --test tests/smoke.test.mjs`, `node --test tests/docs.test.mjs`).
2. Review PR diff to confirm zero secrets, valid CSP (`script-src 'self'`), and intact `#privacy-notice`.
3. Do **not** merge/enable `config.js` until:
   - Custom SMTP is verified (or public signup is explicitly gated),
   - Supabase Redirect URLs include `https://adilshaiikk.github.io/babel-translate/`,
   - Schema/RLS/Storage/`delete-account` Edge Function pass live verification,
   - Fresh backup snapshot is verified.
4. Once activated, verify live HTTP `200`, CSP headers/meta, and translation + auth smoke checks on `https://adilshaiikk.github.io/babel-translate/`.

---

## 14. Local Development

```bash
git clone https://github.com/adilshaiikk/babel-translate.git
cd babel-translate
npm start
# Or: npx serve .
```

To test Unified Identity locally (optional):

1. Copy [`config.example.js`](../config.example.js) to `config.js` with a **dev** Supabase project URL and public anon key (never prod secrets).
2. Add `<script src="config.js" defer></script>` locally before `identityClient.js` (do **not** commit personal dev config).
3. Add `http://localhost:3000/` to your **dev** Supabase Redirect URLs.

Run full local verification:

```bash
node --check app.js
node --check identityClient.js
node --check config.example.js
node --test tests/*.test.mjs
```

---

## 15. Troubleshooting

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| Header button shows **`Local Mode`** | `window.__NVM_IDENTITY_CONFIG__` and `<meta name="nvm-supabase-*">` are absent or empty | Expected until prod activation; otherwise check script load order (`config.js` before `identityClient.js`) |
| Browser console blocks inline config script | CSP `script-src 'self'` blocks inline `<script>` tags | Move config to external same-origin `config.js` or `<meta>` tags |
| OAuth returns to page still signed out | Redirect URL mismatch or missing `sessionStorage` PKCE verifier | Confirm exact `https://adilshaiikk.github.io/babel-translate/` in Supabase Redirect URLs and stay in the same tab |
| `Email rate limit exceeded` (`429`) | Supabase built-in SMTP quota hit (2/hour, org members only) | Wait before retrying; configure custom SMTP (Brevo/Resend Free with a custom domain) before opening public signup |
| `Avatar upload failed` / SVG rejected | File is SVG, spoofed MIME, empty, or > `2 MiB` | Upload a valid PNG, JPEG, or WebP image ≤ 2 MiB |
| `Migration failed. Local data preserved.` | Unchecked consent, RLS/RPC error, or network outage | Ensure consent checkbox is checked, verify connectivity, and click `Retry Migration` |
| `Cloud profile could not be fetched` during export | Session expired or Supabase temporarily unreachable | Local glossary/history export still succeeded; sign in again or retry later for cloud profile fields |
| `Account deletion failed` (`storage_cleanup` or `5xx`) | Transient Storage or Edge Function error | Retry **Delete Account**; session stays intact until deletion completes |
| Translation returns `WARN · MYMEMORY` or `UNAVAILABLE` | Google GTX rate-limit/outage or `Auto-Detect` with MyMemory down | See [Troubleshooting](troubleshooting.md) and [Providers & Fallback](providers.md) |

---

## 16. Operational Runbook

### Routine Checks (Weekly / Pre-Release)

1. Confirm `https://adilshaiikk.github.io/babel-translate/` loads with HTTP `200` and zero unexpected console/CSP errors.
2. Check Supabase Dashboard usage (DB size vs 500 MB free limit, Storage vs 1 GB, MAU, Edge Function invocations) and project active status.
3. Confirm GitHub Actions CI passes on `master` (remember CI checks `app.js`, `tests/smoke.test.mjs`, and `tests/docs.test.mjs`).
4. Verify off-platform logical backup freshness and checksum integrity.

### Incident Response (Auth / Sync / Provider Outage)

1. **Triage:** Determine whether impact is limited to external MT providers (GTX/MyMemory), Supabase Auth/REST/Storage, or static GitHub Pages.
2. **Communicate:** Note that **Babel Translate degrades cleanly to local-only mode** when Supabase is unavailable — glossary and translation continue working in-browser.
3. **Contain:** If an auth/config regression hits GitHub Pages, revert the commit on `master` (or remove the `config.js` script tag) to return immediately to safe local-only mode.
4. **Recover & Verify:** Once upstream recovers, run a disposable test account check (sign in, profile sync, `babel_history_enabled=false` privacy check, export, delete account) and document root cause in the incident log.

### Related Documentation

- [Unified Identity Overview (Phase 2C/3)](unified-identity.md)
- [Architecture](architecture.md)
- [Deployment & CI](deployment.md)
- [Providers & Fallback](providers.md)
- [Troubleshooting](troubleshooting.md)
