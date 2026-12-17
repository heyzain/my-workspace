import { expect, test } from '@playwright/test';

test('pinning a shortcut updates the dock and persists after restart', async ({ page }) => {
  await page.goto('/');
  const dock = page.getByRole('navigation', { name: 'Primary' });
  await dock.getByRole('button', { name: 'Quick Access', exact: true }).click();
  await page.getByRole('button', { name: 'Add shortcut', exact: true }).first().click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Name', { exact: true }).fill('Workspace docs');
  await form.getByRole('combobox', { name: 'Type', exact: true }).selectOption('site');
  await form.getByLabel('Path, URL or command').fill('example.com');
  await form.getByRole('button', { name: 'Add shortcut', exact: true }).click();
  await expect(dock.getByRole('button', { name: 'Launch Workspace docs', exact: true })).toBeVisible();
  await page.reload();
  await expect(dock.getByRole('button', { name: 'Launch Workspace docs', exact: true })).toBeVisible();
  await dock.getByRole('button', { name: 'Launch Workspace docs', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Preview only');
});

test('stacks keep their members without opening external programs', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Quick Access', exact: true }).click();
  await page.getByRole('button', { name: 'New stack', exact: true }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Stack name').fill('Design stack');
  await form.getByRole('button', { name: 'Create stack' }).click();
  const stack = page.getByRole('region', { name: 'Design stack' });
  await stack.getByRole('button', { name: 'Add Figma', exact: true }).click();
  await stack.getByRole('button', { name: 'Launch all' }).click();
  await expect(page.getByRole('status')).toContainText('Preview only');
  await expect(page.getByRole('status')).toContainText('Figma');
  await page.reload();
  await page.getByRole('button', { name: 'Quick Access', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Design stack' }).getByRole('button', { name: 'Remove Figma', exact: true })).toBeVisible();
});
