import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const title = 'Persist a checked Windows task';
const deadline = 'Persist a Windows deadline';

await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('region', { name: 'Today\u2019s Focus' }).getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByLabel('Task', { exact: true }).fill(title);
    await page.getByRole('button', { name: 'Add task', exact: true }).click();
    await page.getByRole('button', { name: 'Complete ' + title }).click();
    await page.getByRole('button', { name: 'Add deadline', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('What is due?').fill(deadline);
    await dialog.getByLabel('Date', { exact: true }).fill('2027-01-09');
    await dialog.getByRole('button', { name: 'Add deadline', exact: true }).click();
    await expect(page.getByText(deadline, { exact: true })).toBeVisible();
  });
  await run(async page => {
    await expect(page.getByRole('button', { name: 'Reopen ' + title })).toBeVisible();
    await expect(page.getByText(deadline, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Work Log', exact: true }).click();
    await expect(page.getByText('Completed: ' + title, { exact: true })).toBeVisible();
  });
});
console.log('Windows task completion, deadline and work log survived an app restart.');
