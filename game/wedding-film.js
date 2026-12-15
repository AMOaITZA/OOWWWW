import {bridalStep,cakeBite,ceremonySheet,danceSolo} from './bridal-poses.js';
import {ellipse,glow,rect,TAU} from './orleans/paint.js';
import {progress} from './wedding-timeline.js';

const art=(api,key)=>api.assetImage?.('/assets/game/wedding/'+key+'.webp');
const colors=['#ffbfcb','#ffd876','#fff2d6','#ef7b98','#9ae1d6'];
function shine(g,x,y,r){
 if(r<.5)return;
 glow(g,x,y,4*r,.35);rect(g,x-r,y,2*r+1,1,'#fff4ad');rect(g,x,y-r,1,2*r+1,'#ffffed');
}
function footprint(g,x,y,r,offset=0){
 ellipse(g,x+offset/2,y+.8,r+Math.abs(offset)*.55,r*.23,'#39102632');
 ellipse(g,x,y,r*.79,r*.16,'#30172d54');
 ellipse(g,x,y,r*.48,r*.084,'#2711266a');
}
function image(g,api,key){
 const plate=art(api,key)||api.getWeddingImage('cinematic-background');
 if(plate)g.drawImage(plate,0,0,480,270);
 else rect(g,0,0,480,270,'#815574');
 if(key==='terrace'&&!art(api,key)){
  const arch=api.getWeddingImage('arch-v2');if(arch)g.drawImage(arch,158,10,164,190);
 }
}
// Both atlases are 4 × 2. Register each sprite on its soles, including
// the shorter second row of percussion poses and the kitten's cushion.
function sprite(g,api,slot,x,y,size,flip=false,drums=false,lean=0,sink=0){
 const sheet=art(api,drums?'drums':'guests');
 if(!sheet)return;
 const bottom=drums?(slot<4?.981:.969):[.99,.982,.99,.99,.996,.938,.951,.84][slot];
 const w=sheet.width/4,h=sheet.height/2;
 g.save();g.translate(x,y);g.scale(flip?-1:1,1);
 g.transform(1,0,lean,1-sink/size,0,0);
 g.drawImage(sheet,slot%4*w,Math.floor(slot/4)*h,w,h,-size/2,-size*bottom,size,size);
 g.restore();
}
function guests(g,api,beat,celebrating,compact){
 const positions=celebrating?[[63,168],[104,158],[379,158],[420,168]]:[[100,198],[144,181],[342,181],[381,198]];
 for(const [index,[x,y]] of positions.entries()){
  const s=index<2?-1:1,phase=beat*Math.PI+index*1.14;
  const px=compact?240+s*(index===1||index===2?51:84):x;
  const size=compact?37:celebrating?50:index===0||index===3?60:50;
  const py=compact?168:y;
  footprint(g,px,py,size*.26,-5);
  sprite(g,api,index,px,py,size,s===1,false,.047*Math.sin(phase*.5),1+Math.cos(phase));
 }
}
function petals(g,t,number,party=false){
 for(let i=0;i<number;i++){
  const u=(i*.618+t*(party?.215:.097)*(1+i%5*.08))%1;
  const x=(i*197%487)+Math.sin(10*u+i)*(party?15:8),y=-10+u*288;
  if(Math.abs(x-240)<62&&y>96&&y<190)continue;
  const w=1.7+1.3*Math.cos(t*4+i);
  g.save();g.translate(x,y);g.rotate(Math.sin(t*2+i)*1.2);
  rect(g,-1,0,w,party?3:1,colors[i%(party?5:4)]);rect(g,0,1,1,1,'#ffefcc');g.restore();
 }
}
function shower(g,x,y,t,count=43,spread=1){
 if(t<0||t>2.4)return;
 for(let i=0;i<count;i++){
  const u=t/(1.4+(i%7)*.14);
  if(u>1)continue;
  const speed=(24+i*43%79)*spread,arc=(38+i*13%61)*spread;
  const X=x+Math.sin(i*7.22)*speed*u,Y=y-arc*u*(1-u)*3+u*u*28;
  g.save();g.globalAlpha=Math.min(1,(1-u)*4);
  g.translate(X,Y);g.rotate(i+t*4);
  rect(g,0,0,1+Math.sin(i+t*5)*.8,2.8,colors[i%5]);g.restore();
 }
}
function pair(g,api,stage,pose,x,y,scale){
 const source=api.getWeddingImage(stage.asset);
 if(!source)return;
 footprint(g,x-9*scale,y,10*scale,-7);
 footprint(g,x+9*scale,y,11*scale,-7);
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.drawImage(ceremonySheet(source,stage.id),pose.sourceX,0,64,48,(pose.x-240)/2,-pose.sourceFeet,64,48);
 g.restore();
}
function walk(g,api,who,x,y,size,row,frame,flip=false){
 const sheet=api.getWeddingImage(who+'-walk');if(!sheet)return;
 footprint(g,x,y,9*size,-10);
 g.save();g.translate(x,y);g.scale(flip?-size:size,size);
 g.drawImage(sheet,32*frame,row*48,32,48,-16,-47,32,48);
 g.restore();
}
function terrace(g,api,shot,stage,pose,compact,still,aspect){
 const {id,time:t,beat}=shot,arrival=id==='arrival';
 const zoom=compact?1:arrival?1+.12*progress(t,2,10):id==='kiss'?1.26+.09*progress(t,0,5):1.11+.09*progress(t,0,6);
 g.save();g.translate(240,158);g.scale(zoom,zoom);g.translate(-240,-158);
 image(g,api,'terrace');
 for(const [x,y] of [[184,83],[293,83],[102,157],[377,157],[125,132],[355,132]]){
  glow(g,x,y,18,.5+.1*Math.sin(x+t*4));
 }
 for(let j=0;j<26;j++){
  const x=374+j*7%43,y=118+j*19%12;
  rect(g,x+Math.cos(t*2+j)*3,y,2+Math.sin(j+t*2)*2,1,'#fff6b999');
 }
 guests(g,api,beat,false,compact);
 if(arrival){
  const u=progress(t,0,8.1);
  const startY=Math.min(238,135+148/Math.max(1,aspect));
  const y=startY+(181-startY)*u;
  const k=(compact?1.36:1.99)*(1.15-.31*u);
  const frame=t<7.77?2+Math.floor(t*6.7)%4:0;
  for(const [i,who] of ['leo','itza'].entries()){
   const side=i?1:-1,turn=t>8.05+i*.23;
   walk(g,api,who,240+side*k*(15+2*(1-u)),y+Math.sin(t*3+i)*.66,k,turn?1:2,frame,i===1);
  }
  const trip=progress(t,.04,5.9),out=progress(t,4,7);
  const dx=239+(compact?42:68)*out+Math.sin(trip*24)*3,dy=startY-24-trip*(startY-197);
  footprint(g,dx,dy,9,-3);
  sprite(g,api,5,dx,dy-Math.abs(Math.sin(trip*35))*3,compact?20:32-trip*5,trip>=.98,false,.06*Math.sin(trip*38));
 }else{
  const k=compact?1.57:1.98;
  const y=182+Math.sin(t*2)*.38;
  pair(g,api,stage,pose,240,y,k);
  if(id==='vows'){
   const out=progress(t,.5,3.5);
   const x=240+(compact?43:66)+out*90;
   if(out<1){
    g.save();g.globalAlpha=1-out;
    footprint(g,x,175,9,-3);sprite(g,api,5,x,175-2*Math.abs(Math.sin(out*20)),compact?20:28,t<.5,false,.05*Math.cos(t*2));
    g.restore();
   }
   const reveal=progress(t,1,2.4)*(1-progress(t,5.1,5.8));
   if(reveal>0){
    const size=33+6*reveal,cy=203+Math.sin(2*t)*.65;
    g.save();g.globalAlpha=reveal;
    footprint(g,240,cy,size*.38);sprite(g,api,6,240,cy,size);
    shine(g,233,cy-13,1.6+Math.sin(t*6));shine(g,246,cy-13,1.6+Math.cos(t*6));g.restore();
   }
   if(t>5.1){
    // The two glints leave the open case together and meet at the couple's hands.
    const u=progress(t,5.1,6.42),h=183-12*k;
    for(const s of [-1,1]){
     const gx=240+s*(7-6*u+16*Math.sin(u*Math.PI));
     const gy=190+(h-190)*u-Math.sin(u*Math.PI)*24;
     glow(g,gx,gy,8,.32);shine(g,gx,gy,u<1?2.7:1+.6*Math.sin(t*4));
    }
   }
  }
  if(id==='kiss'&&t>2){
   const u=progress(t,2,3);
   glow(g,240,112,66,u*.32);
   for(let i=0;i<32;i++){
    const a=i*TAU/32;
    const x=240+Math.sin(a)**3*26*u;
    const y=77-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*1.51*u;
    shine(g,x,y,1+.65*Math.cos(a+t*3));
   }
   shower(g,186,160,t-3.6);shower(g,294,160,t-3.88);
  }
  if(id==='hug'){shower(g,185,177,t-.45);shower(g,295,177,t-1);}
 }
 if(!still)petals(g,t,id==='kiss'?64:27);
 g.restore();
}
function cake(g,api,t,compact){
 const x=240,y=199;
 const k=compact?1.14:1.9,size=k*39;
 for(const side of [-1,1]){
  const px=x+side*k*25;
  footprint(g,px,188,10*k,-6);
  g.save();g.translate(px,188);g.scale(k,k);
  cakeBite(g,api,side===1,t);
  g.restore();
 }
 footprint(g,x,y,size*.44,5);
 sprite(g,api,4,x,y,size);
 shine(g,x+2,y-size*.87,1.24+.8*Math.cos(t*4));
}
function band(g,api,shot,compact){
 const {beat,id,time:t}=shot;
 const entry=id==='drums'?progress(t,0,1.74):1,off=id==='end'?progress(t,.35,2.3):0;
 for(let j=0;j<4;j++){
  const s=j<2?-1:1,outer=j===0||j===3;
  const d=compact?(outer?49:17):(outer?102:36);
  const x=240+s*(d+(1-entry+off)*(compact?87:267));
  const y=compact?145:outer?158:148;
  const pulse=beat*(j===1||j===2?2:1)+[0,.25,.5,.125][j];
  const phase=pulse%1,down=phase<.34;
  const size=compact?33:outer?58:54;
  footprint(g,x,y,size*.32,s*4);
  sprite(g,api,j+(down?4:0),x,y,size,false,true,.044*Math.sin(beat*Math.PI+j),Math.sin(Math.PI*phase)*1.64);
  if(phase<.19)glow(g,x,y-size*.34,11,.3*(1-phase/.19));
 }
}
function sky(g,t){
 // Reflected bursts outside the open balcony, behind the band.
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<3;j++){
  const u=((t+1.19*j)%3.6)/2.16;
  if(u>1)continue;
  const x=[200,252,276][j],y=[73,88,62][j];
  const color=['#ff9daa','#fdd577','#b1e5ff'][j];
  for(let i=0;i<23;i++){
   const a=i*TAU/23,d=(14+i%5*1.6)*(1-(1-u)**3);
   for(let n=0;n<4;n++){
    const r=d*(1-n*.07);
    g.globalAlpha=(1-u*u)*(1-n*.22);
    rect(g,x+r*Math.cos(a),y+r*Math.sin(a)+u*u*10,1.15,1.28,n?color:'#fff8e6');
   }
  }
 }
 g.restore();
}
function spotlights(g,t,beat){
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<4;j++){
  const s=j<2?-1:1,source=240+s*(j%2?105:193);
  const x=240+Math.sin(t*1.44+j*1.7)*172;
  const color=['#ec80b7','#769bff','#51e4cf','#ffa959'][j];
  const grad=g.createLinearGradient(0,0,0,206);
  grad.addColorStop(0,color+'0d');grad.addColorStop(1,color+'40');
  g.fillStyle=grad;g.beginPath();g.moveTo(source,0);g.lineTo(x-39,201);g.lineTo(x+39,201);g.fill();
  ellipse(g,x,201,39,10,color+'49');
 }
 for(let j=0;j<17;j++){
  const x=(j*79+beat*21)%480;
  ellipse(g,x,157+j*43%86,4,1.3,colors[j%5]+'88');
 }
 g.restore();
}
export function stepName(id,beat){
 if(id==='drums')return ['samba','clap','samba','wave'][Math.floor(beat/8)%4];
 return ['wave','kick','clap','jump','samba','kick','wave','jump','clap','jump'][Math.floor(beat/4)%10];
}
function freestyle(g,api,shot,compact,still){
 const {id,beat}=shot;
 const k=compact?1.22:1.97,move=stepName(id,beat);
 const travel=still?0:Math.sin(beat*TAU/8)*(compact?4:17);
 const y=compact?211:210;
 for(const side of [-1,1]){
  const b=beat+(side>0?.15:0),step=Math.sin(b*Math.PI);
  const hop=still?0:Math.sin(Math.PI*(b%1))**2*(move==='jump'?9:move==='kick'?2:.82);
  const x=240+travel+side*k*(18.9+step*1.5);
  footprint(g,x,y,11*k-hop*.38,side*6);
  g.save();g.translate(x,y-hop*k);g.scale(k,k);
  danceSolo(g,api,side>0,{move,beat,still});g.restore();
 }
}
function ballroom(g,api,shot,compact,still){
 const {id,time:t,beat}=shot,party=id==='party',waltz=id==='waltz';
 const zoom=compact?1:waltz?1+.118*Math.sin(Math.PI*t/28.8)**2:id==='cake'?1.14:1;
 g.save();g.translate(240,157);g.scale(zoom,zoom);g.translate(-240,-157);
 image(g,api,'ballroom');
 for(const [x,y] of [[240,31],[58,115],[420,115],[290,61]])glow(g,x,y,27,.27+.07*Math.cos(t*2));
 if(party&&!still)sky(g,t);
 if(party||id==='drums')spotlights(g,t,beat);
 if(!compact||id==='cake'||waltz)guests(g,api,beat,true,compact);
 let dance='';
 if(id==='cake')cake(g,api,t,compact);
 else if(waltz){
  const bar=beat/3,k=compact?1.34:2.02;
  const x=240+Math.sin(bar*Math.PI*.5)*(compact?4:35);
  const y=196+Math.sin(bar*Math.PI)*7;
  for(const s of [-1,1])footprint(g,x+s*k*15,y,10*k,s*7);
  g.save();g.translate(x,y);g.scale(k,k);
  dance=bridalStep(g,api,bar,still).phase;g.restore();
  for(let i=0;i<22;i++){
   const angle=bar*Math.PI-i*.057;
   const px=x+Math.cos(angle)*k*29,py=y-2+Math.sin(angle)*k*9-i;
   if(i===0)shine(g,px,py,2.3);
   else rect(g,px,py,1,1,colors[i%3]);
  }
  if(!still)petals(g,t,26);
 }else{
  band(g,api,shot,compact);freestyle(g,api,shot,compact,still);
  if(!still){
   petals(g,t,party?100:34,true);
   if(party){
    const burst=(beat%8)*.4;
    for(const side of [-1,1])shower(g,240+side*(compact?56:145),185,burst,46,1.22);
   }
  }
 }
 g.restore();return dance;
}
function floor(g,api,shot,compact,still){
 const {time:t,beat}=shot;
 const down=progress(t,2.1,2.85);
 if(down<1){
  image(g,api,'ballroom');band(g,api,shot,compact);
  for(const s of [-1,1]){
   const u=progress(t,s<0?.24:.65,s<0?1.3:1.8),x=240+s*(compact?24:41),k=compact?1.2:1.99;
   const y=207;
   footprint(g,x,y,12*k,s*4);
   g.save();g.translate(x,y);g.scale(k,k);g.rotate(s*u*.42);
   danceSolo(g,api,s>0,{move:'fall',beat,fall:u});
   g.restore();
   shower(g,x,y,t-(s<0?1.26:1.74),18,.42);
  }
 }
 if(down>0){
  g.save();g.globalAlpha=down;image(g,api,'parquet');
  // Paper from the last burst settles on the parquet under the dancers.
  for(let i=0;i<148;i++){
   const x=i*1217%486,y=i*i*59%277;
   g.save();g.translate(x,y);g.rotate(i*7);
   rect(g,0,0,2,3,colors[i%5]+'bb');rect(g,0,3,2,1,'#78323688');
   g.restore();
  }
  const k=compact?1.49:2.48+.36*progress(t,2.9,11);
  const breath=still?0:Math.sin(t*3.7)*.49;
  for(const s of [-1,1]){
   const x=240+s*15.7*k,y=135;
   g.save();g.translate(x,y);g.rotate(-s*(.16+.036*Math.cos(t*1.3)));
   g.scale(k,k);ellipse(g,0,1,10,21,'#3b172f50');
   ellipse(g,0,-6,13,12,'#40162558');
   g.translate(0,23+s*breath);
   danceSolo(g,api,s>0,{move:'floor',beat:t*.68,rest:still?1:Math.cos(t*1.4+s*.5)});
   g.restore();
  }
  const dx=compact?41:109,trip=progress(t,3.1,6);
  sprite(g,api,5,240-dx-(1-trip)*166,203-11*trip-2*Math.abs(Math.sin(trip*27)),compact?32:52);
  sprite(g,api,7,240+dx,186+breath,compact?32:55,true);
  for(let i=0;i<30;i++)shine(g,(i*71)%480,(i*81)%270,Math.max(0,Math.sin(i+2*t))*1.45);
  g.restore();
 }
}
export function renderWedding(g,api,shot,stage,pose,aspect,still,sparks){
 const compact=aspect<1.03;
 let dance='';
 g.save();
 if(shot.id==='end')floor(g,api,shot,compact,still);
 else if(['waltz','cake','drums','party'].includes(shot.id))dance=ballroom(g,api,shot,compact,still);
 else terrace(g,api,shot,stage,pose,compact,still,aspect);
 if(!still)for(const p of sparks)shower(g,p.x,p.y,shot.time-p.start,23,.64);
 g.restore();return dance;
}
