---
paths:
  - "project.yml"
  - "Extension/Resources/manifest.json"
  - "Extension/Resources/background.js"
---

- Safari reads `manifest.json` from the appex root, so `project.yml` lists the resource folders one by one, and a new top-level folder under `Extension/Resources` needs a line in both extension targets; one folder reference breaks the iOS build at `ValidateEmbeddedBinary`.
- iOS requires `"persistent": false`, so the background page is unloaded at will and session state lives in `storage.session`.
- The guard runs only on sites switched on from the toolbar button, because a misjudged page under an always-on guard writes a permanent global network block that takes a domain offline everywhere; `settings.mode: "everywhere"` restores always-on.
