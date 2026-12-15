import {TAU,clamp,rect,line,ellipse,poly,atlas,raster} from './paint.js';
export const rideTimes={wheel:48,coaster:37,cups:27};
const lamps=['#ffd98b','#f3a6a2','#96e4cd','#ddbbf6'];
const paint=['#ce7667','#79adaa','#d8a963','#9f82a6','#91af80','#c784a3'];
// Bake the diffusion around each bulb once, then move it with the attraction.
const bulbs=new Map();
export function bulb(g,x,y,index,size=10){
 const color=lamps[index%lamps.length];
 if(!bulbs.has(color))bulbs.set(color,raster(24,24,ctx=>{
  const light=ctx.createRadialGradient(12,12,0,12,12,12);
  light.addColorStop(0,'#fff8da');light.addColorStop(.17,color);
  light.addColorStop(.42,color+'73');light.addColorStop(1,color+'00');
  ctx.fillStyle=light;ctx.fillRect(0,0,24,24);
 }));
 g.drawImage(bulbs.get(color),Math.round(x-size/2),Math.round(y-size/2),size,size);
}
// Riders are inserted between the upholstery and the near wall of a vehicle.
export function cabin(g,art,x,y,w,tilt,people){
 g.save();g.translate(x,y);g.rotate(tilt);
 atlas(g,art,0,3,2,-w/2,0,w,w);
 if(people){
  g.save();g.beginPath();g.rect(-.197*w,.417*w,.394*w,.313*w);g.clip();
  people(0,.805*w,w*.414);g.restore();
 }
 if(w>56)for(const s of [-1,1])bulb(g,s*w*.293,w*.492,0,w*.18);
 g.restore();
}
export function wheel(g,x,y,r,angle,night,passengers,art){
 const cy=y-r-r*.32,bulbs=night||r>65;
 const spoke=(i,k)=>[x+Math.sin(angle+i*TAU/12)*r*k,cy+Math.cos(angle+i*TAU/12)*r*k];
 ellipse(g,x,y+2,r*.74,r*.065,'#33213b66');
 for(const side of [-1,1]){
  const foot=x+side*r*.61;
  line(g,x,cy,foot,y,'#382136',r*.115);line(g,x,cy,foot,y,'#ad4645',r*.078);
  line(g,x,cy,foot,y,'#ffc174',r*.021);
  for(let j=1;j<6;j++)if(bulbs)bulb(g,x+(foot-x)*j/6,cy+(y-cy)*j/6,j,r*.09);
 }
 for(let i=0;i<12;i++){
  const a=spoke(i,1),b=spoke(i+1,1),A=spoke(i,.84),B=spoke(i+1,.84);
  line(g,x,cy,...a,'#582338',r*.045);line(g,x,cy,...a,'#fff1a9',r*.018);
  for(const [p,q] of [[a,B],[A,b],[A,B],[a,b]]){
   line(g,...p,...q,'#502137',r*.043);line(g,...p,...q,'#ec9858',r*.02);
  }
  if(bulbs)for(const k of [.48,.7,.84,1])bulb(g,...spoke(i,k),i+Math.floor(angle*26),r*.105);
 }
 for(const [k,c] of [[.24,'#3d1938'],[.213,'#ffc372'],[.19,'#932e43']])ellipse(g,x,cy,r*k,r*k,c);
 star(g,x,cy,r*.175,'#ffe59e');
 for(let i=11;i>=0;i--){
  const [cx,top]=spoke(i,1),w=r*(i===0&&passengers ? .47 : .387);
  if(art)cabin(g,art,cx,top-3,w,Math.sin(angle*7+i)*.043,i===0?passengers:null);
  else {rect(g,cx-w*.37,top,w*.74,w*.65,paint[i%6]);rect(g,cx-w*.28,top+1,w*.56,w*.31,'#f7d6a3');}
 }
}
const nodes=[[0,.78],[.12,.66],[.33,.08],[.41,.15],[.55,.84],[.64,.67],[.75,.38],[.86,.55],[1,.78],[.89,.94],[.55,.94],[.15,.90]];
export function trackPoint(t){
 t=((t%1)+1)%1*nodes.length;const k=Math.floor(t),u=t-k;
 const sample=(i,j)=>nodes[(i+nodes.length)%nodes.length][j];
 return [0,1].map(j=>{const a=sample(k-1,j),b=sample(k,j),c=sample(k+1,j),d=sample(k+2,j);
  return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);});
}
// Arc length, not spline parameter, determines the spacing between linked cars.
const lengths=[0];
for(let i=1;i<=480;i++){
 const a=trackPoint((i-1)/480),b=trackPoint(i/480);
 lengths.push(lengths.at(-1)+Math.hypot(a[0]-b[0],(a[1]-b[1])*.4));
}
export function behind(t,spacing){
 const total=lengths.at(-1),u=(t%1)*480,j=Math.floor(u);
 const wanted=(lengths[j]+(lengths[j+1]-lengths[j])*(u-j)-spacing+total)%total;
 let lo=0,hi=480;
 while(hi-lo>1){const k=(lo+hi)>>1;if(lengths[k]<wanted)lo=k;else hi=k;}
 return (lo+(wanted-lengths[lo])/(lengths[hi]-lengths[lo]))/480;
}
export function railCar(g,art,w,people,travel){
 const draw=()=>atlas(g,art,1,3,2,-w/2,-w*.9,w,w);
 draw();
 if(people){
  g.save();g.beginPath();g.rect(-w*.45,-w,w*.88,w*.58);g.clip();
  people(-.037*w,-.29*w,.68*w);g.restore();
 }
 if(w>75)for(const dx of [-.283,.212]){
  const x=w*dx,y=-w*.102;
  for(let i=0;i<6;i++){
   const a=i*TAU/6+travel;
   line(g,x,y,x+Math.cos(a)*w*.053,y+Math.sin(a)*w*.053,'#ffc281',2);
  }
  ellipse(g,x,y,w*.022,w*.022,'#fee7a1');
 }
}
export function coaster(g,x,y,w,h,t,night,passengers,art){
 const pt=a=>{const [px,py]=trackPoint(a);return [x+px*w,y+(py-1)*h];};
 const k=w/383;
 ellipse(g,x+w*.5,y+3,w*.49,6*k,'#391e3860');
 for(let i=0;i<=24;i++){
  const [a,b]=pt(i/36);
  line(g,a,b,a,y+2,'#48243a',4*k);line(g,a+1,b,a+1,y+2,'#c27754',1.7*k);
  if(i>0){
   const [p,q]=pt((i-1)/36);
   line(g,p,y-1,a,b,'#63324a',2*k);line(g,p,q,a,y-1,'#b46646',2*k);
  }
 }
 for(const [dy,weight,c] of [[6,4,'#4b2437'],[5,2,'#de8b52'],[0,5,'#391935'],[-1,2,'#ffe8a9']]){
  g.beginPath();
  for(let i=0;i<=180;i++){const [a,b]=pt(i/180);g.lineTo(a,b+dy*k);}
  g.strokeStyle=c;g.lineWidth=weight*k;g.stroke();
 }
 for(let i=0;i<94;i++){
  const [a,b]=pt(i/94);
  line(g,a,b+1,a,b+5*k,'#673146',2*k);
  if(night||passengers)bulb(g,a,b+5*k,i+Math.floor(t*80),k*(i%3?6:11));
 }
 for(let i=2;i>=0;i--){
  const s=behind(t,i*.111),[a,b]=pt(s),[ax,ay]=pt(s+.001);
  g.save();g.translate(a,b+1*k);
  const direction=ax>=a?1:-1;
  g.rotate(Math.atan2((ay-b)*direction,Math.max(.25*k,Math.abs(ax-a))));
  g.scale(direction,1);
  if(art)railCar(g,art,41*k,i===0?passengers:null,t*TAU*17);
  else rect(g,-4,-4,8,4,paint[i]);
  g.restore();
 }
}
export function cups(g,x,y,r,t,night){
 ellipse(g,x,y+2,r+3,r*.36+4,'#80555f');ellipse(g,x,y,r+2,r*.37,'#deb39e');
 for(let i=0;i<6;i++){
  const a=t+i*TAU/6;
  ellipse(g,x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.22-3,r*.23,r*.14,paint[i]);
 }
}
// Ease the chain lift and brakes separately from the quick descents.
const smooth=u=>u*u*(3-2*u);
const coast=[[0,0],[.15,.1],[.33,.178],[.38,.209],[.455,.35],[.563,.45],[.63,.526],[.714,.677],[.87,.881],[1,1]];
export function rideProgress(id,elapsed){
 const p=clamp((elapsed-1.6)/(rideTimes[id]-3.2),0,1);
 if(id==='wheel')return p<.46?smooth(p/.46)*.5:p<.55?.5:.5+smooth((p-.55)/.45)*.5;
 if(id!=='coaster')return smooth(p);
 const i=coast.findIndex(([t])=>t>=p);
 if(i<1)return 0;
 const [start,x]=coast[i-1],[end,y]=coast[i];
 const slope=j=>j===0||j===coast.length-1?0:
   (coast[j+1][1]-coast[j-1][1])/(coast[j+1][0]-coast[j-1][0]);
 const u=(p-start)/(end-start);
 return x+(y-x)*smooth(u)+(end-start)*u*(1-u)*((1-u)*slope(i-1)-u*slope(i));
}
export function targets(time){
 return Array.from({length:7},(_,i)=>{const phase=time*(.6+i*.045)+i*1.81;return {i,x:76+i*53+Math.sin(phase)*15,y:98+(i%3)*29+Math.cos(phase*1.4)*12,bonus:i===6};});
}
export function star(g,x,y,r,c){const p=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,l=i%2?r*.45:r;return [x+Math.cos(a)*l,y+Math.sin(a)*l];});poly(g,p,c);}
export const bottles=[{x:129,y:156,value:1},{x:192,y:121,value:2},{x:252,y:156,value:1},{x:310,y:121,value:3},{x:366,y:156,value:2}];
export function ringEnd(aim,power){return {x:90+aim*300,y:189-power*84};}
export function ringScore(p){return bottles.find(b=>Math.hypot((b.x-p.x)*.75,b.y-p.y)<12)?.value||0;}
