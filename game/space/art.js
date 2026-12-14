import {atlas,ellipse,rect,clamp} from '../orleans/paint.js';
import {traveler} from './suits.js';

export const path='/assets/game/space/';
export const art=(api,id)=>api.assetImage(path+id+'.webp');
export const smooth=n=>(n=clamp(n,0,1),n*n*(3-2*n));
export const mix=(a,b,u)=>a+(b-a)*smooth(u);
export function sprite(g,api,sheet,i,x,y,w,h=w,angle=0){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 atlas(g,art(api,sheet),i,4,4,-w/2,-h/2,w,h);g.restore();
}
export function light(g,x,y,r,color,amount=.6){
 const fill=g.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
 g.save();g.globalAlpha*=amount;g.globalCompositeOperation='screen';g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
}
export function sparkle(g,x,y,size,color='#fff3b5'){
 rect(g,x-size,y,size*2+1,1,color);rect(g,x,y-size,1,size*2+1,color);rect(g,x,y,1,1,'#ffffff');
}
export function stars(g,t,speed=0,count=72,h=360){
 for(let i=1;i<=count;i++){
  const x=((i*293.77-t*speed*(1+i%4))%620+620)%620,y=(i*i*37.18)%h;
  const k=Math.sin(t*2+i*31);
  if(k>.94)sparkle(g,x,y,i%3+1);
  else rect(g,x,y,1+speed*.072*(1+i%4),1,k>0?'#fffde8c2':'#ffe8ffa2');
 }
}
// Three star layers move at different speeds. No baked-in galaxy or streaks.
export function starfield(g,t,speed=1){
 const sky=g.createLinearGradient(0,0,0,360);
 sky.addColorStop(0,'#050d23');sky.addColorStop(.58,'#101c41');sky.addColorStop(1,'#1f2450');
 g.fillStyle=sky;g.fillRect(0,0,600,360);
 for(let i=0;i<256;i++){
  const layer=1+i%3;
  const x=((i*197.33-t*speed*layer*layer)%620+620)%620-10,y=(i*i*31.079+i*137)%360;
  const twinkle=.56+.42*Math.sin(t*(1+i%4*.45)+i*61);
  const tone=['#94aee3','#ffeabc','#ddedff'][i%3];
  g.globalAlpha=twinkle*(.42+.18*layer);
  if(i%17===0){sparkle(g,x,y,1+twinkle,tone);light(g,x,y,9,tone,.12*twinkle);}
  else rect(g,x,y,i%11===0?2:1,1,tone);
 }
 g.globalAlpha=1;
}
export function rocket(g,api,x,y,size,t,thrust=0,door=0){
 g.save();g.translate(x,y);g.scale(size/120,size/120);
 if(thrust){
  light(g,0,54,62,'#ff89b4',.9);
  for(let i=0;i<25;i++){
   const s=(t*2+i*.04)%1;
   ellipse(g,Math.sin(i*19+s*4)*8*s,46+thrust*63*s,9*(1-s)+.4,16*(1-s)+.4,s<.47?'#fffcbb':s<.76?'#ff9a68':'#ea7ee0');
  }
 }
 sprite(g,api,'orbits',12,0,0,120);
 if(door){
  ellipse(g,0,23,11,15,'#4f354e');ellipse(g,0,23,9,13,'#ffe392');
  ellipse(g,-8*door,23,9*(1-door),13,'#977880');light(g,0,25,33,'#ffd38a',door*.7);
 }
 g.restore();
}
export function duo(g,api,x,y,t,opt={}){
 const {gap=17,scale=1,air=0}=opt;
 for(const s of [-1,1]){
  const lift=air?Math.max(0,air-(s===-1?Math.min(air*.45,5):0)+Math.sin(t*3+s)*2):0;
  traveler(g,api,s===1?'itza':'leo',x+s*gap*scale,y-lift,t,{...opt,air:lift,wave:opt.wave&&(s===1||opt.both)});
 }
}
export function camera(g,x,y,k){
 g.translate(300,180);g.scale(k,k);g.translate(-clamp(x,300/k,600-300/k),-clamp(y,180/k,360-180/k));
}
export function bridge(g,api,t,planet=3){
 g.drawImage(art(api,'ship'),0,0);
 g.save();g.beginPath();g.moveTo(145,37);g.lineTo(448,37);g.lineTo(475,65);g.lineTo(462,123);g.lineTo(137,123);g.lineTo(124,67);g.closePath();g.clip();
 starfield(g,t,.6);
 sprite(g,api,'orbits',planet,335+Math.sin(t*.18)*45,115,136,136,Math.sin(t*.1)*.08);

 g.restore();
 for(let j=0;j<6;j++)light(g,215+j*34,155,19,'#6bffef',.3+.18*Math.sin(t*3+j));
}
