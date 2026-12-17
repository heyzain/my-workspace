import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const title = 'Native capture and note';
const body = 'The note was saved in Windows.';
await withNativeProfile(async run => {
  await run(async page => {
    await expect(page.getByRole('button', { name: 'Quick Capture', exact: true })).toBeEnabled();
    await page.keyboard.press('Alt+n');
    const dialog = page.getByRole('dialog', { name: 'Quick Capture' });
    await dialog.getByRole('textbox', { name: /on your mind/ }).fill(title);
    await dialog.getByRole('button', { name: 'Capture', exact: true }).click();
    await page.getByRole('button', { name: 'Inbox', exact: true }).click();
    await page.getByText(title, { exact: true }).locator('../..').getByRole('button', { name: 'Save as note' }).click();
    await page.getByRole('textbox', { name: 'Note body' }).fill(body);
    await page.getByRole('combobox', { name: 'Linked project' }).selectOption({ label: 'My Workspace' });
  });
  await run(async page => {
    await page.getByRole('button', { name: 'Notes', exact: true }).click();
    await page.getByRole('button', { name: /Native capture and note/ }).click();
    await expect(page.getByRole('textbox', { name: 'Note body' })).toHaveValue(body);
    await expect(page.getByRole('combobox', { name: 'Linked project' })).toHaveValue('work-1');
  });
});
console.log('Windows Quick Capture, note content and its project link survived an app restart.');
