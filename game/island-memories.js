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

export function drawCherrySketch(ctx){
  ctx.fillStyle='#f4e7c9';ctx.fillRect(0,0,160,78);
  let seed=29;
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<200;i++){
    ctx.fillStyle=i%2?'#ecdcbb':'#f9efd9';ctx.fillRect(random()*160,random()*78,2,1);
  }
  function line(color,points,width=1){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  // An ink shoreline and a tied rowboat, shaded with spaced pencil strokes.
  line('#929983',[[10,54],[32,54],[54,51],[67,53],[80,50]]);
  for(let i=0;i<36;i++){
    const x=9+random()*140,y=55+random()*15;
    line('#b3b7a0',[[x,y],[x+2+random()*6,y]]);
  }
  const branch='#796551';
  for(const path of [
    [[37,54],[40,47],[39,36],[36,28],[26,24],[18,23]],
    [[46,53],[43,47],[43,38],[49,29],[58,26],[68,24]],
    [[41,43],[44,33],[43,24],[49,18],[55,15]],
    [[38,37],[33,32],[26,30],[22,26]],[[44,34],[53,32],[58,28]],
    [[40,30],[35,25],[31,18]],[[41,40],[41,50],[36,54]]
  ])line(branch,path,1.2);
  for(const [x,y,rx,ry] of [[24,25,13,6],[34,18,15,8],[47,17,12,6],[58,20,12,7],[65,24,12,5],[22,31,10,4],[51,28,15,5]]){
    for(let i=0;i<36;i++){
      const angle=random()*Math.PI*2,r=Math.sqrt(random());
      ctx.fillStyle=['#c98588','#dba6a0','#edbfaa','#cda69a'][i%4];
      ctx.fillRect(Math.round(x+Math.cos(angle)*rx*r),Math.round(y+Math.sin(angle)*ry*r),1+Math.round(random()*2),1);
    }
  }
  for(let i=0;i<14;i++){
    const x=32+random()*62,y=33+random()*19;
    line('#d6a09c',[[x,y],[x+2,y-1]]);
  }
  line('#726352',[[80,51],[90,57],[116,60],[137,56],[149,48],[145,56],[135,62],[111,65],[87,60],[80,51]]);
  line('#95816a',[[81,51],[98,48],[128,48],[148,48]]);
  line('#8a705b',[[93,51],[111,55],[128,56],[139,52]]);
  line('#83725d',[[98,49],[104,54],[108,54],[102,49]]);
  line('#83725d',[[122,49],[126,54],[131,53],[126,49]]);
  line('#896a55',[[114,47],[135,66]],1.5);line('#896a55',[[133,64],[139,68]],2);
  line('#86785f',[[80,51],[73,54],[66,51],[60,48]]);
  for(const x of [56,62])line('#816f5e',[[x,47],[x,44],[x+3,44],[x+4,46],[x+6,47],[x+6,48],[x,48],[x,47]]);
}
