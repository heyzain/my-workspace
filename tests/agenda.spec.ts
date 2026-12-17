import { expect, test } from '@playwright/test';

test('Today’s Focus and My Day share tasks across reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: 'Today’s Focus' }).getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Task', { exact: true }).fill('Verify the daily workspace');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(page.getByText('Verify the daily workspace', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'My Day', exact: true }).click();
  await page.getByRole('button', { name: 'Complete Verify the daily workspace' }).click();
  await page.getByRole('button', { name: 'Work Log', exact: true }).click();
  await expect(page.getByText('Completed: Verify the daily workspace', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Reopen Verify the daily workspace' })).toBeVisible();
});

test('Tomorrow rolls into Today while unfinished tasks carry over', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 17, 14) });
  await page.goto('/');
  const focus = page.getByRole('region', { name: 'Today’s Focus' });
  await focus.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Task', { exact: true }).fill('Plan the next day');
  await page.getByRole('combobox', { name: 'When', exact: true }).selectOption('tomorrow');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(focus.getByText('Plan the next day')).toHaveCount(0);
  await page.clock.setSystemTime(new Date(2026, 11, 18, 9));
  await page.reload();
  await expect(focus.getByText('Plan the next day', { exact: true })).toBeVisible();
  const carry = focus.getByText('Complete API integration for EventSeat', { exact: true }).locator('..');
  await expect(carry).toContainText('Carried over');
});

test('deadlines persist in their own workspace', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add deadline' }).click();
  await page.getByLabel('What is due?').fill('Check milestone notes');
  await page.getByLabel('Date', { exact: true }).fill('2027-01-09');
  await page.getByRole('button', { name: 'Add deadline', exact: true }).last().click();
  await expect(page.getByText('Check milestone notes', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Personal', exact: true }).click();
  await expect(page.getByText('Check milestone notes', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Check milestone notes', { exact: true })).toBeVisible();
});
