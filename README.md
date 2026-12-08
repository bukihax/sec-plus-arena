# SEC+ Arena

A free, gamified study app for the **CompTIA Security+ (SY0-701)** exam. It runs entirely in the browser as a single HTML file, with no account, no server and no tracking.

**Play it:** https://bukihax.github.io/sec-plus-arena/

## Features

- **9 game modes:** Port Master, Acronym Match, Firewall Forge, Attack Match, SOC Detective, PBQ Simulator, Rapid Recall, Rocket Defender, Space Defender
- **Interactive labs:** SDLC builder, cloud shared-responsibility, network building, follow-the-packet
- **Progress tracking:** XP, levels, day streaks, accuracy by objective, a review queue for missed questions
- **Weak-area focus:** mark your own weak objectives and study only those
- Content is organized by all 5 SY0-701 domains and 28 objectives

## Security

This project was security-hardened before release. See the [hardening report](docs/hardening-report.md) for the threat model, findings, fixes and verification.

- **Content Security Policy** blocks all outbound network requests and external resources
- **Input validation** of saved progress (allow-listing, type checks, prototype-pollution protection, output escaping)
- **No debug interfaces** in the production build
- **Data minimization:** progress is stored only in your browser's `localStorage`; nothing is collected
- **Automated security checks** run in CI on every push and pull request (`tools/security-check.mjs`)

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Run locally

Download `index.html` and open it in any modern browser. To run the security checks (Node.js 18+):

```bash
node tools/security-check.mjs
```

## Disclaimer

The questions are original practice items and are not real exam questions. This project is not affiliated with or endorsed by CompTIA. CompTIA and Security+ are trademarks of CompTIA, Inc.

## License

[MIT](LICENSE)
