import {drawGiraffe,drawCare,affection,giraffeArt} from './giraffe.js';

// This strip is lawn below the last row of beds and above the flower border.
export function createGardenGiraffe(){
  let x=347,age=0,destination=347,index=0,behavior='rest',remaining=3,nightBefore=false;
  const stops=[['walk',371,6],['graze',371,5],['walk',315,8],['watch',315,3],['walk',339,6],['rest',339,7]];
  function tick(dt,night,visit){
    age+=dt;remaining-=dt;
    if(night!==nightBefore){remaining=0;nightBefore=night;}
    if(visit){behavior='watch';destination=322;remaining=0;}
    else if(night){behavior='sleep';destination=367;}
    else if(remaining<=0){
      const next=stops[index++%stops.length];[behavior,destination,remaining]=next;
    }
    if(Math.abs(destination-x)>.5){x+=Math.sign(destination-x)*Math.min(Math.abs(destination-x),dt*14);behavior='walk';}
  }
  function draw(g,api,pair,activity,elapsed,t){
    const care=['pet','feed'].includes(activity),bend=care?affection(elapsed):0;
    const mode=care?activity:behavior;
    g.save();
    const shade=api.assetImage('/assets/game/trees/roble.png');
    if(shade)g.drawImage(shade,367,251,62,79);
    g.fillStyle='#b78d75';g.fillRect(369,317,18,6);g.fillStyle='#e2b694';
    for(let i=0;i<5;i++)g.fillRect(370+i*4,318,1,4);
    // A basket woven from two shades of wicker stands beside the visiting path.
    g.fillStyle='#836448';g.fillRect(359,324,14,6);g.fillStyle='#c39a64';g.fillRect(358,323,16,2);
    for(let i=0;i<5;i++){g.fillStyle='#ab8052';g.fillRect(360+i*3,326,1,3);g.fillStyle=i%2?'#81935b':'#627d52';g.fillRect(359+i*3,321-i%2,4,3);}
    g.fillStyle='#514c3938';g.beginPath();g.ellipse(x,320,16,3,0,0,7);g.fill();
    const muzzle=drawGiraffe(g,api.assetImage(giraffeArt),{x,y:320,t,mode,bend,scale:.9});
    if(behavior==='sleep'&&!care){
      const a=(age*.36)%1;g.fillStyle='rgba(251,236,203,'+Math.sin(a*Math.PI)+')';g.font='7px monospace';g.fillText('z',x-24+a*3,258-a*7);
    }
    g.restore();
    return care?()=>drawCare(g,muzzle,{x:pair.x+17,y:pair.y-22},elapsed,activity==='feed'):null;
  }
  return {tick,draw,get x(){return x;},get behavior(){return behavior;}};
}
