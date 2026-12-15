import {atlas,clamp,dir,ellipse,line,rect,TAU} from './paint.js';
import {trackPoint,bulb,railCar,cabin,rideTimes,rideProgress,coaster} from './fair.js';
import {ease,glint,piece,sceneArt} from './promenade.js';

export function rideShot(id,t){
 if(id==='wheel'&&t>=20.8&&t<27)return 'panorama';
 if(id==='wheel')return 'gondola';
 if(id==='coaster'&&(t<3||t>=6&&t<10.5||t>=14&&t<19||t>=25&&t<29||t>=34))return 'car';
 return 'wide';
}
export function cupPosition(angle){
 return {x:240+143*Math.sin(angle),y:158+26*Math.cos(angle),depth:Math.cos(angle)};
}
export function rideFocus(a){
 const p=rideProgress(a.id,a.time);
 if(rideShot(a.id,a.time)!=='wide')return 240;
 if(a.id==='coaster')return 48+trackPoint(p)[0]*383;
 return cupPosition(a.orbit||0).x;
}
function passengers(g,api,actor,a){
 return (x,y,span,direction='down')=>{
  const scale=span/60;
  for(const [i,who] of ['leo','itza'].entries()){
   const s=i===0?-1:1,blink=(a.time+i*1.74)%3.6>.3?0:1;
   const look=direction==='in'?(s<0?'right':'left'):direction;
   const lift=1.2*Math.sin(a.time*4+i*.7);
   actor(g,api,who,x+s*span*.25,y+lift*scale,look,blink,scale,direction==='in'?'eat':null);
  }
 };
}
function rideCloseup(g,api,a,p,shot,art,pair){
 const wheel=shot==='gondola',t=a.time,track=trackPoint(p),next=trackPoint(p+.001);
 const x=wheel?(1+Math.sin(p*TAU))/2:track[0],elevation=wheel?(1-Math.cos(p*TAU))/2:1-track[1];
 const city=api.assetImage(dir+'rooftops.png');
 const sw=city.width*.68,sh=sw*270/480;
 g.drawImage(city,clamp(x,0,1)*(city.width-sw),clamp(1-elevation,0,1)*(city.height-sh),sw,sh,0,0,480,270);
 rect(g,0,0,480,270,'#170c2952');
 if(wheel){
  // Follow the same pivot all the way around the wheel. The other fixtures
  // share its radius, so the cabin swings upright while the truss turns.
  const tilt=.027*Math.sin(t*1.56)*Math.sin(Math.PI*p);
  const angle=TAU*p,r=445,w=221+13*Math.sin(p*Math.PI),cx=240+Math.sin(t*.9)*5;
  const pt=(i,k=1)=>[cx+r*(k*Math.sin(angle+i*TAU/12)-Math.sin(angle)),8+r*(k*Math.cos(angle+i*TAU/12)-Math.cos(angle))];
  function beam(a,b){
   line(g,...a,...b,'#3a1327',9);line(g,...a,...b,'#aa4d43',6);line(g,...a,...b,'#ffb96c',1.6);
  }
  for(let i=-3;i<3;i++){
   const a=pt(i),b=pt(i+1),inner=pt(i,.85);
   beam(a,b);beam(inner,pt(i+1,.85));beam(inner,b);beam(a,pt(0,0));
   for(let j=0;j<9;j++)bulb(g,a[0]+(b[0]-a[0])*j/9,a[1]+(b[1]-a[1])*j/9,j+3*i+10,15);
  }
  for(const j of [-2,-1,1,2]){
   const [x,y]=pt(j);
   if(x>-95&&x<575&&y<270&&y>-220)cabin(g,art,x,y,w,tilt,null);
  }
  cabin(g,art,cx,8,w,tilt,(x,y,width)=>pair(x,y,width,t<4||t>=45?'down':'in'));
  if(t>11&&t<14||t>35&&t<38)piece(g,api,0,cx,99-18*(t%1),15);
 }else{
  const slope=Math.atan2((next[1]-track[1])*153,Math.max(.1,Math.abs(next[0]-track[0])*383));
  const v=(rideProgress('coaster',t+.04)-p)*25;
  g.save();g.translate(240,199);g.rotate(slope*.32);
  if(next[0]<track[0])g.scale(-1,1);
  for(let i=-11;i<=11;i++){
   const post=i*33-(p*2700)%33;
   line(g,post,0,post+32,51,'#573b40',6);
   line(g,post,0,post+32,51,'#edb57d',2);
   line(g,post,2,post,233,'#42213b',8);
   line(g,post,2,post,233,'#af6357',4);
   bulb(g,post,10,i+12,12);
  }
  line(g,-340,3,340,3,'#422135',11);line(g,-340,0,340,0,'#ffe895',3);
  line(g,-340,51,340,51,'#492135',8);line(g,-340,49,340,49,'#ed9b61',3);
  railCar(g,art,176,(x,y,w)=>pair(x,y+Math.sin(t*15)*v*26,w,'right'),p*162);
  if(v>.025)for(let i=0;i<13;i++){
   const px=340-((t*350+i*67)%680);
   line(g,px,-33-i*12,px+v*391,-33-i*12,'#fff6d7aa');
  }
  g.restore();
 }
}
// The rim is an occlusion mask. The characters remain upright as the handle
// travels behind the vessel, and all four saucers share the same orbit.
function cup(g,art,id,x,y,w,yaw,pair){
 const rim=id===2?.43:.35,h=w*.78;
 const handle=Math.cos(yaw);
 g.save();g.translate(x,y);
 ellipse(g,0,1,w*.41,h*.078,'#451c3947');
 const top=-h*(id===2?.95:.88);
 // Trace the porcelain edge in atlas pixels. Only the handle foreshortens.
 const draw=()=>atlas(g,art,id,3,2,0,0,192,192);
 const outline=()=>{
  const dy=id===2?17:0;
  g.moveTo(192,dy+34);g.lineTo(152,dy+34);g.lineTo(152,dy+52);
  g.quadraticCurveTo(150,dy+79,128,dy+109);
  g.lineTo(149,dy+116);g.lineTo(192,dy+116);g.closePath();
 };
 g.save();g.scale(w/192,h/192);g.translate(-84,top*192/h);
 if(Math.abs(handle)>.12){
  g.save();
  if(handle<0){g.translate(168,0);g.scale(-1,1);}
  g.translate(139,0);g.scale(Math.abs(handle),1);g.translate(-139,0);
  g.beginPath();outline();g.clip();draw();g.restore();
 }
 g.beginPath();g.rect(0,0,192,192);outline();g.clip('evenodd');draw();g.restore();
 if(pair){
  const lip=top+h*rim;
  g.save();g.beginPath();g.moveTo(-w*.32,-h*1.4);g.lineTo(w*.32,-h*1.4);
  g.lineTo(w*.32,lip-h*.084);g.quadraticCurveTo(0,lip+h*.068,-w*.32,lip-h*.084);g.clip();
  const facing=Math.cos(yaw)>.55?'down':Math.cos(yaw)<-.55?'up':Math.sin(yaw)>0?'right':'left';
  pair(0,lip+h*.17,w*.59,facing);
  g.restore();
 }
 g.restore();
}
export function porcelain(g,api,angle,spin,design,pair){
 const art=api.assetImage(dir+'carriages.webp');
 const cups=Array.from({length:4},(_,i)=>({i,...cupPosition(angle+i*TAU/4)}));
 const layer=({i,x,y,depth})=>{
  const w=(i===0?112:94)*(1+depth*.11);
  cup(g,art,2+(i+design)%4,x,y,w,spin+i*1.58,i===0?pair:null);
 };
 cups.sort((a,b)=>a.depth-b.depth);
 cups.filter(c=>c.depth<0).forEach(layer);
 ellipse(g,240,157,46,6,'#74385055');
 piece(g,api,8,240,119,86,84);
 for(let i=0;i<7;i++){
  const u=(i/7+spin*.09)%1;
  glint(g,207+Math.sin(7*u+i)*6,95-28*u,1+Math.sin(Math.PI*u));
 }
 cups.filter(c=>c.depth>=0).forEach(layer);
}
export function drawRide(g,api,a,actor,portrait){
 const t=a.time,p=rideProgress(a.id,t),art=api.assetImage(dir+'carriages.webp');
 const shot=rideShot(a.id,t),pair=passengers(g,api,actor,a);
 if(shot==='gondola'||shot==='car')rideCloseup(g,api,a,p,shot,art,pair);
 else if(shot==='panorama'){
  // Interior view: frame the skyline through the windows of this cabin.
  const city=api.assetImage(dir+'rooftops.png');
  g.drawImage(city,0,0,city.width,city.height*.83,0,0,480,270);
  const sway=Math.sin(t*1.56);
  g.save();g.translate(sway*1.5,0);
  for(const s of [-1,1]){
   const x=240+s*149;
   rect(g,x-7,0,14,237,'#491d35');rect(g,x-5,0,9,237,'#a74044');
   rect(g,x-3,0,2,237,'#ee9562');rect(g,x+4,0,1,237,'#ffcf78');
   for(let j=0;j<7;j++)bulb(g,x,12+j*29,j,12);
  }
  for(const [y,h,color] of [[169,6,'#441d30'],[169,2,'#f4ac63'],[175,95,'#652237']])rect(g,-4,y,488,h,color);
  for(let i=0;i<16;i++){
   rect(g,i*32,178,30,45,'#993344');rect(g,i*32,178,30,3,'#c65a50');
  }
  for(const s of [-1,1])actor(g,api,s===1?'itza':'leo',240+s*33,206+Math.sin(t*1.6+s), 'up',0,1.92,'tv');
  for(const [y,h,color] of [[194,76,'#441930'],[196,4,'#ffd17e'],[200,4,'#c57144'],[204,50,'#792238']])rect(g,-4,y,488,h,color);
  for(let i=0;i<17;i++)bulb(g,i*30,202,i,10);
  piece(g,api,15,240,219,32);g.restore();
 }else{
  g.save();
  if(a.id==='cups'){
   const angle=a.orbit||0,hero=cupPosition(angle);
   const z=portrait?1:1+.57*(1+hero.depth)*.5;
   const cx=clamp(hero.x,240/z,480-240/z);
   g.translate(240,135);g.scale(z,z);g.translate(-cx,-135);
   sceneArt(g,api,'midway',2);
   for(let i=0;i<22;i++){
    const u=i*Math.PI/21;
    bulb(g,240+218*Math.cos(u),156+48*Math.sin(u),i+Math.floor(t*6),10);
   }
   porcelain(g,api,angle,a.spin||0,a.design,pair);
  }else{
   sceneArt(g,api,'midway',3);
   for(let i=0;i<17;i++)if(Math.sin(t*2+i)>.45)glint(g,69+i*51%350,9+i*i%80,1.2);
   coaster(g,48,209,383,153,p,true,pair,art);
  }
  g.restore();
 }
 if(a.touch)for(const {x,y,at} of a.touch){
  const u=(t-at)/1.3;
  for(let i=-2;i<=2;i++)piece(g,api,i===0?0:1,x+u*i*26,y-52*u-16*Math.cos(i)*u,(1-u)*(i===0?32:17));
 }
 const cuts=a.id==='wheel'?[20.8,27]:a.id==='coaster'?[3,6,10.5,14,19,25,29,34]:[];
 const edge=Math.min(t,rideTimes[a.id]-t,...cuts.map(x=>Math.abs(t-x)));
 if(edge<.24)rect(g,0,0,480,270,'rgba(33,12,37,'+(1-ease(edge/.24))+')');
}
