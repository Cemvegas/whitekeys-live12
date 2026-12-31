// Production adapter/model/MIDI through controlled native LiveAPI.
const assert=require('assert');
const {make,run,last,record,reset,devices,remove,nativeGraph}=require('./sharing-test-fixture.cjs');
reset();const discoveryHost=make(90,record('discovery-host',1,7)),discoveryFollower=make(91,record('discovery-follower',0));discoveryHost.transport.init();discoveryFollower.transport.init();run();discoveryFollower.state.sourceselect(2);run();assert.deepEqual(discoveryFollower.note(),[144,67,90,128,67,23]);console.log('Native enrollment discovery and automatic Follow MIDI passed');
reset();const ah=make(500,record('host',1,7),{deferAnchor:true}),af=make(501,[4,'follow','set-A','WhiteKeys',0,'set-A','host','Piano',0,2741,'Major',0]);ah.transport.init();af.transport.init();run();assert.deepEqual(af.note(),[144,60,90,128,60,23]);ah.transport.nativeanchor('id',99);run();assert.deepEqual(af.note(),[144,67,90,128,67,23]);const foreign=make(502,[4,'alien','other-set','Local',1,'','','',2,2741,'Major',0],{anchor:88});foreign.transport.init();run();ah.state.rootselect(9);run();assert.deepEqual(af.note(),[144,69,90,128,69,23]);assert.match(last(foreign.ui,'source_status'),/different Set/);
console.log('Deferred native anchor and foreign-device isolation without stalling independent Host passed');
reset();const foreignFirst=make(700,[4,'alien','other-set','Local',1,'','','',2,2741,'Major',0],{anchor:88}),realHost=make(701,record('real-host',1,7)),realFollow=make(702,[4,'real-follow','set-A','WhiteKeys',0,'set-A','real-host','Piano',0,2741,'Major',0]);foreignFirst.transport.init();realFollow.transport.init();realHost.transport.init();run();assert.deepEqual(realFollow.note(),[144,67,90,128,67,23]);
// AC19/20/23: explicit handoff through real production messages and MIDI.
reset();const h1=make(1100,record('host-A',0,2)),h2=make(1101,record('host-B',0,7)),auto=make(1102,record('auto',0));
for(const d of devices)d.transport.init();run();auto.state.sourceselect(2);run();assert.equal(last(auto.ui,'source_status'),'Waiting for Host');
h1.state.hostselect(1);run();assert.deepEqual(auto.note(),[144,62,90,128,62,23]);
auto.bytes.length=0;auto.midi.note(147,60,101);h2.state.hostselect(1);run();auto.midi.note(131,60,39);assert.deepEqual(auto.bytes,[147,62,101,131,62,39]);
assert.equal(h1.state.getvalueof()[4],0);assert.equal(h1.state.getvalueof()[3],'Local');assert.equal(h1.state.getvalueof()[8],2);assert.equal(last(h1.ui,'host_toggle'),0);assert.equal(last(h2.ui,'host_toggle'),1);assert.deepEqual(auto.note(),[144,67,90,128,67,23]);
h1.state.rootselect(9);run();assert.deepEqual(auto.note(),[144,67,90,128,67,23]);h2.state.hostselect(0);run();assert.equal(last(auto.ui,'source_status'),'Waiting for Host');h2.state.hostselect(1);run();assert.deepEqual(auto.note(),[144,67,90,128,67,23]);
h1.state.hostselect(1);h2.state.hostselect(1);run();assert.equal(h1.state.getvalueof()[4],0);assert.equal(h2.state.getvalueof()[4],1);
auto.state.hostselect(1);run();assert.equal(auto.state.getvalueof()[3],'Local');assert.equal(h2.state.getvalueof()[4],0);assert.equal(auto.state.getvalueof()[4],1);
console.log('Automatic Follow, explicit single Host handoff, retained scale and held MIDI passed');
// Distinct restored preferences wait for an explicit action in either discovery order.
for(const order of [[0,1],[1,0]]){
 reset();const restored=[make(1300,record('restored-A',1,2)),make(1301,record('restored-B',1,7))],rFollow=make(1302,record('waiting',0));rFollow.transport.init();for(const i of order)restored[i].transport.init();run();rFollow.state.sourceselect(2);run();assert.equal(last(rFollow.ui,'source_status'),'Host conflict');for(const h of restored)assert.equal(last(h.ui,'host_toggle'),0);restored[1].state.hostselect(1);run();assert.equal(restored[0].state.getvalueof()[4],0);assert.deepEqual(rFollow.note(),[144,67,90,128,67,23]);
}
console.log('Distinct saved Host conflict never elects by discovery order passed');
reset();const failure={censusError:false},retryHost=make(1600,record('retry-host',1,7),failure),retryFollow=make(1601,record('retry-follow',0));retryHost.transport.init();retryFollow.transport.init();run();retryFollow.state.sourceselect(2);run();failure.censusError=true;retryHost.transport.tick();failure.censusError=false;run();assert.deepEqual(retryFollow.note(),[144,67,90,128,67,23]);console.log('Transient native census failure recovers automatic Follow passed');

// Native traversal includes return, master and nested Rack chains.
for(const placement of ['return','master','rack']){
 reset();const graph=nativeGraph();
 if(placement==='return')graph.container(30,'Return A',1,'return_tracks');
 if(placement==='rack'){graph.rack(40,10);graph.container(41,'Chain',40,'chains');graph.rack(42,41);graph.container(43,'Inner chain',42,'chains');}
 const parent=placement==='return'?30:placement==='master'?20:43;
 const nestedHost=make(1800,record('nested-host',1,7),{parent}),nestedFollow=make(1801,[4,'nested-follow','set-A','WhiteKeys',0,'set-A','nested-host','Piano',0,2741,'Major',0]);
 nestedFollow.transport.init();nestedHost.transport.init();run();
 assert.deepEqual(nestedFollow.note(),[144,67,90,128,67,23]);
 remove(1800);run();assert.equal(last(nestedFollow.ui,'source_status'),'Waiting for Host');assert.deepEqual(nestedFollow.note(),[144,67,90,128,67,23]);
}
console.log('Return/master/nested Rack discovery and removed Host retained scale passed');
// A late native enrollment must reconnect without an explicit Host action.
reset();const lateHost=make(1900,record('late-host',1,7),{enrollmentReady:false}),lateFollow=make(1901,[4,'late-follow','set-A','WhiteKeys',0,'set-A','late-host','Piano',2,2741,'Major',0]);lateHost.transport.init();lateFollow.transport.init();run();
assert.equal(last(lateFollow.ui,'source_status'),'Waiting for Host');assert.deepEqual(lateFollow.note(),[144,62,90,128,62,23]);
nativeGraph().enrollment(1900,true);run();assert.match(last(lateFollow.ui,'source_status'),/Following/);assert.deepEqual(lateFollow.note(),[144,67,90,128,67,23]);
console.log('Late native enrollment reconnects automatic Follow passed');
// Literal native names keep the captured short-name regression independent of patch metadata.
for(const markerName of ['WK enrollment','WhiteKeys sharing enrollment','Unrelated parameter']){
 reset();const namedHost=make(2000,record('named-host',1,7),{markerName}),namedFollow=make(2001,[4,'named-follow','set-A','WhiteKeys',0,'set-A','named-host','Piano',2,2741,'Major',0]);namedHost.transport.init();namedFollow.transport.init();run();
 assert.deepEqual(namedFollow.note(),markerName==='Unrelated parameter'?[144,62,90,128,62,23]:[144,67,90,128,67,23]);
}
console.log('Observed short/compatible long enrollment names and unrelated parameter rejection passed');
// Cold identity ownership follows native traversal, even across different containers.
reset();const orderedGraph=nativeGraph();orderedGraph.container(30,'Return A',1,'return_tracks');orderedGraph.rack(40,10);orderedGraph.container(41,'Chain',40,'chains');
const masterCopy=make(2200,record('nested-collision',1,2),{parent:20}),returnCopy=make(2201,record('nested-collision',1,7),{parent:30}),rackCopy=make(2202,record('nested-collision',1,9),{parent:41}),orderedFollow=make(2203,[4,'ordered-follow','set-A','WhiteKeys',0,'set-A','nested-collision','Piano',0,2741,'Major',0]);
masterCopy.transport.init();returnCopy.transport.init();orderedFollow.transport.init();rackCopy.transport.init();run(15);
assert.equal(rackCopy.state.getvalueof()[1],'nested-collision');assert.equal(rackCopy.state.getvalueof()[4],1);assert.notEqual(masterCopy.state.getvalueof()[1],'nested-collision');assert.notEqual(returnCopy.state.getvalueof()[1],'nested-collision');assert.equal(masterCopy.state.getvalueof()[4],0);assert.equal(returnCopy.state.getvalueof()[4],0);assert.deepEqual(orderedFollow.note(),[144,69,90,128,69,23]);
console.log('Cold identity resolution retains native Rack/return/master order passed');

function connectedPair(options={}){
 reset();
 const host=make(1700,record('fast-host',1,7),options);
 host.transport.init();
 const follower=make(1701,record('fast-follower',0),options);
 follower.transport.init();
 host.transport.pollOnce();follower.transport.pollOnce();
 follower.state.sourceselect(2);
 host.transport.pollOnce();follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 return {host,follower};
}

// #26: the first new note follows the edit, independently of the next timer.
for(const order of [[],['follower','host'],['host','follower']]){
 let nativeCalls=0;
 const pair=connectedPair({observe(){nativeCalls++;}});
 nativeCalls=0;
 for(const d of devices){d.bytes.length=0;d.midi.note(147,60,101);}
 pair.host.state.rootselect(9);
 assert.equal(nativeCalls,0,'Scale edits must not read LiveAPI or traverse the Set');
 for(const name of order)pair[name].transport.pollOnce();
 for(const [name,d] of Object.entries(pair)){
  d.midi.note(144,60,90);
  d.midi.note(131,60,39);
  d.midi.note(128,60,23);
  assert.deepEqual(d.bytes,[147,67,101,144,69,90,131,67,39,128,69,23],
   name+' keeps the held G and plays A after '+(order.join(' then ')||'no polls'));
 }
}
console.log('First new note follows Local Root immediately in both poll orders, held notes close on their original channels');

// Each edit is one complete scale, including a change of membership at fixed Root.
{
 const snapshots=[];
 const {host,follower}=connectedPair({onMessage(cmd,json){
  if(cmd==='sharingsnapshot')snapshots.push(JSON.parse(json));
 }});
 function edit(change,expectedScale,key,pitch){
  snapshots.length=0;
  change();
  assert.deepEqual(snapshots.map(p=>[p.root,p.mask,p.name]),[expectedScale]);
  for(const d of [host,follower]){
   assert.deepEqual(Array.from(d.state.getvalueof()).slice(8,11),expectedScale);
   d.bytes.length=0;
   d.midi.note(144,key,90);d.midi.note(128,key,23);
   assert.deepEqual(d.bytes,[144,pitch,90,128,pitch,23]);
  }
 }
 edit(()=>host.state.toggle(8),[7,2743,'Custom'],62,68);
 edit(()=>host.state.scaleselect(1),[7,1453,'Minor'],64,70);
 host.state.livescale(7,'Major',1,0,2,4,5,7,9,11);
 edit(()=>host.state.sourceselect(1),[7,2741,'Major'],60,67);
 edit(()=>host.state.livescale(9,'Major',1,0,2,4,5,7,9,11),[9,2741,'Major'],60,69);
 edit(()=>host.state.livescale(2,'Dorian',1,0,2,3,5,7,9,10),[2,1709,'Dorian'],64,65);
}
console.log('Local membership, scale selection and Follow Live deliver Root, membership and name together before the next note');

// Max may deliver a cross-device notification late. A previous Host can also
// edit locally before its next role poll, after the successor has taken over.
{
 const delayed=[];
 const {host,follower}=connectedPair({deliverNamed:send=>delayed.push(send)});
 const successor=make(1702,record('successor',0,2));
 successor.transport.init();run();
 host.state.rootselect(9);
 assert.equal(delayed.length,1);
 successor.state.hostselect(1);
 host.state.rootselect(11);
 assert.equal(delayed.length,1,'A pending handoff must stop publication by the old Host');
 run();
 successor.state.rootselect(5);
 assert.deepEqual(follower.note(),[144,65,90,128,65,23]);
 delayed.pop()();
 assert.deepEqual(follower.note(),[144,65,90,128,65,23]);
}
console.log('An old Host cannot publish during handoff or change the new scale with a delayed notification');

// Follow WhiteKeys turns the Host off before either device polls.
{
 const delayed=[];
 let nativeCalls=0;
 const {host,follower}=connectedPair({deliverNamed:send=>delayed.push(send),observe(){nativeCalls++;}});
 host.state.rootselect(9);
 nativeCalls=0;
 host.state.sourceselect(2);
 assert.equal(last(host.ui,'host_toggle'),0);
 delayed.pop()();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 assert.equal(nativeCalls,0,'Revoking a publication must not traverse the Set');
 follower.transport.pollOnce();
 assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 host.state.hostselect(1);
 follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,69,90,128,69,23]);
}
console.log('Switching a Host to Follow WhiteKeys rejects queued changes until sharing resumes');

// Returning to Local immediately must neither restore an explicit Host
// role nor cancel a handoff already requested by another device.
for(const handoff of [false,true]){
 const {host,follower}=connectedPair();
 const successor=make(1702,record('successor',0,2));
 successor.transport.init();
 host.state.hostselect(1);
 follower.transport.pollOnce();
 if(handoff)successor.state.hostselect(1);
 host.state.sourceselect(2);
 host.state.sourceselect(0);
 host.state.rootselect(9);
 host.transport.pollOnce();follower.transport.pollOnce();
 assert.equal(last(host.ui,'host_toggle'),0);
 if(handoff)assert.deepEqual(follower.note(),[144,62,90,128,62,23]);
 else {
  assert.equal(last(follower.ui,'source_status'),'Waiting for Host');
  assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 }
}
console.log('A quick return to Local leaves the previous Host off and preserves any handoff');

// An invalid pattr restore must suspend the previous Host publication, even
// before the Host polls. Restoring a valid record reconnects automatically.
{
 const delayed=[];
 const {host,follower}=connectedPair({deliverNamed:send=>delayed.push(send)});
 host.state.hostselect(1);
 follower.transport.pollOnce();
 host.state.rootselect(9);
 host.state.setvalueof(4,'broken');
 delayed.pop()();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
 host.state.setvalueof(...record('fast-host',1,2));
 host.transport.pollOnce();follower.transport.pollOnce();
 assert.deepEqual(follower.note(),[144,62,90,128,62,23]);
 assert.match(last(follower.ui,'source_status'),/Following/);
}
console.log('An invalid restore suspends delayed and polled Host changes until valid restoration');

// Max can re-enter the sender before messnamed returns. Both MIDI engines
// must already use the new scale when the notification has been delivered.
{
 const first=[];
 const pair=connectedPair({deliverNamed(send){
  send();
  for(const d of devices)first.push(d.note());
 }});
 pair.host.state.rootselect(9);
 assert.deepEqual(first,[[144,69,90,128,69,23],[144,69,90,128,69,23]]);
}
console.log('Both MIDI engines use the new scale at the end of synchronous delivery');
