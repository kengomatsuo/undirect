---
paths:
  - "App/**"
---

- **A detail shown at launch in a collapsed split view has no title on iOS 26**,
  so iPhone starts with nothing selected and opens on the sidebar. Every screen
  sets `.navigationTitle`. Full account:
  [docs/rules-and-record.md](../../docs/rules-and-record.md).
- **The sandbox will not read a group-container file the app did not write.**
  `com.apple.provenance` survives `xattr -c`, so a shell-written sample fails
  with POSIX 1. The debug sample lives in memory. Full account:
  [docs/rules-and-record.md](../../docs/rules-and-record.md).
