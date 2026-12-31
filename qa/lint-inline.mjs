import fs from 'node:fs/promises';
import { parse } from 'parse5';
import { ESLint } from 'eslint';
import globals from 'globals';

const html = await fs.readFile('index.html', 'utf8');
const scripts = [];
function visit(node) {
  if (node.tagName === 'script') {
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    if (!('src' in attrs) && ['', 'text/javascript', 'application/javascript', 'module'].includes((attrs.type || '').toLowerCase())) {
      scripts.push({ code: node.childNodes.map(n => n.value || '').join(''), line: node.sourceCodeLocation.startTag.endLine, module: attrs.type === 'module' });
    }
  }
  for (const child of node.childNodes || []) visit(child);
}
visit(parse(html, { sourceCodeLocationInfo: true }));
if (!scripts.length) throw new Error('No inline JavaScript found');
let errors = 0, warnings = 0;
for (const script of scripts) {
  const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [{
    languageOptions: { ecmaVersion: 'latest', sourceType: script.module ? 'module' : 'script', globals: globals.browser },
    rules: { 'no-undef': 'warn', 'no-unreachable': 'warn', 'no-dupe-keys': 'warn', 'no-constant-condition': 'warn' }
  }] });
  const [result] = await eslint.lintText(script.code);
  errors += result.errorCount; warnings += result.warningCount;
  for (const m of result.messages) console.log(`index.html:${script.line + m.line - 1}:${m.column} ${m.severity === 2 ? 'error' : 'warning'} ${m.ruleId || 'parse'} ${m.message}`);
}
console.log(`Inline scripts: ${scripts.length}; errors: ${errors}; warnings: ${warnings}`);
if (errors) process.exitCode = 1;
