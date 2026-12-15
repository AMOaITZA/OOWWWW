import {TAU,atlas,clamp,dir,ellipse,line,rect,glow} from './paint.js';
import {bottles,targets,ringEnd,ringScore,star} from './fair.js';
import {glint,piece} from './promenade.js';
import {actor} from './stage.js';

function hoop(g,x,y,w,h=4,angle=0,color='#ffdc72'){
 g.save();g.translate(x,y);g.rotate(angle);
 for(const [dy,width,tint] of [[1,4,'#542034'],[0,3,color],[-.8,1,'#fffbc3']]){
  g.beginPath();g.ellipse(0,dy,w,h,0,0,TAU);g.lineWidth=width;g.strokeStyle=tint;g.stroke();
 }
 g.restore();
}
function score(g,x,y,n){
 g.textAlign='center';g.font='17px VT323, monospace';g.lineWidth=3;
 g.strokeStyle='#431b32';g.strokeText(n,x,y);g.fillStyle='#ffedab';g.fillText(n,x,y);
}
function burst(g,x,y,u,points){
 for(let i=0;i<17;i++){
  const a=i*2.4,r=u*(20+(i%4)*6);
  const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+23*u*u;
  if(i%2)star(g,px,py,4*(1-u),['#fff4ab','#2bf3c5','#ff9cbc'][i%3]);
  else glint(g,px,py,2*(1-u));
 }
 score(g,x,y-10-24*u,'+'+points);
}
function balloons(g,api,a){
 for(const target of targets(a.time)){
  const {x,y,i,bonus}=target;
  const rise=clamp(1+(a.time-(a.hits[i]??-1))/.25,0,1);
  if(!rise)continue;
  g.save();g.translate(x,y);g.scale(rise,rise);
  const offset=Math.cos(a.time*2+i)*3;
  g.beginPath();g.moveTo(0,10);g.bezierCurveTo(7,17,-6,21,offset,30);
  g.strokeStyle='#ffe7b8';g.lineWidth=1;g.stroke();
  g.rotate(Math.sin(a.time*2+i)*.12);
  if(bonus){
   glow(g,0,0,24,.62);
   glint(g,offset-11,-11,2.5);glint(g,15,4-offset,1.5);
  }
  piece(g,api,bonus?1:[0,2,3][i%3],0,0,bonus?38:32);
  if(a.selected===i){
   g.strokeStyle='#94fff2';g.lineWidth=1.5;g.beginPath();g.arc(0,0,19,0,TAU);g.stroke();
  }
  g.restore();
 }
 for(const hit of a.sparks)burst(g,hit.x,hit.y,(a.time-hit.at)/.66,hit.points);
}
const players=[{who:'leo',x:163,side:1},{who:'itza',x:322,side:-1}];
export const throwingHand=turn=>{const player=players[turn%2];return player.x+29*player.side;};
export function arcPoint(f,u){
 const x=f.startX+(f.x-f.startX)*u;
 return {x,y:224+(f.y-224)*u-283*u*(1-u)};
}
const colors=['#72f1ce','#ffd567','#f8a1b5','#9bbdff','#fbb972'];
function toss(g,api,a){
 for(const [i,b] of bottles.entries()){
  const count=a.landed.filter(p=>p.x===b.x);
  ellipse(g,b.x,b.y+33,14,2,'#55304388');
  piece(g,api,4+i%4,b.x,b.y+15,34,39);
  count.forEach(({turn},j)=>hoop(g,b.x,b.y+17-j*3,13,3,0,colors[turn]));
  score(g,b.x,b.y-9,b.value);
 }
 if(a.result&&a.time-a.result.at<.82){
  const {x,y,at,score}=a.result,u=(a.time-at)/.82;
  if(score)burst(g,x,y,u,score);
  else{g.save();g.globalAlpha=1-u;hoop(g,x+u*15,y+13+u*22-12*Math.abs(Math.sin(u*7)),10,4,u*3);g.restore();}
 }
 if(a.turn===5)return;
 if(a.flight){
  const u=clamp((a.time-a.flight.at)/.85,0,1);
  const {x,y}=arcPoint(a.flight,u);
  const hit=ringScore(a.flight);
  hoop(g,x,y+(hit&&u===1?6:0),13,4+5*Math.sin(Math.PI*u),Math.sin(u*TAU)*.61,colors[a.turn]);
 }else{
  const end=ringEnd(a.aim,a.power),aim={...end,startX:throwingHand(a.turn)};
  for(let j=1;j<=16;j++){
   const q=arcPoint(aim,(j+(a.time*3)%1)/18);
   ellipse(g,q.x,q.y,1.4,1.4,'#ffeaa8c9');
  }
  const good=ringScore(end);
  if(good)glow(g,end.x,end.y,20,.38);
  hoop(g,end.x,end.y,12,4,0,good?'#8dffce':'#ffb27d');
 }
}
export function gameBoard(g,api,a){
 const magic=a.type==='magic';
 atlas(g,api.assetImage(dir+'attractions.png'),magic?1:2,2,2,0,0,480,270);
 if(magic)balloons(g,api,a);else toss(g,api,a);
 for(const [i,{who,x,side}] of players.entries()){
  const turn=!magic&&a.turn<5&&a.turn%2===i;
  const dt=a.time-(magic?a.last:a.flight?.at??-1);
  const active=magic?i===a.combo%2:turn;
  const lean=active?Math.sin(clamp(dt/.48,0,1)*Math.PI):0;
  // Stage the players in front of the counter with their feet below frame.
  const y=(turn?274:279)-lean*3;
  g.save();
  if(turn){
   g.beginPath();g.rect(0,0,480,270);g.rect(side>0?x+14:x-32,y-39,18,25);g.clip('evenodd');
  }
  actor(g,api,who,x+lean*side*3,y,'up',0,2.13);
  g.restore();
  if(turn){
   const hx=throwingHand(a.turn)+side*lean*5,hy=225-lean*17;
   line(g,x+side*11,y-36,hx,hy,'#1d1428',8);
   line(g,x+side*11,y-36,hx,hy,i?'#2a2439':'#ac313b',5);
   ellipse(g,hx,hy,3.5,3.5,'#d18c6d');
   if(!a.flight)hoop(g,hx,224,12,4,0,colors[a.turn]);
  }
 }
}
