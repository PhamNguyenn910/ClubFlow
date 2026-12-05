import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

test('Malformed path encoding receives a client error in the API envelope', async t => {
  const { http } = await fixture(t);
  const executive = await login(http, 'exec');
  const detail = id => http.get('/api/applications/' + id).set('Authorization', executive);
  await detail('A01').expect(200);
  const { body } = await detail('%ZZ').expect(400);
  assert.equal(body.error.code, 'VALIDATION_FAILED');
  assert.ok(body.error.fields.length);
  assert.deepEqual(body.error.details, []);
});

test('Screening searches preserve literal question marks and subsequent query parameters', async t => {
  const { http } = await fixture(t);
  const executive = await login(http, 'exec');
  const list = query => http.get('/api/applications?' + query).set('Authorization', executive);
  const control = await list('q=A01&pageSize=1').expect(200);
  assert.equal(control.body.items[0].id, 'A01');
  const { body } = await list('q=A01?unlisted&pageSize=1').expect(200);
  assert.deepEqual(body.items, []);
  assert.equal(body.pagination.pageSize, 1);
});

test('Pagination rejects unrepresentable integers without returning null or a rounded page', async t => {
  const { http } = await fixture(t);
  const executive = await login(http, 'exec');
  const page = value => http.get('/api/applications').query({ page: value }).set('Authorization', executive);
  assert.equal((await page('2').expect(200)).body.pagination.page, 2);
  for (const value of ['9007199254740993', '9'.repeat(310)]) {
    const { body } = await page(value).expect(400);
    assert.equal(body.error.fields[0].field, 'page');
  }
});
