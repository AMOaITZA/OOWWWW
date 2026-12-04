import {getSelectedLook} from './wardrobe.js';

const actors=new WeakMap();
const skin=(r,g,b)=>(r===199&&g===135&&b===104)||(r===146&&g===103&&b===89)||(r===211&&g===178&&b===160);

export function cookingPose(phase,clock,reduced,busy){
  if(phase==='served')return 3;
  if(phase==='stir'||phase==='cook')return reduced?1:1+Math.floor(clock*3)%2;
  return phase==='prepare'&&busy?1:0;
}
export function kitchenActor(who,pose,outfits,api){
  const url=getSelectedLook(outfits,who)?.sheet;
  const source=api.getCharacterImage?.(url)??api.assetImage?.(url);
  if(!source)return null;
  let frames=actors.get(source);
  if(!frames){frames=new Map();actors.set(source,frames);}
  const key=who+pose;if(frames.has(key))return frames.get(key);
  const canvas=document.createElement('canvas');canvas.width=32;canvas.height=48;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,0,32,48,0,0,32,48);
  const pixels=ctx.getImageData(0,0,32,48);
  const right=who==='leo',dir=right?1:-1,palms=[];
  for(let y=31;y<39;y++)for(let x=right?19:4;x<=(right?28:12);x++){
    const i=(32*y+x)*4;
    if(pixels.data[i+3]&&skin(...pixels.data.subarray(i,i+3)))palms.push([x,y]);
  }
  const center=axis=>Math.round(palms.reduce((sum,p)=>sum+p[axis],0)/palms.length);
  const wristX=palms.length?center(0):right?22:9,wristY=palms.length?center(1):35;
  const reach=pose===1?3:pose===2?2:1;
  const gripX=wristX+dir*reach,gripY=wristY+(pose===1?-1:0);
  // Draw a short bent wrist around the hand in the original front-facing outfit.
  ctx.fillStyle='#49312c';ctx.fillRect(Math.min(wristX,gripX)-1,gripY-1,reach+3,4);
  ctx.fillStyle='#926759';ctx.fillRect(Math.min(wristX,gripX),gripY,reach+1,3);
  ctx.fillStyle='#c78768';ctx.fillRect(Math.min(wristX,gripX),gripY,reach+1,2);
  const actor={canvas,wristX,wristY,gripX,gripY};frames.set(key,actor);return actor;
}
