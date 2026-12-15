import {atlas,dir,glow,line,ellipse,rect,clamp,TAU} from './paint.js';
import {arm,body,profileSpace,shadow} from './gestures.js';
import {beatSeconds,phrasing} from './jazz.js';

export const ease=u=>(u=clamp(u,0,1),u*u*(3-2*u));
export function piece(g,api,i,x,y,w,h=w){
 atlas(g,api.assetImage(dir+'keepsakes.webp'),i,4,4,x-w/2,y-h/2,w,h);
}
export function sceneArt(g,api,atlasName,frame){
 atlas(g,api.assetImage(dir+atlasName+'.webp'),frame,2,2,0,0,480,270);
}
export function glint(g,x,y,r,color='#fff6bc'){
 rect(g,x-r,y,r*2+1,1,color);rect(g,x,y-r,1,r*2+1,color);rect(g,x,y,1,1,'#fffeed');
}
export function notes(g,x,y,t,count=5){
 for(let i=0;i<count;i++){
  const u=(t*.48+i/count)%1,px=x+i*14+Math.cos(i+u*5)*7,py=y-u*34;
  const color=['#ffc78a','#ffea92','#f9a5bc','#8bd5c6'][i%4];
  g.save();g.globalAlpha*=Math.sin(u*Math.PI);
  ellipse(g,px,py,2.4,1.6,color);line(g,px+2,py,px+2,py-7,color,1.5);
  line(g,px+2,py-7,px+5,py-5,color,1.5);g.restore();
 }
}
// Join adjacent sections precisely along their hinge. Move a bell about
// the mouthpiece, or a hand across the strings, without sliding the feet.
function playInstrument(g,sheet,frame,i,level,phase,raised){
 if(!sheet)return;
 const sw=sheet.width/4,sh=sheet.height/2;
 const draw=(x,y,w,h)=>g.drawImage(sheet,(frame%4+x/64)*sw,(Math.floor(frame/4)+y/64)*sh,w/64*sw,h/64*sh,x-32,y-62,w,h);
 if(i<2){
  const pivot=i===0?40:37;
  draw(0,0,pivot,64);
  g.save();g.translate(pivot-32,0);
  g.transform(1,(i===1?-.14:.095)*level+.039*Math.cos(phase*.5),0,1,0,0);
  g.translate(32-pivot,0);draw(pivot,0,64-pivot,64);g.restore();
 }else if(i===2){
  const wrist=raised?43:41;
  draw(0,0,64,wrist-6);draw(0,wrist+6,64,58-wrist);
  const pluck=1.2*level-.22;
  for(const side of [-1,1]){
   const hinge=wrist+side*6;
   g.save();g.translate(0,hinge-62);g.scale(1,1-side*pluck/6);g.translate(0,62-hinge);
   draw(0,Math.min(wrist,hinge),64,6);g.restore();
  }
 }else{
  // Sway above the microphone and keep its stand aligned with the stage.
  draw(0,32,64,32);
  g.save();g.translate(0,-30);g.transform(1,0,.046*Math.sin(phase/4),1+level*.019,0,0);
  g.translate(0,30);draw(0,0,64,32);g.restore();
 }
}
export function quartet(g,api,x,y,t,scale=1){
 const beat=t/beatSeconds,phase=beat*TAU;
 const sheet=api.assetImage(dir+'band.webp');
 g.save();g.translate(x,y);g.scale(scale,scale);
 for(const [i,dx] of [-97,-35,33,96].entries()){
  const level=phrasing(i,t),bass=i===2,singer=i===3;
  const dy=i%2?2:-4;
  const phrase=Math.floor(beat/4)%12;
  const raised=[
   phrase===0||phrase===3||phrase===8||phrase===11,
   phrase===1||phrase===7||phrase===9,
   phrase===2||phrase===6||phrase===10,
   phrase>=4&&phrase<=7||phrase===11
  ][i];
  const sway=Math.sin(phase/[4,8,4,8][i]+i*1.84);
  const weight=Math.sin(phase*.5-i*.72);
  const lean=bass?.012*sway:singer?.036*sway:.048*sway+(i?-.038:.029)*level;
  const breath=bass?level*.68:weight*.65+level*.43;
  shadow(g,dx,dy-.2,bass?21:17,(dx>0?1:-1)*7);
  if(level>.2)glow(g,dx,dy-33,36,level*.11);
  g.save();g.translate(dx,dy);
  if(singer)g.scale(-1,1);
  // Work from the heels up: flexible knees for the horns, upright bass
  // planted on its endpin, and a slower shoulder sway for the singer.
  g.transform(1,0,lean,1-breath/62,0,0);
  const frame=i+(raised?4:0);
  playInstrument(g,sheet,frame,i,level,phase,raised);
  if(bass){
   const y0=raised?-18:-20;
   line(g,.9,y0,1.65+level,-11,'#ffc07890',.47);
   line(g,2.4,y0,2.45+level,-11,'#ffcf8580',.43);
  }else if(level>.58){
   const [u,v]=singer?[8,-29]:i===1?[19,raised?-43:-33]:[16,raised?-30:-20];
   glow(g,u,v,7,.27*level);
  }
  g.restore();
  if(!bass&&level>.16){
   g.save();g.globalAlpha=level;
   notes(g,dx+3,dy-57,t*.65+i*.51,1);g.restore();
  }
 }
 g.restore();
}

export function swayPose(time,hold){
 const u=ease(hold),beat=time/beatSeconds,bar=beat*TAU/4;
 // Step, collect, change weight, collect. Partners share the same hand
 // position, but the following foot lands just after the leading one.
 const across=b=>u*(Math.sin(b*TAU/4)*5.3+Math.sin(b*TAU/8)*4.2);
 const travel=across(beat);
 const rise=u*(1-Math.cos(2*bar))*.67;
 const spread=16.8-u*(1.1+Math.cos(bar*.5)*.73);
 const hx=travel+u*1.5*Math.sin(bar-.4),hy=-14-u*(2.1+Math.sin(bar*.5)*1.9);
 return [-1,1].map((s,i)=>{
  const step=beat-i*.105;
  const heels=[0,1].map(foot=>{
   const last=Math.floor((step-foot)/2)*2+foot;
   const plant=across(last+.5),next=across(last+2.5);
   const slide=ease(step-last-1);
   return -s*clamp(plant+(next-plant)*slide-travel,-2.25,2.25);
  });
  const x=travel+s*spread,y=s*u*1.1*Math.sin(bar*.5);
  const lean=.4+u*(.63-.6*s*Math.cos(bar));
  const hand=[20+u*(15-s*(hx-x)-20),36+u*(10+hy-y)];
  return {x,y,hand,elbow:[(i?18:16)+u*(5.6+s*Math.sin(bar)),35+u*(.2+(hy+14)*.4)],
   heels,stride:1.17*u*Math.sin(step*Math.PI),drop:rise+.35*Math.sin(beat*2.2+i),
   tilt:u*(.033+.049*Math.sin(bar*.5+i)-s*.033*Math.cos(bar)),
   lean,blink:(time+i*1.4)%4.1<.18||u>.9&&Math.sin(bar*.5+i)>.976?1:0};
 });
}
function dance(g,api,a,actor){
 const t=a.time;
 sceneArt(g,api,'midway',0);
 for(const x of [60,420])glow(g,x,68,51,.29+.05*Math.cos(t*2));
 for(let i=0;i<8;i++)glow(g,106+38*i,158,25,.13+.045*Math.cos(t*2+i));
 quartet(g,api,240,153,t,1.04);
 const hold=a.hold??0;
 g.save();g.translate(240,233);g.scale(1.59,1.59);
 const poses=swayPose(t,hold);
 for(const [i,p] of poses.entries()){
  const who=i?'itza':'leo';
  if(hold<.12){
   actor(g,api,who,p.x,p.y,'up',0,1);continue;
  }
  shadow(g,p.x,p.y,9,i?6:-6);
  profileSpace(g,p.x,p.y,i?1:-1,1,()=>{
   body(g,api,who,p);arm(g,api,who,p);
  });
 }
 if(hold>.94){
  const left=poses[0],x=left.x+left.hand[0]-15,y=left.y+left.hand[1]-46;
  rect(g,x-2,y-1,4,2,'#c18168');
  rect(g,x-1,y-1,3,1,'#ffcca4');rect(g,x,y,2,1,'#edaa81');
 }
 g.restore();
}
function riverside(g,api,a,actor){
 const t=a.time,x=526-572*ease((t+.4)/12),y=171+Math.sin(t*2)*1.2;
 sceneArt(g,api,'midway',1);
 for(let i=0;i<60;i++){
  const u=i*43%392+44,v=151+i*37%52;
  rect(g,u+Math.cos(t*1.3+i)*5,v,2+Math.sin(t*2+i)*2,1,'#ffdfa777');
 }
 for(let i=0;i<24;i++){
  const k=(t*.55+i/24)%1;
  rect(g,x+44+65*k,y+20+Math.sin(i)*5*k,6*(1-k),1,'#ffeec988');
 }
 piece(g,api,9,x,y-5,108,65);
 for(let i=0;i<6;i++){
  const u=(t*.55+i/6)%1;
  g.save();g.globalAlpha=.35*(1-u);
  ellipse(g,x-16+u*22,y-29-20*u,3+4*u,3+2*u,'#ffede6');g.restore();
 }
 if(a.id==='bench'){
  ellipse(g,240,235,83,7,'#38232d77');
  piece(g,api,10,240,180,174,113);
  for(const [who,s] of [['leo',-1],['itza',1]]){
   const down=ease((t-.32-(s+1)*.1)/.66);
   actor(g,api,who,240+s*31,215+10*down,s===1?'left':'right',(t+4+s*1.3)%4<.17?1:0,1.76,down>.14?'eat':null);
  }
 }else for(const [who,s] of [['leo',-1],['itza',1]])actor(g,api,who,240+s*21,240,'up',0,1.32);
 for(const u of [26,449])glow(g,u,73,30,.48+.06*Math.sin(4*t));
}
function bookshop(g,api,a,actor){
 const t=a.time;
 sceneArt(g,api,'corners',0);
 for(let i=0;i<17;i++){
  const u=(i/17+t*.19)%1;
  ellipse(g,40+i*67%385+Math.sin(11*u+i)*14,51+195*u,1.7,1,'#ffcbab');
 }
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const side=t<1?'up':s>0?'left':'right';
  actor(g,api,who,240+s*(36-7*ease(t/2)),238,side,(t+s*1.3)%4<.17?1:0,1.45);
 }
 const open=ease((t-.9)/.6);
 if(open)piece(g,api,12,240,214+Math.sin(t*2),open*44,open*34);
}
export function promenade(g,api,a,actor,reading=false){
 const {id,time:t}=a;
 g.save();
 const z=1+.06*ease(t/4);
 g.translate(240,165);g.scale(z,z);g.translate(-240,-165);
 if(id==='band')dance(g,api,a,actor);
 else if(id==='riverbank'||id==='bench')riverside(g,api,a,actor);
 else if(reading){
  sceneArt(g,api,'corners',0);rect(g,0,0,480,270,'#1a0b2133');
 }else bookshop(g,api,a,actor);
 g.restore();
 if(t<.4)rect(g,0,0,480,270,'rgba(30,16,37,'+(1-ease(t/.4))+')');
}
