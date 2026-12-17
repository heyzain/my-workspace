# My Workspace: Product Requirements

**Status:** Approved baseline | **Scope:** Windows desktop, Tauri + Rust

**Design reference:** `My Workspace — UX Prototype v6.html`

**Project root:** `F:\workspace\my-workspace` (new local repository)

## 1. Goal

Build the attached prototype as a personal desktop workspace. Its main job is to help one person pick up work: see the current task and next action, resume the project, and leave enough context to return later. Tasks, notes, capture, deadlines and shortcuts support that workflow.

The HTML is the visual source of truth. Keep its layout, typography, colors, icons, spacing, copy, floating dock, title bar, dialogs, and light/dark appearance. Use the prototype as the UI reference and split the implementation into reusable React components. Keep the original HTML unchanged. Match like-for-like at the same window size, theme, date/time and data state. List intentional functional differences rather than quietly changing the design.

## 2. Scope and feature acceptance

| Order | Feature | Included behavior and acceptance check |
| --- | --- | --- |
| 1 | **Desktop shell and layout baseline** | Run the app from the existing Windows Tauri setup. Preserve the title bar, Work/Personal switch, search, capture button, dock and all seven views. Wire minimize, maximize/restore and close as native controls. Compare Home and representative secondary views against the HTML at matching sizes in light and dark mode. Verify the layout at both typical and narrower widths without losing access to native window controls. |
| 2 | **Projects and Resume Work** | Create and edit projects; show project tasks, notes, resources and history. Preserve Current task, Last progress and Next action. Start a session, show restored context, optionally run the timer, save a checkpoint, then save progress and stop. Reopen the app and verify the new next action appears on the Home resume card. For this milestone, restoring context means displaying saved resources, not automatically launching them. |
| 3 | **Today’s Focus, My Day and deadlines** | Add, edit, complete, delete and move tasks among Today, Tomorrow and Backlog. Update Home and My Day consistently; show completed tasks in the log. Add, edit and remove workspace deadlines. Verify planned tomorrow tasks appear on the next local day and unfinished carried-over work remains available. |
| 4 | **Quick Capture, Inbox and Notes** | Capture an idea, task or note from the top bar or Alt+N. Sort it from Inbox into a task or note, or dismiss it. Add and edit notes, link them to projects, and reopen the app to verify saved text. Verify the destination item exists and the Inbox item is removed after conversion. |
| 5 | **Work Log and End Day** | Add log entries with optional project mentions and tags. Review recent days and reflections. Preserve the three-step End Day flow: Review, Carry forward, Tomorrow. Check that task choices, reflection, deadlines and updated project next actions survive closing and reopening the app. Past-day views labeled read-only must not offer destructive actions. |
| 6 | **Quick Access and Stacks** | Add, edit, delete and pin shortcuts; create stacks, add/remove members, and reflect pin changes in the dock. Match the prototype’s card and stack UI. Its launch buttons simulate opening apps, paths, URLs and commands; actual launching is a separate decision. Do not execute sample commands or automatically launch a stack when resuming a project. |
| 7 | **Search, appearance and data controls** | Ctrl+K opens search for projects, tasks, notes and commands; selecting a result opens the appropriate view and Escape closes it. Verify System/Light/Dark and accent selections persist. Keep reset-demo and clear-data confirmations distinct; Cancel changes nothing. Verify the demo and empty states independently and never use destructive settings against real data during tests. |

## 3. Data and platform requirements

- Local and single-user. Projects, tasks, notes, Inbox, log, reflections, deadlines, shortcuts, stacks and appearance must survive a full app restart. Test persistence in the desktop app, not only a browser tab. Pick the storage implementation after inspecting the existing project.
- Preserve the Work/Personal split shown in the reference. Project, task, note, Inbox and deadline lists follow the active workspace. Quick Access and dock pins currently appear across both; use that as the draft baseline. Verify that search opens a result in its correct workspace.
- Preserve the demo content for visual comparison. The prototype opens with samples and can be cleared or reset. For a first personal-use release, decide whether to start with samples or an empty workspace with optional demo loading.
- The reference loads fonts and icons from the web. Bundle the same assets for the desktop build so the styling and screens work offline. No account, cloud sync, network service, installer distribution or redesign is part of the first pass.
- Treat demo-only launch behavior, real filesystem/app access and arbitrary shell commands separately. No shell execution or automatic external launches in the baseline.

## 4. Build and commit process

1. **Approved baseline.** Keep native shortcut launching outside the first pass. Use demo fixtures for comparison; the personal-use start state can be decided before release.
2. Create a separate local repository in the project root above. Leave `F:\workspace\rustapp` untouched. Reuse the installed Windows toolchain, not the old folder.
3. Save this PRD first and commit it by itself.
4. Implement one feature at a time in the order above. Compare the affected screens with the HTML, exercise the acceptance check in the Windows app, review the diff, then make one focused local commit. Example commits: `docs: add My Workspace PRD`, `feat: match prototype desktop shell`, `feat: restore project context on resume`. No remote push is in scope.

## 5. Engineering acceptance

- Use typed, reusable components for the title bar, dock, panels, forms and dialogs. Keep feature workflows, state and desktop integrations separate from visual components. Avoid duplicated markup and temporary fixes that will need to be undone.
- Fix root causes and add a regression test for important failures. Each feature must pass the relevant automated tests and build checks before commit. Verify visible flows in the Windows desktop app before marking them complete.
- Establish a baseline for startup, bundle size and common interactions. Measure before optimizing; avoid unnecessary dependencies and keep assets local. Record material regressions and resolve them or document the tradeoff before release.

## 6. First release sign-off

On Windows, open the app and compare it to v6 using identical demo data and appearance settings. Then use an empty test workspace to create a project, capture and complete a task, save a note, resume the project, save a next action and restart the app. The next action and saved records must still be there. Repeat the key workflow with keyboard navigation and verify offline rendering. Record anything unverified or intentionally different before calling the baseline complete.
