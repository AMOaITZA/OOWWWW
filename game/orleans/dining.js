import {atlas,clamp,dir,ellipse,line,rect,TAU} from './paint.js';
import {kits,wearingKit} from './sportswear.js';
import {getChoice} from '../wardrobe.js';
import {products} from './city.js';
import {ease,glint,piece} from './promenade.js';

function bistro(g,api,i,x,y,w,h){
 atlas(g,api.assetImage(dir+'bistro.webp'),i,3,2,x-w/2,y-h/2,w,h);
}
export function chairs(g,api,x,y){
 ellipse(g,x,y+10,55,7,'#41253a50');
 for(const s of [-1,1]){
  g.save();g.translate(x+s*39,y-10);g.scale(-s,1);
  bistro(g,api,1,0,0,41,47);g.restore();
 }
}
export function table(g,api,x,y){
 ellipse(g,x,y+11,15,3,'#55303977');
 bistro(g,api,0,x-2,y-6,78,47);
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
 const t=a.time,k=ease((t-.23)/1.65),x=195+46*k,y=ledge-2-9*Math.sin(k*Math.PI);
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
export function sit(g,api,actor,a,x,y){
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const {reach,nod,cycle}=mealPose(a.time,a.shareAt,s);
  const cx=x+s*39;
  const facing=s<0?'right':'left';
  const blink=cycle>2.43&&cycle<2.74||cycle<.12?1:0;
  const person=()=>actor(g,api,who,0,11,facing,blink,1.42,'eat');
  g.save();g.translate(cx,y);
  // The lower body remains planted on the seat. Mask the original resting
  // hand so the articulated sleeve can pivot up from the same shoulder.
  g.save();g.beginPath();g.rect(-28,-3,56,24);g.clip();person();g.restore();
  g.translate(-s*reach*3,-4);g.rotate(-s*(reach*.104+nod*.052));g.translate(0,4);
  g.beginPath();g.rect(-28,-60,56,49);
  if(s===-1)g.rect(-28,-11,33,9);else g.rect(-5,-11,33,9);
  g.clip();person();
  g.restore();
 }
}
const sleeves={
 leo:{principal:['#681b22','#ad3032','#ffd5ad'],adidas:['#501d39','#963e60','#ffdfd4'],alternativo:['#565333','#978458','#bdb58c'],boda:['#272331','#514251','#fff6e5']},
 itza:{principal:['#171724','#272333','#56405a'],alternativo:['#171724','#302735','#50424e'],hombros:['#151521','#272333','#574963'],boda:['#ce9685','#fff5e7','#fffce3']}
};
function arm(g,api,s,x,y,hx,hy,u,lift){
 const who=s<0?'leo':'itza',fits=api.getOutfits(),look=getChoice(fits,who);
 const kit=wearingKit(fits[who],who);
 const [shadow,cloth,trim]=kit?kits[kit].slice(1):sleeves[who][look]||sleeves[who].principal;
 // Work at the same pixel scale as the 32 × 48 seated body.
 g.save();g.translate(x,y);g.scale(-s*1.42,1.42);
 const shoulder=[-(who==='leo'?30:27)+4*u,-10],hand=[(hx-x)/(-s*1.42),(hy-y)/1.42];
 const elbow=[-25+6*u+lift,-4-5*u-2*lift],wrist=[hand[0]-2,hand[1]+1];
 const segment=(a,b,r,c)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)));
  for(let j=0;j<=steps;j++){
   const px=Math.round(a[0]+dx*j/steps),py=Math.round(a[1]+dy*j/steps);
   rect(g,px-r,py,2*r+1,1,c);
   for(let k=1;k<=r;k++){
    const half=k===r?r-1:r;
    rect(g,px-half,py+k,half*2+1,1,c);rect(g,px-half,py-k,half*2+1,1,c);
   }
  }
 };
 for(const [r,tint] of [[3,'#1b121f'],[2,shadow],[1,cloth]]){
  segment(shoulder,elbow,r,tint);segment(elbow,wrist,r,tint);
 }
 segment(shoulder,elbow,0,trim);segment(elbow,wrist,0,trim);
 const [px,py]=hand.map(Math.round);
 rect(g,px-2,py-1,5,3,'#38172a');rect(g,px-1,py-2,3,5,'#38172a');
 rect(g,px-1,py-1,3,3,'#bf795a');rect(g,px,py-1,2,1,'#edaf89');
 g.restore();
}
export function dining(g,api,a,x,y){
 const drink=a.kind==='drink',sweet=['helado','galleta','croissant'].includes(a.item);
 for(const s of [-1,1]){
  const {reach,lift,cycle,nod,together}=mealPose(a.time,a.shareAt,s);
  const px=x+s*15,py=y-18;
  const hx=x+s*(22+6*lift-10*reach),hy=y-14-lift*5-reach*10;
  const tx=x+s*(15+8*lift-9.6*reach),ty=py-4*lift-10*reach;
  arm(g,api,s,x,y,hx,hy,reach,lift);
  if(drink){
   if(a.item!=='limonada')steam(g,tx,ty-6,a.time+s*.24);
   g.save();g.translate(tx,ty);g.scale(-s,1);
   food(g,api,a.item,0,0,16,-nod*.24);g.restore();
  }else{
   const bites=Math.min(3,Math.floor((a.time+1.1)/5.8));
   const taking=cycle>1.17&&cycle<2.68;
   const dx=sweet?tx:tx+s*nod,dy=ty-nod;
   if(!sweet||reach+lift<.05)food(g,api,a.item,px,py,16-bites);
   if(!sweet){
    line(g,hx,hy,dx,dy,'#462335',2.4);
    line(g,hx,hy-1,dx,dy-1,'#fff2cb',1.1);
    ellipse(g,dx,dy-1,2,1,'#fff8ee');
   }
   if(sweet?lift+reach>=.05:taking||reach>0)food(g,api,a.item,dx,dy,sweet?14-bites:7,-s*lift*.24);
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
