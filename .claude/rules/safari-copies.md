---
paths:
  - "project.yml"
  - "deploy.sh"
  - "fastlane/**"
  - "Extension/**"
---

- **Only one `Undirect.app` stays registered on the Mac after a build, and swapping copies wipes the extension's storage, so save `snapshot.json` first.** Full account: [docs/safari-constraints.md](../../docs/safari-constraints.md).
