import {clamp,ellipse,rect,line} from '../orleans/paint.js';
import {light,sparkle} from './art.js';
import {distance} from './motion.js';

const inPulse=(e,p,radius)=>Math.hypot(e.x-p.x,(e.y-p.y)/.52)<=radius;

export function encounter(zone,n,p,boost){
 const count=n+3;
 const enemies=Array.from({length:count},(_,i)=>({
  x:p.x+(i%2?1:-1)*(114+20*i),y:235+((i*41)%68),phase:i*2.1,
  delay:.7+i*.68,hp:i===count-1?2:1,recoil:0
 }));
 return {enemies,zone,n,hp:4,elapsed:0,shield:0,pulse:0,radius:boost?116:90,bursts:[]};
}
export function pulse(fight,p,cue){
 if(fight.pulse>0)return;
 fight.pulse=.78;
 fight.center={x:p.x,y:p.y};
 cue([76,83]);
 for(const e of fight.enemies){
  if(e.delay>0||!inPulse(e,p,fight.radius))continue;
  e.hp--;e.recoil=.27;
  if(!e.hp)fight.bursts.push({x:e.x,y:e.y-28,age:0});
 }
 fight.enemies=fight.enemies.filter(e=>e.hp);
}
export function advance(fight,p,dt,cue){
 fight.elapsed+=dt;
 fight.shield=Math.max(0,fight.shield-dt);
 fight.pulse=Math.max(0,fight.pulse-dt);
 for(const burst of fight.bursts)burst.age+=dt;
 fight.bursts=fight.bursts.filter(b=>b.age<.55);
 for(const e of fight.enemies){
  e.delay-=dt;
  if(e.delay>0)continue;
  const t=fight.elapsed+e.phase,d=Math.max(1,distance(p,e));
  const rush=fight.zone.id==='jupiter'&&Math.sin(t*3)>.68;
  const speed=e.recoil>0?-220:rush?114:37+fight.n*7;
  e.recoil=Math.max(0,e.recoil-dt);
  e.x+=(p.x-e.x)/d*dt*speed;
  e.y=clamp(e.y+((p.y-e.y)/d*speed+Math.sin(t*5)*(fight.zone.id==='mars'?49:14))*dt,222,310);
  if(d<28&&!fight.shield&&!e.recoil&&p.z<12){
   fight.hp--;fight.shield=1.5;e.recoil=.32;cue([48,41]);
  }
 }
}
// A flapping silhouette, retracting horns and a blinking eye in native pixel units.
function shade(g,e,t,id){
 const flap=Math.round(Math.sin(t*10)*3);
 const tint=id==='mars'?'#ff7451':id==='mercury'?'#ffb545':'#cb89ff';
 const base=e.recoil?'#fff6c9':'#241638';
 g.save();g.translate(Math.round(e.x),Math.round(e.y-27+Math.sin(t*4)*5));g.scale(e.hp===2?2.6:2,2);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  for(let i=0;i<8;i++){
   const y=Math.round(i*(flap-3)/7);
   rect(g,4+i,y-3,1,7-i%3,base);
   rect(g,4+i,y-3,1,1,tint);
  }
  rect(g,4,-8+Math.max(0,flap),2,6,base);
  rect(g,2,4,2,3+Math.round(Math.sin(t*5+side)),base);
  g.restore();
 }
 for(const [i,r] of [3,5,6,7,7,7,7,6,5,4,3].entries()){
  rect(g,-r,i-5,2*r,1,base);
  if(i<4)rect(g,-r+1,i-5,2*r-2,1,'#633c84');
 }
 rect(g,-4,-2,8,4,tint);rect(g,-2,-3,4,6,tint);
 rect(g,-1,-2,2,4,base);rect(g,-2,-2,1,1,'white');
 if(Math.sin(t*3)>.97)rect(g,-4,-3,8,5,base);
 g.restore();
}
function ring(g,x,y,r,color){
 g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.ellipse(x,y,r,r*.52,0,0,Math.PI*2);g.stroke();
}
export function paintFight(g,f,p){
 if(!f.pulse)ring(g,p.x,p.y-11,f.radius,'#afffffb0');
 if(f.shield)light(g,p.x,p.y-26,58,'#ff7c81',.6+.4*Math.sin(f.elapsed*30));
 if(f.pulse>.38){
  const r=(.78-f.pulse)*2.5*f.radius;
  ring(g,f.center.x,f.center.y-11,r,'#f7fffe');
  ring(g,f.center.x,f.center.y-11,r*.86,'#58fff8');
  light(g,f.center.x,f.center.y-12,r+2,'#70e6ff',.5);
 }
 for(const e of f.enemies){
  if(e.delay>.65)continue;
  ellipse(g,e.x,e.y,14,4,'#321a4666');
  if(e.delay>0){ring(g,e.x,e.y,4+e.delay*24,'#ff9674');continue;}
  shade(g,e,f.elapsed+e.phase,f.zone.id);
 }
 for(const b of f.bursts)for(let i=0;i<14;i++){
  const r=b.age*(65+i%4*13);
  sparkle(g,b.x+r*Math.cos(i*4),b.y+r*Math.sin(i*4),3-5*b.age,i%2?'#ffaf70':'#aeffff');
 }
 const y=p.y-p.z-72;
 for(let i=0;i<4;i++)rect(g,p.x-22+i*11,y,10,4,i<f.hp?'#91fff4':'#693155');
 line(g,p.x-22,y+6,p.x-22+43*(1-f.pulse/.78),y+6,'#fff1ad',2);
}
