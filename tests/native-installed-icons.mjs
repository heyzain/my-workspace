import { expect } from '@playwright/test';
import { withNativeProfile } from './native-harness.mjs';

async function pngOf(icon) {
  await expect(icon).toBeVisible({ timeout: 20000 });
  await expect.poll(() => icon.evaluate(image => image.naturalWidth), { timeout: 10000 }).toBeGreaterThan(16);
  const source = await icon.getAttribute('src');
  expect(source).toMatch(/^data:image\/png;base64,iVBORw0KGgo/);
  return source;
}

let calculator;
await withNativeProfile(async run => {
  await run(async page => {
    await page.getByRole('button', { name: 'Quick Access', exact: true }).click();
    await page.getByRole('button', { name: 'Add installed app', exact: true }).click();
    const picker = page.getByRole('dialog', { name: 'Add installed app' });
    const search = picker.getByRole('textbox', { name: 'Search installed apps' });
    await search.fill('Notepad');
    const notepad = await pngOf(picker.getByRole('button', { name: 'Notepad', exact: true }).locator('img[data-native-app-icon]'));
    await search.fill('Calculator');
    const result = picker.getByRole('button', { name: 'Calculator', exact: true });
    calculator = await pngOf(result.locator('img[data-native-app-icon]'));
    expect(calculator).not.toBe(notepad);
    await result.click();
    await picker.getByRole('button', { name: 'Add app', exact: true }).click();
    const dock = page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Launch Calculator' });
    expect(await pngOf(dock.locator('img[data-native-app-icon]'))).toBe(calculator);
    expect(await pngOf(page.locator('.sc').filter({ hasText: 'Calculator' }).locator('img[data-native-app-icon]'))).toBe(calculator);
  });
  await run(async page => {
    const dock = page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Launch Calculator' });
    expect(await pngOf(dock.locator('img[data-native-app-icon]'))).toBe(calculator);
  });
});
console.log('Distinct Windows Calculator and Notepad icons loaded; the Calculator icon was reused in the picker, card and dock after restart.');
