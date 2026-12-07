import {createReefLife} from './reef-life.js';
import {drawCharacter} from './pair.js';

const W=640,H=360;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const TAU=2*Math.PI;
function polygon(ctx,color,points){
  ctx.fillStyle=color;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
}
const shellArt=['   aaa aaa   ',' acbcbcbcbca ','acbcbcbcbcbca','abbcbcbcbcbba',' abbbcccbbba ','  abbccc b a ','    abcca    ','     aaa     '];
function pixels(g,rows,colors){
  rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(colors[k]){g.fillStyle=colors[k];g.fillRect(x,y,1,1);}}));
}
function sprite(rows,colors){
  const c=document.createElement('canvas');c.width=Math.max(...rows.map(r=>r.length));c.height=rows.length;
  pixels(c.getContext('2d'),rows,colors);return c;
}
export function createReef(api){
  const bed=api.assetImage('/assets/game/reef/grotto.png'),shell=sprite(shellArt,{a:'#965c69',b:'#e8a992',c:'#ffead1'});
  const drawLife=createReefLife();
  let x=320,y=173,face=1,age=0,next=3,pearl=null,cx=0,cy=0,scale=1;
  let target=null,serial=0,effort=0,pitch=0,kickClock=0;
  let followerX=x-23,followerY=y+12;
  function near(){return !!pearl&&Math.hypot(x-pearl.x,y-pearl.y)<28;}
  function tick(dt,keys,vectors){
    age+=dt;
    if(!pearl&&age>=next){
      const angle=.7+serial*2.4;
      pearl={x:clamp(x+Math.cos(angle)*47,38,W-38),y:clamp(y+Math.sin(angle)*35,54,H-38)};
      serial++;
    }
    let dx=0,dy=0;
    for(const k of keys){dx+=vectors[k][0];dy+=vectors[k][1];}
    if(keys.size)target=null;
    if(target){dx=target.x-x;dy=target.y-y;}
    const length=Math.hypot(dx,dy);
    const blend=1-Math.exp(-dt*5);
    effort+=((length>.1?1:0)-effort)*blend;
    pitch+=((length>.1?clamp(dy/length,-1,1)*.48:0)-pitch)*blend;
    kickClock+=dt*(2+effort*4);
    if(length>.01){const step=target?Math.min(dt*75,length):dt*75;
      x=clamp(x+dx/length*step,22,W-22);y=clamp(y+dy/length*step,30,H-19);
      if(Math.abs(dx)>.1)face=Math.sign(dx);if(target&&step>=length)target=null;
    }
    const follow=1-Math.exp(-dt*6);
    followerX+=(x-face*20-followerX)*follow;
    followerY+=(y+13-followerY)*follow;
  }
  function draw(g,w,h,reduced){
    const t=reduced?0:age;
    scale=Math.max(w/W,h/H,.79);
    cx=clamp(x-w/scale/2,0,W-w/scale);cy=clamp(y-h/scale/2,0,H-h/scale);
    g.save();g.scale(scale,scale);g.translate(-cx,-cy);if(bed)g.drawImage(bed,0,0);
    else{g.fillStyle='#286e84';g.fillRect(0,0,W,H);}
    for(let i=0;i<9;i++){
      const bx=20+i*79+Math.sin(t*.33+i)*5;
      const ray=g.createLinearGradient(0,0,0,287);ray.addColorStop(0,'#d2ffe513');ray.addColorStop(1,'#e7ffdc00');
      polygon(g,ray,[[bx,0],[bx+7+i%3*5,0],[bx-48,289],[bx-99,289]]);
    }
    drawLife(g,t,x,y);
    // Catch the moving surface light in short, broken reflections on the sand.
    for(let i=0;i<36;i++){
      const px=299+i%9*6+Math.sin(t*.6+i)*4,py=294+Math.floor(i/9)*9+(i%3)*2;
      g.strokeStyle='#c0eee630';g.lineWidth=.7;g.beginPath();g.moveTo(px,py);
      g.quadraticCurveTo(px+4,py+2,px+7,py+Math.sin(t+i));g.stroke();
    }
    if(pearl){
      g.drawImage(shell,pearl.x-6,pearl.y-4);
      g.fillStyle='#fff6d3';const sy=pearl.y-10+Math.sin(t*3)*2;g.fillRect(pearl.x,sy-2,1,5);g.fillRect(pearl.x-2,sy,5,1);
    }
    for(const [index,who] of ['leo','itza'].entries()){
      const sx=index?followerX:x+face*9,sy=(index?followerY:y)+Math.sin(t*1.7+index)*1.6;
      const cycle=reduced?index:kickClock+index*1.9;
      g.save();g.translate(Math.round(sx),Math.round(sy));g.scale(face,1);g.rotate(reduced?0:pitch);const kick=Math.sin(cycle)*(2+effort*3);
      const accent=index?'#de8993':'#68b5af';
      // Wetsuit, flexed knees, flippers and bottle are assembled in swimming pose.
      polygon(g,'#243c50',[[-2,-5],[8,-4],[9,3],[0,6],[-14,9],[-24,5+kick],[-22,2+kick],[-13,4]]);
      polygon(g,'#35586a',[[-2,1],[6,2],[0,8],[-12,12],[-22,10-kick],[-22,7-kick],[-13,8]]);
      polygon(g,accent,[[-23,2+kick],[-22,6+kick],[-31,9+kick],[-34,7+kick]]);
      polygon(g,accent,[[-21,7-kick],[-21,11-kick],[-29,15-kick],[-32,13-kick]]);
      polygon(g,'#37566a',[[-7,-5],[1,-8],[8,-6],[10,-2],[7,4],[0,6],[-9,4],[-12,1]]);
      polygon(g,accent,[[-8,-4],[0,-7],[6,-5],[3,-2],[-5,0]]);
      polygon(g,'#182e40',[[-8,0],[3,-2],[5,1],[-5,3]]);
      g.fillStyle='#c1caaa';g.fillRect(-3,0,2,2);
      g.fillStyle='#203a4c';g.fillRect(-12,-9,16,6);g.fillStyle='#9ebbbd';g.fillRect(-11,-9,14,4);
      g.fillStyle='#d9e8cf';g.fillRect(-10,-9,10,1);g.fillStyle='#476877';g.fillRect(-2,-9,2,5);
      const reach=Math.cos(cycle*.5),elbow=[8+reach*2,6+reach*1.4],hand=[13+reach*4,4-reach*2];
      g.strokeStyle='#305666';g.lineWidth=3.2;g.beginPath();g.moveTo(3,2);g.lineTo(...elbow);g.lineTo(...hand);g.stroke();
      g.fillStyle='#e6b498';g.fillRect(Math.round(hand[0]),Math.round(hand[1]-1),3,2);
      g.save();g.translate(8,-5);g.scale(.67,.67);g.beginPath();g.rect(-15,-14,30,25);g.clip();
      drawCharacter(g,-16,-16,who,'right',0,api.getCharacterImage,api.getOutfits());g.restore();
      g.fillStyle='#18384d';g.fillRect(9,-6,9,4);g.fillStyle='#a3e9e3';g.fillRect(12,-6,5,2);
      g.strokeStyle='#233b46';g.lineWidth=1.5;g.beginPath();g.moveTo(16,-1);g.quadraticCurveTo(11,7,2,-6);g.stroke();
      g.restore();
      for(let j=0;j<5;j++){
        const breath=(t*16+index*19-j*3+80)%55;
        if(breath>38)continue;
        const rise=breath;g.strokeStyle='rgba(190,242,231,'+(.75-rise/65)+')';g.lineWidth=.7;
        g.beginPath();g.arc(sx+12*face+Math.sin(rise*.15)*2,sy-5-rise,1+j%2,0,TAU);g.stroke();
      }
    }
    g.restore();
    g.canvas.dataset.diverX=String((x-cx)*scale);g.canvas.dataset.diverY=String((y-cy)*scale);
  }
  return {tick,draw,near,hasShell:()=>!!pearl,seek(){if(pearl)target={...pearl};},
    tap(px,py){target={x:clamp(cx+px/scale,22,W-22),y:clamp(cy+py/scale,30,H-19)};},
    collect(){if(!near())return false;pearl=null;next=age+9;target=null;return true;}};
}
