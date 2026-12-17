import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { expect } from '@playwright/test';

const directory = join(process.cwd(), 'src-tauri', 'target');
const profile = await mkdtemp(join(directory, 'projects-smoke-'));
const executable = join(directory, 'debug', 'rustapp.exe');
const next = 'Continue after native restart.';

async function run(check) {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(executable, [], { windowsHide: true, stdio: 'ignore', env: {
    ...process.env, WEBVIEW2_USER_DATA_FOLDER: profile,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-address=127.0.0.1 --remote-debugging-port=' + port,
  } });
  let spawnError;
  child.once('error', error => { spawnError = error; });
  const exited = new Promise(resolve => child.once('close', resolve));
  let browser;
  try {
    const until = Date.now() + 25000;
    let ready = false;
    while (!spawnError && child.exitCode === null && Date.now() < until) {
      try { ready = (await fetch(base + '/json/version', { signal: AbortSignal.timeout(700) })).ok; } catch { /* startup */ }
      if (ready) break;
      await delay(200);
    }
    if (!ready) throw spawnError ?? new Error('Isolated Windows WebView did not start.');
    browser = await chromium.connectOverCDP(base, { timeout: 10000 });
    const context = browser.contexts()[0];
    if (!context) throw new Error('Native WebView context not found.');
    const page = context.pages()[0] ?? await context.waitForEvent('page', { timeout: 10000 });
    await check(page);
    await page.getByRole('button', { name: 'Close', exact: true }).click().catch(error => {
      if (!page.isClosed()) throw error;
    });
    const exit = await Promise.race([exited, delay(6000, 'timeout')]);
    if (exit !== 0) throw new Error('Windows app did not exit normally: ' + exit);
  } finally {
    await browser?.close().catch(() => undefined);
    if (child.exitCode === null && child.pid) child.kill();
    await Promise.race([exited, delay(4000)]);
  }
}

try {
  await run(async page => {
    await page.getByRole('button', { name: 'Resume Work' }).click();
    await expect(page.getByText('Context restored')).toBeVisible();
    await page.getByRole('button', { name: 'Save progress', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('What should you do next?').fill(next);
    await dialog.getByRole('button', { name: 'Save progress' }).click();
    await expect(page.getByText(next, { exact: true })).toBeVisible();
  });
  await run(async page => {
    await expect(page.getByText(next, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resume Work' })).toBeVisible();
  });
  console.log('Native project next action survived a full Windows app restart.');
} finally {
  await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 }).catch(() => undefined);
}
