# Babel Translate — Release Readiness

**Status:** Preparation only; no release or deployment performed.

## Version
- Current package metadata: **1.3.1**.
- Zero-dependency static browser application.
- Translation requests may be sent to external translation providers; users must be informed not to submit confidential or sensitive text.

## Build and test
```bash
npm test
python -m http.server 8094
```

Use a local static server for browser verification. Do not assume the Node test suite proves provider availability or browser compatibility.

## Release verification
- Verify provider success, timeout, rate-limit, malformed response and offline behavior.
- Verify language-code handling and unsupported-language messaging.
- Verify chunked long-document translation and placeholder/glossary preservation.
- Verify SRT/VTT timestamps and subtitle structure survive translation.
- Verify history-disabled mode does not persist or migrate translation history.
- Verify explicit migration consent.
- Verify export fallback when cloud profile retrieval fails.
- Verify keyboard navigation, screen-reader labels, responsive layout and privacy disclosure visibility.
- Confirm all CSP connect-src destinations match actual provider endpoints.

## Known release gates
- Live Supabase RLS and migration execution remain unverified.
- Deployed account-deletion function source remains unaudited.
- Backup/restore runtime remains unverified.
- Public registration remains gated pending a viable, tested email path.

No merge, tag, release, deployment or package publication is authorized.
