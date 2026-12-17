# Milestone 2: Projects and Resume Work

- Start with the project and resume workflow tests. Model project records, current session and project history as typed state. Keep persistence behind its own module with versioned, validated state. Avoid external launches in Resume Work; restoring context displays saved resource names.
- Implement a project index and details, plus shared form dialog, project card and resume card components. Home consumes the same project state as Projects. Keep Work and Personal filtered by workspace.
- Verify create/edit, restart, switching workspace, adding a checkpoint, timer and save-progress. Use the Windows native smoke path with an isolated profile. Commit this milestone once those flows verify and leave task and note editing to the planned feature milestones.

## Verification

Seven browser checks passed. An isolated Windows restart test confirmed that a saved next action persists after the app exits and reopens. Project state uses a validated, versioned local repository; resources are displayed, not launched. The production bundle is 81.70 kB gzip JavaScript and 5.17 kB gzip CSS, excluding fonts.
