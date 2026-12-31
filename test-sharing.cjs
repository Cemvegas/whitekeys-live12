// Approved public seam: model messages, saved records, panel state and real MIDI.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function device(id){const labels={},bytes=[];const midi={arrayfromargs:a=>Array.from(a),outlet:(p,...a)=>{if(!p)bytes.push(...a)},Task:function(){this.schedule=()=>{};this.cancel=()=>{}}};vm.createContext(midi);vm.runInContext(fs.readFileSync('whitekeys-midi.js','utf8'),midi);const state={arrayfromargs:a=>Array.from(a),notifyclients:()=>{},patcher:{getnamed:n=>({message:(cmd,v)=>{if(cmd==='set')labels[n]=v}})},outlet:(p,...a)=>{if(p)return;if(Array.isArray(a[0]))a=a[0];midi[a[0]](...a.slice(1))}};vm.createContext(state);vm.runInContext(fs.readFileSync('whitekeys-state.js','utf8'),state);state.setvalueof(4,id,'set-A','Local',0,'','','',0,2741,'Major',0);state.sharingcontext('set-A','session-A',id);return {state,labels,bytes,midi,note(){bytes.length=0;midi.note(144,60,90);midi.note(128,60,23);return bytes.slice()}}}
const host=device('host'),follower=device('follower');host.state.hostselect(1);host.state.sharingrole(1,1);assert.equal(host.state.getvalueof()[4],1);
const directory=[{id:'host',set:'set-A',session:'session-A',host:1,kind:'Local',blocked:0,label:'Piano / WhiteKeys [device 1]'}];follower.state.sharingdirectory(JSON.stringify(directory));follower.state.sourceselect(2);assert.equal(follower.state.getvalueof()[6],'host');assert.equal(follower.state.getvalueof()[4],0);
follower.state.sharingsnapshot(JSON.stringify({set:'set-A',id:'host',session:'session-A',revision:1,root:7,mask:1453,name:'Minor'}));assert.deepEqual(follower.note(),[144,67,90,128,67,23]);assert.match(follower.labels.source_status,/Following/);
console.log('Host selection and selected-source snapshot MIDI passed');
// Wrong identity/Set/session, old revision and malformed scales never replace sound.
for(const change of [{id:'other'},{set:'other'},{session:'old'},{revision:1},{revision:-1},{revision:1.5},{root:12},{mask:2740},{mask:4096},{mask:1.5},{name:42}]){
 follower.state.sharingsnapshot(JSON.stringify(Object.assign({set:'set-A',id:'host',session:'session-A',revision:2,root:2,mask:1709,name:'Dorian'},change)));assert.deepEqual(follower.note(),[144,67,90,128,67,23]);
}
follower.bytes.length=0;follower.midi.note(147,60,101);follower.state.sharingdirectory('[]');follower.midi.note(131,60,39);assert.deepEqual(follower.bytes,[147,67,101,131,67,39]);assert.equal(follower.labels.source_status,'Waiting for Host');assert.equal(follower.state.getvalueof()[6],'host');
follower.state.sharingdirectory(JSON.stringify(directory));follower.state.sharingsnapshot(JSON.stringify({set:'set-A',id:'host',session:'session-A',revision:3,root:2,mask:1709,name:'Dorian'}));assert.deepEqual(follower.note(),[144,62,90,128,62,23]);
follower.state.hostselect(1);follower.state.sharingrole(1,1);assert.equal(follower.state.getvalueof()[4],1);assert.equal(follower.state.getvalueof()[3],'Local');follower.state.blackselect(1);follower.state.followselect(0);assert.equal(follower.state.getvalueof()[8],2);assert.equal(follower.state.getvalueof()[11],1);
console.log('Invalid/stale snapshots, unavailable/reconnect, held channel and source transitions passed');
// Conflict is sticky in normal stored records; resolution preserves local preferences.
host.state.sharingblocked(1);assert.equal(host.labels.source_status,'Identity conflict');const unresolved=Array.from(host.state.getvalueof());assert.equal(unresolved[12],1);const restored=device('copy');restored.state.setvalueof(...unresolved);assert.equal(restored.labels.source_status,'Identity conflict');host.state.sharingidentity('fresh-id',0);assert.equal(host.state.getvalueof()[1],'fresh-id');assert.equal(host.state.getvalueof()[4],0);assert.equal(host.state.getvalueof()[12],1);host.state.sharingblocked(0);assert.equal(host.state.getvalueof()[12],undefined);
console.log('Unresolved persistence and staged resolution passed');
const pending=device('pending');pending.state.sourceselect(2);const pendingBlob=Array.from(pending.state.getvalueof());const restoredPending=device('restored-pending');restoredPending.state.setvalueof(...pendingBlob);assert.deepEqual(Array.from(restoredPending.state.getvalueof()),pendingBlob);assert.equal(restoredPending.labels.source_status,'Waiting for Host');
const watermark=device('watermark');watermark.state.sharingdirectory(JSON.stringify(directory));watermark.state.sourceselect(2);const snap={set:'set-A',id:'host',session:'session-A',revision:20,root:7,mask:1453,name:'Minor'};watermark.state.sharingsnapshot(JSON.stringify(snap));watermark.state.sharingdirectory('[]');watermark.state.sharingsnapshot(JSON.stringify({...snap,revision:21,root:2}));watermark.state.sharingdirectory(JSON.stringify(directory));watermark.state.sharingsnapshot(JSON.stringify({...snap,revision:2,root:2}));assert.deepEqual(watermark.note(),[144,67,90,128,67,23]);
console.log('Unselected-source save/reopen and unavailable-source revision watermark passed');
// AC19: a previous Host epoch cannot overwrite a later activation of that same device.
const epochs=device('epochs');epochs.state.sourceselect(2);epochs.state.sharingdirectory(JSON.stringify(directory));epochs.state.sharingsnapshot(JSON.stringify(snap));
const newDirectory=directory.map(p=>({...p,session:'session-new'}));epochs.state.sharingdirectory(JSON.stringify(newDirectory));epochs.state.sharingsnapshot(JSON.stringify({...snap,session:'session-new',revision:1,root:9}));epochs.state.sharingsnapshot(JSON.stringify({...snap,revision:999,root:2}));assert.deepEqual(epochs.note(),[144,69,90,128,69,23]);
console.log('Previous Host epoch cannot overwrite reactivation passed');
// A different discovered identity needs an explicit role-transfer authorization.
const pinned=device('pinned');pinned.state.sourceselect(2);pinned.state.sharingdirectory(JSON.stringify(directory));pinned.state.sharingsnapshot(JSON.stringify(snap));
pinned.state.sharingdirectory(JSON.stringify([{...directory[0],id:'unrelated'}]));pinned.state.sharingsnapshot(JSON.stringify({...snap,id:'unrelated',revision:21,root:2}));assert.deepEqual(pinned.note(),[144,67,90,128,67,23]);assert.equal(pinned.state.getvalueof()[6],'host');
console.log('Discovery alone cannot replace a retained source identity passed');
// The bound pattr client captures the Follower's V4 record only on notification.
const bass=device('bass'),saved=[];
bass.state.notifyclients=()=>saved.push(Array.from(bass.state.getvalueof()));
bass.state.sourceselect(2);
bass.state.sharingdirectory(JSON.stringify(directory));
bass.state.sharingsnapshot(JSON.stringify({...snap,root:9,mask:2741,name:'Major'}));
const third={...directory[0],id:'third',session:'epoch-3',label:'Third',transfer:'takeover'};
bass.state.sharingdirectory(JSON.stringify([third]));
// The source reference must survive even if its first snapshot never arrives.
assert.deepStrictEqual(saved.at(-1),[4,'bass','set-A','WhiteKeys',0,'set-A','third','Third',9,2741,'Major',0]);
saved.length=0;
const dMajor={set:'set-A',id:'third',session:'epoch-3',revision:1,root:2,mask:2741,name:'Major'};
bass.state.sharingsnapshot(JSON.stringify(dMajor));
assert.deepStrictEqual(bass.note(),[144,62,90,128,62,23]);
assert.deepStrictEqual(saved,[[4,'bass','set-A','WhiteKeys',0,'set-A','third','Third',2,2741,'Major',0]]);
const reopened=device('reopened');
reopened.state.setvalueof(...saved.at(-1));
assert.equal(reopened.labels.source_status,'Waiting for Host');
assert.deepStrictEqual(reopened.note(),[144,62,90,128,62,23]);
console.log('Follower reopens without a Host on the last Sounding Scale after transfer');
// A newer revision still supersedes earlier messages when the scale is identical.
saved.length=0;
bass.state.sharingsnapshot(JSON.stringify({...dMajor,revision:3}));
bass.state.sharingsnapshot(JSON.stringify({...dMajor,revision:2,root:7}));
assert.deepStrictEqual(bass.note(),[144,62,90,128,62,23]);
const restarted={...third,session:'epoch-4',kind:'Live'};
bass.state.sharingdirectory(JSON.stringify([restarted]));
bass.state.sharingsnapshot(JSON.stringify({...dMajor,session:'epoch-4'}));
bass.state.sharingdirectory(JSON.stringify([restarted]));
assert.equal(bass.labels.source_status,'Following Third');
assert.deepStrictEqual(saved,[]);
// A Host following Live can change the name and membership independently.
const renamed={...dMajor,session:'epoch-4',revision:2,name:'Live Special'};
bass.state.sharingsnapshot(JSON.stringify(renamed));
bass.state.sharingsnapshot(JSON.stringify({...renamed,revision:3,mask:1709}));
assert.deepStrictEqual(saved,[
 [4,'bass','set-A','WhiteKeys',0,'set-A','third','Third',2,2741,'Live Special',0],
 [4,'bass','set-A','WhiteKeys',0,'set-A','third','Third',2,1709,'Live Special',0]
]);
console.log('Only changed Follower scales notify clients across revisions and sessions');
