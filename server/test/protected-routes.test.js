import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

const protectedPaths = {
  get:['auth/me','campaign/draft','interview-setup','my/applications','my/applications/A01','applications/A01/cv',
    'applications','applications/A01','exports/applications','schedule','exports/schedule','interviews',
    'interviews/A01','results','notifications'],
  post:['campaign/publish','campaign/close-applications','my/applications','schedule/generate','schedule/draft/check',
    'schedule/confirm','interviews/A01/assessment','results/publish'],
  put:['campaign/draft','interview-setup','schedule/draft','interviews/A01/outcome','results/A01'],
  patch:['applications/A01']
};

test('S4 all protected method/path pairs require a valid signed session before reading a body', async t => {
  const {http,config}=await fixture(t);
  const valid=await login(http,'exec');
  await http.get('/api/auth/me').set('Authorization',valid).expect(200);
  const token=valid.slice(7);
  const {sub,role}=jwt.verify(token,config.JWT_SECRET);
  const payload={sub,role};
  const variants=[
    null,
    jwt.sign(payload,randomBytes(48),{expiresIn:'1h'}),
    jwt.sign(payload,config.JWT_SECRET,{expiresIn:-1}),
    jwt.sign(payload,null,{algorithm:'none'}),
    token.split('.').map((part,i)=>i===1 ? Buffer.from(JSON.stringify({sub,role:'applicant'})).toString('base64url') : part).join('.')
  ];
  assert.equal(Object.values(protectedPaths).flat().length,29);
  for (const [method,paths] of Object.entries(protectedPaths)) {
    for (const path of paths) {
      for (const variant of variants) {
        const req=http[method]('/api/'+path);
        if (variant) req.set('Authorization','Bearer '+variant);
        const res=await req.expect(401);
        assert.equal(res.body.error.code,'UNAUTHENTICATED',method+' '+path);
      }
    }
  }
});
