const { test, expect } = require('@playwright/test');
const url = 'http://127.0.0.1:8000/index.html';
test('theme persists after reload', async ({page}) => {
  await page.goto(url);
  const root = page.locator('html');
  const before = await root.getAttribute('data-theme');
  await page.locator('#theme').click();
  await expect(root).not.toHaveAttribute('data-theme', before);
  const selected = await root.getAttribute('data-theme');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', selected);
});
test('global search returns results and handles empty and unknown queries', async ({page}) => {
  await page.goto(url + '#buscar');
  const search = page.locator('#search');
  const results = page.locator('#search-results');
  await search.fill('Aurora');
  await expect(results.locator('a').first()).toBeVisible();
  await search.fill('zzzzqwerty987654321');
  await expect(results).toContainText('No hay coincidencias');
  await search.fill('a');
  await expect(results).toContainText('Introduce al menos dos caracteres');
  await search.fill('');
  await expect(results).toContainText('Prueba una nave');
});
test('fleet filter and reset update the dataset', async ({page}) => {
  await page.goto(url);
  const input = page.locator('#fleet-search');
  // Route to the actual containing chapter rather than assuming a chapter ID.
  const target = await input.evaluate(n => n.closest('section[id], article[id], .ops-panel[id]')?.id);
  expect(target).toBeTruthy();
  await page.goto(url + '#' + target);
  await input.fill('zzzzqwerty987654321');
  await expect(page.locator('#fleet-rows')).toContainText('No hay naves con estos filtros');
  await page.locator('#fleet-reset').click();
  await expect(input).toHaveValue('');
  await expect(page.locator('#fleet-rows input[type=checkbox]').first()).toBeVisible();
});
test('mobile menu opens and closes with Escape', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  const nav = page.locator('#navigation');
  await page.locator('#toggle-nav').click();
  await expect(nav).toHaveClass(/\bopen\b/);
  await page.keyboard.press('Escape');
  await expect(nav).not.toHaveClass(/\bopen\b/);
});
