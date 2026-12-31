---
paths:
  - "web/**"
  - "docs/website.md"
---

- `web/_generator/generate.py` builds every language from the store copy, the app catalog and `web/_generator/strings/<code>.json`; `web/deploy.sh check` builds and validates, `web/deploy.sh web` publishes to the Cloudflare Worker `undirect-site`. English stays at the root so the App Store's `/support/` and `/privacy/` URLs keep working.
- `web/_generator/ai_files.py` and `web/_generator/store-source.js` are kept identical in undirect and Cutling; each site describes itself in its own `ai_facts.py`.
- An App Store link a person taps, outside `store-source.js`, is a campaign link with `pt` and its own `ct`, listed in `docs/plans/app-store-growth/campaigns.md`; the plain `/app/id…` address stays only where it names the app itself (`sameAs`, the AI facts).
