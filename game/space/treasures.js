import {clamp,ellipse,line,rect} from '../orleans/paint.js';
import {sprite,light,sparkle,smooth} from './art.js';
import {worlds} from './worlds.js';

export function shelf(g,api,state,t,home=false){
 if(!Array.isArray(state?.items))return;
 const kept=worlds.filter(w=>state.items.includes(w.id)&&(!home||(!state.hidden?.includes(w.id)&&!['mercury','mars','jupiter'].includes(w.id))));
 if(!kept.length)return;
 const left=home?240-kept.length*9:542;
 if(home){
  const w=kept.length*18+6;
  rect(g,left-3,68,w,5,'#602a23');rect(g,left-2,68,w-2,2,'#dc9654');
  for(const x of [left+1,left+w-11])rect(g,x,73,4,5,'#82442a');
 }
 for(const [i,w] of kept.entries()){
  const x=home?left+9+i*18:left+(i%3)*16,y=home?59:74+Math.floor(i/3)*32;
  const glow=api.lighting?.sample().phase==='night'?.85:.42;
  light(g,x,y,18,w.id==='venus'?'#ff99bc':'#ffdb80',glow+.13*Math.sin(2*t+i));
  sprite(g,api,'treasures',w.i,x,y+(w.id==='saturn'?Math.sin(t*2)*2:0),home?18:16,home?18:16,w.id==='saturn'?Math.sin(t)*.35:0);
 }
}
export function projection(g,t,home=false){
 const w=home?480:600,h=home?94:190;
 rect(g,0,0,w,home?270:360,'rgba(30,14,101,'+(.24+.04*Math.sin(t))+')');
 light(g,w/2,h*.36,h,'#7957ff',.42);
 for(let i=0;i<3;i++){
  let prev;
  for(let j=0;j<8;j++){
   const x=w*(i+.16+j*.09)/3+Math.sin(i+t*.2)*12,y=h*(.45+Math.sin(i*99+j*j+t*.25)*.26);
   if(prev)line(g,...prev,x,y,'#ffeab881');
   sparkle(g,x,y,1+(j%3),'#ffeac8');prev=[x,y];
  }
 }
}
export function homeDisplay(g,api,t){
 const s=api.save.space;
 if(!Array.isArray(s?.items))return;
 shelf(g,api,s,t,true);
 if(s.items.includes('neptune')&&s.projector)projection(g,t,true);
}
export function animation(g,api,effect,t,p,w){
 if(!effect)return;
 const age=t-effect.at,x=p.x,y=p.y-p.z;
 if(effect.kind==='pickup'||effect.kind==='equip'){
  const pos=effect.kind==='equip'?y-7:y-54-36*smooth(age);
  const k=1-smooth(age-1.1);
  light(g,x,pos,60,'#fff4a0',k);
  sprite(g,api,'treasures',effect.index,x,pos,44*k);
  for(let i=0;i<15;i++)sparkle(g,x+Math.sin(i*4)*age*34,pos+Math.cos(i*4)*age*34,2*k);
 }
 if(effect.kind==='bubble'){
  const bx=effect.x+36,by=effect.y-26;
  sprite(g,api,'treasures',4,bx,by,24);
  for(let i=0;i<19;i++){
   const u=clamp((age-i*.056)*.49,0,1),r=2+Math.sin(u*Math.PI)*(4+i%6);
   const cx=bx+(w.coords[6]-bx)*u+Math.sin(i*3+u*8)*26*Math.sin(u*Math.PI);
   const cy=by+(99-by)*u+Math.sin(i*4)*25*Math.sin(u*Math.PI);
   if(u===1){light(g,cx,cy,40,'#8bfcff',.08);sparkle(g,cx+i%6*5-13,cy-5-i%4*6,1);continue;}
   ellipse(g,cx,cy,r,r,'#91ecfa52');g.strokeStyle=i%2?'#ffcef6':'#a1faff';g.stroke();rect(g,cx-2,cy-r*.5,2,1,'white');
  }
 }
}
