/* Dependency-free smoke tests for the local ClubFlow prototype. This script
   tests model logic and verifies the progressive-enhancement entry points.
   It is NOT a substitute for real browser interaction or W3C validation. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
for(const page of ['index','review','schedule']) {
  const html=readFileSync(resolve(root,page+'.html'),'utf8');
  const script=readFileSync(resolve(root,'js',page==='index'?'campaign.js':page+'.js'),'utf8');
  assert.ok(html.includes('js/shared.js'),page+' must load shared state');
  assert.ok(html.includes('js/'+(page==='index'?'campaign':page)+'.js'),page+' must load enhancement');
  assert.ok(script.includes('window.ClubFlowDemo'),page+' must use the same data model');
}
const result=spawnSync(process.execPath,[resolve(root,'tools/test_core_v3.mjs')],{encoding:'utf8'});
assert.equal(result.status,0,result.stderr||result.stdout);
console.log(result.stdout.trim());
console.log('PASS: all three pages load the local state module and enhancement scripts.');
