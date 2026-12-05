// Requires a disposable PA4 database after walkthrough.mjs, Vite preview and a free API port 3001.
// This test owns and restarts its API process. The database is never reseeded here.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { APP, newContext, signIn, shutdown } from '../browser/lib.mjs';
const cwd=fileURLToPath(new URL('../../../server/',import.meta.url));
let child,closed;
async function start(key) {
  child=spawn(process.execPath,['src/start.js'],{cwd,env:{...process.env,PORT:'3001',JWT_SECRET:key},stdio:'ignore'});
  closed=once(child,'exit');
  for(let i=0;i<100;i++){
    if(child.exitCode!==null) throw Error('Test server exited during startup');
    try { if((await fetch('http://127.0.0.1:3001/api/campaign')).ok) return; } catch {}
    await delay(50);
  }
  throw Error('Test server readiness timed out');
}
async function stop() {
  if(child) {child.kill();await closed;child=null;}
}
try {
  const key=randomBytes(48).toString('hex');
  await start(key);
  const page=await (await newContext()).newPage();
  page.setDefaultTimeout(8000);
  await signIn(page,'studentA');
  await page.goto(APP+'/applicant/notifications');
  await page.locator('.notification').nth(1).waitFor();
  const titles=await page.locator('.notification h2').allTextContents();
  await stop();
  await start(key);
  await page.reload();
  await page.locator('.notification').nth(1).waitFor();
  assert.deepEqual(await page.locator('.notification h2').allTextContents(),titles);
  await stop();
  await start(randomBytes(48).toString('hex'));
  await page.reload();
  await page.waitForURL('**/login**');
  await page.getByText('Your session is no longer valid. Sign in again to continue.').waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('clubflow.session')),null);
  console.log('Restart without seed retained published notifications. Secret rotation invalidated the old browser session and displayed the sign-in prompt.');
} finally {await shutdown();await stop();}
