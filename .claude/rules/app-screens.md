---
paths:
  - "App/**"
---

- On iOS 26 a detail shown at launch in a collapsed split view has no title, so iPhone starts with nothing selected on the sidebar, and every screen sets `.navigationTitle`.
- The sandbox will not read a group-container file the app did not write (`com.apple.provenance` survives `xattr -c`, so a shell-written sample fails with POSIX 1); the debug sample lives in memory.
