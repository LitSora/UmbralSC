const { test, expect } = require('@playwright/test');
const key='velasatar-workspace-v1';
const url='http://127.0.0.1:8000/index.html#herramientas-velasatar';
const current=page=>page.evaluate(k=>localStorage.getItem(k),key);
async function add(page,name){
  await page.locator('#v-tab1').click();
  await page.fill('#v-alias',name);
  await page.fill('#v-role','QA');
  await page.locator('#v-crew').evaluate(f=>f.requestSubmit());
}
test('device only, offline reload and collective allowlist',async({page,context})=>{
  const remote=[];
  await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.pathname==='/index.html' && u.hostname==='127.0.0.1')return route.fulfill({path:'index.html',contentType:'text/html'});
    if(['fetch','xhr'].includes(route.request().resourceType())) remote.push(u.origin);
    return route.abort();
  });
  await context.setOffline(true);
  await page.goto(url);
  await add(page,'Local QA');
  await page.reload();
  const raw=JSON.parse(await current(page));
  expect(raw.team.crew[0].name).toBe('Local QA');
  const pending=page.waitForEvent('download');
  await page.locator('#v-out').evaluate(b=>b.click());
  const file=JSON.parse(require('node:fs').readFileSync(await (await pending).path(),'utf8'));
  expect(Object.keys(file).sort()).toEqual(['date','format','inventory','team']);
  expect(file.format).toBe('Velasatar/1');
  expect(file.team).toEqual(raw.team);
  expect(remote).toEqual([]);
});
test('stale tab cannot replace another tab’s save',async({page,context})=>{
  await page.goto(url);
  const other=await context.newPage();
  await other.goto(url);
  await add(other,'Saved');
  const saved=await current(other);
  expect(JSON.parse(saved).team.crew[0].name).toBe('Saved');
  await add(page,'Stale');
  await expect(page.locator('#v-msg')).toContainText('No se pudo guardar');
  expect(await current(page)).toBe(saved);
});
test('unreadable workspace survives startup and attempted edit',async({page})=>{
  await page.addInitScript(k=>{
    localStorage.setItem(k,'protected');
    const read=Storage.prototype.getItem;
    Storage.prototype.getItem=function(name){
      if(name===k)throw new DOMException('Denied','SecurityError');
      return read.call(this,name);
    };
  },key);
  await page.goto(url);
  await add(page,'Transient');
  expect(await page.evaluate(k=>localStorage[k],key)).toBe('protected');
});
test('malformed data stays quarantined',async({page})=>{
  await page.addInitScript(k=>localStorage.setItem(k,'{bad'),key);
  await page.goto(url);
  await add(page,'Rejected');
  expect(await current(page)).toBe('{bad');
  await expect(page.locator('#export-previous')).toBeEnabled();
});
test('failed save keeps legacy pins until a successful migration',async({page})=>{
  await page.addInitScript(k=>{
    if(!sessionStorage.once){
      sessionStorage.once='yes';
      localStorage.setItem('umbral-stars-v2','["qa-pin"]');
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(name,value){
        if(name===k)throw new DOMException('Full','QuotaExceededError');
        return set.call(this,name,value);
      };
    }
  },key);
  await page.goto(url);
  expect(await current(page)).toBeNull();
  expect(await page.evaluate(()=>localStorage.getItem('umbral-stars-v2'))).toBeTruthy();
  await page.reload();
  expect(JSON.parse(await current(page)).atlasPins).toContain('qa-pin');
  expect(await page.evaluate(()=>localStorage.getItem('umbral-stars-v2'))).toBeNull();
});
test('import stops if the recovery copy cannot be written',async({page})=>{
  await page.goto(url);
  await add(page,'Before');
  const before=await current(page);
  const incoming=JSON.parse(before);
  incoming.progress.capital=7654321;
  await page.evaluate(k=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){
      if(name===k+'-previous')throw new Error('Recovery unavailable');
      return set.call(this,name,value);
    };
  },key);
  const messages=[];
  page.on('dialog',d=>{messages.push(d.message());return d.accept()});
  await page.setInputFiles('#import-file',{name:'qa.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(incoming))});
  await expect.poll(()=>messages.join(' ')).toContain('No se pudo importar');
  expect(await current(page)).toBe(before);
});
