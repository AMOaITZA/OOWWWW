// One clutch travels from the sand to the foam. Lane changes ease across
// the beach so a player can see which hatchling a circling bird is after.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function createNest(){
  let age=0,distance=0,lane=1,position=1,birdLane=1,approach=0;
  let phase='idle',delay=0;
  function start(){age=distance=approach=0;lane=position=birdLane=1;phase='eggs';delay=2.6;}
  function tick(dt){
    if(phase==='eggs'){age+=dt;if(age>=1.8)phase='walk';return;}
    if(phase!=='walk')return;
    position+=(lane-position)*Math.min(1,dt*6);
    distance=Math.min(1,distance+dt/17);
    if(distance===1){phase='sea';return;}
    if(delay>0){
      delay-=dt;
      if(delay<=0){approach=0;birdLane=lane;}
    }else{
      approach+=dt;
      if(approach>=2.3){
        if(Math.abs(position-birdLane)<.48){phase='shelter';return;}
        delay=2.4;approach=0;
      }
    }
  }
  function draw(ctx,width,baseline,shoreY=baseline-43){
    if(phase==='idle')return;
    const scale=Math.max(.8,Math.min(width/330,1.6)),step=width*.19;
    const center=width/2,foam=shoreY,top=Math.max(30,foam);
    const foot=baseline-9,progress=phase==='eggs'?0:distance;
    const cx=center+(position-1)*step,cy=foot+(top-foot)*progress;
    ctx.save();ctx.imageSmoothingEnabled=false;
    function sprite(rows,x,y,colors,size=scale){
      rows.forEach((row,j)=>[...row].forEach((c,i)=>{
        if(colors[c]){ctx.fillStyle=colors[c];ctx.fillRect(Math.round(x+i*size),Math.round(y+j*size),Math.ceil(size),Math.ceil(size));}
      }));
    }
    for(let i=0;i<3;i++){
      const y=cy+(i%2)*4,x=cx+(i-1)*13*scale;
      if(phase==='eggs'){
        const cracked=age>1+i*.18;
        sprite(['  aaa  ',' abcca ',cracked?' acaca ':' accca ',' abcca ','  aaa  '],x,y,{a:'#ba9174',b:'#e7cba5',c:'#fff0ce'});
      }
      else if(phase!=='sea'){
        const stride=Math.sin(distance*72+i)>0;
        const body=['    hh   ','    eh   ',stride?'ff sbb sf':' f sbb f ','  sbhbs  ','  sbbbs  ','   sbs   ',stride?'   f f   ':'  f   f  '];
        sprite(shoreY>foot?body.reverse():body,x,y,
          {h:'#b0c894',s:'#354e46',b:'#789361',f:'#5b806c',e:'#303e42'});
      }else sprite(['   aa   ',' aa  aaa'],x,top,{a:'#c4e8df'});
    }
    if(phase==='walk'&&delay<=0){
      const x=center+(birdLane-1)*step,y=cy-58+approach*18;
      ctx.fillStyle='#61465555';ctx.fillRect(x-9,cy+8,23,3);
      sprite(['aa       aa',' ba     ab ','  bbaaabb  ','    bbc    '],x-8*scale,y,{a:'#45465a',b:'#ece0c9',c:'#ddb078'},scale*1.3);
    }
    ctx.restore();
  }
  return {start,tick,draw,move(n){if(phase==='walk')lane=clamp(lane+n,0,2);},
    protect(){if(phase==='walk'&&delay<=0){approach=0;delay=2.8;return true;}return false;},
    close(){phase='idle';},get phase(){return phase;}};
}
