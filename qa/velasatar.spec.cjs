const { test, expect } = require('@playwright/test');
const url = 'http://127.0.0.1:8000/index.html#herramientas-velasatar';
for (const width of [1440,390]) {
  test('3.10 Velasatar forms and persistence '+width, async ({page}) => {
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    await page.setViewportSize({width,height:900});
    await page.goto(url);
    await expect(page).toHaveTitle(/3\.10/);
    const tabs=page.locator('.vTabs button');
    await tabs.nth(1).click();
    const submit=async (name,fields)=>{
      for(const [key,value] of Object.entries(fields)) await page.fill('#v-'+key,value);
      await page.locator('#v-'+name).evaluate(form=>form.requestSubmit());
    };
    await submit('crew',{alias:'Piloto QA',role:'Minería'});
    await submit('fleet',{ship:'MOLE',owner:'Piloto QA'});
    await tabs.nth(2).click();
    await page.selectOption('#v-unit',{label:'SCU'});
    await submit('goals',{title:'Oro QA',target:'100',done:'40'});
    await expect(page.locator('.vPane').nth(2)).toContainText('Faltan 60 SCU');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.reload();
    const team=await page.evaluate(()=>JSON.parse(localStorage.getItem('velasatar-workspace-v1')).team);
    expect(team.crew[0].name).toBe('Piloto QA');
    expect(team.fleet[0].name).toBe('MOLE');
    expect(team.goals[0]).toMatchObject({target:100,done:40,unit:'SCU'});
    expect(errors).toEqual([]);
  });
}
