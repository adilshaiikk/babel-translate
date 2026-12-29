/**
 * Babel Translate — Unified Identity Public Configuration Template
 *
 * Copy this file to `config.js` (gitignored if you want to keep project refs local,
 * or safe to serve statically ONLY with a public Supabase anon/publishable key).
 *
 * IMPORTANT:
 * 1. NEVER place a `service_role` key, database password, or SMTP secret here.
 *    Browser-delivered config is completely public.
 * 2. Because `index.html` enforces CSP `script-src 'self'`, load this configuration
 *    as an external same-origin script (`<script src="config.js" defer></script>`)
 *    BEFORE `identityClient.js` and `app.js` — do NOT inline it in `<script>`.
 * 3. Alternatively, omit `config.js` and use `<meta name="nvm-supabase-url">` and
 *    `<meta name="nvm-supabase-anon-key">` tags, or omit both to run in local-only mode.
 *
 * See docs/phase4-production-readiness.md for GitHub Pages and Supabase Auth setup.
 */
(function (root) {
  "use strict";

  root.__NVM_IDENTITY_CONFIG__ = {
    supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
    supabaseAnonKey: "YOUR_PUBLIC_ANON_KEY"
  };
})(typeof window !== "undefined" ? window : globalThis);
