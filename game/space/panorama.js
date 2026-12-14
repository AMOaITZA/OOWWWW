import {ellipse,rect,line,clamp} from '../orleans/paint.js';
import {light,sparkle,sprite,smooth} from './art.js';
import {flower,gear,plate} from './workbench.js';
import {being} from './terrain.js';
import {panoramaWidth} from './motion.js';
import {solved,nextStep} from './expeditions.js';

function weather(g,api,id,t,left,done){
 const cold=id==='pluto',water=id==='neptune',wind=id==='jupiter'||id==='mars';
 const colors={venus:'#ffb2e6',mars:'#ffb071',mercury:'#ffe186',garden:'#fff881',engine:'#60faeb'};
 const color=colors[id]||'#bcfaff';
 for(let i=0;i<56;i++){
  const x=((i*227+t*(wind?112:7+i%20)-left*(1+i%3*.15))%694+694)%694-48;
  const y=(i*137+t*(cold?29:water?-19:4)+36000)%360;
  if(wind)rect(g,x,y,5+i%11,1,color+'70');
  else if(water){
   g.strokeStyle='#9ffaff85';g.beginPath();g.arc(x,y,1+i%4,0,Math.PI*2);g.stroke();
   rect(g,x-1,y-1,1,1,'#ceffff');
  }else if(cold||id==='venus'||id==='garden')ellipse(g,x+Math.sin(t+i)*7,y,1+i%2,1,color+'c7');
  else if(y<194&&Math.sin(t*2+i)>.45)sparkle(g,x,y,i%3,color);
 }
 if(id==='jupiter'&&t%5<.19)light(g,197,94,215,'#ddb4ff',.5);
 if(id==='uranus'||id==='engine'){
  for(let i=0;i<28;i++){
   const x=id==='engine'?768-left+Math.sin(i*.3+t*3)*54:i*23;
   light(g,x,id==='engine'?56+i*4:65+Math.sin(t+i*.24)*29,28,'#4dffdf',.19);
  }
 }
 if(id==='saturn'||id==='scope'||id==='moon'){
  for(let i=0;i<5;i++){
   const u=(t*.19+i*.22)%1;
   line(g,662-u*740,17+u*140,689-u*740,12+u*140,'#ffeacf80');
   sparkle(g,662-u*740,17+u*140,1);
  }
 }
 if(water||done&&id==='venus')for(let i=0;i<4;i++){
  const x=620-((t*24+i*169+left*.28)%714);
  sprite(g,api,'beings',water?11:5,x,123+Math.sin(i+t)*26,30+i*5,34+Math.sin(i+t*3)*4,Math.sin(t+i)*.18);
 }
}
export function marker(g,api,x,y,t,arrow=false){
 ellipse(g,x,y,18,4,'#23174480');
 light(g,x,y-27,32,'#70ffed',.5);
 sprite(g,api,'orbits',15,x,y-26+Math.sin(t*3)*3,31);
 if(arrow)for(let i=0;i<2;i++){
  const a=x+15+Math.sin(t*4)*3+i*6;
  line(g,a,y-31,a+4,y-26,'#fff6b7',2);line(g,a+4,y-26,a,y-21,'#fff6b7',2);
 }
}
function station(g,api,id,pt,t,lit){
 const {x,y,n}=pt;
 if(id==='garden'){
  sprite(g,api,'orbitals',lit?[2,4,3][n]:[0,1,1][n],x,y-27,62);
  if(lit)light(g,x,y-41,24,'#ffda8c',.28+.15*Math.sin(t*2));
 }else if(id==='engine'){
  plate(g,x-21,y-36,42,34,'#474567');
  gear(g,x,y-22,16,lit?t:0,lit?'#82ffe7':'#ffba64');
  rect(g,x-12,y-4,24,2,lit?'#6afdc7':'#ff8869');
 }else if(id==='scope'){
  plate(g,x-17,y-12,34,10,'#72618d');
  sprite(g,api,'orbits',[7,12,3][n],x,y-32+Math.sin(t*2)*3,38,38,t*.18);
 }else if(id==='pluto'){
  if(n===0&&!lit)being(g,api,12,x,y-5,t,28);
  else if(n>0)sprite(g,api,'orbitals',n===1?6:7,x,y-20,51);
 }else{
  const bob=y-33+Math.cos(2*t+x)*4;
  light(g,x,bob,lit?46:27,lit?'#66fff3':'#ffd58a',.52);
  if(id==='neptune')being(g,api,11,x,y-5,t,37,lit);
  else if(id==='venus')flower(g,x,y-6,t,['#ff8c9b','#d3afff','#ffe48a'][n],1);
  else sprite(g,api,'treasures',pt.index,x,bob,36,36,.12*Math.sin(t+x));
 }
}
export function landscape(g,api,img,zone,state,points,p,t,left,celebration,fighting=false,finalReward=false){
 const {id,row}=zone,done=state.missions.includes(id),next=nextStep(state,zone);
 const h=img.height/3;
 // Align each painted horizon with the walkable floor without cropping the skyline.
 const floor={mercury:214,venus:232,moon:200,mars:249,jupiter:235,saturn:211,
  uranus:209,neptune:196,pluto:209,garden:222,scope:226,engine:214}[id];
 const top=Math.ceil(h*row)+4;
 g.drawImage(img,0,top,img.width,floor,-left,0,panoramaWidth,220);
 g.drawImage(img,0,top+floor,img.width,Math.floor(h)-9-floor,-left,220,panoramaWidth,140);
 weather(g,api,id,t,left,done);
 if(fighting)rect(g,0,0,600,360,'#0b0d2c53');
 g.translate(-left,0);
 if(fighting)return;
 for(const pt of points){
  const {x,y,n}=pt;
  if(x-left < -80||x-left>680)continue;
  const delta=Math.abs(x-p.x),fade=clamp(delta/58,.28,1);
  const lit=n!==undefined?solved(state,zone,n):pt.id==='archive'?state.logs.includes(id):done;
  g.save();g.globalAlpha=fade;
  if(pt.id==='brief'&&zone.ship)sprite(g,api,'orbits',14,x,y-36+Math.cos(t*3)*4,42);
  else if(pt.id==='brief')being(g,api,zone.actor,x,y-5,t,47,delta<68);
  else if(pt.id==='return'||pt.id==='archive')marker(g,api,x,y,t);
  else{
   const active=pt.id==='finish'?next===-1:next===n;
   ellipse(g,x,y,21,5,'#24153580');
   const bob=y-34+Math.cos(2*t+x)*4;
   if(!active&&!lit)g.globalAlpha*=.68;
   if(pt.id==='finish')sprite(g,api,'treasures',9,x,bob,46);
   else station(g,api,id,pt,t,lit);
   if(active&&!lit){
    const top=y-69+Math.sin(t*4)*3;
    line(g,x-6,top,x,top+6,'#fffac9',3);line(g,x,top+6,x+6,top,'#fffac9',3);
   }
   if(lit)for(let i=0;i<6;i++)sparkle(g,x+Math.sin(t+i)*20,bob+Math.cos(t+i)*17,1);
  }
  g.restore();
 }
 if(id==='pluto'&&solved(state,zone,0)){
  const side=p.dir==='left'?1:-1;
  const u=done?finalReward?smooth(celebration*1.3):1:0;
  const x=clamp(p.x+side*55,16,1515);
  being(g,api,12,x+(1368-x)*u,p.y+(250-p.y)*u,t*1.5,28,true);
  if(done)being(g,api,12,1334,254,t,49,true);
 }
 if(finalReward)reward(g,api,id,celebration);
 if(celebration<5){
  for(let i=0;i<54;i++){
   const u=(celebration*.57+i/54)%1;
   const x=p.x+Math.sin(i*18)*u*184,y=p.y-26-(90+i%7*17)*Math.sin(u*2.5);
   sparkle(g,x,y,3*(1-u),['#ffaddb','#86fff2','#fff6a5'][i%3]);
  }
  if(finalReward&&id==='venus'){
   for(let i=0;i<5;i++)flower(g,1225+i*58,231+(i%2)*12,t,['#ffa5be','#ffe381','#bc9fff'][i%3],smooth(celebration-i*.3));
  }
  if(finalReward&&(id==='moon'||id==='scope'))for(let i=0;i<5;i++)light(g,1180+i*85,100,81,'#8bfbff',.4+.22*Math.sin(t*5+i));
 }
}

// Choreograph the reward in world space, so the camera can keep following the pair.
function reward(g,api,id,t){
 if(t>=7)return;
 const rise=smooth(t/2.4),fade=1-smooth((t-5)/2);
 g.save();g.globalAlpha=fade;
 if(id==='garden'){
  for(let i=0;i<6;i++){
   const x=1140+i*65,k=smooth(t*1.7-i*.42);
   sprite(g,api,'orbitals',[2,4,3][i%3],x,223+i%2*7-28*k,65*k);
  }
  sprite(g,api,'orbitals',5,1140+Math.min(t*68,340),140+Math.sin(t*6)*14,42,42+Math.sin(t*24)*3);
 }else if(id==='jupiter'){
  const x=1470-t*58,y=197-rise*113+Math.sin(t*3)*4;
  for(const dx of [-25,22])line(g,x+dx,y,x+dx*.45,y+32,'#41244b',2);
  rect(g,x-18,y+29,36,11,'#472647');rect(g,x-16,y+30,32,4,'#e49a66');
  for(let i=-1;i<=1;i++)rect(g,x-3+i*9,y+34,6,3,'#fff1a6');
  for(const [r,c] of [[29,'#472647'],[26,'#b05055'],[20,'#f59954'],[12,'#ffd27c']])ellipse(g,x,y,55,r,c);
  for(const dx of [-33,-12,12,33])ellipse(g,x+dx,y,3,26-Math.abs(dx)*.14,'#583059a3');
  light(g,x-14,y-12,45,'#fff6ae',.55);
 }else if(id==='saturn'||id==='uranus'){
  for(let i=0;i<42;i++){
   const k=smooth((t-i*.07)*2),x=1510-13*i,y=202-107*Math.sin(i/41*Math.PI);
   if(!k)continue;
   sprite(g,api,'orbits',11,x,y,21*k,26*k,i+t*.6);
   light(g,x,y,23,id==='uranus'?'#61ffcf':'#fcd494',.6);
  }
 }else if(id==='mercury'||id==='mars'||id==='engine'){
  for(let i=0;i<3;i++){
   const x=1080+180*i,y=182-30*Math.sin(i);
   const target=1352,top=185-101*rise;
   line(g,x,y,x+(target-x)*rise,y+(top-y)*rise,'#ffe7b4',2);
   light(g,x,y,48,'#ff9a52',rise);
  }
  light(g,1352,185-101*rise,130*rise+1,'#fdd48a',.86);
  sprite(g,api,'orbits',id==='mercury'?0:11,1352,185-101*rise,77*rise,77*rise,t*.4);
 }else if(id==='moon'||id==='scope'){
  sprite(g,api,'orbits',3,1290,155-rise*56,131*rise);
  sprite(g,api,'orbits',14,1339+Math.sin(t*2)*15,127+Math.cos(t*4)*6,54*rise);
  for(let i=0;i<4;i++){
   const r=(t*27+i*16)%64;
   g.strokeStyle='#abf9ff99';g.beginPath();g.arc(1340,130,r,-.68,.68);g.stroke();
  }
 }else if(id==='neptune'){
  for(let i=0;i<12;i++){
   const x=1010+t*105-i*26,y=147+Math.cos(t*3+i)*29;
   sprite(g,api,'beings',11,x,y,40,41+Math.cos(t*5+i)*6,.22*Math.sin(t*2+i));
   light(g,x,y,35,'#68f2ff',.4);
  }
 }else if(id==='pluto'){
  for(let i=0;i<22;i++){
   const a=i*Math.PI/11;
   sparkle(g,1353+50*rise*Math.sin(a)**3,155-rise*(39*Math.cos(a)-15*Math.cos(a*2)-6*Math.cos(a*3)-3*Math.cos(a*4)),2,'#ff98bb');
  }
 }
 g.restore();
}
