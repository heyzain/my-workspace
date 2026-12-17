import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const next = 'Continue after native restart.';

await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('button', { name: 'Resume Work' }).click();
    await expect(page.getByText('Context restored')).toBeVisible();
    await page.getByRole('button', { name: 'Save progress', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('What should you do next?').fill(next);
    await dialog.getByRole('button', { name: 'Save progress' }).click();
    await expect(page.getByText(next, { exact: true })).toBeVisible();
  });
  await run(async page => {
    await expect(page.getByText(next, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resume Work' })).toBeVisible();
  });
  console.log('Native project next action survived a full Windows app restart.');
});
