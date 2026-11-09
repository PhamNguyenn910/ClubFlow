/* ClubFlow PA#2 progressive-enhancement demo state. No backend or external requests. */
(() => {
  'use strict';
  const FIXTURE = {"club":"HCMUS Creative Society (HCS)","campaign":"HCS Recruitment 2026 — Autumn Intake","application_open":"2026-11-02","application_close":"2026-11-20","interview_date":"2026-11-24","slot_duration_minutes":20,"applications":[{"id":"A001","sid":"S241001","name":"Nguyễn Trần Bảo Anh","initials":"BA","email":"baoanh.nguyen@student.hcmus.edu.vn","position":"Content Writer","team":"Content & Communications","date":"05 Nov 2026","status":"Shortlisted","statement":"I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.","notes":"Strong writing sample and portfolio. Recommended for the Content team.","cv":"Content writing, editorial planning, event coverage."},{"id":"A002","sid":"S241001","name":"Nguyễn Trần Bảo Anh","initials":"BA","email":"baoanh.nguyen@student.hcmus.edu.vn","position":"Event Coordinator","team":"Event Operations","date":"06 Nov 2026","status":"Shortlisted","statement":"I have coordinated student volunteer sessions and learned to work with tight schedules. I would like to apply those organizational skills to HCS events.","notes":"Separate application from A001. Relevant volunteer coordination experience.","cv":"Event planning, volunteer coordination, checklists."},{"id":"A003","sid":"S241129","name":"Võ Trần Minh Khánh Ngọc","initials":"KN","email":"khanhngoc.vo@student.hcmus.edu.vn","position":"Visual Designer","team":"Design & Media","date":"07 Nov 2026","status":"Shortlisted","statement":"I use typography, layout, and photography to communicate simple stories. I would like to support the club with visual posts and on-campus media.","notes":"Portfolio demonstrates balanced composition and accessible typography.","cv":"Figma, Canva, Adobe Illustrator, visual storytelling."},{"id":"A004","sid":"S241211","name":"Lê Hoàng Gia Bảo","initials":"GB","email":"giabao.le@student.hcmus.edu.vn","position":"Content Writer","team":"Content & Communications","date":"07 Nov 2026","status":"Shortlisted","statement":"I enjoy interviews, research, and editing short articles. My goal is to help students discover club activities and opportunities.","notes":"Good interview sample and clear communication skills.","cv":"Campus journalism, interviewing, copy editing."},{"id":"A005","sid":"S241258","name":"Phạm Thùy Minh Trang","initials":"MT","email":"minhtrang.pham@student.hcmus.edu.vn","position":"Visual Designer","team":"Design & Media","date":"08 Nov 2026","status":"Rejected","statement":"I would like to practice digital design with the club and learn how creative projects are coordinated.","notes":"Not shortlisted at CV stage due to insufficient relevant portfolio examples.","cv":"Personal illustration and entry-level design practice."},{"id":"A006","sid":"S241323","name":"Trần Đình Khánh","initials":"DK","email":"dinhkhanh.tran@student.hcmus.edu.vn","position":"Event Coordinator","team":"Event Operations","date":"08 Nov 2026","status":"Rejected","statement":"I am interested in event logistics and want to contribute to campus activities.","notes":"Application needs clearer evidence of event coordination experience.","cv":"Student volunteer participation and class events."},{"id":"A007","sid":"S241390","name":"Đặng Nhật Huy","initials":"NH","email":"nhathuy.dang@student.hcmus.edu.vn","position":"Content Writer","team":"Content & Communications","date":"09 Nov 2026","status":"Rejected","statement":"I like writing about university life and hope to meet new people through club activities.","notes":"Writing sample does not yet meet the role requirements.","cv":"Personal blog entries and school news posts."},{"id":"A008","sid":"S241452","name":"Nguyễn Hoàng Thảo My Phương Anh","initials":"PA","email":"phuonganh.nguyen@student.hcmus.edu.vn","position":"Event Coordinator","team":"Event Operations","date":"10 Nov 2026","status":"Rejected","statement":"I want to help with event planning, operations, and communications for student activities.","notes":"Motivation statement is present, but required experience is not sufficiently demonstrated.","cv":"Volunteering, class event support, and team presentations."}],"draft_assignments":[{"id":"A001","time":"09:00–09:20","interviewer":"Phạm Quang Huy","room":"A101","status":"Proposed"},{"id":"A002","time":"09:10–09:30","interviewer":"Trương Mỹ Duyên","room":"B203","status":"Conflict"},{"id":"A003","time":"09:20–09:40","interviewer":"Vũ Thanh Trúc","room":"A103","status":"Proposed"},{"id":"A004","time":"—","interviewer":"—","room":"—","status":"Unassigned"}],"resolved_assignments":[{"id":"A001","time":"09:00–09:20","interviewer":"Phạm Quang Huy","room":"A101","status":"Confirmed"},{"id":"A002","time":"09:40–10:00","interviewer":"Trương Mỹ Duyên","room":"B203","status":"Confirmed"},{"id":"A003","time":"09:20–09:40","interviewer":"Vũ Thanh Trúc","room":"A103","status":"Confirmed"},{"id":"A004","time":"10:00–10:20","interviewer":"Phạm Quang Huy","room":"A101","status":"Confirmed"}],"interviewers":["Phạm Quang Huy","Trương Mỹ Duyên","Vũ Thanh Trúc"],"rooms":["A101","A103","B203"]};
  const KEY = 'clubflow-pa2-v3';
  const positions = [
    { department:'Content & Communications', name:'Content Writer', quota:3,
      description:'Write clear announcements, member stories, and recruitment updates for HCS.',
      requirements:'Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.' },
    { department:'Design & Media', name:'Visual Designer', quota:2,
      description:'Design social posts, event banners, and accessible visual assets for students.',
      requirements:'Portfolio with 2–3 examples; attention to typography and visual hierarchy.' },
    { department:'Event Operations', name:'Event Coordinator', quota:3,
      description:'Coordinate event logistics, volunteers, schedules and on-campus materials.',
      requirements:'Planning skills, reliable communication and experience supporting student activities.' }
  ];
  function defaults() {
    return {
      published:false, confirmed:false,
      campaign: { name:FIXTURE.campaign, club:FIXTURE.club, open:FIXTURE.application_open,
        close:FIXTURE.application_close,
        description:'Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.',
        instructions:'Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words), and available interview time slots. Applications close on 20 November 2026.',
        positions: structuredClone(positions) },
      applications: FIXTURE.applications.map(a=>({...a})),
      schedule:FIXTURE.draft_assignments.map(a=>({...a})),
      settings:{date:FIXTURE.interview_date,start:'09:00',end:'12:00',duration:20,
        availability:{'Phạm Quang Huy':{start:'09:00',end:'09:20'},
          'Trương Mỹ Duyên':{start:'09:00',end:'12:00'},
          'Vũ Thanh Trúc':{start:'09:00',end:'12:00'}},
        rooms:['A101','A103','B203'],
        applicantAvailability:Object.fromEntries(FIXTURE.applications.map(a=>[a.sid,{start:'09:00',end:'12:00'}]))}
    };
  }
  function load() {
    try {
      const s=localStorage.getItem(KEY);
      if(s) {
        const o=JSON.parse(s);
        if(o && o.campaign && Array.isArray(o.applications) && Array.isArray(o.schedule) && o.settings) return o;
      }
    } catch (_e) { /* Private browsing may block storage; in-memory mode still works. */ }
    return defaults();
  }
  let state=load();
  function save() {
    try { localStorage.setItem(KEY,JSON.stringify(state)); return true; }
    catch (_e) { return false; }
  }
  const byId=id=>state.applications.find(a=>a.id===id);
  const roleFor=position=>({ 'Content Writer':'Phạm Quang Huy','Event Coordinator':'Trương Mỹ Duyên','Visual Designer':'Vũ Thanh Trúc' })[position]||'';
  const toMinute=time=>{const [h,m]=String(time).split(':').map(Number); return h*60+m;};
  const toTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  function parseRange(value) {
    const m=String(value||'').match(/^(\d\d:\d\d)[–-](\d\d:\d\d)$/);
    return m ? {start:toMinute(m[1]),end:toMinute(m[2])}:null;
  }
  const overlap=(a,b)=>a.start<b.end && b.start<a.end;
  function analyze(schedule=state.schedule) {
    const s=state.settings;
    const shortlisted=state.applications.filter(a=>a.status==='Shortlisted');
    const errors={};
    const assigned=schedule.filter(x=>x.time && x.time!=='—');
    for(const a of shortlisted) {
      const x=schedule.find(t=>t.id===a.id);
      if(!x||x.time==='—') {errors[a.id]=['No interview assignment available'];continue;}
      const list=[];
      const range=parseRange(x.time), slot=Number(s.duration);
      if(!range || range.end-range.start!==slot || range.start<toMinute(s.start) || range.end>toMinute(s.end)) list.push('Outside the selected window or invalid slot duration');
      const qualified=roleFor(a.position);
      if(!qualified || x.interviewer!==qualified) list.push('Interviewer is not assigned to this position');
      const applicantTime=s.applicantAvailability?.[a.sid]||{start:'09:00',end:'12:00'};
      if(range && (range.start<toMinute(applicantTime.start)||range.end>toMinute(applicantTime.end))) list.push('Applicant is unavailable at this time');
      const availability=s.availability[x.interviewer];
      if(range && (!availability || range.start<toMinute(availability.start) || range.end>toMinute(availability.end))) list.push('Interviewer is unavailable at this time');
      if(!s.rooms.includes(x.room)) list.push('Room is unavailable');
      if(range) for(const y of assigned) {
        if(y.id===x.id || assigned.indexOf(y) >= assigned.indexOf(x)) continue;
        const r=parseRange(y.time), other=byId(y.id);
        if(!r || !overlap(range,r) || !other) continue;
        if(other.sid===a.sid) list.push('Applicant overlaps with '+y.id);
        if(y.interviewer===x.interviewer) list.push('Interviewer overlaps with '+y.id);
        if(y.room===x.room) list.push('Room overlaps with '+y.id);
      }
      if(list.length) errors[a.id]=[...new Set(list)];
    }
    const result=shortlisted.map(a=>{
      const x=schedule.find(t=>t.id===a.id);
      return {...(x||{id:a.id,time:'—',interviewer:'—',room:'—'}),
        status:!x||x.time==='—'?'Unassigned':errors[a.id]?'Conflict':'Proposed',
        reasons:errors[a.id]||[]};
    });
    const counts={Proposed:0,Conflict:0,Unassigned:0};
    for(const a of result) counts[a.status]++;
    return {assignments:result,counts,valid:result.length>0 && !counts.Conflict && !counts.Unassigned && state.applications.every(a=>a.status!=='Pending'),shortlisted};
  }
  function generate() {
    const s=state.settings;
    const apps=state.applications.filter(a=>a.status==='Shortlisted');
    const result=[];
    for(const a of apps) {
      const qualified=roleFor(a.position);
      let found=null, avail=s.availability[qualified], applicantTime=s.applicantAvailability?.[a.sid]||{start:'09:00',end:'12:00'};
      if(qualified && avail) {
        for(let n=toMinute(s.start);n+Number(s.duration)<=toMinute(s.end);n+=Number(s.duration)) {
          if(n<toMinute(avail.start)||n+Number(s.duration)>toMinute(avail.end) || n<toMinute(applicantTime.start)||n+Number(s.duration)>toMinute(applicantTime.end)) continue;
          for(const room of s.rooms) {
            const candidate={id:a.id,time:toTime(n)+'–'+toTime(n+Number(s.duration)),interviewer:qualified,room};
            const temporary=[...result,candidate];
            const candidateRange={start:n,end:n+Number(s.duration)};
            const conflicts=result.some(x=>{
              const old=byId(x.id), r=parseRange(x.time);
              return r&&overlap(r,candidateRange)&&(x.room===room||x.interviewer===qualified||old?.sid===a.sid);
            });
            if(!conflicts) { found=candidate;break; }
          }
          if(found) break;
        }
      }
      result.push(found||{id:a.id,time:'—',interviewer:'—',room:'—'});
    }
    return result;
  }
  function syncSchedule() {
    const ids=new Set(state.applications.filter(a=>a.status==='Shortlisted').map(a=>a.id));
    state.schedule=state.schedule.filter(a=>ids.has(a.id));
    for(const id of ids) if(!state.schedule.some(a=>a.id===id)) state.schedule.push({id,time:'—',interviewer:'—',room:'—'});
  }
  const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function download(name,rows) {
    const contents='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),300);
  }
  window.ClubFlowDemo={fixture:FIXTURE, get state(){return state;}, save, reset(){state=defaults();save();return state;},
    byId,roleFor,toMinute,toTime,parseRange,overlap,analyze,generate,syncSchedule,escapeHTML,download};
})();