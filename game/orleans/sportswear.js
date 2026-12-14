import {hairMaskPixel} from '../hair.js';

export const kits={
 black:['Negro','#17171f','#2b2b36','#474754','#eee6d8'],
 lilac:['Lavanda','#453758','#856ea8','#bea5d8','#fff1ca'],
 ocean:['Azul profundo','#142337','#235074','#5288a1','#aaecdc'],
 cherry:['Cereza','#401c32','#812841','#bf5264','#fdd4aa']
};
export const clubLook={itza:'hombros',leo:'adidas'};
export function wearingKit(outfit,who){
 return outfit?.look===clubLook[who]&&Object.hasOwn(kits,outfit?.kit)?outfit.kit:null;
}
const cache=new WeakMap();
// Paint the garment on each walk frame. Preserve the original outline,
// moving hands, hair mask and glasses, even when the hair was recoloured.
export function uniform(image,who,kit){
 if(!image||!Object.hasOwn(kits,kit))return image;
 let variants=cache.get(image);
 if(!variants){variants=new Map();cache.set(image,variants);}
 if(variants.has(kit))return variants.get(kit);
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
 Object.assign(c.dataset,image.dataset,{assetSource:image.src||image.dataset.assetSource,kit});
 const g=c.getContext('2d');g.drawImage(image,0,0);
 const data=g.getImageData(0,0,c.width,c.height),px=data.data;
 const [,dark,top,light,trim]=kits[kit];
 const color=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const shirt=[dark,top,light].map(color),pants=['#101017','#1b1b25','#30303c'].map(color);
 for(let row=0;row<3;row++)for(let f=0;f<6;f++){
  const X=f*32,Y=row*48;
  for(let y=26;y<46;y++)for(let x=3;x<29;x++){
   const j=((Y+y)*c.width+X+x)*4,r=px[j],v=px[j+1],b=px[j+2];
   if(!px[j+3]||Math.max(r,v,b)<22)continue;
   if(who==='itza'&&hairMaskPixel('walk-hombros',f,row,x,y))continue;
   if(y>=42&&r+v+b>295){px.set([236,232,224],j);continue;}
   if(r>v+22&&v>b+9&&(y>=32||y<28&&x>12&&x<20))continue;
   const level=(r+v+b)/3;
   px.set(y>=36?pants[level<44?0:level<76?1:2]:shirt[level<42?0:level<(who==='leo'?145:75)?1:2],j);
  }
 }
 g.putImageData(data,0,0);
 for(let f=0;f<6;f++){
  const X=f*32,Y=f>1&&f%2===0?-1:0;
  g.fillStyle=trim;
  if(who==='leo')for(const [u,v] of [[0,1],[1,0],[2,1],[1,2]])g.fillRect(X+17+u,29+Y+v,1,1);
  else {g.fillRect(X+14,36+Y,4,1);g.fillRect(X+16,37+Y,1,2);}
 }
 variants.set(kit,c);return c;
}
