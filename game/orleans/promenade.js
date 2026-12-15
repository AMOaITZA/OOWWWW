import {atlas,dir,glow,line,ellipse,rect,clamp,TAU} from './paint.js';
import {drawDancingPair} from '../dance.js';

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
  g.save();g.globalAlpha=Math.sin(u*Math.PI);
  ellipse(g,px,py,2.4,1.6,color);line(g,px+2,py,px+2,py-7,color,1.5);
  line(g,px+2,py-7,px+5,py-5,color,1.5);g.restore();
 }
}
export function quartet(g,api,x,y,t,scale=1){
 const beat=t*TAU/.6;
 g.save();g.translate(x,y);g.scale(scale,scale);
 for(const [i,dx] of [-95,-36,32,96].entries()){
  const bob=beat+i*.82,dy=i%2?2:-4;
  ellipse(g,dx,dy+1,19,3,'#29162370');
  g.save();g.translate(dx,dy-Math.max(0,Math.sin(bob))*1.5);
  g.rotate(.045*Math.cos(bob/2));
  const pose=(Math.floor(t/.6)+[0,1,3,2][i])%4===1?4:0;
  if(i===3)g.scale(-1,1);
  atlas(g,api.assetImage(dir+'band.webp'),i+pose,4,2,-32,-62,64,64);
  g.restore();
 }
 notes(g,-81,-63,t,4);notes(g,37,-59,t+1,3);
 g.restore();
}
function dance(g,api,a,actor){
 const t=a.time;
 sceneArt(g,api,'midway',0);
 for(const x of [60,420])glow(g,x,68,51,.3+.09*Math.cos(t*3));
 for(let i=0;i<8;i++)glow(g,106+38*i,158,25,.18+.08*Math.cos(t*4+i));
 quartet(g,api,240,162,t,1.1);
 const start=a.danceAt??2.4;
 g.save();g.translate(240,238);g.scale(1.26,1.26);
 if(t<start){
  for(const [who,side] of [['leo',-1],['itza',1]])actor(g,api,who,side*16,Math.sin(t*5)*.75,'up',0,1);
 }else{
  const elapsed=t-start;
  g.translate(Math.sin(elapsed*1.31)*15,Math.cos(elapsed*2.62)*2);
  drawDancingPair(g,{x:0,y:0,time:elapsed,outfits:api.getOutfits(),getCharacterImage:api.getCharacterImage,
   getRawImage:api.assetImage,getDanceImage:api.assetImage});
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
function courtyard(g,api,a,actor){
 const {id,time:t}=a,flowers=id==='flowershop',book=id==='books';
 sceneArt(g,api,'corners',book?0:flowers?1:2);
 if(!book&&!flowers){
  for(let j=0;j<52;j++){
   const u=(j/52+t*.91)%1;
   const x=246+Math.sin(j*7)*(35+u*23),y=112+u*39;
   rect(g,x,y,1,2,'#d8fbffa5');
   if(j%11===0)glint(g,x,y,1.5);
  }
 }
 for(let i=0;i<17;i++){
  const u=(i/17+t*.19)%1;
  ellipse(g,40+i*67%385+Math.sin(11*u+i)*14,51+195*u,1.7,1,'#ffcbab');
 }
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const side=t<1?'up':s>0?'left':'right';
  actor(g,api,who,240+s*(36-7*ease(t/2)),238,side,(t+s*1.3)%4<.17?1:0,1.45);
 }
 if(book||flowers){
  const open=ease((t-.9)/.6),dx=flowers?ease((t-2.5)/1.4)*13:0;
  if(open)piece(g,api,book?12:13,240+dx,214+Math.sin(t*2),open*(book?44:34),open*34);
 }else for(let i=0;i<6;i++)glint(g,215+i*10,184+Math.sin(i+t)*4,Math.sin(t*4+i)+1);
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
 }else courtyard(g,api,a,actor);
 g.restore();
 if(t<.4)rect(g,0,0,480,270,'rgba(30,16,37,'+(1-ease(t/.4))+')');
}
