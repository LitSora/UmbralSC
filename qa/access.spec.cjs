const {test,expect}=require('@playwright/test');
const {randomUUID}=require('node:crypto');
const url='http://127.0.0.1:8000/index.html';
const auth='https://yobxvnbwtosfuocbhkju.supabase.co/auth/v1/';
const mail='qa-'+randomUUID()+'@example.com';
const pw=randomUUID()+'Az2!';
async function enter(page){
  await page.fill('#ac-email',mail);
  await page.fill('#ac-password',pw);
  await page.click('#ac-submit');
}
for(const width of [320,390,1440])test('guest access '+width,async({page})=>{
  const calls=[];
  await page.route(auth+'**',r=>{calls.push(1);return r.abort()});
  await page.setViewportSize({width,height:width===320?568:844});
  await page.goto(url+'#herramientas-velasatar');
  const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
  await page.click('#account-open');
  await expect(page.locator('#access-close')).toBeFocused();
  for(const mode of ['login','signup']){
    await page.click('[data-access='+mode+']');
    await expect(page.locator('#ac-password')).toHaveAttribute('autocomplete',mode==='login'?'current-password':'new-password');
    expect(await page.locator('#access').evaluate(n=>n.scrollWidth-n.clientWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({path:'visual/account-'+width+'-'+mode+'.png'});
  }
  await page.fill('#ac-password','123');
  await page.keyboard.press('Escape');
  await expect(page.locator('#account-open')).toBeFocused();
  await page.click('#account-open');
  await expect(page.locator('#ac-password')).toHaveValue('');
  await page.click('#access-guest');
  await expect(page.locator('#herramientas-velasatar')).toBeVisible();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
  expect(calls).toEqual([]);
});
test('light theme keyboard access',async({page})=>{
 await page.goto(url);await page.click('#theme');await page.focus('#account-open');
 await page.keyboard.press('Enter');await page.keyboard.press('Tab');
 await expect(page.locator('[data-access=login]')).toBeFocused();
 await page.click('#access-close');await expect(page.locator('#account-open')).toBeFocused();
});
test('reject unbound callback and strip URL',async({page})=>{
 let calls=0;
 await page.route(auth+'**',r=>{calls++;return r.abort()});
 await page.goto(url+'?code=invalid');
 await expect(page.locator('#access')).toBeVisible();
 expect(page.url()).toBe(url);expect(calls).toBe(0);
});
test('fail closed on autoconfirm',async({page})=>{
 const visits=[];
 await page.route(auth+'**',r=>{visits.push(r.request().method());return r.fulfill({json:{external:{email:true},disable_signup:false,mailer_autoconfirm:true}})});
 await page.goto(url);await page.click('#account-open');await page.click('[data-access=signup]');
 await enter(page);await expect(page.locator('#ac-hint')).toContainText('no está disponible');
 expect(visits).toEqual(['GET']);
});
test('rate limit and close during login',async({page})=>{
 let count=0;
 await page.route(auth+'**',async r=>{count++;if(count===1)return r.fulfill({status:429})});
 await page.goto(url);await page.click('#account-open');await enter(page);
 await expect(page.locator('#ac-hint')).toContainText('Demasiados');
 await enter(page);await expect(page.locator('#ac-submit')).toBeDisabled();
 await page.click('#access-guest');await expect(page.locator('#access')).toBeHidden();
 await expect(page.locator('#ac-submit')).toBeEnabled();
});
test('Supabase Auth isolated email lifecycle',async({page})=>{
 test.skip(process.env.LOCAL_AUTH!=='1','Isolated CI only');
 test.setTimeout(60000);
 const errors=[];
 page.on('pageerror',()=>errors.push(1));
 let latest;
 const html=require('node:fs').readFileSync('index.html','utf8').replaceAll(new URL(auth).origin,'http://127.0.0.1:8000');
 await page.route(url+'*',route=>route.fulfill({contentType:'text/html',body:html}));
 await page.route('http://127.0.0.1:8000/auth/v1/**',async route=>{
   const req=route.request(),u=new URL(req.url());
   const target='http://127.0.0.1:9999'+u.pathname.slice('/auth/v1'.length)+u.search;
   const headers={'Content-Type':'application/json'};
   if(req.headers().authorization)headers.Authorization=req.headers().authorization;
   const res=await fetch(target,{method:req.method(),headers,body:req.postData()||undefined,redirect:'error'});
   console.log(u.pathname,res.status);
   if(u.pathname.endsWith('/token')&&res.ok)latest=(await res.clone().json()).refresh_token;
   await route.fulfill({status:res.status,contentType:'application/json',body:await res.text()});
 });
 await page.goto(url);
 await page.click('#account-open');await page.click('[data-access=signup]');
 await enter(page);
 await expect(page.locator('#ac-hint')).toContainText('recibirás');
 await enter(page);await expect(page.locator('#ac-hint')).toContainText('No se pudo acceder');
 const inbox='http://127.0.0.1:8025/api/v1/';
 const messages=await (await fetch(inbox+'messages')).json();
 expect(messages.messages.length).toBe(1);
 const item=await (await fetch(inbox+'message/'+messages.messages[0].ID)).json();
 const link=item.HTML.match(/href="([^"]+)"/i)[1].replaceAll('&amp;','&');
 const parsed=new URL(link);
 expect(parsed.origin).toBe('http://127.0.0.1:9999');
 const result=await fetch(link,{redirect:'manual'});
 const redirect=new URL(result.headers.get('location'));
 expect(redirect.origin+redirect.pathname).toBe(url);
 expect(redirect.searchParams.has('code')).toBe(true);
 await page.goto(redirect.href);
 await expect(page.locator('#ac-logout')).toBeVisible();
 expect(page.url()).toBe(url);
 await page.click('#ac-logout');await expect(page.locator('#ac-hint')).toContainText('Sesión cerrada');
 await enter(page);await expect(page.locator('#ac-logout')).toBeVisible();
 const first=latest;
 await page.click('#ac-renew');
 await expect(page.locator('#ac-hint')).toContainText('renovada');
 expect(Boolean(first&&latest&&first!==latest)).toBe(true);
 const clean=await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}]));
 expect(!/access_token|refresh_token|umbral-confirm-v1/.test(clean)&&!clean.includes(mail)&&!clean.includes(pw)).toBe(true);
 await page.click('#ac-logout');await expect(page.locator('#ac-hint')).toContainText('Sesión cerrada');
 const revoked=await fetch('http://127.0.0.1:9999/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refresh_token:latest})});
 expect([400,401]).toContain(revoked.status);
 console.log('Revocation check',revoked.status);
 expect(errors).toEqual([]);
});