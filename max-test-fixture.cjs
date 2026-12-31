// Max outlets can emit one list or a selector followed by its arguments.
function maxMessage(args) {
 return args.length===1&&Array.isArray(args[0])?Array.from(args[0]):args;
}

function deliver(target,args,events) {
 const message=maxMessage(args);
 if(events)events.push(message);
 target[message[0]](...message.slice(1));
}

// Each MIDI instance schedules its own one-shot Audition timers.
function auditionTask(timers) {
 return function Task(callback) {
  this.cancelled=false;
  this.schedule=delay=>{this.delay=delay;timers.push(this)};
  this.cancel=()=>{this.cancelled=true};
  this.run=()=>{if(!this.cancelled)callback()};
  this.runQueued=callback; // Max may have queued the callback before cancellation.
 };
}

module.exports={maxMessage,deliver,auditionTask};
