const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {maxMessage,deliver,auditionTask}=require('./max-test-fixture.cjs');
const src=fs.readFileSync(__dirname+'/whitekeys-midi.js','utf8');
let checks=0;
function make(events){
 const output=[],tasks=[];
 const c={Task:auditionTask(tasks),arrayfromargs:a=>Array.from(a),outlet:(i,...a)=>{
  if(i===0)output.push(a[0]);
  else if(events)events(maxMessage(a));
 }};
 vm.createContext(c);vm.runInContext(src,c);
 c.tasks=tasks;c.output=output;
 c.feed=a=>a.forEach(b=>c.msg_int(b));
 c.take=()=>output.splice(0);
 return c;
}
function eq(a,b){assert.deepStrictEqual(a,b);checks++;}
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],white=[0,2,4,5,7,9,11];
for(let r=0;r<12;r++)for(let ints of [major,minor,[0,2,3,5,7,9,10]])for(let n=0;n<128;n++){
 let c=make();c.configure(r,...ints);let deg=white.indexOf(n%12),out=deg<0?n:12*Math.floor(n/12)+r+ints[deg];
 c.feed([0x93,n,99,0x83,n,45]);eq(c.take(),out>127?[]:[0x93,out,99,0x83,out,45]);
}
let c=make();c.configure(0,...minor);c.feed([144,64,110]);c.configure(2,...major);c.feed([128,64,53]);eq(c.take(),[144,63,110,128,63,53]);
c=make();c.configure(0,...minor);c.feed([144,64,80,64,0]);eq(c.take(),[144,63,80,144,63,0]);
c=make();c.configure(0,...minor);c.blackkeys(1);c.feed([144,61,80]);c.blackkeys(0);c.feed([128,61,64]);eq(c.take(),[]);
c.feed([144,61,80]);c.blackkeys(1);c.feed([128,61,40]);eq(c.take(),[144,61,80,128,61,40]);
c=make();c.configure(0,...minor);c.feed([144,64,80,63,100,128,64,40]);eq(c.take(),[144,63,80,144,63,100]);c.feed([128,63,60]);eq(c.take(),[128,63,60]);
c=make();c.configure(0,...minor);c.feed([144,64,40,64,60,128,64,10,64,20]);eq(c.take(),[144,63,40,144,63,60,128,63,20]);
c=make();c.configure(0,...minor);c.feed([144,64,80,145,64,81,128,64,40,129,64,41]);eq(c.take(),[144,63,80,145,63,81,128,63,40,129,63,41]);
c=make();c.configure(0,0,2,4,7,9);c.feed([144,60,80,128,60,40]);eq(c.take(),[144,60,80,128,60,40]);
c=make();c.configure(0,...minor);c.feed([176,64,127,224,0,64,192,5,208,80,242,1,2,240,1,248,2,247]);eq(c.take(),[176,64,127,224,0,64,192,5,208,80,242,1,2,240,1,248,2,247]);
c=make();c.configure(0,...minor);c.feed([144,64,80,160,64,90,128,64,12]);eq(c.take(),[144,63,80,160,63,90,128,63,12]);
c=make();c.configure(0,...minor);c.feed([144,64,80]);c.take();c.panic();assert(c.take().slice(0,3).join()==='128,63,0');eq(Object.keys(c.pending),[]);eq(Object.keys(c.counts),[]);
c=make();c.configure(0,...minor);c.feed([144,64,80,176,123,0,128,64,40]);eq(c.take(),[144,63,80,176,123,0]);
c=make();c.configure(0,...minor);c.feed([144,64,80]);c.audition(63);c.feed([128,64,0]);eq(c.take(),[144,63,80,144,63,96]);c.tasks[0].run();eq(c.take(),[128,63,0]);
c=make();c.configure(0,...minor);c.audition(63);c.feed([176,120,0,144,64,81]);c.take();c.tasks[0].run();eq(c.take(),[]);c.feed([128,64,45]);eq(c.take(),[128,63,45]);
c=make();c.audition(60);c.panic();c.take();c.tasks[0].run();eq(c.take(),[]);
// #5: A cancelled timer that was already queued must not release a new voice.
for (const reset of [c=>c.panic(),c=>c.feed([255])]) {
 c=make();c.configure(0,...major);c.audition(60);const old=c.tasks[0];reset(c);c.take();
 c.feed([144,60,87]);c.take();old.runQueued();eq(c.take(),[]);
 c.feed([128,60,32]);eq(c.take(),[128,60,32]);
}
// #5: Real keyboard/model/MIDI messages connected at their public Max outlets.
const patch=JSON.parse(fs.readFileSync(__dirname+'/WhiteKeys Live 12.maxpat')).patcher;
const boxes=Object.fromEntries(patch.boxes.map(({box})=>[box.id,box]));
function instrument(onKeyboardMessage,onPanelSet){
 let key,state,midi,scene,ink,shape,point,size;
 const ui={},changes={saved:0,shared:0};
 const patcher={getnamed:n=>({message:(command,value)=>{
  if(command==='set'){ui[n]=value;if(onPanelSet)onPanelSet(n,value)}
 }})};
 const graphics={
  init(){},redraw(){},select_font_face(){},set_line_width(){},
  set_source_rgba(...a){ink=a},set_source(pattern){ink=pattern.stops},
  pattern_create_linear(){return {stops:[],add_color_stop_rgba(offset,...a){this.stops.push(a)}}},
  rectangle_rounded(...a){shape=a},rectangle(...a){shape=a},fill(){scene.fills.push({shape,ink})},
  move_to(x,y){point=[x,y]},line_to(x,y){scene.lines.push([...point,x,y]);point=[x,y]},stroke(){},
  text_measure(t){return [size*t.length*.6,size]},set_font_size(n){size=n},
  show_text(text){scene.labels.push({text,size,x:point[0]+this.text_measure(text)[0]/2,y:point[1]})}
 };
 function paint(){scene={fills:[],lines:[],labels:[]};key.paint();return scene}
 const [left,top,width,height]=boxes.keyboard.presentation_rect;
 key={mgraphics:graphics,patcher,box:{rect:[0,0,width,height]},outlet:(i,...a)=>deliver(state,a)};
 vm.createContext(key);vm.runInContext(fs.readFileSync(__dirname+'/'+boxes.keyboard.filename,'utf8'),key);
 midi=make(a=>{if(onKeyboardMessage)onKeyboardMessage(a);deliver(key,a)});
 state={arrayfromargs:a=>Array.from(a),notifyclients(){changes.saved++},patcher,outlet:(i,...a)=>{
  if(i===2){changes.shared++;return}
  deliver(i===0?midi:key,a)
 }};
 vm.createContext(state);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-state.js','utf8'),state);
 function hit(x,y,option=0){
  const targets=Object.values(boxes).filter(b=>{
   if(!b.presentation)return false;
   const [l,t,w,h]=b.presentation_rect;
   return x>=l&&x<l+w&&y>=t&&y<t+h;
  });
  assert.strictEqual(targets.length,1,'Expected one click target at '+x+', '+y);
  const id=targets[0].id;
  if(id==='keyboard')return key.onclick(x-left,y-top,1,0,0,0,option,0);
  const next=id=>patch.lines.find(({patchline:l})=>l.source[0]===id&&l.source[1]===0).patchline.destination[0];
  const message=next(id),[command,...args]=boxes[message].text.split(' ');
  deliver({keyboard:key,midi,model:state}[next(message)],[command,...args.map(Number)]);
 }
 function select(id){const [x,y,w,h]=boxes[id].presentation_rect;hit(x+w/2,y+h/2)}
 state.livescale(0,'Major',1,...major);state.init();key.init();
 return {key,state,midi,hit,select,ui,changes,paint,click:(x,y,option)=>hit(x+left,y+top,option),
  saved:()=>JSON.parse(JSON.stringify(state.getvalueof())),
  lights:()=>paint().fills.filter(f=>f.ink.join()==='0.97,0.76,0.41,1').length};
}
function editor(){const d=instrument();d.select('edit');return d}
// Normal white-key editing is silent; Option-click hears Root without changing persisted mode/membership.
let device=editor(),before=device.saved();device.click(25,53,1);
eq(device.saved(),before);eq(device.midi.take(),[144,60,96]);eq(device.lights(),1);
device.midi.tasks[0].run();eq(device.midi.take(),[128,60,0]);eq(device.lights(),0);
device.state.followselect(0);device.click(125,53);eq(device.midi.take(),[]);eq(device.saved().slice(8,11),[0,2725,'Custom']);
// Physical ignore does not disable black screen-key editing or audition.
device=editor();device.state.blackselect(1);device.midi.feed([144,63,80,128,63,20]);eq(device.midi.take(),[]);
before=device.saved();device.click(100,10,1);eq(device.saved(),before);eq(device.midi.take(),[144,63,96]);
device.midi.tasks[0].run();eq(device.midi.take(),[128,63,0]);device.state.followselect(0);device.click(100,10);eq(device.saved().slice(8,11),[0,2749,'Custom']);eq(device.midi.take(),[]);
device.state.blackselect(0);device.midi.feed([144,63,73,128,63,31]);eq(device.midi.take(),[144,63,73,128,63,31]);
// Output pitch-class highlight lasts while another channel/octave still holds it.
device=editor();device.midi.feed([144,60,81,145,72,82]);eq(device.lights(),1);
device.midi.feed([128,60,33]);eq(device.lights(),1);device.midi.feed([129,72,34]);eq(device.lights(),0);
// Audition can release first without closing a physical collision; Panic clears every highlight and sustain.
device=editor();device.click(25,53,1);device.midi.feed([144,60,89]);device.midi.take();device.midi.tasks[0].run();eq(device.midi.take(),[]);eq(device.lights(),1);
device.midi.feed([128,60,37]);eq(device.midi.take(),[128,60,37]);eq(device.lights(),0);
device.click(25,53,1);device.midi.feed([145,72,84,176,64,127]);device.midi.take();device.midi.panic();let panicOut=device.midi.take();
eq(panicOut.slice(0,6),[128,60,0,129,72,0]);eq(panicOut.slice(6),Array.from({length:16},(_,ch)=>[176+ch,64,0,176+ch,123,0]).flat());eq(device.lights(),0);
device.midi.feed([144,60,79,128,60,29]);eq(device.midi.take(),[144,60,79,128,60,29]);
console.log(`${checks} assertions passed (all 128 notes x 12 roots x 3 scales plus MIDI edge cases)`);

// #30: painted physical labels and mapped pitches at the approved 332 x 62 seam.
function pentatonic(){
 const d=instrument();
 d.state.sourceselect(0);d.state.rootselect(2);d.state.scaleselect(10);
 return d;
}
const played=pentatonic();
const whiteLabels=played.paint().labels.filter(l=>l.size>=11&&l.text!=='↑');
eq(whiteLabels.filter(l=>l.y<30).map(l=>l.text),['C','D','E','F','G','A','B']);
eq(whiteLabels.filter(l=>l.y>35).map(l=>l.text),['D','F','G','A','C','D','F']);

// A second green key marks the upper D, also identified by the arrow and readout.
const centers=[24,72,119,166,214,261,308];
function faceAt(scene,x,y){
 const face=scene.fills.filter(({shape:[left,top,w,h]})=>x>=left&&x<left+w&&y>=top&&y<top+h).at(-1);
 const ink=face.ink;
 return (Array.isArray(ink[0])?ink[ink.length-1]:ink).slice(0,3).map(c=>Math.round(c*255));
}
const piano=played.paint();
eq(centers.filter(x=>faceAt(piano,x,43).join()==='132,228,187'),[24,261]);
eq(piano.labels.filter(l=>l.text==='↑'&&l.x>260&&l.x<284).length,1);
eq(played.ui.root_status,'Root +1 oct  A → D↑');

// A Play click auditions exactly one mapped pitch, including notes above the input octave.
function auditionAt(d,x,y,pitch,option=0,during){
 const tasks=d.midi.tasks;
 const n=tasks.length;
 d.hit(x,y,option);
 eq(d.midi.take(),[144,pitch,96]);
 eq(tasks.length,n+1);eq(tasks[n].delay,240);
 if(during)during();
 tasks[n].run();eq(d.midi.take(),[128,pitch,0]);
}
played.state.hostselect(1);
const onHost=played.saved(),priorChanges={...played.changes};
for(const [i,pitch] of [62,65,67,69,72,74,77].entries()){
 auditionAt(played,centers[i]+14,79,pitch,0,()=>eq(faceAt(played.paint(),centers[i],43),[255,190,87]));
 eq(playLights(played),[]);
 if(i===2)eq(played.ui.key_status,'Key E → G · Degree 3');
 if(i===5)eq(played.ui.key_status,'Key A → D↑ · Degree 1');
}
eq(played.saved(),onHost);eq(played.changes,priorChanges);

// The black caps win hit testing above the white keys. Ignore crosses them out.
const blackKeys=pentatonic();
for(const [x,pitch] of [[62,61],[109,63],[204,66],[251,68],[298,70]]){
 auditionAt(blackKeys,x,48,pitch,0,()=>eq(faceAt(blackKeys.paint(),x-14,16),[255,190,87]));
 eq(playLights(blackKeys),[]);
}
eq(blackKeys.ui.key_status,'Key Bb → Bb · Pass');
blackKeys.state.blackselect(1);
const ignored=blackKeys.paint();
eq(ignored.labels.filter(l=>l.size===10).map(l=>l.text),['C#','Eb','F#','Ab','Bb']);
for(const x of [62,109,204,251,298]){
 const mid=x-14;
 assert.ok(ignored.lines.some(([x1,y1,x2,y2])=>x1<mid&&x2>mid&&y1>21&&y2<15));
 blackKeys.hit(x,48);
 eq(blackKeys.midi.take(),[]);eq(blackKeys.midi.tasks.length,5);
 assert.notDeepStrictEqual(faceAt(blackKeys.paint(),mid,16),[255,190,87]);
}
eq(blackKeys.ui.key_status,'Key Bb → — · Ignored');
auditionAt(blackKeys,63,65,65); // D immediately below the C# cap.

// One-note scales can exceed MIDI range within a single input octave.
const single=instrument();
single.state.livescale(11,'Custom',1,0);
eq(single.paint().labels.filter(l=>l.size===17).map(l=>l.text),['B','B','B','B','B','—','—']);
eq(single.ui.root_status,'Root +1 oct  D → B↑');
for(const x of [275,322]){
 single.hit(x,80);
 eq(single.midi.take(),[]);eq(single.midi.tasks.length,0);
 eq(single.ui.key_status,x===275?'Key A → — · Out of range':'Key B → — · Out of range');
 eq(faceAt(single.paint(),x-14,42),[234,232,223]);
}
auditionAt(single,228,80,119);

// Offscreen upper roots include the input octave in Live convention and the MIDI number.
for(const [intervals,hint] of [
 [major,'Root  C4 (72) → C↑'],
 [[0,2,3,5,6,7,9,10],'Root  D4 (74) → C↑'],
 [[0,1,2,3,4,5,6,7,8,9,10,11],'Root  A4 (81) → C↑']
]){
 const wide=instrument();wide.state.livescale(0,'Wide',1,...intervals);
 eq(wide.ui.root_status,hint);
 eq(wide.paint().labels.some(l=>l.text==='↑'),false);
}

// Edit shows membership and Root on the same 12 keys. Option always auditions the raw pitch.
const local=pentatonic();
local.state.blackselect(1);
const initial=local.saved(),priorEdit={...local.changes};
auditionAt(local,133,79,67);
local.hit(324,136);
const scaleView=local.paint();
eq(scaleView.labels.filter(l=>l.size===12).map(l=>l.text),['C','D','E','F','G','A','B']);
eq(scaleView.labels.filter(l=>l.size===10).map(l=>l.text),['C#','Eb','F#','Ab','Bb']);
eq(centers.filter(x=>faceAt(scaleView,x,42).join()==='208,220,202'),[24,72,166,214,261]);
eq(faceAt(scaleView,72,60),[224,180,113]);
eq(local.ui.key_status,'Root D locked');eq(local.ui.root_status,'Option-click to audition');
local.hit(86,79);eq(local.midi.take(),[]);eq(local.saved(),initial); // D is locked.
local.hit(133,79,1);
eq(local.midi.take(),[144,64,96]);eq(local.ui.key_status,'Audition E');
eq(faceAt(local.paint(),119,43),[247,194,105]);
local.midi.tasks.at(-1).run();eq(local.midi.take(),[128,64,0]);eq(local.ui.key_status,'Root D locked');
auditionAt(local,62,48,61,1);
eq(local.saved(),initial);eq(local.changes,priorEdit);

// Immediate recognition and the newly mapped pitch agree across the two views.
local.midi.feed([147,64,90]);eq(local.midi.take(),[147,67,90]);
local.hit(133,79);
eq(local.midi.take(),[]);eq(local.ui.status_label,'Playing: D Custom (6 notes)');
eq(local.ui.scale_menu,12);
local.hit(282,136);
eq(local.ui.key_status,'Key E → F · Degree 3');
eq(local.ui.root_status,'Root +1 oct  B → D↑');
eq(local.paint().labels.filter(l=>l.size===17).map(l=>l.text),['D','E','F','G','A','C','D']);
local.midi.feed([144,64,92,128,64,44]);eq(local.midi.take(),[144,65,92,128,65,44]);
auditionAt(local,133,79,65);auditionAt(local,322,79,74);
local.midi.feed([131,64,41]);eq(local.midi.take(),[131,67,41]);
local.select('edit');local.hit(133,79);local.select('play');
eq(local.ui.status_label,'Playing: D Minor Pentatonic (5 notes)');
eq(local.ui.scale_menu,10);eq(local.ui.root_status,'Root +1 oct  A → D↑');
eq(local.midi.take(),[]);eq(local.saved(),initial);
auditionAt(local,133,79,67);

// Following disallows edits while both kinds of audition and the source warning remain available.
for(const source of [1,2]){
 const d=instrument();
 d.state.livescale(2,'Minor Pentatonic',1,0,3,5,7,10);d.state.sourceselect(source);d.state.blackselect(1);
 const original=d.saved(),changes={...d.changes};
 d.select('edit');
 eq(d.ui.key_status,'Scale locked');
 d.hit(133,79);eq(d.midi.take(),[]);
 auditionAt(d,133,79,64,1);auditionAt(d,62,48,61,1);
 d.select('play');auditionAt(d,133,79,67);
 eq(d.ui.source_status,source===1?'Following Live':'Waiting for Host');
 eq(d.saved(),original);eq(d.changes,changes);
}

// Panic clears a selected Play key and any overlapping Edit preview and queued releases.
const stopped=pentatonic();
stopped.hit(133,79);stopped.select('edit');stopped.hit(133,79,1);
eq(stopped.midi.take(),[144,67,96,144,64,96]);
stopped.select('panic');
eq(stopped.midi.take(),[128,67,0,128,64,0,...Array.from({length:16},(_,ch)=>[176+ch,64,0,176+ch,123,0]).flat()]);
eq(stopped.ui.key_status,'Root D locked');eq(stopped.lights(),0);
stopped.select('play');
eq(stopped.ui.key_status,'Select a key');eq(faceAt(stopped.paint(),119,43),[234,232,223]);
stopped.midi.tasks.forEach(t=>t.runQueued());eq(stopped.midi.take(),[]);

stopped.select('edit');stopped.hit(133,79,1);
stopped.midi.feed([176,123,0]);
eq(stopped.ui.key_status,'Root D locked');eq(stopped.lights(),0);

// LiveAPI/Task are host boundaries; exercise the real API, state and MIDI scripts
// through their Max messages, without opening Live or inspecting model internals.
function liveChain() {
 const midi=make(), labels={}, tasks=[], subscriptions=[];
 const values={root_note:[0],scale_name:['Minor'],scale_mode:[1],scale_intervals:minor.slice()};
 let online=true;
 const state={arrayfromargs:a=>Array.from(a),notifyclients:()=>{},patcher:{getnamed:n=>({message:(...a)=>{if(a[0]==='set')labels[n]=a[1]}})},outlet:(i,...args)=>{if(i===0)deliver(midi,args);}};
 vm.createContext(state);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-state.js','utf8'),state);
 const api={post:()=>{},outlet:(i,...args)=>{if(i===0)deliver(state,args);},Task:function(fn){this.cancel=()=>this.scheduled=false;this.schedule=delay=>{this.delay=delay;this.scheduled=true};this.run=()=>{if(this.scheduled){this.scheduled=false;fn()}};tasks.push(this);},LiveAPI:function(callback,path){assert.strictEqual(path,'live_set');let id=online?1:0;Object.defineProperty(this,'id',{get:()=>id,set:v=>{id=v;if(callback)callback(['id',v]);}});this.get=p=>{if(!online)throw Error('connection lost');return values[p].slice()};Object.defineProperty(this,'property',{get:()=>this.prop,set:p=>{this.prop=p;}});this.callback=callback;subscriptions.push(this);}};
 vm.createContext(api);vm.runInContext(fs.readFileSync(__dirname+'/whitekeys-api.js','utf8'),api);
 return {api,state,midi,labels,values,tasks,subscriptions,setOnline:v=>online=v,flush:delay=>tasks.filter(t=>t.scheduled&&t.delay===delay).slice().forEach(t=>t.run()),change:()=>subscriptions.filter(s=>s.property).forEach(s=>s.callback(['root_note',values.root_note[0]]))};
}
let live=liveChain();live.state.init();live.api.init();
eq(live.subscriptions.filter(s=>s.property).map(s=>s.property),['root_note','scale_intervals','scale_name','scale_mode']);
live.midi.feed([144,64,91]);eq(live.midi.take(),[144,63,91]);
live.values.root_note=[2];live.values.scale_name=['Dorian'];live.values.scale_intervals=[0,2,3,5,7,9,10];live.change();live.flush(0);
live.midi.feed([128,64,39,144,64,77,128,64,23]);eq(live.midi.take(),[128,63,39,144,65,77,128,65,23]);
live.state.followselect(0);live.state.scaleselect(1);live.values.root_note=[7];live.change();live.flush(0);live.midi.feed([144,60,80,128,60,30]);eq(live.midi.take(),[144,62,80,128,62,30]);
live.state.followselect(1);live.midi.feed([144,60,80,128,60,30]);eq(live.midi.take(),[144,67,80,128,67,30]);
live.values.scale_mode=[0];live.change();live.flush(0);eq(live.labels.status_label,'Playing: G Dorian (7 notes)');eq(live.labels.source_status,'Following Live - Scale Mode off');
live.midi.feed([144,64,90]);eq(live.midi.take(),[144,70,90]);
live.values.scale_intervals=[0,2,4,7,9];live.change();live.flush(0);live.midi.feed([144,60,80,128,64,35,144,61,60,128,61,20]);eq(live.midi.take(),[144,67,80,128,70,35,144,61,60,128,61,20]);eq(live.labels.status_label,'Playing: G Dorian (5 notes)');eq(live.labels.source_status,'Following Live - Scale Mode off');
live.setOnline(false);live.change();live.flush(0);assert.match(live.labels.source_status,/Live unavailable/);checks++;
// Disconnect immediately detaches the old host observers, before retrying.
eq(live.subscriptions.filter(s=>s.property).length,0);
live.setOnline(true);live.values.scale_intervals=major.slice();live.values.root_note=[0];live.flush(1000);live.midi.feed([144,64,82,128,64,42]);eq(live.midi.take(),[144,64,82,128,64,42]);
live.api.notifydeleted();eq(live.subscriptions.filter(s=>s.property).length,0);eq(live.tasks.filter(t=>t.scheduled).length,0);
console.log('Live observer → state → MIDI message scenarios passed');
// API may become available only after device initialization.
live=liveChain();live.state.init();live.setOnline(false);live.api.init();assert.match(live.labels.source_status,/Live unavailable/);checks++;live.midi.feed([144,60,80,128,60,40]);eq(live.midi.take(),[144,60,80,128,60,40]);live.setOnline(true);live.flush(1000);live.midi.feed([144,64,88,128,64,32]);eq(live.midi.take(),[144,63,88,128,63,32]);live.api.notifydeleted();
// Channel independence and collision/retrigger release velocity at all 16 channels.
for(let ch=0;ch<16;ch++){
 c=make();c.configure(0,...minor);c.feed([144+ch,64,70,63,100,64,93,128+ch,64,10,63,20,64,44]);eq(c.take(),[144+ch,63,70,144+ch,63,100,144+ch,63,93,128+ch,63,44]);
}
// Object-loss callbacks can be the only host notification: no property event follows.
live=liveChain();live.state.init();live.api.init();live.midi.feed([144,64,90]);eq(live.midi.take(),[144,63,90]);
const oldObserver=live.subscriptions.find(s=>s.property);
live.setOnline(false);oldObserver.id=0;
assert.match(live.labels.source_status,/Live unavailable/);checks++;
live.midi.feed([144,60,80,128,60,15,128,64,37,144,61,70,128,61,29]);eq(live.midi.take(),[144,60,80,128,60,15,128,63,37,144,61,70,128,61,29]);
eq(live.tasks.filter(t=>t.scheduled).map(t=>t.delay),[1000]);
live.setOnline(true);live.values.root_note=[2];live.values.scale_name=['Dorian'];live.values.scale_intervals=[0,2,3,5,7,9,10];live.flush(1000);
live.midi.feed([144,60,82,128,60,33]);eq(live.midi.take(),[144,62,82,128,62,33]);
// A queued callback belonging to the detached observer must not disrupt recovery.
oldObserver.callback(['id',0]);eq(live.labels.status_label,'Playing: D Dorian (7 notes)');eq(live.tasks.filter(t=>t.scheduled).length,0);
live.state.followselect(0);live.state.scaleselect(1);live.subscriptions.find(s=>s.property).id=0;
live.midi.feed([144,64,83,128,64,34]);eq(live.midi.take(),[144,65,83,128,65,34]);
live.api.notifydeleted();eq(live.tasks.filter(t=>t.scheduled).length,0);
// Invalid song IDs must be rejected even when the host getters retain old data.
live=liveChain();live.state.init();live.api.init();live.subscriptions[0].id=0;live.change();live.flush(0);
assert.match(live.labels.source_status,/Live unavailable/);checks++;live.midi.feed([144,60,84,128,60,35]);eq(live.midi.take(),[144,60,84,128,60,35]);
eq(live.tasks.filter(t=>t.scheduled).map(t=>t.delay),[1000]);live.api.notifydeleted();eq(live.tasks.filter(t=>t.scheduled).length,0);
console.log(`${checks} total MIDI/API message assertions passed`);
// Spec #9: literal Continuous Degrees examples at the public raw MIDI seam.
for (const [ints,notes,pitches] of [
 [[0,2,3,5,6,7,9,10],[59,60,62,64,65,67,69,71,72,74],[58,60,62,63,65,66,67,69,70,72]],
 [[0,2,4,7,9],[59,60,62,64,65,67,69],[57,60,62,64,67,69,72]],
 [[0],[59,60,62,64],[48,60,72,84]],
 [[0,1,2,3,4,5,6,7,8,9,10,11],[60,62,64,65,67,69,71,72,74,76,77,79,81],[60,61,62,63,64,65,66,67,68,69,70,71,72]]
]) {
 c=make();c.configure(0,...ints);
 notes.forEach((n,i)=>{c.feed([144,n,91,128,n,27]);eq(c.take(),[144,pitches[i],91,128,pitches[i],27]);});
}
console.log(checks+' total MIDI/API and variable-scale assertions passed');
// #12 / VS18: Eight-degree white/black collisions retain all sixteen independent owners.
const octatonic=[0,2,3,5,6,7,9,10];
c=make();c.configure(0,...octatonic);
for(let ch=0;ch<16;ch++) {
 c.feed([144+ch,64,70,63,100,64,93]);
 eq(c.take(),[144+ch,63,70,144+ch,63,100,144+ch,63,93]);
}
for(let ch=0;ch<16;ch++) {
 c.feed([128+ch,64,10,63,20]);eq(c.take(),[]);
 c.feed([128+ch,64,44]);eq(c.take(),[128+ch,63,44]);
}
// FIFO retriggers and poly pressure follow each held target across a scale change.
c=make();c.configure(0,...octatonic);c.feed([147,64,81]);eq(c.take(),[147,63,81]);
c.configure(0,0);c.feed([147,64,97,163,64,92]);eq(c.take(),[147,84,97,163,63,92,163,84,92]);
c.feed([131,64,21,163,64,78,147,64,0]);eq(c.take(),[131,63,21,163,84,78,147,84,0]);
// VS21: Suppressed retriggers occupy their FIFO slot without emitting ghost releases.
c=make();c.configure(0,0);c.feed([144,72,88]);eq(c.take(),[]);
c.configure(0,...octatonic);c.feed([144,72,99,128,72,13]);eq(c.take(),[144,70,99]);
c.feed([128,72,47]);eq(c.take(),[128,70,47]);
c=make();c.configure(0,0);c.feed([144,50,80,128,50,22,144,52,89,128,52,31]);eq(c.take(),[144,0,89,128,0,31]);
c.configure(7,0);c.feed([144,69,91,128,69,32,144,71,92,128,71,33]);eq(c.take(),[144,127,91,128,127,32]);
c.configure(0,0,1,2,3,4,5,6,7,8,9,10,11);c.feed([144,0,90,128,0,34,144,127,93,128,127,35]);eq(c.take(),[144,25,90,128,25,34,144,99,93,128,99,35]);
// VS22: Running status, release velocities, real-time interleaving and unrelated MIDI survive.
c=make();c.configure(0,...octatonic);
c.feed([146,64,248,79,64,0,178,64,127,226,0,64,194,5,210,80,242,1,2,240,1,248,2,247]);
eq(c.take(),[248,146,63,79,146,63,0,178,64,127,226,0,64,194,5,210,80,242,1,2,240,1,248,2,247]);
// VS19/20: Real screen audition remains independent of variable scale and physical ignore.
for(const [x,y,pitch] of [[25,53,60],[100,10,63],[50,10,61]]) {
 device=editor();device.state.livescale(0,'Octatonic',1,...octatonic);device.state.blackselect(1);
 before=device.saved();device.click(x,y,1);eq(device.saved(),before);eq(device.midi.take(),[144,pitch,96]);eq(device.lights(),1);
 device.midi.tasks[0].run();eq(device.midi.take(),[128,pitch,0]);eq(device.lights(),0);
}
// Variable mapped octaves and channels keep the shared pitch-class light until last release.
device=editor();device.state.livescale(0,'Octatonic',1,...octatonic);
device.midi.feed([144,60,81,145,74,82]);eq(device.midi.take(),[144,60,81,145,72,82]);eq(device.lights(),1);
device.midi.feed([128,60,33]);eq(device.midi.take(),[128,60,33]);eq(device.lights(),1);
device.midi.feed([129,74,34]);eq(device.midi.take(),[129,72,34]);eq(device.lights(),0);
// Panic/system reset invalidate an already queued audition even if the new target collides.
for(const reset of [m=>m.panic(),m=>m.feed([255])]) {
 device=editor();device.state.livescale(0,'Octatonic',1,...octatonic);device.click(100,10,1);
 const stale=device.midi.tasks[0];device.midi.feed([145,74,83,176,64,127]);device.midi.take();reset(device.midi);
 const out=device.midi.take();
 if(out[0]===255)eq(out,[255]);
 else eq(out,[128,63,0,129,72,0,...Array.from({length:16},(_,ch)=>[176+ch,64,0,176+ch,123,0]).flat()]);
 eq(device.lights(),0);device.midi.feed([144,64,85]);eq(device.midi.take(),[144,63,85]);
 stale.runQueued();eq(device.midi.take(),[]);eq(device.lights(),1);
 device.midi.feed([128,64,49]);eq(device.midi.take(),[128,63,49]);eq(device.lights(),0);
}
// Live and mode transitions never retarget held notes, including pending poly pressure.
live=liveChain();live.state.init();live.api.init();live.values.scale_intervals=octatonic.slice();live.change();live.flush(0);
live.midi.feed([144,72,95]);eq(live.midi.take(),[144,70,95]);
live.values.root_note=[7];live.values.scale_intervals=[0];live.change();live.flush(0);
live.midi.feed([160,72,77,128,72,41,144,69,94,128,69,42]);eq(live.midi.take(),[160,70,77,128,70,41,144,127,94,128,127,42]);
live.api.notifydeleted();
console.log(checks+' final MIDI/API/variable performance assertions passed');

// #31: Observe both MIDI outlets while the real Scale Keyboard receives its messages.
function trackedInstrument() {
 const events=[];
 const device=instrument(message=>{
  if(['physical','playing','clear','clearvoice'].includes(message[0]))events.push(Array.from(message));
 });
 device.select('edit');
 return {...device,takeEvents:()=>events.splice(0)};
}
// In D Minor Pentatonic, two physical Es sound G and C in different octaves.
{
 const {state,midi,takeEvents}=trackedInstrument();
 state.livescale(2,'Minor Pentatonic',1,0,3,5,7,10);
 midi.feed([147,64,92,76,78]);
 eq(midi.take(),[147,67,92,147,84,78]);
 eq(takeEvents(),[
  ['playing',147,67,92],['physical',147,64,67,92],
  ['playing',147,84,78],['physical',147,76,84,78]
 ]);
 // A repeat after switching to Local C Minor keeps both targets for pressure,
 // then releases the earlier E first. A zero-velocity note-on releases the upper E.
 state.sourceselect(0);
 state.rootselect(0);
 state.scaleselect(1);
 midi.feed([147,64,80,163,64,47,131,64,34,147,76,0,163,64,40,131,64,16]);
 eq(midi.take(),[147,63,80,163,67,47,163,63,47,131,67,34,147,84,0,163,63,40,131,63,16]);
 eq(takeEvents(),[
  ['playing',147,63,80],['physical',147,64,63,80],
  ['playing',131,67,34],['physical',131,64,67,34],
  ['playing',147,84,0],['physical',147,76,84,0],
  ['playing',131,63,16],['physical',131,64,63,16]
 ]);
}
// In C Minor a silent Eb, followed by Pass, must release before the new Eb.
// The two playable keys share output 63 on each channel, in either release order.
for(const [first,last] of [[64,63],[63,64]]) {
 const {state,midi,takeEvents,lights}=trackedInstrument();
 state.livescale(0,'Minor',1,...minor);
 state.blackselect(1);
 for(let ch=0;ch<16;ch++) {
  midi.feed([144+ch,63,81]);
  eq(midi.take(),[]);
  eq(takeEvents(),[['physical',144+ch,63,-1,81]]);
 }
 eq(lights(),0);
 state.blackselect(0);
 for(let ch=0;ch<16;ch++) {
  const on=144+ch,off=128+ch;
  midi.feed([on,64,88,63,94,off,63,19,first,23]);
  eq(midi.take(),[on,63,88,on,63,94]);
  eq(takeEvents(),[
   ['playing',on,63,88],['physical',on,64,63,88],
   ['playing',on,63,94],['physical',on,63,63,94],
   ['physical',off,63,-1,19],['physical',off,first,63,23]
  ]);
 }
 for(let ch=0;ch<16;ch++) {
  eq(lights(),1);
  midi.feed([128+ch,last,40]);
  eq(midi.take(),[128+ch,63,40]);
  eq(takeEvents(),[['playing',128+ch,63,40],['physical',128+ch,last,63,40]]);
 }
 eq(lights(),0);
}
// Both out-of-range ends of a one-note scale occupy their own release slot.
for(const input of [50,71]) {
 const {state,midi,takeEvents}=trackedInstrument();
 state.livescale(0,'Custom',1,0);
 midi.feed([144,input,99]);
 state.livescale(0,'Major',1,...major);
 midi.feed([144,input,87,128,input,14,160,input,64,144,input,0]);
 eq(midi.take(),[144,input,87,160,input,64,144,input,0]);
 eq(takeEvents(),[
  ['physical',144,input,-1,99],
  ['playing',144,input,87],['physical',144,input,input,87],
  ['physical',128,input,-1,14],
  ['playing',144,input,0],['physical',144,input,input,0]
 ]);
}
// Audition can finish while the same physical target is held. Clearing channel
// one then drops its pending release and timer without affecting channel two.
{
 const {state,midi,takeEvents,lights}=trackedInstrument();
 state.livescale(0,'Minor',1,...minor);
 state.audition(3);
 midi.feed([144,64,80]);
 midi.tasks[0].run();
 eq(midi.take(),[144,63,96,144,63,80]);
 eq(takeEvents(),[['playing',144,63,96],['playing',144,63,80],['physical',144,64,63,80]]);
 state.audition(3);
 midi.feed([145,64,91,176,123,0,128,64,14]);
 eq(midi.take(),[144,63,96,145,63,91,176,123,0]);
 eq(takeEvents(),[
  ['playing',144,63,96],['playing',145,63,91],['physical',145,64,63,91],['clearvoice',0]
 ]);
 eq(lights(),1);
 midi.feed([144,64,94]);
 midi.tasks[1].runQueued();
 midi.feed([129,64,35,128,64,36]);
 eq(midi.take(),[144,63,94,129,63,35,128,63,36]);
 eq(takeEvents(),[
  ['playing',144,63,94],['physical',144,64,63,94],
  ['playing',129,63,35],['physical',129,64,63,35],
  ['playing',128,63,36],['physical',128,64,63,36]
 ]);
 eq(lights(),0);
}
// Panic and system reset clear all inputs once. Neither the old physical
// releases nor an already queued Audition can close a fresh voice.
for(const panic of [true,false]) {
 const {state,midi,takeEvents,lights}=trackedInstrument();
 state.livescale(0,'Minor',1,...minor);
 midi.feed([144,64,75,63,88]);
 state.audition(3);
 const old=midi.tasks[0];
 midi.take();takeEvents();
 if(panic)midi.panic();else midi.feed([255]);
 midi.feed([128,64,32,63,29]);
 const silence=Array.from({length:16},(_,ch)=>[176+ch,64,0,176+ch,123,0]).flat();
 eq(midi.take(),panic?[128,63,0,...silence]:[255]);
 eq(takeEvents(),panic?[['clear'],['playing',128,63,0]]:[['clear']]);
 eq(lights(),0);
 midi.feed([144,64,82]);
 old.runQueued();
 midi.feed([128,64,51]);
 eq(midi.take(),[144,63,82,128,63,51]);
 eq(takeEvents(),[
  ['playing',144,63,82],['physical',144,64,63,82],
  ['playing',128,63,51],['physical',128,64,63,51]
 ]);
}
console.log(checks+' total assertions including physical Scale Keyboard messages');

// #32: Physical E follows Continuous Degrees across octaves. The labels,
// next Root and Play click all move together, even after note-off.
function outputs(d){return d.paint().labels.filter(l=>l.size===17).map(l=>l.text)}
{
 const d=pentatonic();
 d.midi.feed([147,64,88]);
 eq(d.midi.take(),[147,67,88]);
 eq(d.ui.key_status,'Key E → G · Degree 3');
 eq(d.ui.root_status,'Root +1 oct  A → D↑');
 d.midi.feed([147,76,94]);
 eq(d.midi.take(),[147,84,94]);
 eq(outputs(d),['G','A','C','D','F','G','A']);
 eq(d.ui.key_status,'Key E → C · Degree 5');
 eq(d.ui.root_status,'Root +1 oct  F → D↑');
 eq(d.paint().labels.filter(l=>l.text==='↑'&&l.x>166&&l.x<190).length,1);
 d.midi.feed([147,76,0]);
 eq(d.midi.take(),[147,84,0]);
 auditionAt(d,133,79,84);
 auditionAt(d,180,79,86);
 eq(d.ui.key_status,'Key F → D↑ · Degree 1');
 // Below MIDI 60, the arrow still identifies the next Root relative to the last white input.
 d.midi.feed([131,64,39,147,48,82,131,48,29]);
 eq(d.midi.take(),[131,67,39,147,45,82,131,45,29]);
 eq(d.ui.root_status,'Root +1 oct  E → D↑');
 eq(d.paint().labels.filter(l=>l.text==='↑'&&l.x>119&&l.x<142).length,1);
 auditionAt(d,133,79,50);
 eq(d.ui.key_status,'Key E → D↑ · Degree 1');
 d.midi.feed([147,52,86]);
 eq(d.midi.take(),[147,50,86]);
 eq(d.ui.key_status,'Key E → D · Degree 1');
 eq(d.ui.root_status,'Root  C3 (60) → D↑');
 eq(d.paint().labels.some(l=>l.text==='↑'),false);
 d.midi.feed([131,52,42]);
 eq(d.midi.take(),[131,50,42]);
 auditionAt(d,133,79,50);
}

// Presses in Edit count too. A black key, a new Sounding Scale, a screen
// audition and a source warning all preserve the last white input octave.
{
 const d=instrument();
 d.select('edit');
 d.midi.feed([145,76,81,144,61,90]);
 eq(d.midi.take(),[145,76,81,144,61,90]);
 d.state.livescale(2,'Minor Pentatonic',1,0,3,5,7,10);
 d.state.blackselect(1);
 d.state.apistatus('Offline');
 auditionAt(d,133,79,64,1);
 d.select('play');
 eq(d.ui.source_status,'Live unavailable');
 eq(d.ui.status_label,'Playing: D Minor Pentatonic (5 notes)');
 eq(outputs(d),['G','A','C','D','F','G','A']);
 eq(d.ui.key_status,'Key E → C · Degree 5');
 eq(d.ui.root_status,'Root +1 oct  F → D↑');
 d.midi.feed([129,76,28,128,61,37,144,49,88,49,0]);
 eq(d.midi.take(),[129,76,28,128,61,37]);
 auditionAt(d,133,79,84);
 d.state.livescale(0,'Major',1,...major);
 eq(d.ui.source_status,'Following Live');
 eq(d.ui.status_label,'Playing: C Major (7 notes)');
 eq(d.ui.root_status,'Root  C5 (84) → C↑');
 d.midi.feed([144,76,85,128,76,40]);
 eq(d.midi.take(),[144,76,85,128,76,40]);
}

// Readouts remember the choice. Play lights remember only sounding input
// owners in this exact octave, while Edit lights remember sounding outputs.
function playLights(d){
 const scene=d.paint();
 return scene.labels.filter(l=>l.y===21&&faceAt(scene,l.x,l.size===10?16:43).join()==='255,190,87')
  .map(l=>l.text);
}
function editLights(d){
 const scene=d.paint();
 return scene.labels.filter(l=>faceAt(scene,l.x,l.y-6).join()==='247,194,105').map(l=>l.text);
}
{
 const d=pentatonic(),saved=d.saved(),changes={...d.changes};
 d.midi.feed([147,64,91,76,89,77,95]);
 eq(d.midi.take(),[147,67,91,147,84,89,147,86,95]);
 eq(playLights(d),['E','F']);
 d.select('edit');eq(editLights(d),['C','D','G']);
 d.midi.feed([147,76,0]);eq(d.midi.take(),[147,84,0]);
 d.select('play');eq(playLights(d),['F']);
 d.midi.feed([131,77,31]);eq(d.midi.take(),[131,86,31]);
 eq(outputs(d),['G','A','C','D','F','G','A']);
 eq(playLights(d),[]);
 d.midi.feed([144,61,82]);eq(d.midi.take(),[144,61,82]);eq(playLights(d),[]);
 d.midi.feed([145,60,78]);eq(d.midi.take(),[145,62,78]);
 eq(playLights(d),['C','E','C#']);
 d.midi.feed([129,60,35,131,64,38,128,61,29]);
 eq(d.midi.take(),[129,62,35,131,67,38,128,61,29]);
 eq(playLights(d),[]);eq(d.saved(),saved);eq(d.changes,changes);
}

// #33: save in Edit with a held upper E and both kinds of Audition sounding.
{
 const d=pentatonic(),before=d.saved();
 d.midi.feed([147,76,88]);d.click(166,53);
 eq(playLights(d),['E','F']);
 d.select('edit');d.click(119,53,1);
 eq(d.midi.take(),[147,84,88,144,86,96,144,64,96]);
 eq(editLights(d),['C','D','E']);eq(d.midi.tasks.length,2);
 const saved=d.saved();
 eq(saved[0],4);eq(saved,before);
 const fresh=instrument();
 fresh.state.setvalueof(...saved);
 eq(fresh.saved(),saved);eq([fresh.ui.play_view,fresh.ui.edit_view],[1,0]);
 eq(fresh.ui.key_status,'Select a key');
 eq(outputs(fresh),['D','F','G','A','C','D','F']);eq(playLights(fresh),[]);
 fresh.select('edit');eq(editLights(fresh),[]);
 eq(fresh.midi.tasks.length,0);
 fresh.midi.feed([131,76,32]);eq(fresh.midi.take(),[]);
}

// C Minor: E and Eb share 63. Each timer releases only its own indication,
// even if a remaining physical press prevents any raw MIDI note-off.
{
 const d=instrument();
 d.state.livescale(0,'Minor',1,...minor);
 d.midi.feed([144,64,80,63,83]);
 eq(playLights(d),['E','Eb']);
 d.hit(133,79);d.hit(109,48);
 eq(d.midi.take(),[144,63,80,144,63,83,144,63,96,144,63,96]);
 d.midi.feed([128,64,32]);
 eq(playLights(d),['E','Eb']);
 d.midi.tasks[0].run();eq(playLights(d),['Eb']);
 d.midi.tasks[1].run();eq(playLights(d),['Eb']);
 eq(d.midi.take(),[]);
 d.select('edit');eq(editLights(d),['Eb']);
 d.hit(109,48,1);d.hit(109,48,1);
 eq(d.midi.take(),[144,63,96,144,63,96]);
 d.midi.tasks[2].run();eq(d.ui.key_status,'Audition Eb');
 d.midi.tasks[3].run();eq(d.ui.key_status,'Scale locked');
 eq(editLights(d),['Eb']);eq(d.midi.take(),[]);
 d.midi.feed([128,63,47]);eq(d.midi.take(),[128,63,47]);
 eq(editLights(d),[]);d.select('play');eq(playLights(d),[]);
}

// Play and Edit can audition E together. The first timer clears only the Play light.
{
 const d=instrument();
 d.hit(133,79);
 d.select('edit');d.hit(133,79,1);
 eq(d.midi.take(),[144,64,96,144,64,96]);
 d.midi.tasks[0].run();
 eq(d.midi.take(),[]);eq(d.ui.key_status,'Audition E');eq(editLights(d),['E']);
 d.select('play');eq(playLights(d),[]);
 d.midi.tasks[1].run();eq(d.midi.take(),[128,64,0]);
 d.select('edit');eq(editLights(d),[]);
}

// A silent white press still sets the octave. The first reachable Root can
// be many octaves away at the bottom, and absent at the top.
{
 const d=instrument();d.state.livescale(0,'Custom',1,0);
 d.midi.feed([144,0,81,0,0]);
 eq(d.midi.take(),[]);eq(playLights(d),[]);
 eq(outputs(d),['—','—','—','—','—','—','—']);
 eq(d.ui.root_status,'Root  E2 (52) → C↑');
 d.midi.feed([144,50,81]);
 eq(d.midi.take(),[]);eq(playLights(d),[]);
 eq(outputs(d),['—','—','C','C','C','C','C']);
 eq(d.ui.key_status,'Key D → — · Out of range');
 eq(d.ui.root_status,'Root +1 oct  E → C↑');
 d.midi.feed([144,52,89,128,50,34]);
 eq(d.midi.take(),[144,0,89]);eq(playLights(d),['E']);
 eq(d.ui.root_status,'Root +1 oct  F → C↑');
 d.midi.feed([128,52,31,144,71,85]);
 eq(d.midi.take(),[128,0,31]);eq(playLights(d),[]);
 eq(d.ui.root_status,'No upper root');
 d.midi.feed([144,71,0,127,100,127,0]);
 eq(d.midi.take(),[]);eq(playLights(d),[]);
 eq(d.ui.root_status,'No upper root');
 eq(outputs(d),['—','—','—','—','—','—','—']);
 d.hit(322,79);eq(d.ui.key_status,'Key B → — · Out of range');
 d.hit(298,48);eq(d.ui.key_status,'Key Bb → — · Out of range');
 eq(d.midi.take(),[]);eq(playLights(d),[]);
 auditionAt(d,62,48,121);
 d.state.livescale(0,'Major',1,...major);
 eq(outputs(d),['C','D','E','F','G','—','—']);
 eq(d.ui.root_status,'No upper root');
 auditionAt(d,228,79,127);
}

// Moving within the same keyboard up to the next Root needs only the
// changed readout. A repeated note never republishes an unchanged map.
{
 const maps=[],panel=[];
 const d=instrument(a=>{if(a[0]==='keymap')maps.push(Array.from(a))},(name,text)=>panel.push([name,text]));
 d.state.livescale(2,'Minor Pentatonic',1,0,3,5,7,10);
 maps.length=panel.length=0;
 d.midi.feed([144,62,91,64,92,64,93,128,62,28,64,29,64,30]);
 eq(d.midi.take(),[144,65,91,144,67,92,144,67,93,128,65,28,128,67,30]);
 eq(maps,[]);
 eq(panel,[['key_status','Key D → F · Degree 2'],['key_status','Key E → G · Degree 3']]);
 // Crossing the A Root in either direction changes its marker, even
 // though both inputs are in the same physical octave.
 d.midi.feed([144,69,78]);eq(d.ui.root_status,'Root  F4 (77) → D↑');
 d.midi.feed([144,67,80]);eq(d.ui.root_status,'Root +1 oct  A → D↑');
 eq(d.midi.take(),[144,74,78,144,72,80]);
}

// A Host handoff refreshes the Follower's own visible octave. Neither a
// second Follower nor a lost connection inherits any of its active inputs.
{
 const d=instrument(),other=instrument();
 const host={set:'set-A',id:'first',session:'one',host:1,kind:'Local',blocked:0,label:'Piano'};
 const next={...host,id:'second',session:'two',label:'Bass',transfer:'handoff'};
 for(const [i,f] of [d,other].entries()){
  f.state.sharingcontext('set-A','session-'+i,'runtime-'+i);
  f.state.sourceselect(2);
  f.state.sharingdirectory(JSON.stringify([host]));
  f.state.sharingsnapshot(JSON.stringify({...host,revision:1,root:2,mask:1193,name:'Minor Pentatonic'}));
 }
 d.midi.feed([147,76,83]);eq(d.midi.take(),[147,84,83]);
 eq(playLights(d),['E']);eq(playLights(other),[]);
 eq(outputs(other),['D','F','G','A','C','D','F']);
 d.state.sharingdirectory('[]');
 eq(d.ui.source_status,'Waiting for Host');
 eq(outputs(d),['G','A','C','D','F','G','A']);
 d.state.sharingdirectory(JSON.stringify([next]));
 d.state.sharingsnapshot(JSON.stringify({...next,revision:1,root:0,mask:1453,name:'Minor'}));
 eq(d.ui.source_status,'Following Bass');
 eq(d.ui.status_label,'Playing: C Minor (7 notes)');
 eq(outputs(d),['C','D','Eb','F','G','Ab','Bb']);
 eq(d.ui.key_status,'Key E → Eb · Degree 3');eq(playLights(d),['E']);
 d.select('edit');eq(editLights(d),['C']);
 d.midi.feed([147,76,97,131,76,37]);eq(d.midi.take(),[147,75,97,131,84,37]);
 eq(editLights(d),['Eb']);d.select('play');eq(playLights(d),['E']);
 d.midi.feed([131,76,44]);eq(d.midi.take(),[131,75,44]);eq(playLights(d),[]);
 auditionAt(d,133,79,75);
}

// A suppressed press and another channel cannot release the new owner.
{
 const d=instrument();d.state.blackselect(1);
 d.midi.feed([144,63,88]);eq(playLights(d),[]);
 d.state.blackselect(0);
 d.midi.feed([144,63,77,145,63,81,128,63,36,177,123,0]);
 eq(d.midi.take(),[144,63,77,145,63,81,177,123,0]);eq(playLights(d),['Eb']);
 d.hit(133,79);d.select('panic');eq(playLights(d),[]);
 eq(d.midi.take().slice(0,9),[144,64,96,128,63,0,128,64,0]);
 d.midi.feed([144,64,84]);d.midi.tasks[0].runQueued();eq(playLights(d),['E']);
 d.midi.feed([255]);eq(d.midi.take(),[144,64,84,255]);eq(playLights(d),[]);
}
console.log(checks+' total assertions including octave tracking, key lights and Host handoff');
