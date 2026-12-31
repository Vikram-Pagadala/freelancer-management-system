/* Accessible, browser-local first-visit product tour. No external dependencies. */
(function(){
  'use strict';
  const config={key:'fieldwork-tour.v2',mode:'anchor',steps:[
    ['Welcome to Fieldwork','Click “+ New project” to start a sample project. Only sample records are allowed; no real client data or payments.','dashboard','[data-action="new-project"]'],
    ['Organize sample clients','Click “+ Add client”. Use a label beginning with Demo Client.','clients','[data-action="new-client"]'],
    ['Plan appointments','Click “+ New appointment”. Choose a project, location and time. No invitation is sent.','meetings','[data-action="new-meeting"]'],
    ['Plan deliverables','Click “+ New milestone”. Choose a project, target date and status.','milestones','[data-action="new-milestone"]'],
    ['Log sample work','Click “+ Log time”. Choose a project/date and enter minutes.','time','[data-action="new-time"]'],
    ['Review invoice drafts','Click “+ Create draft”. Select a project with unbilled time; nothing is sent or charged.','invoices','[data-action="new-invoice"]'],
    ['Explore reports','Choose a report, set inclusive dates and filters, then click Apply filters before Download CSV or Print / Save as PDF. Next never downloads anything.','reports','#rk-kind']
  ]};
  // Non-modal coachmark: routes are selected, but the guide never activates a record action.
  function makeSpotlight(doc,win,dialog){
    let token=0,target=null,marker=null,active=false;
    const real=typeof dialog.show==='function'&&typeof doc.querySelectorAll==='function';
    function clear(){token++;target?.classList?.remove('guide-spotlight-target');target=null;marker?.remove();marker=null;dialog.classList?.remove('guide-panel-upper');}
    function visible(n){return n&&n.isConnected&&!n.closest('[hidden]')&&n.getClientRects().length>0;}
    function position(){
      if(!target||!visible(target)||!marker)return;
      const rect=target.getBoundingClientRect(), vh=win.innerHeight,vw=win.innerWidth;
      // Put instructions on the opposite half from target, so users can click it.
      dialog.classList.toggle('guide-panel-upper',rect.top+rect.height/2>vh*.56);
      marker.style.top=Math.max(4,Math.min(vh-35,rect.top-35))+'px';
      marker.style.left=Math.max(6,Math.min(vw-112,rect.left+Math.min(rect.width/2,45)-35))+'px';
      marker.hidden=rect.bottom<0||rect.top>vh||rect.right<0||rect.left>vw;
    }
    function spotlight(route,selector,focus=false){
      clear();if(!real)return;
      const seq=token;
      if(win.location.hash!=='#'+route)win.location.hash='#'+route;
      let attempts=0;
      const seek=()=>{
        if(seq!==token||!dialog.open)return;
        let hit=Array.from(doc.querySelectorAll(selector)).find(visible);
        if(!hit){if(attempts++<14)win.setTimeout(seek,65);return;}
        target=hit;target.classList.add('guide-spotlight-target');
        marker=doc.createElement('span');marker.className='guide-click-marker';marker.setAttribute('aria-hidden','true');marker.textContent='Click here ↓';doc.body.append(marker);
        try{target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})}catch{target.scrollIntoView()}
        position();if(focus)target.focus({preventScroll:true});
      };
      win.setTimeout(seek,50);
    }
    if(real){
      win.addEventListener('resize',position);win.addEventListener('scroll',position,true);
      doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open&&!doc.querySelector('dialog[open]:not(.guided-tour-panel)'))dialog.close()});
    }
    return {real,spotlight,clear,show(){if(real){dialog.classList.add('guided-tour-panel');dialog.show()}else dialog.showModal();}};
  }

  const init=(doc,win)=>{
    const $=id=>doc.getElementById(id),dialog=$('tour-dialog'),opener=$('tour-open');
    if(!dialog||!opener)return;
    const spot=makeSpotlight(doc,win,dialog);
    let current=0,returnTo=null,leavingFor=null;
    const seen=()=>{try{return win.localStorage.getItem(config.key)==='seen'}catch{return false}};
    const remember=()=>{try{win.localStorage.setItem(config.key,'seen')}catch{/* storage disabled */}};
    function render(){
      const step=config.steps[current];
      $('tour-progress').textContent='Step '+(current+1)+' of '+config.steps.length;
      $('tour-heading').textContent=step[0];$('tour-description').textContent=step[1];
      $('tour-back').disabled=current===0;
      $('tour-next').textContent=current===config.steps.length-1?'Finish walkthrough':'Next →';
      if(spot.real){$('tour-explore').textContent='Show me where to click';spot.spotlight(step[2],step[3]);}
      $('tour-heading').focus();
    }
    function open(){
      if(dialog.open)return;
      current=0;returnTo=doc.activeElement;leavingFor=null;
      spot.show();render();
    }
    function finish(){spot.clear();remember();if(dialog.open)dialog.close()}
    opener.addEventListener('click',open);
    $('tour-back').addEventListener('click',()=>{if(current>0){current--;render()}});
    $('tour-next').addEventListener('click',()=>{if(current===config.steps.length-1)finish();else{current++;render()}});
    $('tour-skip').addEventListener('click',finish);$('tour-close').addEventListener('click',finish);
    $('tour-explore').addEventListener('click',()=>{const step=config.steps[current];if(spot.real){spot.spotlight(step[2],step[3],true);return;}leavingFor=step[2];finish()});
    dialog.addEventListener('cancel',event=>{event.preventDefault();finish()});
    dialog.addEventListener('close',()=>{
      spot.clear();remember();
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
