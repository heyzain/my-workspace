# Installed Windows apps

1. Use the current user's Windows Apps folder as the picker source; display app names and save a stable catalog ID with each selected shortcut.
2. Add a searchable picker to Quick Access with pinning enabled when there is room and duplicate protection. Keep manual shortcuts and Launch all as previews.
3. Verify that direct app launches use the exact catalog ID, that manually typed paths cannot trigger execution, and that selected shortcuts persist. Run the Windows build and native catalog test before committing.

## Verification

All 22 browser tests and two Rust unit tests passed. The native Windows test selected Calculator, reopened My Workspace, and verified that its dock pin started a new Calculator process. It also verified that the backend rejects an identifier not present in the Windows app catalog.

The picker reads only the current Windows app catalog, and a saved selection is looked up again on each launch. Portable applications without a catalog entry will not appear. No arbitrary paths, arguments, or command text are executed and no launch occurs from a stack or Resume Work.
