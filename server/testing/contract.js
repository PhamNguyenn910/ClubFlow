import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readFile } from 'node:fs/promises';
import { fixture } from './fixture.js';

export async function contract(t, file) {
  const { app,config } = await fixture(t);
  const root = fileURLToPath(new URL('../../',import.meta.url));
  const server = app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const results = join(config.UPLOAD_DIR,'checker.json');
  try {
    await promisify(execFile)(process.execPath,[join(root,'tools/contract-check.mjs'),'--repo',root,
      '--base','http://127.0.0.1:'+server.address().port,'--only',file,'--json',results]);
  } catch (error) {
    if (error.code !== 1) throw error;
  }
  const { examples } = JSON.parse(await readFile(results));
  assert.ok(examples.length > 0);
  for (const e of examples) {
    assert.equal(e.status,e.expected,e.request);
    assert.deepEqual(e.problems,[],e.request);
    assert.deepEqual(e.notes.filter(note => !/stand-in|example shows no body/.test(note)),[],e.request);
  }
}
