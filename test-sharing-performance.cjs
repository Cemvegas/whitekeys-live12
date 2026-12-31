// Native allocation pressure at the actual adapter init -> scheduled tick seam.
// Real Live's captured main-thread profile identified LiveAPI constructor pressure.
// This fixture counts the calls; it does not simulate native elapsed time or a Live acceptance.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nativeHandles=[];
let constructors=0,gets=0,parameterNameQueries=0,uiMessages=0,table='',scheduled;
const {createNativeGraph,setupLargeSet}=require('./sharing-test-fixture.cjs');

// Observe every adapter -> model delivery, even a snapshot the model would reject.
for(const count of [8,4,2,1]){
 const {devices,counters,poll}=setupLargeSet(count);
 poll(40);
 for(const d of devices)assert.deepStrictEqual(d.note(),[144,67,90,128,67,23]);
 const before=counters.snapshots;
 poll(20);
 const repeated=counters.snapshots-before;
 console.log(JSON.stringify({scenario:'32 tracks, 20 idle polls after 40 warm-up polls',devices:count,unchangedSnapshots:repeated}));
 assert.strictEqual(repeated,0,'An unchanged Host must not repeat the Sounding Scale to any model');
 assert.strictEqual(before,count-1,'First connection must deliver one snapshot to each Follower');
}

// The same Host and revision must be delivered again after Local editing.
// Keep the messages themselves so a delayed old publication can be replayed after handoff.
{
 const {make,record,run,reset,last}=require('./sharing-test-fixture.cjs');
 reset();
 const snapshots=[];
 const host=make(3000,record('piano',1,7));
 const bass=make(3001,record('bass',0),{onMessage(cmd,json){if(cmd==='sharingsnapshot')snapshots.push(json);}});
 function assertPlaying(d,scale,pitch){
  assert.deepStrictEqual(Array.from(d.state.getvalueof()).slice(8,11),scale);
  assert.deepStrictEqual(d.note(),[144,pitch,90,128,pitch,23]);
 }
 host.state.toggle(8); // G major plus G-sharp.
 host.transport.init();bass.transport.init();run();
 assert.strictEqual(snapshots.length,0,'Local receives no Host snapshots');
 bass.state.sourceselect(2);run();
 assertPlaying(bass,[7,2743,'Custom'],67);
 assert.strictEqual(snapshots.length,1);

 const late=make(3002,record('late',0));
 late.state.sourceselect(2);late.transport.init();run();
 assertPlaying(late,[7,2743,'Custom'],67);
 bass.state.sourceselect(0);bass.state.rootselect(2);bass.state.scaleselect(0);run();
 assertPlaying(bass,[2,2741,'Major'],62);
 bass.state.sourceselect(2);run();
 assertPlaying(bass,[7,2743,'Custom'],67);
 assert.strictEqual(snapshots.length,2,'Returning from Local must recover the unchanged Host scale once');

 host.state.hostselect(0);run();
 assert.strictEqual(last(bass.ui,'source_status'),'Waiting for Host');
 assertPlaying(bass,[7,2743,'Custom'],67);
 host.state.hostselect(1);run();
 assert.match(last(bass.ui,'source_status'),/^Following /);
 assert.strictEqual(snapshots.length,3,'The same Host can return with the same scale');
 host.state.rootselect(9);run();
 assertPlaying(bass,[9,2743,'Custom'],69);
 assertPlaying(late,[9,2743,'Custom'],69);
 assert.strictEqual(snapshots.length,4);
 const delayed=snapshots.at(-1);

 late.state.sourceselect(0);late.state.rootselect(2);late.state.hostselect(1);run();
 assert.strictEqual(bass.state.getvalueof()[6],'late');
 assertPlaying(bass,[2,2743,'Custom'],62);
 assert.strictEqual(snapshots.length,5,'A Host handoff delivers the new scale only once');
 bass.state.sharingsnapshot(delayed);
 assertPlaying(bass,[2,2743,'Custom'],62);
 host.state.rootselect(11);run();
 assertPlaying(bass,[2,2743,'Custom'],62);
 assert.strictEqual(snapshots.length,5,'The former Host cannot publish after handoff');
 console.log('First and late Follow, Local return, reactivation and delayed Host handoff passed');
}

// An invalid Follower copy keeps identity assignment blocked until restore completes.
{
 const {make,record,run,reset,last}=require('./sharing-test-fixture.cjs');
 reset();
 let deliveries=0;
 const host=make(3100,record('host',1,7));
 const bass=make(3101,record('bass',0),{onMessage(cmd){if(cmd==='sharingsnapshot')deliveries++;}});
 host.transport.init();bass.transport.init();bass.state.sourceselect(2);run();
 const saved=Array.from(bass.state.getvalueof());
 const copy=make(3102,saved);
 copy.state.setvalueof(4,'broken');copy.transport.init();run();
 host.state.rootselect(9);run();
 assert.strictEqual(last(bass.ui,'source_status'),'Identity conflict');
 assert.deepStrictEqual(bass.note(),[144,67,90,128,67,23]);
 assert.strictEqual(deliveries,1,'A blocked Follower must receive no snapshots');
 copy.state.setvalueof(...saved);run(15);
 assert.match(last(bass.ui,'source_status'),/^Following /);
 assert.deepStrictEqual(bass.note(),[144,69,90,128,69,23]);
 assert.strictEqual(deliveries,2,'The unblocked Follower must receive the latest scale once');
 console.log('Blocked Follower keeps its last scale and recovers after identity resolution');
}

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
