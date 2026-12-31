/** Local-only, sample freelancer workspace domain model. Currency: INR paise. */
export const VERSION=1, STORAGE_KEY='freelance-studio.v1';
export const PROJECT_STATUS=['Active','Planning','Completed','Paused'];
export const MILESTONE_STATUS=['To do','In progress','Done'];
export const INVOICE_STATUS=['Draft','Ready'];
export const MEETING_STATUS=['Scheduled','Completed','Cancelled'];
export const MEETING_LOCATIONS=[
  {id:'online',name:'Online meeting',x:0,y:0,description:'Remote discussion · no invite is sent'},
  {id:'studio',name:'Studio meeting room',x:28,y:37,description:'Studio workspace · illustrative'},
  {id:'cowork',name:'Coworking lounge',x:64,y:26,description:'Shared workspace · illustrative'},
  {id:'review',name:'Review room',x:73,y:73,description:'Client review space · illustrative'}
];
export function validSampleAccess(email,password){return String(email??'').trim().toLowerCase()==='admin@fieldwork.com'&&password==='Admin#9999'}

const fail=message=>{throw new Error(message)};
const copy=state=>JSON.parse(JSON.stringify(state));
const required=(value,label,max=70)=>{
  const s=String(value??'').trim();
  if(!s || s.length>max) fail(label+' is required (maximum '+max+' characters).');
  return s;
};
const dateValue=(value,label='Date')=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value??'')) fail(label+' must be a valid calendar date.');
  try { if(new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value) fail(label+' must be a valid calendar date.'); }
  catch { fail(label+' must be a valid calendar date.'); }
  return value;
};
const num=(value,label,min,max)=>{
  if(value==='' || value===null || value===undefined || !Number.isInteger(Number(value)) || Number(value)<min || Number(value)>max) fail(label+' must be a whole number from '+min+' to '+max+'.');
  return Number(value);
};
const choice=(s,choices,label)=>choices.includes(s)?s:fail('Choose a valid '+label+'.');
const get=(arr,id,label)=>arr.find(x=>x.id===id)||fail(label+' does not exist.');
function next(state,type){const n=state.sequence++;return type+'-'+String(n).padStart(3,'0')}
export function today(){return new Date().toISOString().slice(0,10)}
export function shiftDate(days,from=today()){const d=new Date(from+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
export function centsForMinutes(minutes,rateCents){
  num(minutes,'Minutes',1,1440);num(rateCents,'Hourly rate in paise',0,10000000);
  return Math.round(minutes*rateCents/60);
}
export const formatMoney=cents=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(cents/100);
export function seed(base=today()){
  return {version:VERSION,sequence:50,history:[{at:base+'T00:00:00.000Z',kind:'Workspace',id:'DEMO',action:'Reset',detail:'Sample dataset initialized'}],
    clients:[
      {id:'CLI-001',name:'Demo Client — Atlas Studio',category:'Design'},
      {id:'CLI-002',name:'Demo Client — Willow Labs',category:'Technology'},
      {id:'CLI-003',name:'Demo Client — Cove Goods',category:'Retail'}
    ],
    projects:[
      {id:'PRO-004',clientId:'CLI-001',name:'Brand refresh',rateCents:8500,status:'Active',due:shiftDate(10,base)},
      {id:'PRO-005',clientId:'CLI-002',name:'Analytics dashboard',rateCents:11000,status:'Active',due:shiftDate(18,base)},
      {id:'PRO-006',clientId:'CLI-003',name:'Product landing page',rateCents:7500,status:'Planning',due:shiftDate(26,base)},
      {id:'PRO-007',clientId:'CLI-001',name:'Social templates',rateCents:6500,status:'Completed',due:shiftDate(-7,base)}
    ],
    milestones:[
      {id:'MIL-008',projectId:'PRO-004',name:'Discovery & moodboard',due:shiftDate(-3,base),status:'Done'},
      {id:'MIL-009',projectId:'PRO-004',name:'Presentation round 1',due:shiftDate(2,base),status:'In progress'},
      {id:'MIL-010',projectId:'PRO-005',name:'Warehouse KPI definitions',due:shiftDate(1,base),status:'In progress'},
      {id:'MIL-011',projectId:'PRO-005',name:'Dashboard wireframes',due:shiftDate(7,base),status:'To do'},
      {id:'MIL-012',projectId:'PRO-006',name:'Brief & scope',due:shiftDate(5,base),status:'To do'},
      {id:'MIL-013',projectId:'PRO-007',name:'Final hand-off',due:shiftDate(-7,base),status:'Done'}
    ],
    entries:[
      {id:'TIM-014',projectId:'PRO-004',description:'Brand research',date:shiftDate(-3,base),minutes:210,rateCents:8500},
      {id:'TIM-015',projectId:'PRO-005',description:'KPI mapping',date:shiftDate(-2,base),minutes:180,rateCents:11000},
      {id:'TIM-016',projectId:'PRO-004',description:'Concept sketches',date:shiftDate(-1,base),minutes:90,rateCents:8500},
      {id:'TIM-017',projectId:'PRO-005',description:'Data mockups',date:base,minutes:240,rateCents:11000},
      {id:'TIM-018',projectId:'PRO-007',description:'Template delivery',date:shiftDate(-8,base),minutes:120,rateCents:6500}
    ],
    meetings:[
      {id:'MTG-020',projectId:'PRO-004',title:'Creative review',date:shiftDate(1,base),time:'10:00',duration:30,locationId:'online',status:'Scheduled'},
      {id:'MTG-021',projectId:'PRO-005',title:'Dashboard feedback',date:shiftDate(3,base),time:'14:00',duration:60,locationId:'studio',status:'Scheduled'}
    ],
    invoices:[{id:'INV-019',clientId:'CLI-001',clientName:'Demo Client — Atlas Studio',projectId:'PRO-007',projectName:'Social templates',created:shiftDate(-7,base),status:'Ready',lines:[{entryId:'TIM-018',description:'Template delivery',date:shiftDate(-8,base),minutes:120,rateCents:6500,amountCents:13000}]}]
  };
}
export function saveClient(state,fields,id=null){
  const s=copy(state); const name=required(fields.name,'Client label',60);
  if(!/^Demo Client\b/i.test(name))fail('Start sample client labels with “Demo Client”.');
  const category=required(fields.category,'Category',40);
  if(s.clients.some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.id!==id))fail('A demo client with this label already exists.');
  if(id)Object.assign(get(s.clients,id,'Client'),{name,category});else s.clients.push({id:next(s,'CLI'),name,category});
  return s;
}
export function deleteClient(state,id){
  get(state.clients,id,'Client');if(state.projects.some(p=>p.clientId===id)||state.invoices.some(i=>i.clientId===id))fail('This client has linked projects or invoices.');
  const s=copy(state);s.clients=s.clients.filter(x=>x.id!==id);return s;
}
export function saveProject(state,fields,id=null){
  const s=copy(state);get(s.clients,fields.clientId,'Client');
  const project={clientId:fields.clientId,name:required(fields.name,'Project name'),rateCents:num(fields.rateCents,'Hourly rate in paise',0,10000000),status:choice(fields.status,PROJECT_STATUS,'project status'),due:dateValue(fields.due,'Due date')};
  if(id){
    const old=get(s.projects,id,'Project');
    if(old.clientId!==project.clientId&&s.invoices.some(i=>i.projectId===id))fail('A project with invoices cannot change client.');
    Object.assign(old,project);
  }else s.projects.push({id:next(s,'PRO'),...project});
  return s;
}
export function deleteProject(state,id){
  get(state.projects,id,'Project');
  if(state.milestones.some(x=>x.projectId===id)||state.entries.some(x=>x.projectId===id)||state.invoices.some(x=>x.projectId===id)||(state.meetings||[]).some(x=>x.projectId===id))fail('Remove linked milestones, time entries, meetings and drafts before deleting a project.');
  const s=copy(state);s.projects=s.projects.filter(x=>x.id!==id);return s;
}
export function saveMilestone(state,fields,id=null){
  const s=copy(state);get(s.projects,fields.projectId,'Project');
  const milestone={projectId:fields.projectId,name:required(fields.name,'Milestone'),due:dateValue(fields.due,'Due date'),status:choice(fields.status,MILESTONE_STATUS,'milestone status')};
  if(id)Object.assign(get(s.milestones,id,'Milestone'),milestone);else s.milestones.push({id:next(s,'MIL'),...milestone});return s;
}
export function deleteMilestone(state,id){get(state.milestones,id,'Milestone');const s=copy(state);s.milestones=s.milestones.filter(x=>x.id!==id);return s}
export const isLocked=(state,entryId)=>state.invoices.some(i=>i.lines.some(l=>l.entryId===entryId));
export function saveEntry(state,fields,id=null){
  const s=copy(state);const p=get(s.projects,fields.projectId,'Project');
  if(id&&isLocked(s,id))fail('An invoiced time entry cannot be edited. Delete its draft invoice first.');
  const previous=id?get(s.entries,id,'Time entry'):null;
  const entry={projectId:p.id,description:required(fields.description,'Work description'),date:dateValue(fields.date),minutes:num(fields.minutes,'Minutes',1,1440),rateCents:previous&&previous.projectId===p.id?previous.rateCents:p.rateCents};
  if(id)Object.assign(previous,entry);else s.entries.push({id:next(s,'TIM'),...entry});return s;
}
export function deleteEntry(state,id){
  get(state.entries,id,'Time entry');if(isLocked(state,id))fail('An invoiced time entry cannot be deleted.');
  const s=copy(state);s.entries=s.entries.filter(x=>x.id!==id);return s;
}
export const unbilled=(state,projectId)=>state.entries.filter(e=>(!projectId||e.projectId===projectId)&&!isLocked(state,e.id));
export const invoiceTotal=invoice=>invoice.lines.reduce((sum,l)=>sum+l.amountCents,0);
export function createInvoice(state,projectId,created=today()){
  const s=copy(state);const project=get(s.projects,projectId,'Project');const client=get(s.clients,project.clientId,'Client');
  const entries=unbilled(s,projectId);
  if(!entries.length)fail('Log unbilled time for this project before creating a draft.');
  s.invoices.push({id:next(s,'INV'),clientId:client.id,clientName:client.name,projectId:project.id,projectName:project.name,created:dateValue(created),status:'Draft',
    lines:entries.map(e=>({entryId:e.id,description:e.description,date:e.date,minutes:e.minutes,rateCents:e.rateCents,amountCents:centsForMinutes(e.minutes,e.rateCents)}))});
  return s;
}
export function setInvoiceStatus(state,id,status){const s=copy(state);const invoice=get(s.invoices,id,'Invoice');invoice.status=choice(status,INVOICE_STATUS,'invoice status');return s}
export function deleteInvoice(state,id){
  const invoice=get(state.invoices,id,'Invoice');if(invoice.status!=='Draft')fail('Switch this invoice back to Draft before deleting it.');
  const s=copy(state);s.invoices=s.invoices.filter(i=>i.id!==id);return s;
}
function meetingStart(time){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time??''))fail('Choose a valid time.');const [h,m]=time.split(':').map(Number);return h*60+m}
export function saveMeeting(state,fields,id=null){
  const s=copy(state);s.meetings??=[];get(s.projects,fields.projectId,'Project');
  const title=required(fields.title,'Appointment title',70),date=dateValue(fields.date,'Appointment date'),start=meetingStart(fields.time);
  const duration=num(fields.duration,'Duration',15,120),status=choice(fields.status,MEETING_STATUS,'appointment status');
  if(start+duration>1440)fail('The appointment must finish on the same calendar date.');
  if(!MEETING_LOCATIONS.some(l=>l.id===fields.locationId))fail('Choose a valid meeting location.');
  if(status==='Scheduled'&&s.meetings.some(m=>m.id!==id&&m.date===date&&m.status==='Scheduled'&&start<meetingStart(m.time)+m.duration&&meetingStart(m.time)<start+duration))fail('This time overlaps another scheduled appointment.');
  const meeting={projectId:fields.projectId,title,date,time:fields.time,duration,locationId:fields.locationId,status};
  if(id)Object.assign(get(s.meetings,id,'Appointment'),meeting);else s.meetings.push({id:next(s,'MTG'),...meeting});
  return s;
}
export function deleteMeeting(state,id){get(state.meetings||[],id,'Appointment');const s=copy(state);s.meetings=s.meetings.filter(x=>x.id!==id);return s}
export function metrics(state){
  return {active:state.projects.filter(p=>p.status==='Active').length,clients:state.clients.length,openMilestones:state.milestones.filter(m=>m.status!=='Done').length,
    minutes:state.entries.reduce((x,e)=>x+e.minutes,0),unbilledCents:unbilled(state).reduce((x,e)=>x+centsForMinutes(e.minutes,e.rateCents),0),
    invoiceCents:state.invoices.reduce((x,i)=>x+invoiceTotal(i),0),ready:state.invoices.filter(i=>i.status==='Ready').length};
}
export function loadState(storage){
  try{
    const parsed=JSON.parse(storage.getItem(STORAGE_KEY));
    if(parsed?.version!==VERSION || !Number.isInteger(parsed.sequence) || !['clients','projects','milestones','entries','invoices'].every(k=>Array.isArray(parsed[k])))return seed();
    if(parsed.clients.some(c=>typeof c.name!=='string'||!/^Demo Client\b/i.test(c.name)))return seed();
    if(parsed.projects.some(p=>!parsed.clients.some(c=>c.id===p.clientId)))return seed();
    if(parsed.milestones.some(m=>!parsed.projects.some(p=>p.id===m.projectId)))return seed();
    if(parsed.entries.some(e=>!parsed.projects.some(p=>p.id===e.projectId)||!Number.isInteger(e.minutes)||e.minutes<1||e.minutes>1440||!Number.isInteger(e.rateCents)||e.rateCents<0||e.rateCents>10000000))return seed();
    if(parsed.invoices.some(i=>!Array.isArray(i.lines)||!parsed.clients.some(c=>c.id===i.clientId)||!parsed.projects.some(p=>p.id===i.projectId)||i.lines.some(l=>!parsed.entries.some(e=>e.id===l.entryId)||!Number.isInteger(l.amountCents))))return seed();
    if(!Array.isArray(parsed.meetings))parsed.meetings=[];
    parsed.meetings=parsed.meetings.filter(m=>{try{dateValue(m.date);meetingStart(m.time);return typeof m.id==='string'&&typeof m.title==='string'&&m.title.length>0&&m.title.length<=70&&parsed.projects.some(p=>p.id===m.projectId)&&Number.isInteger(m.duration)&&m.duration>=15&&m.duration<=120&&meetingStart(m.time)+m.duration<=1440&&MEETING_LOCATIONS.some(l=>l.id===m.locationId)&&MEETING_STATUS.includes(m.status)}catch{return false}});
    if(!Array.isArray(parsed.history))parsed.history=[];
    parsed.history=parsed.history.filter(h=>h && typeof h.at==='string' && Number.isFinite(Date.parse(h.at)) && ['Client','Project','Milestone','Time entry','Invoice','Appointment','Workspace'].includes(h.kind) && ['Created','Updated','Deleted','Status changed','Reset'].includes(h.action) && typeof h.id==='string' && typeof h.detail==='string').slice(0,120);
    return parsed;
  }catch{return seed()}
}
export function persist(state,storage){try{storage.setItem(STORAGE_KEY,JSON.stringify(state));return true}catch{return false}}

/** Live deadline horizon uses UTC calendar dates; completed items are not overdue. */
export function deadlineRows(state, asOf=today()){
  dateValue(asOf,'As-of date');
  const projects=state.projects.map(p=>({id:p.id,kind:'Project',name:p.name,project:p.name,due:p.due,sourceStatus:p.status,done:p.status==='Completed'}));
  const milestones=state.milestones.map(m=>({id:m.id,kind:'Milestone',name:m.name,project:state.projects.find(p=>p.id===m.projectId)?.name||'Unknown project',due:m.due,sourceStatus:m.status,done:m.status==='Done'}));
  return [...projects,...milestones].map(item=>{
    const days=Math.round((Date.parse(item.due+'T00:00:00Z')-Date.parse(asOf+'T00:00:00Z'))/86400000);
    const deadlineStatus=item.done?'Done':days<0?'Overdue':days===0?'Due today':days<=7?'Next 7 days':'Later';
    return {...item,days,deadlineStatus};
  }).sort((a,b)=>Number(a.done)-Number(b.done)||a.due.localeCompare(b.due)||a.id.localeCompare(b.id));
}
/** A bounded local activity feed, not a secured audit trail. */
export function recordChanges(before, after, at=new Date().toISOString()){
  const stamp=new Date(at).toISOString(), events=[];
  for(const [key,kind] of [['clients','Client'],['projects','Project'],['milestones','Milestone'],['entries','Time entry'],['invoices','Invoice'],['meetings','Appointment']]){
    const previous=new Map((before[key]||[]).map(x=>[x.id,x])),current=new Map((after[key]||[]).map(x=>[x.id,x]));
    for(const [id,next] of current){
      const prior=previous.get(id);
      if(!prior) events.push({at:stamp,kind,id,action:'Created',detail:'New demo record'});
      else if(JSON.stringify(prior)!==JSON.stringify(next)){
        const statusChanged=Object.hasOwn(prior,'status')&&prior.status!==next.status;
        events.push({at:stamp,kind,id,action:statusChanged?'Status changed':'Updated',detail:statusChanged?prior.status+' → '+next.status:'Demo record updated'});
      }
    }
    for(const id of previous.keys())if(!current.has(id))events.push({at:stamp,kind,id,action:'Deleted',detail:'Demo record removed'});
  }
  return {...after,history:[...events,...(before.history||[])].slice(0,120)};
}
/** Operational project summary in integer minutes/paise; no revenue or accounting claims. */
export function projectReport(state,projectId=''){
  if(projectId)get(state.projects,projectId,'Project');
  return state.projects.filter(p=>!projectId||p.id===projectId).map(p=>{
    const entries=state.entries.filter(e=>e.projectId===p.id),milestones=state.milestones.filter(m=>m.projectId===p.id),invoices=state.invoices.filter(i=>i.projectId===p.id);
    return {id:p.id,name:p.name,client:state.clients.find(c=>c.id===p.clientId)?.name||'',status:p.status,due:p.due,completedMilestones:milestones.filter(m=>m.status==='Done').length,milestones:milestones.length,minutes:entries.reduce((a,e)=>a+e.minutes,0),unbilledCents:entries.filter(e=>!isLocked(state,e.id)).reduce((a,e)=>a+centsForMinutes(e.minutes,e.rateCents),0),draftCents:invoices.filter(i=>i.status==='Draft').reduce((a,i)=>a+invoiceTotal(i),0),readyCents:invoices.filter(i=>i.status==='Ready').reduce((a,i)=>a+invoiceTotal(i),0)};
  });
}
/** Escape CSV quotes/newlines and neutralize leading formula syntax in text cells. */
export function projectReportCSV(rows,{inrHeaders=false}={}){
  const keys=['id','name','client','status','due','completedMilestones','milestones','minutes','unbilledCents','draftCents','readyCents'];
  const cell=value=>{
    if(typeof value==='number')return String(value);
    let text=String(value??'');
    if(/^[\s]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  };
  return (inrHeaders?keys.map(k=>k.replace(/Cents$/,'InrPaise')):keys).join(',')+'\r\n'+rows.map(row=>keys.map(k=>cell(row[k])).join(',')).join('\r\n')+'\r\n';
}
