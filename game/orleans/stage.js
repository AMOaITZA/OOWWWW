import {TAU,clamp,rect,ellipse,line,poly,label,glow,atlas,dir,bench,lamp,tram} from './paint.js';
import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {drawRideCloseup,rideShot} from './ride-shots.js';
import {exercises,groups,drawTraining,machine} from './gym.js';
import {wheel,coaster,cups,targets,bottles,star,targetColors,ringEnd,rideProgress,rideTimes} from './fair.js';
import {products,sequence} from './city.js';
export const roomIndex={flowers:0,bakery:1,jazz:2,club:3,stall:1};
export const tables=[[117,204],[247,225],[368,198]];
export const stations=Object.keys(groups).map((key,i)=>({key,x:63+i%4*116,y:i<4?153:228}));
export function actor(g,api,who,x,y,d='down',frame=0,scale=1,pose){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
 ellipse(g,0,-1,8,2,'#382f3540');
 const fits=api.getOutfits();
 if(!pose||!drawHomeActor(g,{who,pose,frame:frame===1?1:0,x:-16,y:-46,outfits:fits,getCharacterImage:api.getCharacterImage,getRawImage:api.assetImage,getPoseImage:api.assetImage}))
  drawCharacter(g,-16,-46,who,d,frame,api.getCharacterImage,fits);
 g.restore();
}
const walkers=(g,api,a,b,t,d='down',scale=.84)=>{actor(g,api,'leo',a[0],a[1],d,2+Math.floor(t*7)%4,scale);actor(g,api,'itza',b[0],b[1],d,2+Math.floor(t*7)%4,scale);};
export function roomBase(g,api,id){if(id==='stall'){
  atlas(g,api.assetImage(dir+'attractions.png'),2,2,2,0,0,480,270);
  atlas(g,api.assetImage(dir+'street-atlas.png'),7,4,2,35,91,98,77);
  for(const [i,x] of [[7,200],[8,230],[9,260]])atlas(g,api.assetImage(dir+'patisserie.png'),i,5,2,x,113,18,18);
  return;
 }atlas(g,api.assetImage(dir+'rooms.png'),roomIndex[id]??0,2,2,0,0,480,270);}
function food(g,api,id,x,y,s=14){const i=products.findIndex(p=>p.id===id);if(i>=0)atlas(g,api.assetImage(dir+'patisserie.png'),i,5,2,x-s/2,y-s,s,s);}
function table(g,x,y){
 for(const s of [-1,1]){rect(g,x+s*29-5,y-11,10,8,'#874f41');rect(g,x+s*29-6,y-10,12,1,'#ecad78');rect(g,x+s*29-5,y-1,2,8,'#5a4540');}
 rect(g,x-14,y-1,3,10,'#6f4940');rect(g,x+12,y-1,3,10,'#6f4940');
 ellipse(g,x,y-4,23,9,'#7e5043');ellipse(g,x,y-7,23,8,'#d3a37c');ellipse(g,x,y-8,20,6,'#dcb990');
 rect(g,x-2,y-16,4,6,'#7eafa1');line(g,x,y-16,x-2,y-20,'#5d895e');ellipse(g,x-1,y-20,2,2,'#c56e82');
}
export function room(g,api,id,p,t,a){
 roomBase(g,api,id);const phase=api.lighting?.sample().phase;
 if(phase==='night')rect(g,0,0,480,270,'#30213e27');
 if(id==='club'){
  atlas(g,api.assetImage(dir+'people.png'),7,4,2,229,69,27,37);
  for(const s of stations){
   machine(g,api,exercises[groups[s.key][0]].machine,s.x-34,s.y-45,68,49);
   rect(g,s.x-32,s.y+4,64,10,'#314846');label(g,s.key,s.x,s.y+12,7);
  }
 }else{
  atlas(g,api.assetImage(dir+'people.png'),6,4,2,220,64,32,44);
  for(let i=0;i<4;i++){const k=(t*.52+i/4)%1;line(g,245+Math.sin(k*5+i)*3,110-k*15,246+Math.sin(k*5+i)*3,108-k*15,'#f9ead286');}
  if(a?.type==='prepare'){
   const f=clamp(a.time/2,0,1);food(g,api,a.item,222+f*38,111+f*8,16);
   line(g,230,100,225+f*27,108,'#cb9979',3);
  }
 }
 const dining=a?.type==='dine',idx=dining?a.table:-1;
 const foregroundTables=[];
 if(id!=='club')for(const [i,[x,y]] of tables.entries()){
  if(i!==idx&&y+4<p.y)table(g,x,y);else foregroundTables.push([i,x,y]);
 }
 if(dining){
  const [x,y]=tables[idx],f=clamp(a.time/1.4,0,1);
  if(f<1){const sx=a.start.x,sy=a.start.y;
   const spread=Math.min(1,f*1.85),settle=clamp((f-.54)/.46,0,1);
   walkers(g,api,[sx-10+(x-32-sx+10)*spread,sy+(y-sy)*settle],[sx+10+(x+32-sx-10)*spread,sy+(y-sy)*settle],t,'up');}
  else{actor(g,api,'leo',x-27,y+4,'right',Math.floor(t*.5)%7===6?1:0,.9,'eat');actor(g,api,'itza',x+27,y+4,'left',0,.9,'eat');}
 }else{
  const frame=p.moving?2+Math.floor(t*7)%4:Math.floor(t*.48)%9===8?1:0;
  for(const [who,dx] of [['leo',-10],['itza',10]])actor(g,api,who,p.x+dx,p.y,p.dir,frame,.82);
 }
 for(const [i,x,y] of foregroundTables){
  table(g,x,y);
  if(i===idx&&a.time>1.4){const k=(a.time-1.4)%3.8,lift=Math.max(0,Math.sin((k-.4)*Math.PI/2.1));
   const elapsed=a.time-(a.shareAt??-10),reach=elapsed<2?Math.sin(Math.PI*clamp(elapsed/2,0,1)):0;
   for(const s of [-1,1]){
    const px=x+s*((13+lift*12)*(1-reach)+3*reach),py=y-8-lift*15*(1-reach)-reach*13;
    line(g,x+s*25,y-15,px,py,'#c39679',2);food(g,api,a.item,px,py+2,a.kind==='drink'?10:Math.max(7,13-Math.floor(a.time/4)%4));
    if(a.kind==='eat'&&k>2)for(let j=0;j<3;j++)rect(g,x+s*(11+j*3),y-6+j%2,1,1,'#805c39');
   }}
 }
}
export function vista(g,api,t,phase,terrace=true){
 if(terrace&&phase==='night'){
  atlas(g,api.assetImage(dir+'attractions.png'),3,2,2,0,0,480,270);
  const vehicles=api.assetImage(dir+'ride-vehicles.png');
  wheel(g,405,118,12,t*.13,true,null,vehicles);
  for(let i=0;i<32;i++){
   const x=256+i*37%169,y=116+i*11%36;
   rect(g,x+Math.sin(t*.65+i)*2,y,2+i%3,1,'rgba(255,209,140,'+(.22+.18*Math.sin(t+i))+')');
  }
  for(let i=0;i<22;i++)rect(g,126+i*37%267,5+i*11%43,1,1,'rgba(245,231,195,'+(.4+.35*Math.sin(t*.6+i))+')');
  glow(g,93,52,21,.21+.035*Math.sin(t));glow(g,447,28,28,.22);return;
 }
 const img=api.assetImage(dir+'rooftops.png');
 if(img)g.drawImage(img,0,0,480,270);
 if(phase==='day'||phase==='dawn')rect(g,0,0,480,270,phase==='day'?'#ffdcae35':'#ffd0ab27');
 const night=phase==='night'||phase==='dusk';
 if(night){for(let i=0;i<42;i++)rect(g,(i*79+27)%480,(i*19+7)%48,1,1,'rgba(255,240,200,'+(.46+.29*Math.sin(i+t))+')');ellipse(g,402,25,9,9,'#fae2ac');}
 wheel(g,336,149,22,t*.15,night);coaster(g,348,154,60,19,t*.048,night);
 tramTiny(g,62+(t*4)%125,161);
 for(let i=0;i<33;i++)rect(g,259+(i*11)%120,152+i%8,2+Math.sin(t+i),1,'#f8cb8e88');
 if(terrace){
  poly(g,[[0,229],[480,218],[480,270],[0,270]],'#877469');
  for(let x=-30;x<495;x+=21){line(g,x,233,x+8,270,'#a6927b');line(g,x,200,x,232,'#354448',2);g.strokeStyle='#3e4848';g.lineWidth=1;g.beginPath();g.arc(x+6,215,5,0,TAU);g.stroke();}
  line(g,0,200,480,200,'#bdab8e',3);line(g,0,229,480,229,'#475053',2);
  bench(g,239,236);lamp(g,34,236,true);lamp(g,448,232,true);
  for(const x of [14,453]){rect(g,x,229,17,12,'#945d50');for(let i=0;i<15;i++){ellipse(g,x+(i*7)%18,227-i%6,3,3,i%4?'#53735d':'#e8a19b');}}
 }
}
function tramTiny(g,x,y){g.save();g.translate(x,y);g.scale(.32,.32);tram(g,0,0);g.restore();}
export function terrace(g,api,t,phase,a,portrait=false){
 const cinematic=a?.type==='film',elapsed=cinematic?a.time:0;
 const conversation=cinematic&&((elapsed>=17&&elapsed<25)||(elapsed>=40&&elapsed<49));
 const zoom=cinematic?1+.16*Math.sin(Math.PI*clamp(elapsed/60,0,1)):1;
 g.save();g.translate(240,150);g.scale(zoom,zoom);g.translate(-240,-150);vista(g,api,t,phase);
 const benchY=phase==='night'?230:238;
 const arrive=cinematic&&elapsed<7,progress=clamp(elapsed/7,0,1),x=arrive?112+progress*126:238;
 if(conversation){
  g.save();g.translate(238,benchY);g.scale(2,2);
  bench(g,0,-2);
  for(const [who,dx] of [['leo',-14],['itza',14]]){
   const nod=who==='itza'?Math.sin(5*elapsed)*.7:0;
   const blink=(elapsed+(dx>0?2:0))%4<.22;
   actor(g,api,who,dx,1+nod,dx<0?'right':'left',blink?1:0,1,'eat');
  }
  g.restore();
 }else if(arrive)walkers(g,api,[x-12,249-progress*(249-benchY)],[x+12,250-progress*(250-benchY)],t,'right');
 else for(const [who,dx] of [['itza',11],['leo',-11]])actor(g,api,who,238+dx,benchY,'up',0,.83,'tv');
 if(!arrive&&!conversation&&phase==='night'){
  const art=api.assetImage(dir+'attractions.png');
  // Hide the seated legs behind the illustrated back of the bench.
  if(art)g.drawImage(art,480+135,270+218,210,38,135,218,210,38);
 }
 if((cinematic&&elapsed>50&&elapsed<51.8)||(!cinematic&&t%31<1.8)){
  const f=cinematic?elapsed-50:t%31;line(g,120+f*68,13+f*17,138+f*68,18+f*17,'#fff2c9',1);}
 g.restore();
 if(!cinematic)return;
 const cue=sequence.find(([at])=>elapsed>=at&&elapsed<at+7);
 if(!cue)return;
 const text=(cue[1]?cue[1]+' · ':'')+cue[2];
 if(portrait){
  const lines=[''];g.font='bold 18px Georgia,serif';
  for(const word of text.split(' ')){
   const candidate=(lines.at(-1)+' '+word).trim();
   if(g.measureText(candidate).width>423)lines.push(word);
   else lines[lines.length-1]=candidate;
  }
  rect(g,12,276,456,lines.length*24+18,'#2b263beb');
  lines.forEach((line,i)=>label(g,line,240,300+i*24,18));
 }else{
  rect(g,25,15,430,24,'#2b263bd9');label(g,text,240,30,9);
 }
}
export function drawRide(g,api,a,t,phase){
 const night=['night','dusk'].includes(phase),id=a.id,p=rideProgress(id,a.time);
 atlas(g,api.assetImage(dir+'attractions.png'),0,2,2,0,0,480,270);
 if(night)rect(g,0,0,480,270,'#25214452');
 const vehicles=api.assetImage(dir+'ride-vehicles.png');
 const pair=(x,y,w)=>{for(const [who,s] of [['leo',-1],['itza',1]])actor(g,api,who,x+s*w*.2,y+1,'down',0,w/81,'eat');};
 const shot=rideShot(id,a.time);
 if(shot==='gondola'||shot==='car'){drawRideCloseup(g,api,a,p,phase,shot,actor);return;}
 if(shot==='panorama'){
  vista(g,api,t,phase,false);rect(g,0,0,10,270,'#776264');rect(g,470,0,10,270,'#776264');rect(g,0,216,480,5,'#d9b187');
  actor(g,api,'leo',210,244,'up',0,1.5,'tv');actor(g,api,'itza',258,244,'up',0,1.5,'tv');
 }else{
  const z=id==='coaster'?1+.13*Math.sin(p*Math.PI)**2:1;
  g.save();g.translate(240,145);g.scale(z,z);g.translate(-240,-145);
  if(id==='wheel')wheel(g,240,223,95,p*TAU,night,a.time>=2.8?pair:null,vehicles);
  if(id==='coaster')coaster(g,48,209,383,153,p,night,a.time>=2.8?pair:null,vehicles);
  if(id==='cups')cups(g,244,178,153,p*TAU*3.5,night,a.design,a.speed,a.time>=2.8?pair:null,vehicles);
  if(a.time<3){
   const dock=id==='coaster'?[49,178]:id==='cups'?[343,170]:[240,226];
   const f=clamp(a.time/2.8,0,1);
   walkers(g,api,[dock[0]-60+f*54,dock[1]+19-f*17],[dock[0]-44+f*50,dock[1]+20-f*18],t,'right');
  }
  g.restore();
 }
}
export function gameBoard(g,api,a,t){
 const magic=a.type==='magic';atlas(g,api.assetImage(dir+'attractions.png'),magic?1:2,2,2,0,0,480,270);
 if(magic){
  for(const target of targets(a.time)){if(a.hits[target.i]>a.time)continue;
   const {x,y,i,bonus}=target;line(g,x,y+5,x+2,y+15,'#dbc7a4');if(i%2||bonus)star(g,x,y,bonus?12:10,'#815771');else ellipse(g,x,y,9,12,'#795466');
   if(i%2||bonus)star(g,x,y-1,bonus?10:8,targetColors[i%4]);else{ellipse(g,x,y-1,8,10,targetColors[i%4]);ellipse(g,x-3,y-4,2,3,'#ffdfae');}
  }
  if(a.spark&&a.time-a.spark.at<.6){const f=(a.time-a.spark.at)*20;for(let i=0;i<8;i++)star(g,a.spark.x+Math.cos(i)*f,a.spark.y+Math.sin(i)*f,2,'#fff1ac');}
 }else{
  for(const b of bottles){rect(g,b.x-2,b.y,4,7,'#c3e6c5');rect(g,b.x-3,b.y+6,6,6,'#a5caba');rect(g,b.x-5,b.y+11,10,14,'#588b83');rect(g,b.x-4,b.y+15,8,5,'#ead4ad');label(g,''+b.value,b.x,b.y+19,5,'#57483e');}
  const end=ringEnd(a.aim,a.power);
  if(a.result&&a.time-a.result.at<.8){
   const {x,y,at,score}=a.result,age=a.time-at;
   const radius=age*27;
   if(score){
    for(let i=0;i<7;i++)star(g,x+Math.cos(i*TAU/7)*radius,y+Math.sin(i*TAU/7)*radius,2,'#ffe396');
    label(g,'+'+score,x,y-10-age*13,11);
   }else{
    g.strokeStyle='#f2be8a';g.lineWidth=2;g.beginPath();g.ellipse(x+age*9,y+9-Math.abs(Math.sin(age*8))*6,8,3,0,0,TAU);g.stroke();
   }
  }
  if(a.flight){const f=clamp((a.time-a.flight.at)/.85,0,1),sx=a.turn%2?276:203,sy=238;
   const x=sx+(a.flight.x-sx)*f,y=sy+(a.flight.y-sy)*f-Math.sin(f*Math.PI)*66;
   g.strokeStyle='#ffd99a';g.lineWidth=3;g.beginPath();g.ellipse(x,y,9,3+Math.sin(f*Math.PI)*4,0,0,TAU);g.stroke();}
  else{g.strokeStyle='#f4d99d';g.lineWidth=1;g.strokeRect(end.x-6,end.y-3,12,6);}
 }
 for(const [i,who] of ['leo','itza'].entries()){
  const turn=!magic&&a.turn%2===i,throwing=turn&&a.flight;
  const lean=throwing?Math.sin(clamp((a.time-a.flight.at)/.55,0,1)*Math.PI):0;
  const x=i?277:199,y=turn?252-lean*3:261;
  actor(g,api,who,x,y,'up',lean>.2?2:0,.85);
  if(turn){
   line(g,x+5,y-15,x+10,y-16-lean*11,'#ca9271',3);
   if(!throwing){g.strokeStyle='#ffcb82';g.lineWidth=2;g.beginPath();g.ellipse(x+10,y-17,7,3,0,0,TAU);g.stroke();}
  }
 }
}
// Hip positions relative to each illustrated seat, bench, belt or pedal crank.
const anchors={
 banca:[6,157],inclinado:[-1,156],press:[-3,168],pec:[7,169],jalon:[4,170],
 remo:[-2,170],palanca:[6,169],dominada:[-5,155],prensa:[18,180],
 extension:[5,156],femoral:[0,157],hip:[17,169],bulgara:[27,155],
 predicador:[3,156],trimaq:[8,169],hombro:[4,155],posterior:[8,169],
 cinta:[-2,160],bici:[-25,133],eliptica:[-16,152]
};
export function workout(g,api,a,t){
 roomBase(g,api,'club');const ex=exercises[a.id];
 for(const [i,who] of ['leo','itza'].entries()){
  const x=146+i*173,active=a.who==='ambos'||a.who===who;
  if(active){
   const [dx,y]=anchors[a.id]||[0,175];
   const equipment=a.id==='femoral'?0:ex.machine;
   machine(g,api,equipment,x-65,99,122,108);
   if(a.time<1.1)actor(g,api,who,x-20+18*a.time,221,'right',2+Math.floor(t*7)%4,1.1);
   else drawTraining(g,api,who,ex,x+dx,y,t+i*.28,a.sport);}
  else{bench(g,x,207);actor(g,api,who,x,209,'left',Math.floor(t)%7===0?1:0,1,'eat');}
 }
}
