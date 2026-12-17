import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

const name = process.env.WORKSPACE_NATIVE_TEST_APP ?? 'Notepad';
await withNativeProfile(async run => {
  await run(async page => {
    await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible();
    const rejected = await page.evaluate(async () => {
      const api = Reflect.get(window, '__TAURI_INTERNALS__');
      try {
        await api.invoke('launch_installed_app', { appId: 'my-workspace-missing-test-app' });
        return false;
      } catch (error) {
        return String(error).includes('no longer lists');
      }
    });
    expect(rejected).toBe(true);
    await page.getByRole('button', { name: 'Quick Access', exact: true }).click();
    await page.getByRole('button', { name: 'Add installed app' }).click();
    const picker = page.getByRole('dialog', { name: 'Add installed app' });
    await picker.getByRole('textbox', { name: 'Search installed apps' }).fill(name);
    await picker.getByRole('button', { name, exact: true }).click({ timeout: 20000 });
    await picker.getByRole('button', { name: 'Add app', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Launch ' + name, exact: true })).toBeVisible();
  });
  await run(async page => {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Launch ' + name, exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Launch requested: ' + name, { timeout: 15000 });
  });
});
console.log('Windows catalog selection persisted, launch was accepted, and an unknown ID was rejected.');
