import fs from 'node:fs/promises';
import lighthouse from 'lighthouse';
import {createRequire} from 'node:module';
import { chromium } from 'playwright';
const require=createRequire(import.meta.url);
const puppeteer=createRequire(require.resolve('lighthouse'))('puppeteer-core');
await fs.mkdir('qa-reports',{recursive:true});
const browser=await puppeteer.launch({executablePath:chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 const page=await browser.newPage();
 // Chromium's default per-response inspector cache evicts the standalone 19 MB document.
 const probe=await page.createCDPSession();
 const session=Object.getPrototypeOf(probe);
 const send=session.send;
 session.send=function(method,params,...rest){
   if(method==='Network.enable') params={...params,maxResourceBufferSize:67108864,maxTotalBufferSize:134217728};
   return send.call(this,method,params,...rest);
 };
 await probe.detach();
 for(const mode of ['mobile','desktop']){
   for(let attempt=1;attempt<=3;attempt++){
   const context=await browser.createBrowserContext();
   const target=await context.newPage();
   await target.bringToFront();
   const settings={formFactor:mode,throttlingMethod:'provided',pauseAfterLoadMs:4000,pauseAfterFcpMs:4000,maxWaitForLoad:90000,maxWaitForFcp:60000};
   if(mode==='desktop') settings.screenEmulation={mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false};
   const result=await lighthouse('http://127.0.0.1:8000/index.html',{output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},{extends:'lighthouse:default',settings},target);
   await context.close();
   const {lhr,report}=result;
   if(attempt<3 && lhr.audits['largest-contentful-paint']?.errorMessage?.includes('NO_LCP')){
     console.warn(mode,'NO_LCP, retrying in fresh profile',attempt);
     await fs.writeFile('qa-reports/'+mode+'-incomplete-'+attempt+'.json',report[0]);
     continue;
   }
   for(const [i,ext] of ['json','html'].entries()) await fs.writeFile('qa-reports/lighthouse-'+mode+'.'+ext,report[i]);
   const scores=Object.values(lhr.categories).map(c=>c.score);
   const lcp=lhr.audits['largest-contentful-paint'].numericValue;
   console.log(mode,JSON.stringify(Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score]))),'LCP',lcp);
   for(const [k,v] of Object.entries(lhr.audits)) if(v.errorMessage) console.log(k,v.errorMessage);
   if(lhr.runtimeError||scores.length!==4||!scores.every(Number.isFinite)||!Number.isFinite(lcp)) process.exitCode=1;
   break;
   }
 }
} finally {await browser.close()}
