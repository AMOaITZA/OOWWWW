import {combo} from './jazz.js';
const scores={
 quarter:[.40,[0,3,7,10,9,7,3,2],'triangle'],music:[.29,[7,10,12,15,14,10,9,7],'sawtooth'],
 cafe:[.49,[3,7,10,7,2,5,9,7],'sine'],fair:[.24,[0,4,7,12,9,7,4,2],'triangle'],
 gym:[.26,[0,0,7,5,3,7,9,5],'triangle'],river:[.58,[0,7,9,7,2,5,7,3],'sine'],
 terrace:[.68,[7,10,14,12,9,7,3,2],'sine']
};
export function cityAudio(api){
 let group,ctx,bus,rainGain,rainSource,next=0,beat=0,previous='';
 function unlock(){try{ctx??=new AudioContext();if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 function note(pitch,type,level,length,delay=0){
  if(!ctx||!bus)return;const at=ctx.currentTime+delay;
  const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.value=440*2**((pitch-69)/12);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(level,at+.02);env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02);osc.onended=()=>{env.disconnect();osc.disconnect();};
 }
 function splash(){
  if(!bus)return;
  // Two short rising air bubbles on impact.
  for(const [freq,delay] of [[345,0],[530,.072]]){
   const at=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
   osc.frequency.setValueAtTime(freq,at);
   osc.frequency.exponentialRampToValueAtTime(freq*1.78,at+.09);
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.128,at+.008);
   env.gain.exponentialRampToValueAtTime(.0001,at+.14);
   osc.connect(env).connect(bus);osc.start(at);osc.stop(at+.16);
  }
 }
 function rain(level){
  if(!rainSource&&level>0){
   const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=buffer.getChannelData(0);
   let previous=0;for(let i=0;i<samples.length;i++){previous=(previous+(Math.random()-.5)*.18)/1.025;samples[i]=previous;}
   rainSource=ctx.createBufferSource();rainSource.buffer=buffer;rainSource.loop=true;
   rainGain=ctx.createGain();rainGain.gain.value=0;rainSource.connect(rainGain);rainGain.connect(bus);rainSource.start();
  }
  rainGain?.gain.setTargetAtTime(level,ctx.currentTime,.4);
 }
 function tick(dt,area,phase,distance,enabled,raining,elapsed){
  if(!ctx||ctx.state!=='running')return;
  const player=api.music?.getState?.(),settings=api.save.soundEffects;
  const level=enabled&&!document.hidden&&!player?.playing&&settings?.enabled!==false?(settings?.volume??.55)*(player?.volume??.65)*(.3+.52*Math.max(0,1-distance/160)):0;
  rain(raining&&level>0?.24:0);
  bus.gain.setTargetAtTime(level,ctx.currentTime,.15);
  if(group&&(!level||area!=='quartet')){group.stop();group=null;}
  if(!level){next=0;return;}
  if(area==='quartet'){
   group??=combo(ctx,bus);group.advance(elapsed);previous=area;next=0;
   return;
  }
  next-=dt;if(previous===area&&next>0)return;
  if(previous!==area){previous=area;beat=0;next=0;}
  const [tempo,melody,type]=scores[area]||scores.quarter;
  const root=[60,65,62,67][Math.floor(beat/8)%4];next+=tempo*(phase==='night'?1.16:1)*(beat%2?.78:1.22);
  if(beat%2===0)note(root-24+[0,4,7,10][beat/2%4],'triangle',.14,.41);
  if(beat%4===1){for(const k of [3,7,10])note(root+k,'sine',.032,.46);}

  if(beat%8!==5)note(root+melody[beat%melody.length],type,type==='sawtooth'?.025:.09,.24+tempo*.35);
  beat++;
 }
 return {unlock,tick,splash,pop(n){note([72,74,76,79,81][(n-1)%5],'triangle',.24,.22);if(n%3===0)note(88,'sine',.16,.44,.07);},bell(){note(83,'sine',.18,.45);note(90,'sine',.09,.65,.12);},
  quiet(){group?.stop();group=null;if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.025);},dispose(){rainSource?.stop();ctx?.close().catch(()=>{});}};
}
