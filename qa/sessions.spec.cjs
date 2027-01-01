const {test,expect}=require('@playwright/test');
const origin='https://yobxvnbwtosfuocbhkju.supabase.co/auth/v1/';
const url='http://127.0.0.1:8000/index.html';
async function login(page,options={}){
 const user={id:'fixture',email_confirmed_at:'2027-01-01'};
 const events=[];
 await page.route(origin+'**',async r=>{
  const req=r.request(),path=req.url().slice(origin.length);
  if(path==='user')return r.fulfill({json:user});
  if(path.startsWith('logout'))return options.offline?r.abort():r.fulfill({status:204});
  if(path.includes('refresh_token')){
    events.push(req.postDataJSON().refresh_token);
    if(options.wait)return;
    if(options.offline)return r.abort();
    if(options.revoked)return r.fulfill({status:400});
  }
  const id=events.length&&options.switched?'different':user.id;
  return r.fulfill({json:{user:{id},access_token:'access-fixture-'+events.length,refresh_token:'refresh-fixture-'+events.length,expires_in:events.length?3600:options.ttl||3600}});
 });
 await page.goto(url);
 await page.click('#account-open');
 await page.fill('#ac-email','guest@example.com');
 await page.fill('#ac-password','test-fixture');
 await page.click('#ac-submit');
 await expect(page.locator('#ac-logout')).toBeVisible();
 return events;
}
test('rotated credentials remain in memory only',async({page})=>{
 const events=await login(page);
 for(let i=1;i<=2;i++){
  await page.click('#ac-renew');
  await expect.poll(()=>events.length).toBe(i);
  await expect(page.locator('#ac-hint')).toContainText('renovada');
 }
 expect(events).toEqual(['refresh-fixture-0','refresh-fixture-1']);
 expect(await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}]).includes('-fixture-'))).toBe(false);
 await page.reload();
 await expect(page.locator('#account-open')).toContainText('Invitado');
});
test('automatic renewal before expiry',async({page})=>{
 const events=await login(page,{ttl:8});
 await expect.poll(()=>events.length,{timeout:10000}).toBe(1);
 await expect(page.locator('#ac-hint')).toContainText('renovada');
});
test('expired session returns to guest',async({page})=>{
 await login(page,{ttl:2});
 await expect(page.locator('#ac-hint')).toContainText('caducado');
 await expect(page.locator('#account-open')).toContainText('Invitado');
});
for(const key of ['offline','revoked','switched'])test('fail closed '+key,async({page})=>{
 await login(page,{[key]:true});
 await page.click('#ac-renew');
 await expect(page.locator('#ac-hint')).toContainText('No se pudo renovar');
 await expect(page.locator('#account-open')).toContainText('Invitado');
});
test('logout cancels pending single refresh and reaches other tab',async({page,context})=>{
 const events=await login(page,{wait:true});
 const second=await context.newPage();await login(second);
 await page.locator('#ac-renew').evaluate(b=>{b.click();b.click()});
 await expect.poll(()=>events.length).toBe(1);
 await second.click('#ac-logout');
 for(const tab of [page,second])await expect(tab.locator('#account-open')).toContainText('Invitado');
 expect(events.length).toBe(1);
});
test('offline logout still releases local session',async({page})=>{
 await login(page,{offline:true});await page.click('#ac-logout');
 await expect(page.locator('#ac-hint')).toContainText('No se pudo confirmar');
 await expect(page.locator('#account-open')).toContainText('Invitado');
});