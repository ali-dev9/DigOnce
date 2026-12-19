import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import ward from '../src/ward.json' with { type: 'json' };

const base = process.env.DIGONCE_URL ?? 'http://127.0.0.1:4173';
const browser = [
  process.env.DIGONCE_BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((path) => path && existsSync(path));

if (!browser) throw new Error('Set DIGONCE_BROWSER to the path of an installed Chromium browser.');

const output = resolve('.runtime/browser-checks');
mkdirSync(output, { recursive: true });

async function open(viewport, reducedMotion = 'no-preference') {
  const profile = mkdtempSync(resolve(output, 'profile-'));
  const context = await chromium.launchPersistentContext(profile, {
    executablePath: browser, headless: true, viewport, reducedMotion, timezoneId: 'Asia/Karachi',
    downloadsPath: output, args: ['--disable-breakpad', '--disable-crash-reporter'],
    env: { ...process.env, TEMP: output, TMP: output, TMPDIR: output },
  });
  const [page] = context.pages();
  page.setDefaultTimeout(7000);
  return { context, page };
}

async function hasText(locator, text) {
  await locator.filter({ hasText: text }).first().waitFor({ state: 'visible' });
}

async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'The page should fit the browser width.');
}

const desktop = await open({ width: 1440, height: 950 });
try {
  const { page } = desktop;
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base);
  await page.getByRole('heading', { name: 'Workboard', exact: true }).waitFor();
  await hasText(page.locator('.decision-panel'), 'No utility orders recorded for this segment');
  assert.equal(await page.getByText('Ready for review', { exact: true }).count(), 0);
  await hasText(page.getByRole('row').filter({ hasText: 'Road paving' }), 'No utility orders');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to main content');
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  await checkWidth(page);
  await page.screenshot({ path: resolve(output, 'workboard.png'), fullPage: true });

  await page.getByRole('button', { name: 'New work order' }).click();
  await page.getByLabel('Work excerpt').fill(ward.examples[0].excerpt);
  await page.getByRole('button', { name: 'Analyze excerpt' }).click();
  await page.getByRole('heading', { name: 'Saved demo suggestion' }).waitFor();
  assert.equal(await page.getByLabel('Job type').inputValue(), 'water');
  assert.equal(await page.getByLabel('Street segment').inputValue(), 'market-service-lane');
  assert.equal(await page.getByLabel('Start date').inputValue(), '2026-12-30');
  assert.equal(await page.getByLabel('Expected finish').inputValue(), '');
  await hasText(page.locator('.review-status'), 'Needs confirmation');
  assert.equal(await page.getByLabel('Expected finish').getAttribute('aria-describedby'), 'missing-finish');
  assert.equal(await page.locator('.example-list').evaluate((list) => list.open), false);
  await page.screenshot({ path: resolve(output, 'work-order.png'), fullPage: true });

  await page.getByLabel('Expected finish').fill('2026-12-31');
  await page.getByRole('button', { name: 'Confirm work order' }).click();
  await hasText(page.locator('.schedule-result'), 'Scheduling conflict');
  await hasText(page.locator('.schedule-result'), '31 Dec 2026');
  assert.equal(await page.getByRole('button', { name: 'Market Service Lane' }).getAttribute('aria-pressed'), 'true');
  const previousPosition = await page.locator('.paving-card').boundingBox();
  const timelineTop = (await page.locator('.timeline-panel').boundingBox()).y;
  const tickLabels = await page.locator('.timeline-axis').textContent();
  const utilityBar = await page.locator('.utility-track span').boundingBox();
  const proposed = page.getByLabel('Proposed paving date');
  await proposed.fill('2027-01-02');
  await hasText(page.locator('.schedule-result'), 'Ready for review');
  await page.waitForFunction((x) => document.querySelector('.paving-card').getBoundingClientRect().x > x + 40, previousPosition.x);
  assert.equal(await page.locator('.timeline-axis').textContent(), tickLabels);
  const revisedUtilityBar = await page.locator('.utility-track span').boundingBox();
  assert(Math.abs(revisedUtilityBar.x - utilityBar.x) < 1 && Math.abs(revisedUtilityBar.width - utilityBar.width) < 1);
  assert(Math.abs((await page.locator('.timeline-panel').boundingBox()).y - timelineTop) < 1,
    'The timeline should stay in place when the proposed result changes.');
  await page.screenshot({ path: resolve(output, 'conflict-preview.png'), fullPage: true });

  await page.reload();
  assert.equal(await proposed.inputValue(), '2026-12-28');
  await hasText(page.locator('.schedule-result'), 'Scheduling conflict');
  await hasText(page.locator('.timeline-orders'), '31 Dec 2026');
  await proposed.fill('2027-01-02');
  await page.getByRole('button', { name: 'Save revision' }).click();
  await hasText(page.locator('.page-notice'), 'Paving revision saved');
  await page.reload();
  assert.equal(await proposed.inputValue(), '2027-01-02');
  await hasText(page.locator('.schedule-result'), 'Ready for review');

  await page.getByRole('navigation').getByRole('link', { name: 'Workboard' }).click();
  await hasText(page.locator('.decision-panel'), 'Ready for review');
  assert.equal(await page.getByText('No utility orders recorded for this segment').count(), 0);
  const ordersLink = page.getByRole('navigation').getByRole('link', { name: 'Work Orders' });
  await ordersLink.click();
  await page.getByRole('button', { name: 'Nearby Main Road' }).click();
  assert.equal(await page.getByLabel('Street segment').inputValue(), 'main-road');
  await page.getByRole('button', { name: 'Confirm work order' }).click();
  await hasText(page.locator('.schedule-result'), 'Ready for review');
  await hasText(page.locator('.nearby-note'), '2 nearby jobs');
  assert.equal(await page.getByRole('button', { name: 'Main Road', exact: true }).getAttribute('aria-pressed'), 'true');

  await ordersLink.click();
  await page.getByRole('button', { name: 'Ambiguous location' }).click();
  assert.equal(await page.getByLabel('Street segment').inputValue(), '');
  assert.equal(await page.getByLabel('Start date').inputValue(), '');
  assert.equal(await page.getByLabel('Expected finish').inputValue(), '');
  assert.equal(await page.getByLabel('Date condition').inputValue(), 'receipt ke 5 din ke andar');
  await page.getByRole('button', { name: 'Confirm work order' }).click();
  await hasText(page.locator('.review-status'), 'Choose the street segment');
  assert.equal(await page.getByLabel('Street segment').evaluate((input) => input.validity.valueMissing), true);

  await page.getByLabel('Work excerpt').fill('Gas crew will call with a finish date.');
  await page.getByRole('button', { name: 'Analyze excerpt' }).click();
  await hasText(page.locator('.form-message'), 'Live AI is unavailable');
  await page.getByRole('button', { name: 'Enter manually' }).click();
  await page.getByLabel('Source reference').fill('Manual test notice');
  await page.getByLabel('Agency').fill('Gas Utility');
  await page.getByLabel('Job type').selectOption('gas');
  await page.getByLabel('Street segment').selectOption('market-service-lane');
  await page.getByLabel('Permit reference').fill('DEMO-7');
  await page.getByLabel('Restoration owner').fill('Gas Utility');
  await page.getByRole('button', { name: 'Confirm work order' }).click();
  await hasText(page.locator('.schedule-result'), 'Needs confirmation');
  await page.getByRole('button', { name: 'Confirm expected finish for Gas repair' }).click();
  assert.equal(await page.getByLabel('Permit reference').inputValue(), 'DEMO-7');
  assert.equal(await page.getByLabel('Restoration owner').inputValue(), 'Gas Utility');

  // A Worker response after the former 11-second browser deadline should still render.
  const slowExcerpt = 'Water Utility will repair the test pipe on Market Service Lane.';
  await page.route('**/api/parse-work-order', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 12_000));
    await route.fulfill({ json: {
      suggestion: { agency: 'Water Utility', jobType: 'water', segmentId: 'market-service-lane' },
      evidence: slowExcerpt,
    } });
  }, { times: 1 });
  await page.getByLabel('Work excerpt').fill(slowExcerpt);
  await page.getByRole('button', { name: 'Analyze excerpt' }).click();
  await page.getByRole('heading', { name: 'AI suggestion', exact: true }).waitFor({ timeout: 18_000 });
  assert.equal(await page.getByLabel('Street segment').inputValue(), 'market-service-lane');
  assert.deepEqual(errors, []);
  console.log('Desktop passed: neutral empty Workboard, keyboard focus, pasted fixture, street highlight, timeline move, cross-year preview, persistence, nearby case, ambiguity, fallback, manual entry, and a delayed AI suggestion.');
} finally {
  await desktop.context.close();
}

const mobile = await open({ width: 390, height: 844 }, 'reduce');
try {
  const { page } = mobile;
  await page.goto(base);
  await page.getByRole('heading', { name: 'Workboard', exact: true }).waitFor();
  await checkWidth(page);
  await page.getByRole('navigation').getByRole('link', { name: 'Work Orders' }).click();
  await page.getByRole('button', { name: 'Market lane · demo' }).click();
  await hasText(page.locator('.review-status'), 'Needs confirmation');
  await checkWidth(page);
  await page.screenshot({ path: resolve(output, 'work-order-mobile.png'), fullPage: true });
  await page.getByLabel('Expected finish').fill('2026-12-31');
  await page.getByRole('button', { name: 'Confirm work order' }).click();
  await hasText(page.locator('.schedule-result'), 'Scheduling conflict');
  await checkWidth(page);
  assert(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
  const position = await page.locator('.paving-card').boundingBox();
  await page.getByLabel('Proposed paving date').fill('2027-01-02');
  await hasText(page.locator('.schedule-result'), 'Ready for review');
  assert.equal(await page.locator('#proposed-date-text').textContent(), '2 Jan 2027');
  assert(await page.evaluate(() => document.querySelector('.timeline-panel').getBoundingClientRect().top <
    document.querySelector('.conflict-map').getBoundingClientRect().top));
  const revised = await page.locator('.paving-card').boundingBox();
  assert(revised.x > position.x + 25, 'Reduced motion should position the paving card immediately.');
  await page.screenshot({ path: resolve(output, 'conflicts-mobile.png'), fullPage: true });
  await page.setViewportSize({ width: 320, height: 750 });
  for (const heading of ['Workboard', 'Work Orders', 'Conflicts']) {
    await page.getByRole('navigation').getByRole('link', { name: heading }).click();
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    await checkWidth(page);
  }
  const currentDate = await page.locator('.schedule-dates > div:first-child strong').boundingBox();
  const proposedDate = await page.locator('#proposed-date-text').boundingBox();
  assert.equal(proposedDate.y, currentDate.y, 'Both date summaries should align at 320 px.');
  const reset = await page.getByRole('button', { name: 'Reset preview' }).boundingBox();
  const save = await page.getByRole('button', { name: 'Save revision' }).boundingBox();
  assert.equal(reset.y, save.y, 'Reset and save should share a row at 320 px.');
  console.log('Mobile passed: 390 px and 320 px layouts, saved example, visible conflict and reduced-motion date preview.');
} finally {
  await mobile.context.close();
}

