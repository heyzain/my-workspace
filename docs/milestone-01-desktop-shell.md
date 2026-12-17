# Milestone 1: desktop shell and visual baseline

1. Copy only the verified Tauri starter configuration into the new repository; do not copy caches or write to the starter. Keep the package and Cargo lockfiles. Add a browser smoke test and run it against the starter to confirm it fails for the missing workspace shell.
2. Build the shell from the v6 reference. App owns the current workspace and page; TitleBar, WindowControls, Dock, PageHeading and HomeView are separate. Use Lucide React named imports and bundle the two original font families. Use a deterministic demo fixture for tests; no business logic for later feature milestones.
3. Wire minimize, toggle maximize, close and drag through narrow Tauri window permissions. Keep the controls visible below the prototype's desktop breakpoint. Use native dialogs or real feature components later, not temporary business logic.
4. Run type checking, the browser smoke tests at wide and narrow sizes, and a Windows debug build without an installer. Check the title bar and first-run appearance on Windows before committing. Record Vite output sizes as the initial performance baseline.
5. Review generated and staged files, exclude caches and user data, then commit only this milestone. Next: project state, persistence and Resume Work.

## Frontend baseline

The initial Vite production output is 78.26 kB gzip JavaScript and 5.01 kB gzip CSS, excluding local font files. All five browser checks passed: Home and space switching, dock navigation, narrow window controls, keyboard search, and bundled fonts with light/dark preference. The built Windows app can be checked separately with tests/native-shell.ps1.

Windows debug compile and native smoke passed: WebView startup, space switching, keyboard navigation, maximize, restore, and Close. The narrower layout and light/dark rendering were exercised in the browser; a pixel-level comparison with the original prototype has not been signed off.
