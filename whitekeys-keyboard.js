// Native Max jsui, no browser or external dependencies.
autowatch=0;inlets=1;outlets=1;
mgraphics.init();mgraphics.relative_coords=0;mgraphics.autofill=0;
var root=0,membership=2741,held={},whitePC=[0,2,4,5,7,9,11],blackPC=[1,3,6,8,10],blackPos=[1,2,4,5,6];
var pitchNames=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
var editing=false,locked=true,base=60,upper=-1,outputs=[],selected=-1,preview=-1;
var heldInputs={},playAuditions={},editAuditions={};
var shown={};
// Stage labels for the immediately following physical or view message.
function keymap(n,nextRoot){
    base=Number(n);upper=Number(nextRoot);
    outputs=Array.prototype.slice.call(arguments,2);
}
function isUpperRoot(pc){return base+pc===upper;}
function selectedText(){
    if(selected<0)return 'Select a key';
    var out=outputs[selected],name=pitchNames[selected],start='Key '+name+' → ';
    if(out===undefined)return start+'— · Unavailable';
    if(base+selected>127)return start+'— · Out of range';
    if(blackPC.indexOf(selected)>=0)return start+(out>=0?name+' · Pass':'— · Ignored');
    if(out<0)return start+'— · Out of range';
    var degree=1,interval=(out-root+12)%12;
    for(var i=0;i<interval;i++)if(membership&(1<<i))degree++;
    return start+pitchNames[out%12]+(isUpperRoot(selected)?'↑':'')+' · Degree '+degree;
}
function readout(){
    var hint='No upper root';
    if(upper>=0){
        var key=pitchNames[upper%12];
        hint=upper<base+12?'Root +1 oct  '+key:'Root  '+key+(Math.floor(upper/12)-2)+' ('+upper+')';
        hint+=' → '+pitchNames[root]+'↑';
    }
    var editText=locked?'Scale locked':'Root '+pitchNames[root]+' locked';
    if(preview>=0)editText='Audition '+pitchNames[preview];
    setlabel('key_status',editing?editText:selectedText());
    setlabel('root_status',editing?'Option-click to audition':hint);
}
function setlabel(name,value){
    if(shown[name]===value)return;
    shown[name]=value;
    setpanel(name,value);
}
function setpanel(name,value){
    var target=this.patcher.getnamed(name);
    if(target)target.message('set',value);
}
function editlock(v){locked=Number(v)===1;if(editing)readout();}
function init(){viewselect(0);}
function viewselect(v){
    editing=Number(v)===1;preview=-1;
    setpanel('play_view',editing?0:1);
    setpanel('edit_view',editing?1:0);
    readout();
    mgraphics.redraw();
}
function view(r,m){root=Number(r);membership=Number(m);readout();mgraphics.redraw();}
function playing(s,n,v){
    var ch=Number(s)&15,key=ch+':'+n;
    if((Number(s)&240)===144&&v>0)held[key]=1;
    else delete held[key];
    if(editing)mgraphics.redraw();
}
function clearAuditions(){playAuditions={};editAuditions={};preview=-1;}
function clear(){held={};heldInputs={};clearAuditions();selected=-1;readout();mgraphics.redraw();}
function clearvoice(ch){
    for(var k in held)if(Number(k.split(':')[0])===Number(ch))delete held[k];
    for(k in heldInputs)if(Number(k.split(':')[0])===Number(ch))delete heldInputs[k];
    if(Number(ch)===0){clearAuditions();readout();}
    mgraphics.redraw();
}
function lit(pc){for(var k in held)if(Number(k.split(':')[1])%12===pc)return true;return false;}
function inputLit(pc){
    var input=base+pc;
    if(playAuditions[input])return true;
    for(var k in heldInputs)if(Number(k.split(':')[1])===input)return true;
    return false;
}
function size(){return [box.rect[2]-box.rect[0],box.rect[3]-box.rect[1]];}
function color(a){mgraphics.set_source_rgba(a[0],a[1],a[2],a.length>3?a[3]:1);}
function label(text,mid,y,points,ink,bold){
    color(ink);
    if(bold)mgraphics.select_font_face('Arial','bold');
    else mgraphics.select_font_face('Arial');
    mgraphics.set_font_size(points);
    mgraphics.move_to(mid-mgraphics.text_measure(text)[0]/2,y);
    mgraphics.show_text(text);
}
var ivory=[[0,0xb8b9b0],[.09,0xdddcd3],[.67,0xf4f1e8],[1,0xeae8df]];
var amber=[[0,0xd79338],[.15,0xf6b34c],[.68,0xffbe57],[1,0xffbe57]];
var mint=[[0,0x4da685],[.13,0x76cfaa],[.68,0x93ebc6],[1,0x84e4bb]];
function gradient(stops,height){
    var pattern=mgraphics.pattern_create_linear(0,0,0,height);
    for(var i=0;i<stops.length;i++){
        var rgb=stops[i][1];
        pattern.add_color_stop_rgba(stops[i][0],(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,1);
    }
    return pattern;
}
function face(x,y,w,h){
    mgraphics.rectangle_rounded(x,y,w,h,3,3);mgraphics.fill();
}
function whiteKey(key,paints){
    // Inset every left edge and the final right edge at B.
    var pc=key.pc,x=key.x+1,w=key.w-(pc===11?2:1),h=key.h;
    var mid=x+w/2,out=outputs[pc],isRoot=out>=0&&out%12===root,arrow=isUpperRoot(pc);
    var on=inputLit(pc),cap=h-(on?4:6);
    color(on?[.69,.47,.17]:isRoot?[.30,.62,.50]:[.66,.66,.62]);face(x,1,w,h-2);
    mgraphics.set_source(on?paints.amber:isRoot?paints.mint:paints.ivory);face(x,1,w,cap);
    color([1,1,1,.44]);mgraphics.rectangle(x+3,cap,w-6,1);mgraphics.fill();
    label(pitchNames[pc],mid,21,11,on?[.41,.24,.07]:isRoot?[.13,.36,.28]:[.33,.35,.33],true);
    var text=out>=0?pitchNames[out%12]:'—';
    label(text,mid-(arrow&&text.length>1?3:0),h-9,17,[.09,.14,.14],true);
    if(arrow)label('↑',mid+15,h-10,16,[.09,.14,.14],true);
}
var ebony=[[0,0x242829],[.16,0x303535],[.84,0x191c1d],[1,0x242728]];
function blackKey(key,paints){
    var pc=key.pc,x=key.x,w=key.w,h=key.h;
    var mid=x+w/2,pass=outputs[pc]>=0,on=inputLit(pc);
    color([0,0,0,.15]);face(x-1,0,w+3,h+2);
    color([.04,.05,.05]);face(x,0,w,h);
    color(on?[.72,.47,.15]:[.06,.08,.08]);face(x+1,0,w-2,h-1);
    if(on)color([1,190/255,87/255]);
    else mgraphics.set_source(paints.ebony);
    face(x+2,0,w-4,h-(on?3:5));
    color([1,1,1,on ? .45 : .13]);mgraphics.set_line_width(1);
    mgraphics.move_to(x+3.5,2);mgraphics.line_to(x+3.5,h-6.5);mgraphics.line_to(x+w-5,h-6.5);mgraphics.stroke();
    label(pitchNames[pc],mid,21,10,on?[.09,.14,.14]:pass?[.88,.90,.89]:[.51,.54,.54],true);
    if(!pass){
        color([.69,.71,.71]);mgraphics.set_line_width(1.2);
        mgraphics.move_to(mid-7,24);mgraphics.line_to(mid+7,11);mgraphics.stroke();
    }
}
function editKey(key){
    var inset=key.black?0:1,x=key.x+inset,w=key.w-2*inset,h=key.h,pc=key.pc;
    var member=(membership&(1<<((pc-root+12)%12)))!==0,on=lit(pc);
    var bg=key.black?(member?[120/255,153/255,104/255]:[27/255,32/255,29/255]):
        (member?[208/255,220/255,202/255]:[130/255,140/255,134/255]);
    color(on?[0.97,0.76,0.41]:bg);face(x,0,w,h);
    color([41/255,46/255,44/255]);mgraphics.set_line_width(.7);
    mgraphics.rectangle_rounded(x+.5,.5,w-1,h-1,3,3);mgraphics.stroke();
    if(pc===root){color([224/255,180/255,113/255]);mgraphics.rectangle(x+2,h-3,w-4,2);mgraphics.fill();}
    var ink=key.black&&!member&&!on?[.94,.97,.92]:[.11,.17,.13];
    label(pitchNames[pc],x+w/2,h-8,key.black?10:12,ink,member);
}
// The same bounds govern drawing and hit testing. Black keys sit above white keys.
var edges=[0,48,95,142,190,237,284,332];
function keyBounds(){
    var dim=size(),width=dim[0],height=dim[1],keys=[],i;
    var w=width/7,cap=editing?w*.58:width*25/332;
    for(i=0;i<7;i++){
        var left=editing?i*w:edges[i]*width/332;
        var right=editing?(i+1)*w:edges[i+1]*width/332;
        keys.push({pc:whitePC[i],x:left,w:right-left,h:height,black:false});
    }
    for(i=0;i<5;i++){
        var mid=editing?blackPos[i]*w:(edges[blackPos[i]]+.5)*width/332;
        keys.push({pc:blackPC[i],x:mid-cap/2,w:cap,h:height*(editing ? .61 : 35/62),black:true});
    }
    return keys;
}
function paint(){
    var keys=keyBounds(),dim=size(),h=dim[1];
    // Share gradients within one native drawing context.
    var paints=editing?null:{
        ivory:gradient(ivory,h-6),mint:gradient(mint,h-6),
        amber:gradient(amber,h-4),ebony:gradient(ebony,keys[7].h-5)
    };
    color([.08,.10,.10]);face(0,0,dim[0],dim[1]);
    for(var i=0;i<keys.length;i++){
        var k=keys[i];
        if(editing)editKey(k);
        else if(k.black)blackKey(k,paints);
        else whiteKey(k,paints);
    }
}
function onclick(x,y,but,cmd,shift,capslock,option,ctrl){
    var keys=keyBounds(),pc=-1;
    for(var i=keys.length-1;i>=0;i--){
        var k=keys[i];
        if(x>=k.x&&x<k.x+k.w&&y>=0&&y<k.h){pc=k.pc;break;}
    }
    if(pc<0)return;
    if(editing){
        if(option)editAuditions[pc]=(editAuditions[pc]||0)+1;
        preview=option?pc:-1;
        readout();
        outlet(0,option?'audition':'toggle',pc);
        return;
    }
    selected=pc;
    readout();
    if(outputs[pc]>=0){
        var input=base+pc;
        playAuditions[input]=(playAuditions[input]||0)+1;
        outlet(0,'playnote',outputs[pc],input);
        mgraphics.redraw();
    }
}
function onresize(){mgraphics.redraw();}
function previewend(input,n){
    // The owner follows the original click even when the view has changed.
    var fromEdit=input<0,owners=fromEdit?editAuditions:playAuditions;
    var key=fromEdit?n-60:input;
    if(!owners[key]||--owners[key]>0)return;
    delete owners[key];
    if(fromEdit&&key===preview){preview=-1;readout();}
    if(!editing&&input>=base&&input<base+12)mgraphics.redraw();
}

// A physical key and the output sounding for it can have different lifetimes.
function physical(s, input, output, velocity) {
    var key = (s & 15) + ':' + input, pressed = (s & 240) === 144 && velocity > 0;
    // MIDI already pairs releases with the original output, including silent ones.
    if (output >= 0) {
        if (pressed) heldInputs[key] = (heldInputs[key] || 0) + 1;
        else if (--heldInputs[key] === 0) delete heldInputs[key];
    }
    if (input < base || input >= base + 12) return;
    if (pressed) selected = input - base;
    if (editing) return;
    if (pressed) readout();
    if (pressed || output >= 0) mgraphics.redraw();
}
