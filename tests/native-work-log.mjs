import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const text = 'Completed the review milestone.';
await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('button', { name: 'Work Log', exact: true }).click();
    await page.getByRole('textbox', { name: 'Work Log entry' }).fill('Reviewed the native app @EventSeat #review');
    await page.getByRole('button', { name: 'Add to log' }).click();
    await expect(page.getByRole('button', { name: '#review', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'End Day' }).click();
    await page.getByRole('textbox', { name: 'Reflection' }).fill(text);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Finish and end day' }).click();
    await expect(page.getByRole('button', { name: /Day ended/ })).toBeVisible();
  });
  await run(async page => {
    await page.getByRole('button', { name: 'Work Log', exact: true }).click();
    await expect(page.getByText('Reviewed the native app', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Day ended/ }).click();
    await expect(page.getByRole('textbox', { name: 'Reflection' })).toHaveValue(text);
  });
});
console.log('Windows Work Log, end-of-day status and reflection survived restart.');
