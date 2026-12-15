import {stamp,strip,stroke} from './costume-pixels.js';
import {danceStep} from './dance.js';
import {progress} from './wedding-timeline.js';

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
function shoes(g,bride,kick,spread,bend){
 for(const s of [-1,1]){
  const up=Math.max(0,s*kick),x=s*(3+spread+up*.48),heel=46-up;
  if(!bride){
   const knee=[s*(3+spread*.5+bend*.63)+kick*.22,40-up*.5];
   strip(g,[s*2,35+bend],knee,suit,3);strip(g,knee,[x,heel-2],suit,3);
  }
  stamp(g,x-3,heel-2,bride?['.oppo.','opwwpo','.oooo.']:['.olcco.','olcccco','ooooooo'],bride?dress:black);
 }
}

const handInk={o:'#593236',s:'#c88768',f:'#f5bc95'};
function sleeve(g,bride,from,elbow,hand){
 const cloth=bride?skin:suit;
 strip(g,from,elbow,cloth,2);strip(g,elbow,hand,cloth,2);
 if(!bride){
  const dist=Math.hypot(elbow[0]-hand[0],elbow[1]-hand[1])||1;
  const u=(elbow[0]-hand[0])/dist,v=(elbow[1]-hand[1])/dist;
  stroke(g,[hand[0]+2.2*u+v,hand[1]+2.2*v-u],[hand[0]+2.2*u-v,hand[1]+2.2*v+u],'#fff3d8');
 }
 stamp(g,hand[0]-1.5,hand[1]-1.5,['.oo.','offo','ofso','.oo.'],handInk);
}
function head(g,sheet,bride,dir,flip,blink,tilt){
 g.save();g.translate(0,26);g.rotate(tilt);g.scale(flip?-1:1,1);g.translate(0,-26);
 const left=bride?(dir===0?-13:dir===1?-19:-16):-16;
 const f=blink&&dir!==2?32:0;
 // Use the original veil and the selected hair colour in every direction.
 if(bride&&dir===1)g.drawImage(sheet,f+3,74,13,14,left+3,26,13,14);
 if(bride&&dir===0){
  g.drawImage(sheet,f,26,6,11,left,26,6,11);
  g.drawImage(sheet,f+20,26,7,10,left+20,26,7,10);
 }
 if(bride&&dir===2)g.drawImage(sheet,f+10,130,12,4,left+10,34,12,4);
 g.drawImage(sheet,f,48*dir,32,bride&&dir===2?34:27,left,0,32,bride&&dir===2?34:27);
 g.restore();
}
function costume(g,bride,dir,flare,swing){
 if(bride){
  skirt(g,flare,swing);stamp(g,-6,26,bodice,satin);
  stamp(g,-3,33,['gggwggg'],dress);
 }else{
  stamp(g,-6,26,dir===2?tails:jacket,black);
  if(dir!==2)stamp(g,2,28,['.w.','wgw','.g.'],black);
 }
}
function dancer(g,sheet,bride,side,dist,dir,flip,beat,swirl,turn,blink,joinY,dip){
 const x=side*dist,step=Math.sin(beat);
 const bend=Math.pow(Math.sin(beat*.5),2)+dip*2;
 const lean=side*(Math.sin(beat/3)*.65+dip*(bride?3:-3));
 g.save();g.translate(x,0);
 shoes(g,bride,step*1.45,dip,bend);
 g.translate(lean,bend);
 const outside=[side*4,29],wrist=[side*(9+swirl*3),35+step*2-swirl*4];
 sleeve(g,bride,outside,[side*8,31],wrist);
 costume(g,bride,dir,swirl,step*1.4+turn*swirl*3);
 head(g,sheet,bride,dir,flip,blink,.038*step+dip*.28);
 const shoulder=[-side*3.5,29],elbow=[-side*(dist-8)-lean*.5,32+(joinY-30)*.55-bend];
 sleeve(g,bride,shoulder,elbow,[-x-lean,joinY-bend]);
 g.restore();
}
export function bridalStep(g,api,measure,still){
 const pose=danceStep(measure*2.4,still),leo=api.getWeddingImage('leo-walk'),itza=api.getWeddingImage('itza-walk');
 if(!leo||!itza)return {...pose,ready:false};
 const phase=still?0:measure%1,bar=Math.floor(measure)%16;
 const turn=[0,3,6,8,10,11,13].includes(bar),pulse=Math.sin(Math.PI*phase)**2;
 const spin=turn?pulse:0;
 const dip=still?0:progress(measure,14,14.82)-progress(measure,15.43,16);
 const dist=15+spin*4+Math.sin(measure*Math.PI)*.7-1.6*dip;
 const beat=phase*6*Math.PI,joinY=31-spin*7+Math.sin(beat)*.8;
 g.save();g.translate(0,-47);
 for(const bride of [false,true]){
  const side=bride?1:-1,twirl=turn&&bride===(bar!==3&&bar!==11);
  const dir=twirl?[1,0,0,1,2,2,1,1][pose.frame]:1;
  const flip=twirl&&pose.frame===3?!bride:bride;
  dancer(g,bride?itza:leo,bride,side,dist,dir,flip,beat,twirl?spin:0,side,
   !still&&(measure%2>1.91||dip>.75),joinY,dip);
 }
 stamp(g,-2,joinY-2,['.ooo.','osffo','offso','.ooo.'],handInk);
 g.restore();
 const spinning=turn&&pose.frame>=2&&pose.frame<=5;
 const name=spinning?'vuelta de la pareja':turn?pose.phase:'paso al costado';
 return {...pose,ready:true,phase:dip>.15?'reverencia':name};
}

// Front-facing choreography uses the same shoes, dress, veil and lapels
// as the waltz. The beat controls the knees, then the shoulders and wrists.
export function danceSolo(g,api,bride,{beat,move='samba',still=false,fall=0,rest=0}){
 const sheet=api.getWeddingImage(bride?'itza-walk':'leo-walk');
 if(!sheet)return;
 const side=bride?1:-1,b=still?0:beat+(bride?.13:0);
 const step=Math.sin(b*Math.PI),bounce=Math.sin(b*2*Math.PI),crazy=move!=='samba';
 const down=move==='floor',kneel=move==='fall';
 const bend=down?0:kneel?fall*5:(1+bounce)*.86;
 const kick=down?2*rest:kneel?0:step*(move==='kick'?5:2.2);
 const sway=down?Math.sin(b*1.7)*.32:kneel?0:step*(crazy?2.25:1.55);
 const open=move==='wave'||move==='jump';
 g.save();g.translate(0,-47);
 shoes(g,bride,kick,down?2:kneel?4*fall:.62,bend);
 g.translate(sway,bend);
 const arm=s=>{
  const inner=s===-side;
  let ex=s*10,ey=31+step*s*2,hx=s*14,hy=29+step*s*4;
  if(open){
   ey=26+bounce;ex=s*11;hx=s*15+step*2;hy=20+s*step*3;
  }else if(move==='kick'){
   hx=s*(11+step*3);hy=27-step*s*4;
  }else if(move==='clap'){
   ex=s*8;ey=32;hx=s*(1+7*(1-Math.cos(2*b*Math.PI))*.5);hy=28;
  }else if(kneel){
   ey=31+fall*4;hy=30+fall*8;hx=s*(14-3*fall);
  }else if(down){
   ex=s*10;ey=33;hx=s*(inner?17:17.5);hy=(inner?31:29)+bounce*.3;
  }
  sleeve(g,bride,[s*4,29],[ex,ey],[hx,hy]);
 };
 if(move!=='clap'){arm(-1);arm(1);}
 costume(g,bride,0,down?1.5:kneel?fall:Math.abs(kick)*.16,-sway*.94);
 head(g,sheet,bride,0,false,down?rest>.5:kneel?fall>.45:b%5<.38||move==='jump',down?-side*.075:.074*step+fall*side*.17);
 if(move==='clap'){arm(-1);arm(1);}
 if(down){
  stamp(g,-2,23,['s..s','.ss.'],{s:bride?'#a95b56':'#653531'});
 }
 g.restore();
}

// The fork and the crumb travel with the hand. Leo gets caught sneaking
// the first bite, then Itza tries hers on the other side of the cake.
export function cakeBite(g,api,bride,t){
 const sheet=api.getWeddingImage(bride?'itza-walk':'leo-walk');
 if(!sheet)return;
 const sign=bride?-1:1,local=t-(bride?2.35:.14);
 const reach=progress(local,.12,.93)-progress(local,2.46,3.23);
 const taste=progress(local,1.08,1.89)-progress(local,2.32,2.95);
 const wrist=[sign*(3+10*reach-7*taste),36-4*reach-6*taste];
 const tip=[wrist[0]+sign*(5-2*taste),wrist[1]-2-taste*2];
 g.save();g.translate(0,-47);
 shoes(g,bride,0,0,0);
 costume(g,bride,1,0,0);
 head(g,sheet,bride,1,bride,local>1.84&&local<2.46,sign*(reach*.115-.09*taste));
 stroke(g,wrist,tip,'#482b37',2);stroke(g,wrist,tip,'#fff3dd');
 sleeve(g,bride,[0,29],[sign*(1+5*reach-2*taste),34+taste],wrist);
 if(local>.95&&local<2.04){
  stamp(g,tip[0]-2,tip[1]-3,['..r..','.www.','wcccw','.ggg.'],{...dress,r:'#be3856'});
 }
 g.restore();
}
