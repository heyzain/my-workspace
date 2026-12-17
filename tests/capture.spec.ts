import { expect, test } from '@playwright/test';

test('Quick Capture sends an idea to Inbox and converts it into a My Day task', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Quick Capture', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: /on your mind/ }).fill('Review the capture flow');
  await dialog.getByRole('button', { name: 'Capture', exact: true }).click();
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  const entry = page.getByText('Review the capture flow', { exact: true }).locator('../..');
  await entry.getByRole('button', { name: 'Make task', exact: true }).click();
  await expect(page.getByText('Review the capture flow', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'My Day', exact: true }).click();
  await expect(page.getByText('Review the capture flow', { exact: true })).toBeVisible();
});

test('Alt+N captures a note that can be linked and edited after restart', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Quick Capture', exact: true })).toBeEnabled();
  await page.keyboard.press('Alt+n');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: /on your mind/ }).fill('Release notes');
  await dialog.getByRole('combobox', { name: 'Type' }).selectOption('note');
  await dialog.getByRole('button', { name: 'Capture', exact: true }).click();
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  const entry = page.getByText('Release notes', { exact: true }).locator('../..');
  await entry.getByRole('button', { name: 'Save as note', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Notes', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Note body' }).fill('The capture flow passed on Windows.');
  await page.getByRole('combobox', { name: 'Linked project' }).selectOption({ label: 'My Workspace' });
  await page.reload();
  await page.getByRole('button', { name: 'Notes', exact: true }).click();
  await page.getByRole('button', { name: /Release notes/ }).click();
  await expect(page.getByRole('textbox', { name: 'Note body' })).toHaveValue('The capture flow passed on Windows.');
  await expect(page.getByRole('combobox', { name: 'Linked project' })).toHaveValue('work-1');
});
