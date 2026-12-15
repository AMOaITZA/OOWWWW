import {atlas,clamp,dir,ellipse,line,rect,TAU} from './paint.js';
import {kits,wearingKit} from './sportswear.js';
import {getChoice} from '../wardrobe.js';
import {products} from './city.js';
import {ease,glint,piece} from './promenade.js';

function bistro(g,api,i,x,y,w,h){
 atlas(g,api.assetImage(dir+'bistro.webp'),i,3,2,x-w/2,y-h/2,w,h);
}
export function chairs(g,api,x,y){
 ellipse(g,x,y+14,63,7,'#41253a50');
 for(const s of [-1,1]){
  g.save();g.translate(x+s*44,y-4);g.scale(-s,1);
  bistro(g,api,1,0,0,56,55);g.restore();
 }
}
export function table(g,api,x,y){
 ellipse(g,x,y+11,15,3,'#55303977');
 bistro(g,api,0,x-2,y-6,83,53);
 bistro(g,api,2,x,y-26,18,20);
 for(const s of [-1,1]){
  ellipse(g,x+15*s,y-13,9,3.3,'#ad7251');
  ellipse(g,x+15*s,y-14,8,3,'#fff7df');
  ellipse(g,x+15*s,y-14,6,2,'#ecc893');
  ellipse(g,x+15*s,y-14,5,1.5,'#fff8ec');
 }
}
export function food(g,api,id,x,y,size=14,angle=0){
 const i=products.findIndex(p=>p.id===id);if(i<0)return;
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 if(i===0||i===1||i===6){
  bistro(g,api,i===6?5:i+3,0,0,size,size);
  g.restore();return;
 }
 atlas(g,api.assetImage(dir+'patisserie.png'),i,5,2,-size/2,-size/2,size,size);
 g.restore();
}
function steam(g,x,y,t){
 for(let j=0;j<3;j++){
  const u=(t*.78+j/3)%1;
  g.save();g.globalAlpha=.55*Math.sin(Math.PI*u);
  const X=x+j*3-3+Math.sin(u*7+j)*2,Y=y-u*13;
  line(g,X,Y,X+Math.cos(u*6+j)*1.6,Y-3,'#fffae5',1.2);
  g.restore();
 }
}
export function serve(g,api,a,ledge){
 const t=a.time,k=ease((t-.23)/1.65),x=163+41*k,y=ledge-2-9*Math.sin(k*Math.PI);
 ellipse(g,x,ledge+1,18,3,'#47223788');
 ellipse(g,x,y,17,4,'#61353d');ellipse(g,x,y-1,16,3,'#ffe4ab');
 for(const s of [-1,1])food(g,api,a.item,x+7*s,y-7,15);
 for(let i=0;i<5;i++)glint(g,x+i*6-12,y-18-Math.sin(i+t*4)*3,Math.max(0,Math.sin(k*Math.PI)*2));
}
export function mealPose(time,shareAt,s){
 const t=Math.max(0,time-1.4)+(s===1?.76:0);
 const cycle=t%5.8;
 const together=time-(shareAt??-20);
 const sharing=together>=0&&together<3.4;
 const reach=sharing?ease(together/1.3)-ease((together-1.85)/1.55):0;
 const lift=(ease((cycle-1.2)/1.08)-ease((cycle-3)/1.22))*(1-reach);
 const nod=(ease((cycle-1.92)/.49)-ease((cycle-3)/.86))*(1-reach);
 return {reach,lift,nod,cycle,together};
}
export const seatScale=1.76,seatOffset=42;
// Foot, hip, wrist and face coordinates all refer to the same seated frame.
export function seatedPose(a,s){
 const pose=mealPose(a.time,a.shareAt,s);
 const {lift,nod,reach,cycle}=pose;
 const lean=4*reach+1.8*nod,settle=ease((a.time-1.03)/.37);
 return {...pose,lean,foot:8+4*settle,blink:cycle>2.43&&cycle<2.74||cycle<.12?1:0,
  elbow:[16+Math.round(reach*4+lift*2),34-Math.round(reach*5+lift*3)],
  hand:[26+Math.round(reach*4-lift*2),31-Math.round(reach*6+lift*6)]};
}
export function sit(g,api,actor,a,x,y){
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const {lean,foot,blink}=seatedPose(a,s);
  g.save();g.translate(x+s*seatOffset,y+foot);
  const person=()=>actor(g,api,who,0,0,s<0?'right':'left',blink,seatScale,'eat');
  // Keep the legs on the cushion and replace just the original forearm.
  const strip=(from,to,offset=0,stretch=1)=>{
   g.save();g.translate(0,(from+offset)*seatScale);g.scale(1,stretch);g.translate(0,-from*seatScale);
   g.beginPath();g.rect(-32,from*seatScale,64,(to-from)*seatScale+.25);g.clip();person();g.restore();
  };
  strip(-10,-6);strip(-6,-4,0,3);strip(-4,1,4);
  g.translate(-s*lean,0);
  g.beginPath();g.rect(-32,-86,64,86-15*seatScale);
  g.rect(s<0?-32:-4,-15*seatScale,36,5*seatScale+.5);
  g.clip();person();g.restore();
 }
}
const sleeves={
 leo:{principal:['#681b22','#ad3032','#ffd5ad'],adidas:['#501d39','#963e60','#ffdfd4'],alternativo:['#565333','#978458','#bdb58c'],boda:['#272331','#514251','#fff6e5']},
 itza:{principal:['#171724','#272333','#56405a'],alternativo:['#171724','#302735','#50424e'],hombros:['#151521','#272333','#574963'],boda:['#ce9685','#fff5e7','#fffce3']}
};
// Short sleeve, cuff, palm and thumb drawn in the character's native pixels.
// The shoulder stays down even when the hand reaches the lips.
function arm(g,api,s,x,y,pose){
 const who=s<0?'leo':'itza',fits=api.getOutfits(),look=getChoice(fits,who);
 const kit=wearingKit(fits[who],who);
 const [shadow,cloth,trim]=kit?kits[kit].slice(1):sleeves[who][look]||sleeves[who].principal;
 const {hand,elbow,lean,foot}=pose;
 const [hx,hy]=hand,[ex,ey]=elbow;
 const start=who==='leo'?13:16;
 const origin=x+s*(seatOffset-lean);
 g.save();g.translate(origin,y+foot);g.scale(-s*seatScale,seatScale);g.translate(-16,-46);
 const ink='#211424',skin='#c78366';
 const stroke=(x1,y1,x2,y2,r,tint)=>{
  const n=Math.max(1,Math.abs(x2-x1),Math.abs(y2-y1));
  for(let i=0;i<=n;i++){
   const px=Math.round(x1+(x2-x1)*i/n),py=Math.round(y1+(y2-y1)*i/n);
   if(!r)rect(g,px,py,1,1,tint);
   else{
    rect(g,px-r,py-r+1,r*2+1,r*2-1,tint);
    rect(g,px-r+1,py-r,r*2-1,r*2+1,tint);
   }
  }
 };
 for(const [r,c] of [[2,ink],[1,cloth]]){
  stroke(start,28,ex,ey,r,c);stroke(ex,ey,hx-2,hy+1,r,c);
 }
 stroke(start,28,ex,ey,0,trim);stroke(ex,ey,hx-3,hy+1,0,trim);
 rect(g,hx-3,hy,2,3,shadow);rect(g,hx-1,hy-1,4,3,ink);rect(g,hx,hy-2,2,1,ink);
 rect(g,hx,hy-1,2,2,skin);rect(g,hx+1,hy-1,1,1,'#f3be96');
 g.restore();
 return [origin-s*(hx-16)*seatScale,y+foot+(hy-46)*seatScale];
}
export function dining(g,api,a,x,y){
 const drink=a.kind==='drink',finger=['helado','galleta','croissant'].includes(a.item);
 for(const s of [-1,1]){
  const pose=seatedPose(a,s),{reach,lift,cycle,nod,together}=pose;
  const [hx,hy]=arm(g,api,s,x,y,pose);
  const px=x+s*15,py=y-18,raised=reach+lift;
  const tx=px+s*(lift*7.7-reach*9.8),ty=py-lift*11-reach*9;
  if(drink){
   if(a.item!=='limonada')steam(g,tx,ty-5,a.time+s*.24);
   g.save();g.translate(tx,ty);g.scale(-s,1);
   food(g,api,a.item,0,0,14,-nod*.27);g.restore();
  }else{
   const bites=Math.min(3,Math.floor((a.time+1.1)/5.8));
   // Leave the serving on its plate. Only a bite or a spoonful is lifted.
   if(a.item!=='helado'||raised<.04)food(g,api,a.item,px,py,14-bites);
   if(!finger){
    line(g,hx,hy,tx,ty,'#462335',1.9);
    line(g,hx,hy-.6,tx,ty-.6,'#ffebbe',.9);
    ellipse(g,tx,ty,2.2,1.1,'#fff3d2');
   }
   if(raised>=.04&&(a.item==='helado'||cycle<2.6||reach>0)){
    const size=a.item==='helado'?12:finger?8:6;
    if(finger&&a.item!=='helado'){
     rect(g,tx-2,ty-1,4,3,'#ac5326');rect(g,tx-1,ty-2,3,3,'#f8ad4f');rect(g,tx-1,ty-2,2,1,'#ffe094');
    }else food(g,api,a.item,tx,ty,size,-s*lift*.2);
   }
   if(cycle>2.6)for(let j=0;j<3;j++)rect(g,px-4+j*4,py+5+j%2,1,1,'#9e5f33');
  }
  if(together>1.28&&together<2.18){
   const u=(together-1.28)/.9;
   for(let j=0;j<3;j++){
    const angle=j*TAU/6;
    glint(g,x+s*(3+12*u*Math.sin(angle)),y-33-17*u*Math.cos(angle),2*(1-u));
   }
  }
 }
 if(a.shareAt!==undefined){
  const u=clamp((a.time-a.shareAt-1.2)/1.8,0,1);
  if(u>0&&u<1)piece(g,api,0,x,y-46-u*25,16*Math.sin(u*Math.PI));
 }
}
