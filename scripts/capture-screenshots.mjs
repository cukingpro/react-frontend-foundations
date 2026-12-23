import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.SCREENSHOT_BASE_URL ?? 'http://127.0.0.1:3100';
const outDir = path.resolve('docs/screenshots');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
}

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  await page.goto(baseURL + '/login', { waitUntil: 'networkidle' });
  await settle(page);
  await page.screenshot({ path: path.join(outDir, 'login.png'), fullPage: true });

  await page.getByLabel('Email address').fill('admin@sqdemo.dev');
  await page.getByLabel('Password', { exact: true }).fill('admin123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/flights$/);
  await page.getByRole('link', { name: 'SQ 186', exact: true }).first().waitFor();
  await settle(page);
  await page.screenshot({ path: path.join(outDir, 'flights-list.png'), fullPage: true });

  await page.goto(baseURL + '/flights/flt_002', { waitUntil: 'networkidle' });
  await page.getByText('Live status').waitFor();
  await settle(page);
  await page.screenshot({ path: path.join(outDir, 'flight-detail.png'), fullPage: true });

  await page.goto(baseURL + '/flights/new', { waitUntil: 'networkidle' });
  await page.getByLabel(/flight number/i).fill('SQ 186');
  await page.getByLabel(/^gate$/i).fill('A12');
  await page.getByLabel(/operations notes/i).fill('Priority flight for the evening departure bank.');
  await settle(page);
  await page.screenshot({ path: path.join(outDir, 'flight-form.png'), fullPage: true });

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto(baseURL + '/login', { waitUntil: 'networkidle' });
  await mobilePage.getByLabel('Email address').fill('admin@sqdemo.dev');
  await mobilePage.getByLabel('Password', { exact: true }).fill('admin123');
  await mobilePage.getByRole('button', { name: 'Sign in' }).click();
  await mobilePage.waitForURL(/\/flights$/);
  await mobilePage.getByRole('link', { name: 'SQ 186', exact: true }).first().waitFor();
  await settle(mobilePage);
  await mobilePage.screenshot({ path: path.join(outDir, 'flights-mobile.png'), fullPage: false });
  await mobileContext.close();

  await context.close();
} finally {
  await browser.close();
}
console.log('Screenshots written to', outDir);
