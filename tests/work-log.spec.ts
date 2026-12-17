import { expect, test } from '@playwright/test';

test('tagged log entries can be filtered and open their project', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Work Log', exact: true }).click();
  const entry = page.getByRole('textbox', { name: 'Work Log entry' });
  await entry.fill('Polished the timeline @EventSeat #layout');
  await page.getByRole('button', { name: 'Add to log' }).click();
  await entry.fill('Read a design reference #reading');
  await page.getByRole('button', { name: 'Add to log' }).click();
  await page.getByRole('button', { name: '#layout', exact: true }).click();
  await expect(page.getByText('Polished the timeline', { exact: true })).toBeVisible();
  await expect(page.getByText('Read a design reference', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '@EventSeat', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'EventSeat', exact: true })).toBeVisible();
});

test('End Day remembers reflection and places unfinished work into the next day', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 17, 19) });
  await page.goto('/');
  await page.getByRole('button', { name: 'My Day', exact: true }).click();
  await page.getByRole('button', { name: 'End Day', exact: true }).click();
  await page.getByRole('textbox', { name: 'Reflection' }).fill('The day ended with a clear next action.');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const task = page.getByText('Review My Workspace UI specification', { exact: true }).locator('../..');
  await task.getByRole('button', { name: 'Tomorrow', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Review My Workspace UI specification', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish and end day' }).click();
  await expect(page.getByRole('button', { name: /Day ended/ })).toBeVisible();
  await page.clock.setSystemTime(new Date(2026, 11, 18, 9));
  await page.reload();
  await expect(page.getByText('Review My Workspace UI specification', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'My Day', exact: true }).click();
  await page.getByRole('button', { name: /Thursday, December 17/ }).click();
  await expect(page.getByText('The day ended with a clear next action.', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Reflection' })).toHaveCount(0);
});
