---
paths:
  - "Extension/Resources/background.js"
  - "Extension/SafariWebExtensionHandler.swift"
  - "App/RulesModel.swift"
  - "App/SharedStore.swift"
  - "App/WatchedView.swift"
---

- The app's `dispatchMessage` never wakes the background page, so every app change is also queued in `from-app.json` and handed over in the native handler's reply; `readState()` waits for it on waking.
- Safari runs one extension copy across private and ordinary windows, so anything set from a private tab stays in `storage.session` and out of the snapshot; check `tab.incognito` before writing a site name anywhere the app reads.
- The Mac app edits the rules; the iOS app shows them read-only, because an iOS containing app cannot message its extension. They travel through an app group snapshot file, and Mac edits return through `SFSafariApplication.dispatchMessage`. macOS uses the team-prefixed group id; iOS needs the registered `group.` form and a profile.
