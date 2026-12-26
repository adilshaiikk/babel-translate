# Contributing to Babel Translate

Thank you for your interest in contributing to **Babel Translate**.

## Prerequisites

- **Node.js 20+** (used for syntax checking and running `node --test`)
- A static file server (such as `npx serve .`) for manual browser testing
- Zero npm runtime dependencies are required

## Local Setup

```bash
git clone https://github.com/adilshaiikk/babel-translate.git
cd babel-translate
npx serve .
```

Open the local URL in your browser to test changes interactively.

## Code & Documentation Guidelines

- **Zero-Dependency Client-Side Stack:** Keep `index.html`, `app.js`, and `styles.css` dependency-free and compatible with static hosting.
- **Security & CSP:** Respect the Content Security Policy in `index.html` (`default-src 'self'`, `script-src 'self'`, explicit `connect-src` allowlist). Always escape user-supplied or API-supplied strings with `escapeHtml()` before inserting into HTML.
- **Honest Status & Error Reporting:** Do not invent confidence labels or fabricate translations when providers fail. Surface explicit status states (`READY`, `TRANSLATING`, `WARN`, `PARTIAL`, `REJECTED`, `UNAVAILABLE`).
- **Accessibility & Mobile:** Preserve `:focus-visible` outlines, ARIA labels, `prefers-reduced-motion` support, and `@media (max-width: 768px)` responsive rules.
- **Documentation Accuracy:** Only document behavior verified in `index.html`, `app.js`, `styles.css`, `.github/workflows/ci.yml`, and `tests/`. Do not claim physical microphone or speaker hardware verification from headless tests.

## Running Tests & Checks

Before opening a pull request, run the exact CI checks locally:

```bash
node --check app.js
node --test tests/*.test.mjs
```

All tests in `tests/smoke.test.mjs` and `tests/docs.test.mjs` must pass.

## Reporting Bugs

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md) and include:
- A clear description of the bug and expected behavior
- Steps to reproduce
- Your OS and browser

## Pull Request Process

1. Create a focused branch from `master` (for example, `fix/subtitle-edge-case` or `docs/update-guide`).
2. Keep changes scoped to the task and add or update tests in `tests/` when changing behavior or documentation.
3. Run `node --check app.js` and `node --test tests/*.test.mjs`.
4. Open a pull request targeting `master` describing what changed and how it was verified.
