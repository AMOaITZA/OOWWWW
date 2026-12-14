import {clamp,ellipse,rect,line} from '../orleans/paint.js';
import {sprite,smooth,sparkle,light} from './art.js';
import {dots,ring,tile} from './workbench.js';

const lanes=[60,150,240];
export function catchLight(id,n,cue){
 const garden=id==='garden',goal=garden?4:4+n;
 const hue=garden?'#ffdc75':'#9ffaff';
 const pattern=garden?[0,2,1,0]:[[2,1,0,2],[0,1,2,0,1],[2,0,1,2,1,0]][n];
 let lane=1,x=150,score=0,fall=0,flash=0;
 return {
  color:hue,targets:lanes.map(x=>tile(x,107,90,180)),slide:true,lane:()=>lane,
  hint:()=>garden?'Mueve la maceta y atrapa la luz':'Mueve a Lucero y recoge los cristales',
  choose(i){lane=i;},
  tick(dt){
   x+=clamp(lanes[lane]-x,-dt*455,dt*455);
   flash=Math.max(0,flash-dt);
   fall+=dt/(garden?1.65:1.58-n*.21-score*.045);
   if(fall>=.86&&fall<1.18&&Math.abs(x-lanes[pattern[score]])<29){
    flash=.48;fall=0;cue([67+score*3,79+score*3]);score++;
   }else if(fall>=1.25)fall=0;
  },
  done:()=>score===goal,
  draw(g,api,t){
   if(!garden){
    g.save();g.globalAlpha=.35;sprite(g,api,'orbits',7,153,91,151);g.restore();
   }
   for(const [i,u] of lanes.entries()){
    ellipse(g,u,174,40,5,'#182840');
    ellipse(g,u,172,39,4,lane===i?hue:'#38496b');
    for(let j=0;j<6;j++)rect(g,u,47+j*20,1,5,'#d8f5ff55');
   }
   if(score<goal){
    const dx=lanes[pattern[score]],dy=46+fall*100;
    light(g,dx,dy,38,hue,.55);
    for(let i=0;i<6;i++){
     const k=(t*1.42+i/6)%1;
     if(dy-k*36>33)sparkle(g,dx+Math.sin(i*7+t*3)*9,dy-k*36,2.4*(1-k),hue);
    }
    sprite(g,api,garden?'treasures':'orbits',garden?9:11,dx,dy,34,34,Math.sin(t*5)*.17);
   }
   const y=143+Math.sin(t*4)*2-Math.sin(flash*6.5)*8;
   if(garden)sprite(g,api,'orbitals',score===goal?4:1,x,y,57+score*5);
   else sprite(g,api,'beings',9,x,y,54,54,clamp((lanes[lane]-x)/300,-.28,.28));
   if(flash>0)for(let j=0;j<10;j++){
    const r=48-flash*65;
    sparkle(g,x+r*Math.cos(j*2.4),y+r*Math.sin(j*2.4),flash*6,hue);
   }
   dots(g,150,192,goal,score);
  }
 };
}

// Swap two bubbles along opposite arcs so the player can follow each one.
export function reef(n,cue){
 const count=n+3,spacing=252/count;
 const pods=Array.from({length:count},(_,i)=>tile(150+(i-(count-1)/2)*spacing,112,spacing,72));
 const swaps=[[[0,1],[1,2]],[[2,0],[1,3],[0,1]],[[1,3],[2,4],[3,0],[0,2]]][n];
 const speed=.94-.1*n;
 let clock=0,step=0,hidden=[0,2,1][n],found=false;
 return {
  color:'#73eaff',targets:pods,
  hint:()=>clock<1.5?'Sigue a la medusa':step===swaps.length?'Toca su burbuja':'No la pierdas de vista…',
  tick(dt){
   clock+=dt;
   if(step<swaps.length&&clock>=1.5+(step+1)*speed){
    const [a,b]=swaps[step++];
    if(hidden===a)hidden=b;else if(hidden===b)hidden=a;
    cue([64+3*step]);
   }
  },
  choose(i){
   if(step!==swaps.length)return;
   if(i===hidden){found=true;clock=0;return;}
   step=clock=0;hidden=[0,2,1][n];return false;
  },
  done:()=>found,
  draw(g,api,t){
   for(let j=0;j<21;j++){
    const x=20+j*37%256,y=183-(t*16+j*43)%147;
    ring(g,x,y,j%3+1,'#91f2ff55',1);
   }
   for(let i=0;i<20;i++){
    const x=15+i*14,dy=10+9*Math.sin(i*7),a=2*Math.sin(t*2+i);
    line(g,x,191,x+a,184-dy,'#316088',4);
    line(g,x+a,184-dy,x+5+a,180-dy,'#63adae',2);
   }
   const [a,b]=swaps[step]||[-1,-1];
   const k=smooth((clock-1.5)/speed-step),r=Math.min(29,spacing*.44);
   for(const [i,pod] of pods.entries()){
    const dest=i===a?b:i===b?a:i;
    const x=pod.x+(pods[dest].x-pod.x)*k;
    const y=112+Math.sin(t*3+i)*2+Math.sign(dest-i)*34*Math.sin(Math.PI*k);
    if(found&&i===hidden){
     const u=smooth(clock*2);
     light(g,x,y,68,'#86ecff');
     sprite(g,api,'beings',11,x,y-u*26,44+u*18);
     continue;
    }
    ellipse(g,x,y,r,r,'#173265');
    light(g,x,y+4,r,'#9698fa',.66);
    ring(g,x,y,r,'#7aeaf2',2);
    ring(g,x,y,r-4,'#fffcdc',2,3.6,4.45);
    ring(g,x,y,r-3,'#dea1ff',2,.3,1.7);
    if(i===hidden&&clock<1.5){
     g.save();g.globalAlpha=1-smooth((clock-1.18)/.32);
     sprite(g,api,'beings',11,x,y+2,r*1.72);g.restore();
    }
   }
  }
 };
}
