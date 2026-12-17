import { expect } from '@playwright/test';
import { chromium } from 'playwright';

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Expected a local debugging port.');
const browser = await chromium.connectOverCDP('http://127.0.0.1:' + port, { timeout: 15000 });
try {
  const context = browser.contexts()[0];
  if (!context) throw new Error('Native WebView context not found.');
  const page = context.pages()[0] ?? await context.waitForEvent('page', { timeout: 15000 });
  await expect(page.getByRole('heading', { name: 'Implement booking flow' })).toBeVisible({ timeout: 12000 });
  await page.getByRole('button', { name: 'Personal', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Chapter 4' })).toBeVisible();
  await page.getByRole('button', { name: 'Personal', exact: true }).press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('textbox', { name: 'Search pages' }).press('Escape');
  const size = () => page.evaluate(() => [innerWidth, innerHeight]);
  const start = await size();
  await page.getByRole('button', { name: 'Maximize or restore' }).click();
  await expect.poll(size).not.toEqual(start);
  await page.getByRole('button', { name: 'Maximize or restore' }).click();
  await expect.poll(size).toEqual(start);
  console.log('Native WebView, workspace switch, search, maximize and restore verified.');
  const closed = page.waitForEvent('close', { timeout: 8000 });
  await Promise.all([closed, page.getByRole('button', { name: 'Close', exact: true }).click()
    .catch(error => { if (!page.isClosed()) throw error; })]);
} finally {
  await browser.close().catch(() => undefined);
}
