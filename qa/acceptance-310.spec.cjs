const { test, expect } = require('@playwright/test');
const {execFileSync}=require('node:child_process');
const url='http://127.0.0.1:8000/index.html';
const vel=url+'#herramientas-velasatar';
const read=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('velasatar-workspace-v1')));
for(const width of [1440,390]) test('core routes and atlas '+width,async ({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width,height:900});
  await page.goto(url);
  for(const id of ['herramientas-atlas','mapa-universo','p01','herramientas-taller','herramientas-economia','herramientas-incidencias']){
    await page.goto(url+'#'+id);
    await expect(page.locator('#'+id)).toBeVisible();
    if(id==='herramientas-atlas'){
      const title=page.locator('#atlas-detail h4').first();
      await expect(title).toBeVisible();
      const first=await title.innerText();
      await page.locator('#atlas-list button').nth(1).click();
      await expect(title).not.toHaveText(first);
    }
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),{message:id}).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
test('restore full 3.9 data then round-trip collective history',async ({page})=>{
  test.setTimeout(60000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  const old=execFileSync('git',['show','28d158db75c8b7760054646821d740c067d78a45:index.html'],{maxBuffer:25000000});
  await page.route('**/legacy.html',r=>r.fulfill({contentType:'text/html',body:old}));
  await page.goto('http://127.0.0.1:8000/legacy.html');
  await expect(page).toHaveTitle(/3\.9/);
  const download=async selector=>{
    const pending=page.waitForEvent('download');
    await page.locator(selector).evaluate(b=>b.click());
    return (await pending).path();
  };
  const full=JSON.parse(require('node:fs').readFileSync(await download('#export-data'),'utf8'));
  full.progress.capital=123456;
  await page.goto(vel);
  await page.setInputFiles('#import-file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(full))});
  await expect.poll(async()=> (await read(page))?.progress.capital).toBe(123456);
  await page.reload();
  await page.click('#v-new');
  await page.fill('#exp-name','QA');
  await page.fill('#crew-gross','300000');
  await page.fill('#crew-reserve','20000');
  await page.locator('#crew-inputs input').first().fill('Piloto QA');
  await page.locator('#v-tools').evaluate(n=>n.open=true);
  await page.fill('#v-date','2027-01-01');
  await page.click('#v-save');
  await page.goto(vel);
  const action=(id,name)=>page.locator(id).getByRole('button',{name,exact:true}).click();
  await action('#v-open','Iniciar');
  await action('#v-open','Cerrar');
  const tabs=page.locator('.vTabs button');
  await tabs.nth(4).click();
  await expect(page.locator('#v-closed')).toContainText(/280[.\s]?000/);
  const backup=await download('#v-out');
  await action('#v-closed','Duplicar');
  await expect(page.locator('#crew-gross')).toHaveValue('0');
  await expect(page.locator('#crew-reserve')).toHaveValue('0');
  await page.goto(vel);
  await tabs.nth(4).click();
  await action('#v-closed','Eliminar');
  expect((await read(page)).team.ops).toHaveLength(0);
  await tabs.nth(5).click();
  await page.setInputFiles('#v-file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.locator('#v-preview')).toContainText('Copia rechazada');
  await page.setInputFiles('#v-file',backup);
  await page.click('#v-apply');
  await page.reload();
  const data=await read(page);
  expect(data.progress.capital).toBe(123456);
  expect(data.team.ops[0].status).toBe('Cerrada');
  expect(errors).toEqual([]);
});
