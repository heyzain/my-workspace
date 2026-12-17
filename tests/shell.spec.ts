import { expect, test } from '@playwright/test';

test('home opens in Work and switches to Personal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible();
  await page.getByRole('button', { name: 'Personal', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Chapter 4' })).toBeVisible();
});

test('each dock button opens the matching view', async ({ page }) => {
  await page.goto('/');
  const dock = page.getByRole('navigation', { name: 'Primary' });
  for (const name of ['My Day', 'Inbox', 'Projects', 'Notes', 'Quick Access', 'Settings']) {
    await dock.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
});

test('window controls remain reachable at a narrow desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
});

test('keyboard search navigates and closes the modal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await page.keyboard.press('Control+k');
  const search = page.getByRole('searchbox').or(page.getByRole('textbox', { name: 'Search pages' }));
  await expect(search).toBeFocused();
  await search.fill('notes');
  await search.press('Enter');
  await expect(page.getByRole('heading', { name: 'Notes', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('home uses bundled fonts and follows light and dark preference', async ({ page }) => {
  const externalRequests: string[] = [];
  await page.route('**/*', route => {
    if (new URL(route.request().url()).hostname === '127.0.0.1') return route.continue();
    externalRequests.push(route.request().url());
    return route.abort();
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const background = () => page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor);
  expect(await background()).toBe('rgb(233, 227, 217)');
  expect(await page.evaluate(() => [...document.fonts].some(face =>
    face.family.includes('Instrument Serif') && face.status === 'loaded'))).toBe(true);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await background()).toBe('rgb(21, 19, 16)');
  expect(externalRequests).toEqual([]);
});
