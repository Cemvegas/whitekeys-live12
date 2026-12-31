// Approved UI/message seam: native panel routes into real state and MIDI scripts.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const patch=JSON.parse(fs.readFileSync(__dirname+'/WhiteKeys Live 12.maxpat')).patcher;
const boxes=Object.fromEntries(patch.boxes.map(x=>[x.box.id,x.box]));
const ui={},bytes=[];
const midi={arrayfromargs:a=>Array.from(a),outlet:(i,...a)=>{if(i===0)bytes.push(...a)},Task:function(){this.schedule=()=>{};this.cancel=()=>{}}};
vm.createContext(midi);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-midi.js','utf8'),midi);
const state={arrayfromargs:a=>Array.from(a),notifyclients:()=>{},patcher:{getnamed:n=>({message:(...a)=>{if(a[0]==='set')ui[n]=a[1]}})},outlet:(i,...a)=>{if(i!==0)return;if(Array.isArray(a[0]))a=Array.from(a[0]);midi[a[0]](...a.slice(1))}};
vm.createContext(state);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-state.js','utf8'),state);
function select(control,index){const route=patch.lines.find(x=>x.patchline.source[0]===control).patchline.destination[0];const command=boxes[route].text.replace('prepend ','');state[command](index)}
function note(){bytes.length=0;midi.note(144,60,90);midi.note(128,60,23);return bytes.slice()}
state.livescale(2,'Dorian',1,0,2,3,5,7,9,10);
select('source',0);select('root',7);assert.deepStrictEqual(note(),[144,67,90,128,67,23]);assert.strictEqual(ui.source_menu,0);
select('source',1);select('root',0);assert.deepStrictEqual(note(),[144,62,90,128,62,23]);assert.strictEqual(ui.source_menu,1);
state.apistatus('Offline');assert.strictEqual(ui.source_status,'Live unavailable');assert.match(ui.status_label,/Playing: D Dorian/);assert.deepStrictEqual(note(),[144,62,90,128,62,23]);
select('source',2);assert.strictEqual(state.getvalueof()[3],'WhiteKeys');assert.strictEqual(ui.source_menu,2);assert.strictEqual(ui.source_status,'Waiting for Host');
select('host',1);assert.strictEqual(state.getvalueof()[4],1);assert.strictEqual(state.getvalueof()[3],'Local');select('source',1);select('host',1);assert.strictEqual(state.getvalueof()[4],1);assert.strictEqual(ui.host_toggle,1);
// Native control boundary: plain toggle emits 0/1 without parameter UI machinery.
assert.strictEqual(boxes.host.maxclass,'textbutton');
assert.strictEqual(ui.host_toggle,1);select('host',0);assert.strictEqual(ui.host_toggle,0);
state.livescale(2,'A deliberately long external scale name that would overflow the panel',1,0,2,3,5,7,9,10);assert.ok(ui.status_label.length<=60);assert.match(ui.status_label,/Playing: D/);
console.log('Scale Source panel routing, Local/Live MIDI, Host/WhiteKeys transitions and retained Playing passed');

assert.equal(patch.lines.find(x=>x.patchline.source[0]==='host').patchline.source[1],0);assert.equal(boxes.host.mode,1);assert.equal(boxes.hostlabel,undefined);assert.deepEqual(boxes.host.bgoncolor,[242/255,201/255,76/255,1]);assert.deepEqual(boxes.host.presentation_rect,[251,4,45,19]);

assert.equal(boxes.conflict,undefined);assert.equal(boxes.conflictprep,undefined);

// #30: the two native buttons switch one keyboard without sending any state or MIDI.
const keyboard={patcher:state.patcher,mgraphics:{init(){},redraw(){}}};
vm.createContext(keyboard);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-keyboard.js','utf8'),keyboard);
function panelMessage(from,to){
 const route=patch.lines.find(({patchline:l})=>l.source[0]===from&&l.source[1]===0&&l.destination[0]===to);
 assert.ok(route,'Missing panel route from '+from+' to '+to);
 const [selector,...args]=boxes[from].text.split(' ');
 keyboard[selector](...args.map(Number));
}
function chooseView(id){
 const button=boxes[id];
 assert.strictEqual(button.maxclass,'textbutton');
 assert.strictEqual(button.mode,1);
 assert.strictEqual(button.parameter_enable,0);
 assert.ok(!patch.parameters[id]);
 const route=patch.lines.find(({patchline:l})=>l.source[0]===id&&l.source[1]===0);
 panelMessage(route.patchline.destination[0],'keyboard');
}
bytes.length=0;
const saved=Array.from(state.getvalueof());
panelMessage('init','keyboard');
assert.deepStrictEqual([ui.play_view,ui.edit_view],[1,0]);
for(const id of ['edit','edit','play']){
 chooseView(id);
 assert.deepStrictEqual([ui.play_view,ui.edit_view],id==='edit'?[0,1]:[1,0]);
}
assert.deepStrictEqual(bytes,[]);
assert.deepStrictEqual(Array.from(state.getvalueof()),saved);
console.log('Native Play and Edit open in Play, select one view and leave the Set and MIDI untouched');

// Keep external labels compact without abbreviating catalog names or source warnings.
const external='WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW';
state.livescale(10,external,1,0,1,2,3,4,5,6,7,8,9,10,11);
assert.match(ui.status_label,/^Playing: Bb W{1,6}… \(12 notes\)$/);
assert.equal(state.getvalueof()[10],external);
state.livescale(10,'Major Pentatonic',0,0,2,4,7,9);
assert.strictEqual(ui.status_label,'Playing: Bb Major Pentatonic (5 notes)');
assert.strictEqual(ui.source_status,'Following Live - Scale Mode off');
state.sharingcontext('set-A','session-A','runtime-1');
select('source',2);
state.sharingdirectory(JSON.stringify([{set:'set-A',id:'host',session:'session-B',kind:'Local',host:1,blocked:0,label:external}]));
state.sharingsnapshot(JSON.stringify({set:'set-A',id:'host',session:'session-B',revision:1,root:2,mask:1709,name:'Dorian'}));
assert.match(ui.source_status,/^Following W{1,10}…$/);
assert.equal(state.getvalueof()[7],external);
state.sharingstatus('Source unavailable - different Set');
chooseView('edit');assert.strictEqual(ui.source_status,'Source unavailable - different Set');
chooseView('play');assert.strictEqual(ui.source_status,'Source unavailable - different Set');
