// Native allocation pressure at the actual adapter init -> scheduled tick seam.
// Real Live's captured main-thread profile identified LiveAPI constructor pressure.
// This fixture counts the calls; it does not simulate native elapsed time or a Live acceptance.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nativeHandles=[];
let constructors=0,gets=0,parameterNameQueries=0,uiMessages=0,table='',scheduled;
const {createNativeGraph}=require('./sharing-test-fixture.cjs');
const native=createNativeGraph();native.enroll(100,{markerName:'WhiteKeys sharing enrollment'});const graph=native.nodes;
const LiveAPI=native.liveAPI(100,{},(event,handle,property)=>{
 if(event==='construct'){constructors++;nativeHandles.push(handle);}
 else {gets++;if(property==='name'&&handle.id>=1000)parameterNameQueries++;}
});
let context;const record=[4,'one','set-A','Local',0,'','','',0,2741,'Major',0];
const model={message(cmd,...a){uiMessages++;if(cmd==='sharingcontext')context.sharingstate(JSON.stringify({record,valid:1}));}};
context={arrayfromargs:a=>Array.from(a),Global:function(){Object.defineProperty(this,'data',{get:()=>table,set:v=>table=v})},LiveAPI,Task:function(callback){scheduled=callback;this.cancel=()=>{};this.schedule=()=>{};this.repeat=()=>{}},post:()=>{},outlet:()=>{},patcher:{getnamed:n=>n==='song_anchor'?{message(cmd){if(cmd==='getid')context.nativeanchor('id',99)}}:model}};
vm.createContext(context);vm.runInContext(fs.readFileSync('whitekeys-sharing.js','utf8'),context);context.sharingstate(JSON.stringify({record,valid:1}));context.init();scheduled();
const idleGets=gets;
const initial=constructors,initialNames=parameterNameQueries,initialMessages=uiMessages;const started=performance.now();for(let i=0;i<20;i++)scheduled();const warm=constructors-initial;
console.log(JSON.stringify({scenario:'one idle WhiteKeys, 20 scheduled polls',initialNativeObjects:initial,additionalNativeObjects:warm,repeatedParameterNames:parameterNameQueries-initialNames,nativeQueries:gets,unchangedModelMessages:uiMessages-initialMessages,fixtureMilliseconds:Math.round(performance.now()-started)}));
assert.ok(gets-idleGets<30,'20 idle polls must perform at most one full discovery pass');
assert.equal(warm,0,'Idle polling must not keep allocating native LiveAPI objects on Live’s main thread');
assert.equal(parameterNameQueries-initialNames,0,'Unchanged enrollment parameters must not be read again on every poll');
assert.equal(uiMessages-initialMessages,0,'Unchanged discovery must not continuously repaint the model/panel');
console.log('Idle native allocation/enrollment/panel regression passed');
// A larger Set stabilizes after discovery too; parameter count must not multiply
// native construction or unchanged UI work on subsequent scheduled polls.
graph[10].devices.push('id',200);graph[200]={name:['Instrument'],canonical_parent:['id',10],parameters:[],can_have_chains:[0]};
for(let i=0;i<64;i++){graph[200].parameters.push('id',2000+i);graph[2000+i]={name:['Parameter '+i]};}
for(let i=0;i<20;i++)scheduled();const expanded=constructors,expandedNames=parameterNameQueries,expandedMessages=uiMessages;
for(let i=0;i<20;i++)scheduled();assert.equal(constructors-expanded,0);assert.equal(parameterNameQueries-expandedNames,0);assert.equal(uiMessages-expandedMessages,0);
console.log('64-parameter Set: zero additional native objects/name reads/unchanged panel messages passed');
const removed=nativeHandles.filter(h=>h.id===200||(h.id>=2000&&h.id<2064));assert.equal(removed.length,65);graph[10].devices=['id',100];for(let i=0;i<20;i++)scheduled();assert.ok(removed.every(h=>h.id===0),'Removed native associations must be detached');
console.log('Removed device and all 64 parameter handles released passed');
context.dispose();const beforeReinit=constructors;context.init();assert.ok(constructors>beforeReinit,'Reinitialization must obtain fresh native handles');
console.log('Fresh native handles on device reinitialization passed');

// Count work across the complete Set, then repeat over several discovery cycles.
{
 const {devices,counters,poll}=require('./sharing-test-fixture.cjs').setupLargeSet();
 poll(40);
 for(const rounds of [20,200]){
  const before={...counters};
  poll(rounds);
  const scans=counters.scans-before.scans,gets=counters.gets-before.gets;
  console.log(JSON.stringify({scenario:'32 tracks, four extra devices each, Host + seven Followers',rounds,scans,gets}));
  assert.ok(scans>0&&scans<8*rounds/20,'Continue native discovery with fewer full Set scans');
  assert.ok(gets<2488*rounds/20,'Reduce total native reads for the same Set');
  for(const d of devices)assert.deepEqual(d.note(),[144,67,90,128,67,23]);
 }
}

// A successful native enrollment can precede restoration of the Set anchor.
{
 const {make,last,reset}=require('./sharing-test-fixture.cjs');
 reset();
 const follower=make(810,[4,'late-follow','set-A','WhiteKeys',0,'set-A','late-host','Piano',2,2741,'Major',0]);
 follower.transport.init();
 for(let i=0;i<40;i++)follower.transport.pollOnce();
 const host=make(811,[4,'late-host','set-A','Local',1,'','','',7,2741,'Major',0],{deferAnchor:true});
 host.transport.init();
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
 host.transport.nativeanchor('id',99);
 host.transport.pollOnce();
 follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'A late Host registers on its first ready poll');
}

// A device may disappear without dispose(), just after a native pass.
// Start the Follower one poll later and let it run first on each round.
{
 const {make,last,reset,remove,record}=require('./sharing-test-fixture.cjs');
 reset();
 const host=make(820,record('gone-host',1,7));
 const follower=make(821,[4,'gone-follow','set-A','WhiteKeys',0,'set-A','gone-host','Piano',2,2741,'Major',0]);
 host.transport.init();
 host.transport.pollOnce();
 follower.transport.init();
 for(let i=0;i<19;i++){follower.transport.pollOnce();host.transport.pollOnce();}
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 remove(820);
 for(let i=0;i<20;i++)follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host','Detect removal within one discovery period');
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
}

// After an interrupted walk the next healthy adapter must check native
// membership again before using the old directory for a new registration.
{
 const {make,last,reset,record,nativeGraph}=require('./sharing-test-fixture.cjs');
 reset();
 const failure={censusError:false};
 const host=make(830,record('retry-host',1,7),failure);
 const follower=make(831,[4,'retry-follow','set-A','WhiteKeys',0,'set-A','retry-host','Piano',2,2741,'Major',0]);
 host.transport.init();follower.transport.init();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 nativeGraph().enroll(832);
 failure.censusError=true;
 host.transport.tick();
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host','A pending enrollment must hold the registration barrier closed');
 nativeGraph().remove(832);
 failure.censusError=false;
 for(let i=0;i<20;i++){host.transport.pollOnce();follower.transport.pollOnce();}
 assert.match(last(follower.ui,'source_status'),/Following/);
}
