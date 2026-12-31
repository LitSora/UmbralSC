import fs from 'node:fs/promises';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from 'playwright';
await fs.mkdir('qa-reports',{recursive:true});
const chrome=await chromeLauncher.launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
try {
 for(const mode of ['mobile','desktop']){
  const result=await lighthouse('http://127.0.0.1:8000/index.html',{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},mode==='desktop'?{extends:'lighthouse:default',settings:{formFactor:'desktop',screenEmulation:{mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false},throttlingMethod:'simulate',throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1}}}:undefined);
  if(!result || result.lhr.runtimeError) throw Error(JSON.stringify(result?.lhr.runtimeError||'No report'));
  await fs.writeFile('qa-reports/lighthouse-'+mode+'.json',result.report[0]);
  await fs.writeFile('qa-reports/lighthouse-'+mode+'.html',result.report[1]);
  console.log(mode,JSON.stringify(Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,v.score]))));
 }
} finally {await chrome.kill();}
