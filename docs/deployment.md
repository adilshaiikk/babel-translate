# Deployment & CI

Babel Translate requires no build step, bundler, or backend runtime. Any static file host can serve the repository root directly.

---

## Live Deployment

- **GitHub Pages URL:** [https://adilshaiikk.github.io/babel-translate/](https://adilshaiikk.github.io/babel-translate/)

To deploy on GitHub Pages (or any static host such as Netlify, Vercel, or Cloudflare Pages):

1. Serve the repository root directory containing `index.html`, `app.js`, and `styles.css`.
2. Ensure HTTPS is enabled in production so browser features like `navigator.clipboard` and `SpeechRecognition` work in a secure context.
3. Keep the Content Security Policy `<meta>` tag in `index.html` intact if your host adds its own headers, or ensure `connect-src` continues to allow `https://translate.googleapis.com` and `https://api.mymemory.translated.net`.

---

## Local Development Server

`package.json` defines `"start": "npx serve ."`:

```bash
npm start
# or
npx serve .
```

---

## Continuous Integration (`.github/workflows/ci.yml`)

GitHub Actions runs on every `push` and `pull_request` targeting `master` or `main` on `ubuntu-latest` with Node.js `20`:

1. **Syntax Check:**
   ```bash
   node --check app.js
   ```
2. **Automated Tests:**
   ```bash
   node --test tests/smoke.test.mjs
   node --test tests/docs.test.mjs
   ```

To run all test files locally (including documentation QA checks in `tests/docs.test.mjs`):

```bash
node --check app.js
node --test tests/*.test.mjs
```
