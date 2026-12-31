import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
const base='2026-12-26', sample=()=>M.seed(base);
test('seed has linked sample records and correct metrics',()=>{
 const s=sample();assert.equal(s.clients.length,3);assert.ok(s.clients.every(c=>c.name.startsWith('Demo Client')));
 assert.deepEqual(M.metrics(s),{active:2,clients:3,openMilestones:4,minutes:840,unbilledCents:119500,invoiceCents:13000,ready:1});
});
test('client, project and milestone CRUD protects references',()=>{
 let s=sample();assert.throws(()=>M.saveClient(s,{name:'Real client',category:'Design'}),/sample/);
 s=M.saveClient(s,{name:'Demo Client — Test',category:'Example'});let c=s.clients.at(-1);
 s=M.saveProject(s,{clientId:c.id,name:'Demo project',due:base,status:'Planning',rateCents:8500});let p=s.projects.at(-1);
 assert.throws(()=>M.deleteClient(s,c.id),/linked/);
 s=M.saveMilestone(s,{projectId:p.id,name:'Sample',due:base,status:'To do'});let t=s.milestones.at(-1);
 assert.throws(()=>M.deleteProject(s,p.id),/linked/);
 s=M.saveMilestone(s,{...t,status:'Done'},t.id);assert.equal(s.milestones.at(-1).status,'Done');
 s=M.deleteMilestone(s,t.id);s=M.deleteProject(s,p.id);s=M.deleteClient(s,c.id);assert.equal(s.clients.length,3);
});
test('time validation rejects invalid dates, fractions, unknown projects, excessive duration',()=>{
 const s=sample(),e={projectId:'PRO-004',description:'Mockup',minutes:30,date:base};
 assert.throws(()=>M.saveEntry(s,{...e,date:'2026-02-30'}),/valid/);
 assert.throws(()=>M.saveEntry(s,{...e,minutes:1.5}),/whole number/);
 assert.throws(()=>M.saveEntry(s,{...e,minutes:1441}),/whole number/);
 assert.throws(()=>M.saveEntry(s,{...e,projectId:'NOPE'}),/does not exist/);
 let updated=M.saveEntry(s,e);const added=updated.entries.at(-1);
 assert.equal(added.rateCents,8500);assert.equal(s.entries.length,5);
 const p=updated.projects[0];updated=M.saveProject(updated,{...p,rateCents:10000},p.id);
 updated=M.saveEntry(updated,{...added,minutes:45},added.id);assert.equal(updated.entries.at(-1).rateCents,8500);
});
test('integer cents round by line; invoice snapshots and lock prevent duplicate inclusion',()=>{
 let s=sample();assert.equal(M.centsForMinutes(1,100),2);assert.equal(M.centsForMinutes(90,8500),12750);
 s=M.createInvoice(s,'PRO-004',base);let i=s.invoices.at(-1);
 assert.equal(i.status,'Draft');assert.equal(i.lines.length,2);assert.equal(M.invoiceTotal(i),42500);
 assert.equal(M.unbilled(s,'PRO-004').length,0);
 assert.throws(()=>M.createInvoice(s,'PRO-004',base),/unbilled/);
 assert.throws(()=>M.deleteEntry(s,i.lines[0].entryId),/invoiced/);
 assert.throws(()=>M.saveEntry(s,s.entries[0],s.entries[0].id),/cannot be edited/);
 s=M.setInvoiceStatus(s,i.id,'Ready');assert.throws(()=>M.deleteInvoice(s,i.id),/Draft/);
 s=M.setInvoiceStatus(s,i.id,'Draft');s=M.deleteInvoice(s,i.id);assert.equal(M.unbilled(s,'PRO-004').length,2);
});
test('local persistence and unavailable/corrupt storage recovery',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const s=M.saveClient(sample(),{name:'Demo Client — New',category:'Sample'});
 assert.equal(M.persist(s,storage),true);assert.deepEqual(M.loadState(storage),s);
 assert.equal(M.loadState({getItem:()=>'{'}).clients.length,3);assert.equal(M.persist(s,null),false);
});
test('application entry module renders all twelve views and the public sign-in flow',async()=>{
 const elements=new Map(),events={},session=new Map();
 function element(id){if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',value:'',events:{},addEventListener(type,fn){this.events[type]=fn},setAttribute(){},removeAttribute(){},focus(){this.focused=true}});return elements.get(id);}
 globalThis.document={getElementById:element,querySelectorAll:()=>[],title:''};
 globalThis.location={hash:'#dashboard'};
 globalThis.window={localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},addEventListener:(name,fn)=>events[name]=fn};
 try{await import('./app.js');assert.match(element('content').innerHTML,/Studio overview/);assert.match(element('content').innerHTML,/Time by project/);assert.match(element('content').innerHTML,/Milestone status/);assert.match(element('content').innerHTML,/Project progress/);assert.match(element('content').innerHTML,/freelancer-management-system\/discussions/);
  assert.match(element('content').innerHTML,/From brief to delivery/);assert.match(element('content').innerHTML,/Upcoming appointments/);
  assert.equal(element('workspace').hidden,true);assert.equal(element('entry').hidden,false);
  element('login-email').value='admin@fieldwork.com';element('login-password').value='wrong';
  element('signin').events.submit({preventDefault(){}});assert.equal(element('workspace').hidden,true);assert.match(element('login-error').textContent,/sample email/);
  element('login-password').value='Admin#9999';element('signin').events.submit({preventDefault(){}});
  assert.equal(element('workspace').hidden,false);assert.equal(element('entry').hidden,true);assert.equal(element('login-password').value,'');assert.equal(session.get('fieldwork-public-session.v1'),'open');

  for(const [view,expected] of [['clients','Demo Client'],['projects','Brand refresh'],['meetings','Creative review'],['locations','Studio map'],['milestones','Discovery'],['time','Brand research'],['invoices','INV-019'],['deadlines','Deadline planner'],['activity','Sample dataset initialized'],['reports','Project operational report'],['data','Local workspace inventory']]){
    location.hash='#'+view;events.hashchange();assert.match(element('content').innerHTML,new RegExp(expected));
  }
  element('signout').events.click();assert.equal(element('workspace').hidden,true);assert.equal(element('entry').hidden,false);assert.equal(session.size,0);
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.window;}
});
test('deadline planner distinguishes overdue, due today, next 7 days, and completed',()=>{
 let s=sample();
 const existing=s.projects[0];
 s=M.saveProject(s,{...existing,due:M.shiftDate(-1,base)},existing.id);
 const old=s.milestones[0];s=M.saveMilestone(s,{...old,due:M.shiftDate(-5,base),status:'Done'},old.id);
 s=M.saveMilestone(s,{projectId:existing.id,name:'Today task',due:base,status:'In progress'});
 const deadlines=M.deadlineRows(s,base);
 assert.equal(deadlines.find(x=>x.id===existing.id).deadlineStatus,'Overdue');
 assert.equal(deadlines.find(x=>x.id===old.id).deadlineStatus,'Done');
 assert.equal(deadlines.find(x=>x.name==='Today task').deadlineStatus,'Due today');
 assert.equal(deadlines.find(x=>x.id==='MIL-009').deadlineStatus,'Next 7 days');
 assert.equal(deadlines.find(x=>x.id==='PRO-006').deadlineStatus,'Later');
 assert.throws(()=>M.deadlineRows(s,'2026-02-31'),/valid calendar/);
});
test('local work history records creation, status changes and deletion without storing text fields',()=>{
 let s=sample(),next=M.saveClient(s,{name:'Demo Client — Synthetic',category:'Example'});
 next=M.recordChanges(s,next,'2026-12-26T13:00:00Z');const c=next.clients.at(-1);
 assert.equal(next.history[0].action,'Created');assert.equal(next.history[0].id,c.id);assert.ok(!JSON.stringify(next.history[0]).includes('Synthetic'));
 s=next;next=M.recordChanges(s,M.deleteClient(s,c.id),'2026-12-26T13:01:00Z');
 assert.equal(next.history[0].action,'Deleted');
 const p=next.projects[0];s=next;next=M.recordChanges(s,M.saveProject(s,{...p,status:'Paused'},p.id),'2026-12-26T13:02:00Z');
 assert.equal(next.history[0].action,'Status changed');assert.equal(next.history[0].detail,'Active → Paused');
 s=next;next=M.recordChanges(s,s,'2026-12-26T13:03:00Z');assert.equal(next.history.length,s.history.length);
 assert.equal(M.seed(base).history.length,1);
});
test('project report reconciles integer cents, filters and invoice statuses',()=>{
 let s=sample();let summary=M.projectReport(s);assert.equal(summary.reduce((a,p)=>a+p.unbilledCents,0),M.metrics(s).unbilledCents);
 const projectId='PRO-004';let report=M.projectReport(s,projectId);assert.equal(report.length,1);assert.equal(report[0].unbilledCents,42500);
 s=M.createInvoice(s,projectId,base);report=M.projectReport(s,projectId);assert.equal(report[0].unbilledCents,0);assert.equal(report[0].draftCents,42500);assert.equal(report[0].readyCents,0);
 s=M.setInvoiceStatus(s,s.invoices.at(-1).id,'Ready');report=M.projectReport(s,projectId);assert.equal(report[0].draftCents,0);assert.equal(report[0].readyCents,42500);
});
test('CSV report has stable headers, integer cents, escaped quotes and neutralized formulas',()=>{
 const report=M.projectReport(sample(),'PRO-004');
 report[0].name='=1, "demo"';
 const csv=M.projectReportCSV(report);
 assert.match(M.projectReportCSV(report,{inrHeaders:true}),/^id,name,client,status,due,completedMilestones,milestones,minutes,unbilledInrPaise,draftInrPaise,readyInrPaise/);
 assert.equal(M.formatMoney(12345678),'₹1,23,456.78');
 assert.match(csv,/^id,name,client,status,due,completedMilestones,milestones,minutes,unbilledCents,draftCents,readyCents/);
 assert.ok(csv.includes("\"'=1, \"\"demo\"\"\""));
 assert.ok(csv.includes(',300,42500,0,0'));
 assert.ok(csv.endsWith('\r\n'));
});

test('first-visit walkthrough opens, advances, closes, persists, reopens and links to a working area',async()=>{
 const {readFileSync:read}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const module={exports:{}};runInNewContext(read('./tour.js','utf8'),{module});
 const {config,init}=module.exports,html=read('./index.html','utf8');
 assert.ok(config.steps.length>=5);assert.ok(html.includes('src="./tour.js?v=20261227-apple-guide2"'));
 for(const step of config.steps)assert.ok(html.includes(config.mode==='button'?'data-view="'+step[2]+'"':'href="#'+step[2]+'"'),step[2]);
 const store=new Map(),win={localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},location:{}};
 function build(){
  const map=new Map(),found=[];
  function node(id){
   if(!map.has(id)){const handlers={};map.set(id,{id,open:false,events:handlers,textContent:'',disabled:false,focus(){this.focused=true},addEventListener(type,fn){handlers[type]=fn},click(){this.clicked=true;handlers.click?.()},showModal(){this.open=true},close(){this.open=false;handlers.close?.()}})}
   return map.get(id);
  }
  const body=node('body');const doc={body,activeElement:body,getElementById:node,querySelector(sel){found.push(sel);return node(sel)}};
  return {doc,node,found};
 }
 let {doc,node,found}=build();const tour=init(doc,win),dialog=node('tour-dialog');
 assert.equal(dialog.open,true);assert.equal(node('tour-back').disabled,true);assert.equal(node('tour-heading').textContent,config.steps[0][0]);
 node('tour-next').click();assert.equal(tour.current(),1);node('tour-back').click();assert.equal(tour.current(),0);
 node('tour-skip').click();assert.equal(dialog.open,false);assert.equal(store.get(config.key),'seen');
 ({doc,node,found}=build());init(doc,win);assert.equal(node('tour-dialog').open,false);node('tour-open').click();assert.equal(node('tour-dialog').open,true);
 node('tour-next').click();node('tour-explore').click();assert.equal(node('tour-dialog').open,false);assert.ok(found[0].includes(config.steps[1][2]));
 node('tour-open').click();for(let i=0;i<config.steps.length;i++)node('tour-next').click();assert.equal(node('tour-dialog').open,false);
 node('tour-open').click();let prevented=false;node('tour-dialog').events.cancel({preventDefault(){prevented=true}});assert.ok(prevented);assert.equal(node('tour-dialog').open,false);
});

test('public sample credentials match email case-insensitively and password exactly',()=>{
 assert.equal(M.validSampleAccess('ADMIN@FIELDWORK.COM','Admin#9999'),true);
 assert.equal(M.validSampleAccess('admin@fieldwork.com','Admin#3696'),false);
 assert.equal(M.validSampleAccess(' admin@fieldwork.com ','Admin#9999'),true);
 assert.equal(M.validSampleAccess('admin@another.com','Admin#9999'),false);
 assert.equal(M.validSampleAccess('admin@fieldwork.com','admin#9999'),false);
});
test('appointment workflow validates date, project, appointment location, time and overlapping slots',()=>{
 let s=sample();const initial={projectId:'PRO-004',title:'Scope review',date:M.shiftDate(2,base),time:'14:00',duration:30,locationId:'online',status:'Scheduled'};
 s=M.saveMeeting(s,initial);const meeting=s.meetings.at(-1);
 assert.throws(()=>M.saveMeeting(s,{...initial,time:'14:15'}),/overlaps/);
 assert.throws(()=>M.saveMeeting(s,{...initial,time:'23:55'}),/same calendar date/);
 assert.throws(()=>M.saveMeeting(s,{...initial,date:'2026-02-30'}),/valid calendar/);
 assert.throws(()=>M.saveMeeting(s,{...initial,locationId:'real-address'}),/location/);
 assert.throws(()=>M.saveMeeting(s,{...initial,projectId:'unknown'}),/Project does not exist/);
 assert.throws(()=>M.saveMeeting(s,{...initial,duration:3}),/whole number/);
 s=M.saveMeeting(s,{...meeting,status:'Cancelled'},meeting.id);
 s=M.saveMeeting(s,initial);assert.equal(s.meetings.filter(m=>m.title==='Scope review').length,2);
 const previous=s;s=M.deleteMeeting(s,meeting.id);s=M.recordChanges(previous,s);assert.equal(s.history[0].kind,'Appointment');assert.equal(s.history[0].action,'Deleted');
});
test('legacy workspace records survive appointment migration and new appointments persist',()=>{
 const original=sample();delete original.meetings;
 let store=new Map([[M.STORAGE_KEY,JSON.stringify(original)]]);const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let migrated=M.loadState(storage);assert.equal(migrated.clients.length,original.clients.length);assert.deepEqual(migrated.meetings,[]);
 migrated=M.saveMeeting(migrated,{projectId:'PRO-004',title:'Review',date:base,time:'10:00',duration:30,locationId:'studio',status:'Scheduled'});
 assert.equal(M.persist(migrated,storage),true);assert.deepEqual(M.loadState(storage).meetings,migrated.meetings);
});
