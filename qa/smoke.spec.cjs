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
