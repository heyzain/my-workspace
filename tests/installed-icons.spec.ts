import { expect, test } from '@playwright/test';

const iconPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAEElEQVR4AQEFAPr/ABlk5v8EYAJjIvgUtwAAAABJRU5ErkJggg==';

test('a Windows icon is reused from the picker in the dock and Quick Access', async ({ page }) => {
  await page.addInitScript(({ icon }) => {
    const reads: string[][] = [];
    Object.assign(window, {
      isTauri: true,
      workspaceIconReads: reads,
      __TAURI_INTERNALS__: {
        invoke(command: string, args: { appIds?: string[] }) {
          if (command === 'list_installed_apps') return Promise.resolve([
            { id: 'test-calculator', name: 'Calculator' }, { id: 'test-no-icon', name: 'No Icon' },
          ]);
          if (command === 'get_installed_app_icons') {
            if (args.appIds) reads.push(args.appIds);
            return Promise.resolve(args.appIds?.includes('test-calculator') ? { 'test-calculator': icon } : {});
          }
          return Promise.reject('Unexpected command');
        },
      },
    });
  }, { icon: iconPng });
  await page.goto('/');
  await page.getByRole('button', { name: 'Quick Access', exact: true }).click();
  await page.getByRole('button', { name: 'Add installed app', exact: true }).click();
  const picker = page.getByRole('dialog', { name: 'Add installed app' });
  const calculator = picker.getByRole('button', { name: 'Calculator', exact: true });
  await expect(calculator.locator('img[data-native-app-icon]')).toBeVisible();
  await expect(picker.getByRole('button', { name: 'No Icon', exact: true }).locator('svg')).toBeVisible();
  await calculator.click();
  await picker.getByRole('button', { name: 'Add app', exact: true }).click();
  const dock = page.getByRole('navigation', { name: 'Primary' });
  await expect(dock.getByRole('button', { name: 'Launch Calculator', exact: true }).locator('img[data-native-app-icon]')).toBeVisible();
  await expect(page.locator('.sc').filter({ hasText: 'Calculator' }).locator('img[data-native-app-icon]')).toBeVisible();
  const reads = await page.evaluate(() => Reflect.get(window, 'workspaceIconReads') as string[][]);
  expect(reads.flat().filter(id => id === 'test-calculator')).toHaveLength(1);
});
