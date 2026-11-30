// Coordinates refer to the native archipelago image, including its little wooden docks.
export const ISLAND_NOTES={
  cerezo:{
    item:'Sketchbook del cerezo',title:'Bajo el cerezo',kind:'Sketchbook',color:'#BC7783',
    lines:['En una esquina de la hoja dibujé la barca. En la otra, tus tenis llenos de pétalos.','Dejé el centro en blanco hasta que te sentaste a mi lado. Ahí empezaba el dibujo.']
  },
  estrellas:{
    item:'Poema de las estrellas',title:'La estrella que faltaba',kind:'Poema',color:'#7389B6',
    lines:['Conté las luces desde el muelle,','perdí la cuenta al oírte reír.','Una estrella cayó al agua','y el cielo siguió entero junto a ti.']
  },
  jardin:{
    item:'Poema del jardín',title:'Lo que sembramos',kind:'Poema',color:'#719458',
    lines:['Guardé una semilla en el bolsillo,','tú le encontraste un lugar al sol.','Hoy caben dos sillas entre las flores','y una tarde entera para los dos.']
  }
};
export const hasIslandMemories=saved=>Object.keys(ISLAND_NOTES).every(id=>Array.isArray(saved?.keepsakes)&&saved.keepsakes.includes(id));

export function drawPocketMemory(ctx,id,x,y){
  const note=ISLAND_NOTES[id];if(!note)return;
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.fillStyle='#594A3952';ctx.fillRect(-7,0,16,3);
  if(id==='cerezo'){
    ctx.fillStyle='#553D35';ctx.fillRect(-7,-9,15,11);ctx.fillStyle='#E2C99E';ctx.fillRect(-6,-8,13,9);
    ctx.fillStyle='#B56E5D';ctx.fillRect(-6,-9,12,9);ctx.fillStyle='#6F4140';ctx.fillRect(-5,-9,2,9);
    ctx.fillStyle='#F4C7BC';ctx.fillRect(-1,-6,4,2);ctx.fillRect(0,-7,2,4);ctx.fillStyle='#D6A757';ctx.fillRect(0,-5,1,1);
  }else{
    ctx.fillStyle='#77583F';ctx.fillRect(-5,-10,11,12);ctx.fillStyle='#FAE7B8';ctx.fillRect(-4,-9,9,10);
    ctx.fillStyle='#AD926B';ctx.fillRect(-2,-7,5,1);ctx.fillRect(-2,-5,4,1);
    ctx.fillStyle=note.color;ctx.fillRect(-6,-2,13,2);ctx.fillRect(1,-3,3,4);
  }
  ctx.restore();
}

// Each line follows an illustrated pier and its stepping stones. Distances
// along it use native map pixels, so tapping and walking share the same shore.
const paths={
  cerezo:[[239,203],[220,192],[198,181],[178,173],[149,178]],
  estrellas:[[511,180],[533,170],[555,157],[580,154],[609,149]],
  jardin:[[491,328],[515,329],[540,322],[561,328],[589,325]]
};
export const SHORE_PATHS=Object.fromEntries(Object.entries(paths).map(([id,points])=>{
  let distance=0;
  const stops=points.map(([x,y],i)=>{
    if(i)distance+=Math.hypot(x-points[i-1][0],y-points[i-1][1]);
    return {x,y,distance};
  });
  return [id,{stops,length:distance}];
}));
export function shorePoint(path,distance){
  const d=Math.max(0,Math.min(distance,path.length));
  const index=path.stops.findIndex(p=>p.distance>=d);
  if(index===0)return path.stops[0];
  const a=path.stops[index-1],b=path.stops[index],t=(d-a.distance)/(b.distance-a.distance);
  return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)};
}
export function nearestShoreDistance(path,x,y){
  let best=Infinity,distance=0;
  for(let i=1;i<path.stops.length;i++){
    const a=path.stops[i-1],b=path.stops[i],dx=b.x-a.x,dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
    const error=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);
    if(error<best){best=error;distance=a.distance+t*(b.distance-a.distance);}
  }
  return distance;
}
