import {pets} from './pets.js';
export const giraffeArt=pets.giraffe.art;
const smooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
export function affection(t,duration=3.4){return smooth(t/.95)*smooth((duration-t)/.85);}

// The original 64×96 sprite faces left. Joint pivots are in its source pixels.
export function drawGiraffe(g,image,{x,y,scale=1,t=0,mode='idle',bend=0,tilt=0,right=false,kick=0,riders=null}){
  if(!image)return {x,y};
  const flight=mode==='flight',nap=mode==='sleep',stride=mode==='walk'||flight;
  const nod=mode==='graze'?.48+.18*Math.sin(t*1.8):nap?.22:mode==='watch'?.12:0;
  const angle=-bend*1.16-nod+.035*Math.sin(t*(flight?2.7:1.2));
  const bob=Math.sin(t*(stride?4.2:1.7))*(stride?.85:.42)+(nap?2:0);
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-scale:scale,scale);
  g.translate(0,-34);g.rotate(tilt);g.translate(-39,-48+bob);
  function crop(sx,sy,w,h,dx=sx,dy=sy){g.drawImage(image,sx,sy,w,h,dx,dy,w,h);}
  function joint(px,py,angle,fn){g.save();g.translate(px,py);g.rotate(angle);g.translate(-px,-py);fn();g.restore();}
  // Rear legs precede the torso. Each knee follows its own hip.
  for(const [i,[left,w,hip]] of [[39,8,44],[47,8,50],[23,9,29],[32,7,35]].entries()){
    const phase=t*(flight?3:4.5)+i*2.7;
    const swing=stride?Math.sin(phase)*.16+(flight?.19+kick*.14:0):0;
    joint(hip,59,swing,()=>{crop(left,59,w,12);joint(hip,70,stride?Math.max(0,Math.cos(phase))*.25:0,()=>crop(left,70,w,13));});
  }
  joint(54,49,-.12+.14*Math.sin(t*(bend?5:2.2)),()=>crop(55,48,9,24));
  crop(23,45,34,17);
  // Neck overlaps the shoulder under rotation. The separate head keeps the ears and jaw articulated.
  joint(34,48,angle,()=>{
    crop(24,28,20,20);crop(20,18,12,15);
    joint(23,26,.06*Math.sin(t*1.9)+bend*.07,()=>{
      crop(0,14,28,21);crop(2,35,16,9,2,35+(mode==='feed'?Math.round(Math.sin(t*12)*.7):0));
      if(nap||bend>.65||t%4.8<.16){
        g.fillStyle='#edad60';g.fillRect(13,31,4,4);g.fillStyle='#6e402a';g.fillRect(13,33,3,1);
      }
      if(Math.sin(t*2.5)>.66){g.fillStyle='#e9a454';g.fillRect(2,25,4,2);}
    });
  });
  if(riders)riders(g);
  g.restore();
  const hx=34+(9-34)*Math.cos(angle)-(39-48)*Math.sin(angle);
  const hy=48+(9-34)*Math.sin(angle)+(39-48)*Math.cos(angle);
  return {x:x+(right?-1:1)*(hx-39)*scale,y:y+(hy-82+bob)*scale};
}
export function heart(g,x,y,size,alpha){
  g.save();g.globalAlpha*=alpha;g.translate(Math.round(x),Math.round(y));g.scale(size,size);
  g.fillStyle='#b96172';g.fillRect(0,0,2,2);g.fillRect(3,0,2,2);g.fillRect(0,1,5,2);g.fillRect(1,3,3,1);g.fillRect(2,4,1,1);
  g.fillStyle='#ffcbba';g.fillRect(1,0,1,1);g.restore();
}
export function drawCare(g,muzzle,hand,t,feed=false){
  const amount=affection(t);
  const hx=hand.x+(muzzle.x-hand.x)*amount,hy=hand.y+(muzzle.y-hand.y)*amount+Math.sin(t*9)*amount*1.6;
  g.strokeStyle='#a7755b';g.lineWidth=2;g.beginPath();g.moveTo(hand.x,hand.y);g.lineTo(hx,hy);g.stroke();g.lineWidth=1;
  g.fillStyle='#e9b38f';g.fillRect(Math.round(hx)-2,Math.round(hy)-1,4,3);
  if(feed&&t<2.35){
    g.save();g.translate(hx,hy);g.scale(1-smooth((t-1.45)/.9)*.85,1);
    g.fillStyle='#658356';g.fillRect(-3,-3,8,3);g.fillStyle='#a8be76';g.fillRect(-2,-4,4,2);g.fillRect(3,-5,3,2);g.restore();
  }
  for(let i=0;i<4;i++){
    const p=(t-.6-i*.38)/1.15;if(p<0||p>1)continue;
    heart(g,muzzle.x-4+i*3+Math.sin(p*4+i)*3,muzzle.y-8-p*16,.65+(i%2)*.25,Math.sin(p*Math.PI));
  }
}
export function seatedRiders(g,actors,time,amount=1){
  for(const [i,who] of ['leo','itza'].entries()){
    const img=actors(who);if(!img)continue;
    g.save();const x=32+i*16,y=48-i*2;
    g.translate(x,y);g.scale(-.80*amount,.80*amount);
    const frame=(time+i*.75)%4.2<.13?1:0,sx=32*frame;
    g.drawImage(img,sx,48,32,34,-16,-33,32,34);
    g.drawImage(img,sx+7,82,16,5,-7,0,16,5);
    g.drawImage(img,sx+10,87,8,7,3,3,8,7);g.restore();
  }
}
