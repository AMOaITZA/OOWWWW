import {drawDancingPair} from './dance.js';
import {glow,ellipse,rect,line,clamp,TAU} from './orleans/paint.js';

const beat=.6,bar=3*beat;
export const waltzSeconds=16*bar;

// A bass note, two light chords and a separate music-box melody in 3/4.
const harmony=[[48,64,67,72],[43,62,67,71],[45,60,64,69],[41,60,65,69],
 [50,62,65,69],[43,62,65,71],[48,60,64,67],[43,59,62,67]];
const melody=[[72,76,79],[83,81,79],[76,72,69],[72,77,76],[74,77,81],[79,77,74],[76,79,84],[83,79,74],
 [76,79,84],[86,83,79],[81,84,88],[89,88,84],[86,81,77],[79,83,86],[84,79,76],[72,0,0]];
export function weddingMusic(api){
 let ctx,bus,last=-1;
 function enable(){
  if(api.save?.soundEffects?.enabled===false||api.music?.getState?.()?.playing)return;
  try{
   if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{ctx=null;}
 }
 function note(key,level,duration,type='sine'){
  const osc=ctx.createOscillator(),env=ctx.createGain(),now=ctx.currentTime;
  osc.type=type;osc.frequency.value=440*2**((key-69)/12);
  env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(level,now+.035);
  env.gain.exponentialRampToValueAtTime(.0001,now+duration);
  osc.connect(env);env.connect(bus);osc.start(now);osc.stop(now+duration+.02);
 }
 function play(t){
  if(!ctx)return;
  const index=Math.floor(t/beat),settings=api.save?.soundEffects,player=api.music?.getState?.();
  const audible=t>=0&&t<waltzSeconds&&!document.hidden&&!player?.playing&&settings?.enabled!==false;
  if(index===last&&audible===!!bus.audible)return;
  last=index;bus.audible=audible;
  bus.gain.setTargetAtTime(audible?(settings?.volume??.55)*(player?.volume??.65):0,ctx.currentTime,.1);
  if(!audible)return;
  const measure=Math.floor(index/3),step=index%3,chord=harmony[measure===15?0:measure%8];
  if(!step)note(chord[0],.24,1.75,'triangle');
  else chord.slice(1).forEach(n=>note(n,.073,.78));
  const key=melody[measure][step];
  if(key){note(key,.21,1.8);note(key+12,.045,.65);}
 }
 return {enable,play,dispose(){ctx?.close().catch(()=>{});}};
}

function gleam(g,x,y,r){
 rect(g,x-r,y,r*2+1,1,'#ffd889');rect(g,x,y-r,1,r*2+1,'#fff7cb');
 rect(g,x-1,y-1,3,3,'#fffbe6');glow(g,x,y,9,.52);
}

export function lanterns(g,stage,t){
 const night={welcome:0,vows:.09,kiss:.16,hug:.27,celebrate:.36+.29*clamp(t/5,0,1),end:.69}[stage];
 const gradient=g.createLinearGradient(0,25,0,245);
 gradient.addColorStop(0,'#211345');gradient.addColorStop(.5,'#52306a');gradient.addColorStop(1,'#7e3856');
 g.save();g.globalAlpha=night;rect(g,0,0,480,270,gradient);g.restore();
 for(const x of [94,392]){
  glow(g,x,159,27,.35+night*.55+Math.sin(t*4+x)*.08);rect(g,x-2,154,4,8,'#fff1b5');
 }
 for(const s of [-1,1]){
  for(let i=0;i<=17;i++){
   const X=k=>240+s*(24+k*13),Y=k=>48+k*.68+Math.sin(k/17*Math.PI)*37;
   if(i)line(g,X(i-1),Y(i-1),X(i),Y(i),'#533040a6',1);
   const x=X(i),y=Y(i)+3+(i%3===0?5:0);
   line(g,x,Y(i),x,y,'#815040');ellipse(g,x,y,2,3,i%3?'#ffdfa1':'#ffb9a8');
   rect(g,x,y-1,1,3,'#fff6cd');glow(g,x,y,i%3?9:14,.42+Math.cos(t*2+i)*.13+night*.4);
  }
 }
 if(stage==='vows'||stage==='kiss'){
  const f=clamp(t/1.8,0,1);
  for(const side of [-1,1]){
   const x=240+side*(4+18*(1-f)),y=128-5*f+Math.sin(t*2);
   for(const [color,r] of [['#843c2b',3],['#ffd066',2],['#fff9c4',.8]]){
    g.strokeStyle=color;g.lineWidth=r;g.beginPath();g.arc(x,y,7,0,TAU);g.stroke();
   }
   if(side>0)gleam(g,x+4,y-6,3);
  }
 }
 if(night>.25)for(let i=0;i<43;i++){
  const x=70+i*179%340,y=17+i*47%104;
  if(Math.cos(i+t*1.8)>.94)gleam(g,x,y,2);else rect(g,x,y,1,1,'#fff7dfc2');
 }
 if(stage==='end'){
  for(let i=0;i<12;i++){
   const u=(t*.046+i*.618)%1,x=(i%2?359:121)+Math.cos(i*191+t*.54)*44,y=192-169*u;
   g.save();g.globalAlpha=Math.min(1,u*6,(1-u)*6);
   glow(g,x,y,20,.83);
   rect(g,x-4,y-6,8,11,'#d87c63');rect(g,x-3,y-7,6,12,'#ffb474');
   rect(g,x-2,y-5,4,9,'#ffe7a5');rect(g,x-3,y+5,6,1,'#713e55');
   rect(g,x-1,y+1,2,4,'#fffadc');g.restore();
  }
 }
 if(stage==='celebrate'||stage==='end')for(let i=0;i<4;i++){
  const f=(t*.32+i*.26)%1,x=[137,337,84,405][i],y=[93,71,109,94][i];
  g.save();g.globalAlpha=1-f;
  for(let j=0;j<40;j++){
   const a=TAU*j/40,d=Math.sqrt(f)*(i%2?2.3:2.1);
   const px=x+16*Math.sin(a)**3*d,py=y+f*f*21-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*d;
   rect(g,px,py,2,2,j%3?'#fff4b6':'#ffacc3');
   if(j%8===0)glow(g,px,py,8,.65);
  }
  g.restore();
 }
}

export function petals(g,t,stage){
 const count=stage==='celebrate'?58:26;
 for(let i=0;i<count;i++){
  const u=(i*.618+t*(.047+.007*(i%3)))%1,x=29+(i*107)%422+Math.sin(12*u+i)*13,y=29+u*226;
  if(Math.abs(x-240)<73&&y>119&&y<203)continue;
  const w=1+Math.round(2*Math.abs(Math.sin(t*2+i)));
  rect(g,x,y,w,2,i%2?'#ef869c':'#ffcad2');rect(g,x+w-1,y-1,2,2,'#ffe2da');
 }
}

export function dance(g,api,t,still,aspect){
 const narrow=aspect<1;
 const measure=t/bar;
 const width=narrow?5:33,step=Math.cos(t/beat*TAU);
 const x=240+width*Math.sin(measure*Math.PI/2),y=227+4*Math.sin(measure*Math.PI)-1.5*step;
 const outfits=api.getOutfits();
 const formal={leo:{...outfits.leo,look:'boda'},itza:{...outfits.itza,look:'boda'}};
 g.save();g.translate(still?240:x,still?225:y);const size=Math.min(1.8,aspect*270/94);
 g.scale(size,size);
 if(!still)g.rotate(.032*Math.sin(measure*Math.PI));
 const pose=drawDancingPair(g,{x:0,y:0,time:measure*2.4,reducedMotion:still,outfits:formal,
  getCharacterImage:api.getCharacterImage,getDanceImage:api.assetImage,getRawImage:api.assetImage});
 g.restore();
 if(!still)for(const s of [-1,1])for(let i=0;i<10;i++){
  const a=measure*Math.PI-i*.07+Math.PI*(s+1)/2;
  const X=x+Math.sin(a)*(narrow?46:73),Y=y-7+Math.cos(a)*9-i;
  if(i===0)gleam(g,X,Y,2);else rect(g,X,Y,i<6?2:1,1,'#fff5c7');
 }
 return pose;
}
