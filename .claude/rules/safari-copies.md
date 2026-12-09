---
paths:
  - "project.yml"
  - "deploy.sh"
  - "fastlane/**"
  - "Extension/**"
---

- Only one `Undirect.app` stays registered on the Mac after a build, and swapping copies wipes the extension's storage, so `snapshot.json` is saved first.
