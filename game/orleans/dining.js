import {atlas,clamp,dir,ellipse,line,rect,TAU} from './paint.js';
import {arm,body,profileSpace,shadow} from './gestures.js';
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
const pulse=(t,start,up,end,down)=>ease((t-start)/up)-ease((t-end)/down);
export function mealPose(time,shareAt,s){
 // Each diner has time to set the utensil down while the other tastes.
 const t=Math.max(0,time-1.4-(s===1?2.65:0)),cycle=t%7.2;
 const together=time-(shareAt??-20);
 const reach=pulse(together,.08,1.27,1.85,1.53);
 const lift=pulse(cycle,.82,1.23,2.78,1.25)*(1-reach);
 const nod=pulse(cycle,1.48,.67,2.6,.93)*(1-reach);
 const pick=pulse(cycle,.12,.58,3.85,.62)*(1-reach);
 const chew=pulse(cycle,2.4,.3,3.81,.46)*(1-reach);
 return {reach,lift,nod,pick,chew,cycle,together,bites:Math.floor((t+4.7)/7.2)};
}
export const seatScale=1.76,seatOffset=42;
export function seatedPose(a,s){
 const p=mealPose(a.time,a.shareAt,s);
 const {lift,nod,reach,cycle,pick,together}=p;
 const drink=a.kind==='drink',offer=!drink&&s<0,accept=!drink&&s>0;
 const mouth=accept?reach:0;
 const chew=drink?0:p.chew*Math.sin(cycle*13)*.36+mouth*Math.sin(together*13)*.2;
 const settle=ease((a.time-1.03)/.37);
 const lean=(offer?3.5:accept?4.1:2.6)*reach+1.4*nod+.5*pick;
 const drop=.35*Math.sin(a.time*2+s)+nod*.65+.9*mouth;
 const tilt=.033*Math.sin(a.time*1.8+s)+.09*nod+.13*mouth;
 const blink=cycle>2.16&&cycle<2.56||cycle>5.15&&cycle<5.3||mouth>.96?1:0;
 const bow=Math.sin(lift*Math.PI);
 const cone=a.item==='helado',finger=['galleta','croissant','beignets','palomitas'].includes(a.item);
 // Finger food and cups need a much closer grip than a spoon. Derive the
 // wrist from the contact point throughout the lift, including the arc.
 const raisedX=s*(lift*(s<0?7.4:5.2)+bow*1.4);
 const raisedY=-18-lift*(drink?8.6:10.2)-3.2*bow;
 const tx=raisedX-s*reach*(offer?25:accept?0:9.5);
 const ty=raisedY-reach*(offer?8.2:accept?0:10);
 const contact=pick*(drink||cone||finger?1:0);
 const grip=drink?4.9:cone?2.3:2.7;
 const hand=[22+4*pick-3.3*lift+bow*1.2+(accept?0:9)*reach,
  33-2.7*pick-4.8*lift-bow*2-(accept?0:7.2)*reach];
 hand[0]+=contact*(16+(seatOffset-15-s*tx-grip)/seatScale-lean-hand[0]);
 hand[1]+=contact*(46+(ty-12+(cone?4.2:1.65))/seatScale-hand[1]);
 const elbow=[15.5+2.2*pick+1.3*lift+(accept?0:5.6)*reach,35-2*pick-2*lift-(accept?0:5.5)*reach];
 return {...p,lean,drop,tilt,chew,foot:8+4*settle,blink,elbow,hand,offer,accept,tx,ty,raisedX,raisedY,finger,cone};
}
export function sit(g,api,a,x,y){
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const pose=seatedPose(a,s),cx=x+s*seatOffset;
  shadow(g,cx-s*5,y+15,17,5*s);
  profileSpace(g,cx,y+pose.foot,s,seatScale,()=>body(g,api,who,pose,true));
 }
}
function spoon(g,hx,hy,tx,ty){
 const length=Math.hypot(tx-hx,ty-hy);
 if(length<2)return;
 const u=(tx-hx)/length,v=(ty-hy)/length;
 line(g,hx+u*1.5,hy+v*1.5,tx,ty,'#57384a',1.8);
 line(g,hx+u*1.5,hy+v*1.5-.45,tx,ty-.45,'#ffebc9',.85);
 ellipse(g,tx,ty,2.1,1.15,'#704355');ellipse(g,tx,ty-.6,2,1,'#ffe9cc');
}
export function dining(g,api,a,x,y){
 const drink=a.kind==='drink';
 for(const [who,s] of [['leo',-1],['itza',1]]){
  const pose=seatedPose(a,s),{reach,lift,cycle,nod,together,lean,hand,elbow,foot,bites,offer,accept,finger,cone}=pose;
  const px=x+s*15,py=y-18,raised=lift+reach*(accept?0:1);
  const hx=x+s*(seatOffset-(hand[0]-16+lean)*seatScale),hy=y+foot+(hand[1]-46)*seatScale;
  const [ex,ey]=elbow;
  const tx=px+pose.tx,ty=y+pose.ty;
  if(!drink&&!cone){
   food(g,api,a.item,px,py,14-Math.min(3,bites));
   if(bites)for(let j=0;j<3;j++)rect(g,px-4+j*4,py+5+j%2,1,1,'#9e5f33');
  }
  profileSpace(g,x+s*seatOffset,y+foot,s,seatScale,()=>arm(g,api,who,{
   ...pose,hand:[hand[0]+lean,hand[1]],elbow:[ex+lean*.8,ey]
  }));
  if(cone&&offer&&reach>0)food(g,api,a.item,px+pose.raisedX,y+pose.raisedY+2,13,-s*nod*.21);
  if(drink||(cone&&(!offer||reach===0))){
   if(drink&&a.item!=='limonada')steam(g,tx,ty-5,a.time+s*.24);
   g.save();g.translate(tx,ty);g.scale(-s,1);
   food(g,api,a.item,0,cone?2:0,cone?13:14,cone?nod*.21:-nod*.36);g.restore();
  }else{
   if((offer&&reach>0)||!finger){
    const contact=pose.pick+reach*(offer?1:0);
    spoon(g,hx,hy,tx+s*9*(1-contact),ty+4*(1-contact));
   }
   if(raised>.025&&(offer&&reach>0?together<1.64:cycle<2.38)){
    const pastel=a.item==='pastel';
    rect(g,tx-2,ty-2,4,2,cone?'#edbc8d':pastel?'#ea827c':'#ce7438');
    rect(g,tx-2,ty-2,3,1,cone?'#fff8df':pastel?'#ffe5db':'#ffcb76');
    rect(g,tx-1,ty-3,2,1,pastel?'#fff6e4':'#ffe5a2');
   }
  }
  if(together>1.36&&together<2.2){
   const u=(together-1.36)/.84;
   for(let j=0;j<3;j++){
    const angle=j*TAU/6;
    glint(g,x+s*(3+12*u*Math.sin(angle)),y-33-17*u*Math.cos(angle),2*(1-u));
   }
  }
 }
 if(a.shareAt!==undefined){
  const u=clamp((a.time-a.shareAt-1.33)/1.8,0,1);
  if(u>0&&u<1)piece(g,api,0,x,y-46-u*25,16*Math.sin(u*Math.PI));
 }
}
