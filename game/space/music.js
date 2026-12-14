// Original pentatonic and modal figures, with one clock shared by music and effects.
const themes={
 garden:[65,.82,0,4,7,12,9,4,7,14],scope:[60,1.1,0,7,14,12,16,19,14,7],
 engine:[48,.51,0,7,12,3,10,12,7,3],battle:[45,.31,0,12,7,3,10,7,14,12],
 station:[57,.74,0,4,7,14,12,7],ship:[62,.82,7,11,14,19,14,12,11,4],
 launch:[48,.38,0,7,12,16,19,24,26,28],travel:[55,.44,0,12,16,19,23,14,9],
 mercury:[61,.53,0,12,7,16,14,21],venus:[60,.77,4,7,9,14,19,14,9,7],
 moon:[62,1.12,12,7,2,4,7,11,14,19],mars:[50,.79,0,7,10,14,15,14,10,7],
 temple:[57,.88,0,3,10,14,19,15,10],cosmi:[60,.5,0,7,14,16,21,19,16,14],
 jupiter:[46,.65,0,12,7,9,14,21,19],saturn:[59,.96,12,14,19,23,19,14,7],
 uranus:[63,.58,7,12,14,16,19,24,19],neptune:[53,.93,15,12,10,7,3,7,14],
 pluto:[55,1.14,12,11,7,4,2,4,7,14],finale:[60,.56,4,12,14,16,19,21,26,24]
};
export function orchestra(api){
 let ctx,bus,next=0,i=0,last='';
 function unlock(){
  if(!window.AudioContext)return;
  if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function tone(pitch,len,vol,delay=0,shape='sine'){
  if(!bus)return;
  const t=ctx.currentTime+delay,osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.frequency.value=440*2**((pitch-69)/12);osc.type=shape;
  amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(vol,t+Math.min(.19,len*.12));amp.gain.exponentialRampToValueAtTime(.00001,t+len);
  osc.connect(amp);amp.connect(bus);osc.start(t);osc.stop(t+len+.03);osc.onended=()=>{osc.disconnect();amp.disconnect();};
 }
 function cue(notes=[72,79,84]){notes.forEach((n,j)=>tone(n,.62,.13,j*.098));}
 function zap(){
  if(!bus)return;
  const osc=ctx.createOscillator(),amp=ctx.createGain(),now=ctx.currentTime;
  osc.type='triangle';osc.frequency.setValueAtTime(1280,now);
  osc.frequency.exponentialRampToValueAtTime(145,now+.14);
  amp.gain.setValueAtTime(.16,now);amp.gain.exponentialRampToValueAtTime(.0001,now+.16);
  osc.connect(amp);amp.connect(bus);osc.start(now);osc.stop(now+.18);
  osc.onended=()=>{osc.disconnect();amp.disconnect();};
 }
 function tick(dt,place,enabled,listen=false){
  if(!bus)return;
  const sound=api.save.soundEffects,music=api.music?.getState?.();
  const gain=enabled&&!music?.playing&&!document.hidden&&sound?.enabled!==false?(music?.volume??.62)*(sound?.volume??.55):0;
  bus.gain.setTargetAtTime(gain,ctx.currentTime,.11);
  if(place!==last){i=next=0;last=place;}
  next-=dt;if(!gain||next>0||listen)return;
  const [base,beat,...notes]=themes[place]||themes.ship;
  const key=base+[0,5,-2,0][Math.floor(i/notes.length)%4];next=beat;
  if(i%4===0){tone(key-12,beat*5,.109);tone(key+7,beat*4,.045);}
  const n=key+notes[i%notes.length];
  tone(n,beat*2,.086,0,['neptune','pluto'].includes(place)?'triangle':'sine');
  tone(n+12,beat*1.7,.036,beat*.48);i++;
 }
 return {unlock,cue,zap,tick,dispose(){ctx?.close().catch(()=>{});}};
}
