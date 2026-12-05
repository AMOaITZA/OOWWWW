import manifest from './data/assets.json' with {type:'json'};

export const itzaPortraitUrl=manifest.appearance.itzaPortrait;
export const blinkFrame=seconds=>seconds%3.6>=3.45?1:0;

// At map size the eyes are already drawn on the sprite. Larger portraits
// have room for the finer rims and reflections used in the dressing mirror.
export function drawItzaCloseup(ctx,portrait,look,row,frame,x,y,width,height){
  if(!portrait||row===2)return;
  const sourceRow=(look==='boda'?2:0)+row;
  ctx.drawImage(portrait,frame*64,sourceRow*56,64,56,x,y,width,height*28/48);
}
