import * as M from './model.js?v=20261231-motion-inr';
const $=id=>document.getElementById(id);
let storage;try{storage=window.localStorage}catch{storage=null}
let state=M.loadState(storage), view='dashboard', action=null, filter='', query='';
const views={dashboard:'Overview',clients:'Clients',projects:'Projects',meetings:'Appointments',locations:'Locations',milestones:'Milestones',time:'Time log',invoices:'Invoice drafts',deadlines:'Deadline planner',activity:'Work history',reports:'Reports & export',data:'Data manager'};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const project=id=>state.projects.find(p=>p.id===id);
const client=id=>state.clients.find(p=>p.id===id);
const minutes=n=>Math.floor(n/60)+'h '+(n%60)+'m';
const badge=s=>'<span class="badge '+E(s.toLowerCase().replaceAll(' ','-'))+'">'+E(s)+'</span>';
const button=(text,act,id='',style='text-button')=>'<button class="'+style+'" type="button" data-action="'+act+'" data-id="'+E(id)+'">'+E(text)+'</button>';
const head=(title,desc,act,text)=>'<div class="head"><div><span class="eyebrow">Independent work, organized</span><h1>'+E(title)+'</h1><p class="sub">'+E(desc)+'</p></div>'+button(text,act,'','primary')+'</div>';
const stat=(label,value,context,icon)=>'<article class="stat"><div class="stat-top"><span>'+E(label)+'</span><span class="stat-icon" aria-hidden="true">'+icon+'</span></div><strong>'+E(value)+'</strong><small>'+E(context)+'</small></article>';
const select=(list,selected=null)=>list.map(([v,n])=>'<option value="'+E(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+E(n)+'</option>').join('');
const table=(headers,rows,empty='No matching records.')=>'<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable records"><table><thead><tr>'+headers.map(n=>'<th scope="col">'+E(n)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'+(rows.length?'':'<div class="empty">'+E(empty)+'</div>');
const row=cells=>'<tr>'+cells.map((v,i)=>'<td'+(i===cells.length-1?' class="actions"':'')+'>'+v+'</td>').join('')+'</tr>';
const titleCell=(title,small='')=>'<strong>'+E(title)+'</strong>'+(small?'<small>'+E(small)+'</small>':'');
const panel=(title,desc,right,body)=>'<section class="panel"><header class="panel-head"><div><h2>'+E(title)+'</h2><p>'+E(desc)+'</p></div>'+right+'</header>'+body+'</section>';
const matches=(...fields)=>fields.join(' ').toLowerCase().includes(query.toLowerCase());
const filterbar=(options=[],label='Status / project')=>'<div class="filterbar"><label>Search <input id="search" type="search" placeholder="Find a record…" value="'+E(query)+'"></label>'+(options.length?'<label>'+E(label)+' <select id="filter">'+select([['','All records'],...options],filter)+'</select></label>':'')+'</div>';
function dashboard(){
  const m=M.metrics(state);
  const active=state.projects.filter(p=>p.status==='Active'||p.status==='Planning');
  const deadlines=M.deadlineRows(state),overdue=deadlines.filter(d=>d.deadlineStatus==='Overdue').length,near=deadlines.filter(d=>d.deadlineStatus==='Due today'||d.deadlineStatus==='Next 7 days').length;
  const coming=state.milestones.filter(t=>t.status!=='Done').sort((a,b)=>a.due.localeCompare(b.due));
  const items=active.map(p=>{
    const tasks=state.milestones.filter(t=>t.projectId===p.id),done=tasks.filter(t=>t.status==='Done').length,percent=tasks.length?Math.round(done/tasks.length*100):0;
    return '<div class="mini-row"><div><span class="project-dot" aria-hidden="true">▦</span><div><strong>'+E(p.name)+'</strong><small>'+E(client(p.clientId)?.name)+' · '+done+'/'+tasks.length+' milestones</small></div></div><div class="mini-right">'+badge(p.status)+'<small>'+percent+'% complete</small></div></div><div class="progress" role="progressbar" aria-label="'+E(p.name)+' completion" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div>';
  }).join('')||'<p class="empty">No active or planned projects.</p>';
  const upcoming=coming.slice(0,5).map(t=>'<div class="mini-row"><div><span class="project-dot" aria-hidden="true">◇</span><div><strong>'+E(t.name)+'</strong><small>'+E(project(t.projectId)?.name)+'</small></div></div><div class="mini-right">'+badge(t.status)+'<small>'+E(fmtDate(t.due))+'</small></div></div>').join('')||'<p class="empty">All milestones complete.</p>';
  let range=0;try{range=Number(window.sessionStorage?.getItem('fieldwork-chart-range')||0)}catch{}if(![0,7,30].includes(range))range=0;const end=M.today(),start=range?M.shiftDate(1-range):'',prevStart=range?M.shiftDate(1-range*2):'',prevEnd=range?M.shiftDate(-range):'';
  const selectedEntries=state.entries.filter(e=>!range||(e.date>=start&&e.date<=end)), currentMinutes=selectedEntries.reduce((n,e)=>n+e.minutes,0);
  const previousMinutes=range?state.entries.filter(e=>e.date>=prevStart&&e.date<=prevEnd).reduce((n,e)=>n+e.minutes,0):null;
  const rangeControl='<label>Time range <select id="chart-range">'+select([[0,'All recorded time'],[7,'Last 7 days'],[30,'Last 30 days']],range)+'</select></label><p class="sub">'+E(minutes(currentMinutes))+' recorded'+(range?' · prior '+range+' days: '+E(minutes(previousMinutes)):' · no previous period selected')+'</p>';
  const timeByProject=state.projects.map(p=>[p.name,selectedEntries.filter(e=>e.projectId===p.id).reduce((sum,e)=>sum+e.minutes,0)]).filter(x=>x[1]>0);
  const top=Math.max(1,...timeByProject.map(x=>x[1]));
  const milestonePairs=M.MILESTONE_STATUS.map(status=>[status,state.milestones.filter(m=>m.status===status).length]);
  const milestoneMax=Math.max(1,...milestonePairs.map(pair=>pair[1]));
  const milestoneChart=milestonePairs.map(([name,value])=>'<div class="chart-row"><span>'+E(name)+'</span><div class="chart-bar" aria-hidden="true"><span style="width:'+Math.round(value/milestoneMax*100)+'%"></span></div><b>'+value+'</b></div>').join('');
  const chart=timeByProject.map(([name,time])=>'<div class="chart-row"><span>'+E(name)+'</span><div class="chart-bar" role="progressbar" aria-label="'+E(name)+' time compared with largest project" aria-valuenow="'+Math.round(time/top*100)+'"><span style="width:'+Math.round(time/top*100)+'%"></span></div><b>'+E(minutes(time))+'</b></div>').join('')||'<p class="empty">Log time to see a breakdown.</p>';
  const appointments=(state.meetings||[]).filter(m=>m.status==='Scheduled'&&m.date>=M.today()).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time));
  const meetingRows=appointments.slice(0,4).map(m=>'<div class="mini-row"><div><span class="project-dot" aria-hidden="true">◫</span><div><strong>'+E(m.title)+'</strong><small>'+E(project(m.projectId)?.name||'Project')+' · '+E(M.MEETING_LOCATIONS.find(l=>l.id===m.locationId)?.name||'')+'</small></div></div><div class="mini-right"><b>'+E(fmtDate(m.date))+'</b><small>'+E(m.time)+'</small></div></div>').join('')||'<p class="empty">No upcoming appointments.</p>';
  const steps=[['01','Client intake',m.clients+' clients','#clients'],['02','Plan projects',active.length+' open','#projects'],['03','Schedule reviews',appointments.length+' upcoming','#meetings'],['04','Log work',minutes(m.minutes),'#time'],['05','Review drafts',state.invoices.length+' drafts','#invoices']];
  const flow='<section class="workflow"><div><span class="eyebrow">WORKFLOW</span><h2>From brief to delivery</h2><p class="sub">Follow the work from client intake through project delivery and billing review.</p></div><ol>'+steps.map(([n,label,value,href])=>'<li><a href="'+href+'"><span>'+n+'</span><strong>'+E(label)+'</strong><small>'+E(value)+' →</small></a></li>').join('')+'</ol></section>';
  return head('Studio overview','A little structure for your independent work.','new-project','+ New project')+"<section class=\"welcome-hero\" aria-label=\"Welcome to Fieldwork\"><div class=\"welcome-copy\"><span class=\"welcome-kicker\">INDEPENDENT WORK STUDIO</span><h2>Give your projects room to grow.</h2><p>Bring client projects, deadlines, logged time and invoice drafts together in one focused workspace.</p><a href=\"https://github.com/Vikram-Pagadala/freelancer-management-system/discussions\" class=\"discussion-link\">Share ideas in GitHub Discussions ↗</a></div><img src=\"./hero.svg\" width=\"250\" height=\"190\" alt=\"\" class=\"hero-art\"></section>"+
   flow+'<div class="stats">'+stat('Active projects',m.active,m.clients+' sample clients','▦')+stat('Open milestones',m.openMilestones,'Across your projects','◇')+stat('Time recorded',minutes(m.minutes),'All recorded entries','◷')+stat('Unbilled work',M.formatMoney(m.unbilledCents),'Estimated from logged time','₹')+'</div>'+
   '<div class="grid">'+panel('Project progress','Active & planning work','<a class="text-button" href="#projects">All projects →</a>','<div class="rows">'+items+'</div>')+panel('Upcoming milestones','Outstanding deliverables','<a class="text-button" href="#milestones">View all →</a>','<div class="rows">'+upcoming+'</div>')+'</div>'+
   '<div class="grid">'+panel('Time by project','Minutes logged in this workspace','<a class="text-button" href="#time">Time log →</a>',rangeControl+'<div class="chart">'+chart+'</div>')+panel('Invoice workspace','Local drafts only','<a class="text-button" href="#invoices">Invoice drafts →</a>','<div class="rows"><div class="mini-row"><div><span class="project-dot">≡</span><div><strong>'+state.invoices.length+' invoice draft(s)</strong><small>'+m.ready+' marked ready</small></div></div><b>'+M.formatMoney(m.invoiceCents)+'</b></div><p class="sub" style="font-size:12px;padding:14px 0">Nothing is sent to clients. Invoice amounts are sample estimates, not tax or accounting advice.</p></div>')+'</div>'+
   '<div class="grid">'+panel('Upcoming appointments',appointments.length+' scheduled on your calendar','<a class="text-button" href="#meetings">All appointments →</a>','<div class="rows">'+meetingRows+'</div>')+panel('Meeting locations','Explore your studio and remote spaces','<a class="text-button" href="#locations">Map →</a>',mapGraphic())+'</div>'+
   panel('Milestone status','Deliverables by current state','<a class="text-button" href="#milestones">Milestones →</a>','<div class="chart">'+milestoneChart+'</div>')+
   '<div class="shortcuts" aria-label="Workspace shortcuts"><a href="#deadlines"><strong>'+overdue+' overdue · '+near+' due soon</strong><small>Review deadline planner →</small></a><a href="#activity"><strong>Work history</strong><small>Review local change log →</small></a><a href="#reports"><strong>Operational reports</strong><small>View and export sample records →</small></a><a href="#data"><strong>Data manager</strong><small>Inspect, download or reset →</small></a></div>'+
   '<section class="banner"><div><small>PLAN YOUR TIME</small><h2>Make the work visible.</h2><p>Log a sample time entry to see project totals update instantly.</p></div>'+button('Log time','new-time','','secondary')+'</section>';
}
function listClients(){
 const rows=state.clients.filter(c=>matches(c.name,c.category,c.id)).map(c=>row([titleCell(c.name,c.id),E(c.category),String(state.projects.filter(p=>p.clientId===c.id).length),button('Edit','edit-client',c.id)+button('Delete','delete-client',c.id,'text-button danger')]));
 return head('Clients','A directory of sample clients, without personal or contact information.','new-client','+ Add client')+panel('Client directory',state.clients.length+' sample client(s)','',filterbar()+table(['Client','Category','Projects','Actions'],rows));
}
function listProjects(){
 const rows=state.projects.filter(p=>matches(p.name,client(p.clientId)?.name,p.id)&&(!filter||p.status===filter)).map(p=>{
  const tasks=state.milestones.filter(m=>m.projectId===p.id),done=tasks.filter(t=>t.status==='Done').length;
  return row([titleCell(p.name,p.id),E(client(p.clientId)?.name),badge(p.status),E(fmtDate(p.due)),E(M.formatMoney(p.rateCents)+'/h'),done+'/'+tasks.length,button('Edit','edit-project',p.id)+button('Delete','delete-project',p.id,'text-button danger')]);
 });
 return head('Projects','Manage scope, sample hourly rates, status and delivery dates.','new-project','+ New project')+panel('Project portfolio','Link your sample projects to their sample clients.','',filterbar(M.PROJECT_STATUS.map(n=>[n,n]))+table(['Project','Client','Status','Due date','Rate','Milestones','Actions'],rows));
}
function listMilestones(){
 const rows=state.milestones.filter(t=>matches(t.name,project(t.projectId)?.name)&&(!filter||t.status===filter)).sort((a,b)=>a.due.localeCompare(b.due)).map(t=>row([titleCell(t.name,t.id),E(project(t.projectId)?.name),E(fmtDate(t.due)),badge(t.status),button(t.status==='Done'?'Reopen':'Complete','toggle-milestone',t.id)+button('Edit','edit-milestone',t.id)+button('Delete','delete-milestone',t.id,'text-button danger')]));
 return head('Milestones','Track key deliverables and mark sample work complete.','new-milestone','+ New milestone')+panel('Milestone tracker','Deliverable dates and status','',filterbar(M.MILESTONE_STATUS.map(n=>[n,n]))+table(['Milestone','Project','Due date','Status','Actions'],rows));
}
function listTime(){
 const rows=state.entries.filter(e=>matches(e.description,project(e.projectId)?.name,e.id)&&(!filter||e.projectId===filter)).sort((a,b)=>b.date.localeCompare(a.date)).map(e=>{const locked=M.isLocked(state,e.id);return row([titleCell(e.description,e.id),E(project(e.projectId)?.name),E(fmtDate(e.date)),E(minutes(e.minutes)),E(M.formatMoney(M.centsForMinutes(e.minutes,e.rateCents))),badge(locked?'Invoiced':'Unbilled'),locked?'<small>Locked by an invoice</small>':button('Edit','edit-time',e.id)+button('Delete','delete-time',e.id,'text-button danger')])});
 return head('Time log','Capture sample work minutes using the project rate at the time of logging.','new-time','+ Log time')+panel('Recorded time','Per-entry amounts are rounded to integer paise.','',filterbar(state.projects.map(p=>[p.id,p.name]))+table(['Entry','Project','Date','Time','Amount','Billing','Actions'],rows));
}
function listInvoices(){
 const rows=state.invoices.filter(i=>matches(i.id,i.clientName,i.projectName)&&(!filter||i.status===filter)).sort((a,b)=>b.created.localeCompare(a.created)).map(i=>row([titleCell(i.id,i.projectName),E(i.clientName),E(fmtDate(i.created)),badge(i.status),E(M.formatMoney(M.invoiceTotal(i))),button('View','view-invoice',i.id)+button(i.status==='Draft'?'Mark ready':'Back to draft','toggle-invoice',i.id)+(i.status==='Draft'?button('Delete','delete-invoice',i.id,'text-button danger'):'')]));
 return head('Invoice drafts','Generate sample invoice drafts from unbilled time. No payment or send functions.','new-invoice','+ Create draft')+panel('Draft invoices','Drafts snapshot logged time and stop it being included twice.','',filterbar(M.INVOICE_STATUS.map(n=>[n,n]))+table(['Draft ID','Client','Created','Status','Total','Actions'],rows));
}
function listDeadlines(){
 const all=M.deadlineRows(state),statuses=['Overdue','Due today','Next 7 days','Later','Done'];
 const count=status=>all.filter(x=>x.deadlineStatus===status).length;
 const rows=all.filter(d=>matches(d.name,d.kind,d.project,d.id)&&(!filter||d.deadlineStatus===filter)).map(d=>row([titleCell(d.name,d.kind+' · '+d.id),E(d.project),E(fmtDate(d.due)),badge(d.deadlineStatus),badge(d.sourceStatus),button('Edit '+d.kind.toLowerCase(),d.kind==='Project'?'edit-project':'edit-milestone',d.id)]));
 return head('Deadline planner','Daily, rolling UTC deadline horizon. Completed work is never marked overdue.','new-milestone','+ Plan milestone')+'<div class="stats">'+stat('Overdue',count('Overdue'),'Open past due dates','!')+stat('Due today',count('Due today'),'Current UTC date','◇')+stat('Next 7 days',count('Next 7 days'),'Upcoming open items','▣')+stat('Done',count('Done'),'Completed projects & milestones','✓')+'</div>'+panel('Project & milestone deadlines','Due dates refresh whenever this view opens. This is a local planner, not a notification service.','',filterbar(statuses.map(x=>[x,x]),'Deadline')+table(['Work item','Project','Due date','Deadline','State','Actions'],rows));
}
function listActivity(){
 const events=(state.history||[]).filter(h=>matches(h.kind,h.id,h.action,h.detail)&&(!filter||h.kind===filter));
 const rows=events.map(h=>row([E(new Date(h.at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'})),titleCell(h.kind,h.id),E(h.action),E(h.detail)]));
 return head('Work history','Created, updated, deleted and status transitions in this browser.','history-info','How it works')+panel('Recent local activity',(state.history||[]).length+' recorded events · most recent first','',filterbar(['Client','Project','Milestone','Time entry','Invoice','Appointment','Workspace'].map(x=>[x,x]),'Record type')+table(['Date / time','Record','Action','Detail'],rows,'No activity matches. Create or update a sample record.'));
}
function listReports(){
 const summary=M.projectReport(state,filter).filter(p=>matches(p.name,p.client,p.status,p.id));
 const sum=k=>summary.reduce((a,p)=>a+p[k],0);
 const rows=summary.map(p=>row([titleCell(p.name,p.id),E(p.client),badge(p.status),E(fmtDate(p.due)),p.completedMilestones+'/'+p.milestones,E(minutes(p.minutes)),E(M.formatMoney(p.unbilledCents)),E(M.formatMoney(p.draftCents)),E(M.formatMoney(p.readyCents))]));
 return head('Reports & export','Project-level operational snapshots. Estimates only, not accounting or payments.','export-report','↓ Download CSV')+'<div class="stats">'+stat('Projects shown',summary.length,'Current report filter','▦')+stat('Logged time',minutes(sum('minutes')),'Across selected projects','◷')+stat('Unbilled estimate',M.formatMoney(sum('unbilledCents')),'Integer paise','₹')+stat('Invoice drafts',M.formatMoney(sum('draftCents')+sum('readyCents')),'Draft + ready, never sent','≡')+'</div>'+panel('Project operational report','CSV exports the same filtered rows. Currency columns are integer INR paise.','',filterbar(state.projects.map(p=>[p.id,p.name]),'Project')+table(['Project','Client','Status','Due','Milestones','Time','Unbilled','Drafts','Ready'],rows));
}
function mapGraphic(){
 const locations=M.MEETING_LOCATIONS.filter(l=>l.id!=='online');
 return '<figure class="location-figure"><svg viewBox="0 0 320 190" role="img" aria-label="Illustrative campus map showing studio room, coworking lounge and review room"><rect width="320" height="190" rx="14" fill="#e5eee4"/><path d="M0 95 C90 75 160 115 320 85 M130 0 L160 190" stroke="#fff" stroke-width="19" fill="none"/><path d="M14 17H100V64H14zM181 10H296V53H181zM195 118H307V177H195zM12 122H103V174H12z" fill="#d0decf" stroke="#b9cdb8"/>'+locations.map((l,i)=>'<g transform="translate('+(l.x*3.2)+' '+(l.y*1.9)+')"><circle r="15" fill="#315b41" stroke="white" stroke-width="3"/><text text-anchor="middle" dy="4.5" fill="white" font-size="12" font-weight="700">'+(i+1)+'</text></g>').join('')+'</svg><figcaption>Illustrative layout · not real-world directions</figcaption></figure>';
}
function listMeetings(){
 const meetings=state.meetings||[];
 const rows=meetings.filter(m=>matches(m.title,project(m.projectId)?.name,M.MEETING_LOCATIONS.find(l=>l.id===m.locationId)?.name)&&(!filter||m.status===filter)).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time)).map(m=>row([titleCell(m.title,project(m.projectId)?.name||''),E(fmtDate(m.date))+'<small>'+E(m.time)+' · '+m.duration+' min</small>',E(M.MEETING_LOCATIONS.find(l=>l.id===m.locationId)?.name||''),badge(m.status),button('Edit','edit-meeting',m.id)+button('Delete','delete-meeting',m.id,'text-button danger')]));
 const counts=M.MEETING_STATUS.map(status=>stat(status,meetings.filter(m=>m.status===status).length,'Local appointments','◫')).join('');
 return head('Appointments','Plan online discussions, project reviews and studio meetings. Times are entered in your chosen local time; no invitations are sent.','new-meeting','+ New appointment')+'<div class="stats meeting-stats">'+counts+'</div>'+panel('Appointment calendar','Schedule, edit or cancel a local appointment. Overlapping scheduled time slots are blocked.','<a class="text-button" href="#locations">Locations →</a>',filterbar(M.MEETING_STATUS.map(n=>[n,n]))+table(['Appointment','Date & time','Location','Status','Actions'],rows));
}
function listLocations(){
 const cards=M.MEETING_LOCATIONS.map((l,i)=>'<article class="location-card"><span class="project-dot">'+(i||'↗')+'</span><div><h3>'+E(l.name)+'</h3><p>'+E(l.description)+'</p></div></article>').join('');
 return head('Locations','Choose a meeting setting for your appointments. Physical locations are illustrative.','new-meeting','+ Plan appointment')+'<div class="grid">'+panel('Studio map','Floor-plan reference for meeting spaces','',mapGraphic())+panel('Location directory','Use these settings in your appointment calendar','<a class="text-button" href="#meetings">Appointments →</a>','<div class="location-list">'+cards+'</div>')+'</div>';
}
function listData(){
 const quantity=[['Sample clients',state.clients.length],['Projects',state.projects.length],['Milestones',state.milestones.length],['Time entries',state.entries.length],['Invoice drafts',state.invoices.length],['Appointments',(state.meetings||[]).length],['Local history records',(state.history||[]).length]];
 const rows=quantity.map(([name,count])=>row([E(name),String(count),'<small>Browser-local records</small>']));
 return head('Data manager','Inspect, download or restore the sample workspace on this browser.','reset-data','↻ Restore samples')+panel('Local workspace inventory','Counts reflect the current model. No remote storage or private account.','',table(['Record collection','Count','Location'],rows))+'<div class="grid data-grid">'+panel('Download sample snapshot','JSON for inspection or experimentation','', '<div class="tools-card"><p>Download your current sample records, including invoice line snapshots and local history. Amounts are INR; legacy JSON field names ending in Cents are integer paise for storage compatibility. No data is sent anywhere by Fieldwork.</p>'+button('Download JSON','export-data','','secondary')+'<p>Import/restore from a file is not implemented. Avoid real client information.</p></div>')+panel('Storage & reset','This device and browser only','', '<div class="tools-card"><p>LocalStorage saves changes. If storage is blocked, changes remain in memory only. Reset restores the original samples and clears local history.</p>'+button('Restore sample workspace','reset-data','','secondary')+'<p>Reset requires confirmation and cannot undo previous sample changes.</p></div>')+'</div>'+panel('Working features','Twelve navigable operational areas','', '<ol class="feature-guide">'+Object.entries(views).map(([key,label])=>'<li><a href="#'+key+'">'+E(label)+'</a></li>').join('')+'</ol><p class="guide-note">Proposed only, not implemented: file imports, automated reminders, payment processing, authentication, shared workspace and tax calculation. No real invoices are sent.</p>');
}
const renderers={dashboard,clients:listClients,projects:listProjects,milestones:listMilestones,time:listTime,invoices:listInvoices,deadlines:listDeadlines,activity:listActivity,reports:listReports,data:listData,meetings:listMeetings,locations:listLocations};
export function render(){
 $('content').innerHTML=renderers[view]();$('crumb').textContent=views[view];document.title=views[view]+' · Fieldwork';
 document.querySelectorAll('[data-view]').forEach(a=>{if(a.dataset.view===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
function navigate(){
 const next=location.hash.slice(1);view=Object.hasOwn(views,next)?next:'dashboard';query='';filter='';render();
}
function notify(text){$('toast').textContent=text;if(window.setTimeout)window.setTimeout(()=>{if($('toast').textContent===text)$('toast').textContent=''},4000)}
function update(next,message,reset=false){state=reset?next:M.recordChanges(state,next);const saved=M.persist(state,storage);render();notify(message+(saved?'':' (local storage unavailable; changes are in memory only)'));globalThis.PortfolioMotion?.feedback($('toast'),saved?'success':'info');}
const field=(label,name,value='',attrs='',note='')=>'<label class="field"><span>'+E(label)+'</span><input name="'+E(name)+'" value="'+E(value)+'" '+attrs+'>'+(note?'<small>'+E(note)+'</small>':'')+'</label>';
const choose=(label,name,values,selected)=>'<label class="field"><span>'+E(label)+'</span><select name="'+E(name)+'">'+select(values,selected)+'</select></label>';
const clientChoices=()=>state.clients.map(c=>[c.id,c.name]);
const projectChoices=()=>state.projects.map(p=>[p.id,p.name]);
const choices=xs=>xs.map(x=>[x,x]);
function open(title,fields,handler,label='Save'){
 action=handler;$('dialog-title').textContent=title;$('form-fields').innerHTML=fields;$('form-error').textContent='';$('submit').textContent=label;
 $('submit').hidden=false;$('cancel').textContent='Cancel';$('dialog').showModal();
}
function close(){if($('dialog').open)$('dialog').close();action=null}
const record=(type,id)=>state[type].find(r=>r.id===id);
function editClient(id){const c=record('clients',id);open(c?'Edit sample client':'Add sample client',field('Sample client label','name',c?.name||'Demo Client — ','required maxlength="60"','Must start with Demo Client. Do not enter real identifying details.')+field('Industry / category','category',c?.category||'Design','required maxlength="40"'),f=>update(M.saveClient(state,f,id||null),'Client saved.'))}
function editProject(id){if(!state.clients.length)throw new Error('Add a sample client first.');const p=record('projects',id);
 open(p?'Edit project':'New project',field('Project name','name',p?.name||'','required maxlength="70"')+choose('Sample client','clientId',clientChoices(),p?.clientId)+choose('Status','status',choices(M.PROJECT_STATUS),p?.status||'Planning')+field('Due date','due',p?.due||M.shiftDate(7),'type="date" required')+field('Hourly rate, INR paise','rateCents',p?.rateCents??8500,'type="number" min="0" max="10000000" step="1" required','8500 paise = ₹85/hour. Existing time entries retain their original rate.'),f=>update(M.saveProject(state,f,id||null),'Project saved.'))}
function editMilestone(id){if(!state.projects.length)throw new Error('Create a project first.');const t=record('milestones',id);
 open(t?'Edit milestone':'New milestone',field('Milestone name','name',t?.name||'','required maxlength="70"')+choose('Project','projectId',projectChoices(),t?.projectId)+field('Due date','due',t?.due||M.shiftDate(7),'type="date" required')+choose('Status','status',choices(M.MILESTONE_STATUS),t?.status||'To do'),f=>update(M.saveMilestone(state,f,id||null),'Milestone saved.'))}
function editMeeting(id){
 if(!state.projects.length)throw new Error('Create a project first.');const m=record('meetings',id);
 open(m?'Edit appointment':'New appointment',field('Appointment title','title',m?.title||'','required maxlength="70"','Use sample labels; do not enter personal contact details.')+choose('Project','projectId',projectChoices(),m?.projectId)+field('Date','date',m?.date||M.shiftDate(1),'type="date" required')+field('Time (local)','time',m?.time||'10:00','type="time" required')+field('Duration (minutes)','duration',m?.duration||30,'type="number" min="15" max="120" step="1" required')+choose('Location','locationId',M.MEETING_LOCATIONS.map(l=>[l.id,l.name]),m?.locationId||'online')+choose('Status','status',choices(M.MEETING_STATUS),m?.status||'Scheduled'),f=>update(M.saveMeeting(state,f,id||null),'Appointment saved locally. No invite was sent.'));
}
function editTime(id){if(!state.projects.length)throw new Error('Create a project first.');const t=record('entries',id);
 open(t?'Edit time entry':'Log time',field('Work description','description',t?.description||'','required maxlength="70"')+choose('Project','projectId',projectChoices(),t?.projectId)+field('Date','date',t?.date||M.today(),'type="date" required')+field('Duration (minutes)','minutes',t?.minutes||60,'type="number" min="1" max="1440" required','Enter a whole number of minutes. Rate is snapshotted from the project.'),f=>update(M.saveEntry(state,f,id||null),'Time entry saved.'))}
function newInvoice(){const available=state.projects.filter(p=>M.unbilled(state,p.id).length);if(!available.length)throw new Error('Log some unbilled time before creating a draft.');
 open('Create sample invoice draft','<p class="sub">All unbilled time for a single project will be included and locked in this draft. No bill is sent or payable.</p>'+choose('Project','projectId',available.map(p=>[p.id,p.name+' — '+M.formatMoney(M.unbilled(state,p.id).reduce((n,e)=>n+M.centsForMinutes(e.minutes,e.rateCents),0))]))+field('Draft date','created',M.today(),'type="date" required'),f=>update(M.createInvoice(state,f.projectId,f.created),'Draft invoice created.'),'Create draft')}
function viewInvoice(id){const i=record('invoices',id);if(!i)throw new Error('Invoice not found.');open(i.id+' — '+i.status,'<p class="sub">Sample invoice for '+E(i.clientName)+' · '+E(i.projectName)+'<br>Created '+E(fmtDate(i.created))+'. This is not a bill.</p><div class="invoice-details"><ul>'+i.lines.map(l=>'<li>'+E(l.description)+' · '+E(minutes(l.minutes))+' · '+E(M.formatMoney(l.amountCents))+'</li>').join('')+'</ul><strong>Total: '+E(M.formatMoney(M.invoiceTotal(i)))+'</strong></div>',()=>{},'Close');$('submit').hidden=true;$('cancel').textContent='Close'}
function remove(kind,id){const fn={client:M.deleteClient,project:M.deleteProject,milestone:M.deleteMilestone,time:M.deleteEntry,invoice:M.deleteInvoice,meeting:M.deleteMeeting}[kind];open('Delete demo '+kind,'<p>Delete this sample record? Linked or invoiced records may be protected.</p>',()=>update(fn(state,id),'Record deleted.'),'Delete')}
function download(text,filename,type){
 const uri=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');
 a.href=uri;a.download=filename;a.hidden=true;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(uri),1000);notify('Local sample export downloaded.');
}
function resetData(){open('Reset sample workspace','<p>This replaces your local sample records and drafts with the sample dataset and clears work history. It does not affect any other browser.</p>',()=>update(M.seed(),'Sample data restored.',true),'Reset samples')}
function historyInfo(){open('About the local work history','<p>Every successful created, edited, deleted or status-changed sample record creates a bounded local event. The latest 120 events are retained. This is not an immutable or secured audit trail; changing storage or resetting the workspace clears it. Free-text record content is not copied into the history.</p>',()=>{},'Close');$('submit').hidden=true;$('cancel').textContent='Close'}
function handle(act,id){
 const map={'history-info':historyInfo,'reset-data':resetData,'export-data':()=>download(JSON.stringify(state,null,2),'fieldwork-sample-snapshot.json','application/json'),'export-report':()=>download(M.projectReportCSV(M.projectReport(state,filter).filter(p=>matches(p.name,p.client,p.status,p.id)),{inrHeaders:true}),'fieldwork-project-report.csv','text/csv;charset=utf-8'),'new-meeting':()=>editMeeting(),'edit-meeting':()=>editMeeting(id),'new-client':()=>editClient(),'edit-client':()=>editClient(id),'new-project':()=>editProject(),'edit-project':()=>editProject(id),'new-milestone':()=>editMilestone(),'edit-milestone':()=>editMilestone(id),'new-time':()=>editTime(),'edit-time':()=>editTime(id),'new-invoice':newInvoice,'view-invoice':()=>viewInvoice(id),'toggle-milestone':()=>{const t=record('milestones',id);update(M.saveMilestone(state,{...t,status:t.status==='Done'?'To do':'Done'},id),'Milestone updated.')},'toggle-invoice':()=>{const i=record('invoices',id);update(M.setInvoiceStatus(state,id,i.status==='Draft'?'Ready':'Draft'),'Draft status changed. No invoice was sent.')}};
 try{if(map[act])map[act]();else if(act.startsWith('delete-'))remove(act.slice(7),id)}catch(e){notify(e.message)}
}
$('content').addEventListener('click',event=>{const target=event.target.closest('[data-action]');if(target)handle(target.dataset.action,target.dataset.id)});
$('content').addEventListener('input',event=>{if(event.target.id==='search'){query=event.target.value;const start=event.target.selectionStart;render();const el=$('search');el.focus();el.setSelectionRange(start,start)}});
$('content').addEventListener('change',event=>{if(event.target.id==='filter'){filter=event.target.value;render();$('filter').focus()}else if(event.target.id==='chart-range'){try{window.sessionStorage?.setItem('fieldwork-chart-range',event.target.value)}catch{}render();$('chart-range').focus()}});
$('dialog-form').addEventListener('submit',event=>{event.preventDefault();try{if(action)action(Object.fromEntries(new FormData(event.target)));close()}catch(e){$('form-error').textContent=e.message}});
$('close-dialog').addEventListener('click',close);$('cancel').addEventListener('click',close);
$('dialog').addEventListener('close',()=>{action=null});
$('reset').addEventListener('click',resetData);
window.addEventListener('hashchange',navigate);$('date').textContent=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});navigate();

// Public, browser-only sign-in flow. No credentials leave this page or persist.
const SESSION_KEY='fieldwork-public-session.v1';
let access=false;try{access=window.sessionStorage?.getItem(SESSION_KEY)==='open'}catch{/* storage disabled */}
function showWorkspace(entered,moveFocus=false){
 access=entered;$('entry').hidden=entered;$('workspace').hidden=!entered;$('skip-workspace').hidden=!entered;
 try{if(entered)window.sessionStorage?.setItem(SESSION_KEY,'open');else window.sessionStorage?.removeItem(SESSION_KEY)}catch{/* storage disabled */}
 if(entered){document.title=views[view]+' · Fieldwork';if(moveFocus)$('main').focus?.();
  if(typeof CustomEvent==='function')document.dispatchEvent?.(new CustomEvent('fieldwork:workspace-open'))}
 else{ $('login-password').value='';$('login-error').textContent='';document.title='Fieldwork · Welcome';if(moveFocus)$('login-email').focus?.()}
}
$('signin').addEventListener('submit',event=>{
 event.preventDefault();
 if(!M.validSampleAccess($('login-email').value,$('login-password').value)){$('login-error').textContent='Use the public sample email and password shown below.';return;}
 $('login-error').textContent='';$('login-password').value='';showWorkspace(true,true);
});
$('signout').addEventListener('click',()=>{if($('dialog').open)close();if($('tour-dialog').open)$('tour-dialog').close();setMenu(false);showWorkspace(false,true)});
const navToggle=$('nav-toggle'),nav=$('primary-nav');
function setMenu(expanded){navToggle.setAttribute('aria-expanded',String(expanded));nav.classList?.toggle('menu-open',expanded)}
navToggle.addEventListener('click',()=>setMenu(navToggle.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('[data-view]'))setMenu(false)});
showWorkspace(access);
