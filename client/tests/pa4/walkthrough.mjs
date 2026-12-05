// Run against a freshly seeded PA4 API and the production preview using the historical
// browser helpers for Chromium, DOM actions and synthetic PDF creation only.
import assert from 'node:assert/strict';
import { APP, newContext, signIn, shutdown, external, consoleErrors, makePdf, fileOf } from '../browser/lib.mjs';

const button=(page,name)=>page.getByRole('button',{name,exact:true});
const go=(page,path)=>page.goto(APP+path);
async function account(name) {
  const context=await newContext();
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  await signIn(page,name);
  return page;
}
async function confirm(page,label) {
  await button(page,label).click();
  await button(page.locator('dialog[open]'),label).click();
}
try {
  const visitor=await (await newContext()).newPage();
  // Hold the first browser request long enough to observe loading. Abort it once;
  // Retry must contact the real API, without a page reload or a fabricated response.
  let release;
  const pending = new Promise(resolve => { release=resolve; });
  await visitor.route('**/api/campaign',async route => { await pending; await route.abort(); },{times:1});
  await go(visitor,'/');
  await visitor.getByText('Loading the campaign…').waitFor();
  release();
  await visitor.getByText('The campaign could not be loaded').waitFor();
  await button(visitor,'Retry').click();
  await visitor.locator('li.position').nth(3).waitFor();
  console.log('C1 public campaign and four positions');
  const exec=await account('exec'), applicant=await account('studentB');
  const interviewer=await account('int-content');
  console.log('C2 three roles signed in through the frontend');
  await go(exec,'/executive/campaign');
  await exec.locator('#description').fill((await exec.locator('#description').inputValue())+' Interview times will be published here.');
  await button(exec,'Save as Draft').click();
  await exec.getByText('Draft saved',{exact:true}).waitFor();
  await button(exec,'Publish Campaign').click();
  await exec.getByText('Campaign published',{exact:true}).waitFor();
  console.log('C3 draft saved then published');
  await go(exec,'/executive/interview-setup');
  await exec.locator('#roomIds-room-a103').check();
  await button(exec,'Save Changes').click();
  await exec.getByText('Interview setup saved').waitFor();
  await exec.reload();
  assert.ok(await exec.locator('#roomIds-room-a103').isChecked());
  console.log('C4 room selection persisted after reload');
  await go(applicant,'/applicant/apply/pos-content');
  await applicant.locator('#motivation').fill('I would like to write accessible descriptions for this campaign.');
  for (const n of [1,2,3]) await applicant.locator('#window-win-'+n).check();
  await applicant.locator('#cv').setInputFiles(fileOf('demo.pdf',makePdf(4096,'Demo CV')));
  await button(applicant,'Submit application').click();
  await applicant.waitForURL('**/applications/A10');
  await go(applicant,'/applicant/apply/pos-content');
  await applicant.waitForURL('**/applications/A10');
  console.log('C5 A10 created, repeat opens existing application');
  await go(applicant,'/applicant/applications');
  await applicant.locator('.my-application').nth(1).waitFor();
  assert.equal(await applicant.locator('.my-application').count(),2);
  await go(applicant,'/applicant/applications/A09');
  const blobLink=applicant.getByRole('link',{name:'Open the CV in a new tab'});
  await blobLink.waitFor();
  const pdf=await blobLink.evaluate(async link=>{
    const response=await fetch(link.href);
    const bytes=new Uint8Array(await response.arrayBuffer());
    return [bytes.length,new TextDecoder().decode(bytes.slice(0,5))];
  });
  assert.deepEqual(pdf,[1390,'%PDF-']);
  console.log('C6 Student B has A09 and A10 and reads a protected CV');
  for(const id of ['A01','A02','A09','A10']) {
    await go(exec,'/executive/applications/'+id);
    await exec.locator('#internalNote').waitFor();
    if(id==='A01') assert.equal(await exec.locator('#internalNote').inputValue(),'Executive review only — A01 indigo folder 47.');
    if(['A01','A02'].includes(id)) {
      await button(exec,'Shortlist Candidate').click();
      await exec.getByText('Application shortlisted',{exact:true}).waitFor();
    } else {
      await confirm(exec,'Reject');
      await exec.getByText('Application rejected',{exact:true}).waitFor();
    }
  }
  console.log('C7 independent screening preserves the six-interview fixture');
  await go(exec,'/executive/schedule');
  await exec.locator('.schedule-row[data-status="conflict"]').first().waitFor();
  await confirm(exec,'Generate Draft');
  await exec.locator('.schedule-row[data-status="unassigned"]').first().waitFor();
  await exec.locator('#row-action-A06').click();
  await exec.locator('#startTime').selectOption('15:00');
  await exec.locator('#interviewerId').selectOption('u-int-comms');
  await exec.locator('#roomId').selectOption('room-a101');
  await button(exec,'Apply and check').click();
  await button(exec,'Save Changes').click();
  await exec.getByText('Changes saved',{exact:true}).waitFor();
  assert.ok(await button(exec,'Approve & Confirm Schedule').isDisabled());
  console.log('C8 conflicts, unassigned slot and draft save; open campaign still blocks confirmation');
  await go(exec,'/executive/campaign');
  await confirm(exec,'Close Applications');
  await exec.getByText('Applications closed',{exact:true}).waitFor();
  await go(exec,'/executive/schedule');
  await confirm(exec,'Approve & Confirm Schedule');
  await exec.getByText('Schedule confirmed',{exact:true}).waitFor();
  assert.equal(await exec.locator('.schedule-row[data-status="confirmed"]').count(),6);
  console.log('C9 six confirmed interviews');
  await go(interviewer,'/interviewer/interviews/A01');
  await interviewer.locator('#comments').fill('Clear examples and strong preparation for this role.');
  await confirm(interviewer,'Submit Assessment');
  await interviewer.getByText('Assessment submitted',{exact:true}).first().waitFor();
  console.log('C10 assigned interviewer completed assessment');
  await go(exec,'/executive/results');
  for(const id of ['A01','A02','A03','A04','A05','A06']) {
    if(id!=='A01') {
      await button(exec,'Mark '+id+' completed').click();
      await exec.getByText('Outcome of '+id+' recorded: Completed').waitFor();
    }
    const value=id==='A02'?'Fail':'Pass';
    await button(exec,'Record '+value+' for '+id).click();
    await exec.getByText('Decision recorded for '+id+': '+value).waitFor();
  }
  const studentA=await account('studentA');
  await go(studentA,'/applicant/notifications');
  await studentA.locator('.state-empty').waitFor();
  await confirm(exec,'Publish Results');
  await exec.locator('#publish-message').getByText('Results published',{exact:true}).waitFor();
  await studentA.reload();
  await studentA.locator('.notification').nth(1).waitFor();
  assert.equal(await studentA.locator('.notification').count(),2);
  assert.deepEqual(external,[]);
  assert.deepEqual(consoleErrors,[]);
  console.log('C11 one publication, Student A sees two notifications after reload');
} finally { await shutdown(); }
