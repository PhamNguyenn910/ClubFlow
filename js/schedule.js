/* Screen 3: local, deterministic scheduling demo. No backend, network, or
   room booking. JavaScript off: original sample/conflict/confirmed illustration
   remains visible, including relative CSV links. */
(() => {
  'use strict';
  const demo=window.ClubFlowDemo;if(!demo)return;
  const s=demo.state, $=id=>document.getElementById(id), esc=demo.escapeHTML;
  const staticGuide=document.getElementById('static-assignment-guide');
  if(staticGuide)staticGuide.hidden=true;
  const date=$('interview-date'),windowSelect=$('time-window'),duration=$('slot-duration');
  const availabilityGrid=$('availability-grid'),tbody=$('draft-schedule-table').tBodies[0];
  const box=$('manual-assignment'),form=$('assignment-form');
  const announce=(message,error=false)=>{const el=$('schedule-feedback');el.hidden=false;el.textContent=message;el.classList.toggle('is-error',error);};
  const people=[{name:'Phạm Quang Huy',position:'Content Writer'},
    {name:'Trương Mỹ Duyên',position:'Event Coordinator'},
    {name:'Vũ Thanh Trúc',position:'Visual Designer'}];
  const timeToMinutes=demo.toMinute, minutesToTime=demo.toTime;
  function readSettings(){
    s.settings.date=date.value;
    const [start,end]=windowSelect.value.split('-');s.settings.start=start;s.settings.end=end;
    s.settings.duration=Number(duration.value);
    for(const person of people){
      s.settings.availability[person.name]={start:$('from-'+person.name.replaceAll(' ', '-')).value,
        end:$('to-'+person.name.replaceAll(' ', '-')).value};
    }
    s.settings.rooms=[...document.querySelectorAll('input[name="active-room"]:checked')].map(x=>x.value);
  }
  function validSettings(){
    if(!date.value||date.value<=s.campaign.close){announce('Interview date must be after the application closing date.',true);return false;}
    if(timeToMinutes(s.settings.start)>=timeToMinutes(s.settings.end)){announce('The time window end must be later than its start.',true);return false;}
    for(const [person,a] of Object.entries(s.settings.availability)){
      if(timeToMinutes(a.start)>=timeToMinutes(a.end)){announce(`Availability end must be later than start for ${person}.`,true);return false;}
    }
    if(!s.settings.rooms.length){announce('Select at least one available room.',true);return false;}
    return true;
  }
  function updateAvailability(){
    availabilityGrid.replaceChildren();
    for(const person of people){
      const key=person.name.replaceAll(' ','-'),avail=s.settings.availability[person.name]||{start:'09:00',end:'12:00'};
      const wrapper=document.createElement('div');wrapper.className='availability-person';
      wrapper.innerHTML=`<strong>${esc(person.name)}</strong><span class="hint">${esc(person.position)} · assigned role</span>
        <div class="field-grid"><div class="field"><label for="from-${key}">Available from</label><input type="time" id="from-${key}" value="${esc(avail.start)}"></div>
        <div class="field"><label for="to-${key}">Available until</label><input type="time" id="to-${key}" value="${esc(avail.end)}"></div></div>`;
      availabilityGrid.append(wrapper);
    }
  }
  function updateRows(){
    demo.syncSchedule();
    const analyzed=demo.analyze(), {assignments,counts}=analyzed;
    const paramDate=document.querySelector('section[aria-labelledby="parameters-heading"] .card-heading .badge');
    if(paramDate)paramDate.textContent=s.settings.date;
    const confirmed=s.confirmed;
    tbody.replaceChildren();
    for(const item of assignments){
      const a=demo.byId(item.id);if(!a)continue;
      const status=confirmed?'Confirmed':item.status;
      const css=status==='Conflict'?'conflict-row':status==='Unassigned'?'unassigned-row':'';
      const badgeClass=status==='Conflict'?'badge-danger':status==='Unassigned'?'badge-warning':status==='Confirmed'?'badge-success':'badge-primary';
      const reason=item.reasons.length?`<span class="secondary-line">${esc(item.reasons.join('; '))}</span>`:'';
      const tr=document.createElement('tr');tr.className=css;
      tr.innerHTML=`<th scope="row"><span class="candidate-name">${esc(a.name)}</span><span class="secondary-line">${esc(a.id)} · ${esc(a.position)}</span></th>
        <td data-label="Time"><span class="time">${esc(item.time)}</span></td>
        <td data-label="Interviewer">${esc(item.interviewer)}</td>
        <td data-label="Room">${esc(item.room)}</td>
        <td data-label="Status"><span class="badge ${badgeClass}">${status}</span>${reason}</td>
        <td class="action-cell" data-label="Action">${confirmed?'Read-only':`<button type="button" class="btn btn-small btn-secondary" data-edit="${esc(item.id)}">${status==='Conflict'?'Resolve':status==='Unassigned'?'Assign slot':'Edit'}</button>`}</td>`;
      tbody.append(tr);
    }
    const values=document.querySelectorAll('section[aria-labelledby="schedule-overview-heading"] .stats .stat-value');
    if(values.length>=4){values[0].textContent=assignments.length;values[1].textContent=confirmed?0:counts.Proposed;values[2].textContent=confirmed?0:counts.Conflict;values[3].textContent=confirmed?0:counts.Unassigned;}
    const summary=$('schedule-summary');
    summary.querySelector('.badge-row').innerHTML=confirmed?
      `<span class="badge badge-success">${assignments.length} Confirmed</span><span class="badge badge-success">0 Conflict</span><span class="badge badge-success">0 Unassigned</span>`:
      `<span class="badge badge-primary">${counts.Proposed} Proposed</span><span class="badge badge-danger">${counts.Conflict} Conflict</span><span class="badge badge-warning">${counts.Unassigned} Unassigned</span><span class="small muted">${counts.Proposed} + ${counts.Conflict} + ${counts.Unassigned} = ${assignments.length} shortlisted applications</span>`;
    const issues=assignments.filter(x=>x.status!=='Proposed');
    summary.querySelector('.status-help').replaceChildren();
    for(const item of issues){
      const p=document.createElement('p');p.textContent=`${item.id} (${item.status}): ${item.reasons.join('; ')||'Assign a qualified interviewer, a free room and a valid slot.'}`;
      summary.querySelector('.status-help').append(p);
    }
    const banner=$('conflict-notice');banner.hidden=confirmed || !issues.length;
    if(!banner.hidden){banner.className='notice '+(counts.Conflict?'notice-danger':'notice-warning');
      banner.replaceChildren();const strong=document.createElement('strong');strong.textContent=counts.Conflict?'Scheduling conflict detected: ':'Scheduling attention needed: ';
      banner.append(strong,document.createTextNode(issues.map(x=>`${x.id}: ${x.reasons.join('; ')||'not assigned'}`).join(' | ')));}
    const mainBadge=document.querySelector('.page-intro .badge-row .badge-warning');
    if(mainBadge){mainBadge.className='badge '+(confirmed?'badge-success':'badge-warning');
      mainBadge.textContent=confirmed?`${assignments.length} confirmed interviews`:`${counts.Proposed} proposed · ${counts.Conflict} conflict · ${counts.Unassigned} unassigned`;}
    const approval=$('approve-schedule');
    const canConfirm=!confirmed && analyzed.valid && s.settings.date>s.campaign.close;
    approval.disabled=!canConfirm;
    approval.closest('.stack-tight').querySelector('.hint').textContent=confirmed?'Schedule confirmed and locked (local demo).':canConfirm?'All shortlisted applications have valid assignments. Ready for approval.':`Blocked: ${counts.Conflict} conflict(s), ${counts.Unassigned} unassigned, or pending/invalid campaign conditions.`;
    const statusBanner=$('demo-state');statusBanner.hidden=false;
    statusBanner.textContent=confirmed?'Confirmed · read-only in local browser storage. No applicant notifications are sent.':'Interactive local schedule demo: edit resources, generate draft, resolve conflicts and confirm. The no-JavaScript static version remains visible.';
    const sample=$('confirmed-example');sample.hidden=confirmed;
    for(const control of [date,windowSelect,duration,$('generate-draft'),$('save-schedule'),...document.querySelectorAll('#availability-editor input')])control.disabled=confirmed;
    const notes=document.querySelector('.card-heading .badge-warning');if(notes && confirmed){notes.textContent='Confirmed';notes.className='badge badge-success';}
    if(confirmed)box.hidden=true;
  }
  updateAvailability();
  const nameBadge=document.querySelector('.page-intro .badge-primary');
  if(nameBadge)nameBadge.textContent=s.campaign.name;
  const overviewDescription=document.querySelector('section[aria-labelledby="schedule-overview-heading"] .card-heading p');
  if(overviewDescription)overviewDescription.textContent=`CV screening for this sample campaign is complete. All shortlisted applications require non-overlapping assignments after the ${s.campaign.close} closing date.`;
  const av=$('availability-editor');av.hidden=false;
  date.readOnly=false;date.value=s.settings.date;
  const desiredWindow=`${s.settings.start}-${s.settings.end}`;
  if([...windowSelect.options].some(o=>o.value===desiredWindow))windowSelect.value=desiredWindow;
  duration.value=String(s.settings.duration);
  for(const x of document.querySelectorAll('input[name="active-room"]'))x.checked=s.settings.rooms.includes(x.value);
  for(const element of [date,windowSelect,duration,...av.querySelectorAll('input')]){
    element.disabled=s.confirmed;
    element.addEventListener('change',()=>{
      if(s.confirmed)return;
      readSettings();demo.save();updateRows();
      announce('Scheduling parameters updated. Existing draft is rechecked. Regenerate if needed.');
    });
  }
  $('generate-draft').disabled=s.confirmed;
  $('save-schedule').disabled=s.confirmed;
  $('reset-demo').disabled=false;
  $('generate-draft').addEventListener('click',()=>{
    if(s.confirmed)return;readSettings();if(!validSettings())return;
    s.schedule=demo.generate();demo.save();updateRows();
    announce('Draft generated from earliest available combinations of qualified interviewer, applicant availability, and free room. Unassigned items need manual resolution.');
  });
  let editing='';
  function openEdit(id){
    if(s.confirmed)return;
    const a=demo.byId(id);if(!a)return;
    editing=id;const current=s.schedule.find(x=>x.id===id);
    $('assignment-id').value=`${a.id} · ${a.name} · ${a.position}`;
    const t=$('assignment-time');t.replaceChildren();
    const step=5;let start=timeToMinutes(s.settings.start),end=timeToMinutes(s.settings.end),d=Number(s.settings.duration);
    for(let n=start;n+d<=end;n+=step){const opt=document.createElement('option');opt.value=minutesToTime(n);opt.textContent=minutesToTime(n)+'–'+minutesToTime(n+d);t.append(opt);}
    const old=demo.parseRange(current?.time);if(old && [...t.options].some(x=>x.value===minutesToTime(old.start))) t.value=minutesToTime(old.start);
    const selector=$('assignment-interviewer');selector.replaceChildren();
    const qualified=demo.roleFor(a.position);
    if(qualified){const option=document.createElement('option');option.value=qualified;option.textContent=qualified+' · '+a.position;selector.append(option);}
    const rooms=$('assignment-room');rooms.replaceChildren();
    for(const room of s.settings.rooms){const option=document.createElement('option');option.value=room;option.textContent=room;rooms.append(option);}
    if(current && s.settings.rooms.includes(current.room))rooms.value=current.room;
    box.hidden=false;box.scrollIntoView({block:'start',behavior:'smooth'});t.focus();
  }
  tbody.addEventListener('click',event=>{
    const button=event.target.closest('button[data-edit]');if(button)openEdit(button.dataset.edit);
  });
  $('cancel-assignment').addEventListener('click',()=>{box.hidden=true;editing='';});
  form.addEventListener('submit',event=>{
    event.preventDefault();if(s.confirmed||!editing)return;
    readSettings();if(!validSettings())return;
    const start=$('assignment-time').value, duration=Number(s.settings.duration);
    if(!start || !$('assignment-interviewer').value || !$('assignment-room').value){announce('Select a valid time, qualified interviewer and active room.',true);return;}
    const range=start+'–'+minutesToTime(timeToMinutes(start)+duration);
    const record=s.schedule.find(x=>x.id===editing);
    if(!record)return;
    record.time=range;record.interviewer=$('assignment-interviewer').value;record.room=$('assignment-room').value;
    demo.save();updateRows();box.hidden=true;
    announce(`Assignment ${editing} updated. All people, room and time conflicts have been rechecked. Conflicting assignments cannot be confirmed.`);
    editing='';
  });
  $('save-schedule').addEventListener('click',()=>{
    if(s.confirmed)return;
    readSettings();const ok=demo.save();updateRows();
    announce(ok?'Draft and availability saved in this browser only.':'Draft retained in this tab only; storage was blocked.');
  });
  $('approve-schedule').addEventListener('click',()=>{
    if(s.confirmed)return;
    readSettings();const checked=demo.analyze();
    if(!validSettings()||!checked.valid){updateRows();announce('Approval blocked: resolve all unscheduled/conflicting applications, complete CV review and validate dates.',true);return;}
    if(!window.confirm(`Confirm ${checked.assignments.length} interviews? The campaign, screening decisions and timetable will become read-only in this local demo.`))return;
    s.confirmed=true;demo.save();updateRows();
    announce(`${checked.assignments.length} interviews confirmed in this browser. Campaign and review decisions are now read-only. No real notifications were sent.`);
  });
  $('reset-demo').addEventListener('click',()=>{
    if(!window.confirm('Reset local sample campaign, decisions and schedule to the initial example?'))return;
    demo.reset();window.location.reload();
  });
  $('export-schedule').addEventListener('click',event=>{
    event.preventDefault();const rows=s.schedule.map(x=>{
      const a=demo.byId(x.id);const result=demo.analyze().assignments.find(e=>e.id===x.id);
      return [x.id,a?.name,a?.position,s.settings.date,x.time,x.interviewer,x.room,s.confirmed?'Confirmed':result?.status];
    });
    demo.download('clubflow-interview-schedule-current.csv',[["Application ID","Applicant","Position","Date","Time","Interviewer","Room","Status"],...rows]);
  });
  updateRows();
})();
