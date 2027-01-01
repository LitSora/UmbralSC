const {test,expect}=require('@playwright/test');
const endpoint='https://yobxvnbwtosfuocbhkju.supabase.co/auth/v1/settings';
const url='http://127.0.0.1:8000/index.html#herramientas-inicio';
const snapshot=page=>page.evaluate(()=>JSON.stringify({...localStorage}));
test('opt-in only, no cookies, referrer, profile or automatic retry',async({page})=>{
  const requests=[];
  await page.route('**/*.supabase.co/**',async route=>{
    const req=route.request();
    requests.push(req);
    await route.fulfill({json:{disable_signup:false,external:{}}});
  });
  await page.goto(url);
  const initial=await snapshot(page);
  expect(requests.length).toBe(0);
  await page.click('#backend-check');
  await expect(page.locator('#backend-status')).toContainText('Backend responde');
  expect(requests.length).toBe(1);
  const req=requests[0],h=await req.allHeaders();
  expect(req.url()).toBe(endpoint);
  expect(req.method()).toBe('GET');
  expect(req.postData()).toBeNull();
  expect(h.apikey?.startsWith('sb_publishable_')).toBe(true);
  for(const name of ['authorization','cookie','referer'])expect(h[name]).toBeUndefined();
  expect(await snapshot(page)).toBe(initial);
});
for(const [name,response,match] of [
  ['offline',null,'No se ha podido'],
  ['limited',{status:429},'límite'],
  ['invalid',{json:{error:'unexpected'}},'validar'],
  ['redirect',{status:302,headers:{location:'https://example.invalid/'}},'No se ha podido']
])test('local fallback '+name,async({page})=>{
  let count=0;
  await page.route(endpoint,r=>{count++;return response?r.fulfill(response):r.abort()});
  await page.goto(url);
  const initial=await snapshot(page);
  await page.click('#backend-check');
  await expect(page.locator('#backend-status')).toContainText(match);
  await expect(page.locator('#backend-check')).toBeEnabled();
  expect(count).toBe(1);
  expect(await snapshot(page)).toBe(initial);
});
test('timeout and duplicate click',async({page})=>{
  let count=0;
  await page.route(endpoint,()=>{count++});
  await page.goto(url);
  await page.locator('#backend-check').evaluate(b=>{b.click();b.click()});
  await expect(page.locator('#backend-check')).toBeDisabled();
  await expect(page.locator('#backend-status')).toContainText('demasiado',{timeout:12000});
  expect(count).toBe(1);
  await expect(page.locator('#backend-check')).toBeEnabled();
});
test('live public Supabase settings',async({page})=>{
  test.skip(process.env.CHECK_LITSORA!=='1','Only on the isolated integration branch');
  await page.goto(url);
  const initial=await snapshot(page);
  const response=page.waitForResponse(endpoint,{timeout:10000});
  await page.click('#backend-check');
  const result=await response;
  expect(result.status()).toBe(200);
  const settings=await result.json();
  console.log('Hosted email active:',settings.external?.email===true,'confirmation required:',settings.mailer_autoconfirm===false,'signup enabled:',settings.disable_signup===false);
  await expect(page.locator('#backend-status')).toContainText('Backend responde');
  expect(await snapshot(page)).toBe(initial);
});
