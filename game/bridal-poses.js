import {stamp,strip,stroke} from './costume-pixels.js';
import {danceStep} from './dance.js';

const faceInk={d:'#221e24',b:'#63413a',w:'#fff3df',e:'#38282d',r:'#e39980',s:'#e5af88',m:'#a75c54',l:'#cb8b68'};
const eyes=['dddddsssddddd','dweesdddsweed','deewsdsdseewd','dseedsssdseed','sdddsssssddds'];
const closed=['dddddsssddddd','dsssdddddsssd','deeesdsdseeed','dsssdsssdsssd','sdddsssssddds'];
const groomInk={...faceInk,s:'#c78768',e:'#34242a',m:'#733b35',r:'#c77c64'};
const expressions=new WeakMap();
export function ceremonySheet(source,id){
 if(!source||!['welcome','celebrate','end'].includes(id))return source;
 if(expressions.has(source))return expressions.get(source);
 // Compose once before the camera zoom so the old eyes never bleed through.
 const c=document.createElement('canvas');c.width=source.width;c.height=source.height;
 Object.assign(c.dataset,source.dataset);
 const g=c.getContext('2d');g.drawImage(source,0,0);
 for(let frame=0;frame<c.width/64;frame++){
  const blink=id==='celebrate'?frame===2:frame===1;
  const bench=id==='end';
  const groomLeft=frame*64+(bench?17:id==='celebrate'?15:14);
  const groomBlink=id==='celebrate'?frame>0:blink;
  stamp(g,groomLeft,bench?14:15,[
   'ddddddssdddddd',
   groomBlink?'dssssddddssssd':'dsweesddeewssd',
   groomBlink?'dseeedssdeeesd':'dseesdssdseesd',
   groomBlink?'dssssdssdssssd':'dseesdssdseesd',
   'sddddssssdddds',
   '.ssssmssmssss.',
   '..ssssmmssss..'
  ],groomInk);
  const left=frame*64+(bench?34:32),top=(bench?14:15)+(blink&&id!=='celebrate'?1:0);
  stamp(g,left,top-2,['.bbbsssssbbb.','.sssssssssss.',...(blink?closed:eyes),
   'rrsslssslssrr','.ssssmmmssss.','..sssssssss..'],faceInk);
  if(!bench&&!(id==='celebrate'&&frame===2)){
   stamp(g,left+3,top+8,['lddddddl','.sllls.','.swwws.','..sws..'],faceInk);
  }
 }
 expressions.set(source,c);
 return c;
}
const suit=['#17121c','#302936','#504551'],skin=['#613635','#dda17f','#ffcca3'];
const dress={o:'#40252a',s:'#b98477',p:'#e3b99f',c:'#ffebda',w:'#fff8e9',g:'#ca8a47'};
const black={o:suit[0],c:suit[1],l:suit[2],s:'#25232b',w:'#ffefda',g:'#dfa450'};
const jacket=['...oowgwoo...','..olcwgwclo..','.olccwgwcclo.','..occwgwcco..','..olccgccco..','..olccgccco..','..occcoccco..','..olccgccco..','..occcoccco..','.occco.occo..'];
const tails=['...ooooooo...','..olllllllo..','.olccccccclo.','..olcccccso..','..olcccccso..','..occccccso..','..occccccso..','..olcccccso..','..occcoccco..','.occco.occo..'];
const bodice=['...soffos...','..wpfssfpw..','..pwwppwwp..','..swwwwwws..','..spwcwcps..','...pwccwp...','...sgwwgs...','..pcwwwwcp..'];
const satin={...dress,f:'#e4ad88'};
function skirt(g,swirl,swing){
 // Open the folds from the waist, keeping the hem just above the shoes.
 for(let j=0;j<12;j++){
  const u=j/11,w=4+Math.round((6+swirl*4)*u),dx=Math.round(swing*u*u);
  for(let i=-w;i<=w;i++){
   const wave=Math.cos(i/w*9+u*swing*.4),edge=Math.abs(i)===w;
   const tone=edge?'o':j===11?(wave>.3?'s':'o'):wave>.77?'p':wave<-.25?'w':'c';
   g.fillStyle=dress[tone];g.fillRect(dx+i,34+j-(Math.abs(i)>w*.75&&j>8?1:0),1,1);
  }
 }
}
function footwork(g,bride,stride){
 for(const side of [-1,1]){
  const x=side*3+stride*side,heel=46-(side*stride<0?1:0);
  if(!bride)strip(g,[side*2,36],[x,heel-2],suit,3);
  stamp(g,x-3,heel-2,bride?['.oppo.','opwwpo','.oooo.']:['.olcco.','olcccco','ooooooo'],bride?dress:black);
 }
}
function dancer(g,sheet,bride,side,dist,dir,flip,beat,swirl,turn,blink,joinY){
 const x=side*dist,step=Math.sin(beat),sway=Math.round(step*1.8);
 const suitArm=bride?skin:suit;
 g.save();g.translate(x,0);
 const shoulder=[-side*4,29],elbow=[-side*(dist-6),Math.round(32+(joinY-30)*.55)];
 const outside=[side*4,29],wrist=[side*(8+swirl*3),36+Math.round(step*2)-swirl*2];
 strip(g,outside,wrist,suitArm,2);
 stamp(g,wrist[0]-1,wrist[1]-1,['.oo.','ofso','offo','.oo.'],{o:'#533234',f:bride?'#edb690':'#c88768',s:'#fac7a2'});
 footwork(g,bride,sway);
 if(bride){skirt(g,swirl,Math.round(step*2+turn*swirl*3));stamp(g,-6,26,bodice,satin);}
 else stamp(g,-6,26,dir===2?tails:jacket,black);
 if(bride&&dir===1)stamp(g,-3,25,['osssso','osffso','osffso','.owwo.'],satin);
 g.save();if(flip)g.scale(-1,1);
 if(bride&&dir===1)g.translate(0,1);
 const left=bride?(dir===0?-13:dir===1?-19:-16):-16;
 const frame=blink&&dir!==2?32:0;
 if(bride&&dir===1)g.drawImage(sheet,frame+3,74,13,14,left+3,26,13,14);
 if(bride&&dir===0){
  g.drawImage(sheet,frame,26,6,11,left,26,6,11);
  g.drawImage(sheet,frame+20,26,7,10,left+20,26,7,10);
 }
 if(bride&&dir===2)g.drawImage(sheet,frame+10,130,12,4,left+10,34,12,4);
 const height=bride&&dir===2?34:27;
 g.drawImage(sheet,frame,48*dir,32,height,left,0,32,height);
 g.restore();
 strip(g,shoulder,elbow,suitArm,2);
 strip(g,elbow,[-side*(dist-1),joinY],suitArm,2);
 if(!bride)stroke(g,[-side*(dist-3),joinY-1],[-side*(dist-3),joinY+1],'#fff0db');
 g.restore();
}
const frames=new WeakMap();
export function bridalStep(g,api,measure,still){
 const pose=danceStep(measure*2.4,still),leo=api.getWeddingImage('leo-walk'),itza=api.getWeddingImage('itza-walk');
 if(!leo||!itza)return {...pose,ready:false};
 let c=frames.get(itza);
 if(!c){c=document.createElement('canvas');c.width=96;c.height=52;frames.set(itza,c);}
 const p=c.getContext('2d');p.clearRect(0,0,96,52);p.save();p.translate(48,2);
 const phase=still?0:measure%1,turn=Math.floor(measure)%2?1:-1;
 const pulse=Math.sin(Math.PI*phase)**2,dist=16+Math.round(4*pulse);
 const beat=phase*6*Math.PI;
 const joinY=31-Math.round(pulse*6+Math.sin(beat));
 for(const bride of [false,true]){
  const side=bride?1:-1,spin=side===-turn;
  const dir=spin?[1,1,0,1,2,2,1,1][pose.frame]:1;
  const flip=spin&&pose.frame===3?!bride:bride;
  dancer(p,bride?itza:leo,bride,side,dist,dir,flip,beat,spin?Math.round(pulse):0,turn,
   !still&&measure%2>1.91,joinY);
 }
 stamp(p,-2,joinY-2,['.ooo.','osffo','offso','.ooo.'],{o:'#633c39',s:'#c88768',f:'#f5bc95'});
 p.restore();g.drawImage(c,-48,-49);
 return {...pose,ready:true};
}
