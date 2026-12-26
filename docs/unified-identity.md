# Unified Identity, Privacy & Cloud Sync Guide (Babel Translate)

> **Current Production Status:** Cloud identity is **not yet activated** on `https://adilshaiikk.github.io/babel-translate/`. Without `window.__NVM_IDENTITY_CONFIG__`, the app runs in local-only mode.

## Architecture & Cross-Origin Behavior
- **Provider:** Shared Supabase Auth + PostgreSQL (RLS) + Supabase Storage (`avatars`) + `delete-account` Edge Function.
- **PKCE & Storage:** `S256` PKCE with `sessionStorage` default and opt-in `localStorage` persistence.
- **Origin Isolation:** Sessions are origin-specific (`https://adilshaiikk.github.io/babel-translate/`). Users share one account across all three NVM products without automatic silent SSO.

## Production Configuration (GitHub Pages)
Initialize public configuration before `identityClient.js` and `app.js` load:

```html
<script>
  window.__NVM_IDENTITY_CONFIG__ = {
    supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
    supabaseAnonKey: "YOUR_PUBLIC_ANON_KEY"
  };
</script>
```

Add `https://adilshaiikk.github.io/babel-translate/` to Supabase Auth Redirect URLs. Never include `service_role` keys.

## Privacy & Third-Party Translation Disclosure
- **History Toggle:** Disabling `Save translation history (local & cloud)` stops local persistence and blocks remote `babel_translation_history` inserts both client-side and server-side via PostgreSQL RLS.
- **External Providers:** Text submitted for translation is sent directly from the browser to Google Translate GTX / MyMemory. Translation requests are **not** private from those external providers.

## Account Export, Deletion & SMTP Limitation
- Users can export profile, glossary, and history as JSON (`Export My Data`) or delete their account (`Delete Account`), removing Storage objects via the Storage API and deleting `auth.users`.
- Supabase Free built-in SMTP is capped at **2–4 emails/hour**; keep public registration gated until Custom SMTP (e.g., Brevo Free, 300/day) is configured.
