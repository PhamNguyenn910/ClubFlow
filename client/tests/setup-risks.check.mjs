// Checks when Interview setup (C4) asks before saving because a draft schedule could lose
// assignments (setupRisks in src/utils/setupForm.js). The rule it must follow is the mock's: an
// interview fits inside ONE availability span of its interviewer; two spans that only touch are
// not joined (mock/lib/schedule.mjs, assignmentProblems).
// Node 18 or newer, no dependency, no server:   node client/tests/setup-risks.check.mjs
import assert from 'node:assert/strict';
import { setupFormFrom, setupRisks } from '../src/utils/setupForm.js';

/** A stored setup with one interviewer whose availability is `spans` ("09:00-10:00"). */
const stored = (...spans) => ({
  slotMinutes: 20,
  rooms: [{ id: 'room-a101', name: 'A101', selected: true }],
  interviewers: [{
    id: 'u-int-comms', fullName: 'Interviewer', email: 'int@clubflow.test', positionIds: ['pos-comms'],
    availability: spans.map((s) => ({ startTime: s.slice(0, 5), endTime: s.slice(6) })),
  }],
});
/** The form after the interviewer's availability was changed to `spans`. */
function edited(setup, ...spans) {
  const form = setupFormFrom(setup);
  form.interviewers[0].availability = spans.map((s, i) => ({ key: `k${i}`, startTime: s.slice(0, 5), endTime: s.slice(6) }));
  return form;
}
const reduced = (before, after) => setupRisks(edited(stored(...before), ...after), stored(...before)).availabilityReduced;

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`ok    ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${name}\n      ${error.message.split('\n').join('\n      ')}`);
  }
}

check('the reported case: 09:00-10:00 split into 09:00-09:30 and 09:30-10:00 asks (an interview at 09:20-09:40 no longer fits)', () => {
  assert.equal(reduced(['09:00-10:00'], ['09:00-09:30', '09:30-10:00']), true);
});
check('the same split given in the other order asks too', () => {
  assert.equal(reduced(['09:00-10:00'], ['09:30-10:00', '09:00-09:30']), true);
});
check('a span split with a gap asks', () => {
  assert.equal(reduced(['09:00-11:00'], ['09:00-09:40', '10:00-11:00']), true);
});
check('a shortened span asks', () => {
  assert.equal(reduced(['09:00-11:00'], ['09:00-10:30']), true);
});
check('a removed span asks', () => {
  assert.equal(reduced(['09:00-11:00', '15:00-16:00'], ['09:00-11:00']), true);
});
check('a span moved to another time asks', () => {
  assert.equal(reduced(['09:00-10:00'], ['10:00-11:00']), true);
});
check('unchanged spans do not ask, in any order', () => {
  assert.equal(reduced(['09:00-11:00', '15:00-16:00'], ['15:00-16:00', '09:00-11:00']), false);
});
check('a widened span does not ask', () => {
  assert.equal(reduced(['09:00-10:00'], ['08:30-11:00']), false);
});
check('two touching spans joined into one span do not ask (each old span lies inside the new one)', () => {
  assert.equal(reduced(['09:00-10:00', '10:00-11:00'], ['09:00-11:00']), false);
});
check('an added span does not ask', () => {
  assert.equal(reduced(['09:00-10:00'], ['09:00-10:00', '13:00-14:00']), false);
});
check('the other risks are unchanged: a new slot duration, a room or a position taken away', () => {
  const setup = stored('09:00-10:00');
  const form = setupFormFrom(setup);
  form.slotMinutes = 30;
  form.roomIds = [];
  form.interviewers[0].positionIds = [];
  assert.deepEqual(setupRisks(form, setup), { durationChanged: true, roomsRemoved: true, positionsRemoved: true, availabilityReduced: false });
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
