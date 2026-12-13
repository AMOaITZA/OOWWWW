import {rect,ellipse,line,clamp} from '../orleans/paint.js';
import {distance} from './motion.js';
import {colors} from './worlds.js';
import {sprite,stars,light,sparkle,smooth,duo} from './art.js';

export function being(g,api,index,x,y,t,w=42,awake=false){
 const cosmi=index<4,rate=t*(1.7+index*.12),wave=Math.sin(rate);
 const frame=cosmi?(awake?[1,3,2,1][Math.floor(t*3)%4]:[0,1,0,2][Math.floor(t*1.8)%4]):index;
 const dy=index===6?0:index===13?wave:Math.abs(wave)*(awake?10:4);
 ellipse(g,x,y,w*.32,3,'#1e17433f');
 if(awake||cosmi)light(g,x,y-24,w,'#70f8f1',.53);
 sprite(g,api,'beings',frame,x,y-w*.5-dy,w,w*(1+.033*wave),wave*(awake?.13:.054));
 if(awake)sparkle(g,x+w*.32,y-w-8,2);
}
export function environment(g,api,w,p,state,t,effect){
 const [x,y,a,b,c,d,e]=w.coords;
 const active=effect?.kind==='sight',u=t-(effect?.at||0);
 const met=distance(p,{x:a,y:b})<55;
 const id=w.id;
 if(!['venus','jupiter'].includes(id))stars(g,t,0,39,112);
 if(id==='jupiter'){
  light(g,427,55,78,'#ff8e67',.26+.23*Math.sin(t*2));
  if(t%6<.22)light(g,192,90,170,'#ffe6e2',.45);
 }
 if(id==='uranus'){
  for(let i=0;i<50;i++)sparkle(g,(i*57+t*66)%600,244+Math.sin(i+t*2)*6,i%2,'#82ffec');
  for(let i=0;i<14;i++)light(g,150+i*18,50+Math.sin(t+i*.4)*23,40,'#62ffc6',.21);
 }
 if(id==='moon'&&active){
  for(let n=0;n<17;n++)sparkle(g,294+88*Math.cos(t*.25+n/7+3.2),99+86*Math.sin(t*.25+n/7+3.2),n%2,'#b3efff');
 }
 if(id==='venus'||id==='mars'){
  for(let i=0;i<17;i++){
   const px=(t*(id==='mars'?41:17)+i*231)%680-40;
   ellipse(g,px,119+(i*67)%171,24,2,id==='mars'?'#ffa26f38':'#fffac169');
  }
 }
 if(id==='saturn'||id==='pluto'){
  for(let i=0;i<33;i++)sparkle(g,(i*121+t*8)%600,(i*57+t*7)%300,i%2,'#b5ecff');
  const v=(t%10)/2;
  if(v<1)line(g,600-470*v,10+100*v,577-470*v,15+100*v,'#fff8df');
 }
 if(id==='neptune'||id==='mars'){
  for(let k=0;k<3;k++){
   const px=152+k*118+Math.sin(t*.8+k)*35;
   being(g,api,id==='mars'?[7,13,0][k]:11,px,(id==='mars'?175:active?181:126)+Math.sin(t+k)*6,t+k,26,active);
  }
 }
 if(id==='moon'&&(state.flag||effect?.kind==='flag')){
  const h=state.flag?1:smooth(u/1.6);
  sprite(g,api,'treasures',10,c-28,d-16-33*h,53+2*Math.sin(t*5),60*h);
  if(h===1){g.font='bold 9px monospace';g.fillStyle='#ffe3a6';g.fillText('I + L',c-30,d-27);}
 }
 if(id==='mars'){
  for(let i=0;i<5;i++){
   const sx=469+i*11,sy=195-i*9;
   light(g,sx,sy,17,'#ab96ff',.5);sparkle(g,sx,sy,1+Math.round(Math.sin(t*3+i)));
  }
  sprite(g,api,'orbits',11,x,y-39+5*Math.sin(t),28);
 }else if(!state.items.includes(id)){
  ellipse(g,x,y-17,14,3,'#271d494f');light(g,x,y-42,45,'#fff0aa',.8);
  sprite(g,api,'treasures',w.i,x,y-44+Math.sin(t*2.5)*4,42);
  sparkle(g,x-16,y-60,2);
 }
 if(id==='venus'&&active)for(let i=-2;i<=2;i++)sprite(g,api,'treasures',13,280+i*82,182,42*smooth(u-i*.18));
 if(id==='mercury'&&active)for(const [i,[bx,by]] of w.blocks.entries())light(g,bx,by-36,74,'#ffdd57',.55+.4*Math.sin(t*6+i));
 if(id==='pluto'&&active)light(g,216,112,108,'#ff84db');
 if(id==='saturn'&&active)for(let i=0;i<9;i++)sprite(g,api,'orbits',11,(i*139+t*45)%600,86+23*Math.sin(i+t),12,12,t+i);
 if(state.lit.includes(id)){
  light(g,e,97,56,'#72ffee',.75);sprite(g,api,'orbits',11,e+32,98,30,30,Math.sin(t)*.28);
  for(let k=0;k<6;k++)sparkle(g,e+Math.sin(k+t)*36,88+Math.cos(k+t)*19,1);
 }
 if(!state.secrets.includes(id)){
  const yy=99+3*Math.sin(t*1.7);
  sprite(g,api,'treasures',11,e,yy+13,54);
  light(g,e,yy-16,27,'#fff9ab');sprite(g,api,'treasures',9,e,yy-16,24);
 }
 if(state.secrets.includes(id))sprite(g,api,'treasures',11,e,112+3*Math.sin(t*1.7),54);
 if(!state.sights.includes(id)||id==='moon')sparkle(g,c,d-12,3+Math.sin(t*2));
 being(g,api,w.i+4,a+Math.sin(t*.9)* (met?3:15),b-21,t,42,met);
}
export function props(g,api,w,front,p,t){
 for(const [x,y,r,,index] of w.blocks){
  if((y>p.y&&!p.z)!==front)continue;
  ellipse(g,x,y,r*.86,6,'#1a0d373d');sprite(g,api,'treasures',index,x,y-r*.56,1.3*r,1.3*r,index===12?Math.sin(t)*.12:0);
 }
}

export function explorers(g,api,p,t,state){
 const {x,y,z,walk,dir}=p;
 const color=i=>colors[state.color===4?i%colors.length:state.color];
 for(const print of p.prints){
  g.save();g.globalAlpha=clamp(1-(t-print.t)/4,0,1);
  for(const s of [-1,1])ellipse(g,print.x+20*s,print.y,3,1.8,'#54557299');
  g.restore();
 }
 for(const s of [-1,1])ellipse(g,x+s*21,y,15-z*.07,4-z*.022,'#160f395e');
 for(const [i,dot] of p.trail.entries()){
  const age=(t-dot.t)/.75;
  sparkle(g,dot.x+18+Math.sin(i*2+age)*11,dot.y-16+age*28,2*(1-age),color(i));
 }
 const power=z&&!p.jump,k=clamp(z/24,0,1);
 if(power){
  if(z<23){
   g.save();g.strokeStyle='rgba(255,223,255,'+(1-z/23)+')';g.beginPath();g.ellipse(x,y,24+z*1.8,6+z*.32,0,0,Math.PI*2);g.stroke();g.restore();
  }
  light(g,x+19,y-z-25,60,color(0),.64);light(g,x-16,y-z-18,43,color(1),.39);
  light(g,x,y,31,color(1),.32);
  for(let i=0;i<8;i++)sparkle(g,x-14+i*4,y-z-17+Math.sin(t*6+i*.42)*2,1,color(i));
 }
 const tilt=dir==='right'?1:dir==='left'?-1:0;
 duo(g,api,x,y,t,{scale:1.22,gap:17-k*2,air:z,walk:!z&&walk,direction:dir,boots:state.boots,
  tilt:k*(walk?tilt*.28:Math.sin(t*2)*.055),wave:power&&z<p.altitude-6});
}
