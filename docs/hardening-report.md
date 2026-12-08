# SEC+ Arena: Security Hardening Report

**Scope:** `index.html`, a single-page Security+ (SY0-701) study app with no server, no accounts and no third-party code. User progress is stored in the browser's `localStorage`.
**Method:** code review, then a proof-of-concept attack, then a fix, then a re-test in a headless browser (Playwright) and an automated regression check.

## Threat model (summary)

| Asset | Threat | Entry point |
|---|---|---|
| The user's browser session | Script injection (XSS) | Tampered `localStorage`; malicious question text from a future contributor |
| User data | Data sent to a third party | Any injected script making network requests |
| App integrity | Misuse of leftover test interfaces | Browser developer console |
| Author privacy | Personal data published with the code | Hard-coded study data |

## Findings and fixes

| # | Finding | Severity | Fix | Verified by | SY0-701 |
|---|---|---|---|---|---|
| 1 | No Content Security Policy: injected script could reach the network | Medium | CSP blocking all external resources and connections (`default-src 'none'`, `connect-src 'none'`) | `fetch()` blocked in browser test | 4.5, 4.1 |
| 2 | Saved progress loaded from `localStorage` without validation; one value rendered as HTML. **Proof of concept: code execution confirmed on the original build.** | Medium (self-XSS: needs local or extension access to storage) | Allow-list validation of every saved string, type checks, prototype-pollution key filtering, output escaping | Same payload re-run: no execution; no pollution; valid data kept | 2.3, 4.1 |
| 3 | Debug interfaces (`RKAPI`, `SPAPI`) exposed game internals in production | Low | Removed from the production build | Browser test: interfaces undefined | 4.1 |
| 4 | Author's personal exam results and note references hard-coded | Low (privacy) | Removed; users now mark their own weak areas, stored only in their browser; CompTIA non-affiliation notice added | Manual review | 3.3, 5.4 |
| 5 | No guard against unsafe content in future contributions | Low | `tools/security-check.mjs` checks the CSP, debug hooks, storage validation, markup in question data, and syntax | Fails 4/10 checks on the original, passes 10/10 on the hardened build | 4.7 |

## Accepted risk / future work

- The CSP still allows `'unsafe-inline'` scripts because the UI uses inline `onclick` handlers. **Next step:** move the handlers into the script and switch to a hash-based CSP.
- GitHub Pages can't set HTTP headers, so `frame-ancestors` (anti-clickjacking) isn't available. The impact is low because the app has no sensitive actions.
- Progress in `localStorage` is not encrypted. It holds no sensitive data, so this is accepted.
