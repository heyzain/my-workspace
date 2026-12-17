import { expect, test } from '@playwright/test';

test('palette finds real workspace records and switches to a matching workspace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Search or run a command' })).toBeVisible();
  await page.keyboard.press('Control+k');
  const input = page.getByRole('textbox', { name: 'Search pages' });
  await input.fill('Reading List');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'Reading List', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Personal', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Control+k');
  await input.fill('EventSeat API notes');
  await input.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Note title' })).toHaveValue('EventSeat API notes');
  await expect(page.getByRole('button', { name: 'Work', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('theme and accent persist without overwriting OS appearance', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'dark', exact: true }).click();
  await page.getByRole('button', { name: 'Accent #4A7BFF' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.locator('html').evaluate(element => getComputedStyle(element).getPropertyValue('--acc').trim())).toBe('#4A7BFF');
});

test('clear and reset data require confirmation, preserve appearance, and restore demo data', async ({ page }) => {
  await page.goto('/');
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  await settings.click();
  await page.getByRole('button', { name: 'dark', exact: true }).click();
  await page.getByRole('button', { name: 'Clear all data', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible();
  await settings.click();
  await page.getByRole('button', { name: 'Clear all data', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Clear all data', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Create a project' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await settings.click();
  await page.getByRole('button', { name: 'Reset demo data', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible();
});

test('Undo restores the confirmed clear without losing appearance settings', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'light', exact: true }).click();
  await page.getByRole('button', { name: 'Clear all data', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Clear all data', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Create a project' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
