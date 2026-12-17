import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const calls: Array<{ command: string; args: unknown }> = [];
    Object.assign(window, {
      isTauri: true,
      workspaceNativeCalls: calls,
      __TAURI_INTERNALS__: {
        invoke(command: string, args: unknown) {
          calls.push({ command, args });
          if (command === 'list_installed_apps') return Promise.resolve([
            { id: 'Microsoft.Notepad!App', name: 'Notepad' },
            { id: 'Microsoft.WindowsCalculator!App', name: 'Calculator' },
          ]);
          if (command === 'launch_installed_app') return Promise.resolve();
          return Promise.reject('Unexpected command');
        },
      },
    });
  });
});

test('an installed app is searchable, saved and launched directly from the dock', async ({ page }) => {
  await page.goto('/');
  const dock = page.getByRole('navigation', { name: 'Primary' });
  await dock.getByRole('button', { name: 'Quick Access', exact: true }).click();
  await page.getByRole('button', { name: 'Add installed app' }).click();
  const picker = page.getByRole('dialog', { name: 'Add installed app' });
  await picker.getByRole('textbox', { name: 'Search installed apps' }).fill('note');
  await expect(picker.getByRole('button', { name: 'Calculator', exact: true })).toHaveCount(0);
  await picker.getByRole('button', { name: 'Notepad', exact: true }).click();
  await picker.getByRole('button', { name: 'Add app', exact: true }).click();
  await expect(picker).not.toBeVisible();
  await page.reload();
  await dock.getByRole('button', { name: 'Launch Notepad', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Launch requested: Notepad');
  const calls = await page.evaluate(() => Reflect.get(window, 'workspaceNativeCalls') as unknown[]);
  expect(calls).toContainEqual({ command: 'launch_installed_app', args: { appId: 'Microsoft.Notepad!App' } });
});

test('manually entered executable-looking text is still preview only', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add shortcut', exact: true }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Name', { exact: true }).fill('Manual untrusted path');
  await form.getByLabel('Path, URL or command').fill('C:\\example.exe');
  await form.getByRole('button', { name: 'Add shortcut', exact: true }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Launch Manual untrusted path' }).click();
  await expect(page.getByRole('status')).toContainText('Preview only');
  const calls = await page.evaluate(() => Reflect.get(window, 'workspaceNativeCalls') as unknown[]);
  expect(calls).not.toContainEqual(expect.objectContaining({ command: 'launch_installed_app' }));
});
