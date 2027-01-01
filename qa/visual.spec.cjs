const {test,expect}=require('@playwright/test');
for(const width of [1440,390]) test('visual 3.10 '+width,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const id of ['portada','herramientas-velasatar','mapa-universo','herramientas-taller']){
    await page.goto('http://127.0.0.1:8000/index.html#'+id);
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(900);
    await page.screenshot({path:'visual/'+width+'-'+id+'.png',animations:'disabled'});
    if(id==='portada'){
      await page.locator('#help-offer').getByText('Ahora no',{exact:true}).click();
      await expect(page.locator('#help-offer')).toBeHidden();
      await page.screenshot({path:'visual/'+width+'-inicio.png',animations:'disabled'});
    }
    expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
