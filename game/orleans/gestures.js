import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {getChoice,getSelectedLook} from '../wardrobe.js';
import {kits,wearingKit} from './sportswear.js';
import {clamp,ellipse,raster,rect} from './paint.js';

// Coordinates refer to the right-facing 32 × 48 sheet, even for mirrored poses.
const sleeves={
 leo:{principal:['#681b22','#ad3032','#ffd5ad'],adidas:['#501d39','#963e60','#ffdfd4'],alternativo:['#565333','#978458','#bdb58c'],boda:['#272331','#514251','#fff6e5']},
 itza:{principal:['#171724','#272333','#56405a'],alternativo:['#171724','#302735','#50424e'],hombros:['#151521','#272333','#574963'],boda:['#ce9685','#fff5e7','#fffce3']}
};
const cache=new WeakMap();
function colors(fits,who){
 const kit=wearingKit(fits[who],who);
 return kit?kits[kit].slice(1):sleeves[who][getChoice(fits,who)]||sleeves[who].principal;
}
function profile(api,who,frame,seated){
 const outfits=api.getOutfits();
 const source=api.getCharacterImage(getSelectedLook(outfits,who,url=>!!api.getCharacterImage(url))?.sheet);
 if(!source)return;
 let variants=cache.get(source);
 if(!variants){variants=new Map();cache.set(source,variants);}
 const key=who+frame+seated;
 if(variants.has(key))return variants.get(key);
 const image=raster(32,48,g=>{
  const leo=who==='leo';
  g.save();
  if(seated&&!leo){g.translate(32,0);g.scale(-1,1);}
  if(!seated||!drawHomeActor(g,{who,frame,pose:'eat',x:0,y:0,outfits,getCharacterImage:api.getCharacterImage,
   getRawImage:api.assetImage,getPoseImage:api.assetImage})){
   drawCharacter(g,0,0,who,'right',frame,api.getCharacterImage,outfits);
  }
  g.restore();
  // The seated atlas can have a second chin one pixel below the walk
  // profile. Use the actual face silhouette, including transparent pixels.
  if(seated){
   g.save();g.beginPath();g.rect(0,0,32,25);g.clip();g.clearRect(0,0,32,25);
   drawCharacter(g,0,0,who,'right',frame,api.getCharacterImage,outfits);
   g.restore();
  }
  // Hide the baked-in wrist behind the new sleeve, preserving hair and hem.
  const [dark,cloth]=colors(outfits,who);
  if(seated){
   g.clearRect(leo?20:22,31,11,4);
   rect(g,leo?19:21,31,1,4,'#211524');
   rect(g,leo?14:16,32,5,3,dark);
  }else{
   rect(g,leo?11:14,34,leo?5:6,2,dark);
   rect(g,leo?11:14,36,5,2,leo?'#271e23':'#292939');
   rect(g,leo?12:16,28,3,6,cloth);
  }
 });
 variants.set(key,image);
 return image;
}

export function shadow(g,x,y,width,cast=0){
 ellipse(g,x+cast/2,y+1,width+Math.abs(cast)/2,2.8,'#32162f32');
 ellipse(g,x,y,width*.78,1.75,'#26152c55');
 ellipse(g,x,y-.25,width*.53,.9,'#27132455');
}

// The soles, hip, collar and head have independent pivots. The feet never
// inherit the movement of a sip or the tilt of a partner leaning in.
export function body(g,api,who,pose,seated=false){
 const {blink=0,lean=0,drop=0,tilt=0,stride=0,chew=0}=pose;
 const image=profile(api,who,blink,seated);
 if(!image)return;
 const part=(x,y,w,h,u=x,v=y,height=h)=>g.drawImage(image,x,y,w,h,u,v,w,height);
 if(seated){
  part(0,35,32,7);
  part(16,42,16,1,16,42,4);part(0,43,32,4,0,46);
 }else{
  part(0,35,32,5);
  // Flex the knee on the unloaded foot. Pivot each shoe on its own heel.
  for(const side of [-1,1]){
   const split=who==='leo'?16:18;
   const x=side<0?0:split,w=side<0?split:32-split;
   const step=Math.max(0,stride*side);
   const offset=pose.heels?.[side<0?0:1]??step*side;
   const heel=side*clamp(side*offset,-.68,1.84);
   g.save();g.translate(0,39);g.transform(1,0,heel/5,1-step/5,0,0);
   part(x,39,w,5,x,0);g.restore();
   part(x,44,w,3,x+heel,44-step);
  }
 }
 g.save();
 g.translate(16,36);
 g.transform(1,0,-lean/11,1-drop/11,0,0);
 g.translate(-16,-36);
 part(0,24,32,12);
 g.restore();
 g.save();
 g.translate(16+lean,25+drop+chew);
 g.rotate(tilt);g.translate(-16,-25);
 part(0,0,32,26);
 g.restore();
}

const ink='#201523';
function stitch(g,[x,y],[u,v],radius,color){
 const count=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)*1.4));
 for(let j=0;j<=count;j++){
  const a=Math.floor(x+(u-x)*j/count),b=Math.floor(y+(v-y)*j/count);
  if(!radius)rect(g,a,b,1,1,color);
  else{
   rect(g,a-radius,b-radius+1,radius*2+1,radius*2-1,color);
   rect(g,a-radius+1,b-radius,radius*2-1,radius*2+1,color);
  }
 }
}
export function arm(g,api,who,{hand,elbow,lean=0,drop=0}){
 const [dark,cloth,light]=colors(api.getOutfits(),who);
 const shoulder=[(who==='leo'?13.5:17)+lean*.75,28+drop];
 const [x,y]=hand,[ex,ey]=elbow;
 const length=Math.max(1,Math.hypot(x-ex,y-ey));
 const cuff=[x-(x-ex)*2.6/length,y-(y-ey)*2.6/length];
 for(const [r,c] of [[2,ink],[1,dark]]){
  stitch(g,shoulder,elbow,r,c);stitch(g,elbow,cuff,r,c);
 }
 const up=([a,b])=>[a,b-.65];
 stitch(g,up(shoulder),up(elbow),1,cloth);stitch(g,up(elbow),up(cuff),1,cloth);
 stitch(g,shoulder,elbow,0,light);stitch(g,elbow,cuff,0,light);
 stitch(g,cuff,hand,1,ink);
 rect(g,x-2,y-1,5,3,ink);rect(g,x-1,y-2,3,1,ink);
 rect(g,x-1,y-1,3,2,who==='leo'?'#cb896e':'#de9a77');
 rect(g,x-1,y+1,2,1,'#8d524c');
 rect(g,x-1,y-1,2,1,'#f5bd91');rect(g,x,y-2,1,1,'#f7c59d');
}
export function profileSpace(g,x,y,s,scale,paint){
 g.save();g.translate(x,y);g.scale(-s*scale,scale);g.translate(-16,-46);
 paint();g.restore();
}
