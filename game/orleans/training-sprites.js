import {stamp,stroke,strip} from '../costume-pixels.js';
import {kits} from './sportswear.js';
import {characterHeadPixel} from '../character-head.js';

const heads=new WeakMap();
const outline='#13111c';
const pants=[outline,'#282734','#434253'];
const jacket=[
 '...ooooooo...','..osltwtlso..','.olcctsccclo.','.olcccsccclo.',
 '.oscccscttlo.','.oscccsctclo.','.oscccsccclo.','.oscccsccsso.',
 '.oslllsllcso.','.oscccscccso.','.ossssssssso.','..ooooooooo..'
];
const tee=[
 '...ooooooo...','..osswwwsso..','.olccsssccso.','.olccccccsso.',
 '.osccccttlso.','.oscccctclso.','.oscccccclso.','.osccccccsso.',
 '.osllccclcso.','.ossssssssso.','.ollltttllso.','..ooototooo..'
];
const sneaker=['.ooo...','owtwwo.','oalwwwo','ooooooo'];
const frontShoe=['.ooo.','owlwo','owwwo','ooooo'];
// Extract only the character's existing hair and face. No resizing or redrawing
// of the glasses. Keep trailing locks behind the sleeves on seated poses.
function portrait(source,who,look,front,blink){
 let frames=heads.get(source);
 if(!frames){frames=[];heads.set(source,frames);}
 const key=2*Number(front)+blink;
 if(frames[key])return frames[key];
 const c=document.createElement('canvas');c.width=32;c.height=41;
 const g=c.getContext('2d'),row=front?0:1;
 g.drawImage(source,blink*32,row*48,32,41,0,0,32,41);
 const pixels=g.getImageData(0,0,32,41);
 for(let y=0;y<41;y++)for(let x=0;x<32;x++){
  const strand=who==='itza'&&(front?x<9||x>22:x<=(look==='boda'?14:11))&&y<39;
  if(!strand&&!characterHeadPixel(who,look,row,x,y))pixels.data[(y*32+x)*4+3]=0;
 }
 g.putImageData(pixels,0,0);
 frames[key]=c;return c;
}
const shades={principal:['#3c1829','#862833','#d84d48'],alternativo:['#231d2e','#453953','#836b92'],boda:['#251c29','#383240','#716376']};
export function trainingSprite(g,who,fit,sheet,q,sport,equipment){
 const {front,hip,shoulder,tilt,hand,elbow,knee,foot,farHand,farElbow,farFoot,farKnee,gear}=q;
 const itza=who==='itza';
 const kit=kits[fit.kit]||(sport?kits.black:null);
 const [seam,shirt,light,trim='#f7e0b7']=kit?kit.slice(1):itza?
  (fit.look==='boda'?['#ad826d','#fcead7','#fff8e6']:['#242437','#473b52','#7e6c80']):shades[fit.look]||kits.black.slice(1);
 const cloth={o:outline,c:shirt,l:light,s:seam,t:trim,w:itza?'#e8ac85':'#bf805b'};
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
  const start=[shoulder[0]+(front?5*sign:far?2:0),shoulder[1]+1];
  const pal=far?[outline,seam,shirt]:[outline,shirt,light];
  strip(g,start,bend,pal,3);strip(g,bend,end,pal,3);
  stroke(g,start,bend,pal[1],2);stroke(g,bend,end,pal[1],2);
  const [x,y]=end,angle=Math.atan2(y-bend[1],x-bend[0]);
  stamp(g,x-Math.cos(angle)*3-1,y-Math.sin(angle)*3-1,['ltt','scl','ssc'],cloth);
 }
 function grip(end){
  equipment.grip(end);
  stamp(g,end[0]-2,end[1]-2,['.ooo.','oflfo','offso','ossso','.ooo.'],skin);
 }
 if(!front){arm(farHand,farElbow,-1);grip(farHand);}
 leg(farFoot,farKnee,-1);leg(foot,knee,1);
 g.save();g.translate(Math.round(hip[0]),Math.round(hip[1]));
 g.rotate(Math.atan2(shoulder[0]-hip[0],hip[1]-shoulder[1]));
 stamp(g,-6,-10,itza?tee:jacket,cloth);g.restore();
 if(sheet){
  const blink=q.blink;
  const image=portrait(sheet,who,fit.look,front,blink);
  const chin=!itza&&['principal','adidas'].includes(fit.look)?(front?24:23):front?26:25;
  g.save();g.translate(Math.round(shoulder[0]),Math.round(shoulder[1]));g.rotate(tilt);
  g.drawImage(image,front?-16:-17,-chin);g.restore();
 }
 if(front)arm(farHand,farElbow,-1);
 arm(hand,elbow,1);
 equipment.front();
 if(front)grip(farHand);
 if(gear!=='plate')grip(hand);
}
