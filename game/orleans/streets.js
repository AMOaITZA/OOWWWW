import {width,height,avenues,streets,buildings,elevations,stops,booths,tramSign,at} from './city.js';
import {raster,rng,clamp,rect,ellipse,line,poly,glow,atlas,dir,TAU,label,lamp,bench} from './paint.js';
import {quartet} from './promenade.js';
import {porcelain} from './ride-shots.js';
import {wheel,coaster,cups,bulb} from './fair.js';
const cobbles=['#b9a492','#bca999','#c4ad98','#b9a293','#ccb8a0','#bfa994'];
function ground(g,tiles){
 const random=rng(420);rect(g,0,0,width,height,'#c5b495');
 const road=(x,y)=>avenues.some(a=>Math.abs(a-x)<28)||streets.some(a=>Math.abs(a-y)<24);
 if(!tiles)for(let y=0;y<height;y+=4)for(let x=-8;x<width;x+=10){
  const a=x+(y%8?5:0),i=Math.floor(random()*6);rect(g,a,y,9,3,road(a,y)?cobbles[i]:['#c0b197','#c4b69a','#c9bb9e','#cdbda3','#c7b89d','#c5b79d'][i]);
 }
 if(tiles){
  const patterns=Array.from({length:4},(_,i)=>g.createPattern(raster(80,80,ctx=>atlas(ctx,tiles,i,2,2,0,0,80,80)),'repeat'));
  g.fillStyle=patterns[1];g.fillRect(0,0,width,height);
  g.fillStyle=patterns[0];for(const x of avenues)g.fillRect(x-27,0,54,height);
  for(const y of streets)g.fillRect(0,y-23,width,46);
  for(const [x,y,w,h] of [[69,746,233,70],[370,540,151,96],[662,338,219,59],[77,62,494,212],[703,742,162,61],[989,530,152,92],[385,81,193,58],[380,564,110,55]]){
   g.beginPath();g.roundRect(x,y,w,h,12);
   g.strokeStyle='#77563e80';g.lineWidth=8;g.stroke();
   g.strokeStyle='#dfbf91';g.lineWidth=5;g.stroke();g.fillStyle=patterns[2];g.fill();
   for(let j=9;j<w-8;j+=10){
    rect(g,x+j,y+h,1,3,'#81583d99');rect(g,x+j,y-2,1,2,'#68483977');
    if(h<100){
     ellipse(g,x+j,y+4,6,3,'#405436');ellipse(g,x+j-1,y+3,6,2,'#708041');
     rect(g,x+j-3,y+2,3,2,j%3?'#efad97':'#ffe0a1');
    }
   }
  }
  for(const [x,y,w,h] of [[595,741,100,84],[868,531,111,57],[579,520,63,54],[292,222,113,57]]){
   g.beginPath();g.roundRect(x,y,w,h,13);g.fillStyle=patterns[3];g.fill();
   g.strokeStyle='#e0bd8d';g.lineWidth=2;g.stroke();
  }
  g.save();g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(137,261);g.bezierCurveTo(192,263,208,255,242,207);
  g.bezierCurveTo(281,157,407,163,457,228);g.quadraticCurveTo(488,265,553,253);
  g.moveTo(350,279);g.lineTo(350,176);
  g.moveTo(207,246);g.quadraticCurveTo(357,262,484,249);
  for(const {x} of booths){g.moveTo(x,227);g.lineTo(x,276);}
  g.lineWidth=27;g.strokeStyle='#af936c';g.stroke();
  g.lineWidth=23;g.strokeStyle=patterns[0];g.stroke();g.restore();
 }
 // Interrupted stone curbs leave intersections open for walkers and the tram.
 for(const x of avenues)for(const s of [-28,27])for(let y=0;y<height;y+=7){
  if(streets.some(v=>Math.abs(v-y-3)<26))continue;
  rect(g,x+s,y,2,6,'#80685484');rect(g,x+s,y,1,5,'#ead5b77a');
 }
 for(const y of streets)for(const s of [-24,23])for(let x=0;x<width;x+=8){
  if(avenues.some(v=>Math.abs(v-x-4)<30))continue;
  rect(g,x,y+s,7,2,'#80685484');rect(g,x,y+s,6,1,'#ead5b77a');
 }
 for(const y of [302,308]){rect(g,30,y,1190,1,'#726d69');rect(g,30,y+1,1190,1,'#e8cbb0');}
 for(let x=32;x<1220;x+=12)line(g,x,303,x+1,307,'#867b6e');
 for(const [cx,cy,r] of [[610,542,47],[911,559,45],[645,793,42]]){
  ellipse(g,cx,cy,r+3,r*.58+2,'#a99783');ellipse(g,cx,cy,r,r*.58,'#dfcaa9');
  for(let j=0;j<22;j++){const a=j/22*TAU;ellipse(g,cx+Math.cos(a)*(r-3),cy+Math.sin(a)*(r*.58-2),2,1,'#a98d7e');}
 }
 for(let i=0;i<210;i++){const x=random()*1200,y=random()*866;if(road(x,y))continue;rect(g,x,y,2,1,'#a79f80');}
 rect(g,1230,0,50,height,'#518e92');rect(g,1225,0,5,height,'#8f7860');
 for(let y=0;y<height;y+=17){rect(g,1224,y,7,6,'#a59479');rect(g,1224,y,7,1,'#e3c49a');}
}
// Leave room for the crowns and clear sight lines along the portico and market.
export const plantings=[
 [49,649],[391,614],[648,451],[887,646],[1173,545],[1155,362],
 [48,436],[64,800],[45,125],[1160,164],[670,190],[350,415],[907,406],[360,96],
 [408,795],[546,793],[742,789],[859,781],[1060,595],[789,382],[1103,724],[1190,830]
];
const lightposts=[[58,808],[609,801],[674,726],[364,512],[625,504],[653,321],[934,490],[901,359],[1168,691],[1205,641],[1195,808],[345,350],[73,275],[634,278],[467,495],[799,690],[197,498],[857,585],[634,765],[689,803]];
const trees=['roble','cerezo','jacaranda'];
const riverAnchors=[['bench',1204,776],['bench',1189,590],['bench',785,786],['bench',488,796]];
// Window centers are measured on each facade, before scaling to street size.
const windows=[
 [[.27,.41],[.51,.41],[.73,.41],[.31,.74],[.68,.74]],
 [[.26,.42],[.53,.40],[.78,.42],[.32,.75],[.65,.75]],
 [[.28,.36],[.49,.36],[.71,.36],[.27,.73],[.73,.73]],
 [[.34,.41],[.65,.41],[.33,.73],[.67,.73]],
 [[.35,.41],[.54,.41],[.71,.41],[.33,.71],[.61,.71]],
 [[.32,.36],[.53,.36],[.73,.36],[.29,.75],[.71,.75]],
 [[.28,.46],[.47,.46],[.66,.46],[.29,.77],[.67,.77]],
 [[.32,.37],[.55,.37],[.75,.37],[.32,.76],[.75,.76]]
];
function litFacade(g,b,t){
 for(const [i,[u,v]] of windows[b.art].entries()){
  const x=b.x+u*b.w,y=b.y-(1-v)*b.h;
  const intensity=.39+.09*Math.sin(t*.7+i+b.x);
  glow(g,x,y,b.w*.095,intensity);
  for(const side of [-1,1])for(const row of [-1,0,1]){
   rect(g,x+side*2-1,y+row*4-2,3,3,row===1?'#ffd47e8c':'#ffe892c7');
  }
 }
 glow(g,b.x+b.w*.5,b.y-9,24,.26);
}
const night=p=>p==='night'||p==='dusk';
function fountainWater(g,t,lit){
 // Three spillways, each terminating at the next real bowl in street-atlas.
 for(const [top,bottom,radius] of [[506,511,1.4],[512,521,4.3],[522,532,7.2]]){
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const f=(t*(1.4+j*.095)+j*.27+side*.15+1)%1;
   const x=611+side*(radius+f*1.4-j*.85),y=top+(bottom-top)*f*f;
   line(g,x,y,x+side*.12,y+.4+1.25*f,j===1?'#defffee0':'#a4f8ff8e',.46);
   if(j===0)ellipse(g,x,bottom,1+f*2,.34,'#ccffff8f');
  }
 }
 for(let j=0;j<6;j++){
  const a=j*2.4+t*.29;
  ellipse(g,611+Math.cos(a)*(10+j*.6),529+Math.sin(a)*3.6,.75,.35,j%2?'#ffbabc':'#ffe6ca');
 }
 if(lit)glow(g,611,515,17,.22);
}
export function streetRenderer(api){
 const img=api.assetImage,floor=raster(width,height,g=>ground(g,img(dir+'pavement.png')));
 const props=img(dir+'street-atlas.png'),extras=img(dir+'facades-market.png');
 const rides=img(dir+'ride-vehicles.png'),cars=img(dir+'carriages.webp');
 const facades=img(dir+'facades.png'),folk=img(dir+'people.png');
 const town=elevations.map(b=>({x:b.x+b.w/2,y:b.y,r:Math.max(b.w,b.h),w:b.w,h:b.h,paint(g,t,phase){
  ellipse(g,b.x+b.w*.52,b.y-2,b.w*.52,8,'#59435742');
  atlas(g,b.art>=4?extras:facades,b.art%4,2,2,b.x,b.y-b.h,b.w,b.h);
  const mid=b.x+b.w/2;
  if(!night(phase)){
   const shine=(t*.26+mid)%5;
   windows[b.art].forEach(([u,v],j)=>{
    if(Math.abs(shine-j)>.3)return;
    const x=b.x+b.w*u+(shine-j)*16,y=b.y-(1-v)*b.h;
    line(g,x-2,y+4,x+3,y-4,'#fff3c594',1.5);glow(g,x,y,12,.34);
   });
  }
  // Brass-trimmed enamel plate at the entrance.
  g.save();g.translate(0,-Math.floor(b.h*.337));
  g.font='bold 7px Georgia,serif';
  const half=Math.ceil(g.measureText(b.name).width/2)+7;
  rect(g,mid-half,b.y-6,half*2,11,'#3b232c91');
  rect(g,mid-half,b.y-8,half*2,11,'#eabd7c');
  rect(g,mid-half+1,b.y-7,half*2-2,9,'#352737');
  for(const sign of [-1,1])ellipse(g,mid+sign*(half-3),b.y-3,1,1,'#ffd18c');
  label(g,b.name,mid,b.y,7);g.restore();
 }}));
 function draw(g,camera,w,h,t,phase,weather,actors){
  const {x:cx,y:cy}=camera,lit=night(phase);
  g.drawImage(floor,cx,cy,w,h,0,0,w,h);g.save();g.translate(-cx,-cy);
  const visible=(x,y,r=80)=>x+r>cx&&x-r<cx+w&&y+10>cy&&y-r<cy+h;
  const nearFair=visible(350,360,328);
  if(nearFair&&lit&&weather==='rain')wetPavement(g,t);
  // Draw building shadows before sorting the street and the players by depth.
  const tilt=phase==='dawn'?52:phase==='dusk'?-55:-24;
  if(!lit||phase==='dusk'){
   for(const b of town)if(visible(b.x,b.y,b.r+55)){
    const x=b.x-b.w*.44,y=b.y-4,w=b.w*.88,d=Math.abs(tilt)*.58;
    const shade=g.createLinearGradient(x,y-8,x,y+d);
    shade.addColorStop(0,'#3324387a');shade.addColorStop(1,'#38294420');
    poly(g,[[x,y-32],[x+w,y-32],[x+w+tilt,y+d],[x+tilt,y+d],[x+tilt,y-11]],shade);
   }
   for(const [x,y] of lightposts)if(visible(x,y)){
    line(g,x,y,x+tilt*.5,y+9,'#45274557',2);ellipse(g,x+tilt*.5,y+9,4,2,'#45274547');
   }
  }
  const list=[];const add=(x,y,r,fn)=>{if(visible(x,y,r))list.push({y,fn});};
  for(const b of town)add(b.x,b.y,b.r,()=>{g.save();
   for(const a of actors){
    const inside=Math.min(b.w*.43-Math.abs(a.x-b.x),a.y-(b.y-b.h+10),b.y-a.y);
    g.globalAlpha=Math.min(g.globalAlpha,1-.66*clamp(inside/14,0,1));
   }
   b.paint(g,t,phase);g.restore();});
  add(645,808,146,()=>{
   g.save();if(actors.some(a=>Math.abs(a.x-645)<70&&a.y>716&&a.y<808))g.globalAlpha=.33;
   ellipse(g,645,806,66,5,'#32183450');atlas(g,props,0,4,2,568,688,154,123);g.restore();
  });
  plantings.forEach(([x,y],i)=>add(x,y,157,()=>{const tree=img('/assets/game/trees/'+trees[i%3]+'.png');if(tree){
   // Source trees include empty air above their crowns. Anchor at the roots.
   const size=85+i%3*6;
   const cast=phase==='night'?0:tilt*.62;
   ellipse(g,x+cast,y+4,size*.37,10,'#38244526');
   for(let j=0;j<6;j++){
    const angle=j*TAU/6,tremor=Math.sin(t*1.2+j)*.7;
    ellipse(g,x+cast+Math.cos(angle)*size*.24+tremor,y+4+Math.sin(angle)*6,12,5,'#3925351a');
   }
   line(g,x,y,x+cast,y+5,'#39273644',4);
   ellipse(g,x,y,size*.16,3,'#38244566');
   g.save();
   if(actors.some(a=>Math.abs(a.x-x)<size*.42&&a.y<y&&a.y>y-size))g.globalAlpha=.48;
   g.drawImage(tree,x-size/2,y-size*1.8,size,size*1.8);g.restore();
   for(let j=0;j<3;j++){
    const u=(t*.18+j/3+i*.19)%1;
    rect(g,x-21+j*14+Math.sin(t*2+j)*5,y-91+u*93,2,1,['#b2bc66','#ffc5c6','#c4a5f5'][i%3]);
   }
  }}));
  lightposts.forEach(([x,y])=>add(x,y,42,()=>{
   g.save();
   if(actors.some(a=>Math.abs(a.x-x)<31&&Math.abs(a.y-y)<44))g.globalAlpha=.32;
   lamp(g,x,y,false);g.restore();
  }));
  for(const [,x,y] of riverAnchors)add(x,y,35,()=>{
   const seat=img('/assets/game/objects/bench.png');
   if(seat)g.drawImage(seat,x-19,y-27,38,30);else bench(g,x,y);
  });
  for(const stop of stops){
   const {x,y}=tramSign(stop);
   add(x,y-6,34,()=>{
    rect(g,x-1,y-3,2,23,'#486356');rect(g,x-6,y-8,12,12,'#806444');
    rect(g,x-5,y-7,10,10,'#306757');label(g,'T',x,y+1,8);
   });
  }
  add(133,235,194,()=>wheel(g,133,228,74,t*.12,lit,null,cars));
  add(330,154,235,()=>coaster(g,215,153,229,126,t*.048,lit,null,cars));
  add(516,233,94,()=>{
   g.save();g.translate(516,212);
   ellipse(g,0,6,54,16,'#5e2135');ellipse(g,0,4,54,16,'#b75136');
   for(let j=0;j<24;j++){
    const u=Math.PI*j/24+(t*.35)%(Math.PI/24);
    const x=53*Math.cos(u),y=4+15*Math.sin(u);
    if(lit)bulb(g,x,y,j+Math.floor(t*4),6);
    else ellipse(g,x,y,1.25,1.25,'#ffda74');
   }
   ellipse(g,0,0,54,16,'#ffbd75');ellipse(g,0,0,52,15,'#ad5a55');
   ellipse(g,0,0,48,13,'#edb985');
   g.scale(.24,.24);g.translate(-240,-158);
   porcelain(g,api,t*.65,t*1.6,0);g.restore();
  });
  add(526,144,104,()=>{atlas(g,rides,4,4,2,479,66,94,78);if(lit)for(let i=0;i<8;i++)glow(g,495+i*9,109+Math.sin(i)*2,3,.4+.16*Math.sin(t*2+i));});
  add(210,245,46,()=>atlas(g,rides,5,4,2,193,204,34,40));
  for(const {x,frame} of booths)add(x,238,68,()=>{
   ellipse(g,x,236,32,5,'#41243c61');
   atlas(g,props,frame,4,2,x-36,176,72,62);
  });
  add(600,263,65,()=>{atlas(g,props,7,4,2,570,216,60,47);
   for(let i=0;i<3;i++)atlas(g,img(dir+'patisserie.png'),7+i,5,2,585+i*9,240,12,13);
  });
  add(695,500,46,()=>{
   ellipse(g,695,499,18,2.8,'#36233957');
   atlas(g,props,7,4,2,674,465,43,35);
   if(lit)glow(g,708,473,12,.5+.06*Math.cos(t*3));
  });
  add(350,280,109,()=>{atlas(g,props,2,4,2,302,202,96,78);if(lit)for(let i=0;i<11;i++)glow(g,315+7*i,233-10*Math.sin(i/10*Math.PI),4,.38);});
  add(611,546,50,()=>{
   ellipse(g,611,539,24,7,'#3422364f');
   atlas(g,props,1,4,2,583,501,55,48);
   fountainWater(g,t,lit);
  });
  // Recessed gate at the side of Rue des Livres leads to the rooftop.
  add(106,397,44,()=>{
   for(let i=0;i<10;i++){
    rect(g,87,342+i*6,51,6,'#52303a');
    for(let j=0;j<3;j++)rect(g,88+15*j+i%2*4,342+i*6,14,5,i%3?'#80483c':'#8c503f');
   }
   rect(g,82,340,58,4,'#301e2b');rect(g,83,341,57,1,'#bf825b');
   rect(g,92,363,26,34,'#4c2b33');rect(g,95,365,20,32,'#a56440');
   rect(g,97,366,16,30,'#193639');
   for(let j=0;j<3;j++)rect(g,99+j*5,369,3,10,'#ffcb7b');
   rect(g,96,381,18,1,'#ae7849');rect(g,110,384,2,2,'#ffcf72');
   for(let j=0;j<3;j++){rect(g,94-j,396+j*3,23+j*2,3,'#775244');rect(g,94-j,396+j*3,23+j*2,1,'#e8bf8b');}
   lamp(g,88,402,lit);
  });
  add(912,536,82,()=>quartet(g,api,912,536,t,.45));
  add(249,480,38,()=>{
   const cats=img('/assets/game/moments/cat-duo-idle.png');
   if(cats)g.drawImage(cats,239,465+Math.sin(t*2)*.5,21,16);
  });
  // Only the two vendors with a working shop remain in the street.
  for(const [i,x,y] of [[5,668,498],[6,566,259]])add(x,y,46,()=>{
   ellipse(g,x,y,9,2,'#28162e55');
   const breath=Math.sin(t*1.9+i)*.34;
   g.save();g.translate(x,y);g.scale(1,1+breath/32);
   atlas(g,folk,i,4,2,-12,-32,24,32);g.restore();
  });
  const tx=55+(t*23)%1170;
  add(tx,307,61,()=>{
   ellipse(g,tx,307,43,4,'#291e3160');atlas(g,props,3,4,2,tx-46,258+Math.sin(t*7)*.4,92,50);
   if(lit)glow(g,tx+36,295,13,.6);
  });
  for(const [x,y] of [[448,548],[882,783],[593,806],[710,359],[1080,577],[722,795],[750,795],[822,795],[850,795],[456,808],[512,808],[699,811]])add(x,y,29,()=>{
   const flowers=img('/assets/game/garden/flowers.png');
   if(flowers)for(let k=0;k<5;k++)atlas(g,flowers,12+(k+x)%6,6,4,x+k*6-18,y-12-k%2,14,15);
  });
  for(const [x,y,n] of [[382,484,183],[850,537,103],[76,281,214],[505,774,100],[685,774,148],[565,688,155]])add(x+n/2,y,2*n,()=>{
   for(let i=0;i<18;i++){const a=i/18,b=(i+1)/18,Y=q=>y-49+9*Math.sin(q*Math.PI);
    line(g,x+n*a,Y(a),x+n*b,Y(b),'#726a58');if(i%2===0){const cy=Y(a);
     if(lit){ellipse(g,x+n*a,cy+2,1.5,2,'#ffdf9c');glow(g,x+n*a,cy+2,4,.3);}
     else poly(g,[[x+n*a,cy],[x+n*a+4,cy],[x+n*a+2+Math.sin(t+i)*.9,cy+5]],['#a67b87','#c79a68','#759e92'][i%3]);}
   }});
  list.sort((a,b)=>a.y-b.y).forEach(p=>p.fn());
  if(cx+w>1198){
   for(let i=0;i<43;i++){const x=1231+(i*17)%46,y=(i*27+t*(3+i%3))%height;rect(g,x,y,3+i%11,1,lit?'#efd59b88':'#b9ded499');}
   const y=35+(t*8)%830;atlas(g,props,4,4,2,1230,y-30,40,65);
  }
  if(phase==='dawn'||phase==='dusk')for(const [i,b] of elevations.entries()){
   if(!visible(b.x+b.w/2,b.y,b.w))continue;
   const X=b.x+(phase==='dawn'?.32:.71)*b.w,Y=b.y-.38*b.h;
   line(g,X,Y,X+4,Y-4,'#ffe3af9c');glow(g,X,Y,8,.24);
  }
  if(phase==='dawn'&&visible(492,490,95))for(let i=0;i<5;i++){const u=(t*.4+i/5)%1;
   line(g,506+Math.sin(u*6)*2,452-u*15,506+Math.sin(u*6)*2,450-u*15,'#ffedd4a6');}
  if(phase==='dawn'||phase==='day')for(let i=0;i<4;i++){
   const x=(t*(12+i)+i*310)%1170,y=265+i*102+Math.sin(t*.5+i)*2;
   if(!visible(x,y,10))continue;const wing=Math.sin(6*t+i)*2;line(g,x-3,y+wing,x,y,'#645859');line(g,x,y,x+3,y+wing,'#645859');
  }
  // Tall roofs and the passing tram must never conceal the playable pair.
  for(const a of actors)a.paint();
  if(phase!=='day'||weather!=='clear'){
   rect(g,cx,cy,w,h,phase==='night'?'#19194350':phase==='dusk'?'#c46e7840':phase==='dawn'?'#ffc2a338':'#6574842d');
   if(lit){for(const [x,y] of lightposts)if(visible(x,y,45)){
     if(!actors.some(a=>Math.abs(a.x-x)<31&&Math.abs(a.y-y)<44))lamp(g,x,y,true);
     g.save();g.translate(x,y);g.scale(1,.45);glow(g,0,0,32,.34);g.restore();
    }
    for(const b of elevations)if(visible(b.x+b.w/2,b.y,b.w))litFacade(g,b,t);
    if(nearFair)midwayLights(g,t);
    for(const a of actors){const near=lightposts.find(([x,y])=>Math.hypot(a.x-x,a.y-y)<28);if(near)glow(g,a.x,a.y-12,12,.25);}
   }
  }
  g.restore();
  if(weather==='rain'){
   const count=Math.min(145,Math.ceil(w*h/540));
   for(let i=0;i<count;i++){
    const depth=.48+(i%7)/12,x=(i*47-t*28*depth)%w,y=(i*73+t*110*depth)%h;
    line(g,(x+w)%w,y,(x+w)%w-2*depth,y+5*depth,'#e0f5ff70',depth*.72);
    if(i<5)ellipse(g,(i*83+19)%w,(i*99+61)%h,1+(t+i)%4,.45,'#daeff466');
   }
  }
 }
 return {draw};
}
const marquees=[...booths.map(({x})=>[x,201,48]),[350,224,72],[600,232,46],[526,104,70]];
function wetPavement(g,t){
 for(const [x,y,w] of marquees){
  for(let i=0;i<13;i++){
   const ripple=Math.sin(t*3+i)*1.5;
   const px=x-w/2+i*w/12+ripple;
   for(let k=0;k<3;k++)rect(g,px+k%2,y+64+k*4+ripple,3+k,1,k?'#ed9f7784':'#ffcb87bf');
  }
 }
}
function midwayLights(g,t){
 const chase=Math.floor(t*2.8);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.53;
 for(const [x,y,w] of marquees){
  glow(g,x,y+12,w*.58,.22);
  for(let i=0;i<13;i++){
   const px=x-w/2+i*w/12,py=y+8-10*Math.sin(i*Math.PI/12);
   bulb(g,px,py,i+chase,i%4===chase%4?13:8);
  }
 }
 for(let i=0;i<12;i++){
  const angle=t*.12+i*TAU/12;
  bulb(g,133+74*Math.sin(angle),130+74*Math.cos(angle),i+chase,13);
  bulb(g,133+61*Math.sin(angle),130+61*Math.cos(angle),i+chase+1,7);
 }
 for(const [x,y,w] of [[139,233,58],[350,278,63],[516,227,60],[316,155,82]]){
  g.save();g.translate(x,y);g.scale(1,.38);glow(g,0,0,w,.31);g.restore();
 }
 g.restore();
}
export function mapArt(g,w,h,player,seen,secret){
 const sx=w/width,sy=h/height;rect(g,0,0,w,h,'#d5c9a8');g.save();g.scale(sx,sy);
 for(const x of avenues)rect(g,x-20,0,40,height,'#fff1c9');for(const y of streets)rect(g,0,y-18,width,36,'#fff1c9');
 rect(g,1230,0,50,height,'#61a0a0');for(const b of buildings)rect(g,b.x,b.y-b.h*.6,b.w,b.h*.6,['#b57c6c','#90a58b','#a290aa','#6f9694'][b.art%4]);
 rect(g,77,88,509,179,'#d6a097');wheel(g,150,238,53,.4,false);coaster(g,236,175,175,66,.5,false);cups(g,490,231,51,.7,false);
 for(const s of stops){ellipse(g,s.x,s.y,17,17,seen.includes(s.id)?'#30675c':'#a3957a');label(g,'T',s.x,s.y+8,22);}
 for(const [id,name] of [['flowers','Café'],['bakery','Beignets'],['jazz','Jazz & Coffee'],['club','Club'],['band','Jazz'],['riverbank','Río']]){
  const s=at(id);label(g,name,s.x,s.y+23,22,'#483d36');
 }
 label(g,'Feria',364,207,26,'#553e3b');if(secret){label(g,'✦',109,408,30,'#705989');}
 ellipse(g,player.x,player.y,18,18,'#fff3cf');ellipse(g,player.x,player.y,11,11,'#bb4650');g.restore();
}
