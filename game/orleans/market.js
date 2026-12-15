import {TAU,dir,ellipse,glow,clamp,line} from './paint.js';
import {arm,body,profileSpace,shadow} from './gestures.js';
import {ease,glint,piece} from './promenade.js';

// The origin is the knot, so the same flowers fit both hands and the walk cycle.
export function bouquet(g,api,x,y,size,angle=0){
 const art=api.assetImage(dir+'bouquet.webp');
 if(!art)return;
 g.save();g.translate(x,y);g.rotate(angle);g.drawImage(art,-.487*size,-.756*size,size,size);g.restore();
}
export function carryFlowers(g,api,p,t){
 const side=p.dir==='left'?-1:1;
 const bob=p.moving?Math.sin(p.walkClock*12):Math.sin(t*2)*.4;
 const x={left:0,right:0,down:22,up:24}[p.dir];
 bouquet(g,api,x,-10+bob,p.dir==='up'?15:19,side*.28);
}
const mix=(a,b,f)=>a+(b-a)*f;
const scale=.77;
export function giftPose(t){
 const collect=ease((t-.35)/.98),step=ease((t-1.52)/1.94);
 const offer=ease((t-3.66)/1.56),take=ease((t-4.3)/1.06);
 const release=ease((t-5.65)/1.12),lift=ease((t-5.8)/1.15),settle=ease((t-7.32)/1.1);
 const leo=[649+16.5*step,503+29*step],itza=[706-5.5*offer,532];
 const x=663+step*13.9+offer*5.8+lift*2.65-settle*.4;
 const y=491+step*31-2.35*Math.sin(Math.PI*step)-offer*1.6-lift*2.5+settle*4.1;
 const angle=.06*offer-.40*lift+.17*settle+.05*Math.sin(2.4*t);
 const actors=[leo,itza].map(([px,py],i)=>{
  const side=i?1:-1,grip=i?take:collect-release;
  const contactX=x+side*.82;
  const hand=[mix(20,16-side*(contactX-px)/scale,grip),mix(36,46+(y-py)/scale,grip)];
  const stride=i?Math.sin(offer*TAU)*1.3:Math.sin(step*TAU*3)*1.5;
  const lean=i?take*.95+.5*lift:.84*collect+.51*offer-.88*release;
  const tilt=i?.07*take+.08*lift-.11*settle:.085*collect-.09*step+.05*offer;
  return {x:px,y:py,hand,elbow:[(i?18:16)+(hand[0]-20)*.42,35+(hand[1]-36)*.39],grip,
   lean,tilt,stride,drop:.3*Math.sin(t*2+i)-.55*Math.abs(stride),
   blink:i&&t>6.56&&t<7.48||(t+i*.91)%3.63<.17?1:0};
 });
 return {actors,x,y,angle};
}
function give(g,api,t){
 const {actors,x,y,angle}=giftPose(t);
 for(const [i,pose] of actors.entries()){
  const who=i?'itza':'leo';
  shadow(g,pose.x,pose.y,6.5,i?3:-4);
  profileSpace(g,pose.x,pose.y,i?1:-1,scale,()=>{
   body(g,api,who,pose);arm(g,api,who,pose);
  });
 }
 // At first the florist holds it. Both partners touch the ribbon before Leo lets go.
 bouquet(g,api,x,y,17.7,angle);
 for(const [i,p] of actors.entries())if(p.grip>.91){
  ellipse(g,x+(i?1:-1)*1.18,y+.42,.93,.7,i?'#f1b88f':'#dc9576');
 }
 const u=clamp((t-6.42)/2.25,0,1);
 if(u>0&&u<1){
  glow(g,682,502-u*8,6,.32*Math.sin(u*Math.PI));
  piece(g,api,0,682,502-u*8,6*Math.sin(u*Math.PI));
 }
}
export const wishTimes=[2.1,4.5],flightTime=1.18;
function wish(g,api,t){
 for(const [i,who] of ['leo','itza'].entries()){
  const s=i?1:-1,x=611+s*16,y=578;
  const dt=t-wishTimes[i];
  const wind=ease(dt+1)-ease(dt/.44),toss=ease((dt+.32)/.32)-ease((dt-.23)/.84);
  const pose={hand:[21+4*wind+7*toss,35-4*wind-11*toss],elbow:[17+3*toss,35-6*toss],
   lean:.92*toss+.3*Math.sin(t*2+i),drop:.4*Math.sin(t*2+i),tilt:.08*wind-.115*toss,
   blink:dt>-.85&&dt<-.29||(t+i*1.5)%4.16<.14?1:0};
  shadow(g,x,y,7,4*s);
  profileSpace(g,x,y,s,scale,()=>{body(g,api,who,pose);arm(g,api,who,pose);});
  const u=clamp(dt/flightTime,0,1),endX=611+s*9;
  if(dt>-.98&&u<1){
   const px=mix(x-s*((dt<0?pose.hand[0]:28)-16)*scale,endX,u);
   const py=mix(y+((dt<0?pose.hand[1]:24)-46)*scale,530,u)-4*u*(1-u)*27;
   glow(g,px,py,4,.37);
   ellipse(g,px,py,.5+.55*Math.abs(Math.cos(u*TAU*4)),1.1,'#aa5b2e');
   ellipse(g,px,py-.3,.4+.45*Math.abs(Math.cos(u*TAU*4)),.8,'#ffde6e');
   if(u>.38&&u<.53)glint(g,px,py,1);
  }
  const splash=(dt-flightTime)/flightTime;
  if(splash>0&&splash<1){
   g.save();g.globalAlpha=1-splash;
   for(const offset of [0,.22])if(splash>offset){
    const r=(splash-offset)*6;
    g.beginPath();g.ellipse(endX,530,r,r*.41,0,0,TAU);
    g.lineWidth=.4;g.strokeStyle='#ecffff';g.stroke();
   }
   for(let j=-3;j<=3;j++){
    const px=endX+splash*j*1.6,py=530-splash*(1-splash)*(18-j*j);
    line(g,px,py,px,py+.55,'#dbffff',.48);
   }
   g.restore();
  }
 }
}

// Zoom the live street, including the same time of day, stall, lamp, weather
// and petals. The actors, coins and water all use street coordinates.
export function market(g,api,street,a,clock,phase,weather){
 const t=a.time,flowers=a.id==='flowershop',push=ease(t/(flowers?5:2));
 const zoom=flowers?2.34+push*.81:2.42+push*.42;
 const w=480/zoom,h=270/zoom;
 const center=flowers?674+push*9:611,feet=flowers?532:578;
 const camera={x:center-w/2,y:feet-222/zoom};
 g.save();g.scale(zoom,zoom);
 street.draw(g,camera,w,h,clock,phase,weather,[{x:center,y:feet,paint:()=>flowers?give(g,api,t):wish(g,api,t)}]);
 g.restore();
}
