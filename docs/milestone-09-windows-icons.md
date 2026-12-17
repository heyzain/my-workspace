# Windows app artwork

Read app icons from the Windows Shell by the installed catalog identifier, not by a saved path or an external URL. Get bounded 64px icon images off the UI thread and cache them in memory. The picker loads visible rows first; installed shortcut cards and pins reuse the same icons, with the existing glyph on failure. Keep manual and demo icons and all launch behavior unchanged.

Acceptance: browser verifies cache reuse and fallback; the built Windows app verifies a real Calculator icon in the chooser, Quick Access, and a saved dock pin after restart.

## Verified

All 23 browser tests passed. In the built Windows app, Calculator and Notepad returned distinct Windows icons. The Calculator icon matched across the picker, Quick Access card and dock and still appeared after reopening. Icon reads only accept IDs in the current Windows app catalog; the existing glyph is used when no icon can load.
