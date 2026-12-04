import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';
import { contract } from '../testing/contract.js';

test('R4 independently screens applications and protects their internal notes',t=>contract(t,'05-screening.md'));
test('S1 and S4 executive-only screening handles literal searches without exposing other records',async t=>{
  const {http}=await fixture(t);
  const exec=await login(http,'exec'), applicant=await login(http,'studenta');
  await http.get('/api/applications/A01').set('Authorization',applicant).expect(403);
  const executive=await http.get('/api/applications/A01').set('Authorization',exec).expect(200);
  const note=executive.body.screening.internalNote;
  assert.equal(note,'Executive review only — A01 indigo folder 47.');
  const mine=await http.get('/api/my/applications/A01').set('Authorization',applicant).expect(200);
  assert.ok(!mine.text.includes(note));
  const result=await http.get('/api/applications').query({q:"O'Brien"}).set('Authorization',exec).expect(200);
  assert.deepEqual(result.body.items,[]);
  const csv=await http.get('/api/exports/applications').set('Authorization',exec).expect(200);
  assert.ok(!csv.text.includes(note));
});
