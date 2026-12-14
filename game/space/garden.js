import {ellipse,rect,line,clamp} from '../orleans/paint.js';
import {light,sparkle,sprite,smooth} from './art.js';
import {target,tile,cursor,dots} from './workbench.js';

const petals=['#ff8eae','#ffc664','#b59aff'];
const row=[60,150,240];

export function water(cue){
 const growth=[0,0,0];
 const queue=[];
 let cloud=150;
 return {
  color:'#86ffd0',targets:row.map(x=>target(x,137,43)),
  hint:()=> 'Toca las macetas para regarlas',
  choose(i){if(growth[i]<1&&!queue.includes(i)){queue.push(i);cue([65+i*3]);}},
  tick(dt){
   if(!queue.length)return;
   const selected=queue[0];
   cloud+=clamp(row[selected]-cloud,-350*dt,350*dt);
   if(cloud!==row[selected]||growth[selected]===1)return;
   growth[selected]=Math.min(1,growth[selected]+dt*1.4);
   if(growth[selected]===1){queue.shift();cue([72,79]);}
  },
  done:()=>growth.every(k=>k===1),
  draw(g,api,t){
   const selected=queue[0];
   rect(g,25,166,250,6,'#915564');rect(g,25,165,250,2,'#ffcf92');
   for(const [i,x] of row.entries()){
    const k=growth[i];
    const stage=k<.35?0:1;
    const h=70+8*Math.sin(k*Math.PI);
    sprite(g,api,'orbitals',stage,x,166-h*.44,70,h);
    if(k===1)light(g,x,119,26,petals[i],.28+.14*Math.sin(t*4+i));
    else if(!queue.includes(i))cursor(g,x,105,t);
    rect(g,x-18,178,36,3,'#34446a');rect(g,x-18,178,36*growth[i],3,'#77edff');
   }
   const y=57+Math.sin(t*3)*3;
   if(selected>=0&&growth[selected]<1&&cloud===row[selected]){
    for(let i=0;i<19;i++){
     const fall=(i/19+t*1.6)%1;
     rect(g,cloud+(i*19)%40-20,y+13+fall*60,2,5,'#84edff');
    }
   }
   sprite(g,api,'beings',8,cloud,y,65);
  }
 };
}

export function pollinate(cue){
 const plants=[tile(60,120,78,104),tile(150,132,78,105),tile(240,120,78,104)];
 const visited=new Set();
 let pollen=null,x=150,y=54,goal={x,y};
 return {
  color:'#ff99ba',targets:plants,connect:true,
  hint:()=>pollen===null?'Toma polen de una flor':'Llévalo a la maceta central',
  choose(i){
   if(i===1){
    if(pollen===null)return false;
    visited.add(pollen);pollen=null;cue([72,76,81]);
   }else{
    if(visited.has(i))return false;
    pollen=i;cue([71]);
   }
   goal={x:plants[i].x,y:plants[i].y-22};
  },
  tick(dt){x+=(goal.x-x)*dt*10;y+=(goal.y-y)*dt*10;},
  done:()=>visited.size===2,
  draw(g,api,t,drag){
   for(const [i,q] of plants.entries()){
    const step=i!==1?[2,0,3][i]:visited.size===2?4:1;
    sprite(g,api,'orbitals',step,q.x,q.y+(i===1?16:8),82,82);
    if(visited.has(i))sparkle(g,q.x,q.y-29,4);
    else if(pollen===null?i!==1:i===1)cursor(g,q.x,q.y-30,t);
   }
   const follow=drag&&pollen!==null;
   const bx=follow?drag.x:x,by=(follow?drag.y:y)+Math.sin(t*6)*3;
   if(pollen!==null)light(g,bx,by,32,petals[pollen]);
   sprite(g,api,'orbitals',5,bx,by,38,38+2*Math.sin(t*31),Math.sin(t*6)*.13);
   if(pollen!==null)for(let i=0;i<9;i++)sparkle(g,bx+Math.cos(t*4+i)*14,by+Math.sin(t*4+i)*12,1,petals[pollen]);
   dots(g,150,195,2,visited.size);
  }
 };
}

export function rescue(n,cue){
 const drifts=[54,146,237].map(x=>target(x,131,42));
 const thread=[target(66,70),target(113,146),target(156,70),target(195,146),target(234,70)];
 const ingredients=[target(64,70,29),target(150,65,29),target(236,70,29)];
 const targets=[drifts,thread,ingredients][n],found=[];
 const hiding=Math.floor(Math.random()*3);
 let age=0;
 return {
  targets,color:'#b6b0ff',
  hint:()=>['Busca a Copito bajo la nieve','Cose la manta siguiendo la luz','Añade los ingredientes a la sopa'][n],
  choose(i){
   if(found.includes(i))return;
   if(n===1&&i!==found.length)return false;
   found.push(i);age=0;cue([63+found.length*3]);
  },
  tick(dt){age+=dt;},
  done:()=>n===0?found.includes(hiding):found.length===targets.length,
  draw(g,api,t){
   if(n===0){
    for(const [i,q] of drifts.entries()){
     const open=found.includes(i);
     if(i===hiding)sprite(g,api,'beings',12,q.x,119+Math.sin(t*4)*4,57);
     const k=open?1-(found.at(-1)===i?smooth(age*4):1):1;
     if(k)sprite(g,api,'orbitals',11,q.x,148-24*k,93,106*k);
     if(!open&&i===hiding)sparkle(g,q.x+5,92,2+Math.sin(t*5));
    }
    for(let i=0;i<46;i++)ellipse(g,18+i*67%265,38+(i*23+t*32)%143,1,1,'white');
   }else if(n===1){
    rect(g,32,45,236,123,'#794676');
    for(let i=0;i<10;i++)rect(g,33+i*24,45,11,123,'#cf7ca8');
    for(let i=0;i<7;i++)rect(g,32,47+i*18,236,8,'#ffb4cf72');
    for(const [i,q] of thread.entries()){
     if(i>0&&i<found.length)line(g,thread[i-1].x,thread[i-1].y,q.x,q.y,'#fff8c5',4);
     ellipse(g,q.x,q.y,9,9,'#341e50');
     ellipse(g,q.x,q.y,5,5,i<found.length?'#fff8c5':'#875d8b');
     if(i===found.length){light(g,q.x,q.y,25,'#ffeb99');cursor(g,q.x,q.y-22,t);}
    }
   }else{
    sprite(g,api,'orbitals',7,150,139,106);
    for(const [i,q] of ingredients.entries()){
     const u=found.includes(i)?found.at(-1)===i?smooth(age*3):1:0;
     const x=q.x+(145+12*i-q.x)*u,y=q.y+(135-q.y)*u;
     if(u<1)sprite(g,api,'orbitals',8+i,x,y,43*(1-u*.8));
     if(!u)cursor(g,x,y-24,t);
    }
    for(let i=0;i<10;i++)ellipse(g,118+i*7,126+Math.sin(i+t*4)*6,2,1,'#fff8c7');
    sprite(g,api,'beings',12,243,151+Math.sin(t*4)*4,54);
   }
  }
 };
}
