---
paths:
  - "Support/AppStore/**"
  - "fastlane/**"
---

- **Every release re-checks its store screenshots and previews against the build before submission.** Full account: [docs/app-store-submission.md](../../docs/app-store-submission.md).
- **A build Xcode Cloud uploads reaches no TestFlight group by itself**, so `cloud_build.py` follows each run and adds its builds to every internal group; started any other way, add them by hand.
