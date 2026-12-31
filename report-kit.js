/* Read-only sample reports. No storage writes or remote services. */
(function(root){
'use strict';
const dateOK=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
function filtered(rows,filters={}){
 const {from='',to='',status='',search='',group=''}=filters;
 if((from&&!dateOK(from))||(to&&!dateOK(to))||(from&&to&&from>to))throw new Error('Choose a valid inclusive date range.');
 const q=String(search).trim().toLowerCase();
 return rows.filter(r=>dateOK(r.date)&&(!from||r.date>=from)&&(!to||r.date<=to)&&(!status||r.status===status)&&(!group||r.group===group)&&(!q||r.cells.some(c=>String(c??'').toLowerCase().includes(q))));
}
const currency=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);
const cell=v=>{let s=String(v??'');if(typeof v!=='number'&&/^[\s\uFEFF]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csv=(headers,rows)=>[headers,...rows.map(r=>r.cells)].map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';
const sum=(rows,index)=>rows.reduce((n,r)=>n+Number(r.cells[index]??0),0);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;};
function mount(target,config,settings={}){
 if(!target)return;target.replaceChildren();
 const opt=(select,value,label)=>{const n=el('option',label);n.value=value;select.append(n)};
 const heading=el('h2','Reports & exports');target.append(heading,el('p','Select a report and apply filters to the sample records in this browser. Only the visible report is exported or printed.','rk-note'));
 const form=el('form',undefined,'rk-filters');form.noValidate=true;
 const field=(label,type,id)=>{const l=el('label',undefined,'rk-field'),s=el('span',label),input=el(type);input.id='rk-'+id;l.htmlFor=input.id;l.append(s,input);form.append(l);return input};
 const kind=field('Report','select','kind');for(const spec of config.datasets)opt(kind,spec.id,spec.title);
 const from=field('From (inclusive)','input','from');from.type='date';const to=field('To (inclusive)','input','to');to.type='date';
 const stateFilter=field('Status','select','status'),group=field('Record group','select','group'),search=field('Search report','input','search');search.type='search';search.placeholder='Find visible values';
 const controls=el('div',undefined,'rk-controls'),apply=el('button','Apply filters'),reset=el('button','Reset filters'),download=el('button','Download CSV'),print=el('button','Print / Save as PDF');
 apply.type='submit';reset.type=download.type=print.type='button';controls.append(apply,reset,download,print);form.append(controls);target.append(form);
 const status=el('p','', 'rk-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');target.append(status);
 const output=el('section',undefined,'rk-output');target.append(output);
 let current=null;
 const spec=()=>config.datasets.find(x=>x.id===kind.value)||config.datasets[0];
 function chooseOptions(){
   const s=spec();const prev=stateFilter.value,oldGroup=group.value;stateFilter.replaceChildren();opt(stateFilter,'','All statuses');
   [...new Set(s.rows.map(r=>r.status).filter(Boolean))].sort().forEach(x=>opt(stateFilter,x,x));stateFilter.value=[...stateFilter.options].some(o=>o.value===prev)?prev:'';
   group.replaceChildren();opt(group,'','All groups');(s.groups||[]).forEach(([id,label])=>opt(group,id,label));group.value=[...group.options].some(o=>o.value===oldGroup)?oldGroup:'';
   group.parentElement.hidden=!s.groups?.length;stateFilter.parentElement.hidden=stateFilter.options.length===1;
 }
 function draw(){
  const s=spec();current=null;output.replaceChildren();download.disabled=print.disabled=true;
  if(!from.validity.valid||!to.validity.valid){status.textContent='Choose valid dates.';return}
  try{
   const filters={from:from.value,to:to.value,status:stateFilter.value,group:group.value,search:search.value};
   const rows=filtered(s.rows,filters);const info=[s.dateLabel,filters.from||'Any start',filters.to||'Any end',filters.status?'Status: '+filters.status:'All statuses',filters.group?'Group: '+(s.groups||[]).find(x=>x[0]===filters.group)?.[1]:'All groups',filters.search?'Search: '+filters.search:''].filter(Boolean).join(' · ');
   const summary=el('div',undefined,'rk-summary');for(const [label,value] of [['Records',String(rows.length)],...(s.totals?s.totals(rows):[])]){const box=el('div',undefined,'rk-stat');box.append(el('small',label),el('strong',value));summary.append(box)}
   const desc=el('p',info,'rk-note');output.append(el('h3',s.title),desc,el('p',s.note||'Sample records only.','rk-note'),summary);
   const table=el('table'),caption=el('caption',s.title+' — '+rows.length+' records');table.append(caption);const thead=el('thead'),header=el('tr');
   s.headers.forEach(label=>{const th=el('th',label);th.scope='col';header.append(th)});thead.append(header);table.append(thead);const tbody=el('tbody');
   for(const r of rows){const tr=el('tr');r.cells.forEach((v,i)=>{const td=el('td',s.money?.includes(i)?currency(Number(v)):v);td.setAttribute('data-label',s.headers[i]);tr.append(td)});tbody.append(tr)}
   if(!rows.length){const tr=el('tr'),td=el('td','No matching records.');td.colSpan=s.headers.length;tr.append(td);tbody.append(tr)}
   table.append(tbody);const wrap=el('div',undefined,'rk-table-wrap');wrap.append(table);output.append(wrap);
   current={s,rows};status.textContent=rows.length+' matching record'+(rows.length===1?'':'s')+'.';download.disabled=print.disabled=false;
   Object.assign(settings,{kind:kind.value,...filters});
  }catch(err){status.textContent=err.message;}
 }
 function resetAll(){kind.value=config.datasets[0].id;from.value=to.value=search.value='';stateFilter.value=group.value='';chooseOptions();draw()}
 form.addEventListener('submit',e=>{e.preventDefault();draw()});
 kind.addEventListener('change',()=>{from.value=to.value=search.value='';stateFilter.value=group.value='';chooseOptions();draw()});
 for(const input of [from,to,stateFilter,group,search])input.addEventListener('input',()=>{download.disabled=print.disabled=true;status.textContent='Filters changed. Select Apply filters.'});
 reset.addEventListener('click',resetAll);
 download.addEventListener('click',()=>{if(!current)return;const u=URL.createObjectURL(new Blob([csv(current.s.headers,current.rows)],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=u;a.download=config.slug+'-'+current.s.id+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);status.textContent='Filtered CSV download requested.'});
 print.addEventListener('click',()=>{if(!current)return;const previous=document.querySelector('.rk-print-only');previous?.remove();const area=el('section',undefined,'rk-print-only');area.append(el('h1',config.name+' — Sample report'),output.cloneNode(true));document.body.append(area);document.body.classList.add('rk-printing');const cleanup=()=>{document.body.classList.remove('rk-printing');area.remove();};window.addEventListener('afterprint',cleanup,{once:true});try{window.print()}catch(error){cleanup();status.textContent='Print could not open.'}});
 if(settings.kind&&config.datasets.some(x=>x.id===settings.kind))kind.value=settings.kind;
 from.value=settings.from||'';to.value=settings.to||'';search.value=settings.search||'';chooseOptions();stateFilter.value=settings.status||'';group.value=settings.group||'';draw();
}
root.ReportKit=Object.freeze({dateOK,filtered,cell,csv,currency,sum,mount});
})(globalThis);
/* Fieldwork reports distinguish project due-date snapshots from dated activity. */
globalThis.FieldworkReports=function(s,M){
 const R=globalThis.ReportKit;
 const projects=s.projects.map(p=>[p.id,p.name]);
 const pName=id=>s.projects.find(p=>p.id===id)?.name||id;
 return {slug:'fieldwork',name:'Fieldwork',datasets:[
 {id:'projects',title:'Project snapshot',dateLabel:'Project due date',note:'Project totals are lifetime amounts for the selected projects; the date filter selects by due date, not time or invoice activity. CSV currency is integer INR paise.',headers:['Project ID','Project','Client','Status','Due date','Completed milestones','Total milestones','Logged minutes','Unbilled (INR paise)','Draft (INR paise)','Ready (INR paise)'],money:[8,9,10],groups:projects,rows:M.projectReport(s).map(p=>({date:p.due,status:p.status,group:p.id,cells:[p.id,p.name,p.client,p.status,p.due,p.completedMilestones,p.milestones,p.minutes,p.unbilledCents,p.draftCents,p.readyCents]})),totals:rows=>[['Logged minutes',R.sum(rows,7)],['Unbilled estimate',R.currency(R.sum(rows,8))],['Invoice drafts + ready',R.currency(R.sum(rows,9)+R.sum(rows,10))]]},
 {id:'time',title:'Time log',dateLabel:'Logged work date',note:'Amounts use each entry’s historical rate snapshot. CSV currency is integer INR paise.',headers:['Entry ID','Project','Work date','Minutes','Billing status','Amount (INR paise)'],money:[5],groups:projects,rows:s.entries.map(e=>{const status=M.isLocked(s,e.id)?'Invoiced':'Unbilled';return{date:e.date,status,group:e.projectId,cells:[e.id,pName(e.projectId),e.date,e.minutes,status,M.centsForMinutes(e.minutes,e.rateCents)]}}),totals:rows=>[['Logged minutes',R.sum(rows,3)],['Logged estimate',R.currency(R.sum(rows,5))],['Unbilled estimate',R.currency(R.sum(rows.filter(r=>r.status==='Unbilled'),5))]]},
 {id:'invoices',title:'Invoice drafts',dateLabel:'Draft creation date',note:'Sample drafts, not payments. CSV currency is integer INR paise.',headers:['Draft ID','Project','Sample client','Created date','Status','Total (INR paise)'],money:[5],groups:projects,rows:s.invoices.map(i=>({date:i.created,status:i.status,group:i.projectId,cells:[i.id,i.projectName,i.clientName,i.created,i.status,M.invoiceTotal(i)]})),totals:rows=>[['Drafts + ready',R.currency(R.sum(rows,5))],['Ready total',R.currency(R.sum(rows.filter(r=>r.status==='Ready'),5))]]}
 ]};
};
