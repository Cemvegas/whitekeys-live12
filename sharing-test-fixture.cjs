// Live boundary substitute exercises production scripts, not actual Live persistence.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const patch=JSON.parse(fs.readFileSync('WhiteKeys Live 12.maxpat','utf8')).patcher;
const marker=patch.boxes.find(b=>b.box.id==='enrollment').box;
const markerAutomatable=marker.parameter_enable===1&&marker.saved_attribute_attributes.valueof.parameter_invisible===0;
// Only the native properties used by production discovery are simulated.
// Observed names are literals; patch metadata decides whether enrollment is exposed.
function createNativeGraph(){
 const nodes={1:{tracks:['id',10],return_tracks:[]},10:{name:['Piano'],canonical_parent:['id',1],devices:[]},20:{name:['Master'],canonical_parent:['id',1],devices:[]},99:{}};
 function append(parent,property,id){(nodes[parent][property]||(nodes[parent][property]=[])).push('id',id);}
 function container(id,name,parent,property){nodes[id]={name:[name],canonical_parent:['id',parent],devices:[]};append(parent,property,id);}
 function rack(id,parent){nodes[id]={name:['Rack'],canonical_parent:['id',parent],parameters:[],can_have_chains:[1],chains:[]};append(parent,'devices',id);}
 function enroll(id,{parent=nodes[1].tracks[1],markerName='WK enrollment',enrollmentReady=true}={}){
  nodes[id]={name:['WhiteKeys'],parameters:markerAutomatable&&enrollmentReady?['id',id+1000]:[],canonical_parent:['id',parent],can_have_chains:[0]};
  nodes[id+1000]={name:[markerName]};append(parent,'devices',id);
 }
 function remove(id){for(const node of Object.values(nodes))if(node.devices){const index=node.devices.indexOf(id);if(index>=0)node.devices.splice(index-1,2);}delete nodes[id];delete nodes[id+1000];}
 function liveAPI(runtime,options={},observe=()=>{}){
  return function LiveAPI(cb,path){
   this.id=path==='this_device'?runtime:path==='live_set'?1:path==='live_set master_track mixer_device volume'?99:path==='live_set master_track'?20:Number(path.replace('id ',''));
   this.path='live_set';observe('construct',this);
   this.get=property=>{
    if(options.censusError&&this.id===1)throw new Error('Native discovery pending');
    if(this.id===1&&(property==='name'||property==='canonical_parent'))throw new Error('Song has no '+property);
    observe('get',this,property);return (nodes[this.id]||{})[property]||[];
   };
  };
 }
 function enrollment(id,ready){nodes[id].parameters=markerAutomatable&&ready?['id',id+1000]:[];}
 return {nodes,container,rack,enroll,enrollment,remove,liveAPI};
}
let graph=createNativeGraph(),bus={},counter=0;const devices=[];
// Simulate Max's named receive and its wired prepend, including sender loopback.
// Delivery here is synchronous and does not measure inter-device latency in Live.
function messnamed(name,...message){
 const receiver=patch.boxes.find(b=>b.box.text==='receive '+name)?.box;
 if(!receiver)return;
 function target(id){
  const cord=patch.lines.find(({patchline:l})=>l.source[0]===id&&l.source[1]===0&&l.destination[1]===0);
  return patch.boxes.find(b=>b.box.id===cord?.patchline.destination[0])?.box;
 }
 const prepend=target(receiver.id);
 if(!prepend?.text.startsWith('prepend ')||target(prepend.id)?.text!=='js whitekeys-sharing.js')return;
 const command=prepend.text.slice('prepend '.length);
 for(const d of devices)d.transport[command](...message);
}
function make(runtime,record,options={}){graph.enroll(runtime,options);const ui={},out=[],bytes=[],timers=[];let transport,persisted=Array.from(record);
 const patcher={getnamed:n=>({message:(...a)=>{(ui[n]||(ui[n]=[])).push(a)}})};
 function deliver(target,a){
  if(Array.isArray(a[0]))a=a[0];
  target[a[0]](...a.slice(1));
 }
 function Task(callback){
  this.schedule=delay=>{this.delay=delay;timers.push(this);};
  this.cancel=()=>{this.cancelled=true;};
  this.run=()=>{if(!this.cancelled)callback();};
 }
 const midi={arrayfromargs:a=>Array.from(a),Task,outlet:(p,...a)=>{
  if(p===0)bytes.push(...a);else deliver(keyboard,a);
 }};
 const state={arrayfromargs:a=>Array.from(a),patcher,notifyclients(){
  persisted=Array.from(state.getvalueof());options.onSave?.();
 },outlet:(p,...a)=>{
  if(p===0)deliver(midi,a);
  if(p===1)deliver(keyboard,a);
  if(p===2){out.push(a);options.onOutput?.(a[0]);if(transport)deliver(transport,a);}
 }};
 const keyboard={patcher,box:{rect:[0,0,332,62]},mgraphics:{init(){},redraw(){}},outlet:(p,...a)=>deliver(state,a)};
 for(const [name,script] of Object.entries({midi,state,keyboard})){
  vm.createContext(script);vm.runInContext(fs.readFileSync('whitekeys-'+name+'.js','utf8'),script);
 }
 keyboard.init();state.setvalueof(...record);
 const LiveAPI=graph.liveAPI(runtime,options,options.observe);
 const model={message(cmd,...a){options.onMessage?.(cmd,...a);state[cmd](...a);}};
 const anchor={message:(cmd,id)=>{if(cmd==='getid'&&!options.deferAnchor)transport.nativeanchor('id',options.anchor??99)}};
 transport={Global:function(){return bus;},Date:class extends Date {getTime(){return 1000+counter++}},arrayfromargs:a=>Array.from(a),post:()=>{},outlet:()=>{},Task:function(callback){transport.pollOnce=callback;this.cancel=()=>{};this.schedule=()=>{};this.repeat=()=>{}},LiveAPI,patcher:{getnamed:n=>n==='song_anchor'?anchor:model}};
 transport.messnamed=options.deliverNamed?(...a)=>options.deliverNamed(()=>messnamed(...a)):messnamed;
 vm.createContext(transport);vm.runInContext(fs.readFileSync('whitekeys-sharing.js','utf8'),transport);transport.sharingstate(JSON.stringify({record:Array.from(state.getvalueof()),valid:1}));
// Simulate the existing pattr @bindto model client: capture only on notification.
 // The initial blob is the previously saved input; this does not model Max disk storage.
 const d={state,transport,ui,out,bytes,midi,keyboard,timers,saved(){return persisted.slice();},note(){bytes.length=0;midi.note(144,60,90);midi.note(128,60,23);return bytes.slice()}};devices.push(d);return d;
}
// Direct ticks force discovery. Scheduled polls run the adapter's Max Task callback.
function run(n=5){for(let i=0;i<n;i++)for(const d of devices)d.transport.tick()}
function pollScheduled(rounds=5){
 for(let i=0;i<rounds;i++)for(const d of devices)d.transport.pollOnce();
}
function menuItems(d){let a=[];for(const m of d.ui.conflict_menu||[]){if(m[0]==='clear')a=[];if(m[0]==='append')a.push(m[1]);}return a.slice(1)}
function last(ui,name){return (ui[name]||[]).filter(a=>a[0]==='set').at(-1)?.[1]}
const record=(id,host,root=0)=>[4,id,'set-A','Local',host,'','','',root,2741,'Major',0];

function reset(){graph=createNativeGraph();bus={};devices.length=0;}
function reorder(order){graph.nodes[10].devices=order.flatMap(id=>['id',Number(id)]);}
// #24 benchmark: 32 ordinary tracks, each with four parameterless non-Rack devices.
// Count at the native and model boundaries, including the Host's own model.
function setupLargeSet(deviceCount=8){
 reset();
 graph.nodes[1].tracks=[];
 const counters={gets:0,scans:0,snapshots:0,notifications:0,sharingstate:0,saves:0};
 function observe(event,handle,property){
  if(event==='get'){counters.gets++;if(property==='tracks')counters.scans++;}
 }
 function onMessage(cmd){if(cmd==='sharingsnapshot')counters.snapshots++;}
 function onOutput(cmd){if(cmd==='sharingstate')counters.sharingstate++;}
 function onSave(){counters.saves++;}
 function deliverNamed(send){counters.notifications++;send();}
 for(let i=0;i<32;i++){
  const parent=100+i;
  graph.container(parent,'Track '+(i+1),1,'tracks');
  for(let j=0;j<4;j++){
   const id=300+4*i+j;
   graph.nodes[parent].devices.push('id',id);
   graph.nodes[id]={name:['Instrument'],canonical_parent:['id',parent],parameters:[],can_have_chains:[0]};
  }
  if(i<deviceCount){
   const saved=i===0?record('large-host',1,7):[4,'large-follow-'+i,'set-A','WhiteKeys',0,'set-A','large-host','Track 1',0,2741,'Major',0];
   make(500+i,saved,{parent,observe,onMessage,onOutput,onSave,deliverNamed});
  }
 }
 for(const d of devices)d.transport.init();
 return {devices,counters,poll:pollScheduled};
}
module.exports={setupLargeSet,createNativeGraph,nativeGraph:()=>graph,reorder,make,run,pollScheduled,menuItems,last,record,reset,devices,remove(runtime){graph.remove(Number(runtime));const index=devices.findIndex(d=>String(d.transport.runtime)===String(runtime));if(index>=0)devices.splice(index,1);}};
