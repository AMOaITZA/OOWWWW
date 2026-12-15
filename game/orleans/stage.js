import {TAU,clamp,rect,ellipse,line,poly,label,glow,atlas,dir,lamp,tram} from './paint.js';
import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {chairs,table,serve,sit,seatScale,seatOffset,dining as drawMeal} from './dining.js';
import {sceneArt,ease,piece} from './promenade.js';
import {groups,drawTraining,stationImage} from './gym.js';
import {wheel,coaster} from './fair.js';
import {sequence} from './city.js';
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
const ledges={bakery:127,jazz:116,flowers:125,stall:112};
const counterY=142;
export function roomBase(g,api,id){
 const draw=()=>id==='stall'?sceneArt(g,api,'corners',3):atlas(g,api.assetImage(dir+'rooms.png'),roomIndex[id]??0,2,2,0,0,480,270);
 if(!ledges[id]){draw();return;}
 // Align the four counter tops to the same waist height, preserving the floor.
 const ledge=ledges[id],base=180;
 for(const [top,bottom,sourceY,scale] of [[0,counterY,ledge-counterY,1],[counterY,base,ledge,(base-counterY)/(base-ledge)],[base,270,base,1]]){
  g.save();g.beginPath();g.rect(0,top,480,bottom-top);g.clip();
  g.translate(0,top);g.scale(1,scale);g.translate(0,-sourceY);draw();g.restore();
 }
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
  const ledge=counterY;
  g.save();g.beginPath();g.rect(0,0,480,ledge);g.clip();
  atlas(g,api.assetImage(dir+'people.png'),6,4,2,164+Math.sin(t*.7)*4,ledge-57+Math.sin(t*2),59,77);
  g.restore();
  for(let i=0;i<4;i++){
   const k=(t*.52+i/4)%1;
   if(id==='stall')glow(g,49+i*119,39,17,.32+.12*Math.sin(t+i));
   else line(g,214+Math.sin(k*5+i)*3,ledge-9-k*15,215+Math.sin(k*5+i)*3,ledge-11-k*15,'#f9ead286');
  }
  if(id==='jazz')for(const x of [111,302])glow(g,x,73,25,.29+.1*Math.sin(t*2));
  if(a?.type==='prepare')serve(g,api,a,ledge);
 }
 const dining=a?.type==='dine',idx=dining?a.table:-1;
 const foregroundTables=[];
 for(const [i,[x,y]] of tables.entries()){
  if(i===idx||y+4<p.y)chairs(g,api,x,y);
  if(i!==idx&&y+4<p.y)table(g,api,x,y);else foregroundTables.push([i,x,y]);
 }
 if(dining){
  const [x,y]=tables[idx];
  if(a.time<1.03){
   const spread=ease(a.time/.84),settle=ease((a.time-.59)/.44);
   for(const [who,s] of [['leo',-1],['itza',1]]){
    const px=a.start.x+(x-a.start.x)*spread+s*(24+(seatOffset-24)*spread);
    const py=a.start.y+(y+12-a.start.y)*settle;
    actor(g,api,who,px,py,spread<.88?s===1?'right':'left':s===1?'left':'right',2+Math.floor(a.time*8)%4,seatScale);
   }
  }else sit(g,api,actor,a,x,y);
 }else{
  const frame=p.moving?2+Math.floor(t*7)%4:t%3.6>3.45?1:0;
  for(const [who,dx] of [['leo',-24],['itza',24]])actor(g,api,who,p.x+dx,p.y,p.dir,frame,1.84);
 }
 for(const [i,x,y] of foregroundTables){
  if(i!==idx)chairs(g,api,x,y);
  table(g,api,x,y);
  if(i===idx&&a.time>=1.03)drawMeal(g,api,a,x,y);
 }
}
export function vista(g,api,t,phase,terrace=true){
 if(terrace&&phase==='night'){
  atlas(g,api.assetImage(dir+'attractions.png'),3,2,2,0,0,480,270);
  const vehicles=api.assetImage(dir+'carriages.webp');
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
 const vehicles=api.assetImage(dir+'carriages.webp');
 wheel(g,336,149,22,t*.15,night,null,vehicles);coaster(g,348,154,60,19,t*.048,night,null,vehicles);
 tramTiny(g,62+(t*4)%125,161);
 for(let i=0;i<33;i++)rect(g,259+(i*11)%120,152+i%8,2+Math.sin(t+i),1,'#f8cb8e88');
 if(terrace){
  poly(g,[[0,229],[480,218],[480,270],[0,270]],'#877469');
  for(let x=-30;x<495;x+=21){line(g,x,233,x+8,270,'#a6927b');line(g,x,200,x,232,'#354448',2);g.strokeStyle='#3e4848';g.lineWidth=1;g.beginPath();g.arc(x+6,215,5,0,TAU);g.stroke();}
  line(g,0,200,480,200,'#bdab8e',3);line(g,0,229,480,229,'#475053',2);
  lamp(g,34,236,true);lamp(g,448,232,true);
  for(const x of [14,453]){rect(g,x,229,17,12,'#945d50');for(let i=0;i<15;i++){ellipse(g,x+(i*7)%18,227-i%6,3,3,i%4?'#53735d':'#e8a19b');}}
 }
}
function tramTiny(g,x,y){g.save();g.translate(x,y);g.scale(.32,.32);tram(g,0,0);g.restore();}
// The landing and the actors share one staircase in a separate courtyard.
const tread=18,rise=8,steps=14;
export function stairPosition(progress){
 const u=clamp(progress,0,1)*(steps+4)-2;
 const level=clamp(Math.floor(u)+ease((u%1-.32)/.68),0,steps);
 return {x:116+tread*u,y:227-rise*level};
}
export function ascent(g,api,t){
 g.save();
 sceneArt(g,api,'corners',0);
 rect(g,0,0,480,270,'#25132b79');
 // Stone doorway and the illuminated exit at the top of the stairs.
 for(let x=330;x<480;x+=14){
  rect(g,x,0,14,117,'#643831');rect(g,x,0,2,117,'#8c5344');
 }
 rect(g,361,19,80,97,'#24182a');rect(g,365,22,72,94,'#af7447');
 rect(g,368,25,66,91,'#362033');
 const sky=api.assetImage(dir+'rooftops.png');
 g.drawImage(sky,sky.width*.39,0,sky.width*.23,sky.height*.6,371,27,60,88);
 for(const x of [360,438]){
  rect(g,x,17,7,100,'#55333a');rect(g,x+1,17,2,100,'#e1a166');
  lamp(g,x,86,true);
 }
 rect(g,0,227,480,43,'#673c3c');
 for(let i=0;i<5;i++)rect(g,0,227+i*10,480,2,'#a06044');
 // A continuous masonry base under each tread, with a brass nosing.
 for(let i=0;i<=steps;i++){
  const x=116+i*tread,y=227-i*rise,w=i===steps?480-x:tread;
  rect(g,x,y,w,270-y,'#3d2834');
  for(let j=y+5;j<270;j+=rise){
   rect(g,x+1,j,w-1,7,Math.floor(j/8)%2?'#764337':'#663938');
   rect(g,x+1,j,w-1,1,'#8d5143');
  }
  rect(g,x-2,y-1,w+2,5,'#422631');rect(g,x-2,y-1,w+2,2,'#e9bc7c');
  rect(g,x,y+1,w,2,'#a6603d');
 }
 for(const [i,who] of ['leo','itza'].entries()){
  const u=clamp((t-.1-i*.44)/3.44,0,1),{x,y}=stairPosition(u);
  const approach=i?Math.min(0,t-.54)*92:0;
  g.save();g.globalAlpha=1-ease((u-.92)/.08);
  actor(g,api,who,x+approach,y-1,'right',2+Math.floor(u*36)%4,1.38);g.restore();
 }
 for(let i=0;i<=steps;i++){
  const x=116+i*tread,y=227-rise*i;
  rect(g,x,y-17,3,21,'#2c202a');rect(g,x+1,y-16,1,18,'#987455');
  if(i%2===0)ellipse(g,x+1,y-19,2.6,3,'#ffd48e');
  if(i<steps){
   line(g,x,y-16,x+tread,y-16-rise,'#321f29',4);
   line(g,x,y-17,x+tread,y-17-rise,'#d69459',1.4);
  }
 }
 for(const x of [27,461]){
  piece(g,api,13,x,214,58,64);rect(g,x-16,227,32,25,'#6f3535');rect(g,x-19,225,38,6,'#c27547');
 }
 g.restore();
 const fade=1-ease(Math.min(t,4.2-t)/.35);
 if(fade>0)rect(g,0,0,480,270,'rgba(34,17,36,'+fade+')');
}
export function terrace(g,api,t,phase,a,portrait=false){
 const cinematic=a?.type==='film',elapsed=cinematic?a.time:0;
 const zoom=cinematic?1+.072*Math.sin(Math.PI*clamp(elapsed/60,0,1)):1;
 g.save();g.translate(240,180);g.scale(zoom,zoom);g.translate(-240,-180);vista(g,api,t,phase);
 const night=phase==='night',art=api.assetImage(dir+'attractions.png');
 const turn=cinematic&&(elapsed>=17&&elapsed<25||elapsed>=40&&elapsed<49);
 for(const [i,who] of ['leo','itza'].entries()){
  const s=i?1:-1,clock=cinematic?elapsed+i*.25:8;
  const walk=ease(clock/4.8),settle=ease((clock-4.8)/.85);
  const x=238+s*28-126*(1-walk);
  if(clock<4.95)actor(g,api,who,x,241-(1-walk)*4,walk<.97?'right':'up',walk<.98?2+Math.floor(clock*7)%4:0,1.78);
  else{
   const lean=turn?ease(Math.min(elapsed<30?elapsed-17:elapsed-40,elapsed<30?25-elapsed:49-elapsed))*4:0;
   actor(g,api,who,x-s*lean,230+9*settle+Math.sin(t*2+i)*.65,'up',0,1.78,'tv');
  }
 }
 // The backrest always stays in front, including while they sit down.
 if(night&&art)g.drawImage(art,480+151,270+218,178,48,151,218,178,48);
 else{
  for(let j=0;j<3;j++){
   rect(g,159,216+j*7,161,7,'#462933');rect(g,160,217+j*7,159,4,'#995436');
   rect(g,160,217+j*7,159,1,'#db9560');
  }
  for(const x of [156,317]){rect(g,x,213,6,34,'#392435');ellipse(g,x+3,212,4,4,'#e7ad61');}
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
