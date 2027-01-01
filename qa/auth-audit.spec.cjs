const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8000/index.html';
const auth='https://yobxvnbwtosfuocbhkju.supabase.co/auth/v1/';
test('expired verification and implicit fragments never start a session',async({page})=>{
 const requests=[];
 await page.route(auth+'**',r=>{requests.push(r.request().method());return r.abort()});
 await page.addInitScript(()=>sessionStorage.setItem('umbral-confirm-v1',JSON.stringify({created:Date.now()-4000000,purpose:'recovery',verifier:'expired'})));
 for(const suffix of ['?code=expired','#access_token=invalid','#error=expired']){
   await page.goto(url+suffix);
   await expect(page.locator('#access')).toBeVisible();
   expect(page.url()).toBe(url);
   await expect(page.locator('#ac-repeat')).toBeHidden();
   await expect(page.locator('#ac-logout')).toBeHidden();
   await page.click('#access-guest');
   await page.goto('about:blank');
 }
 expect(requests).toEqual([]);
});
test('recovery sends no password or private data and returns a neutral response',async({page})=>{
 let request;
 await page.route(auth+'**',r=>{request=r.request();return r.fulfill({status:404,json:{error:'private-response'}})});
 await page.goto(url);
 await page.click('#account-open');
 await page.fill('#ac-password','unsubmitted-test');
 await page.click('#ac-forgot');
 await page.fill('#ac-email','sample@example.com');
 await page.click('#ac-submit');
 await expect(page.locator('#ac-hint')).toContainText('Si hay una cuenta');
 expect(Object.keys(request.postDataJSON()).sort()).toEqual(['code_challenge','code_challenge_method','email']);
 expect(new URL(request.url()).searchParams.get('redirect_to')).toBe(url);
 expect(request.postDataJSON().code_challenge_method).toBe('s256');
 const headers=await request.allHeaders();
 for(const h of ['authorization','cookie','referer'])expect(headers[h]).toBeUndefined();
 expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('unsubmitted-test'))).toBe(false);
});
test('unverified identity cannot open private state',async({page})=>{
 await page.route(auth+'**',r=>r.fulfill({json:r.request().method()==='GET'?{id:'sample'}:{user:{id:'sample'},access_token:'a',refresh_token:'r',expires_in:3600}}));
 await page.goto(url);await page.click('#account-open');
 await page.fill('#ac-email','sample@example.com');await page.fill('#ac-password','sample');
 await page.click('#ac-submit');await expect(page.locator('#ac-submit')).toBeEnabled();
 await expect(page.locator('#ac-logout')).toBeHidden();
 await expect(page.locator('#account-open')).toContainText('Invitado');
});
test('guest retains offline access on disk',async({page})=>{
 const {pathToFileURL}=require('node:url');
 await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
 await page.click('#account-open');
 await expect(page.locator('#ac-form')).toBeHidden();
 await page.click('#access-guest');
 await expect(page.locator('main')).toBeVisible();
});
