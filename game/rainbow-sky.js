import {RIDER_X,SKY_HEIGHT} from './rainbow-flight.js';
import {drawGiraffe,seatedRiders,giraffeArt,heart} from './giraffe.js';
export const skyAtlas='/assets/game/rainbow/sky-atlas.png';
const colors=['#efadad','#f5c398','#fae3aa','#aed9ba','#9acfd6','#b0b7df','#d1afd9'];
const skies={day:['#87c7dc','#c5e1df','#ffdfa9'],dawn:['#baabc9','#ffd0c0','#ffe6c5'],dusk:['#a595c0','#efafac','#ffcf9e'],night:['#303958','#635c85','#b0a1b6']};
const mod=(n,d)=>(n%d+d)%d;
function star(g,x,y,size,color){
  g.fillStyle=color;g.fillRect(Math.round(x)-size,Math.round(y),size*2+1,1);
  g.fillRect(Math.round(x),Math.round(y)-size,1,size*2+1);
}
function arc(g,x,y,r,alpha){
  g.save();g.globalAlpha*=alpha;g.lineWidth=2.2;
  colors.forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.arc(x,y,r-i*2,Math.PI,2*Math.PI);g.stroke();});g.restore();
}
function trail(g,points,travel,y,intensity){
  if(points.length<2)return;
  const tail=[...points,{travel,y:y+5}];
  const opacity=g.globalAlpha;g.save();g.lineCap='round';
  for(let i=1;i<tail.length;i++){
    const p=tail[i-1],q=tail[i],fraction=i/tail.length;
    const x=RIDER_X-13-(travel-p.travel),nextX=RIDER_X-13-(travel-q.travel);
    if(nextX<0)continue;
    g.globalAlpha=opacity*Math.min(1,fraction*(.8+intensity*.29));
    colors.forEach((color,j)=>{
      const offset=(j-3)*(1.22+.3*intensity);
      g.strokeStyle=color;g.lineWidth=1.65;g.beginPath();g.moveTo(x,p.y+offset);g.lineTo(nextX,q.y+offset);g.stroke();
    });
    if(i%11===0)star(g,x,p.y-3,1,'#fff7dc');
  }
  g.restore();
}
export function drawSky(g,api,actors,s,t,phase,{celebration=0,loss=0,progress=s.score}={}){
  const w=s.width,h=SKY_HEIGHT,atlas=api.assetImage(skyAtlas),night=phase==='night',p=progress/20;
  const distance=s.travel+celebration*33,sky=skies[phase]||skies.day;
  g.save();const gradient=g.createLinearGradient(0,0,0,h);
  sky.forEach((color,i)=>gradient.addColorStop(i/2,color));g.fillStyle=gradient;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(175,119,189,'+p*.22+')';g.fillRect(0,0,w,h);
  const sunX=w*.77-Math.sin(distance/2800)*16;
  const halo=g.createRadialGradient(sunX,40,2,sunX,40,43);halo.addColorStop(0,'#fff3c76a');halo.addColorStop(1,'#fff3c700');
  g.fillStyle=halo;g.fillRect(sunX-44,-3,88,88);g.fillStyle=night?'#fff1d6':'#fff0c8';g.beginPath();g.arc(sunX,40,night?12:14,0,7);g.fill();
  if(night){g.fillStyle='#656382';g.beginPath();g.arc(sunX+5,37,10,0,7);g.fill();}
  for(let i=0;i<15+Math.floor(p*22);i++){
    const x=mod(i*97-distance*.08,w+20)-10,y=7+(i*41)%130;
    g.globalAlpha=(night?.8:.32)*(.55+.45*Math.cos(t*1.2+i));star(g,x,y,i%4===0?2:1,'#fff7de');
  }
  g.globalAlpha=1;
  if(progress>3||celebration)arc(g,w*.74,h*.79,38+p*22,Math.min(1,(progress-3)/2)*(.15+p*.25));
  function clouds(scroll,count,base,scale,opacity){
    if(!atlas)return;
    for(let i=0;i<count;i++){
      const space=105*scale,cycle=count*space,x=mod(i*space-distance*scroll,cycle)-space;
      const y=base+Math.sin(i*8.1)*10,sw=(78+(i%3)*21)*scale;
      g.globalAlpha=opacity;g.drawImage(atlas,(i%2)*160,0,160,64,x,y,sw,sw*.4);
    }
    g.globalAlpha=1;
  }
  clouds(.1,9,92,.78,night?.46:.68);
  if(atlas)for(let i=0;i<4;i++){
    const x=mod(i*163-distance*.22,652)-82,y=95+(i%3)*14;
    g.globalAlpha=(i%2?.35+.65*Math.min(1,Math.max(0,(progress-8)/5)):1)*(.54+p*.26);g.drawImage(atlas,(i%2)*112,64,110,66,x,y,50+p*18,32+p*10);
  }
  g.globalAlpha=1;clouds(.42,8,157,1.08,night?.58:.84);
  for(let i=0;i<3;i++){
    const x=mod(83+i*157-distance*.49,w+64)-32,y=62+Math.sin(t*.65+i)*5+12*i;
    g.strokeStyle=night?'#a49cbf':'#818ba0';g.lineWidth=1;g.beginPath();g.moveTo(x-3,y+Math.sin(t*4+i)*2);g.lineTo(x,y+1);g.lineTo(x+3,y+Math.sin(t*4+i)*2);g.stroke();
  }
  if(atlas)for(const gate of s.gates){
    const x=Math.round(gate.x),sx=gate.variant*48;
    for(const upper of [true,false]){
      const rim=Math.round(gate.center+(upper?-1:1)*gate.gap/2),length=upper?rim:h-rim;
      g.save();g.translate(x,rim);if(upper)g.scale(1,-1);
      g.drawImage(atlas,sx+4,178,32,14,3,8,26,Math.max(1,length-8));
      g.drawImage(atlas,sx,140,40,34,0,0,32,27);g.restore();
    }
  }
  if(celebration)arc(g,w*.52,h*.82,Math.min(130,33+celebration*28),Math.min(.85,celebration*.4));
  const ypos=celebration?s.y+(h*.46-s.y)*Math.min(1,celebration*.65)+Math.sin(t*2)*3:s.y;
  const glow=Math.max(s.flash,s.kick,celebration?1:0);
  let points=s.trail,tailDistance=s.travel;
  if(celebration){
    const steps=Math.min(62,Math.floor(celebration*28));points=Array.from({length:steps},(_,i)=>{
      const age=(steps-i)/28;return {travel:distance-age*45,y:ypos+4+Math.sin(t*2-age*3)*3};
    });tailDistance=distance;
  }
  g.save();g.globalAlpha=1-Math.min(.85,loss*.85);trail(g,points,tailDistance,ypos,glow);g.restore();
  const scale=.64-(celebration?Math.min(.06,celebration*.014):0);
  drawGiraffe(g,api.assetImage(giraffeArt),{x:RIDER_X,y:ypos+19,t,scale,mode:'flight',right:true,kick:s.kick,
    tilt:celebration?-.06:Math.max(-.15,Math.min(.15,-s.vy*.0014)),riders:ctx=>seatedRiders(ctx,actors,t)});
  if(loss&&atlas){
    g.globalAlpha=Math.min(.9,loss*2);g.drawImage(atlas,0,0,160,64,RIDER_X-27,ypos+8,52,20);g.globalAlpha=1;
  }
  if(celebration)for(let i=0;i<39;i++){
    const x=mod(i*47+Math.sin(t+i)*8,w),y=mod(i*23+t*(10+i%6),h);
    if(i%8===0)heart(g,x,y,.8,.75);else star(g,x,y,i%3===0?2:1,colors[i%7]);
  }
  clouds(.74,6,h-6,1.42,.83);
  g.restore();
}
