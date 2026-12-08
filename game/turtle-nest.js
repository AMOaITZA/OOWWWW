const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
function shape(g,color,pts){
  g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();
}
function hatchling(g,t,i,water){
  const beat=t*(water?6.4:4.6)+i*2.1,wave=Math.sin(beat);
  for(const side of [-1,1]){
    const paddle=Math.sin(beat+(side===1?1.45:0));
    shape(g,'#44695e',[[side*2,-2],[side*5,-3-paddle*2],[side*7,-2-paddle*3],[side*5,1],[side*2,2]]);
    shape(g,'#90b395',[[side*3,-2],[side*6,-2-paddle*2],[side*4,-1]]);
    shape(g,'#577b68',[[side*2,2],[side*4,3],[side*5,5+wave],[side*3,5]]);
  }
  g.save();g.translate(0,wave*.45);
  shape(g,'#364f47',[[-4,-2],[-2,-4],[2,-4],[4,-2],[4,2],[2,5],[-2,4],[-4,2]]);
  shape(g,'#829c70',[[-3,-2],[0,-3],[3,-1],[2,2],[0,4],[-3,2]]);
  g.fillStyle='#aec094';g.fillRect(-2,-2,2,2);g.fillRect(1,0,1,2);
  g.fillStyle='#627f63';g.fillRect(-2,1,2,1);g.fillRect(0,-1,2,1);
  g.fillStyle='#557967';g.fillRect(-2,-6,4,4);g.fillStyle='#b9c9a0';g.fillRect(-1,-6,2,2);
  g.fillStyle='#344442';g.fillRect(-2,-5,1,1);g.fillRect(1,-5,1,1);g.restore();
}
function gull(g,x,y,height,t,bank,scale,scared){
  g.save();g.fillStyle='#5f55544d';g.beginPath();g.ellipse(x+height*.15,y,scale*(8+height*.035),scale*2.4,0,0,7);g.fill();
  g.translate(Math.round(x),Math.round(y-height));g.scale(scale,scale);g.rotate(bank);
  const flap=Math.sin(t*(scared?9:5)),glide=.5+.5*Math.sin(t*1.4),tip=flap*(1-glide)*8-3;
  for(const side of [-1,1]){
    shape(g,'#6b7279',[[0,0],[side*6,-4],[side*13,tip-3],[side*19,tip-1],[side*13,tip+1],[side*6,2],[0,3]]);
    shape(g,'#e6e2d5',[[0,-1],[side*6,-5],[side*12,tip-3],[side*15,tip-2],[side*10,tip],[side*4,1]]);
  }
  shape(g,'#f1ead6',[[-4,2],[-1,-1],[4,-2],[6,0],[4,3],[0,4],[-5,4]]);
  g.fillStyle='#d9a45e';g.fillRect(5,0,4,1);g.fillStyle='#444c51';g.fillRect(4,-1,1,1);g.restore();
}
export function createNest({onGull}={}){
  let age=0,distance=0,lane=1,position=1,birdLane=1,approach=0,retreat=0,releaseAt=0,swim=0;
  let phase='idle',delay=0;
  function start(){age=distance=approach=retreat=swim=0;lane=position=birdLane=1;phase='eggs';delay=2.6;}
  function flyAway(){releaseAt=approach;retreat=1.3;}
  function tick(dt){
    if(phase==='idle')return;age+=dt;retreat=Math.max(0,retreat-dt);
    if(phase==='sea'){swim+=dt;return;}
    if(phase==='eggs'){if(age>=1.8)phase='walk';return;}
    if(phase!=='walk')return;
    position+=(lane-position)*Math.min(1,dt*6);distance=Math.min(1,distance+dt/17);
    if(distance===1){phase='sea';return;}
    if(delay>0){delay-=dt;if(delay<=0){approach=0;birdLane=lane;onGull?.();}}
    else{
      approach+=dt;
      if(approach>=2.3){
        flyAway();if(Math.abs(position-birdLane)<.48){phase='shelter';return;}
        delay=2.4;approach=0;
      }
    }
  }
  function draw(ctx,width,baseline,shoreY=baseline-43){
    if(phase==='idle')return;
    const s=clamp(width/330,.85,1.6),step=width*.19,foot=baseline-9,foam=Math.max(30,shoreY);
    const dir=foam>foot?1:-1,center=width/2+(position-1)*step;
    const cy=foot+(foam-foot)*distance;
    ctx.save();ctx.imageSmoothingEnabled=false;
    for(let i=0;i<3;i++){
      const k=age+i*1.6,lag=(1-Math.cos(distance*Math.PI*2))*.5;
      const y=cy+dir*(Math.sin(k*3)*.65*lag-i*1.6*lag+Math.min(swim,3)*7)+(i%2)*3;
      const x=center+(i-1)*15*s+Math.sin(k*1.2+i)*1.8*lag+Math.sin(swim*1.5+i)*Math.min(3,swim);
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);
      if(phase==='eggs'){
        const crack=age> .75+i*.18;
        ctx.rotate(crack?Math.sin(age*16+i)*.12:0);
        shape(ctx,'#b69473',[[-4,2],[-4,-2],[-2,-5],[1,-6],[4,-3],[5,1],[3,4],[-2,4]]);
        shape(ctx,'#f3e2bb',[[-3,1],[-3,-2],[-1,-5],[2,-4],[3,-1],[2,2],[-1,3]]);
        if(crack)shape(ctx,'#968370',[[-3,-2],[-1,-1],[0,-3],[1,-1],[3,-1],[1,0],[-1,-.5]]);
        if(age>1.45+i*.08){ctx.fillStyle='#79917a';ctx.fillRect(-1,-4,3,2);}
      }else{
        if(distance<.94)for(let j=1;j<=4;j++){ctx.fillStyle='rgba(151,128,91,'+(.36-j*.06)+')';ctx.fillRect(-3+Math.sin(i+j)*2,-dir*j*2,2,1);ctx.fillRect(3,-dir*(j*2+1),2,1);}
        else{ctx.fillStyle='#d5ecdbab';ctx.fillRect(-7,2,4,1);ctx.fillRect(4,3,4,1);}
        ctx.globalAlpha*=clamp(1-swim/3,0,1);
        if(dir>0)ctx.rotate(Math.PI);
        if(phase==='shelter')ctx.scale(.85,.8);
        hatchling(ctx,phase==='shelter'?0:age,i,distance>.93);
      }
      ctx.restore();
    }
    if(phase==='walk'&&delay<=0||retreat>0){
      const p=clamp((retreat?releaseAt:approach)/2.3,0,1),depart=retreat?1-retreat/1.3:0;
      const laneX=width/2+(birdLane-1)*step;
      const x=laneX+Math.cos(p*6.3)*(1-p)*width*.59+depart*depart*width*.65;
      const y=cy+6+Math.sin(p*5)*9-depart*19,h=9+(1-p)*48+depart*46;
      gull(ctx,x,y,h,age,Math.sin(p*5)*.3-depart*.3,s,retreat>0);
    }
    ctx.restore();
  }
  return {start,tick,draw,move(n){if(phase==='walk')lane=clamp(lane+n,0,2);},
    protect(){if(phase==='walk'&&delay<=0){flyAway();approach=0;delay=2.8;return true;}return false;},
    close(){phase='idle';},get phase(){return phase;}};
}
