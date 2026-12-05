import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewed,generation} from '../testing/schedule.js';

const changes = [
  ['roomIds[0]', body=>[body.roomIds,0]],
  ['interviewers[0].id', body=>[body.interviewers[0],'id']],
  ['interviewers[0].positionIds[0]', body=>[body.interviewers[0].positionIds,0]],
  ...['applicationId','interviewerId','roomId'].map(k=>['rows[0].'+k,body=>[body.rows[0],k]])
];
for (const [field,target] of changes) {
  test('Identifier type errors identify '+field+' without changing the resource',async t=>{
    const {call}=await reviewed(t);
    const schedule=field.startsWith('rows');
    let body;
    if (schedule) {
      await call('post','schedule/generate',generation).expect(200);
      body={rows:[{applicationId:'A01',startTime:'09:00',interviewerId:'u-int-content',roomId:'room-a101'}]};
    } else {
      const {body:s}=await call('get','interview-setup').expect(200);
      body={slotMinutes:s.slotMinutes,roomIds:s.rooms.filter(r=>r.selected).map(r=>r.id),interviewers:s.interviewers};
    }
    const write=schedule?'schedule/draft':'interview-setup';
    const read=schedule?'schedule':write;
    await call('put',write,body).expect(200);
    const before=(await call('get',read).expect(200)).body;
    for (const invalid of [{id:'example'},['example'],42,false]) {
      const update=structuredClone(body);
      const [object,key]=target(update);
      object[key]=invalid;
      const res=await call('put',write,update).expect(400);
      assert.equal(res.body.error.code,'VALIDATION_FAILED');
      const reason=res.body.error.fields.find(f=>f.field===field);
      assert.match(reason?.message,/text|string/i);
      assert.deepEqual((await call('get',read).expect(200)).body,before);
    }
  });
}
