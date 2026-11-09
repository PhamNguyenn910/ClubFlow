/* Screen 1: optional local prototype interactions. All initial content and
   native form navigation remain available with JavaScript disabled. */
(() => {
  'use strict';
  const demo=window.ClubFlowDemo;
  if(!demo) return;
  const state=demo.state, form=document.querySelector('#campaign-form');
  const $=id=>document.getElementById(id);
  const positionList=$('position-list'), feedback=$('campaign-feedback');
  const fields={name:'campaign-name',club:'host-club',open:'date-open',close:'date-close',
    description:'campaign-description',instructions:'instructions'};
  const btnAdd=$('add-position'),btnDraft=$('save-draft'),preview=$('preview-button');
  const notify=(text,isError=false)=>{feedback.hidden=false;feedback.textContent=text;feedback.classList.toggle('is-error',isError);};
  function readPositions() {
    return [...positionList.querySelectorAll('.position-card')].map((card,i)=>({
      department: card.querySelector('.department-input')?.value.trim()||state.campaign.positions[i]?.department||['Content & Communications','Design & Media','Event Operations'][i]||'',
      name:card.querySelector('[data-position-name]')?.value.trim()||'',
      quota:Number(card.querySelector('[data-position-quota]')?.value||0),
      description:card.querySelector('[data-position-description]')?.value.trim()||'',
      requirements:card.querySelector('[data-position-requirements]')?.value.trim()||''
    }));
  }
  function collect() {
    const c={};for(const [key,id] of Object.entries(fields))c[key]=$(id).value.trim();
    c.positions=readPositions();return c;
  }
  function validate(allowIncomplete=false) {
    const c=collect();$('date-close').setCustomValidity('');
    if(c.open && c.close && c.close<=c.open) $('date-close').setCustomValidity('Closing date must be later than opening date.');
    if(c.close && c.close>=state.settings.date) $('date-close').setCustomValidity('The interview date must be after the application closing date.');
    if(!allowIncomplete && !form.reportValidity()) return false;
    if(!allowIncomplete && !c.positions.length){notify('At least one recruitment position is required.',true);return false;}
    if(!allowIncomplete && c.positions.some(x=>!x.department||!x.name||x.quota<1||!x.description||!x.requirements)) {notify('Complete every position, including a positive vacancy quota.',true);return false;}
    const keys=c.positions.map(x=>x.department.toLowerCase()+'|'+x.name.toLowerCase());
    if(!allowIncomplete && new Set(keys).size!==keys.length){notify('A department cannot contain two positions with the same name.',true);return false;}
    return true;
  }
  const fieldKey=(suffix,i)=>'dyn-'+suffix+'-'+i;
  function addCard(position,i,focus=false) {
    const d=position;
    const card=document.createElement('article');card.className='position-card';card.dataset.dynamic='true';
    const esc=demo.escapeHTML;
    card.innerHTML=`<div class="position-card-header"><div><h3>Additional position</h3><p class="position-meta">Configure an existing or new department.</p></div><button type="button" class="btn btn-small btn-secondary remove-position">Remove</button></div>
      <div class="field-grid">
        <div class="field"><label for="${fieldKey('department',i)}">Department <span class="required">*</span></label><input id="${fieldKey('department',i)}" class="department-input" value="${esc(d.department)}" required></div>
        <div class="field"><label for="${fieldKey('name',i)}">Position name <span class="required">*</span></label><input id="${fieldKey('name',i)}" data-position-name value="${esc(d.name)}" required></div>
        <div class="field"><label for="${fieldKey('quota',i)}">Vacancy quota <span class="required">*</span></label><input id="${fieldKey('quota',i)}" data-position-quota type="number" min="1" max="30" value="${Number(d.quota)||1}" required></div>
      </div>
      <div class="field"><label for="${fieldKey('description',i)}">Job description <span class="required">*</span></label><textarea id="${fieldKey('description',i)}" data-position-description required rows="2">${esc(d.description)}</textarea></div>
      <div class="field"><label for="${fieldKey('requirements',i)}">Requirements <span class="required">*</span></label><textarea id="${fieldKey('requirements',i)}" data-position-requirements required rows="2">${esc(d.requirements)}</textarea></div>`;
    card.querySelector('.remove-position').addEventListener('click',()=>{
      card.remove();updatePreview();notify('Position removed locally. Save the draft to preserve the change.');
    });
    positionList.append(card);
    if(focus)card.querySelector('.department-input').focus();
  }
  function restore() {
    for(const [key,id] of Object.entries(fields)) $(id).value=state.campaign[key];
    for(let i=0;i<3;i++){
      const card=positionList.children[i],p=state.campaign.positions[i];if(!card||!p)continue;
      card.querySelector('[data-position-name]').value=p.name;
      card.querySelector('[data-position-quota]').value=p.quota;
      card.querySelector('[data-position-description]').value=p.description;
      card.querySelector('[data-position-requirements]').value=p.requirements;
    }
    for(let i=3;i<state.campaign.positions.length;i++)addCard(state.campaign.positions[i],i);
    updatePreview();
  }
  function updatePreview() {
    const c=collect(),box=$('campaign-preview-details');if(!box)return;
    const campaignBadge=document.querySelector('.page-intro .badge-primary');
    if(campaignBadge)campaignBadge.textContent=c.name||'Unnamed campaign';
    [...positionList.querySelectorAll('.position-card')].forEach((card,i)=>{
      const pos=c.positions[i];if(!pos)return;
      const title=card.querySelector('.position-card-header h3');if(title)title.textContent=pos.name||'Untitled position';
      const quota=card.querySelector('.position-card-header .badge');if(quota)quota.textContent=String(pos.quota||0).padStart(2,'0')+' openings';
    });
    box.querySelector('.preview-banner h3').textContent=c.name||'Campaign name not entered';
    box.querySelector('.preview-banner p').textContent=`Applications: ${c.open||'—'} to ${c.close||'—'} · ${c.club||'Club not entered'}`;
    const list=box.querySelector('.preview-list');list.replaceChildren();
    for(const pos of c.positions){const li=document.createElement('li');li.textContent=`${pos.name||'Untitled position'} · ${pos.quota||0} openings (${pos.department})`;list.append(li);}
    const desc=box.querySelector('.campaign-preview > p:not(.hint)');if(desc)desc.textContent=c.description;
    const instruction=box.querySelector('.campaign-preview > .hint');if(instruction)instruction.textContent=c.instructions;
    const snapshot=document.querySelectorAll('.campaign-layout .card dl .meta-pair dd');
    if(snapshot.length>=4){snapshot[0].textContent=c.club; snapshot[1].textContent=String(new Set(c.positions.map(x=>x.department)).size);snapshot[2].textContent=String(c.positions.length);snapshot[3].textContent=String(c.positions.reduce((n,x)=>n+(x.quota||0),0));}
  }
  // Initial static cards get data hooks only when JS is enabled.
  [...positionList.querySelectorAll('.position-card')].forEach(card=>{
    const inputs=card.querySelectorAll('input');const textareas=card.querySelectorAll('textarea');
    inputs[0]?.setAttribute('data-position-name','');inputs[1]?.setAttribute('data-position-quota','');
    textareas[0]?.setAttribute('data-position-description','');textareas[1]?.setAttribute('data-position-requirements','');
  });
  restore();
  if(state.published){
    const flags=[...document.querySelectorAll('.badge-warning')];
    for(const flag of flags.slice(0,2)){flag.textContent='Published locally';flag.className='badge badge-success';}
  }
  const badge=$('demo-state');badge.hidden=false;
  badge.textContent='Interactive local demo: changes are saved only in this browser. With JavaScript off, the same three static pages remain visible.';
  if(state.confirmed){
    for(const input of form.querySelectorAll('input,textarea,button'))input.disabled=true;
    badge.textContent='This recruitment campaign has a Confirmed schedule and is read-only in the local demo.';
    notify('Campaign configuration is locked after schedule confirmation. Use Reset local demo on the scheduling page to start over.');
    return;
  }
  btnAdd.disabled=false;btnDraft.disabled=false;
  let serial=100;
  btnAdd.addEventListener('click',()=>{addCard({department:'',name:'',quota:1,description:'',requirements:''},serial++,true);updatePreview();});
  preview.addEventListener('click',()=>{updatePreview();$('campaign-preview-details').open=true;});
  form.addEventListener('input',()=>{validate(true);updatePreview();});
  btnDraft.addEventListener('click',()=>{
    state.campaign=collect();state.published=false;
    const stored=demo.save();notify(stored?'Draft saved in this browser.':'Draft kept for this tab only; browser storage is unavailable.');
  });
  form.addEventListener('submit',event=>{
    if(!validate()){event.preventDefault();return;}
    state.campaign=collect();state.published=true;
    const stored=demo.save();
    if(!stored)notify('Browser storage is unavailable, so changes will not survive navigation. The linked static prototype is still available.');
    // Do not prevent default: action="review.html" also works with JS off.
  });
})();
