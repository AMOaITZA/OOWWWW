import {HAIR_REGIONS} from './hair-regions.js';
import {WEDDING_HAIR_REGIONS} from './hair-wedding-regions.js';

export const HAIR_OPTIONS=Object.freeze([
  {id:'negro',name:'Negro',swatch:'#3e3035'},
  {id:'cafe',name:'Café',swatch:'#855742'},
  {id:'rosa',name:'Rosa pastel',swatch:'#e6abc0'},
  {id:'rubio',name:'Rubio claro',swatch:'#dfbd89'}
]);
const palettes={
  cafe:[[52,34,36],[77,48,43],[102,65,50],[133,87,66],[152,104,77],[175,127,94],[194,151,113]],
  rosa:[[111,72,87],[158,99,121],[197,137,158],[230,171,192],[240,190,207],[249,209,221],[255,227,233]],
  rubio:[[105,76,58],[154,111,77],[203,164,119],[223,189,137],[235,206,157],[245,220,178],[252,232,198]]
};
// These cutoffs follow the seven levels of ink, shadow and light in the sprite.
const shadeCeilings=[31,43,55,68,82,96,112];
// Lenses and brows meet the hair at the temples in profile and under the veil.
const portraitInks=new Set([0x221e24,0x513838,0x463133,0x37282c,0x574047]);
const colors=new Set(HAIR_OPTIONS.map(option=>option.id));
export const getHairColor=outfits=>colors.has(outfits?.itza?.hair)?outfits.itza.hair:'negro';
export function chooseHairColor(outfits,who,color){
  if(who!=='itza'||!colors.has(color))return false;
  if(!outfits.itza||typeof outfits.itza!=='object')outfits.itza={};
  outfits.itza.hair=color;return true;
}
function profileRuns(profile,frame,row){
  if(profile==='walk-principal'||profile==='walk-alternativo'||profile==='walk-hombros')profile='walk-diario';
  if(profile==='seat-principal'||profile==='seat-alternativo'||profile==='seat-hombros')profile='seat-diario';
  if(profile.startsWith('walk-'))return HAIR_REGIONS[profile]?.[row]??[];
  if(profile.startsWith('seat-'))return HAIR_REGIONS[profile]??[];
  return WEDDING_HAIR_REGIONS[profile]?.[frame]?.runs??[];
}
export function hairMaskPixel(profile,frame,row,x,y){
  return profileRuns(profile,frame,row).some(([line,left,right])=>y===line&&x>=left&&x<=right);
}
// Preserve the silhouette ink beside the face/background, but tint dark
// interior strands as well. Keeping every near-black pixel unchanged left
// whole black locks inside otherwise blonde or pastel hair.
const skinPixel=(r,g,b)=>(r===199&&g===135&&b===104)||(r===146&&g===103&&b===89)||(r===211&&g===178&&b===160);
function contourInk(data,width,height,x,y){
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;
    const nx=x+dx,ny=y+dy;
    if(nx<0||ny<0||nx>=width||ny>=height)return true;
    const index=(ny*width+nx)*4;
    if(!data[index+3]||skinPixel(...data.subarray(index,index+3)))return true;
  }
  return false;
}
// Selective palette rendering preserves the face, clothes and outline.
export function recolorHairPixels({data,width,height},profile,color){
  const output=new Uint8ClampedArray(data),palette=palettes[color];
  if(!palette)return output;
  const cellWidth=profile.startsWith('walk-')||profile.startsWith('seat-')?32:64;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const index=(y*width+x)*4;
    if(!data[index+3]||!hairMaskPixel(profile,Math.floor(x/cellWidth),Math.floor(y/48),x%cellWidth,y%48))continue;
    const r=data[index],g=data[index+1],b=data[index+2],light=Math.max(r,g,b);
    if(light>112||light-Math.min(r,g,b)>48)continue;
    if(portraitInks.has((r<<16)|(g<<8)|b))continue;
    if(light<=20&&contourInk(data,width,height,x,y))continue;
    // Warm contours touching skin remain ink; warm interior hair shadows
    // must follow the selected color, too.
    if(light<82&&r>g&&g>b&&r-b>20&&contourInk(data,width,height,x,y))continue;
    const shade=shadeCeilings.findIndex(ceiling=>light<=ceiling);
    output.set(palette[shade],index);
  }
  return output;
}
// Native-pixel locks sweep away from the face at the cheek, shoulder and
// waist. Clip each stroke to the existing hair so the veil and lenses stay crisp.
const featherLayers=[
  [[14,8],[12,10],[10,13],[8,15],[5,16]],
  [[10,17],[9,20],[8,23],[5,25],[4,25]],
  [[8,25],[7,28],[7,31],[5,34],[4,34]],
  [[11,28],[10,32],[9,35],[8,37]]
];
function shapeButterfly(pixels,profile,color){
  const fringe=[];
  const {data,width,height}=pixels;
  const paired=!profile.startsWith('walk-')&&!profile.startsWith('seat-');
  const cell=paired?64:32;
  for(let row=0;row<height/48;row++)for(let frame=0;frame<width/cell;frame++){
    const originX=frame*cell,originY=row*48;
    // Wedding pair poses occupy the right half of the frame. Use the
    // center of this pose's crown instead of the center of the shared sheet.
    const crown=paired?profileRuns(profile,frame,row).filter(([y])=>y<10):[];
    const center=paired&&crown.length?Math.round((Math.min(...crown.map(run=>run[1]))+Math.max(...crown.map(run=>run[2])))/2):16;
    const lift=profile.startsWith('seat-')?-2:0;
    function strand(x,y){
      if(x<0||x>=cell||y<0||y>=48||!hairMaskPixel(profile,frame,row,x,y))return;
      const i=((originY+y)*width+originX+x)*4;
      const [r,g,b,a]=data.subarray(i,i+4);
      if(!a||b<r||r<28||b>108||r-g>12)return;
      data.set([Math.min(96,r+22),Math.min(93,g+20),Math.min(106,b+20)],i);
    }
    for(const points of featherLayers)for(const side of [-1,1]){
      for(let n=1;n<points.length;n++){
        const [a,b]=points[n-1],[c,d]=points[n],steps=Math.max(Math.abs(c-a),Math.abs(d-b));
        for(let k=0;k<steps;k++){
          const dx=Math.round(a+(c-a)*k/steps)-16;
          const x=center+side*dx-(row===1?4:0);
          strand(x,Math.round(b+(d-b)*k/steps)+lift);
        }
      }
    }
    // Place both brows on one resting line for this animation frame.
    // Keep each brow's original width and leave the separate lens ink alone.
    let browTop=48,browLine=0;
    const browColumns=new Set();
    for(let y=8;y<=18;y++)for(let x=paired?30:1;x<cell-1;x++){
      const i=((originY+y)*width+originX+x)*4;
      if(data[i]!==70||data[i+1]!==49||data[i+2]!==51)continue;
      browTop=Math.min(browTop,y);browLine=Math.max(browLine,y);browColumns.add(x);
      data.set([229,175,136],i);
    }
    for(const x of browColumns){
      const i=((originY+browLine)*width+originX+x)*4;
      if(data[i]>=145&&data[i+3])data.set([112,78,67],i);
    }
    if(!paired&&row===0&&browTop<48){
      const part=profile.endsWith('boda')?15:16;
      const shades=palettes[color]??[[31,30,36],[42,40,47],[54,50,59],[68,63,73],[83,77,87]];
      // Two matching curtain locks curve from the crown to the temples.
      // Align to the brow in each animation frame, including seated poses.
      for(let step=0;step<8;step++){
        const y=browTop-8+step,opening=Math.max(-1,step-3);
        for(let dx=-7;dx<=7;dx++){
          const i=((originY+y)*width+originX+part+dx)*4;
          if(!data[i+3]||Math.max(...data.subarray(i,i+3))>235)continue;
          const d=Math.abs(dx);
          if(d<=opening)fringe.push([i,d===opening?[199,135,104]:[229,175,136]]);
          else if(d<=opening+4||step<4){
            const band=d-opening;
            fringe.push([i,shades[d===0?0:band===2?4:band===3?3:1]]);
          }
        }
      }
    }
  }
  return fringe;
}
const variants=new WeakMap();
export function hairVariant(image,profile,color='negro'){
  if(!image)return image;
  let entries=variants.get(image);
  if(!entries){entries=new Map();variants.set(image,entries);}
  const key=profile+':'+color;if(entries.has(key))return entries.get(key);
  const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
  if(!width||!height||typeof document==='undefined')return image;
  const result=document.createElement('canvas');result.width=width;result.height=height;
  const ctx=result.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,width,height);
  const fringe=shapeButterfly(pixels,profile,color);
  pixels.data.set(recolorHairPixels(pixels,profile,color));
  for(const [index,rgb] of fringe)pixels.data.set(rgb,index);
  ctx.putImageData(pixels,0,0);
  result.dataset.hairColor=color;result.dataset.hairProfile=profile;
  result.dataset.character='itza';result.dataset.assetSource=image.src||image.dataset?.assetSource||'';
  if(image.dataset?.weddingSource)result.dataset.weddingSource=image.dataset.weddingSource;
  entries.set(key,result);return result;
}
