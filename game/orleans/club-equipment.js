import {stamp,stroke,strip} from '../costume-pixels.js';

// Brass ferrules, enamel frames, stitched pads and chrome hardware.
// Everything here is painted at the same resolution as a walking character.
export const pullGrip=Object.freeze([12,-34]);
const ink='#171621',gold='#ffc879',steel='#aaa39f',foam='#287872';
const frame=[ink,'#534552','#b48265'],chrome=[ink,steel,'#e3d6bb'],pad=[ink,foam,'#65b2a2'];
const pigments={o:ink,a:'#373042',m:'#59576a',h:'#98939d',w:'#fce8bc',b:'#ac6544',g:gold,
 t:foam,v:'#103541',s:'#5ba796',l:'#99e5c3',r:'#e1745c',p:'#e7ccad'};
const hub=['.ooo.','omwmo','ohbgo','oabao','.ooo.'];
const wheel=['....ooooo....','..oomhhhmoo..','.omhwaaaahmo.','.ohmaooooamo.','omaaomgmoaaao','oaaomgwgbomao','oaaohpbgboaho','omaombbbboamo','ohmaomamoaamo','.ommaoooahmo.','.oammmaammo.','..ooaammaoo..','....ooooo....'];
const dumb=['.oo.....oo.','omho...ohmo','oaho...omao','oghohhhomgo','obmowwwombo','oamo...omao','oamo...ohao','.oo.....oo.'];
const collar=['..ooo..','.ohwho.','omhoamo','oagoago','omaobmo','.omoho.','..ooo..'];
const consoleArt=['.ooooooooooooo.','ohhhhhhhhhhhhmo','omvvvvvvvvvvvmo','omvllvlsvvllvmo','omvssvvlslsvvmo','omvvvvvvvvvvvmo','oaaaggahharraao','.ooooooooooooo.'];
const towel=['.oooooooo.','opwwwwwwpo','owlsssswpo','oppppppppo','.oooooooo.','opwwwwwwpo','owssssswpo','oppppppppo','.oooooooo.'];
function pixel(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
const art=(g,x,y,rows)=>stamp(g,x,y,rows,pigments);
function bell(g,x,y,angle=0){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 art(g,-5,-4,dumb);g.restore();
}
export function mat(g,q){
 const teal=['bici','cinta','eliptica','movil'].includes(q.id);
 for(let i=0;i<15;i++){
  const w=34+Math.floor(i/4);
  pixel(g,-w,i-8,w*2,1,i===14?'#21162499':i===13?'#211e2a':teal?'#244a4e':'#392e3c');
  if(i===1||i===11)pixel(g,2-w,i-8,w*2-4,1,'#b899695c');
  if(i>0&&i<11)for(const sign of [-1,1])pixel(g,sign*(w-2),i-8,1,1,'#b8996990');
  if(i%2===0)for(let x=5-w+i%4;x<w-3;x+=5)pixel(g,x,i-8,2,1,'#fff4cb0c');
 }
 for(let j=0;j<3;j++)pixel(g,-26+j*4,4,3,1,gold);
 pixel(g,-19,-2,38,3,'#140f1f77');
}
export function apparatus(g,q,empty=false){
 const {id,gear,hand,farHand,foot,farFoot,p}=q;
 const beam=(a,b,w=3,colors=frame)=>strip(g,a,b,colors,w);
 const bolt=([x,y])=>art(g,x-2,y-2,hub);
 const base=(x,u,y=0)=>{
  beam([x,y-1],[u,y-1],3);
  for(const dx of [x,u])art(g,dx-4,y-2,['.ohhghho.','ommaaaamo','ooooooooo']);
 };
 const cushion=(x,y,u,v,thick=4)=>{
  beam([x,y],[u,v],thick,pad);
  stroke(g,[x,y+1],[u,v+1],'#18414b');
  if(y===v)for(let dx=x+2;dx<u;dx+=3)pixel(g,dx,y-1,1,1,'#78b69f');
 };
 function seat(back=true){
  base(-9,9);beam([-3,-2],[2,-8]);beam([-7,-2],[-7,-8],2,chrome);
  if(back){beam([-6,-6],[-10,-27]);cushion(-6,-11,-9,-26,5);}
  cushion(-6,-7,7,-7);bolt([-4,-4]);
 }
 function rack(x,y){
  beam([x,-2],[x,y],4);
  for(let i=y+5;i<-5;i+=4){pixel(g,x-1,i,2,2,ink);pixel(g,x,i+1,1,1,steel);}
  bolt([x,y]);bolt([x,-3]);
 }
 function stack(x,top,lift){
  base(x-6,x+6);rack(x+4,top);beam([x-4,-3],[x-4,top],1,chrome);
  beam([x-4,top],[x+4,top]);stroke(g,[x,top],[x,-3],steel);
  for(let j=0;j<8;j++){
   const y=-4-j*2-(j>2?Math.round(lift):0);
   pixel(g,x-5,y,11,2,ink);pixel(g,x-4,y,9,1,j===7?gold:'#62536a');
   pixel(g,x-1,y,2,1,j===3?'#ff9260':'#cdb796');
  }
  bolt([x,top]);
 }
 function cable(a,b){
  stroke(g,a,b,ink,2);stroke(g,a,b,'#b8a495');bolt(a);
 }
 function handle(pt){
  beam([pt[0],pt[1]-3],[pt[0],pt[1]+3],2,chrome);
  stroke(g,[pt[0],pt[1]-2],[pt[0],pt[1]+2],foam,2);
 }
 function stand(){
  // A two-level rack shared by a pair of lifters, behind their free hands.
  for(const x of [-33,-23])beam([x,-2],[x,-17],2);
  for(const y of [-6,-13]){
   beam([-35,y],[-21,y],2);
   for(const x of [-33,-28,-23])art(g,x-2,y-5,['.ooo.','ohhmo','ohgao','omabo','.ooo.']);
  }
  art(g,-33,-26,towel);
 }
 function back(){
  if(gear==='hang'||gear==='squat'){
   const y=gear==='hang'?-40:-32;
   for(const sign of [-1,1]){
    const x=sign*25;
    base(x-5,x+5);rack(x,y-5);
    beam([x,y+4],[sign*18,y-5],2);bolt([x,y]);
    if(gear==='squat')art(g,x-4,-11,collar);
   }
   beam([-24,y-5],[24,y-5],3);pixel(g,-7,y-6,14,2,gold);
   if(gear==='hang'){
    // Independent grips drop from the crosspiece, clear of both faces.
    for(const side of [-1,1]){
     const [x,h]=pullGrip;
     beam([side*24,y],[side*16,h],2,chrome);
     beam([side*17,h],[side*(x-2),h],2,pad);
     bolt([side*20,y-4]);
     pixel(g,side*16,h-1,1,3,gold);
    }
   }
   if(id==='gemelo')cushion(-10,-1,10,-1,2);
  }
  if(gear==='arms'||gear==='twins'||gear==='lat'){
   const top=gear==='lat'?-48:-40;
   for(const side of [-1,1]){
    stack(side*26,top,p*9);
    const anchor=[side*22,top],end=side===1?hand:farHand;
    if(gear==='arms'){
     beam(anchor,[side*17,-16]);beam([side*17,-16],end,2,chrome);bolt([side*17,-16]);
    }else cable(anchor,end);
    handle(end);
   }
   beam([-26,top],[26,top]);if(gear!=='twins')seat();
  }
  if(['high','low','row','lever'].includes(gear)){
   const high=gear==='high',lever=gear==='lever';
   stack(25,-39,8*p);
   if(gear==='row'||lever)seat(id!=='palanca');
   if(empty&&!lever&&gear!=='row'){
    base(-24,25);rack(-20,-39);beam([-20,-39],[25,-39]);
    cushion(-19,-17,-19,-30);
   }
   const pivot=[21,high?-38:gear==='low'?-4:gear==='row'?-15:id==='press'?-30:-4];
   if(lever){beam(pivot,hand,2,chrome);bolt(pivot);}else cable(pivot,hand);
   handle(hand);
  }
  if(id==='banca'||id==='inclinado'){
   base(-22,10);rack(-18,-29);beam([-18,-4],[-8,-7]);
   beam([5,-1],[3,-7]);cushion(-14,id==='banca'?-7:-15,0,-6);
   cushion(0,-6,6,-6);bolt([-2,-5]);art(g,-24,-13,collar);
  }
  if(id==='hip'||id==='bulgara'){
   base(-22,-7);for(const x of [-20,-10])beam([x,-2],[x,-7]);
   cushion(-23,-6,-7,-6);
  }
  if(id==='predicador'){
   seat(false);beam([10,-1],[10,-13]);cushion(5,-16,12,-11);bolt([10,-8]);
  }
  if(id==='hombro'){seat();cushion(0,-10,0,-27,9);}
  if(id==='extension'||gear==='sled')seat();
  if(id==='femoral'){base(-9,15);for(const x of [-7,13])beam([x,-2],[x,-8]);cushion(-9,-7,14,-7);}
  if(gear==='sled'){
   base(-12,25);beam([4,-2],[24,-23],4,chrome);rack(24,-24);
   cushion(-5,-8,-13,-21);
  }
  if(gear==='belt'){
   base(-23,23);beam([15,-2],[22,-31]);beam([21,-20],[11,-20],2);
   art(g,17,-34,consoleArt);cushion(-22,-3,22,-3,3);
   for(let j=0;j<9;j++)pixel(g,Math.floor((5*j-q.t*17.19+44)%44)-22,-5,2,1,'#e7d8ab');
  }
  if(gear==='cycle'||gear==='stride'){
   base(-14,18);beam([-12,-2],[13,-9],4,pad);beam([14,-3],[18,-24]);
   art(g,16,-31,consoleArt);art(g,6,-14,wheel);
   pixel(g,19+Math.floor(q.t*5),-28,1,2,'#ffe598');
   if(gear==='cycle'){
    beam([1,-4],[0,-13],2,chrome);cushion(-5,-13,3,-13,2);
    beam([17,-19],hand,2,pad);
   }
   pedal(farFoot,farHand);
  }
  if(['curl','martillo','corona','lateral'].includes(id))stand();
  if(empty&&['curl','martillo','hombro','lateral','corona'].includes(id)){
   for(const x of [-8,22])beam([x,-2],[x,-19],2);
   for(const y of [-5,-15]){
    beam([-10,y],[24,y],2);
    for(const x of [-4,8,20])bell(g,x,y-4);
   }
  }
  if(id==='movil'){art(g,21,-9,towel);art(g,15,-12,['.ooo.','.ogo.','ohsho','olsto','olsto','olsto','owwwo','ossto','olsto','otvvo','.ooo.']);}
 }
 function pedal(end,grip,near=false){
  const [x,y]=end;
  if(gear==='cycle')beam([5,-8],[x,y+2],1,chrome);
  beam([x-4,y+2],[x+5,y+2],1,pad);
  if(gear==='stride'){
   // Keep the linkage outside the knees. The handle and pedal pivot
   // around the same axle with the near and far cranks out of phase.
   const pivot=[13,-14];
   const lever=near?chrome:frame;
   beam([x+5,y+2],pivot,1,lever);beam(pivot,grip,1,lever);
   bolt(pivot);handle(grip);
  }
 }
 function front(){
  if(gear==='squat'){
   beam([-26,hand[1]],[26,hand[1]],1,chrome);
   for(const s of [-1,1])for(const x of [19,22]){
    beam([s*x,hand[1]-5],[s*x,hand[1]+5],2);pixel(g,s*x,hand[1],2,1,gold);
   }
  }
  if(gear==='plate'){
   const point=empty?id==='hip'?[10,-6]:[-16,-25]:hand;
   if(empty&&id!=='hip')beam([-18,-24],point,2,chrome);
   art(g,point[0]-6,point[1]-6,wheel);
  }
  if(gear==='roller'){
   const pivot=id==='extension'?[7,-8]:[-8,-8];
   beam(pivot,foot,2,chrome);bolt(pivot);art(g,foot[0]-3,foot[1]-3,collar);
  }
  if(gear==='sled'){
   beam([foot[0]+4,foot[1]+4],[foot[0]-1,foot[1]-4],4,pad);bolt([foot[0]+3,foot[1]+1]);
  }
  if(gear==='cycle'||gear==='stride'){pedal(foot,hand,true);if(gear==='cycle')bolt([5,-8]);}
 }
 function grip(pt){
  if(gear==='dumbbell'||gear==='hammer')bell(g,...pt,gear==='hammer'?Math.PI/2:0);
 }
 return {back,front,grip};
}
