import {rect,ellipse,clamp,line} from '../orleans/paint.js';
import {light,sparkle,smooth} from './art.js';

const ink='#17182e',gold='#ffe395';
export function plate(g,x,y,w,h,color,edge=ink){
 rect(g,x+4,y-2,w-8,h+4,edge);
 rect(g,x-2,y+4,w+4,h-8,edge);
 rect(g,x,y,w,h,edge);
 rect(g,x+4,y,w-8,h,color);
 rect(g,x,y+4,w,h-8,color);
 rect(g,x+5,y+1,w-10,1,'#ffffff40');
}
export function caption(g,text,x,y,size=15,tint='#fff6d5'){
 g.font=size+'px VT323, monospace';g.textAlign='center';
 g.fillStyle=ink;g.fillText(text,x,y+1);
 g.fillStyle=tint;g.fillText(text,x,y);
}
export function ring(g,x,y,r,c,width=2,a=0,b=Math.PI*2){
 g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=width;g.strokeStyle=c;g.stroke();
}
export function target(x,y,r=24){return {x,y,r};}
export function tile(x,y,w,h){return {x,y,w,h};}
export function dots(g,x,y,num,completed){
 for(let i=0;i<num;i++){
  const dx=x+12*(i-(num-1)/2);
  ellipse(g,dx,y,3,3,i<completed?gold:'#696286');
  if(i<completed)sparkle(g,dx,y,3);
 }
}
export function flower(g,x,y,t,hue,open=1){
 const k=smooth(open),h=Math.round(9+24*k),bend=Math.round(Math.sin(t*2+x)*2);
 line(g,x,y,x+bend,y-h,'#123446',5);
 line(g,x,y,x+bend,y-h,'#65c59d',2);
 for(const s of [-1,1]){
  const dx=x+s*(5+5*k),dy=y-h*.46+s*3;
  ellipse(g,dx,dy,6+k*4,4+k*2,'#163551');
  ellipse(g,dx,dy-1,5+k*4,3+k*2,s>0?'#3b9d85':'#82d598');
  line(g,x,dy+3,dx+s*4,dy-2,'#baf6a5');
 }
 if(k<.08)return;
 const cx=x+bend,cy=y-h;
 light(g,cx,cy,32,hue,.35);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+t*.12,px=cx+Math.cos(a)*9*k,py=cy+Math.sin(a)*9*k;
  ellipse(g,px,py,7*k,7*k,'#592f58');
  ellipse(g,px,py-1,6*k,6*k,hue);
  rect(g,px-2,py-4,3*k,2*k,'#ffedce');
 }
 ellipse(g,cx,cy,6*k,6*k,'#9b5150');
 ellipse(g,cx,cy-1,5*k,5*k,'#ffcc62');
 rect(g,cx-3,cy-4,4*k,2*k,'#fff9b7');
}
export function gear(g,x,y,r,angle,metal){
 g.save();g.translate(x,y);g.rotate(angle);
 for(let i=0;i<10;i++){
  g.rotate(Math.PI/5);
  rect(g,-4,-r-3,8,9,ink);rect(g,-3,-r-2,6,8,metal);
 }
 ellipse(g,0,0,r-2,r-2,ink);
 ring(g,0,0,r-5,metal,5);
 for(let i=0;i<4;i++){g.rotate(Math.PI*.5);rect(g,-2,-r+6,4,r-6,metal);}
 ellipse(g,0,0,6,6,metal);ellipse(g,0,0,3,3,ink);g.restore();
}
export function cable(g,start,end,color){
 const dx=(end.x-start.x)*.42;
 for(const [c,w] of [[ink,7],[color,4],['#fff6ce88',1]]){
  g.beginPath();g.moveTo(start.x,start.y);
  g.bezierCurveTo(start.x+dx,start.y,end.x-dx,end.y,end.x,end.y);
  g.lineWidth=w;g.strokeStyle=c;g.stroke();
 }
}
export function cursor(g,x,y,t){
 const top=y+Math.sin(t*5)*2;
 for(const [c,w] of [[ink,5],[gold,3]]){
  line(g,x-5,top,x,top+4,c,w);line(g,x,top+4,x+5,top,c,w);
 }
}
// Common input for taps, drag-to-connect, and keyboard navigation.
export function workbench(game,win,cue){
 let time=0,finish=-1,focus=-1,drag=null,feedback=0;
 function pick(i){
  if(finish>=0||i<0||game.done())return;
  const result=game.choose(i);
  if(result===false){feedback=.28;cue([48,43]);}
 }
 function pointer(x,y,phase){
  const i=game.targets.findIndex(q=>q.w?
   Math.abs(q.x-x)<=q.w/2&&Math.abs(q.y-y)<=q.h/2:Math.hypot(q.x-x,q.y-y)<=q.r);
  focus=-1;
  if(phase==='down'){
   drag={x,y,i};pick(i);
  }else if(phase==='move'&&drag){
   drag.x=x;drag.y=y;
   if(game.slide&&i!==drag.i){drag.i=i;pick(i);}
  }else if(phase==='up'&&drag){
   if(i!==drag.i&&game.connect)pick(i);
   drag=null;
  }else if(phase==='cancel')drag=null;
 }
 function key(k){
  const count=game.targets.length;
  if(finish>=0)return;
  if(k==='r'&&game.replay){game.replay();return;}
  if(k===' '||k==='e'||k==='enter'){pick(Math.max(0,focus));return;}
  if(/^[1-9]$/.test(k)&&Number(k)<=count){pick(Number(k)-1);return;}
  const step={arrowleft:-1,arrowright:1,arrowup:-(game.cols||1),arrowdown:game.cols||1}[k];
  if(step&&game.slide){pick(clamp(game.lane()+step,0,count-1));return;}
  if(step)focus=focus<0?0:(focus+step+count)%count;
 }
 function tick(dt){
  time+=dt;feedback=Math.max(0,feedback-dt);
  if(finish<0){
   game.tick?.(dt);
   if(game.done()){finish=time;win();cue([72,76,83]);}
  }
  return finish>=0&&time-finish>1.25;
 }
 function paint(g,api){
  const accent=game.color||'#82f6e2';
  rect(g,0,0,600,360,'#080e2488');
  g.save();
  g.translate(300+Math.round(feedback*9*Math.sin(time*64)),180);
  g.scale(1.12,1.12);g.translate(-150,-104);
  plate(g,-3,-4,306,216,'#252442',feedback? '#ff8784':'#ceb587');
  plate(g,3,2,294,204,'#111a33','#11152a');
  light(g,150,111,155,accent,.1);
  for(let i=0;i<38;i++)rect(g,11+i*47%278,31+i*i*23%151,1,1,'#cde7ff42');
  for(const x of [10,290])for(const y of [9,199])ellipse(g,x,y,2,2,'#70647c');
  game.draw(g,api,time,drag);
  const goal=game.targets[focus];
  if(goal&&finish<0&&game.targets.length>1){
   if(goal.w){
    g.strokeStyle=gold;g.lineWidth=2;
    g.strokeRect(goal.x-goal.w/2,goal.y-goal.h/2,goal.w,goal.h);
   }else ring(g,goal.x,goal.y,goal.r-1,gold);
  }
  caption(g,finish>=0?'¡Listo!':game.hint(),150,22,16,finish>=0?gold:'#fff1c7');
  if(finish>=0)for(let i=0;i<21;i++){
   const u=clamp((time-finish)*.85,0,1);
   sparkle(g,150+Math.cos(i*4)*u*139,110+Math.sin(i*4)*u*90,3*(1-u),accent);
  }
  g.restore();
 }
 return {key,pointer,tick,paint,hint:game.hint};
}
