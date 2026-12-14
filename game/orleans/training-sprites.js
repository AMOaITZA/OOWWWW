import {stamp,stroke,strip} from '../costume-pixels.js';
import {kits} from './sportswear.js';
import {hairMaskPixel} from '../hair.js';
import {characterHeadPixel} from '../character-head.js';

const heads=new WeakMap();
const tops=new Map();
// Rotate a whole pixel-art layer using nearest neighbours. Rotating
// translucent edges of individual pixels leaves gaps in bent poses.
function garment(rows,palette){
 const key=rows.join('/')+Object.values(palette).join();
 if(!tops.has(key)){
  const tile=document.createElement('canvas');
  tile.width=rows[0].length;tile.height=rows.length;
  stamp(tile.getContext('2d'),0,0,rows,palette);
  tops.set(key,tile);
 }
 return tops.get(key);
}
const outline='#13111c';
const pants=[outline,'#282734','#434253'];
const jacket=[
 '...lsssssl...','..olsctcslo..','.olccltlcclo.','.olccltltclo.',
 '.oscccltttlo.','.osccclctclo.','.osccclccclo.','.oslccclclso.',
 '.osclclclcso.','.osssstsssso.','.ollllllllso.','..ooooooooo..'
];
const tee=[
 '...lsssssl...','..olccsccclo.','.olcscccscso.','.olcclllccso.',
 '.osccccttlso.','.oscccctclso.','.oscccccclso.','.osccccccsso.',
 '.osllccclcso.','.ossssssssso.','.ollltttllso.','..ooototooo..'
];
const jacketSide=[
 '...lssssl...','..olsccclo..','..olccctco..','..olccttto..',
 '..osccctco..','..oscccsco..','..oscccclo..','..osccllco..',
 '..osclccso..','..osssssso..','..olllllso..','...oooooo...'
];
const teeSide=[
 '...lssssl...','..olclcclo..','..olcclllo..','..olcccclo..',
 '..osccccto..','..osccctco..','..oscccclo..','..oscccllo..',
 '..osclccso..','..osssssso..','..ollllttt..','...ooootoo..'
];
const sneaker=['.ooo...','owtwwo.','oalwwwo','ooooooo'];
const frontShoe=['.ooo.','owlwo','owwwo','ooooo'];
const crewNeck=['..oooooo..','.lossffol.','cllosfollc','.ecllllce.','..ecccce..'];
const sideNeck=['..oooooo..','.lossffo..','.closffl..','..elcll...','...ecc....'];
// Extract only the character's existing hair and face. No resizing or redrawing
// of the glasses. Keep trailing locks behind the sleeves on seated poses.
function portrait(source,who,look,front,blink){
 let frames=heads.get(source);
 if(!frames){frames=[];heads.set(source,frames);}
 const key=2*Number(front)+blink;
 if(frames[key])return frames[key];
 const c=document.createElement('canvas');c.width=32;c.height=41;
 const g=c.getContext('2d'),row=front?0:1;
 // At x=0 the shared silhouette reaches the jaw but skips the old neck.
 let chin=0;
 while(characterHeadPixel(who,look,row,0,chin+1))chin++;
 g.drawImage(source,blink*32,row*48,32,41,0,0,32,41);
 const pixels=g.getImageData(0,0,32,41);
 const locks=document.createElement('canvas');locks.width=32;locks.height=41;
 const behind=locks.getContext('2d'),tail=behind.createImageData(32,41);
 for(let y=0;y<41;y++)for(let x=0;x<32;x++){
  if(y<=chin)continue;
  const i=(y*32+x)*4;
  // Use the mask rather than colour thresholds so brown and blond strands
  // have the same silhouette as the original dark hair.
  if(who==='itza'&&hairMaskPixel('walk-'+look,blink,row,x,y)){
   tail.data.set(pixels.data.subarray(i,i+4),i);
  }
  pixels.data[i+3]=0;
 }
 g.putImageData(pixels,0,0);behind.putImageData(tail,0,0);
 frames[key]={head:c,locks,chin};return frames[key];
}

// Draw a single, tapered sleeve with one continuous seam. The two segments
// overlap at the elbow, so a bent arm never gets a doubled outline.
function sleeve(g,start,bend,end,pal,trim){
 const segment=(a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy||1;
  return (x,y)=>{
   const u=Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy)/d));
   const rx=x-a[0]-dx*u,ry=y-a[1]-dy*u;
   return {dist:rx*rx+ry*ry,edge:rx*.45+ry,u};
  };
 };
 const upper=segment(start,bend),lower=segment(bend,end);
 const left=Math.floor(Math.min(start[0],bend[0],end[0]))-2;
 const top=Math.floor(Math.min(start[1],bend[1],end[1]))-2;
 const right=Math.ceil(Math.max(start[0],bend[0],end[0]))+2;
 const bottom=Math.ceil(Math.max(start[1],bend[1],end[1]))+2;
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const a=upper(x,y),b=lower(x,y),forearm=b.dist<a.dist;
  const pt=forearm?b:a,radius=forearm?1.22-.27*pt.u:1.48-.26*pt.u;
  if(pt.dist>(radius+.85)**2)continue;
  const cuff=forearm&&pt.u>.43&&pt.u<.65;
  g.fillStyle=pt.dist>radius**2?pal[0]:cuff?trim:pt.edge<-.48?pal[2]:pal[1];
  g.fillRect(x,y,1,1);
 }
}
const shades={principal:['#3c1829','#862833','#d84d48'],alternativo:['#231d2e','#453953','#836b92'],boda:['#251c29','#383240','#716376']};
export function trainingSprite(g,who,fit,sheet,q,sport,equipment){
 const {front,hip,shoulder,tilt,hand,elbow,knee,foot,farHand,farElbow,farFoot,farKnee,gear}=q;
 const itza=who==='itza';
 const kit=kits[fit.kit]||(sport?kits.black:null);
 const [seam,shirt,light,trim='#f7e0b7']=kit?kit.slice(1):itza?
  (fit.look==='boda'?['#ad826d','#fcead7','#fff8e6']:['#242437','#473b52','#7e6c80']):shades[fit.look]||kits.black.slice(1);
 const cloth={o:outline,c:shirt,l:light,s:seam,t:trim};
 const skin={o:'#2e1d26',s:itza?'#ae6956':'#935044',f:itza?'#edb08b':'#c68563',l:itza?'#ffd6a4':'#dd9c75'};
 function leg(end,bend,sign){
  const far=!front&&sign===-1,pal=far?[outline,'#201d2b','#333043']:pants;
  const start=[hip[0]+(front?sign*3:0),hip[1]];
  strip(g,start,bend,pal,4);strip(g,bend,end,pal,3);
  stroke(g,start,bend,pal[1],3);stroke(g,bend,end,pal[1],2);
  stamp(g,bend[0]-2,bend[1]-1,['.ll','..s'],{l:pal[2],s:pal[1]});
  stamp(g,end[0]-(front?2:3),end[1]-1,front?frontShoe:sneaker,{o:outline,a:seam,w:far?'#b8acb4':'#fff5de',l:'#afa7a1',t:trim});
 }
 function arm(end,bend,sign){
  const far=!front&&sign===-1;
  sleeve(g,sign===1?q.root:q.farRoot,bend,end,
   far?[outline,seam,shirt]:[outline,shirt,light],far?light:trim);
 }
 function grip(end){
  equipment.grip(end);
  const knuckles=gear==='hang'?['.ooo.','olflo','ofsso','.ooo.']:['.oo.','olfo','ofso','.oo.'];
  stamp(g,end[0]-2,end[1]-2,knuckles,skin);
 }
 const profile=sheet&&portrait(sheet,who,fit.look,front,q.blink);
 const angle=Math.atan2(shoulder[0]-hip[0],hip[1]-shoulder[1]);
 const sx=Math.round(shoulder[0]),sy=Math.round(shoulder[1]);
 const neckX=front?0:itza?2:1;
 function hairLayer(part){
  if(!profile)return;
  g.save();g.translate(sx,sy);g.rotate(tilt);
  const shift=part==='locks'&&['eliptica','cinta','dominada'].includes(q.id)?
   Math.round(Math.sin(q.t*(q.id==='dominada'?2.55:3.6)-.6)*.65):0;
  const dx=front?-16:itza?-18:-17,dy=-profile.chin-3;
  if(shift){
   // Only the ends swing. The roots stay attached to the head.
   const cut=profile.chin+5;
   g.drawImage(profile.locks,0,0,32,cut,dx,dy,32,cut);
   g.drawImage(profile.locks,0,cut,32,41-cut,dx+shift,dy+cut,32,41-cut);
  }else g.drawImage(profile[part],dx,dy);
  g.restore();
 }
 if(!front){arm(farHand,farElbow,-1);grip(farHand);}
 leg(farFoot,farKnee,-1);leg(foot,knee,1);
 hairLayer('locks');
 g.save();g.translate(sx,sy);g.rotate(angle);
 const top=garment(front?(itza?tee:jacket):(itza?teeSide:jacketSide),cloth);
 g.drawImage(top,-6,-1);
 g.restore();
 if(front)arm(farHand,farElbow,-1);
 arm(hand,elbow,1);
 // A two-pixel neck and shaped ribbed collar stay pinned to the shoulder,
 // including during the lean into the rowing and cycling poses.
 g.save();g.translate(sx,sy);g.rotate(tilt);
 const collar=garment(front?crewNeck:sideNeck,{
  o:'#4d2d2c',s:skin.s,f:skin.f,l:light,c:seam,e:shirt
 });
 g.drawImage(collar,neckX-5,-2);
 g.restore();
 hairLayer('head');
 equipment.front();
 if(front)grip(farHand);
 if(gear!=='plate')grip(hand);
}
