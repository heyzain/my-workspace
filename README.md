# My Workspace

A Windows-first Tauri + React + TypeScript desktop workspace based on the v6 prototype.
The desktop shell, Home layout, Projects, Resume Work, My Day and deadlines are implemented. Quick Capture, Inbox and project-linked Notes are also implemented. The Work Log and End Day workflow are implemented. Quick Access can launch apps chosen from the Windows app catalog. Manual shortcuts and stacks remain preview-only. Search, appearance, and confirmed data controls complete the baseline.

- Install: `npm ci`
- Desktop development: `npm run tauri dev`
- Frontend build: `npm run build`
- Browser smoke tests (Microsoft Edge): `npm run test:e2e`
- Native clean-workspace sign-off (after building): `node tests/native-release.mjs`
- Windows debug build: `npm run tauri build -- --debug --no-bundle`

To launch an installed app, open Quick Access, choose Add installed app, and select an app. Keep Pin to dock checked when there is room, or open it directly from Quick Access.

See [requirements](docs/PRD.md) and the [first milestone](docs/milestone-01-desktop-shell.md).
