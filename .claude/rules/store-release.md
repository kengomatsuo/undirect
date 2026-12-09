---
paths:
  - "Support/AppStore/**"
  - "fastlane/**"
---

- A build Xcode Cloud uploads reaches no TestFlight group by itself; `cloud_build.py` follows each run and adds its builds to every internal group, so a build started any other way is added by hand.
