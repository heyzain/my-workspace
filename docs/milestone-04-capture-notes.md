# Milestone 4: Quick Capture, Inbox and Notes

Quick Capture works from the title bar and Alt+N. Inbox items are workspace-scoped and can be moved to My Day, converted to a note, or dismissed. Note conversion is atomic; task conversion uses a stable ID and only removes the capture once the destination task is saved.

Notes autosave locally and can be linked to a project in their workspace. Project details show their linked notes. Deletion uses confirmation. The twelve browser tests passed, and a Windows restart test confirmed captured note text and the linked project persisted. The frontend bundle is 86.15 kB gzip JavaScript and 5.29 kB gzip CSS, excluding fonts.
