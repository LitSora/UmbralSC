import fs from 'node:fs/promises';
import { ESLint } from 'eslint';
import globals from 'globals';
import { parse } from 'parse5';
const html=await fs.readFile('index.html','utf8');
const doc=parse(html,{sourceCodeLocationInfo:true});
const scripts=[];
function walk(n){
 if(n.tagName==='script'){
  const attrs=Object.fromEntries(n.attrs.map(a=>[a.name,a.value]));
  if(!attrs.src && (!attrs.type || ['text/javascript','application/javascript','module'].includes(attrs.type))) scripts.push(n);
 }
 for(const c of n.childNodes||[]) walk(c);
}
walk(doc);
if(!scripts.length) throw Error('No inline JavaScript found');
const results=[];
for(const [i,s] of scripts.entries()){
 const lint=new ESLint({overrideConfigFile:true,overrideConfig:[{languageOptions:{ecmaVersion:'latest',sourceType:s.attrs.some(a=>a.name==='type'&&a.value==='module')?'module':'script',globals:globals.browser},rules:{'no-undef':'warn','no-unreachable':'warn','no-dupe-keys':'warn','no-unused-vars':'warn','no-constant-condition':'warn'}}]});
 const start=s.sourceCodeLocation.startTag.endOffset,end=s.sourceCodeLocation.endTag.startOffset;
 const [r]=await lint.lintText(html.slice(start,end),{filePath:'inline-'+i+'.js'});
 const offset=s.sourceCodeLocation.startTag.endLine-1;
 results.push({script:i+1,messages:r.messages.map(m=>({...m,line:m.line+offset})),errors:r.errorCount,warnings:r.warningCount});
}
await fs.mkdir('qa-reports',{recursive:true});
await fs.writeFile('qa-reports/eslint.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results.map(({script,errors,warnings})=>({script,errors,warnings}))));
if(results.some(r=>r.errors)) process.exitCode=1;
