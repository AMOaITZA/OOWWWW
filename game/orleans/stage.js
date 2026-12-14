import {TAU,clamp,rect,ellipse,line,poly,label,glow,atlas,dir,bench,lamp,tram} from './paint.js';
import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {drawRideCloseup,rideShot} from './ride-shots.js';
import {groups,drawTraining,stationImage} from './gym.js';
import {wheel,coaster,cups,targets,bottles,star,targetColors,ringEnd,rideProgress,rideTimes} from './fair.js';
import {products,sequence} from './city.js';
export const roomIndex={flowers:0,bakery:1,jazz:2,club:3,stall:1};
export const tables=[[86,196],[240,218],[394,196]];
export const stations=Object.keys(groups).map((key,i)=>({key,x:66+i%4*116,y:i<4?151:219,id:['banca','jalon','rack','hip','curl','triceps','hombro','cinta'][i]}));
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
function chairs(g,x,y){
 ellipse(g,x,y+10,58,7,'#41253a50');
 for(const s of [-1,1]){
  const cx=x+s*39;
  for(const j of [-1,1])line(g,cx+j*7,y-5,cx+j*9,y+11,'#533034',3);
  rect(g,cx-10,y-8,21,5,'#482834');rect(g,cx-10,y-9,20,4,'#ad5953');
  rect(g,cx-9,y-9,17,1,'#ffb482');
  for(const dx of [0,5]){
   line(g,cx+s*(9+dx),y-6,cx+s*(12+dx),y-29,'#653635',3);
   ellipse(g,cx+s*(12+dx),y-30,2,2,'#e2a352');
  }
  rect(g,cx+(s<0?-18:10),y-27,9,12,'#824038');
  rect(g,cx+(s<0?-17:11),y-26,7,9,'#b26b49');
 }
}
function table(g,x,y){
 ellipse(g,x,y+11,13,3,'#553039');ellipse(g,x,y+10,10,2,'#bf8152');
 rect(g,x-4,y-12,8,22,'#61383a');rect(g,x-2,y-11,2,20,'#bd865f');
 ellipse(g,x,y-9,29,11,'#573038');ellipse(g,x,y-11,29,10,'#bd7045');
 ellipse(g,x,y-14,29,10,'#f2c68a');ellipse(g,x,y-14,27,9,'#b67447');
 ellipse(g,x,y-14,25,8,'#da985d');ellipse(g,x,y-14,18,7,'#ffebc9');
 for(const d of [-1,1]){
  ellipse(g,x+d*15,y-12,8,4,'#aa6850');ellipse(g,x+d*15,y-13,8,4,'#ffe4bb');
  ellipse(g,x+d*15,y-13,6,3,'#fff7e2');
  line(g,x,y-20,x+5*d,y-28,'#556841',2);ellipse(g,x+d*5,y-27,3,1.5,'#749858');
 }
 ellipse(g,x,y-21,4,5,'#518d7e');rect(g,x-2,y-26,2,7,'#a4ceb0');
 for(const d of [-1,0,1]){ellipse(g,x+d*3,y-31+Math.abs(d)*2,3,3,d?'#e99186':'#b83b56');rect(g,x+d*3-1,y-32+Math.abs(d)*2,2,1,'#ffe8bc');}
}
export function room(g,api,id,p,t,a,span=480){
 const width=id==='club'?Math.max(span,480):480;
 g.save();g.translate((480-width)/2,0);g.scale(width/480,1);
 roomBase(g,api,id);const phase=api.lighting?.sample().phase;
 if(phase==='night')rect(g,0,0,480,270,'#30213e27');
 g.restore();
 if(id==='club'){
  const frame=p.moving?2+Math.floor(t*7)%4:t%4.3>4.1?1:0;
  const pair=()=>{for(const [who,dx] of [['leo',-14],['itza',14]])actor(g,api,who,p.x+dx,p.y,p.dir,frame,1);};
  const drawStation=s=>{
   const near=Math.abs(s.x-p.x)<44&&Math.abs(s.y-p.y)<26;
   g.drawImage(stationImage(s.id),s.x-42,s.y-63);
   const y=near?s.y-51:s.y+7;
   rect(g,s.x-31,y,62,12,'#251d2b');
   rect(g,s.x-30,y,60,11,near?'#ffc579':'#b98b55');
   rect(g,s.x-29,y+1,58,9,near?'#26635d':'#253e40');
   for(const dx of [-27,26])rect(g,s.x+dx,y+5,2,1,'#ffc883');
   label(g,s.key,s.x,y+8,8);
  };
  // Back row, couple and front row use the same depth order as their footprints.
  let shown=false;
  for(const s of stations){
   if(!shown&&p.y<s.y-10){pair();shown=true;}
   drawStation(s);
  }
  if(!shown)pair();
  return;
 }else{
  const ledge={bakery:116,jazz:103,flowers:116,stall:131}[id]||116;
  g.save();g.beginPath();g.rect(0,0,480,ledge);g.clip();
  atlas(g,api.assetImage(dir+'people.png'),6,4,2,159+Math.sin(t*.7)*9,ledge-56+Math.sin(t*2),66,86);
  g.restore();
  for(let i=0;i<4;i++){const k=(t*.52+i/4)%1;line(g,210+Math.sin(k*5+i)*3,110-k*15,211+Math.sin(k*5+i)*3,108-k*15,'#f9ead286');}
  if(a?.type==='prepare'){
   const f=clamp(a.time/2,0,1);food(g,api,a.item,201+f*34,105+f*16,21);
   line(g,189,100,201+f*34,102+f*14,'#cb9979',3);
  }
 }
 const dining=a?.type==='dine',idx=dining?a.table:-1;
 const foregroundTables=[];
 for(const [i,[x,y]] of tables.entries()){
  if(i===idx||y+4<p.y)chairs(g,x,y);
  if(i!==idx&&y+4<p.y)table(g,x,y);else foregroundTables.push([i,x,y]);
 }
 if(dining){
  const [x,y]=tables[idx],f=clamp(a.time/1.4,0,1);
  if(f<1){const sx=a.start.x,sy=a.start.y;
   const spread=Math.min(1,f*1.85),settle=clamp((f-.54)/.46,0,1);
   walkers(g,api,[sx-16+(x-39-sx+16)*spread,sy+(y+9-sy)*settle],[sx+16+(x+39-sx-16)*spread,sy+(y+9-sy)*settle],t,'up',1.38);}
  else for(const [who,s] of [['leo',-1],['itza',1]]){
   const nod=Math.max(0,Math.sin((a.time-1.8)*Math.PI/2.1));
   actor(g,api,who,x+39*s-s*nod*2,y+11+nod,s<0?'right':'left',(t+s*.67)%4<.15?1:0,1.42,'eat');
  }
 }else{
  const frame=p.moving?2+Math.floor(t*7)%4:Math.floor(t*.48)%9===8?1:0;
  for(const [who,dx] of [['leo',-17],['itza',17]])actor(g,api,who,p.x+dx,p.y,p.dir,frame,1.38);
 }
 for(const [i,x,y] of foregroundTables){
  if(i!==idx)chairs(g,x,y);
  table(g,x,y);
  if(i===idx&&a.time>1.4){const k=(a.time-1.4)%3.8,lift=Math.max(0,Math.sin((k-.4)*Math.PI/2.1));
   const elapsed=a.time-(a.shareAt??-10),reach=elapsed<2?Math.sin(Math.PI*clamp(elapsed/2,0,1)):0;
   for(const s of [-1,1]){
    const px=x+s*((15+lift*12)*(1-reach)+3*reach),py=y-13-lift*9*(1-reach)-reach*13;
    line(g,x+s*30,y-15,px,py,'#a26858',4);line(g,x+s*30,y-16,px,py,'#e3ad8c',2);
    if(a.kind==='drink')for(let j=0;j<2;j++){const u=(t+j*.5)%1;line(g,px+j*3,py-12-u*9,px+j*3+Math.cos(t*5),py-15-u*9,'#fff9e6a1');}
    food(g,api,a.item,px,py+2,a.kind==='drink'?16:Math.max(10,17-Math.floor(a.time/4)%4));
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
// Mobile portrait stacks the mats on one extended floor. In landscape
// their centres stay inside the camera regardless of the window width.
export function workout(g,api,a,t,viewWidth=480,viewHeight=270){
 const tall=viewHeight>viewWidth*1.22;
 const scale=tall?Math.min(viewWidth/94,viewHeight/171):Math.min(viewWidth/194,viewHeight/102);
 const separation=Math.min(49*scale,viewWidth/4);
 const top=135-viewHeight/2,screen=240-viewWidth/2;
 const img=api.assetImage(dir+'rooms.png');
 if(img){
  const sw=img.width/2,sh=img.height/2;
  // Crop the panorama once, then mirror a central floor swatch below
  // the windows. No other room or sky peeks through at the edges.
  const span=Math.min(sw,sh*viewWidth/viewHeight*(tall?1.65:1.1));
  const wallH=tall?Math.floor(viewHeight*.53):viewHeight;
  const srcLeft=sw+(sw-span)/2;
  g.drawImage(img,srcLeft,sh,span,sh,screen,top,viewWidth,wallH);
  if(tall){
   const dh=Math.ceil(wallH*.23);
   for(let y=wallH,i=0;y<viewHeight;y+=dh,i++){
    g.save();g.translate(screen,top+y+(i%2?0:dh));g.scale(1,i%2?1:-1);
    g.drawImage(img,srcLeft,sh*1.77,span,sh*.23,0,0,viewWidth,dh);g.restore();
   }
  }
 }
 if(api.lighting?.sample().phase==='night')rect(g,screen,top,viewWidth,viewHeight,'#25182e48');
 const u=clamp(a.time/.72,0,1),ease=u*u*(3-2*u);
 for(const [i,who] of ['leo','itza'].entries()){
  const x=tall?240:240+(i?1:-1)*separation;
  const floor=tall?135+(i?1:-1)*scale*33+scale*21:135+scale*24;
  const active=a.who==='ambos'||a.who===who;
  if(!active){
   drawTraining(g,api,who,'apoyo',x,floor,t,a.sport,scale);
   continue;
  }
  if(u===1){
   const join=clamp((a.time-.72)/.36,0,1);
   drawTraining(g,api,who,a.id,x,floor,Math.max(0,a.time-1.08)+i*.14,a.sport,scale,join*join*(3-2*join));
   continue;
  }
  g.drawImage(stationImage(a.id),x-42*scale,floor-63*scale,84*scale,72*scale);
  const side=i?-1:1,dx=-side*17*(1-ease)*scale;
  actor(g,api,who,x+dx,floor+scale*2,side>0?'right':'left',
   2+Math.floor(u*6)%4,scale);
 }
}
