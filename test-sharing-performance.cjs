// Native allocation pressure at the actual adapter init -> scheduled tick seam.
// Real Live's captured main-thread profile identified LiveAPI constructor pressure.
// This fixture counts the calls; it does not simulate native elapsed time or a Live acceptance.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nativeHandles=[];
let constructors=0,gets=0,parameterNameQueries=0,uiMessages=0,table='',scheduled;
const {createNativeGraph,setupLargeSet,last}=require('./sharing-test-fixture.cjs');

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

// #33: same 32 tracks and scheduled polls, with or without keyboard activity.
{
 function feed(d,...bytes){for(const byte of bytes)d.midi.msg_int(byte);}
 function play(d,round){
  const [input,pitch]=round%2?[76,83]:[64,71]; // E maps to B in G Major.
  for(const edit of [0,1]){
   d.keyboard.viewselect(edit);
   if(!edit){
    feed(d,145,input,90);
    assert.match(last(d.ui,'key_status'),/^Key E → B/);
    feed(d,145,61,82,129,61,20,129,input,23);
   }
   d.keyboard.onclick(119,53,1,0,0,0,edit,0); // Play E or Option-click E in Edit.
   assert.strictEqual(d.timers.length,1);
   const {delay,run}=d.timers.shift();
   assert.strictEqual(delay,240);
   run();
  }
  assert.deepStrictEqual(d.bytes.splice(0),[
   145,pitch,90,145,61,82,129,61,20,129,pitch,23,
   144,pitch,96,128,pitch,0,144,64,96,128,64,0
  ]);
 }
 function measure(active){
  const {devices,counters,poll}=setupLargeSet(8);
  poll(40);
  const before={...counters};
  for(let round=0;round<20;round++){
   if(active)for(const d of devices)play(d,round);
   poll(1);
  }
  const delta=Object.fromEntries(Object.keys(before).map(k=>[k,counters[k]-before[k]]));
  return {devices,counters,delta};
 }
 const idle=measure(false).delta;
 const {devices:[host,...followers],counters,delta:active}=measure(true);
 console.log(JSON.stringify({scenario:'32 tracks, Host + seven Followers, 40 warm-up and 20 measured polls',idle,active}));
 assert.strictEqual(idle.scans,1);
 assert.ok(idle.gets<=339,'Do not exceed the #28 LiveAPI read count');
 assert.deepStrictEqual(active,idle);
 assert.deepStrictEqual([active.snapshots,active.notifications,active.sharingstate,active.saves],[0,0,0,0]);

 // A real change must still reach every Follower before another scheduled poll.
 const before={...counters};
 for(const d of followers)feed(d,147,60,88);
 host.state.rootselect(9);
 for(const d of followers){
  feed(d,147,60,92,131,60,32,131,60,29);
  assert.deepStrictEqual(d.bytes,[147,67,88,147,69,92,131,67,32,131,69,29]);
 }
 assert.strictEqual(counters.notifications-before.notifications,1);
 assert.strictEqual(counters.snapshots-before.snapshots,7);
 assert.ok(counters.sharingstate>before.sharingstate&&counters.saves>before.saves);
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

// Handoff and deactivation can both happen before the previous Host's next
// poll. Its old publication must no longer be eligible in either delivery path.
{
 const {make,record,run,reset,last}=require('./sharing-test-fixture.cjs');
 reset();
 const delayed=[];
 const host=make(500,record('A',1,7),{deliverNamed:send=>delayed.push(send)});
 const follower=make(501,[4,'B','set-A','WhiteKeys',0,'set-A','A','Piano',2,2741,'Major',0]);
 const next=make(502,record('C',0,2));
 for(const d of [host,follower,next])d.transport.init();
 run();
 host.state.rootselect(9);
 next.state.hostselect(1);
 next.state.hostselect(0);
 follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'Polling must not revive the former Host');
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
 delayed.pop()();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 next.state.hostselect(1);
 follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,62,90,128,62,23],'The accepted Host can play before the old Host polls');
}

function ignoresClick(d,control){return d.ui[control].filter(a=>a[0]==='ignoreclick').at(-1)?.[1];}

// A copy can finish its assignment before the incumbent acknowledges it.
// No Follower in that transaction is connected during the intervening polls.
{
 const {make,record,run,reset,last,devices}=require('./sharing-test-fixture.cjs');
 reset();
 const host=make(100,record('host',1,7));
 const follower=make(101,[4,'follower','set-A','WhiteKeys',0,'set-A','host','Piano',2,2741,'Major',0]);
 host.transport.init();follower.transport.init();run();
 let session;
 const copy=make(102,Array.from(follower.state.getvalueof()),{
  onMessage(cmd,set,token){if(cmd==='sharingcontext')session=token;}
 });
 copy.transport.init();
 host.state.rootselect(9);
 for(const d of devices)d.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Identity conflict');
 assert.deepEqual(copy.note(),[144,67,90,128,67,23],'An unacknowledged copy retains the last Sounding Scale');
 assert.doesNotMatch(last(copy.ui,'source_status'),/^Following /);
 assert.equal(ignoresClick(copy,'host_toggle'),1);
 copy.state.hostselect(1);
 assert.equal(copy.state.getvalueof()[3],'WhiteKeys','A pending copy cannot leave Follow by claiming Host');
 // A queued request can reach the adapter even while the button is locked.
 assert.ok(session);
 copy.transport.sharinghost(session,1,1);
 host.state.rootselect(11);
 for(const d of [follower,copy])assert.deepEqual(d.note(),[144,67,90,128,67,23]);
 for(const d of devices)d.transport.pollOnce();
 for(const d of [follower,copy]){
  assert.match(last(d.ui,'source_status'),/^Following /);
  assert.deepEqual(d.note(),[144,71,90,128,71,23]);
  assert.equal(d.saved()[12],undefined);
  assert.equal(ignoresClick(d,'host_toggle'),0);
 }
 assert.equal(last(host.ui,'host_toggle'),1);
 copy.state.hostselect(1);
 for(const d of devices)d.transport.pollOnce();
 assert.equal(last(copy.ui,'host_toggle'),1,'An acknowledged copy can take over');
}

// Switching the incumbent to Follow would contradict its Host assignment.
{
 const {make,record,run,reset,last,devices}=require('./sharing-test-fixture.cjs');
 reset();
 const host=make(100,record('host',1,7));
 const follower=make(101,[4,'follower','set-A','WhiteKeys',0,'set-A','host','Piano',2,2741,'Major',0]);
 host.transport.init();follower.transport.init();run();
 const copy=make(102,Array.from(host.state.getvalueof()));
 copy.transport.init();host.transport.pollOnce();
 host.state.sourceselect(2);
 assert.equal(host.state.getvalueof()[3],'Local','A pending Host must retain its source until assignment completes');
 assert.equal(ignoresClick(host,'source_menu'),1);
 for(let i=0;i<60;i++)for(const d of devices)d.transport.pollOnce();
 assert.equal(last(host.ui,'host_toggle'),1);
 assert.match(last(follower.ui,'source_status'),/^Following /);
 assert.equal(copy.state.getvalueof()[4],0);
 for(const d of [host,copy]){
  assert.equal(d.saved()[12],undefined);
  assert.equal(ignoresClick(d,'source_menu'),0);
 }
 host.state.sourceselect(2);
 assert.equal(host.state.getvalueof()[3],'WhiteKeys');
}

// An independent Host may take over while a third participant still needs
// to acknowledge its identity. Do not rewrite the incumbent's assignment.
{
 const {make,record,run,reset,last,devices}=require('./sharing-test-fixture.cjs');
 reset();
 const host=make(100,record('host',1,7)),next=make(103,record('next',0,2));
 host.transport.init();next.transport.init();run();
 const first=make(101,host.saved()),second=make(102,host.saved());
 first.transport.init();second.transport.init();
 for(const d of [host,first,second,first,host])d.transport.pollOnce();
 assert.equal(ignoresClick(host,'host_toggle'),1);
 next.state.hostselect(1);
 assert.equal(last(next.ui,'host_toggle'),1);
 host.transport.pollOnce();
 for(let i=0;i<10;i++)for(const d of devices)d.transport.pollOnce();
 for(const d of [host,first,second]){
  assert.equal(d.saved()[4],0);
  assert.equal(d.saved()[12],undefined);
  assert.equal(ignoresClick(d,'host_toggle'),0,'The independent handoff must let all assignments finish');
 }
 assert.equal(last(next.ui,'host_toggle'),1);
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
function addInstrument(nodes){
 nodes[10].devices.push('id',200);
 nodes[200]={name:['Instrument'],canonical_parent:['id',10],parameters:[],can_have_chains:[0]};
 for(let i=0;i<64;i++){nodes[200].parameters.push('id',2000+i);nodes[2000+i]={name:['Parameter '+i]};}
}
addInstrument(graph);
for(let i=0;i<20;i++)scheduled();const expanded=constructors,expandedNames=parameterNameQueries,expandedMessages=uiMessages;
for(let i=0;i<20;i++)scheduled();assert.equal(constructors-expanded,0);assert.equal(parameterNameQueries-expandedNames,0);assert.equal(uiMessages-expandedMessages,0);
console.log('64-parameter Set: zero additional native objects/name reads/unchanged panel messages passed');
const removed=nativeHandles.filter(h=>h.id===200||(h.id>=2000&&h.id<2064));assert.equal(removed.length,65);graph[10].devices=['id',100];for(let i=0;i<20;i++)scheduled();assert.ok(removed.every(h=>h.id===0),'Removed native associations must be detached');
console.log('Removed device and all 64 parameter handles released passed');
context.dispose();const beforeReinit=constructors;context.init();assert.ok(constructors>beforeReinit,'Reinitialization must obtain fresh native handles');
console.log('Fresh native handles on device reinitialization passed');

// Either device can run the next scheduled discovery. Adopting a peer's
// result must preserve the local handles needed when this device scans again.
{
 const {make,record,reset,nativeGraph}=require('./sharing-test-fixture.cjs');
 reset();
 const handles=[],scanners=new Set();
 let names=0;
 function observe(runtime){
  return (event,handle,property)=>{
   if(event==='construct')handles.push(handle);
   if(property==='name'&&handle.id>=1000)names++;
   if(property==='tracks')scanners.add(runtime);
  };
 }
 const order=[make(100,record('piano',1,7),{observe:observe(100)}),
              make(101,record('bass',0),{observe:observe(101)})];
 const {nodes}=nativeGraph();
 addInstrument(nodes);
 function poll(rounds){for(let i=0;i<rounds;i++)for(const d of order)d.transport.pollOnce();}
 for(const d of order)d.transport.init();
 const initial=handles.length,initialNames=names;
 scanners.clear();
 for(let period=0;period<7;period++){poll(19);order.reverse();}
 assert.equal(scanners.size,2,'Both adapters must run a scheduled native discovery');
 console.log(JSON.stringify({scenario:'Two rotating scanners, seven 19-poll periods',additionalNativeObjects:handles.length-initial,repeatedParameterNames:names-initialNames}));
 assert.deepStrictEqual([handles.length-initial,names-initialNames],[0,0],
  'Rotating discovery must not reconstruct handles or reread stable parameter names');
 // Keep one scanner first from now on. The other still owns native handles.
 const removedParam=handles.filter(h=>h.id===2063);
 const remaining=handles.filter(h=>h.id===200||(h.id>=2000&&h.id<2063));
 assert.equal(removedParam.length,2);
 assert.equal(remaining.length,128);
 nodes[200].parameters.splice(-2);
 poll(20);
 assert.ok(removedParam.every(h=>h.id===0),'Both adapters release the removed parameter');
 assert.ok(remaining.every(h=>h.id!==0),'A parameter change preserves all remaining handles');
 nodes[10].devices.splice(-2);
 poll(20);
 assert.ok(remaining.every(h=>h.id===0),'Both adapters release the removed instrument and its parameters');
}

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
 host.state.rootselect(9);
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'A failed native walk invalidates immediate publication');
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host','A pending enrollment must hold the registration barrier closed');
 nativeGraph().remove(832);
 failure.censusError=false;
 for(let i=0;i<20;i++){host.transport.pollOnce();follower.transport.pollOnce();}
 assert.match(last(follower.ui,'source_status'),/Following/);
 assert.deepEqual(follower.note(),[144,69,90,128,69,23]);
}

// A device from a different Set counts as registered, but its native scan
// can also reveal another device whose registration is still pending.
{
 const {nativeGraph,make,last}=require('./sharing-test-fixture.cjs');
 const {devices:[host,follower],poll}=setupLargeSet(2);
 poll(40);
 nativeGraph().enroll(690);
 const foreign=make(695,[4,'alien','other-set','Local',1,'','','',2,2741,'Major',0],{anchor:88});
 foreign.transport.init();
 host.state.rootselect(9);
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'Every native scan must hold the registration barrier closed');
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
 nativeGraph().remove(690);
 poll(20);
 assert.deepEqual(follower.note(),[144,69,90,128,69,23]);
 assert.match(last(foreign.ui,'source_status'),/different Set/);
}

// A completed discovery also retires a missing Host before a Follower polls,
// even when the scanning device itself belongs to another Set.
{
 const {reset,make,record,run,remove,last}=require('./sharing-test-fixture.cjs');
 reset();
 const delayed=[];
 const host=make(500,record('host',1,7),{deliverNamed:send=>delayed.push(send)});
 const follower=make(501,[4,'follower','set-A','WhiteKeys',0,'set-A','host','Piano',2,2741,'Major',0]);
 host.transport.init();follower.transport.init();run();
 host.state.rootselect(9);
 remove(500);
 const foreign=make(502,[4,'alien','other-set','Local',1,'','','',2,2741,'Major',0],{anchor:88});
 foreign.transport.init();
 delayed.pop()();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'A removed Host cannot deliver its delayed publication');
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
}

// A new native device can be visible to an explicit Host action before its
// adapter has registered. The rejected action must not leave stale membership.
{
 const {nativeGraph,last}=require('./sharing-test-fixture.cjs');
 const {devices:[host,follower,next],poll}=setupLargeSet(3);
 poll(40);
 const native=nativeGraph();
 native.enroll(840);
 next.state.hostselect(1);
 assert.equal(next.state.getvalueof()[4],0,'A pending native registration must prevent handoff');
 host.state.rootselect(9);
 assert.deepEqual(follower.note(),[144,67,90,128,67,23],'Hold publication while the native registration is pending');
 native.remove(840);
 poll(20);
 assert.deepEqual(follower.note(),[144,69,90,128,69,23]);
 next.state.rootselect(2);next.state.hostselect(1);
 poll(3);
 assert.deepEqual(follower.note(),[144,62,90,128,62,23]);
 native.container(30,'Return A',1,'return_tracks');
 native.rack(40,30);native.container(41,'Chain',40,'chains');
 native.rack(42,41);native.container(43,'Inner chain',42,'chains');
 for(const [parent,label] of [[43,'Return A'],[20,'Master']]){
  native.remove(502);native.enroll(502,{parent});
  poll(20);
  assert.equal(last(follower.ui,'source_status'),'Following '+label);
  assert.deepEqual(follower.note(),[144,62,90,128,62,23]);
 }
}
