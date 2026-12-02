import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const candidateDir = process.env.CORE_CANDIDATE_DIR;
const candidate = new Map();
if (candidateDir) {
  const manifest = JSON.parse(await readFile(resolve(candidateDir, 'core-manifest.json'), 'utf8'));
  const released = JSON.parse(await readFile('core-manifest.json', 'utf8'));
  assert.equal(manifest.releaseStatus, 'unreleased');
  assert.deepEqual(manifest.allowlist, released.allowlist);
  for (const path of manifest.allowlist) {
    const bytes = await readFile(resolve(candidateDir, path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest.checksums[path]);
    candidate.set(path, bytes);
  }
}

const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
  const type = mime[extname(path)];
  if (!type || !/^[a-zA-Z0-9._/-]+$/.test(path) || path.split('/').includes('..')) {
    res.writeHead(404).end();
    return;
  }
  try {
    const bytes = candidate.get(path) ?? await readFile(path);
    res.writeHead(200, { 'Content-Type': type }).end(bytes);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

let browser;
try {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await browser.newPage({ viewport: { width: 320, height: 640 }, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => route.request().url().startsWith(`${origin}/`) ? route.continue() : route.abort());
  await page.goto(origin);
  page.setDefaultTimeout(6000);
  try { await page.locator('#screen-setup').waitFor(); } catch (e) { console.error(errors); throw e; }
  const password = 'Synthetic-demo-password-42';
  const setup = page.locator('#form-setup-new');
  await setup.locator('[name=password]').fill(password);
  await setup.locator('[name=confirm]').fill(password);
  await setup.locator('[type=submit]').click();
  const field = page.getByRole('textbox', { name: 'Nieuw item' });
  await field.fill('Synthetisch taakitem');
  await page.getByRole('button', { name: 'Toevoegen' }).click();
  await page.getByRole('checkbox', { name: 'Synthetisch taakitem' }).waitFor();
  await page.getByRole('button', { name: 'Volledige weergave' }).click();
  assert.equal(await page.getByRole('button', { name: 'Volledige weergave' }).getAttribute('aria-pressed'), 'true');
  await page.getByText('Details', { exact: true }).click();
  await page.getByText('Status: open', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Klaar', exact: true }).click();
  await page.getByText('Geen items met dit filter').waitFor();
  await page.getByRole('button', { name: 'Toon alle items' }).click();
  assert.equal(await field.evaluate(el => document.activeElement === el), true);
  await page.getByRole('checkbox', { name: 'Synthetisch taakitem' }).check();
  await page.locator('[data-screen=summary]').click();
  await page.getByText('Open: 0 · Klaar: 1').waitFor();
  if (candidateDir) {
    await page.getByRole('combobox', { name: 'Thema' }).selectOption('black');
    assert.equal(await page.locator('html').getAttribute('data-pwa-theme'), 'black');
    const trigger = page.getByRole('button', { name: 'Grafiek vergroten' });
    await trigger.press('Enter');
    await page.getByRole('dialog', { name: 'Stand' }).getByRole('img', { name: '0 open, 1 klaar' }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog', { name: 'Stand' }).waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(async () => {
      const v = await import('/js/core/vault.js');
      try { await v.setData({ schema: 1, items: [{ invalid: true }] }); } catch { return v.getData().items.length === 1; }
      return false;
    }), true);
  } else {
    assert.equal(await page.getByRole('button', { name: 'Grafiek vergroten' }).count(), 0);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  await page.locator('#form-unlock [name=password]').fill(password);
  await page.locator('#form-unlock [type=submit]').click();
  await page.getByRole('checkbox', { name: 'Synthetisch taakitem' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Volledige weergave' }).getAttribute('aria-pressed'), 'true');
  if (candidateDir) {
    assert.equal(await page.locator('html').getAttribute('data-pwa-theme'), 'black');
    await page.evaluate(async (password) => {
      const { createVault } = await import('/js/core/vault-factory.js');
      const { KEYS } = await import('/js/core/vault.js');
      const source = createVault({ storagePrefix: 'demo-invalid-fixture', kdfIterations: 100000 });
      try {
        await source.create(password, { schema: 1, items: [{ invalid: true }] });
        localStorage.setItem(KEYS.vault, JSON.stringify(source.getEnvelope()));
      } finally { await source.reset(); await source.dispose(); }
    }, password);
    await page.reload();
    await page.locator('#form-unlock [name=password]').fill(password);
    await page.locator('#form-unlock [type=submit]').click();
    await page.locator('#btn-invalid-payload-export').waitFor();
    assert.equal(await page.locator('#screen-app').isVisible(), false);
  }
  assert.deepEqual(errors, []);
  console.log(`PASS: Template-demo (${candidateDir ? 'Core-kandidaat' : 'officiële Core-pin'})`);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
