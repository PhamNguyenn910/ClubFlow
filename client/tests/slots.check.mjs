// Checks the slot helpers of the campaign form and of Interview setup (src/utils/slots.js) against
// the mock's own functions: the slots of the day (mock/lib/schedule.mjs, daySlots) and whether an
// applicant can be placed in a slot (assignmentProblems, which applies 06-schedule.md: the slot lies
// inside the windows the applicant chose, windows that touch counting as one span). What the note
// of Interview setup says about windows that touch must hold for the mock: a slot that lies across
// windows takes an applicant who chose all of them and none who chose fewer; a window no slot
// reaches never takes anyone.
// Node 18 or newer, no dependency, no server:   node client/tests/slots.check.mjs
import assert from 'node:assert/strict';
import { daySlots, durationsForEveryWindow, slotCover, windowsWithoutSlot } from '../src/utils/slots.js';
import { assignmentProblems, daySlots as mockDaySlots } from '../../mock/lib/schedule.mjs';

const DURATIONS = [15, 20, 30];
/** Windows from "09:00-09:15" texts, with ids as the API gives them. */
const windowsOf = (...texts) => texts.map((t, i) => ({ id: `win-${i + 1}`, startTime: t.slice(0, 5), endTime: t.slice(6) }));
const label = (x) => `${x.startTime}–${x.endTime}`;
const overlap = (x, y) => x.startTime < y.endTime && y.startTime < x.endTime;
/** The mock's state, with only what its slot functions read. */
const state = (windows, minutes) => ({
  campaign: { published: { availabilityWindows: windows } },
  setup: { slotMinutes: minutes, interviewers: [], roomIds: [] },
  rooms: [],
});
/** True when the mock places an applicant who chose `chosen` in the slot that starts at `start`. */
function placeable(windows, minutes, chosen, start) {
  const app = { fullName: 'Applicant', positionId: 'pos-x', availabilityWindowIds: chosen.map((w) => w.id) };
  return !('startTime' in assignmentProblems(state(windows, minutes), app, { startTime: start, interviewerId: null, roomId: null }));
}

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

check('the review\'s example, 30 minutes: 09:00–09:15 and 09:15–09:30 share 09:00–09:30; 10:00–10:15 holds none', () => {
  const w = windowsOf('09:00-09:15', '09:15-09:30', '10:00-10:15');
  assert.deepEqual(slotCover(w, 30), {
    slots: [{ startTime: '09:00', endTime: '09:30' }],
    across: [{ slot: '09:00–09:30', windows: ['09:00–09:15', '09:15–09:30'] }],
    none: ['10:00–10:15'],
    touching: ['09:00–09:15', '09:15–09:30'],
  });
  assert.deepEqual([placeable(w, 30, [w[0], w[1]], '09:00'), placeable(w, 30, w, '09:00'), placeable(w, 30, [w[0]], '09:00'), placeable(w, 30, [w[1]], '09:00')],
    [true, true, false, false], 'the mock places the applicant only with both windows');
});
check('the same windows, 20 minutes: 09:00–09:20 lies across the first two; 10:00–10:15 holds none', () => {
  const w = windowsOf('09:00-09:15', '09:15-09:30', '10:00-10:15');
  const cover = slotCover(w, 20);
  assert.deepEqual([cover.across, cover.none], [[{ slot: '09:00–09:20', windows: ['09:00–09:15', '09:15–09:30'] }], ['10:00–10:15']]);
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), [15]);
});
check('a chain of three windows of 20 minutes, 30 minutes: each slot needs the two windows it lies across', () => {
  const w = windowsOf('09:00-09:20', '09:20-09:40', '09:40-10:00');
  assert.deepEqual(slotCover(w, 30).across, [
    { slot: '09:00–09:30', windows: ['09:00–09:20', '09:20–09:40'] },
    { slot: '09:30–10:00', windows: ['09:20–09:40', '09:40–10:00'] },
  ]);
  assert.deepEqual([placeable(w, 30, [w[0], w[1]], '09:00'), placeable(w, 30, [w[1], w[2]], '09:30'), placeable(w, 30, [w[0], w[2]], '09:00'), placeable(w, 30, [w[0], w[2]], '09:30')],
    [true, true, false, false]);
});
check('a window with no slot of its own next to one that has one: the slot across both is named with both windows', () => {
  const w = windowsOf('09:00-09:40', '09:40-10:00');
  assert.deepEqual(slotCover(w, 30), {
    slots: [{ startTime: '09:00', endTime: '09:30' }, { startTime: '09:30', endTime: '10:00' }],
    across: [{ slot: '09:30–10:00', windows: ['09:00–09:40', '09:40–10:00'] }],
    none: [],
    touching: ['09:00–09:40', '09:40–10:00'],
  });
});
check('no note when every window holds a slot of its own, even with a slot across two windows', () => {
  const w = windowsOf('09:00-09:50', '09:50-10:40');
  const cover = slotCover(w, 20);
  assert.ok(cover.slots.some((s) => s.startTime === '09:40'), 'the slot 09:40–10:00 lies across both windows');
  assert.deepEqual([cover.across, cover.none], [[], []]);
});
check('no slot at all: every window is named, and no duration gives each window a slot of its own', () => {
  const w = windowsOf('09:00-09:10', '10:00-10:10', '11:00-11:10');
  assert.deepEqual(slotCover(w, 20), { slots: [], across: [], none: ['09:00–09:10', '10:00–10:10', '11:00–11:10'], touching: [] });
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), []);
});
check('two windows that touch and still hold no slot together are named as touching (15-minute windows, 20 minutes)', () => {
  const w = windowsOf('09:00-09:15', '09:45-10:00', '10:00-10:15');
  assert.deepEqual(slotCover(w, 20), { slots: [], across: [], none: ['09:00–09:15', '09:45–10:00', '10:00–10:15'], touching: ['09:45–10:00', '10:00–10:15'] });
  assert.deepEqual([placeable(w, 20, w, '09:40'), placeable(w, 20, w, '10:00')], [false, false], 'no slot of the grid lies inside 09:45–10:15');
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), [15]);
});
check('the windows of the default fixture hold a slot of their own with every duration', () => {
  const w = windowsOf('09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00');
  for (const minutes of DURATIONS) assert.deepEqual([slotCover(w, minutes).across, slotCover(w, minutes).none], [[], []], `${minutes} minutes`);
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), DURATIONS);
});
check('windows that cannot be read are left out, and an empty list gives no note', () => {
  assert.deepEqual(slotCover([], 20), { slots: [], across: [], none: [], touching: [] });
  assert.deepEqual(slotCover(windowsOf('09:00-09:30', '10:00-09:00').concat([{ id: 'x', startTime: '', endTime: '' }]), 30), { slots: [{ startTime: '09:00', endTime: '09:30' }], across: [], none: [], touching: [] });
  assert.deepEqual(durationsForEveryWindow([], DURATIONS), []);
});
check('publication: the 20-minute windows of the third review are accepted; the mock places in the middle window alone a slot of 20 minutes, none of 15', () => {
  const w = windowsOf('09:00-09:20', '10:20-10:40', '11:00-11:20');
  assert.deepEqual(windowsWithoutSlot(w), {});
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), [20]);
  assert.equal(placeable(w, 20, [w[1]], '10:20'), true, 'placed at 10:20 with 20 minutes');
  assert.equal(daySlots(w, 15).some((s) => placeable(w, 15, [w[1]], s.startTime)), false, 'with 15 minutes the middle window alone holds none');
});
check('publication: three 20-minute windows that touch are accepted; three 10-minute windows are refused, each with its 15-minute example', () => {
  assert.deepEqual(windowsWithoutSlot(windowsOf('09:00-09:20', '09:20-09:40', '09:40-10:00')), {});
  const refused = windowsWithoutSlot(windowsOf('09:00-09:10', '10:00-10:10', '11:00-11:10'));
  assert.deepEqual(Object.keys(refused), ['0', '1', '2']);
  assert.ok(refused[1].endsWith('With 15 minutes, slots are counted every 15 minutes from 09:00, the start of the earliest window, and this window holds none: make it cover one, for example 10:00–10:15.'), refused[1]);
});
check('publication: every window fits some duration, but no one duration fits them all, so the window that 15 minutes misses is refused', () => {
  const w = windowsOf('09:00-09:20', '10:45-11:00', '11:20-11:40');
  assert.deepEqual(durationsForEveryWindow(w, DURATIONS), []);
  assert.deepEqual(Object.keys(windowsWithoutSlot(w)), ['2']);
});

// Random campaigns: windows that never overlap (02-campaign.md), often touching.
let seed = 11;
const rnd = (n) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % n;
};
const t = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function randomWindows() {
  const windows = [];
  let start = 8 * 60 + rnd(12) * 5;
  const n = 3 + rnd(6);
  for (let i = 0; i < n && start < 22 * 60; i += 1) {
    const end = Math.min(start + 5 + rnd(18) * 5, 23 * 60);
    windows.push({ id: `win-${i + 1}`, startTime: t(start), endTime: t(end) });
    start = end + (rnd(2) === 0 ? 0 : rnd(20) * 5);
  }
  return windows;
}
// the high bits of the same sequence: its low bits repeat too soon for the choices below
const pick = (n) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return Math.floor(seed / 65536) % n;
};
/** Windows on a grid of 20 or 30 minutes from the first start, one or two steps long, now and then moved by 5 or 10 minutes. */
function gridWindows() {
  const windows = [];
  const step = pick(2) === 0 ? 20 : 30;
  let start = 8 * 60 + pick(12) * 5;
  const n = 3 + pick(6);
  for (let i = 0; i < n && start < 21 * 60; i += 1) {
    const steps = pick(3) === 0 ? 2 : 1;
    let [a, b] = [start, start + step * steps];
    if (pick(8) === 0) a += 5 * (1 + pick(2));
    if (pick(8) === 0) b -= 5 * (1 + pick(2));
    windows.push({ id: `win-${i + 1}`, startTime: t(a), endTime: t(Math.max(b, a + 5)) });
    start += step * (steps + pick(3));
  }
  return windows;
}

const seen = { windows: 0, withoutOwnSlot: 0, across: 0, none: 0, published: 0, publishedWithout15: 0 };
check('3000 random campaigns (1000 of them on a 20- or 30-minute grid), 15, 20 and 30 minutes: the slots, the note and the publication rule agree with the mock', () => {
  const problems = [];
  const fail = (what, windows, minutes) => problems.length < 5 && problems.push(`${what} (${minutes} min): ${windows.map(label).join(', ')}`);
  for (let k = 0; k < 3000; k += 1) {
    const windows = k < 2000 ? randomWindows() : gridWindows();
    for (const minutes of DURATIONS) {
      const slots = daySlots(windows, minutes);
      if (JSON.stringify(slots) !== JSON.stringify(mockDaySlots(state(windows, minutes), minutes))) fail('slots differ from the mock', windows, minutes);
      const cover = slotCover(windows, minutes);
      seen.across += cover.across.length;
      seen.none += cover.none.length;
      const ownSlot = (w) => slots.some((s) => overlap(w, s) && placeable(windows, minutes, [w], s.startTime));
      // a window no slot reaches: the mock never places anyone there, even with every window chosen
      for (const text of cover.none) {
        const w = windows.find((x) => label(x) === text);
        if (slots.some((s) => overlap(w, s) && placeable(windows, minutes, windows, s.startTime))) fail(`${text} is said to hold none`, windows, minutes);
      }
      const noneWindows = windows.filter((w) => cover.none.includes(label(w)));
      if (noneWindows.length && slots.some((s) => placeable(windows, minutes, noneWindows, s.startTime))) fail('an applicant of the windows that hold none is placed', windows, minutes);
      // a slot across windows: placed with all of them, never with one fewer
      for (const item of cover.across) {
        const ws = item.windows.map((text) => windows.find((x) => label(x) === text));
        const start = item.slot.slice(0, 5);
        if (!placeable(windows, minutes, ws, start)) fail(`${item.slot} is not placed with its windows`, windows, minutes);
        if (ws.some((w) => placeable(windows, minutes, ws.filter((v) => v !== w), start))) fail(`${item.slot} is placed with fewer windows`, windows, minutes);
      }
      // every window without a slot of its own is in the note, and only those
      for (const w of windows) {
        const own = ownSlot(w);
        seen.windows += 1;
        if (!own) seen.withoutOwnSlot += 1;
        const named = cover.none.includes(label(w)) || cover.across.some((item) => item.windows.includes(label(w)));
        if (!own && !named) fail(`${label(w)} has no slot of its own and is not in the note`, windows, minutes);
        if (own && cover.none.includes(label(w))) fail(`${label(w)} has a slot of its own and is said to hold none`, windows, minutes);
      }
      if ((durationsForEveryWindow(windows, [minutes]).length === 1) !== windows.every(ownSlot)) fail('durationsForEveryWindow', windows, minutes);
      const touchingNow = windows.filter((w) => windows.some((v) => v !== w && (v.endTime === w.startTime || v.startTime === w.endTime))).map(label);
      if (JSON.stringify(cover.touching) !== JSON.stringify(touchingNow)) fail('touching', windows, minutes);
    }
    // the publication rule: refused exactly when no duration gives every window a slot of its own
    // (one where the mock places an applicant who chose that window alone); then the windows
    // refused are those without one with the duration that leaves fewest (the shortest that ties)
    const refused = windowsWithoutSlot(windows);
    const missing = DURATIONS.map((minutes) => windows.filter((w) => !daySlots(windows, minutes).some((s) => overlap(w, s) && placeable(windows, minutes, [w], s.startTime))));
    const fewest = Math.min(...missing.map((list) => list.length));
    const expected = fewest === 0 ? [] : missing.find((list) => list.length === fewest).map((w) => windows.indexOf(w));
    if (JSON.stringify(Object.keys(refused).map(Number)) !== JSON.stringify(expected)) fail('publication rule', windows, DURATIONS.join('/'));
    if (fewest === 0) seen.published += 1;
    if (fewest === 0 && missing[0].length > 0) seen.publishedWithout15 += 1;
  }
  assert.deepEqual(problems, []);
});
console.log(`      checked: ${seen.windows} windows with a duration, ${seen.withoutOwnSlot} of them without a slot of their own, ${seen.across} slots across windows, ${seen.none} windows no slot reaches`);
console.log(`      publication rule: ${seen.published} of 3000 campaigns can be published, ${seen.publishedWithout15} of them only with 20 or 30 minutes`);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
