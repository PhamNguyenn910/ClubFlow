/* Screen 2: screening decisions are independent per APPLICATION ID, not person.
   JavaScript off: all sample applications, CV links, panels and status filters work. */
(() => {
  'use strict';
  const demo=window.ClubFlowDemo;
  if(!demo)return;
  const state=demo.state, $=id=>document.getElementById(id);
  const search=$('candidate-search'),sort=$('sort-applications'),table=document.querySelector('.application-table tbody');
  const feedback=$('search-feedback'),actionFeedback=$('review-action-feedback');
  const filters=[...document.querySelectorAll('input[name="status-filter"]')];
  if(!search||!sort||!table)return;
  const rows=[...table.querySelectorAll('tr[data-status]')];
  const rowId=row=>row.querySelector('.secondary-line')?.textContent?.match(/A\d{3}/)?.[0]||'';
  const originals=new Map(rows.map((row,i)=>[row,i]));
  let page=1, perPage=4;
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  const message=t=>{actionFeedback.hidden=false;actionFeedback.textContent=t;};
  function refreshStatus() {
    for(const row of rows){
      const app=demo.byId(rowId(row));if(!app)continue;
      row.dataset.status=app.status.toLowerCase().replaceAll(' ','-');
      const badge=row.querySelector('td[data-label="Status"] .badge');
      if(badge){badge.textContent=app.status;badge.className='badge '+(app.status==='Shortlisted'?'badge-success':app.status==='Rejected'?'badge-danger':'badge-warning');}
      const panel=$('detail-'+app.id);
      const head=panel?.querySelector('.card-heading > .badge');
      if(head){head.textContent=app.status;head.className=badge?.className||'badge badge-warning';}
      const notes=panel?.querySelector('textarea.note-input');
      if(notes && document.activeElement!==notes)notes.value=app.notes||'';
    }
    const counts={Shortlisted:0,Rejected:0,Pending:0};
    for(const app of state.applications)counts[app.status]=(counts[app.status]||0)+1;
    const stats=[...document.querySelectorAll('.stats .stat-value')];
    if(stats.length>=4){stats[0].textContent=state.applications.length;stats[1].textContent=counts.Shortlisted;stats[2].textContent=counts.Rejected;stats[3].textContent=counts.Pending;}
    const labels={ 'filter-all':`All (${state.applications.length})`, 'filter-shortlisted':`Shortlisted (${counts.Shortlisted})`, 'filter-rejected':`Rejected (${counts.Rejected})`};
    for(const [id,v] of Object.entries(labels)){const label=document.querySelector(`label[for="${id}"]`);if(label)label.textContent=v;}
    const summary=document.querySelector('.page-intro .badge-row .badge-success');
    if(summary)summary.textContent=`${state.applications.length-counts.Pending} reviewed · ${counts.Shortlisted} shortlisted`;
    const goHeading=$('go-schedule-heading')?.nextElementSibling;
    if(goHeading)goHeading.textContent=`${counts.Shortlisted} separate applications passed CV screening. Interview scheduling uses only these applications.`;
    const next=$('continue-scheduling');
    if(next){const valid=counts.Shortlisted>0 && counts.Pending===0;
      next.classList.toggle('inactive-link',!valid);next.setAttribute('aria-disabled',String(!valid));
      next.title=valid?'View scheduling for shortlisted applications':'Review every application and shortlist at least one to continue';}
  }
  function matchesFilter(row){
    const query=normalize(search.value.trim()),f=filters.find(x=>x.checked)?.id||'filter-all';
    const app=demo.byId(rowId(row));if(!app)return false;
    const status=f==='filter-all'?'':f.slice('filter-'.length);
    const hay=normalize([app.id,app.sid,app.name,app.position,app.team,app.email].join(' '));
    return (!status||row.dataset.status===status)&&(!query||hay.includes(query));
  }
  function sortedRows(){
    const mode=sort.value;
    return [...rows].sort((a,b)=>{
      const x=demo.byId(rowId(a)),y=demo.byId(rowId(b));let r=0;
      if(mode==='name')r=x.name.localeCompare(y.name,'vi');
      if(mode==='status')r=x.status.localeCompare(y.status,'en');
      return r||originals.get(a)-originals.get(b);
    });
  }
  function render(resetPage=false){
    if(resetPage)page=1;
    const ordered=sortedRows();ordered.forEach(row=>table.append(row));
    const visible=ordered.filter(matchesFilter),pages=Math.max(1,Math.ceil(visible.length/perPage));
    page=Math.min(page,pages);
    for(const row of rows){const i=visible.indexOf(row);row.hidden=i<0||Math.floor(i/perPage)!==page-1;}
    feedback.textContent=`${visible.length} of ${rows.length} applications match. Showing page ${page} of ${pages}. Decisions are stored in this browser only.`;
    $('page-feedback').textContent=`Page ${page} of ${pages} · ${visible.length} matching applications`;
    $('page-prev').disabled=page<=1;$('page-next').disabled=page>=pages;
  }
  function persist(){const ok=demo.save();return ok?'Saved locally in this browser.':'Changed for this tab; persistent browser storage is blocked.';}
  search.disabled=false;sort.disabled=false;
  $('pagination-controls').hidden=false;
  $('page-prev').addEventListener('click',()=>{page--;render();});
  $('page-next').addEventListener('click',()=>{page++;render();});
  search.addEventListener('input',()=>render(true));sort.addEventListener('change',()=>render(true));
  filters.forEach(r=>r.addEventListener('change',()=>render(true)));
  for(const app of state.applications){
    const panel=$('detail-'+app.id);if(!panel)continue;
    const notes=$('note-'+app.id);
    if(notes){notes.value=app.notes;notes.readOnly=state.confirmed;
      notes.addEventListener('change',()=>{
        if(state.confirmed)return;
        app.notes=notes.value.trim();message(`Internal note for ${app.id}: ${persist()}`);
      });
    }
    const actions=panel.querySelector('.review-actions');if(!actions)continue;
    const buttons=actions.querySelectorAll('button');
    const desired=['Shortlisted','Rejected'];
    buttons.forEach((button,i)=>{
      button.disabled=state.confirmed;
      button.textContent=i===0?'Shortlist candidate':'Reject application';
      button.removeAttribute('title');
      button.addEventListener('click',()=>{
        if(state.confirmed)return;
        app.status=desired[i];demo.syncSchedule();
        const result=persist();refreshStatus();render();message(`${app.id} marked ${app.status}. ${result}`);
      });
    });
    const pending=document.createElement('button');pending.type='button';pending.className='btn btn-small';pending.textContent='Mark pending';pending.disabled=state.confirmed;
    pending.addEventListener('click',()=>{
      if(state.confirmed)return;
      app.status='Pending';demo.syncSchedule();const result=persist();refreshStatus();render();message(`${app.id} returned to Pending review. ${result}`);
    });
    actions.append(pending);
  }
  const exportLink=$('export-applications');
  exportLink.addEventListener('click',event=>{
    event.preventDefault();
    const headings=['Application ID','Student ID','Applicant','Position','Department','Submitted','CV screening status','Executive note'];
    const rows=state.applications.map(a=>[a.id,a.sid,a.name,a.position,a.team,a.date,a.status,a.notes]);
    demo.download('clubflow-applications-current.csv',[headings,...rows]);
  });
  const next=$('continue-scheduling');
  next.addEventListener('click',event=>{
    if(next.getAttribute('aria-disabled')==='true'){
      event.preventDefault();message('Finish all CV decisions and shortlist at least one application before scheduling.');
    }
  });
  const nameBadge=document.querySelector('.page-intro .badge-primary');
  if(nameBadge)nameBadge.textContent=state.campaign.name;
  const overviewBadge=document.querySelector('section[aria-labelledby="application-overview-heading"] > .card-heading > .badge');
  if(overviewBadge)overviewBadge.textContent=`Applications closed · ${state.campaign.close}`;
  const banner=$('demo-state');banner.hidden=false;
  banner.textContent=state.confirmed?'Confirmed schedule: review decisions and notes are read-only.':'Interactive local demo: update each application independently, save internal notes, search, filter, sort and export. JavaScript off: sample content remains visible.';
  refreshStatus();render();
})();
