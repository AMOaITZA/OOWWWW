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
export function wheel(g,x,y,r,angle,night,passengers,art){
 const cx=x,cy=y-r-8;
 ellipse(g,cx,y+2,r*.64,5,'#29354344');
 const spoke=(i,radius)=>[cx+Math.sin(angle+i*TAU/12)*radius,cy+Math.cos(angle+i*TAU/12)*radius];
 for(const s of [-1,1]){
  poly(g,[[cx-2,cy],[cx+2,cy],[cx+s*r*.48+3,y],[cx+s*r*.48-3,y]],'#4c6970');
  line(g,cx,cy,cx+s*r*.48,y,'#cfac84',1);
 }
 for(let i=0;i<12;i++){
  const a=spoke(i,r),b=spoke(i+1,r),a2=spoke(i,r*.88),b2=spoke(i+1,r*.88);
  for(const [p,q,c,w] of [[a,b,'#674e5b',3],[a2,b2,'#bd9280',2],[a,b2,'#b47f6d',1],[[cx,cy],a,'#80696a',2],[a2,b,'#eed2a4',1]])line(g,...p,...q,c,w);
  if(night){
   const step=i+Math.floor(angle*15);
   bulb(g,...a,step,Math.min(15,r*.22));
   bulb(g,(a[0]+b[0])/2,(a[1]+b[1])/2,step+1,Math.min(10,r*.15));
   if(r>35)for(const k of [.37,.65])bulb(g,cx+(a[0]-cx)*k,cy+(a[1]-cy)*k,step+2,7);
  }
 }
 ellipse(g,cx,cy,5,5,'#795451');ellipse(g,cx,cy,3,3,'#edc176');
 for(let i=0;i<12;i++){
  const [a,b]=spoke(i,r),w=Math.max(9,r*.27);
  if(art){
   const h=w*1.20;atlas(g,art,0,4,2,a-w*.63,b-1,w*1.26,h);
   if(i===0&&passengers){g.save();g.beginPath();g.rect(a-w*.27,b+h*.33,w*.54,h*.38);g.clip();passengers(a,b+h*.78,w*1.2);g.restore();}
   continue;
  }
  line(g,a,b,a-w*.43,b+4,'#403f4a');line(g,a,b,a+w*.43,b+4,'#403f4a');
  rect(g,a-w/2,b+4,w,2,paint[i%6]);rect(g,a-w*.43,b+6,w*.86,w*.56,'#e9c397');
  rect(g,a-w*.32,b+6,w*.64,w*.31,'#546a72');
  if(i===0&&passengers)passengers(a,b+9,w);
  rect(g,a-w*.43,b+6+w*.31,w*.86,3,paint[i%6]);
 }
 rect(g,x-r*.54,y+3,r*1.08,3,'#946d51');for(let j=-2;j<=2;j++)rect(g,x+j*r*.22,y-2,1,6,'#785b49');
}
const nodes=[[0,.78],[.12,.66],[.33,.08],[.41,.15],[.55,.84],[.64,.67],[.75,.38],[.86,.55],[1,.78],[.89,.94],[.55,.94],[.15,.90]];
export function trackPoint(t){
 t=((t%1)+1)%1*nodes.length;const k=Math.floor(t),u=t-k;
 const sample=(i,j)=>nodes[(i+nodes.length)%nodes.length][j];
 return [0,1].map(j=>{const a=sample(k-1,j),b=sample(k,j),c=sample(k+1,j),d=sample(k+2,j);
  return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);});
}
export function coaster(g,x,y,w,h,t,night,passengers,art){
 const pt=a=>{const [px,py]=trackPoint(a);return [x+px*w,y+(py-1)*h];};
 for(let i=0;i<=24;i++){
  const [a,b]=pt(i/36);line(g,a,b,a,y+2,'#897066',2);
  if(i>0){const [p,q]=pt((i-1)/36);line(g,p,y-1,a,b,'#ae8a71');line(g,p,q,a,y-1,'#8c7266');}
 }
 g.beginPath();for(let n=0;n<=160;n++){const [a,b]=pt(n/160);if(n===0)g.moveTo(a,b);else g.lineTo(a,b);}g.strokeStyle='#5e4449';g.lineWidth=4;g.stroke();g.strokeStyle='#d7a479';g.lineWidth=1;g.stroke();
 for(let i=0;i<44;i++){
  const [a,b]=pt(i/44);
  if(night&&w>100)bulb(g,a,b+2,i+Math.floor(t*60),i%3?6:10);
  else rect(g,a,b+2,1,2,night?lamps[i%4]:'#545256');
 }
 for(let i=2;i>=0;i--){
  const pos=t-i*.014,[a,b]=pt(pos),[ax,ay]=pt(pos+.001);
  g.save();g.translate(a,b);const facing=ax>=a?1:-1;g.rotate(Math.atan2((ay-b)*facing,(ax-a)*facing));g.scale(facing,1);const scale=w/225;g.scale(scale,scale);
  ellipse(g,-4,-1,2,2,'#303034');ellipse(g,4,-1,2,2,'#303034');
  if(!i&&passengers)passengers(0,-4,15);
  if(art){atlas(g,art,1,4,2,-11,-15,22,16);g.restore();continue;}
  poly(g,[[-7,-7],[8,-8],[6,-2],[-5,-2]],paint[i]);line(g,-5,-6,6,-6,'#f4c780');g.restore();
 }
}
export function cups(g,x,y,r,t,night,design=0,speed=1,passengers,art){
 ellipse(g,x,y+2,r+3,r*.36+4,'#80555f');ellipse(g,x,y,r+2,r*.37,'#deb39e');ellipse(g,x,y-2,r-2,r*.33,'#94b4aa');
 for(let i=0;i<28;i++){
  const px=x+Math.cos(i/28*TAU)*(r+1),py=y+Math.sin(i/28*TAU)*r*.37;
  if(night)bulb(g,px,py,i+Math.floor(t*2),r>80?14:9);
  else ellipse(g,px,py,1,1,'#eed6bd');
 }
 const pots=Array.from({length:6},(_,i)=>({i,a:t+i*TAU/6})).sort((p,q)=>Math.sin(p.a)-Math.sin(q.a));
 for(const {i,a} of pots){
  const px=x+Math.cos(a)*r*.68,py=y+Math.sin(a)*r*.24-3,sw=r*.22,s=Math.sin(t*speed*2.8+i);
  if(art){
   const designId=[2,7,3,6][(design+i)%4];
   if(i===0&&passengers)passengers(px,py-4,sw*1.55);
   g.save();g.translate(px,py+sw*.42);g.scale(s<0?-1:1,1);
   const w=sw*(1.85+.28*Math.abs(s));atlas(g,art,designId,4,2,-w/2,-sw*1.20,w,sw*1.2);
   g.restore();continue;
  }
  ellipse(g,px+sw*.88*s,py-4,sw*.35,sw*.35,'#b98177');ellipse(g,px+sw*.88*s,py-4,sw*.20,sw*.18,'#d2b198');
  ellipse(g,px,py-4,sw,sw*.43,'#f7e0be');ellipse(g,px,py-4,sw*.8,sw*.25,'#736278');
  if(i===0&&passengers)passengers(px,py-3,sw*1.6);
  poly(g,[[px-sw,py-4],[px+sw,py-4],[px+sw*.68,py+sw*.46],[px-sw*.65,py+sw*.46]],paint[(design+i)%6]);
  ellipse(g,px+s*sw*.45,py,2,1.7,'#ffdeb0');
 }
}
export function rideProgress(id,elapsed){const duration=rideTimes[id],p=clamp((elapsed-3)/(duration-6),0,1);
 if(id==='wheel')return p<.46?p/.46*.5:p<.55?.5:.5+(p-.55)/.45*.5;
 if(id==='coaster')return p-Math.sin(p*TAU)*.085+Math.sin(p*TAU*2)*.029;
 return p*p*(3-2*p);
}
export const targetColors=['#f1bc68','#e18891','#94c8bd','#c4a2da'];
export function targets(time){
 return Array.from({length:7},(_,i)=>{const phase=time*(.6+i*.045)+i*1.81;return {i,x:76+i*53+Math.sin(phase)*15,y:98+(i%3)*29+Math.cos(phase*1.4)*12,bonus:i===6};});
}
export function star(g,x,y,r,c){const p=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,l=i%2?r*.45:r;return [x+Math.cos(a)*l,y+Math.sin(a)*l];});poly(g,p,c);}
export const bottles=[{x:129,y:160,value:1},{x:192,y:135,value:2},{x:252,y:156,value:1},{x:310,y:121,value:3},{x:366,y:151,value:2}];
export function ringEnd(aim,power){return {x:90+aim*300,y:189-power*84};}
export function ringScore(p){return bottles.find(b=>Math.hypot((b.x-p.x)*.75,b.y-p.y)<12)?.value||0;}
