import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const project = 'Clean workspace project';
const task = 'Check clean workspace';
const note = 'Workspace verification notes';
const next = 'Review the Windows build.';
const body = 'A new workspace retained this note.';
await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: 'dark', exact: true }).click();
    await page.getByRole('button', { name: 'Clear all data', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Clear all data', exact: true }).click();
    await page.getByRole('button', { name: 'Create a project', exact: true }).click();
    await page.getByLabel('Name', { exact: true }).fill(project);
    await page.getByRole('button', { name: 'Create project', exact: true }).click();
    await expect(page.getByRole('heading', { name: project, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Home', exact: true }).click();
    const focus = page.getByRole('region', { name: 'Today\u2019s Focus' });
    await focus.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('textbox', { name: 'Task', exact: true }).fill(task);
    await page.getByRole('combobox', { name: 'Project', exact: true }).selectOption({ label: project });
    await page.getByRole('button', { name: 'Add task', exact: true }).click();
    await focus.getByRole('button', { name: 'Complete ' + task }).click();
    await page.getByRole('button', { name: 'Resume Work', exact: true }).click();
    await page.getByRole('button', { name: 'Save progress', exact: true }).click();
    const progress = page.getByRole('dialog');
    await progress.getByLabel('What should you do next?').fill(next);
    await progress.getByRole('button', { name: 'Save progress', exact: true }).click();
    await page.getByRole('button', { name: 'Notes', exact: true }).click();
    await page.getByRole('button', { name: 'New note', exact: true }).click();
    await page.getByRole('textbox', { name: 'Note title' }).fill(note);
    await page.getByRole('textbox', { name: 'Note body' }).fill(body);
    await page.getByRole('combobox', { name: 'Linked project' }).selectOption({ label: project });
  });
  await run(async page => {
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText(next, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reopen ' + task })).toBeVisible();
    await page.keyboard.press('Control+k');
    const search = page.getByRole('textbox', { name: 'Search pages' });
    await search.fill(note);
    await search.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Note body' })).toHaveValue(body);
    await expect(page.getByRole('combobox', { name: 'Linked project' }).locator('option:checked')).toHaveText(project);
  });
});
console.log('Clean Windows workspace verified: theme, saved project progress, task completion, and searchable linked note persisted.');
