import {stamp,stroke,strip} from '../costume-pixels.js';
import {kits} from './sportswear.js';
import {characterHeadPixel} from '../character-head.js';

const heads=new WeakMap();
const outline='#12111b';
const darkPants=[outline,'#1e1c29','#373745'];
const shoe=['.ooooo...','owwwcwo..','ocwwwwwo.','owwwwwwwo','occccccco','.ooooooo.'];
const team={
 itza:{principal:['#1d1a25','#373541','#565461','#decab0'],alternativo:['#271f30','#4a414f','#746071','#ffd4c6'],
  hombros:['#211e29','#322c38','#514854','#f5d1bb'],boda:['#a17666','#ffe7d7','#fff6e6','#cf906b']},
 leo:{principal:['#621b26','#ab2833','#da473b','#fff8d3'],alternativo:['#242432','#45424c','#6e6568','#f4dfb2'],
  adidas:['#4e273f','#92436d','#bb668a','#fff5df'],boda:['#15121b','#302831','#53464b','#ecc07e']}
};
// Keep the lower contour of the jaw and the locks behind Itza's shoulder.
function profile(source,who,look,blink){
 let frames=heads.get(source);
 if(!frames){frames=[];heads.set(source,frames);}
 if(frames[blink])return frames[blink];
 const c=document.createElement('canvas');c.width=32;c.height=41;
 const g=c.getContext('2d');g.drawImage(source,blink*32,48,32,41,0,0,32,41);
 const pixels=g.getImageData(0,0,32,41);
 for(let y=0;y<41;y++)for(let x=0;x<32;x++){
  const strand=who==='itza'&&x<=(look==='boda'?15:12)&&y<(look==='boda'?41:40);
  if(!strand&&!characterHeadPixel(who,look,1,x,y))pixels.data[(y*32+x)*4+3]=0;
 }
 g.putImageData(pixels,0,0);
 frames[blink]=c;return c;
}
const tilts={banca:-1.27,inclinado:-.48,femoral:1.06,prensa:-.32,hip:-.39};
export function trainingSprite(g,who,fit,sheet,id,t,sport){
 const kit=Object.hasOwn(kits,fit.kit)?kits[fit.kit]:sport?kits.black:null;
 const [seam,shirt,light,trim]=kit?kit.slice(1):team[who][fit.look]||team[who].principal;
 const skin=who==='itza'?'#efb593':'#c88768',shadow=who==='itza'?'#c58062':'#955744';
 const sweater=[outline,shirt,light],sleeve=[outline,seam,shirt];
 function leg(hip,knee,foot,far=false){
  const palette=far?[outline,'#151521','#292938']:darkPants;
  strip(g,hip,knee,palette,5);strip(g,knee,foot,palette,4);
  stroke(g,hip,knee,palette[1],3);
  stamp(g,knee[0]-2,knee[1]-2,['..ll','..cl','.cs.'],{c:palette[1],l:palette[2],s:outline});
  stamp(g,foot[0]-3,foot[1]-2,shoe,{o:outline,w:far?'#c0bcc0':'#fff6e4',c:'#958e98'});
 }
 function arm(a,b,c,far=false){
  const cloth=far?sleeve:sweater;
  strip(g,a,b,cloth,4);
  const bare=!kit&&who==='itza';
  strip(g,b,c,bare?[outline,skin,'#f8c89f']:cloth,3);
  stroke(g,a,b,cloth[1],2);
  if(!bare){
   stroke(g,b,c,cloth[1],2);
   const u=Math.atan2(c[1]-b[1],c[0]-b[0]);
   g.save();g.translate(...c);g.rotate(u);
   stamp(g,-4,-1,['lt','ct','st'],{l:light,c:shirt,s:seam,t:trim});g.restore();
  }
  stamp(g,c[0]-2,c[1]-2,['.ooo.','osffo','offfo','ossso','.ooo.'],{o:outline,s:shadow,f:skin});
 }
 function torso([x,y]){
  const length=Math.round(Math.hypot(x,y));
  g.save();g.rotate(Math.atan2(x,-y));
  for(let i=0;i<=length+1;i++){
   const w=i<2?3:i===2||i>=length?4:5;
   const v=i-length;
   stroke(g,[-w,v],[w,v],outline);
   if(i&&i<=length){
    stroke(g,[1-w,v],[w-1,v],shirt);
    stroke(g,[1-w,v],[2-w,v],seam);
    stroke(g,[w-2,v],[w-2,v],light);
   }
  }
  const colors={s:seam,c:shirt,l:light,t:trim};
  stamp(g,-3,-length-1,['ssssss','cllllc','scscsc'],colors);
  stamp(g,-4,-3,['lscccclc','slllllll','ssssssss'],colors);
  if(who==='leo')stamp(g,0,-length+2,['.tt.','tcct','.tt.'],colors);
  else stamp(g,1,-2,['ttt','.t.','t.t'],colors);
  g.restore();
 }
 function head([x,y]){
  if(!sheet)return;
  const image=profile(sheet,who,fit.look,Number(t%3.8>3.64));
  const chin=who==='leo'&&['principal','adidas'].includes(fit.look)?23:25;
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(tilts[id]||0);
  g.drawImage(image,-17,-chin);g.restore();
 }
 return {leg,arm,torso,head,skin};
}
