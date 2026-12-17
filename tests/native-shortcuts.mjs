import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const shortcut = 'Native shortcut preview';
await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('button', { name: 'Add shortcut', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Name', { exact: true }).fill(shortcut);
    await dialog.getByRole('combobox', { name: 'Type' }).selectOption('cmd');
    await dialog.getByLabel('Path, URL or command').fill('not a command to run');
    await dialog.getByRole('button', { name: 'Add shortcut', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Launch ' + shortcut })).toBeVisible();
  });
  await run(async page => {
    await page.getByRole('button', { name: 'Launch ' + shortcut }).click();
    await expect(page.getByRole('status')).toHaveText('Preview only: ' + shortcut);
  });
});
console.log('Windows dock pin persisted after restart and launch stayed a preview.');
