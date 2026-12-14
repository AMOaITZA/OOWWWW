import {ellipse,rect,line} from '../orleans/paint.js';
import {light,sprite,sparkle} from './art.js';
import {cable,cursor,dots,gear,plate,ring,target,tile} from './workbench.js';

const colors=['#ff9595','#75ecff','#ffdc73'];
const copper='#ffb669',dark='#17132e',mint='#7efae8';

export function wiring(cue){
 const ports=Array.from({length:6},(_,i)=>target(i<3?56:244,59+i%3*53,25));
 const marks=[0,1,2,2,0,1],connected=[];
 let start=-1;
 return {
  targets:ports,connect:true,cols:3,
  hint:()=> 'Une los conectores de la misma forma',
  choose(i){
   if(connected.includes(marks[i]))return;
   if(start<0||Math.floor(start/3)===Math.floor(i/3)){start=i;cue([67]);return;}
   if(marks[start]!==marks[i]){start=-1;return false;}
   connected.push(marks[i]);start=-1;cue([72,79]);
  },
  done:()=>connected.length===3,
  draw(g,api,t,drag){
   for(const x of [33,221])plate(g,x,34,46,155,'#3c4064');
   for(const i of connected)cable(g,ports[i],ports[marks.lastIndexOf(i)],colors[i]);
   if(start>=0){
    const q=ports[start];
    cable(g,q,drag||{x:q.x<150?112:188,y:q.y},colors[marks[start]]);
   }
   for(const [i,q] of ports.entries()){
    const {x,y}=q,id=marks[i],color=colors[id];
    if(connected.includes(id)||start===i)light(g,x,y,32,color,.55);
    ellipse(g,x,y,17,17,dark);ring(g,x,y,15,color,2);
    if(id===0)ellipse(g,x,y,7,7,color);
    if(id===1)rect(g,x-6,y-6,12,12,color);
    if(id===2){
     g.save();g.translate(x,y);g.rotate(Math.PI/4);rect(g,-6,-6,12,12,color);g.restore();
    }
    if(i===start)ring(g,x,y,19+Math.sin(t*5),'white');
   }
   if(!connected.length&&start===-1)cursor(g,56,36,t);
  }
 };
}

// Port bits run clockwise from north. A closed loop cannot power the exit.
const offsets=[-3,1,3,-1];
export function tracePower(tiles){
 const powered=new Set();
 let i=3,input=8;
 while(i>=0&&i<9&&!powered.has(i)&&tiles[i]&input){
  powered.add(i);
  const exit=tiles[i]^input;
  if(i===5&&exit===2)return {powered,lit:true};
  if((exit===2&&i%3===2)||(exit===8&&i%3===0))break;
  const d=[1,2,4,8].indexOf(exit);
  i+=offsets[d];input=1<<((d+2)%4);
 }
 return {powered,lit:false};
}
export const turn=tile=>((tile<<1)&15)|(tile>>3);
const layouts=[
 [6,10,12,9,5,3,3,10,9],
 [5,6,12,10,9,3,3,10,9],
 [6,12,6,9,5,6,3,3,9]
];
// Each solved board is scrambled by quarter turns.
export function conduits(id,n,cue){
 const ice=id==='uranus';
 const color=ice?'#9bdfff':mint;
 const tiles=layouts[n].map((tile,i)=>{
  const turns=(i*7+n+2)%4;
  for(let j=0;j<turns;j++)tile=turn(tile);
  return tile;
 });
 const cells=tiles.map((_,i)=>tile(102+i%3*48,64+Math.floor(i/3)*48,48,48));
 let power=tracePower(tiles);
 return {
  targets:cells,cols:3,color,
  hint:()=>ice?'Gira los cristales para unir las orillas':'Gira las tuberías hasta el núcleo',
  choose(i){
   tiles[i]=turn(tiles[i]);power=tracePower(tiles);
   cue([56+power.powered.size*3]);
  },
  done:()=>power.lit,
  draw(g,api,t){
   for(const [i,{x,y}] of cells.entries()){
    const on=power.powered.has(i),c=on?color:'#8693ad';
    plate(g,x-21,y-21,42,42,on?'#34555e':'#303956');
    for(let d=0;d<4;d++)if(tiles[i]&(1<<d)){
     const dx=[0,1,0,-1][d],dy=[-1,0,1,0][d];
     for(const [w,col] of [[12,dark],[8,c],[2,on?'#fffbd9':'#c1c6d3']])line(g,x,y,x+24*dx,y+24*dy,col,w);
    }
    ellipse(g,x,y,7,7,c);ellipse(g,x,y,3,3,on?'#fffbd9':dark);
    if(on)light(g,x,y,24,color,.24+.15*Math.sin(t*4+i));
   }
   for(const [x,dx,c] of [[44,34,color],[256,-34,power.lit?color:'#58627b']]){
    line(g,x,112,x+dx,112,c,6);
    light(g,x,112,32,c,.5);
    if(ice)sprite(g,api,'orbits',11,x,112,38);
    else gear(g,x,112,20,power.lit||x===44?t:0,c);
   }
   if(!power.powered.size)cursor(g,102,84,t);
  }
 };
}

export function syncDial(id,n,cue){
 const engine=id==='engine',moon=id==='moon',goal=engine?3:n+2;
 let angle=0,phase=0,hits=0,lock=0;
 const gap=engine?.51:.62-n*.065;
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 return {
  targets:[target(150,109,145)],
  hint:()=>engine?'Toca cuando la rueda pase por el oro':'Toca al cruzar la señal dorada',
  tick(dt){
   lock=Math.max(0,lock-dt);
   if(!lock)angle+=(1.95+n*.24+hits*.26)*dt*(hits%2?-1:1);
  },
  choose(){
   if(lock)return;
   if(Math.abs(wrap(angle-phase+Math.PI/2))>gap){lock=.18;return false;}
   hits++;cue([69+hits*2,76+hits*2]);phase+=2.43;lock=.34;
  },
  done:()=>hits===goal,
  draw(g,api,t){
   const x=150,y=109,r=59,arc=phase-Math.PI/2;
   ring(g,x,y,r,'#405277',7);
   ring(g,x,y,r,'#ffcd67',9,arc-gap,arc+gap);
   ring(g,x,y,r,'#fff9be',2,arc-gap,arc+gap);
   if(engine){
    gear(g,x,y,39,angle*.35,copper);gear(g,65,88,18,-angle,mint);gear(g,235,131,18,-angle,mint);
    for(const s of [-1,1])for(let j=0;j<3;j++)rect(g,146+s*94,148-j*57,8,4,hits>j?mint:'#69748e');
   }else sprite(g,api,'orbits',moon?3:7,x,y,80,80,t*.1);
   const px=x+r*Math.cos(angle),py=y+r*Math.sin(angle);
   light(g,px,py,24,mint);
   if(engine)gear(g,px,py,12,-angle*2,mint);
   else sprite(g,api,moon?'treasures':'orbits',moon?12:11,px,py,32);
   if(lock>.18)for(let i=0;i<7;i++)sparkle(g,x+Math.cos(i+t)*44,y+Math.sin(i+t)*44,2);
   dots(g,x,190,goal,hits);
  }
 };
}
