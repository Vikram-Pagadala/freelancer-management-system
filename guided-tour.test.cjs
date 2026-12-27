const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const isFieldwork=fs.existsSync(path.join(__dirname,'tour.js'));
const source=fs.readFileSync(path.join(__dirname,isFieldwork?'tour.js':'guide.js'),'utf8');
function boot(){
 const map=new Map(),queried=[],selected=[],saved=new Map();let timerCount=0;
 function node(id){if(!map.has(id)){const classes=new Set();const n={id,visible:true,open:false,hidden:false,isConnected:true,handlers:{},style:{},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle(c,v){if(v)classes.add(c);else classes.delete(c)},contains:c=>classes.has(c)},addEventListener(t,f){this.handlers[t]=f},click(){this.clicks=(this.clicks||0)+1;this.handlers.click?.()},show(){this.open=true},showModal(){throw Error('Expected non-modal coachmark')},close(){this.open=false;this.handlers.close?.()},focus(){this.focused=true;doc.activeElement=this},scrollIntoView(){this.scrolled=true},closest(){return null},getClientRects(){return [1]},getBoundingClientRect(){return {top:200,left:100,bottom:244,right:245,width:145,height:44}},setAttribute(){},append(child){selected.push(child)},remove(){this.removed=true}};map.set(id,n)}return map.get(id)}
 const doc={getElementById:node,activeElement:null,querySelectorAll(q){queried.push(q);return [node(q)]},querySelector(){return null},createElement(){return node('marker-'+selected.length)},addEventListener(){},readyState:'complete'};
 doc.body=node('body');doc.activeElement=doc.body;
 const win={location:{hash:''},innerHeight:800,innerWidth:390,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},addEventListener(){},setTimeout(fn){timerCount++;fn()}};
 if(isFieldwork){const module={exports:{}};vm.runInNewContext(source,{module});module.exports.init(doc,win)}else vm.runInNewContext(source,{document:doc,window:win});
 return {doc,win,node,queried,saved,selected};
}
test('actual non-modal coachmark routes, highlights, scrolls, focuses without clicking and clears on skip',()=>{
 const b=boot(),prefix=isFieldwork?'tour':'workspace-guide',id=s=>b.node(prefix+'-'+s),dialog=b.node(isFieldwork?'tour-dialog':'workspace-guide');
 assert.equal(dialog.open,true);assert.ok(dialog.classList.contains('guided-tour-panel'));
 if(!isFieldwork)id('next').click();
 let route1=isFieldwork?'#dashboard':'#overview',selector1=isFieldwork?'[data-action="new-project"]':'#as-of';
 assert.equal(b.win.location.hash,route1);assert.ok(b.queried.includes(selector1));assert.ok(b.node(selector1).scrolled);assert.ok(b.node(selector1).classList.contains('guide-spotlight-target'));assert.equal(b.selected.at(-1).textContent,'Click here ↓');
 id('next').click();let route2=isFieldwork?'#clients':'#create',selector2=isFieldwork?'[data-action="new-client"]':'#contractor';
 assert.equal(b.win.location.hash,route2);assert.ok(b.node(selector2).classList.contains('guide-spotlight-target'));assert.equal(b.node(selector1).classList.contains('guide-spotlight-target'),false);
 id('explore').click();assert.equal(dialog.open,true);assert.ok(b.node(selector2).focused);assert.equal(b.node(selector2).clicks,undefined);
 id('back').click();assert.equal(b.win.location.hash,route1);id('skip').click();assert.equal(dialog.open,false);assert.equal(b.node(selector1).classList.contains('guide-spotlight-target'),false);assert.equal(b.saved.size,1);
});
