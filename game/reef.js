import {drawCharacter} from './pair.js';

const W=640,H=360;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const TAU=2*Math.PI;
function polygon(ctx,color,points){
  ctx.fillStyle=color;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
}
function seabed(){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d');let seed=48219;
  const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const sky=g.createLinearGradient(0,0,0,H);
  for(const [stop,color] of [[0,'#94e6d5'],[.16,'#379da7'],[.48,'#196685'],[.77,'#244465'],[1,'#142d48']])sky.addColorStop(stop,color);
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  const light=g.createRadialGradient(340,-12,1,340,10,300);
  light.addColorStop(0,'#c6ffdb9c');light.addColorStop(1,'#b5ffea00');
  g.fillStyle=light;g.fillRect(0,0,W,H);
  for(let i=0;i<300;i++){
    const x=rnd()*W,y=rnd()**2*22;
    g.fillStyle=i%2?'#d0fae363':'#237b943d';g.fillRect(x,y,3+rnd()*18,1);
  }
  function floor(x,layer){return 256+layer*22+19*Math.sin(x/84+.6*layer)+17*Math.sin(x/48+layer);}
  function coral(x,y,height,angle,depth,colors){
    if(depth===0)return;
    const endX=x+Math.sin(angle)*height,endY=y-Math.cos(angle)*height;
    const thick=Math.max(1,depth*1.1);
    polygon(g,colors[0],[[x-thick,y],[x+thick,y],[endX+thick*.5,endY],[endX-thick*.5,endY]]);
    g.strokeStyle=colors[1];g.lineWidth=Math.max(1,thick*.55);g.beginPath();g.moveTo(x-thick*.5,y);g.lineTo(endX,endY);g.stroke();
    if(depth===1){g.fillStyle=colors[2];g.fillRect(endX-1,endY-1,2,3);return;}
    coral(endX,endY,height*(.56+rnd()*.21),angle-.22-rnd()*.59,depth-1,colors);
    coral(endX,endY,height*(.57+rnd()*.23),angle+.2+rnd()*.6,depth-1,colors);
  }
  const coralColors=[['#834963','#df7187','#ffbdab'],['#9c593e','#e69a61','#ffe4aa'],['#63517b','#ab83b1','#e2b5d5'],['#256069','#57a092','#a0d7b2']];
  for(let layer=0;layer<4;layer++){
    const edge=[];for(let x=-6;x<W+8;x+=5)edge.push([x,floor(x,layer)+rnd()*3]);
    polygon(g,['#34617a','#315e71','#354d65','#302f4b'][layer],[...edge,[W,H],[0,H]]);
    for(let i=0;i<170;i++){
      const x=rnd()*W,y=floor(x,layer)+rnd()*21;
      const size=1+rnd()*(layer+1)*2;
      polygon(g,['#488699','#447a81','#566678','#635469'][layer],[[x,y],[x+size,y-2],[x+size*2,y],[x+size,y+1]]);
    }
    for(let i=0;i<20;i++){
      const x=rnd()*W,y=floor(x,layer)+4;
      coral(x,y,4+rnd()*(5+layer*2),rnd()*.7-.35,layer<2?3:4,layer<2?['#305d73','#477b85','#64929b']:coralColors[Math.floor(rnd()*4)]);
    }
  }
  // Fringing reefs rise in tiers. Lit rock faces, polyps, sea grass and
  // tube sponges give each shelf a distinct outline at the native pixel scale.
  for(const [base,ground,span] of [[70,246,104],[525,232,96],[194,326,84],[448,339,109],[619,298,80]]){
    for(let i=0;i<44;i++){
      const ox=(rnd()-.5)*span,rx=4+rnd()*15,ry=rx*(.45+rnd()*.36);
      const px=base+ox,py=ground-Math.cos(ox/span*Math.PI)*18+rnd()*16;
      polygon(g,'#233c52',[[px-rx,py],[px-rx*.7,py-ry],[px+rx*.35,py-ry*1.3],[px+rx,py-2],[px+rx*.6,py+5],[px-rx*.5,py+5]]);
      polygon(g,'#486876',[[px-rx,py],[px-rx*.7,py-ry],[px+rx*.35,py-ry*1.3],[px+rx*.65,py-ry*.65],[px-rx*.3,py-ry*.42]]);
      for(let j=0;j<7;j++){g.fillStyle=j%2?'#73938d':'#314b62';g.fillRect(px-rx*.3+rnd()*rx,py-ry+rnd()*ry,1+rnd()*2,1);}
      if(i%6===0)coral(px,py-ry,8+rnd()*8,rnd()*.5-.25,4,coralColors[i%4]);
      if(i%4===0){
        for(let j=0;j<4;j++){
          const tx=px+j*2-3,ty=py-ry-4-rnd()*8;
          g.fillStyle='#8c657a';g.fillRect(tx,ty,3,py-ry-ty+2);
          g.fillStyle='#d4a296';g.fillRect(tx,ty,3,1);g.fillStyle='#543950';g.fillRect(tx+1,ty,1,1);
        }
      }
      if(i%3===0){
        for(let j=0;j<4;j++){const tx=px+j*2,ty=py-ry-2;
          polygon(g,j%2?'#57998c':'#34716e',[[tx,ty+2],[tx-2,ty-5],[tx+2,ty-9-rnd()*8],[tx,ty-4],[tx+2,ty]]);
        }
      }
    }
  }
  for(let i=0;i<740;i++){
    const y=rnd()*H;g.fillStyle=i%2?'#a7f4dd39':'#184b6338';g.fillRect(rnd()*W,y,1,i%6===0?2:1);
  }
  // Foreground rock shelves and sea fans frame the open swimming corridor.
  for(const side of [0,W]){
    const sign=side===0?1:-1;
    for(let i=0;i<19;i++){
      const y=46+i*15,x=side+sign*(6+25*Math.sin(i/3)+rnd()*13);
      polygon(g,'#243649',[[side,y-24],[x,y-10],[x+sign*11,y+5],[side,y+24]]);
      polygon(g,'#405465',[[side,y-18],[x,y-10],[x-sign*4,y-5],[side,y-10]]);
      if(i%3===1)coral(x,y,8+rnd()*8,sign*.65,4,coralColors[i%4]);
    }
  }
  return canvas;
}
const fishArt=['      dd     ','    dyyyd    ','d  dyyyyyd   ','yd wywyybed  ','yydywywyyydd ','yd wywyyyd   ','d   dyyyd    ','      dd     '];
const shellArt=['   aaa aaa   ',' acbcbcbcbca ','acbcbcbcbcbca','abbcbcbcbcbba',' abbbcccbbba ','  abbccc b a ','    abcca    ','     aaa     '];
function pixels(g,rows,colors){
  rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(colors[k]){g.fillStyle=colors[k];g.fillRect(x,y,1,1);}}));
}
function sprite(rows,colors){
  const c=document.createElement('canvas');c.width=Math.max(...rows.map(r=>r.length));c.height=rows.length;
  pixels(c.getContext('2d'),rows,colors);return c;
}
export function createReef(api){
  const bed=seabed(),shell=sprite(shellArt,{a:'#965c69',b:'#e8a992',c:'#ffead1'});
  const fish=['#edac47','#d47858','#7bd3b9'].map(y=>sprite(fishArt,{y,d:'#33455a',w:'#ffe9b7',b:'#fff4d7',e:'#242d44'}));
  let x=320,y=173,face=1,age=0,next=3,pearl=null,cx=0,cy=0,scale=1;
  let target=null,serial=0;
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
    if(length>.01){const step=target?Math.min(dt*75,length):dt*75;
      x=clamp(x+dx/length*step,22,W-22);y=clamp(y+dy/length*step,30,H-19);
      if(Math.abs(dx)>.1)face=Math.sign(dx);if(target&&step>=length)target=null;
    }
  }
  function draw(g,w,h,reduced){
    const t=reduced?0:age;
    scale=Math.max(w/W,h/H,.79);
    cx=clamp(x-w/scale/2,0,W-w/scale);cy=clamp(y-h/scale/2,0,H-h/scale);
    g.save();g.scale(scale,scale);g.translate(-cx,-cy);g.drawImage(bed,0,0);
    for(let i=0;i<9;i++){
      const bx=20+i*79+Math.sin(t*.33+i)*5;
      const ray=g.createLinearGradient(0,0,0,287);ray.addColorStop(0,'#d2ffe530');ray.addColorStop(1,'#e7ffdc00');
      polygon(g,ray,[[bx,0],[bx+7+i%3*5,0],[bx-48,289],[bx-99,289]]);
    }
    for(let i=0;i<25;i++){
      const f=fish[i%3],dir=i%5===0?-1:1;
      const fx=((80+i*93+t*(7+i%6)*dir)%(W+32)+W+32)%(W+32)-16;
      const fy=69+(i*41)%202+Math.sin(t*1.4+i)*3;
      g.save();g.translate(Math.round(fx),Math.round(fy));g.scale(dir*(i%4===0?1.4:.85),i%4===0?1.4:.85);g.drawImage(f,0,0);g.restore();
    }
    if(pearl){
      g.drawImage(shell,pearl.x-6,pearl.y-4);
      g.fillStyle='#fff6d3';const sy=pearl.y-10+Math.sin(t*3)*2;g.fillRect(pearl.x,sy-2,1,5);g.fillRect(pearl.x-2,sy,5,1);
    }
    for(const [index,who] of ['leo','itza'].entries()){
      const sx=x+face*(index?11:-16),sy=y+index*12+Math.sin(t*2+index)*2;
      g.save();g.translate(Math.round(sx),Math.round(sy));g.scale(face,1);const kick=Math.round(Math.sin(t*4+index)*2);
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
      g.fillStyle='#305666';g.fillRect(3,3,11,3);g.fillStyle='#e6b498';g.fillRect(13,3,3,3);
      g.save();g.translate(8,-5);g.scale(.67,.67);g.beginPath();g.rect(-15,-14,30,25);g.clip();
      drawCharacter(g,-16,-16,who,'right',0,api.getCharacterImage,api.getOutfits());g.restore();
      g.fillStyle='#18384d';g.fillRect(9,-6,9,4);g.fillStyle='#a3e9e3';g.fillRect(12,-6,5,2);
      g.strokeStyle='#233b46';g.lineWidth=1.5;g.beginPath();g.moveTo(16,-1);g.quadraticCurveTo(11,7,2,-6);g.stroke();
      g.restore();
      for(let j=0;j<4;j++){
        const rise=(t*14+j*11)%42;g.strokeStyle='#c1f2e5aa';g.lineWidth=.7;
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
