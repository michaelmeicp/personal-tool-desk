const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const browserChannel = process.env.MSSIM_BROWSER || 'chrome';
const appFile = process.env.MSSIM_APP_PATH || path.resolve('site/mulesoft-simulator/index.html');
const fileUrl = pathToFileURL(appFile).href;
const httpUrl = process.env.MSSIM_LOCAL_HTTP || 'http://127.0.0.1:8754/mulesoft-simulator/';
const targetUrl = process.env.MSSIM_APP_URL;
const moduleNames = [
  'Design Center', 'Exchange', 'Code Builder / Studio', 'Runtime Manager', 'API Manager',
  'Monitoring', 'Visualizer', 'Access Management', 'Anypoint MQ'
];

const byButton = (scope, name) => scope.getByRole('button', { name, exact: true });
const byTab = (scope, name) => scope.getByRole('tab', { name, exact: true });
const logConsole = (page) => page.locator('#main').getByLabel('Runtime logs');

async function openModule(page, name) {
  await byButton(page, 'App switcher').click();
  const menu = page.locator('#switcher');
  await byButton(menu, name).click();
  await menu.waitFor({ state: 'hidden' });
}

async function checkNavigation(page, main) {
  for (const name of moduleNames) {
    await openModule(page, name);
    assert((await main.innerText()).trim().length > 150, `Empty module ${name}`);
  }
  const guide = page.locator('#guide');
  await byTab(guide, 'Event Log').click();
  assert.match(await guide.innerText(), /Anypoint MQ|Dead-letter queue/i);
}

async function checkStudio(page, main) {
  await openModule(page, 'Code Builder / Studio');
  await byButton(main, 'DataWeave Playground').click();
  const script = main.getByRole('textbox', { name: 'Script', exact: true });
  await main.getByLabel('Input (JSON)').fill('{"tag":"Edge and Chrome 繁體中文"}');
  await script.fill('%dw 2.0\noutput application/json\n---\n{ result: upper(payload.tag) }');
  await page.waitForFunction(() => document.querySelector('#dw-output')?.textContent.includes('EDGE AND CHROME 繁體中文'));
  assert.deepEqual(JSON.parse(await main.getByLabel('DataWeave output').innerText()), { result: 'EDGE AND CHROME 繁體中文' });
  await byButton(main, 'Flow Designer').click();
  const palette = main.getByRole('region', { name: 'Mule Palette' });
  await byButton(palette, 'Set Variable').click();
  const props = main.getByRole('region', { name: 'Processor properties' });
  await props.getByLabel('Variable name').fill('browserProbe');
  await byButton(props, 'Save configuration').click();
  await byTab(main, 'Configuration XML').click();
  const xml = main.getByLabel('Configuration XML');
  assert.match(await xml.innerText(), /browserProbe/);
  assert.match(await xml.innerText(), /kafka:message-listener/);
}

async function checkRuntime(page, main) {
  const correlation = 'qa-native-browser-jackpot';
  const drawer = page.locator('#drawer');
  await byButton(page.locator('#top'), 'Event Injector').click();
  await drawer.getByLabel('Event ID (auto)').fill(correlation);
  await byButton(drawer, 'Send 1 event').click();
  const delivered = drawer.getByRole('row').filter({ hasText: correlation });
  await delivered.getByText('Completed', { exact: true }).waitFor({ state: 'visible', timeout: 12000 });
  assert.match(await delivered.innerText(), /Next \d+/);
  await byTab(drawer, 'Endpoints').click();
  for (const mock of ['qsc', 'fwi']) {
    const activeZone = drawer.locator(`#zones-${mock} .zone.playing[title="${correlation}"]`);
    await activeZone.waitFor({ state: 'visible' });
  }
  await byButton(drawer, 'Close simulator drawer').click();
  await openModule(page, 'Runtime Manager');
  await byButton(page.getByRole('navigation', { name: 'Module sections' }), 'Logs').click();
  await main.getByLabel('Search logs / correlation ID').fill(correlation);
  await logConsole(page).getByText(new RegExp(`correlationId=${correlation}`)).first().waitFor({ state: 'visible' });
  await byButton(main, 'Trace in Visualizer').click();
  const trace = main.getByRole('region', { name: 'Event trace' });
  await trace.waitFor({ state: 'visible' });
  assert.match(await trace.innerText(), /QSC Core · delivered/);
  assert.match(await trace.innerText(), /FWI\/Poppulo · delivered/);
}

async function exercise(page, url, browserVersion) {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => requests.push(request.url()));
  const response = await page.goto(url, { waitUntil: 'load' });
  if (response) assert.equal(response.ok(), true, `HTTP ${response.status()}`);
  assert.equal(await page.title(), 'Anypoint Platform (Simulator)');
  const main = page.locator('#main');
  await main.getByText(/Learning simulator.*Fake data only/).waitFor({ state: 'visible' });
  await checkNavigation(page, main);
  await checkStudio(page, main);
  await checkRuntime(page, main);
  await page.reload();
  await openModule(page, 'Code Builder / Studio');
  await byTab(main, 'Configuration XML').click();
  assert.match(await main.getByLabel('Configuration XML').innerText(), /browserProbe/);
  await page.setViewportSize({ width: 1024, height: 800 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= 1025), 'Horizontal overflow at 1024px');
  assert.doesNotMatch(await main.innerText(), /\bNaN\b|\bundefined\b/);
  assert.deepEqual(errors, [], 'Page and console errors');
  assert.deepEqual(requests.filter(request => request !== url && !request.endsWith('/favicon.ico')), [], 'Unexpected page asset requests');
  console.log(`PASS ${browserChannel} ${browserVersion} at ${url}: nine modules, Guide Event Log, live DataWeave, generated XML, deployed JACKPOT and both mocks, correlation trace, reload persistence, 1024px, console, network`);
}

(async () => {
  const appBytes = await fs.readFile(appFile);
  assert(appBytes.length <= 500_000, `HTML is ${appBytes.length} bytes`);
  console.log(`Tested HTML SHA-256 ${createHash('sha256').update(appBytes).digest('hex')}`);
  const browser = await chromium.launch(process.env.MSSIM_BROWSER_PATH
    ? { executablePath: process.env.MSSIM_BROWSER_PATH, args: ['--no-sandbox'] }
    : { channel: browserChannel, args: ['--no-sandbox'] });
  try {
    for (const url of targetUrl ? [targetUrl] : [fileUrl, httpUrl]) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 970 } });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        await exercise(page, url, browser.version());
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
