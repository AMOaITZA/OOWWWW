import {art,sparkle,smooth,mix,sprite,rocket,light,stars,camera,duo,bridge} from './art.js';
import {rect,ellipse} from '../orleans/paint.js';
import {traveler,locker} from './suits.js';

export function port(g,api,t,launch=0,door=0){
 g.drawImage(art(api,'station'),0,0);
 for(let j=0;j<7;j++)light(g,332+j*39,182,15,'#ffe894',.5+.4*Math.sin(t*4-j));
 locker(g,84,139,t);sprite(g,api,'orbits',15,138,174,44);
 sprite(g,api,'orbits',14,225+Math.cos(t*.68)*28,191+Math.cos(t*3)*3,37);
 ellipse(g,447,174,54,7,'#1f1a4270');
 rocket(g,api,447,99-launch*230,168,t,launch>0?1:0,door);
}
function cockpit(g,api,t,id=3){
 g.drawImage(art(api,'cockpit'),0,0);
 if(id!==3){
  g.save();g.beginPath();g.ellipse(300,119,167,64,0,0,Math.PI*2);g.clip();
  g.drawImage(art(api,'night'),0,0);stars(g,t,8,76,180);sprite(g,api,'orbits',id,300,125,135);g.restore();
 }
 for(const s of [-1,1]){
  light(g,300+s*160,205,32,'#86fff7',smooth(t/2));
  traveler(g,api,s<0?'leo':'itza',300+s*111,336-smooth(t/2)*50,t,{scale:2.35,direction:t<1.55?'up':'down',walk:t<1.55,seated:t>=1.55,wave:t>2&&t<3.5});
 }
}
export function launch(g,api,t,suited=false){
 if(t<13){
  const step=smooth((t-6)/5.5),into=smooth((t-10.6)/1.6);
  camera(g,mix(157,447,(t-4)/6),196,mix(2.35,1.25,(t-4)/7));
  port(g,api,t,0,smooth((t-8)/1.5)-smooth((t-12)/.9));
  if(t<12.2)duo(g,api,mix(155,447,step),mix(236,203,step)-into*59,t,{
   suit:suited||t>1.2,helmet:suited?0:31*(1-smooth((t-2)/1.5)),wave:t>3.5&&t<5.6,both:true,scale:1.19-into*1.13,
   walk:t>6,direction:t>10.7?'up':t>6||t>4.8?'right':'down'});
  light(g,155,211,90,'#adf8ff',Math.max(0,1-Math.abs(t-1.2)*2));
 }else if(t<20){
  cockpit(g,api,t-13);
  if(t>=16){
   light(g,300,129,65,'#ffb076');g.fillStyle='#fff4cf';g.font='bold 54px Georgia';g.textAlign='center';
   g.fillText(t<19?Math.ceil(19-t):'¡Ya!',300,143);
  }
 }else if(t<23.6){
  camera(g,428,155,1.27);port(g,api,t,.001+smooth((t-20.8)/3));
  for(let n=0;n<28;n++)ellipse(g,447+Math.cos(n*6.8)*(t-20)*34,176+Math.sin(n*2)*7,4+(t-20)*7,2+n%7,'#ffe4cc88');
 }else{
  const a=t-23.6;
  g.drawImage(art(api,'night'),0,0);stars(g,t);
  g.drawImage(art(api,'clouds'),0,Math.round(360*smooth(a/4)));
  rocket(g,api,300+Math.sin(a*1.5)*10,mix(370,138,a/2)-smooth((a-4)/2.5)*275,148,t,1);
 }
}
export function voyage(g,api,t,planet,destination){
 if(t<2.8){cockpit(g,api,t,planet);return;}
 if(t<8.4){
  const u=(t-2.8)/5.6;
  g.drawImage(art(api,'spiral'),-120*u,-40,720,432);stars(g,t,75,105);
  sprite(g,api,'treasures',12,580-u*703,55+Math.sin(t)*10,35,35,t*.5);
  sprite(g,api,'orbits',planet===7?6:7,92-163*u,56,98,98,t*.08);
  const size=mix(40,450,u);
  sprite(g,api,'orbits',planet,470,148,size,size,.08*Math.sin(u*3));
  const x=mix(20,445,u),y=mix(284,154,u);
  light(g,x-27,y+29,68,'#ffe8ab');
  for(let i=0;i<25;i++)rect(g,x-31-i*5,y+33+i*3+Math.sin(t*8+i)*2,3,2,'#fff7b6');
  sprite(g,api,'orbits',13,x,y,118-82*smooth(u),118-82*smooth(u),.42);
 }else{
  const u=smooth((t-8.4)/2.3);
  if(planet===3){
   port(g,api,t,1-u,smooth((t-10.7)/.6));
   if(t>11)duo(g,api,447,145+80*smooth((t-11)/1.7),t,{scale:smooth((t-11)/1.3),walk:true,suit:t<12.6});
  }else{
   g.drawImage(destination,0,0);
   if(planet===6||planet===2){
    for(let j=0;j<16;j++)ellipse(g,j*52-102*u,116+18*Math.sin(j),72,22,planet===2?'#ffdfba55':'#ffc99a42');
   }else if(planet===8||planet===9){
    for(let j=0;j<7;j++)light(g,471-j*59,69+25*Math.sin(t+j),85,planet===8?'#80ffdd':'#788bff',.24);
   }else if(planet===5){
    for(let j=0;j<20;j++)ellipse(g,(j*53+u*240)%623,194+j%7*15,32,3,'#ff996835');
   }else stars(g,t,6,61,120);
   rocket(g,api,76,mix(-52,172,u),104,t,1-u);
   for(let i=0;i<30;i++)ellipse(g,76+(i-15)*4*u,219+Math.sin(t*4+i)*5,4*u,2*u,planet===5?'#fe947c9c':'#dddeff99');
   if(t>10.7)duo(g,api,mix(76,159,(t-10.7)/1.3),203+48*smooth((t-10.7)/1.2),t,{walk:true,direction:'right',scale:smooth((t-10.7)/.65)});
  }
 }
}
export function windows(g,api,t,planet){
 camera(g,300,115,1.65);bridge(g,api,t,planet);
 duo(g,api,300,197,t,{direction:'up',scale:1.5,seated:true});
}

export function awakening(g,api,t,bg,cosmi){
 const asc=smooth((t-17)/6)-smooth((t-38)/7);
 const lift=asc*(72+5*Math.sin(t*2));
 const itzaX=321+asc*Math.sin(t*.7)*32;
 const magnify=1.15+.7*smooth((t-5)/5)-.68*smooth((t-16)/6)+.55*smooth((t-34)/7);
 camera(g,310,199-asc*72,magnify);
 g.drawImage(bg,0,0);stars(g,t,2,70);
 const energy=smooth((t-9)/8)-smooth((t-37)/10);
 rect(g,0,0,600,360,'rgba(14,7,49,'+energy*.38+')');
 light(g,300,82,194,'#9068ff',.38+energy*.58);
 const arrival=smooth(t/4),height=282-arrival*51;
 const sx=mix(298,228,(t-4)/5),sy=mix(146,211,(t-4)/5)-asc*(37+Math.sin(t*4)*9);
 cosmi(g,api,0,sx,sy,t,52,t>8);
 const stoneX=mix(sx+21,itzaX,(t-9)/6),stoneY=mix(sy-28,155,(t-8)/6);
 const size=38*(smooth((t-7)/2)-smooth((t-16)/2));
 if(size>0){light(g,stoneX,stoneY,56,'#ffe3ff');sprite(g,api,'orbits',11,stoneX,stoneY,size,size,-.28+Math.sin(t)*.15);}
 ellipse(g,286,height,18,4,'#08061f77');ellipse(g,321,height,17-asc*6,4,'#08061f77');
 traveler(g,api,'leo',282,height,t,{walk:t<4,direction:t<4?'up':t<45?'right':'down',wave:t>21&&t<34,scale:1.24});
 light(g,itzaX,height-lift-28,92,'#f490ff',energy);
 traveler(g,api,'itza',itzaX,height-lift,t,{walk:t<4,direction:t<4?'up':t<12?'left':'down',air:lift,tilt:asc*.09*Math.cos(t),scale:1.24,wave:t>23&&t<36});
 for(let i=0;i<57*energy;i++){
  const a=t*1.6+i*4.8,r=20+i*.92;
  sparkle(g,itzaX+r*Math.cos(a),height-lift-25+Math.sin(a)*r,1+i%2,i%2?'#ffc4fa':'#a2f6ff');
 }
 light(g,300,155,304,'#fffaff',Math.max(0,1-Math.abs(t-17.6)*1.7));
}

export function finale(g,api,t,drawShelf,cosmi){
 const bg=art(api,'night');
 if(t<5){
  camera(g,490,131,mix(1.8,1,t/5));bridge(g,api,t,10);drawShelf();
  duo(g,api,mix(485,300,t/4),226,t,{walk:t<4,direction:t<4?'left':'up',scale:1.3});
 }else if(t<10)windows(g,api,t,10);
 else if(t<25){
  g.drawImage(bg,0,0);stars(g,t,7);
  const stage=Math.floor((t-10)/3),local=(t-10)%3;
  const orb=[4,5,7,8,9][stage];
  const z=227+Math.sin(local*.9)*29;
  sprite(g,api,'orbits',orb,186+local*9,144,z,z,local*.052);
  if(stage===1)cosmi(g,api,1,338,258,t,66,true);
  else if(stage===3)sprite(g,api,'treasures',6,337,212,74);
  else cosmi(g,api,[6,1,9,10,11][stage],338,258,t,63,true);
  duo(g,api,437,258,t,{scale:1.65,air:stage===1?44*smooth(local):0,wave:true});
  light(g,303,148,370,'#efc1ff',Math.max(0,1-local*2));
 }else{
  g.drawImage(art(api,'spiral'),0,0);stars(g,t,26);
  for(let i=0;i<=10;i++){
   const s=i===0?96:i===7?77:44;
   sprite(g,api,'orbits',i,30+i*54,95+31*Math.sin(i*.58+t*.27),s,s,.08*Math.sin(t/2));
  }
  sprite(g,api,'orbits',13,mix(-41,325,(t-25)/5),mix(358,222,(t-25)/5)+6*Math.sin(t),115);
 }
}
