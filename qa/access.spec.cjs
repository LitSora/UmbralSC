const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8000/index.html#herramientas-velasatar';
for(const width of [320,390,1440])test('guest access preview '+width,async({page})=>{
  const calls=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('.supabase.co/'))calls.push(r.method())});
  await page.setViewportSize({width,height:width===320?568:width===390?844:900});
  await page.goto(url);
  const panel=page.locator('#access'),trigger=page.locator('#account-open');
  const snapshot=()=>page.evaluate(()=>JSON.stringify([location.href,{...localStorage},{...sessionStorage}]));
  const before=await snapshot();
  await expect(panel).toBeHidden();
  await expect(trigger).toBeInViewport();
  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('input,form,textarea,[contenteditable]')).toHaveCount(0);
  await expect(page.locator('#access-close')).toBeFocused();
  for(const mode of ['login','signup','reset']){
    if(mode==='signup')await panel.locator('[data-access=signup]').click();
    if(mode==='reset')await panel.locator('#ac-recover').click();
    await expect(panel.locator('#ac-submit')).toBeDisabled();
    await expect(panel.locator('#ac-password')).toBeVisible({visible:mode!=='reset'});
    expect(await panel.evaluate(n=>n.scrollWidth-n.clientWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({path:'visual/account-'+width+'-'+mode+'.png'});
  }
  await panel.locator('#ac-recover').click();
  await expect(panel.locator('[data-access=login]')).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.click('#access-guest');
  await expect(panel).toBeHidden();
  await expect(page.locator('#herramientas-velasatar')).toBeVisible();
  expect(await snapshot()).toBe(before);
  expect(calls).toEqual([]);
  expect(errors).toEqual([]);
});
test('light theme, keyboard and close button',async({page})=>{
  await page.goto(url);
  await page.click('#theme');
  await page.focus('#account-open');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-access=login]')).toBeFocused();
  await page.screenshot({path:'visual/account-light.png'});
  await page.click('#access-close');
  await expect(page.locator('#account-open')).toBeFocused();
});
