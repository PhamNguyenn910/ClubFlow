// F4 on Express and PostgreSQL, from the PA6 dataset: interviewers and positions, availability,
// rooms and the one slot duration, before and after the first publication, and after a restart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { executive, pa6Fixture, refusedFields, setupBodyOf } from '../testing/pa6.js';

const span = (startTime, endTime) => ({ startTime, endTime });
const byId = (setup, id) => setup.interviewers.find(i => i.id === id);

test('PA6 F4 interviewers are assigned to published positions only: none before the publication, one or several after it, kept across a restart', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  const assign = (body, positions) => ({ ...body, interviewers: body.interviewers.map(i => ({ ...i, positionIds: positions[i.id] ?? i.positionIds })) });

  // before the publication a position of the draft is not yet a position of the campaign
  const early = await call('put', 'interview-setup', assign(prepared, { 'u-int-content': ['pos-content'] })).expect(400);
  assert.deepEqual(refusedFields(early), ['interviewers[1].positionIds[0]']);
  // rooms, availability and the duration do not depend on the publication
  const { body: roomsOnly } = await call('put', 'interview-setup', { ...prepared, roomIds: ['room-a101', 'room-a103', 'room-b203'] }).expect(200);
  assert.deepEqual([roomsOnly.interviewDate, roomsOnly.rooms.filter(r => r.selected).map(r => r.id)], [null, ['room-a101', 'room-a103', 'room-b203']]);

  await call('post', 'campaign/publish', await draft()).expect(200);
  const wanted = assign({ ...prepared, roomIds: ['room-a101', 'room-b203'] },
    { 'u-int-comms': ['pos-comms', 'pos-events'], 'u-int-content': ['pos-content'], 'u-int-design': [] });
  wanted.interviewers[1].availability = [span('13:30', '14:30'), span('09:00', '11:00')]; // sent out of order
  const { body: stored } = await call('put', 'interview-setup', wanted).expect(200);
  assert.equal(stored.interviewDate, '2026-11-24');
  assert.deepEqual(stored.interviewers.map(i => [i.id, i.fullName, i.positionIds]),
    [['u-int-comms', 'Trương Mỹ Duyên', ['pos-comms', 'pos-events']], ['u-int-content', 'Phạm Quang Huy', ['pos-content']], ['u-int-design', 'Vũ Thanh Trúc', []]]);
  assert.deepEqual(byId(stored, 'u-int-content').availability, [span('09:00', '11:00'), span('13:30', '14:30')]);
  assert.deepEqual(byId(stored, 'u-int-comms').availability, [span('09:00', '11:00'), span('15:00', '16:00')]);

  // a reading, and a server started again on the same database, answer the stored setup
  assert.deepEqual((await call('get', 'interview-setup').expect(200)).body, stored);
  const again = await executive(fx.restart().http);
  assert.deepEqual((await again.call('get', 'interview-setup').expect(200)).body, stored);

  // a position that leaves the campaign leaves its interviewer too
  const current = await draft();
  await call('post', 'campaign/publish', { ...current, positions: current.positions.filter(p => p.id !== 'pos-events') }).expect(200);
  assert.deepEqual(byId((await call('get', 'interview-setup').expect(200)).body, 'u-int-comms').positionIds, ['pos-comms']);
});

test('PA6 F4 a setup that is not valid is refused on its field and changes nothing: accounts, rooms, positions and spans', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  await call('post', 'campaign/publish', await draft()).expect(200);
  const before = (await call('get', 'interview-setup').expect(200)).body;
  const body = setupBodyOf(before);
  const first = change => ({ ...body, interviewers: body.interviewers.map((i, k) => (k ? i : { ...i, ...change })) });
  const cases = [
    ['no room', { ...body, roomIds: [] }, ['roomIds']],
    ['a room that is not in the list, and one twice', { ...body, roomIds: ['room-a101', 'room-a101', 'room-z999'] }, ['roomIds[1]', 'roomIds[2]']],
    ['an interviewer left out', { ...body, interviewers: body.interviewers.slice(1) }, ['interviewers']],
    ['an applicant account as an interviewer', { ...body, interviewers: [...body.interviewers, { id: 'u-studenta', positionIds: [], availability: [] }] }, ['interviewers[3].id']],
    ['the Executive account as an interviewer', { ...body, interviewers: [...body.interviewers, { id: 'u-exec', positionIds: [], availability: [] }] }, ['interviewers[3].id']],
    ['a position that does not exist, and one twice', first({ positionIds: ['pos-comms', 'pos-comms', 'pos-unknown'] }), ['interviewers[0].positionIds[1]', 'interviewers[0].positionIds[2]']],
    ['a span that ends before it starts', first({ availability: [span('11:00', '09:00')] }), ['interviewers[0].availability[0].endTime']],
    ['two spans that overlap', first({ availability: [span('09:00', '10:00'), span('09:30', '10:30')] }), ['interviewers[0].availability[1].startTime']],
    ['a time that is not a time', first({ availability: [span('9am', '25:00')] }), ['interviewers[0].availability[0].startTime', 'interviewers[0].availability[0].endTime']],
    ['nine spans', first({ availability: Array.from({ length: 9 }, (_, h) => span(`${String(8 + h).padStart(2, '0')}:00`, `${String(8 + h).padStart(2, '0')}:30`)) }), ['interviewers[0].availability']],
  ];
  for (const [name, sent, fields] of cases) {
    const refused = await call('put', 'interview-setup', sent).expect(400);
    assert.deepEqual(refusedFields(refused), fields, name);
  }
  assert.deepEqual((await call('get', 'interview-setup').expect(200)).body, before);
  // two spans that only touch are two valid spans (the control of this test)
  await call('put', 'interview-setup', first({ availability: [span('09:00', '10:00'), span('10:00', '11:00')] })).expect(200);
});

test('PA6 F4 one slot duration for the campaign: 15, 20 and 30 minutes are stored and cut the same day; any other value is refused', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  await call('post', 'campaign/publish', await draft()).expect(200); // windows 09:00–12:00 and 14:00–16:00: five hours
  const body = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  for (const [minutes, slots] of [[15, 20], [30, 10], [20, 15]]) {
    const { body: stored } = await call('put', 'interview-setup', { ...body, slotMinutes: minutes }).expect(200);
    assert.equal(stored.slotMinutes, minutes);
    const { body: schedule } = await call('get', 'schedule').expect(200);
    assert.deepEqual([schedule.parameters.slotMinutes, schedule.slots.length, schedule.slots[0]],
      [minutes, slots, span('09:00', `09:${minutes}`)], `${minutes} minutes`);
    const after = (await executive(fx.restart().http).then(x => x.call('get', 'interview-setup').expect(200))).body;
    assert.equal(after.slotMinutes, minutes, `${minutes} minutes after a restart`);
  }
  for (const value of [25, 0, 60, '20', 20.5, null]) {
    const refused = await call('put', 'interview-setup', { ...body, slotMinutes: value }).expect(400);
    assert.deepEqual(refusedFields(refused), ['slotMinutes'], JSON.stringify(value));
  }
  const { slotMinutes, ...without } = body;
  assert.equal(slotMinutes, 20);
  assert.deepEqual(refusedFields(await call('put', 'interview-setup', without).expect(400)), ['slotMinutes']);
  assert.equal((await call('get', 'interview-setup').expect(200)).body.slotMinutes, 20);
});
