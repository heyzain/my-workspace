# Milestone 7: Search, appearance and data controls

Ctrl+K searches pages, projects, tasks, notes and app commands. Project and note results open in their own workspace. The selected appearance survives a restart. Clear and reset both require confirmation, preserve appearance, and offer a short Undo that refuses to overwrite newer data. App, path, URL and command launching remains preview-only as agreed for the baseline.

## Verification

- Twenty browser tests passed in one run, including workspace search, appearance, clear/reset confirmation, Undo, and the prior features.
- A clean-profile Windows run created a project, completed a task, edited and linked a note, saved a next action, and found them again after a full app restart. The native title-bar smoke test also passed.
- The frontend measures 92.68 kB gzip JavaScript plus 5.48 kB gzip CSS, excluding the locally bundled fonts. The unused starter opener dependency is removed.
- The Windows artifact is a debug executable, not an installer. Visual structure and responsive behavior follow v6, but a pixel-for-pixel visual sign-off against the reference is not claimed.
