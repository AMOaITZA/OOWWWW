import {CAMP,trailX,clamp} from './hike-route.js';
import {polygon,glow} from './hike-landscape.js';
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
export const campX=trailX(CAMP);
function line(g,x,y,x2,y2,color){
  g.strokeStyle=color;g.lineWidth=1;g.beginPath();g.moveTo(Math.round(x)+.5,Math.round(y)+.5);g.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);g.stroke();
}
function pack(g,x,y,color){
  polygon(g,[[x-5,y],[x-6,y-10],[x-3,y-14],[x+4,y-14],[x+7,y-9],[x+6,y]],'#524839');
  g.fillStyle=color;g.fillRect(x-4,y-12,9,10);g.fillStyle='#cda677';g.fillRect(x-4,y-10,9,2);g.fillRect(x-2,y-6,5,3);g.fillStyle='#6b604d';g.fillRect(x-3,y-12,1,8);g.fillRect(x+3,y-12,1,8);g.fillStyle='#d9bc85';g.fillRect(x+2,y-9,3,1);
}
function lantern(g,x,y,t){
  glow(g,x,y-5,18,'#ffd38a69');g.fillStyle='#685646';g.fillRect(x-3,y-11,6,11);
  g.fillStyle='#f3ba6b';g.fillRect(x-2,y-8,4,6);g.fillStyle='#fff1b2';g.fillRect(x-1,y-6,2,3);
  line(g,x-2,y-11,x,y-14,'#544e44');line(g,x,y-14,x+2,y-11,'#544e44');
}
function tent(g,x,y,p,t){
  const spread=ease((p-.10)/.26),rise=ease((p-.35)/.4);
  if(!spread)return;
  const w=34*spread,h=4+36*rise,flutter=Math.sin(t*2)*rise*.9;
  const peak=[x+6,y-h],far=[x-26,y-h-6+flutter];
  polygon(g,[[x-w-13,y-2],[x+w+6,y+4],[x+w-2,y+9],[x-w-6,y+6]],'#535b493e');
  if(p>.34){line(g,x-21,y+2,...far,'#7c684c');line(g,x+6,y+4,...peak,'#705f46');}
  polygon(g,[[x-w-13,y-4],far,peak,[x-w*.48,y+5]],'#467669');
  polygon(g,[[x-w-13,y-5],far,[x-19,y-h-4],[x-w+2,y-3]],'#709488');
  polygon(g,[[x-w*.49,y+5],peak,[x+w,y+4]],'#c58d61');
  polygon(g,[[x-9,y+4],peak,[x+22,y+4]],'#514a43');
  polygon(g,[[x-9,y+4],peak,[x+1,y-4]],'#e3b883');
  polygon(g,[peak,[x+21,y+4],[x+13,y-3]],'#aa7251');
  if(rise>.15){
    for(let i=1;i<=7;i++){
      const f=i/8;
      const ax=far[0]+(peak[0]-far[0])*f,ay=far[1]+(peak[1]-far[1])*f;
      const bx=x-w-13+(w*.52+13)*f,by=y-4+9*f;
      line(g,ax,ay+1,bx,by-1,i%3===0?'#658b7c':'#547d71');
      g.fillStyle='#bbc0a2';g.fillRect(bx,by-1,1,1);
    }
    line(g,x-8,y+2,x+5,y-h+4,'#dfa978');
    line(g,x+18,y+1,x+12,y-h*.53,'#c08b62');
  }
  line(g,...far,...peak,'#acb4a0');line(g,x-w-12,y-4,x-w*.48,y+5,'#365e58');
  if(p>.66){for(const side of [-1,1]){const peg=x+side*(w+10);line(g,...peak,peg,y+8,'#c6b799');g.fillStyle='#685a48';g.fillRect(peg,y+6,2,5);}}
}
export function campProps(g,stage,film,sec,t){
  const x=campX,y=CAMP,setup=film==='tent'?sec/18:stage==='explore'||stage==='ascent'?0:1;
  for(const side of [-1,1]){
    const lx=x+side*35-11,ly=y+8;
    polygon(g,[[lx,ly-3],[lx+20,ly-5],[lx+24,ly-2],[lx+22,ly+3],[lx+1,ly+5]],'#756046');
    g.fillStyle='#a58760';g.fillRect(lx+1,ly-2,17,2);g.fillStyle='#d0ac75';g.fillRect(lx+19,ly-3,4,5);
  }
  if(setup>.04){pack(g,x-47,y-17,'#8c7560');pack(g,x+39,y-17,'#63776e');}
  tent(g,x,y-28,setup,t);
  if(setup>.82){
    polygon(g,[[x+35,y-28],[x+60,y-32],[x+70,y-20],[x+45,y-16]],'#9d6761');
    for(let i=0;i<5;i++)line(g,x+39+i*5,y-28-i*.68,x+48+i*5,y-17-i*.68,'#e1bd99');
    pack(g,x+57,y-26,'#b28c58');lantern(g,x-31,y-17,t);
  }
  const strength=film==='fire'?ease(sec/6):film==='out'?1-ease(sec/4):['fire','roast'].includes(stage)?1:0;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,px=Math.round(x+11*Math.cos(a)),py=Math.round(y+9+4*Math.sin(a));
    g.fillStyle='#6a675b';g.fillRect(px-2,py-2,5,4);g.fillStyle='#b6aa89';g.fillRect(px-2,py-2,4,2);
  }
  line(g,x-7,y+10,x+6,y+6,'#695240');line(g,x-6,y+6,x+7,y+11,'#6a4738');
  if(strength>.01){
    glow(g,x,y+7,49+Math.sin(t*4)*2,'rgba(255,178,81,'+(.38*strength)+')');
    for(let i=0;i<8;i++){
      const fx=x-7+2*i,fy=y+9,h=(12+5*Math.sin(4*t+i)+4*Math.cos(6.7*t+i))*strength;
      polygon(g,[[fx-3,fy],[fx-2,fy-h*.55],[fx+Math.sin(t*4+i)*3,fy-h],[fx+3,fy-4],[fx+2,fy]],['#bf5a35','#ed863d','#ffc75f'][i%3]);
    }
    for(let i=0;i<7;i++){const k=(t*.45+i/7)%1;g.fillStyle=k<.58?'#ffc875':'#aa9e9159';g.fillRect(x+Math.sin(k*7+i)*k*12,y+2-34*k,1+k,2);}
  }
  return strength;
}
export function provision(g,item,t,alpha=1){
  g.save();g.globalAlpha=alpha;const {x,y,type}=item;
  if(type==='wood'){
    polygon(g,[[x-9,y+1],[x+6,y-5],[x+10,y-5],[x+10,y-2],[x-7,y+5],[x-10,y+4]],'#71523c');
    line(g,x-8,y+2,x+8,y-4,'#c49461');line(g,x-1,y,x-4,y-6,'#826146');
    line(g,x+2,y-1,x+4,y-7,'#94724c');
  }else{
    for(let i=0;i<3;i++){g.fillStyle='#814a3d';g.fillRect(x-5+i*4,y-(i%2)*3,5,4);g.fillStyle='#d88467';g.fillRect(x-4+i*4,y-(i%2)*3,2,2);}
    polygon(g,[[x,y],[x-4,y-5],[x+2,y-4],[x+3,y-1]],'#61724c');
  }
  const sparkle=(t+item.y)%3;if(sparkle<.85){g.fillStyle='#fff1be';g.fillRect(x+6,y-9,3,1);g.fillRect(x+7,y-10,1,3);}g.restore();
}
export function flag(g,x,y,t,p){
  const h=38*ease(p);g.fillStyle='#715a47';g.fillRect(x,y-h,3,h);g.fillStyle='#cfb48a';g.fillRect(x,y-h,1,h);
  if(p<.13)return;
  const w=24*ease(p*2);
  for(let i=0;i<w;i++){
    const wy=y-h+Math.round(Math.sin(i*.25-t*3)*i/13);
    g.fillStyle=i%12<6?'#b76868':'#c67d77';g.fillRect(x+3+i,wy+1,1,13-i*.12);
    g.fillStyle='#ebac94';g.fillRect(x+3+i,wy+1,1,1);
    if(i>=5&&i<=13){const j=i-5,heart=[2,4,5,5,4,5,5,4,2][j];g.fillStyle='#ffe1ad';g.fillRect(x+3+i,wy+4+(j===4?1:0),1,heart-Math.abs(4-j)*.3);}
  }
}
