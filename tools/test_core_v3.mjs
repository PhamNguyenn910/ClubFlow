/* Automated domain tests. Run: node tools/test_core_v3.mjs */
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const code=readFileSync(resolve(root,'js/shared.js'),'utf8');
const memory=new Map();
const context={structuredClone,console,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},
  window:{},document:{},URL,Blob,setTimeout};
runInNewContext(code,context,{filename:'shared.js'});
let d=context.window.ClubFlowDemo;
assert.ok(d,'Shared demo object is available');
assert.equal(d.state.applications.length,8);
assert.equal(new Set(d.state.applications.map(a=>a.sid)).size,7);
let a=d.analyze();
assert.equal(a.counts.Proposed,2,'Initial demo must have 2 proposed');
assert.equal(a.counts.Conflict,1,'Initial demo must show exactly one conflict');
assert.equal(a.counts.Unassigned,1,'Initial demo must have 1 unassigned');
assert.ok(a.assignments.find(x=>x.id==='A002').reasons.some(x=>x.includes('Applicant overlaps')));
assert.equal(a.valid,false);
assert.equal(d.escapeHTML('<script>"&'), '&lt;script&gt;&quot;&amp;');
// Same student, different applications: updates are isolated.
d.state.applications.find(x=>x.id==='A001').status='Rejected';
assert.equal(d.state.applications.find(x=>x.id==='A002').status,'Shortlisted');
d.syncSchedule();assert.ok(!d.state.schedule.some(x=>x.id==='A001'));
d.state.applications.find(x=>x.id==='A001').status='Shortlisted';
d.syncSchedule();assert.ok(d.state.schedule.some(x=>x.id==='A001'));
// Auto generation cannot assign second Content interview with short availability.
d.state.schedule=d.generate();a=d.analyze();
assert.equal(a.counts.Conflict,0,'Generator must avoid conflicts');
assert.equal(a.counts.Unassigned,1,'Short availability keeps A004 unassigned');
assert.ok(!a.valid);
// Extend availability: every shortlisted application must get a safe slot.
d.state.settings.availability['Phạm Quang Huy'].end='11:00';
d.state.schedule=d.generate();a=d.analyze();
assert.deepEqual([a.counts.Proposed,a.counts.Conflict,a.counts.Unassigned],[4,0,0]);
assert.equal(a.valid,true);
// Changing schedule to overlap same applicant is detected.
const a1=d.state.schedule.find(x=>x.id==='A001'), a2=d.state.schedule.find(x=>x.id==='A002');
a2.time=a1.time;a2.room='B203';a2.interviewer='Trương Mỹ Duyên';
a=d.analyze();assert.ok(a.counts.Conflict>=1);
// Same interviewer, same room, other student: detect overlaps.
a2.time='09:40–10:00';
const a4=d.state.schedule.find(x=>x.id==='A004');
a4.time=a1.time;a4.interviewer=a1.interviewer;a4.room=a1.room;
a=d.analyze();assert.ok(a.assignments.find(x=>x.id==='A004').reasons.some(x=>x.includes('Room overlaps')));
// Status Pending prevents confirmation.
d.state.schedule=d.generate();d.state.applications.find(x=>x.id==='A005').status='Pending';
assert.equal(d.analyze().valid,false);
// Wrong interviewer is disallowed.
d.state.applications.find(x=>x.id==='A005').status='Rejected';
d.state.schedule[0].interviewer='Vũ Thanh Trúc';
assert.ok(d.analyze().counts.Conflict>=1);
// Missing room should not assign any slots.
d.state.settings.rooms=[]; assert.equal(d.generate().length,4);
assert.ok(d.generate().every(x=>x.time==='—'));
// Time changes use the configured uniform duration.
d.state.settings.rooms=['A101','A103','B203'];d.state.settings.duration=15;
d.state.schedule=d.generate();
assert.ok(d.state.schedule.every(x=>x.time==='—'||d.parseRange(x.time).end-d.parseRange(x.time).start===15));
// persisted state can be read after reinitializing
assert.ok(d.save());runInNewContext(code,context,{filename:'shared.js'});
d=context.window.ClubFlowDemo;assert.equal(d.state.settings.duration,15);
d.reset();assert.equal(d.analyze().counts.Conflict,1);
console.log('PASS: 14 domain checks (default counts, duplicates, overlaps, generator, constraints, persistence, reset).');
