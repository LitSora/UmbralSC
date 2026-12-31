const { test, expect } = require('@playwright/test');
for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
 test('initial render '+viewport.width, async ({page}) => {
  await page.setViewportSize(viewport);
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  const response=await page.goto('http://127.0.0.1:8000/index.html',{waitUntil:'domcontentloaded'});
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/Umbral/i);
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('#navigation')).toHaveCount(1);
  await page.waitForLoadState('load');
  expect(errors).toEqual([]);
 });
}
