import {clamp,ellipse,rect,line} from '../orleans/paint.js';
import {art,light,sparkle,smooth} from './art.js';
import {distance} from './motion.js';

const hues={mars:'#ff875c',mercury:'#ffe171',jupiter:'#c58cff'};
const targetSize=e=>e.boss?43:26;

export function encounter(zone,n,p,boost){
 const count=5+n*2;
 const enemies=Array.from({length:count},(_,i)=>{
  const boss=n===2&&i===count-1,side=i%2?1:-1;
  const hp=boss?11:3+(i%3===2?1:0);
  return {x:p.x+side*98,y:150,phase:i*2.1,side,boss,
   delay:.6+i*(1.18-n*.15),hp,maxHp:hp,
   cycle:.74+i%3*.22,flash:0,age:0};
 });
 return {enemies,zone,n,hp:5,elapsed:0,shield:0,delay:0,boost,bursts:[],bolts:[],beams:[],
  center:p.x,half:268,held:false,lock:null};
}
export function aim(f,x,y){
 const target=f.enemies.filter(e=>e.delay<=0&&Math.hypot(x-e.x,y-e.y)<targetSize(e)+14)
  .sort((a,b)=>distance(a,{x,y})-distance(b,{x,y}))[0];
 if(target)f.lock=target;
 return !!target;
}

export function lockNext(f){
 const active=f.enemies.filter(e=>e.delay<=0);
 if(active.length)f.lock=active[(active.indexOf(f.lock)+1)%active.length];
}
export function fire(f,p,cue){
 if(f.delay>0)return;
 const origin={x:p.x,y:p.y-p.z-22};
 const active=f.enemies.filter(e=>e.delay<=0);
 const enemy=active.includes(f.lock)?f.lock:active.sort((a,b)=>distance(a,origin)-distance(b,origin))[0];
 if(!enemy)return;
 f.delay=f.boost?.19:.28;
 const side=enemy.x<origin.x?-1:1;
 p.dir=side===1?'right':'left';
 const shot={x:enemy.x,y:enemy.y,side,age:0};
 f.beams.push(shot);cue();
 enemy.hp-=enemy===f.lock?2:1;enemy.flash=.14;
 if(enemy.hp<=0){
  if(enemy===f.lock)f.lock=null;
  f.bursts.push({x:enemy.x,y:enemy.y,age:0,boss:enemy.boss});
  f.enemies=f.enemies.filter(e=>e.hp>0);
  if(!f.enemies.length)f.bolts=[];
 }
}
function hit(f,cue){
 if(f.shield>0||!f.hp)return;
 f.shield=1.18;f.hp--;cue([45,40]);
}
function cast(f,e,p){
 const dx=p.x-e.x,dy=p.y-22-e.y;
 const angle=Math.atan2(dy,dx);
 const speed=78+f.n*14;
 for(const off of e.boss?[-.46,0,.46]:f.zone.id==='jupiter'?[-.22,.12]:[0]){
  f.bolts.push({x:e.x,y:e.y,vx:speed*Math.cos(angle+off),vy:speed*Math.sin(angle+off),age:0});
 }
}
export function advance(f,p,dt,cue,zap=cue){
 f.elapsed+=dt;
 f.shield=Math.max(0,f.shield-dt);
 f.delay=Math.max(0,f.delay-dt);
 for(const b of [...f.bursts,...f.beams])b.age+=dt;
 f.bursts=f.bursts.filter(b=>b.age<.55);
 f.beams=f.beams.filter(b=>b.age<.16);
 const half=f.half;
 p.x=clamp(p.x,f.center-half+18,f.center+half-18);
 for(const e of f.enemies){
  e.delay-=dt;
  e.flash=Math.max(0,e.flash-dt);
  const t=e.age,phase=e.phase+t;
  const arc=e.boss?Math.sin(t*1.4)*.58:e.side*(.64+.19*Math.sin(phase*1.6));
  const drift=f.zone.id==='mercury'?Math.cos(t*1.7)*.22:0;
  e.x=f.center+clamp(arc+drift,-.9,.9)*half;
  e.y=143+35*Math.sin(phase*2)+(f.zone.id==='jupiter'?25*Math.sin(phase*3):0);
  if(f.zone.id==='mars'&&!e.boss)e.y+=Math.max(0,Math.sin(t*2.2))**4*62;
  if(e.delay>0)continue;
  e.age+=dt;
  e.cycle-=dt;
  if(e.cycle<=0){
   cast(f,e,p);
   e.cycle=e.boss?1.15:1.9+Math.sin(e.phase)*.25;
  }
 }
 if(f.held)fire(f,p,zap);
 for(const b of f.bolts){
  b.age+=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;
  if(Math.abs(b.x-p.x)<31&&Math.abs(b.y-(p.y-p.z-24))<19){
   hit(f,cue);b.age=8;
  }
 }
 f.bolts=f.bolts.filter(b=>b.age<6&&b.y<345&&Math.abs(b.x-f.center)<half+32);
}

function shade(g,api,e,t,id,locked){
 const tile=e.boss?3:{mars:0,mercury:1,jupiter:2}[id];
 const size=targetSize(e);
 const color=hues[id],flap=Math.sin(t*12+e.phase);
 const sheet=art(api,'orbitals');
 g.save();g.translate(Math.round(e.x),Math.round(e.y));
 const scale=size/55*smooth(e.age*6);
 g.scale(scale,scale);g.rotate(.08*Math.sin(t*3+e.phase));
 // Each wing has its own shoulder pivot. The face stays still as the wings beat.
 const offset=tile*128;
 for(const side of [-1,1]){
  g.save();g.translate(32*side,0);g.rotate(side*flap*.34);
  g.drawImage(sheet,offset+(side<0?0:96),384,32,128,side<0?-32:0,-64,32,128);
  g.restore();
 }
 g.drawImage(sheet,offset+32,384,64,128,-32,-64,64,128);
 if(e.flash>0)light(g,0,0,69,'#fce2a9',e.flash*6);
 if(e.cycle<.5){
  light(g,0,10,58,'#ff5050',.4+Math.sin(t*30)*.22);
  sparkle(g,0,14,9*(1-e.cycle*2),'#fff5a8');
 }
 g.restore();
 if(locked)for(const s of [-1,1]){
  const x=e.x+s*size;
  line(g,x,e.y,x+5*s,e.y-5,'#afffff',2);line(g,x,e.y,x+5*s,e.y+5,'#afffff',2);
 }
 const width=e.boss?56:23;
 rect(g,e.x-width/2,e.y-size,width,3,ink);
 rect(g,e.x-width/2,e.y-size,width*e.hp/e.maxHp,2,color);
}
const ink='#191638';
export function paintFight(g,api,f,p){
 const x=p.x,y=p.y-p.z-20;
 if(f.shield)light(g,x,y,57,'#ff7c81',.6+.4*Math.sin(f.elapsed*30));
 for(const e of f.enemies){
  if(e.delay>.6)continue;
  if(e.delay>0){light(g,e.x,e.y,38,hues[f.zone.id]);sparkle(g,e.x,e.y,10*e.delay);continue;}
  shade(g,api,e,f.elapsed,f.zone.id,e===f.lock);
 }
 for(const b of f.bolts){
  light(g,b.x,b.y,18,'#ff4167');
  line(g,b.x,b.y,b.x-b.vx*.12,b.y-b.vy*.12,'#fe467c',4);
  ellipse(g,b.x,b.y,5,5,'#ff4c7c');ellipse(g,b.x,b.y,3,3,'#fffaaa');
 }
 for(const b of f.bursts)for(let i=0;i<18;i++){
  const r=b.age*(55+i%4*17)*(b.boss?1.6:1);
  sparkle(g,b.x+r*Math.cos(i*4),b.y+r*Math.sin(i*4),3-5*b.age,i%2?'#ffaf70':'#aeffff');
 }
 // Twin suit projectors track the selected creature.
 const shot=f.beams.at(-1);
 const side=shot?.side??(p.dir==='left'?-1:1);
 for(const s of [-1,1]){
  const hue=s===1?'#ff87d9':'#60efff',bx=x+s*21+side*10,by=y+s*2;
  const angle=shot?Math.atan2(shot.y-by,shot.x-bx):side>0?-.31:Math.PI+.31;
  g.save();g.translate(bx,by);g.rotate(angle);
  rect(g,-4,-4,18,9,'#1a1b36');rect(g,-2,-3,11,6,'#e3edff');
  rect(g,5,-2,11,4,hue);rect(g,9,-4,3,8,'#51608b');rect(g,1,-2,3,3,hue);
  g.restore();
  if(shot){
   const sx=bx+Math.cos(angle)*15,sy=by+Math.sin(angle)*15;
   g.save();g.globalAlpha=1-shot.age/.16;
   line(g,sx,sy,shot.x,shot.y,hue,5);line(g,sx,sy,shot.x,shot.y,'#fffbd3',2);
   light(g,sx,sy,22,hue);sparkle(g,shot.x,shot.y,5);
   g.restore();
  }
 }
 for(let i=0;i<5;i++)rect(g,x-22+i*9,y-49,8,4,i<f.hp?'#91fff4':'#693155');
 line(g,x-22,y-42,x-22+43*(1-f.delay/(f.boost?.19:.28)),y-42,'#fff1ad',2);
}
