import { fixture } from './fixture.js';
import { login } from './login.js';

export const generation = {date:'2026-11-24',windowStart:'09:00',windowEnd:'12:00',slotMinutes:20};
export async function reviewed(t) {
  const fx = await fixture(t);
  const exec = await login(fx.http,'exec');
  const call = (method,path,body) => fx.http[method]('/api/'+path).set('Authorization',exec).send(body);
  for (const [id,status] of [['A01','shortlisted'],['A02','shortlisted'],['A09','rejected']]) {
    await call('patch','applications/'+id,{screeningStatus:status}).expect(200);
  }
  return {...fx,exec,call};
}
export async function ready(t) {
  const fx=await reviewed(t);
  await fx.call('post','schedule/generate',generation).expect(200);
  await fx.call('put','schedule/draft',{rows:[{applicationId:'A06',startTime:'15:00',interviewerId:'u-int-comms',roomId:'room-a101'}]}).expect(200);
  await fx.call('post','campaign/close-applications').expect(200);
  return fx;
}
