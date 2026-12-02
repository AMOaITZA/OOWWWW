export const GARDEN_SIZE=Object.freeze({width:640,height:400});
export const GARDEN_GROW_SECONDS=7;
export const GARDEN_FLOWERS=Object.freeze([
  {id:'cosmos',label:'Cosmos rosa',short:'Cosmos',color:'#E4A1AD',frame:0,line:'Estas florecitas tienen tu color de ternura.'},
  {id:'lavanda',label:'Lavanda lila',short:'Lavanda',color:'#AB9ABD',frame:1,line:'Para que nuestra casita huela a un día bonito contigo.'},
  {id:'girasol',label:'Girasoles',short:'Girasol',color:'#E7BF69',frame:2,line:'Tú eres mi solecito; estos van a recordármelo.'},
  {id:'lirio',label:'Lirios',short:'Lirios',color:'#E9CD8B',frame:3,line:'Mira cómo se abrieron los lirios. Este es para ti.'},
  {id:'rosa',label:'Rosas rosas',short:'Rosas rosas',color:'#D0829B',frame:4,line:'De todas las rosas del jardín, yo te guardé la más rosita.'},
  {id:'peonia',label:'Peonías',short:'Peonías',color:'#E7A49E',frame:5,line:'¡Cuántos pétalos tiene esta peonía! ¿La llevamos a casa?'}
]);
export const GARDEN_PLOTS=Object.freeze(Array.from({length:6},(_,i)=>({id:i,x:190+i%3*132,y:164+Math.floor(i/3)*65})));
const count=value=>Number.isInteger(value)&&value>=0?Math.min(999999,value):0;
const validFlower=id=>GARDEN_FLOWERS.some(flower=>flower.id===id);
const empty=()=>({flower:null,watered:false,growth:0});
export function normalizeGarden(saved){
  const unlocked=Array.isArray(saved?.decorations)?GARDEN_FLOWERS.map(f=>f.id).filter(id=>saved.decorations.includes(id)):[];
  return {visits:count(saved?.visits),planted:count(saved?.planted),harvested:count(saved?.harvested),
    plots:GARDEN_PLOTS.map((_,index)=>{
      const plot=saved?.plots?.[index];
      if(!validFlower(plot?.flower))return empty();
      return {flower:plot.flower,watered:plot.watered===true,
        ...(plot.watered===true&&Number.isFinite(plot.readyAt)?{readyAt:plot.readyAt}:{}),
        growth:plot.watered===true&&Number.isFinite(plot.growth)?Math.max(0,Math.min(1,plot.growth)):0};
    }),
    inventory:Object.fromEntries(GARDEN_FLOWERS.map(({id})=>[id,count(saved?.inventory?.[id])])),
    decorations:unlocked,decoration:unlocked.includes(saved?.decoration)?saved.decoration:null};
}
export function visitGarden(saved){const state=normalizeGarden(saved);state.visits=count(state.visits+1);return state;}
export function plantGarden(saved,index,flower){
  const state=normalizeGarden(saved);
  if(!Number.isInteger(index)||!state.plots[index]||state.plots[index].flower||!validFlower(flower))return {state,changed:false};
  state.plots[index]={flower,watered:false,growth:0};state.planted=count(state.planted+1);
  return {state,changed:true};
}
export function waterGarden(saved,index,now=Date.now()){
  const state=normalizeGarden(saved),plot=Number.isInteger(index)&&state.plots[index];
  if(!plot?.flower||plot.watered)return {state,changed:false};
  plot.watered=true;plot.readyAt=now+GARDEN_GROW_SECONDS*1000;return {state,changed:true};
}
function growthAt(plot,now){
  return plot.watered&&Number.isFinite(plot.readyAt)
    ?Math.max(plot.growth,Math.min(1,1-(plot.readyAt-now)/(GARDEN_GROW_SECONDS*1000)))
    :plot.growth;
}
export function syncGardenGrowth(saved,now=Date.now()){
  const state=normalizeGarden(saved),duration=GARDEN_GROW_SECONDS*1000;
  for(const plot of state.plots){
    if(!plot.watered||plot.growth===1)continue;
    plot.readyAt??=now+(1-plot.growth)*duration;
    plot.growth=growthAt(plot,now);
  }
  return state;
}
export function advanceGarden(saved,seconds){
  const state=normalizeGarden(saved),elapsed=Number.isFinite(seconds)?Math.max(0,Math.min(60,seconds)):0;
  for(const plot of state.plots)if(plot.flower&&plot.watered)plot.growth=Math.min(1,plot.growth+elapsed/GARDEN_GROW_SECONDS);
  return state;
}
export function gardenStage(plot){return !plot?.flower?0:flowerStage(plot.growth);}
function flowerStage(growth){return growth>=1?3:growth>=.5?2:1;}
export function harvestGarden(saved,index){
  const state=normalizeGarden(saved),plot=Number.isInteger(index)&&state.plots[index];
  if(!plot?.flower||gardenStage(plot)!==3)return {state,changed:false,flower:null};
  const flower=plot.flower;state.inventory[flower]=count(state.inventory[flower]+1);state.harvested=count(state.harvested+1);state.plots[index]=empty();
  return {state,changed:true,flower};
}
// A single hand-grown flower makes a little vase. Reusing a vase never spends
// another flower, so switching the decoration cannot destroy progress.
export function decorateGarden(saved,id){
  const state=normalizeGarden(saved);
  if(id===null){state.decoration=null;return {state,changed:true};}
  if(!validFlower(id))return {state,changed:false};
  if(!state.decorations.includes(id)){
    if(!state.inventory[id])return {state,changed:false};
    state.inventory[id]--;state.decorations.push(id);
  }
  state.decoration=id;return {state,changed:true};
}
export function getHomeDecoration(saved){
  const state=normalizeGarden(saved),flower=GARDEN_FLOWERS.find(({id})=>id===state.decoration);
  return flower?{id:flower.id,label:'Florero de '+flower.label.toLowerCase(),color:flower.color,
    asset:'/assets/game/garden/flowers.png',frame:flower.frame,source:{x:flower.frame*32,y:96,width:32,height:32}}:null;
}
export function gardenViewport(cssWidth,cssHeight){
  const w=Math.max(1,Math.ceil(Number(cssWidth)||1)),h=Math.max(1,Math.ceil(Number(cssHeight)||1));
  const scale=Math.max(Math.min(w,h)<700?2:3,Math.ceil(w/640),Math.ceil(h/400));
  const width=Math.min(640,Math.ceil(w/scale)),height=Math.min(400,Math.ceil(h/scale));
  return {width,height,scale,cssWidth:width*scale,cssHeight:height*scale};
}
export function drawGardenBeds(ctx,{x,y,getImage,state}){
  const beds=getImage?.('/assets/game/garden/exterior.png');
  if(beds)ctx.drawImage(beds,x,y);
  const flowers=getImage?.('/assets/game/garden/flowers.png');
  if(!flowers)return;
  for(const [i,plot] of (state?.plots??[]).entries()){
    const flower=GARDEN_FLOWERS.find(species=>species.id===plot.flower);
    if(!flower)continue;
    const cx=x+20+i%3*27,cy=y+32+Math.floor(i/3)*15;
    if(plot.watered){ctx.fillStyle='#674637';ctx.fillRect(cx-7,cy-1,15,2);}
    const stage=flowerStage(growthAt(plot,Date.now()));
    for(const dx of [-4,4])ctx.drawImage(flowers,flower.frame*32,(stage-1)*32,32,32,cx+dx-6,cy-11,13,13);
  }
}
