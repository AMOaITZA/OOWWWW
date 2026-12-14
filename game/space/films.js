import {art,starfield,sparkle,smooth,mix,sprite,rocket,light,stars,camera,duo,bridge} from './art.js';
import {rect,ellipse,line} from '../orleans/paint.js';
import {traveler,locker} from './suits.js';

export function port(g,api,t,launch=0,door=0){
 g.drawImage(art(api,'station'),0,0);
 for(let j=0;j<7;j++)light(g,332+j*39,182,15,'#ffe894',.5+.4*Math.sin(t*4-j));
 locker(g,84,139,t);sprite(g,api,'orbits',15,138,174,44);
 sprite(g,api,'orbits',14,225+Math.cos(t*.68)*28,191+Math.cos(t*3)*3,37);
 ellipse(g,447,174,54,7,'#1f1a4270');
 rocket(g,api,447,99-launch*230,168,t,launch>0?1:0,door);
}
const digits=[
 ['01110','11011','11011','11011','11011','11011','01110'],
 ['00100','01100','11100','01100','01100','01100','11111'],
 ['11110','00011','00011','01110','11000','11000','11111'],
 ['11110','00011','00011','01110','00011','00011','11110']
];
function cockpit(g,api,t){
 const ignition=smooth((t-6)/.75);
 camera(g,300,166,1+.1*smooth(t/6));
 g.drawImage(art(api,'pilots'),0,0);
 for(let i=0;i<11;i++){
  const x=153+i*28;
  light(g,x,219+Math.sin(i*4)*5,16,i%2?'#6cefff':'#ffbc60',.2+.2*Math.cos(t*6+i));
 }
 for(let i=0;i<16;i++)if(Math.sin(i*7+t*2)>.76)sparkle(g,189+i*14,35+i*i%27,1);
 const scan=t*3;
 line(g,302,220,302+24*Math.cos(scan),220+10*Math.sin(scan),'#baffff');
 if(t<2.65)return;
 const n=Math.max(0,6-Math.floor(t)),color=n?'#88f7ff':'#fff3a5';
 const open=smooth((t-2.65)/.35);
 g.save();g.translate(301,152);g.scale(open,open);
 for(const side of [-1,1])line(g,side*17,55,side*31,29,'#71edff8a',1);
 rect(g,-31,-29,62,58,'#081836de');
 for(const dx of [-1,1])for(const dy of [-1,1]){
  rect(g,dx*31,dy*30,-dx*11,dy*2,color);
  rect(g,dx*31,dy*30,dx*2,-dy*10,color);
 }
 if(t>=3){
  const pulse=1-smooth(t%1*2.3);
  light(g,0,0,58,color,.18+.2*pulse);
  for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(digits[n][y][x]==='1'){
   rect(g,-13+x*5,-20+y*5,5,5,color);
   rect(g,-13+x*5,-20+y*5,5,1,'#fffce2');
  }
  for(let i=0;i<3;i++)rect(g,-18+i*13,21,10,2,i<n?color:'#41688b');
 }
 g.restore();
 if(ignition)light(g,300,104,306,'#ffdea2',ignition*.65);
}

export function bunks(g,api,t){
 camera(g,300,160,1+.025*smooth(t/4));
 g.drawImage(art(api,'rest'),0,0);
 rect(g,0,0,600,360,'#130e3826');
 for(let i=0;i<2;i++){
  const glow=.36+.1*Math.sin(t*1.6+i);
  light(g,227,54+138*i,67,'#ffb55d',glow);
  for(let j=0;j<4;j++){
   const x=[196,221,261,333][j],y=[132,110,119,132][j]+138*i;
   light(g,x,y,10,'#ffd994',.3+.25*Math.cos(t*2+j+i));
  }
 }
 for(let j=0;j<18;j++){
  const x=466+(j*79)%100,y=66+(j*j*83)%172;
  const k=Math.sin(t*2+j*31);
  if(k>.35)sparkle(g,x,y,1.5*k,'#bce7ff');
 }
 const u=t%9;
 if(u<1.6){
  const x=564-u*60,y=84+u*42;
  line(g,x,y,x+13,y-9,'#bfe4ff9c');sparkle(g,x,y,1);
 }
 if(t<.55)rect(g,0,0,600,360,'rgba(10,13,38,'+(1-smooth(t/.55))+')');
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
 }else if(t<23.6){
  camera(g,428,155,1.27);port(g,api,t,.001+smooth((t-20.8)/3));
  for(let n=0;n<28;n++)ellipse(g,447+Math.cos(n*6.8)*(t-20)*34,176+Math.sin(n*2)*7,4+(t-20)*7,2+n%7,'#ffe4cc88');
 }else{
  const a=t-23.6;
  g.drawImage(art(api,'night'),0,0);stars(g,t);
  const fade=smooth(a/4.6);
  g.save();g.globalAlpha=1-fade;
  g.drawImage(art(api,'clouds'),-60+60*fade,-72*(1-fade),720-120*fade,432-72*fade);
  g.restore();
  rocket(g,api,300+Math.sin(a*1.5)*10,mix(370,138,a/2)-smooth((a-4)/2.5)*275,148,t,1);
 }
}
export function voyage(g,api,t,planet,destination){
 if(t<2.8){
  camera(g,300,117,1.5+.48*smooth(t/2.8));
  bridge(g,api,t,planet);
  duo(g,api,300,205,t,{direction:'up',scale:1.5});
  return;
 }
 if(t<8.4){
  const u=(t-2.8)/5.6;
  starfield(g,t,8);
  const size=mix(66,430,u);
  sprite(g,api,'orbits',planet,489,137,size,size,.08*Math.sin(u*3));
  const x=mix(-46,452,u),y=mix(279,150,u)-29*Math.sin(Math.PI*u);
  const k=1-.73*smooth(u);
  const angle=.41+.17*Math.sin(u*5);
  g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
  light(g,-39,38,53,'#ffa457',.68);
  for(let i=0;i<26;i++){
   const a=(i/26+t*1.6)%1;
   ellipse(g,-31-a*54,31+a*54+Math.sin(39*i)*a*9,6*(1-a),4*(1-a),a<.46?'#fff3a5':'#ff9768');
  }
  sprite(g,api,'orbits',13,0,0,118);
  g.restore();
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
  starfield(g,t,2);
  for(let i=0;i<=10;i++){
   const s=i===0?96:i===7?77:44;
   sprite(g,api,'orbits',i,30+i*54,95+31*Math.sin(i*.58+t*.27),s,s,.08*Math.sin(t/2));
  }
  sprite(g,api,'orbits',13,mix(-41,325,(t-25)/5),mix(358,222,(t-25)/5)+6*Math.sin(t),115);
 }
}
