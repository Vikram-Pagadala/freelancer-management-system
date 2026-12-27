/* Accessible, browser-local first-visit product tour. No external dependencies. */
(function(){
  'use strict';
  const config={"key": "fieldwork-tour.v1", "mode": "anchor", "steps": [["Welcome to Fieldwork", "Explore a freelancer workspace with supplied sample clients, projects and billing drafts. Only use sample records. No real client data, payments, or live invoices; changes stay in this browser.", "dashboard"], ["Organize clients and projects", "Add a client label beginning with Demo Client, create a linked project with status/due date, and set a sample hourly rate in integer USD cents.", "clients"], ["Plan appointments", "Create a local meeting for a project, choose online or a studio location, and check for overlapping slots. No invitation or booking is sent.", "meetings"], ["Plan deliverables", "Create milestones, update completion status and inspect rolling due-date buckets in Deadline planner. Completed work is not shown as overdue.", "milestones"], ["Log sample work", "Record a project, date and minutes in Time log. Existing entries retain their snapshotted rate; selection and search narrow the list.", "time"], ["Review invoice drafts", "Generate a sample draft from unbilled entries. View details, mark Ready or return it to Draft. Linked entries are locked, and nothing is sent or charged.", "invoices"], ["Explore reports and data", "Inspect local Work history, view filtered operational totals and download exact-cent CSV from Reports. Data manager downloads an inspection-only JSON snapshot and offers a confirmed reset.", "reports"]]};
  const init=(doc,win)=>{
    const $=id=>doc.getElementById(id),dialog=$('tour-dialog'),opener=$('tour-open');
    if(!dialog||!opener)return;
    let current=0,returnTo=null,leavingFor=null;
    const seen=()=>{try{return win.localStorage.getItem(config.key)==='seen'}catch{return false}};
    const remember=()=>{try{win.localStorage.setItem(config.key,'seen')}catch{/* storage disabled */}};
    function render(){
      const step=config.steps[current];
      $('tour-progress').textContent='Step '+(current+1)+' of '+config.steps.length;
      $('tour-heading').textContent=step[0];$('tour-description').textContent=step[1];
      $('tour-back').disabled=current===0;
      $('tour-next').textContent=current===config.steps.length-1?'Finish walkthrough':'Next →';
      $('tour-heading').focus();
    }
    function open(){
      if(dialog.open)return;
      current=0;returnTo=doc.activeElement;leavingFor=null;
      dialog.showModal();render();
    }
    function finish(){remember();if(dialog.open)dialog.close()}
    opener.addEventListener('click',open);
    $('tour-back').addEventListener('click',()=>{if(current>0){current--;render()}});
    $('tour-next').addEventListener('click',()=>{if(current===config.steps.length-1)finish();else{current++;render()}});
    $('tour-skip').addEventListener('click',finish);$('tour-close').addEventListener('click',finish);
    $('tour-explore').addEventListener('click',()=>{leavingFor=config.steps[current][2];finish()});
    dialog.addEventListener('cancel',event=>{event.preventDefault();finish()});
    dialog.addEventListener('close',()=>{
      remember();
      if(leavingFor){
        const key=leavingFor;leavingFor=null;
        const target=config.mode==='button'?doc.querySelector('[data-view="'+key+'"]'):doc.querySelector('a[href="#'+key+'"]');
        if(target){target.click();target.focus()}else if(config.mode==='anchor')win.location.hash=key;
      }else if(returnTo&&typeof returnTo.focus==='function'&&returnTo!==doc.body){returnTo.focus()}
      else opener.focus();
    });
    const workspace=$('workspace');
    const openFirst=()=>{if(!seen()&&(!workspace||!workspace.hidden))open()};
    doc.addEventListener?.('fieldwork:workspace-open',openFirst);
    openFirst();
    return {open,finish,current:()=>current};
  };
  if(typeof module!=='undefined'&&module.exports)module.exports={config,init};
  else if(typeof document!=='undefined'){
    if(document.readyState==='complete')init(document,window);
    else document.addEventListener('DOMContentLoaded',()=>init(document,window),{once:true});
  }
})();
