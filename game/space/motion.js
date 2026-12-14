import {clamp} from '../orleans/paint.js';

export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function pair(x=300,y=256){
 return {x,y,z:0,altitude:0,dir:'down',walk:false,jump:0,path:[],trail:[],prints:[],last:0};
}
export const panoramaWidth=1536;
export function allowed(x,y,blocks,air=false,panorama=false){
 if(panorama)return x>=46&&x<=panoramaWidth-46&&y>=(air?155:230)&&y<=305;
 return x>=46&&x<=554&&y>=(air?151:195)&&y<=300&&(air||!blocks.some(([u,v,w,h])=>((x-u)/w)**2+((y-v)/h)**2<1));
}
// Eight-way walking grid. Reject shortcuts across the edge of a prop.
export function route(p,target,blocks){
 const air=p.altitude>0;
 if(p.panorama)return [{x:clamp(target.x,46,panoramaWidth-46),y:clamp(target.y,air?155:230,305)}];
 const goal={x:clamp(target.x,46,554),y:clamp(target.y,air?151:195,300)};
 if(air)return [goal];
 const queue=[{x:p.x,y:p.y,i:0,j:0}],seen=new Set([0]);
 let best=queue[0];
 for(const q of queue){
  if(distance(q,goal)<distance(best,goal))best=q;
  if(distance(q,goal)<7&&allowed(goal.x,goal.y,blocks)){best={...goal,prev:q};break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[-1,-1],[-1,1],[1,-1],[1,1]]){
   const i=q.i+dx,j=q.j+dy,key=i+j*200,x=p.x+8*i,y=p.y+8*j;
   if(seen.has(key)||!allowed(x,y,blocks)||!allowed(x-dx*4,y-dy*4,blocks))continue;
   seen.add(key);queue.push({x,y,i,j,prev:q});
  }
 }
 const path=[];
 for(let q=best;q.prev;q=q.prev)path.unshift({x:q.x,y:q.y});
 return path;
}
export function flight(p,blocks){
 if(p.jump)return false;
 if(p.altitude){
  if(!allowed(p.x,p.y,blocks,false,p.panorama))return false;
  p.altitude=0;
 }else p.altitude=48;
 p.path=[];return true;
}
export function move(p,keys,dt,blocks,place,boots,t){
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 let dx=key('d','arrowright')-key('a','arrowleft'),dy=key('s','arrowdown')-key('w','arrowup');
 if(dx||dy)p.path=[];
 if(p.altitude)p.altitude=clamp(p.altitude+dt*66*(key('r','rise')-key('c','lower')),23,88);
 const moon=place==='moon';
 if(p.jump){
  p.jump=Math.min(1,p.jump+dt/(moon?1.95:boots?1.42:.82));
  p.z=(boots?61:moon?40:18)*Math.sin(Math.PI*p.jump**.82);
  if(p.jump===1)p.z=p.jump=0;
 }else p.z+=clamp((p.altitude-p.z)*6,-76,76)*dt;
 if(!p.altitude&&p.z<.5)p.z=0;
 p.walk=false;
 let budget=dt*(p.altitude?143:moon?84:103);
 while(budget>.001){
  if(p.path.length){dx=p.path[0].x-p.x;dy=p.path[0].y-p.y;}
  const d=Math.hypot(dx,dy);
  if(!d){if(p.path.length){p.path.shift();continue;}break;}
  const step=Math.min(3,budget,p.path.length?d:Infinity);
  const air=p.z>=19&&p.altitude>0;
  let vx=dx/d*step,vy=dy/d*step;
  if(place==='uranus'&&!p.path.length&&Math.abs(p.y-247)<23&&dx>0)vx*=1.48;
  const ox=p.x,oy=p.y;
  if(allowed(ox+vx,oy+vy,blocks,air,p.panorama)){p.x+=vx;p.y+=vy;}
  else if(!p.path.length){
   if(allowed(ox+vx,oy,blocks,air,p.panorama))p.x+=vx;
   if(allowed(p.x,oy+vy,blocks,air,p.panorama))p.y+=vy;
  }else break;
  if(p.x===ox&&p.y===oy)break;
  p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';p.walk=true;
  budget-=step;
  if(p.path.length&&step>=d){p.path.shift();if(!p.path.length)break;}
 }
 if(p.walk&&moon&&!p.z&&t-p.last>.15){
  p.prints.push({x:p.x,y:p.y,t});p.last=t;
 }
 if(p.z&&t-p.last>.034){p.trail.push({x:p.x,y:p.y-p.z,t});p.last=t;}
 while(p.trail.length&&p.trail[0].t<t-.75)p.trail.shift();
 while(p.prints.length&&p.prints[0].t<t-4)p.prints.shift();
}
