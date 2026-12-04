import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fixture } from '../testing/fixture.js';
import { seed } from '../src/db/seed.js';

test('Seed restores the approved application IDs, private note and CV metadata', async t => {
  const { pool,config } = await fixture(t);
  const rows = async () => (await pool.query(
    'SELECT id,user_id,position_id,status,internal_note,size_bytes,storage_key FROM applications a JOIN screening s ON s.application_id=a.id JOIN cv_files f ON f.application_id=a.id ORDER BY id')).rows;
  const first = await rows();
  assert.equal(first.length,9);
  assert.equal(first[0].internal_note,'Executive review only — A01 indigo folder 47.');
  assert.equal(first[8].user_id,'u-studentb');
  assert.equal(first[8].position_id,'pos-design');
  assert.equal(first[8].status,'submitted');
  const pdf = await readFile(join(config.UPLOAD_DIR,first[8].storage_key));
  assert.equal(pdf.length,1390);
  assert.equal(pdf.length,first[8].size_bytes);
  await pool.query("UPDATE screening SET internal_note='' WHERE application_id='A01'");
  await seed(pool,config);
  assert.deepEqual(await rows(),first);
});
