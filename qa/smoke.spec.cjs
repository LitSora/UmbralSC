const { test, expect } = require('@playwright/test');
const url='http://127.0.0.1:8000/index.html';
for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
 test('initial render '+viewport.width, async ({page}) => {
  await page.setViewportSize(viewport);
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  const response=await page.goto(url,{waitUntil:'domcontentloaded'});
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/Umbral/i);
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('#navigation')).toHaveCount(1);
  await page.waitForLoadState('load');
  expect(errors).toEqual([]);
 });
}
test('primary navigation targets exist', async ({page})=>{
 await page.goto(url);
 const missing=await page.locator('a.side-primary[href^="#"]').evaluateAll(links=>links.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash));
 expect(missing).toEqual([]);
});
test('embedded JSON is parseable', async ({page})=>{
 await page.goto(url);
 const invalid=await page.locator('script[type="application/json"]').evaluateAll(nodes=>nodes.flatMap(n=>{try{JSON.parse(n.textContent);return []}catch{return [n.id]}}));
 expect(invalid).toEqual([]);
});
test('theme changes on click', async ({page})=>{
 await page.goto(url);
 const root=page.locator('html');
 const before=await root.getAttribute('data-theme');
 await page.locator('#theme').click();
 await expect(root).not.toHaveAttribute('data-theme',before);
});

test('theme persists after reload', async ({page})=>{
 await page.goto(url);
 await page.locator('#theme').click();
 const theme=await page.locator('html').getAttribute('data-theme');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
});
test('mobile menu opens and closes', async ({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(url);
 const menu=page.locator('#toggle-nav');
 await expect(menu).toHaveAttribute('aria-expanded','false');
 await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','true');
 await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','false');
});
test('search positive and negative cases', async ({page})=>{
 await page.goto(url+'#buscar');
 const search=page.locator('#search');
 await search.fill('nave');
 await expect(page.locator('#search-results a').first()).toBeVisible();
 await search.fill('zzzz-no-match-987654321');
 await expect(page.locator('#search-results')).toContainText('No hay coincidencias');
 await search.fill('a');
 await expect(page.locator('#search-results')).toContainText('Introduce al menos dos caracteres');
});
test('primary navigation click changes route', async ({page})=>{
 await page.goto(url);
 await page.locator('a.side-primary[href="#esencial"]').click();
 await expect(page).toHaveURL(/#esencial$/);
 await expect(page.locator('#esencial')).toBeVisible();
});
