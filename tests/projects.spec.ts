import { expect, test } from '@playwright/test';

test('projects are separate for Work and Personal and survive a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await page.getByRole('button', { name: 'New project', exact: true }).first().click();
  await page.getByLabel('Name', { exact: true }).fill('Desktop build');
  await page.getByLabel('Description').fill('Build and verify the desktop project');
  await page.getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByRole('heading', { name: 'Desktop build' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await expect(page.getByRole('button', { name: /Desktop build/ })).toBeVisible();
  await page.getByRole('button', { name: 'Personal', exact: true }).click();
  await expect(page.getByRole('button', { name: /Desktop build/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Reading List/ })).toBeVisible();
});

test('resuming preserves resources, checkpoints, and the next action after restart', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Resume Work' }).click();
  await expect(page.getByText('Context restored')).toBeVisible();
  await page.getByRole('button', { name: 'Start timer (optional)' }).click();
  await expect(page.getByRole('button', { name: 'Stop timer' })).toBeVisible();
  await page.getByRole('button', { name: 'Checkpoint' }).click();
  await page.getByLabel('What did you just finish?').fill('Windows smoke verified.');
  await page.getByRole('button', { name: 'Save checkpoint' }).click();
  await expect(page.getByText('Windows smoke verified.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save progress', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('What should you do next?').fill('Build the next feature.');
  await dialog.getByRole('button', { name: 'Save progress' }).click();
  await page.reload();
  await expect(page.getByText('Build the next feature.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resume Work' })).toBeVisible();
});
