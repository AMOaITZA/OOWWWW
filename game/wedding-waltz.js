import {rhythms} from './wedding-timeline.js';

// A four-note motif returns in triple time, over the drums, and finally
// on its own after the last dance. All clocks follow the picture.
const chords=[
 [48,60,64,67,71],[43,59,62,67,71],[45,57,60,64,67],[41,57,60,65,69],
 [38,57,60,62,65],[43,55,59,62,65],[48,55,60,64,67],[43,55,59,62,67]
];
const tune=[72,76,79,83,81,79,76,72,69,72,77,76,74,77,81,79,77,74,76,79,84,83,79,74,
 76,79,84,86,83,79,81,84,88,89,88,84,86,81,77,79,83,86,84,79,76,72,0,0];
const melody=[72,76,79,0,71,74,67,0,69,72,76,79,77,76,72,0];
export function weddingMusic(api){
 let ctx,bus,channel,noise,waves,last=-1,section='',audible=false;
 function enable(){
  if(api.save?.soundEffects?.enabled===false)return;
  try{
   if(!ctx){
    ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.42),ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
    waves=[[1,.32,.18,.065,.04],[1,.42,.31,.22,.15,.08,.04,.02],[1,.33,.1,.14,.09,.05]].map(partials=>
     ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.from([0,...partials])));
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{ctx=null;}
 }
 function note(at,pitch,volume,length,voice=0){
  if(!pitch)return;
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.setPeriodicWave(waves[voice]);
  osc.frequency.value=440*2**((pitch-69)/12);
  const gain=env.gain;
  gain.setValueAtTime(0,at);
  gain.linearRampToValueAtTime(volume,at+(voice===1?.094:.013));
  if(voice===1)gain.linearRampToValueAtTime(volume*.71,at+length*.71);
  gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env).connect(channel);osc.start(at);osc.stop(at+length+.02);
 }
 function hit(at,kind,velocity){
  const deep=kind===0,tone=deep||kind===3;
  const env=ctx.createGain(),src=tone?ctx.createOscillator():ctx.createBufferSource();
  const duration=[.4,.17,.082,.21][kind];
  if(tone){
   src.frequency.setValueAtTime(deep?154:328,at);
   src.frequency.exponentialRampToValueAtTime(deep?64:159,at+.068);
   src.connect(env);
  }else{
   const filter=ctx.createBiquadFilter();
   src.buffer=noise;filter.type='bandpass';filter.frequency.value=kind===1?1620:7680;
   filter.Q.value=.62;src.connect(filter).connect(env);
  }
  env.gain.setValueAtTime(0,at);
  env.gain.linearRampToValueAtTime(velocity,at+.004);
  env.gain.exponentialRampToValueAtTime(.0001,at+duration);
  env.connect(channel);src.start(at);src.stop(at+duration+.008);
 }
 function pattern(id,n,at){
  const beat=rhythms[id],waltz=id==='waltz',bar=Math.floor(n/(waltz?3:4));
  const step=n%(waltz?3:4),c=chords[(waltz&&bar===15||id==='end'&&n>=12)?0:bar%8];
  if(waltz){
   if(!step){
    note(at,c[0],.16,1.62);
    note(at,c[2],.039,1.7,1);note(at,c[3],.03,1.69,1);
   }else c.slice(1,4).forEach((k,i)=>note(at+.012*i,k,.057,.79));
   note(at,tune[n],.109,1.58);if(tune[n])note(at+.02,tune[n]+12,.019,.75);
  }else if(id==='drums'||id==='party'){
   const party=id==='party',answer=step%2;
   hit(at,0,answer?.34:.24);
   if(!answer)hit(at+.75*beat,0,.14);
   for(let j=0;j<4;j++)hit(at+j*beat/4,2,j%2?.06:.102);
   if(answer||bar%2)hit(at,1,answer?.23:.102);
   if(step===3||!answer)hit(at+.5*beat,3,.16);
   if(step===3&&bar%2)for(let i=0;i<3;i++)hit(at+beat*(.25+i*.25),1,.1+.04*i);
   if(party||bar>=4){
    note(at,c[0],.133,.41);
    c.slice(1,4).forEach(k=>note(at+beat*.5,k,.047,.21,2));
    const m=melody[n%16];
    if(m)note(at,m,.082,.38,2);
    if(party&&answer)note(at+beat*.75,c[3]+12,.043,.26);
   }
  }else{
   const end=id==='end',kiss=id==='kiss';
   if(!step){
    note(at,c[0],.14,2.95);
    if(!end)for(const key of c.slice(1,4))note(at,key,.029,2.94,1);
   }
   note(at,c[step+1],.083,1.85);
   if(!end||n<12)note(at+beat/2,c[(step+2)%4+1],.04,1.25);
   if(!end||n<13)note(at,melody[n%16],.083,1.98);
   if(id==='vows'&&n===7||kiss&&n===5||id==='cake'&&n===4||end&&n===13)
    [72,76,79,84].forEach((key,i)=>note(at+i*.106,key,.07,2.15));
  }
 }
 function quiet(){
  if(!ctx||!channel)return;
  channel.gain.setTargetAtTime(0,ctx.currentTime,.035);
  channel=null;audible=false;
 }
 function play(shot,active){
  if(!ctx||ctx.state!=='running')return;
  const settings=api.save?.soundEffects,player=api.music?.getState?.();
  if(!active||document.hidden||player?.playing||settings?.enabled===false){quiet();return;}
  const {beat,id}=shot;
  if(!audible||section!==id||beat<last-.5||beat>last+1.5){
   quiet();section=id;last=Math.floor(beat)-1;audible=true;
   channel=ctx.createGain();channel.connect(bus);
  }
  const gain=(settings?.volume??.55)*(player?.volume??.65);
  if(bus.level!==gain){bus.level=gain;bus.gain.setTargetAtTime(gain,ctx.currentTime,.04);}
  const next=Math.floor(beat+.08);
  if(next>last){
   last=next;
   pattern(id,next,ctx.currentTime+Math.max(.005,(next-beat)*rhythms[id]));
  }
 }
 return {enable,play,quiet,accent(i){if(audible)hit(ctx.currentTime,i%4,.31);},dispose(){quiet();ctx?.close().catch(()=>{});}};
}
