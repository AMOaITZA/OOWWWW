import {TAU,clamp,rect,ellipse,line,poly,label,glow,atlas,dir,bench,lamp,tram} from './paint.js';
import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {chairs,table,serve,sit,dining as drawMeal} from './dining.js';
import {sceneArt} from './promenade.js';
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
const walkers=(g,api,a,b,t,d='down',scale=.84)=>{actor(g,api,'leo',a[0],a[1],d,2+Math.floor(t*7)%4,scale);actor(g,api,'itza',b[0],b[1],d,2+Math.floor(t*7)%4,scale);};
export function roomBase(g,api,id){
 if(id==='stall')sceneArt(g,api,'corners',3);
 else atlas(g,api.assetImage(dir+'rooms.png'),roomIndex[id]??0,2,2,0,0,480,270);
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
  const ledge={bakery:127,jazz:116,flowers:125,stall:112}[id];
  g.save();g.beginPath();g.rect(0,0,480,ledge);g.clip();
  atlas(g,api.assetImage(dir+'people.png'),6,4,2,164+Math.sin(t*.7)*4,ledge-50+Math.sin(t*2),54,69);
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
  const [x,y]=tables[idx],f=clamp(a.time/1.4,0,1);
  if(f<1){const sx=a.start.x,sy=a.start.y;
   const spread=Math.min(1,f*1.85),settle=clamp((f-.54)/.46,0,1);
   walkers(g,api,[sx-16+(x-39-sx+16)*spread,sy+(y+9-sy)*settle],[sx+16+(x+39-sx-16)*spread,sy+(y+9-sy)*settle],t,spread<.95?'down':'up',1.38);}
  else sit(g,api,actor,a,x,y);
 }else{
  const frame=p.moving?2+Math.floor(t*7)%4:t%3.6>3.45?1:0;
  for(const [who,dx] of [['leo',-17],['itza',17]])actor(g,api,who,p.x+dx,p.y,p.dir,frame,1.38);
 }
 for(const [i,x,y] of foregroundTables){
  if(i!==idx)chairs(g,api,x,y);
  table(g,api,x,y);
  if(i===idx&&a.time>=1.4)drawMeal(g,api,a,x,y);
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
