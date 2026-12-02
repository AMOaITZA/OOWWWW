import {node,labeledButton} from './dom.js';
import {getChoice,getSelectedLook} from '../wardrobe.js';
import {drawHomeActor} from '../home-poses.js';
import {BOAT_START,BOAT_ISLANDS,visitBoating,boatIslandAt,openBoatGift,boatWater,nearestBoatWater,boatRoute,boatingViewport} from '../boating.js';
import {ISLAND_NOTES,SHORE_PATHS,shorePoint,nearestShoreDistance,hasIslandMemories,drawPocketMemory,drawCherrySketch} from '../island-memories.js';
import './barca.css';

const BACKGROUND='/assets/game/boating/archipelago.png',BOATS='/assets/game/boating/boats.png';
const vectors={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

export function mount(root,_data,api){
 api.save??={};let state=visitBoating(api.save.boating),alive=true,raf=0,last=0,clock=0,route=[],destination=null,moving=false,nearby=null,heading='up',viewed=null;
 let shore=null,walkDistance=0,walkTarget=null,walkLeft=false;
 const boat={...BOAT_START},camera={x:0,y:0},keys=new Set(),preference=matchMedia('(prefers-reduced-motion: reduce)');
 const shell=node('section','boating-trip');shell.setAttribute('aria-label','Un paseo en barca por las islas');
 const stage=node('div','boating-stage'),canvas=node('canvas','boating-map');canvas.width=768;canvas.height=512;canvas.tabIndex=0;
 canvas.setAttribute('role','application');canvas.setAttribute('aria-label','Paseo en barca. Toca el agua para remar; flechas o WASD para navegar y E para abrir un regalo cerca de una isla. Al llegar, baja al muelle. En tierra puedes tocar el sendero o caminar con las flechas.');stage.append(canvas);
 const name=node('p','boating-title','Las islas de nuestros recuerdos');
 const counter=node('p','boating-counter');counter.setAttribute('aria-live','polite');
 const nav=node('nav','boating-destinations');nav.setAttribute('aria-label','Destinos de la barca');
 const destinations=new Map();
 for(const island of [...BOAT_ISLANDS,{id:'muelle',label:'Volver al muelle',short:'Muelle',arrival:BOAT_START}]){
  const button=labeledButton(island.short,()=>navigate(island),'boating-destination');button.dataset.boatDestination=island.id;button.setAttribute('aria-label',island.label);destinations.set(island.id,button);nav.append(button);
  if(ISLAND_NOTES[island.id]){
    const marks=node('span','island-marks');marks.setAttribute('aria-hidden','true');
    marks.append(node('span','island-chest'),node('span','island-page'));button.append(marks);
  }
 }
 const primary=labeledButton('',()=>discover(),'boating-open-gift');primary.hidden=true;primary.dataset.boatAction='gift';
 const actions=node('div','boating-shore-actions');
 function action(id,label,handler){
  const button=labeledButton(label,handler,'boating-message-close');button.dataset.boatAction=id;actions.append(button);return button;
 }
 const landButton=action('land','Bajar de la barca',land);
 actions.append(primary);
 const walkButton=action('walk','Seguir el sendero',()=>walkTo(path().length));
 const takeButton=action('collect','Recoger',collect);
 const returnButton=action('return','Volver al muelle',()=>walkTo(0));
 const boardButton=action('board','Subir a la barca',board);
 const journalButton=action('journal','Abrir cuaderno de las islas',openJournal);
 const status=node('p','boating-status','Toca el agua para remar. Cada isla guarda algo para ti.');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const message=node('section','boating-message');message.hidden=true;message.setAttribute('aria-label','Regalo de la isla');
 const messageTitle=node('h3'),messageText=node('p'),messageClose=labeledButton('Seguir navegando',()=>{viewed=null;message.hidden=true;render();draw();canvas.focus({preventScroll:true});},'boating-message-close');const sketch=node('canvas','boating-sketch');sketch.width=160;sketch.height=78;sketch.hidden=true;
 sketch.setAttribute('role','img');sketch.setAttribute('aria-label','Dibujo de la barca bajo un cerezo en flor');
 const pages=node('nav','boating-pages');pages.setAttribute('aria-label','Páginas del cuaderno');
 const pageButtons=new Map();
 for(const [id,note] of Object.entries(ISLAND_NOTES)){
  const button=labeledButton(note.item,()=>showPage(id),'boating-page');
  pageButtons.set(id,button);pages.append(button);
 }
 const pageTitle=node('h4','boating-page-title');
 message.append(messageTitle,pages,pageTitle,sketch,messageText,messageClose);
 const help=node('p','boating-help','Toca el agua para remar · E para descubrir');
 shell.append(stage,name,counter,nav,status,actions,message,help);root.append(shell);
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 function persist(){api.save.boating=state;api.onProgressChange?.();}
 function outfits(){return api.getOutfits?.()??api.save.outfits??{};}
 function render(){
  const reading=Boolean(viewed),onLand=Boolean(shore),atItem=onLand&&walkDistance>=path().length-5;
  const kept=state.keepsakes??[],known=kept.includes(shore?.id);
  nav.hidden=onLand||reading;actions.hidden=reading;
  landButton.hidden=onLand||!nearby||route.length>0;
  walkButton.hidden=!onLand||atItem;takeButton.hidden=!atItem;
  returnButton.hidden=!onLand||walkDistance<=4;boardButton.hidden=!onLand||walkDistance>4;
  journalButton.hidden=!hasIslandMemories(state);
  if(onLand){walkButton.textContent='Ir al '+ISLAND_NOTES[shore.id].kind.toLowerCase();takeButton.textContent=(known?'Leer':'Recoger')+' '+ISLAND_NOTES[shore.id].item.toLowerCase();}
  messageClose.textContent=onLand?'Volver al sendero':'Seguir navegando';
  const journal=viewed==='journal';pages.hidden=!journal;pageTitle.hidden=!journal;
  if(!journal)sketch.hidden=viewed!=='cerezo-note';
  help.hidden=onLand||reading;
  const progress=state.found.length+' / 3 regalos · '+kept.length+' / 3 recuerdos';if(counter.textContent!==progress)counter.textContent=progress;
  status.hidden=Boolean(viewed);
  primary.hidden=onLand||!nearby||route.length>0||Boolean(viewed);primary.textContent=nearby?(state.found.includes(nearby.id)?'Leer nuestra carta':'Abrir el regalo'):'';
  for(const [id,button] of destinations){
    if(ISLAND_NOTES[id]){
      const found=state.found.includes(id),collected=kept.includes(id);
      button.dataset.discovered=String(found);button.dataset.keepsake=String(collected);
      const summary=(found?'Cofre abierto':'Cofre pendiente')+' · '+ISLAND_NOTES[id].kind+(collected?' en el cuaderno':' por recoger');
      button.title=summary;button.setAttribute('aria-description',summary);
    }
    button.setAttribute('aria-current',nearby?.id===id?'location':'false');button.setAttribute('aria-pressed',String(destination?.id===id));
  }
  Object.assign(shell.dataset,{boatMode:onLand?'ashore':'afloat',boatKeepsakes:String(kept.length),boatMoving:String(moving),boatDestination:destination?.id||'',boatIsland:nearby?.id||'',boatFound:String(state.found.length)});
  Object.assign(canvas.dataset,{boatX:String(Math.round(boat.x)),boatY:String(Math.round(boat.y)),boatHeading:heading,boatMotion:preference.matches?'reduced':'active',leoLook:getChoice(outfits(),'leo'),itzaLook:getChoice(outfits(),'itza')});
 }
 function navigate(island){
  if(!alive||shore)return;keys.clear();viewed=null;message.hidden=true;route=boatRoute(boat,island.arrival);destination=island;nearby=null;
  status.textContent=route.length?'Remando hacia '+island.label.toLowerCase()+'…':'Estamos junto al muelle.';render();canvas.focus({preventScroll:true});schedule();
 }
 function path(){return SHORE_PATHS[shore.id];}
 function land(){
  if(!nearby||route.length||shore)return;
  shore=nearby;walkDistance=0;walkTarget=null;keys.clear();moving=false;
  status.textContent='Bajaron al muelle. Al final del sendero está el '+ISLAND_NOTES[shore.id].item.toLowerCase()+'.';
  render();draw();canvas.focus({preventScroll:true});
 }
 function board(){
  if(!shore||walkDistance>4)return;
  shore=null;walkTarget=null;keys.clear();moving=false;
  status.textContent='Ya estamos en la barca. ¿A qué isla vamos?';render();draw();canvas.focus({preventScroll:true});
 }
 function walkTo(distance){
  if(!shore)return;
  keys.clear();walkTarget=distance;
  if(preference.matches){
   walkDistance=distance;walkTarget=null;
   status.textContent=distance>=path().length-5?'Aquí está el '+ISLAND_NOTES[shore.id].item.toLowerCase()+'.':'El muelle está a sus pies.';
  }
  render();draw();canvas.focus({preventScroll:true});schedule();
 }
 function read(title,lines,id){
  viewed=id;messageTitle.textContent=title;messageText.textContent=lines.join('\n');message.hidden=false;
  render();draw();messageClose.focus({preventScroll:true});
 }
 function collect(){
  if(!shore||walkDistance<path().length-5)return;
  const id=shore.id,note=ISLAND_NOTES[id],known=state.keepsakes?.includes(id);
  if(!known){state.keepsakes=[...(state.keepsakes??[]),id];persist();api.onSfx?.('chime');}
  const unlock=!known&&hasIslandMemories(state);
  const lines=unlock?[...note.lines,'','Ya reunieron los tres recuerdos. Pueden abrir el Cuaderno de las islas. Hay una nueva nota en la grabadora de Leo.']:note.lines;
  status.textContent=unlock?'Cuaderno de las islas desbloqueado.':note.item+' guardado.';
  read(note.title,lines,id+'-note');
 }
 function openJournal(){
  if(!hasIslandMemories(state))return;
  read('Cuaderno de las islas',[],'journal');
  showPage('cerezo');pageButtons.get('cerezo').focus({preventScroll:true});
 }
 function showPage(id){
  const note=ISLAND_NOTES[id];
  pageTitle.textContent=note.title;messageText.textContent=note.lines.join('\n');sketch.hidden=id!=='cerezo';
  for(const [key,button] of pageButtons)button.setAttribute('aria-pressed',String(key===id));
 }
 function discover(){
  if(!alive||!nearby||route.length)return;
  const result=openBoatGift(state,nearby.id,boat);if(!result.opened)return;state=result.state;viewed=nearby.id;
  messageTitle.textContent=nearby.gift;messageText.textContent='Leo: '+nearby.message;message.hidden=false;
  status.textContent=state.found.length===3?'Los tres regalos están contigo. Podemos volver cuando quieras.':'Este recuerdo ya es nuestro.';
  persist();api.onLeoSay?.(nearby.message);if(result.isNew)api.onSfx?.('chime');render();draw();messageClose.focus({preventScroll:true});
 }
 function move(dx,dy){
  let changed=false;
  if(boatWater(boat.x+dx,boat.y)){boat.x+=dx;changed=Math.abs(dx)>.001;}
  if(boatWater(boat.x,boat.y+dy)){boat.y+=dy;changed||=Math.abs(dy)>.001;}
  if(changed)heading=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
  return changed;
 }
 function update(dt){
  moving=false;
  if(shore){
   const previous=walkDistance;
   if(keys.size){
    const forward=shore.id==='cerezo'?-1:1;
    let sign=0;for(const key of keys){const [dx,dy]=vectors[key];sign+=dx*forward-dy;}
    walkDistance=clamp(walkDistance+Math.sign(sign)*76*dt,0,path().length);
   }else if(walkTarget!==null){
    const delta=walkTarget-walkDistance,step=76*dt;
    walkDistance+=Math.sign(delta)*Math.min(step,Math.abs(delta));
    if(Math.abs(delta)<=step)walkTarget=null;
   }
   moving=previous!==walkDistance;
   if(moving)walkLeft=(walkDistance>previous)===(shore.id==='cerezo');
   let line=status.textContent;
   if(walkDistance>=path().length-5)line=state.keepsakes?.includes(shore.id)?'Aquí encontramos el '+ISLAND_NOTES[shore.id].item.toLowerCase()+'.':'Aquí está el '+ISLAND_NOTES[shore.id].item.toLowerCase()+'.';
   else if(moving)line='Paseando por '+shore.label.toLowerCase()+'.';
   if(status.textContent!==line)status.textContent=line;
   render();return;
  }
  if(keys.size){let dx=0,dy=0;for(const key of keys){dx+=vectors[key]?.[0]||0;dy+=vectors[key]?.[1]||0;}const length=Math.hypot(dx,dy);if(length)moving=move(dx/length*100*dt,dy/length*100*dt);}
  else if(route.length){
   const next=route[0],dx=next.x-boat.x,dy=next.y-boat.y,distance=Math.hypot(dx,dy),step=100*dt;
   if(distance<=Math.max(.5,step)){boat.x=next.x;boat.y=next.y;route.shift();moving=route.length>0;}
   else moving=move(dx/distance*step,dy/distance*step);
   if(!route.length&&destination){const arrived=destination;destination=null;status.textContent=arrived.id==='muelle'?'De vuelta al muelle. Las islas siguen aquí para otro paseo.':'Llegamos a '+arrived.label.toLowerCase()+'. Hay un regalo esperándote.';}
  }
  nearby=boatIslandAt(boat.x,boat.y);render();
 }
 function actor(who,x,y){
  const choices=outfits();
  if(heading==='up'){
   drawHomeActor(ctx,{who,pose:'tv',x,y,frame:0,outfits:choices,getCharacterImage:url=>api.getCharacterImage?.(url)??api.assetImage?.(url),getRawImage:url=>api.assetImage?.(url),getPoseImage:url=>api.assetImage?.(url)});return;
  }
  const look=getChoice(choices,who),seated=api.getSeatedImage?.(who,look);
  if(seated){ctx.drawImage(seated,0,0,32,48,x,y,32,48);return;}
  const source=api.getCharacterImage?.(getSelectedLook(choices,who)?.sheet);if(source)ctx.drawImage(source,0,0,32,38,x,y,32,38);
 }
 function drawBoat(){
  const bob=preference.matches?0:Math.round(Math.sin(clock*2)*1),x=Math.round(boat.x),y=Math.round(boat.y)+bob;
  const horizontal=heading==='left'||heading==='right',column=horizontal?2:heading==='down'?1:0,atlas=api.assetImage?.(BOATS);
  // Oars rotate around their pins; their blades enter the water behind the hull.
  const swing=!shore&&moving&&!preference.matches?Math.sin(clock*5)*.45:.15;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#153F4055';ctx.beginPath();ctx.ellipse(0,17,horizontal?54:33,horizontal?25:48,0,0,Math.PI*2);ctx.fill();
  for(const side of [-1,1]){
   ctx.save();ctx.translate(side*(horizontal?20:29),4);ctx.rotate(side*(.6+swing));
   ctx.fillStyle='#68462D';ctx.fillRect(side<0?-44:0,-2,44,4);ctx.fillStyle='#C58B4F';ctx.fillRect(side<0?-43:1,-1,42,2);
   ctx.fillStyle='#8D5D36';ctx.fillRect(side<0?-48:37,-4,12,8);ctx.fillStyle='#D4A562';ctx.fillRect(side<0?-47:38,-3,10,5);ctx.restore();
  }
  ctx.restore();
  if(atlas){
   ctx.save();if(heading==='left'){ctx.translate(x+64,y-64);ctx.scale(-1,1);ctx.drawImage(atlas,column*128,0,128,128,0,0,128,128);}
   else ctx.drawImage(atlas,column*128,0,128,128,x-64,y-64,128,128);ctx.restore();
  }
  // Full seated bodies preserve faces and wardrobe. Two real benches support
  // their poses, while the near hull naturally covers the lower seat edge.
  if(!shore){actor('leo',x-31,y-37);actor('itza',x+1,y-37);}
  if(atlas){
   const cut=horizontal?82:100;
   ctx.save();if(heading==='left'){ctx.translate(x+64,y-64+cut);ctx.scale(-1,1);ctx.drawImage(atlas,column*128,cut,128,128-cut,0,0,128,128-cut);}
   else ctx.drawImage(atlas,column*128,cut,128,128-cut,x-64,y-64+cut,128,128-cut);ctx.restore();
  }
  if(!shore&&moving&&!preference.matches){ctx.fillStyle='#DAEBD088';for(let i=0;i<3;i++)ctx.fillRect(x-18-i*3,y+48+i*5,36+i*6,1);}
 }
 function draw(){
  if(!alive)return;ctx.imageSmoothingEnabled=false;
  const focus=shore?shorePoint(path(),walkDistance):boat;
  camera.x=Math.round(clamp(focus.x-canvas.width*.5,0,768-canvas.width));camera.y=Math.round(clamp(focus.y-canvas.height*.53,0,512-canvas.height));
  ctx.save();ctx.translate(-camera.x,-camera.y);
  const background=api.assetImage?.(BACKGROUND);if(background)ctx.drawImage(background,0,0,768,512);else{ctx.fillStyle='#448D85';ctx.fillRect(0,0,768,512);}
  if(!preference.matches){ctx.fillStyle='#D5EACD77';for(let i=0;i<13;i++){const x=45+(i*83)%690,y=90+(i*59)%306;if(boatWater(x,y))ctx.fillRect(x+Math.round(Math.sin(clock+i)*3),y,6+i%7,1);}}
  for(const island of BOAT_ISLANDS){if(!state.found.includes(island.id))continue;const x=island.arrival.x,y=island.arrival.y;ctx.fillStyle='#F1D889';ctx.fillRect(x-2,y-31,5,1);ctx.fillRect(x,y-33,1,5);}
  drawBoat();
  if(shore){
   const end=path().stops.at(-1);
   if(!state.keepsakes?.includes(shore.id))drawPocketMemory(ctx,shore.id,end.x,end.y+8);
   const frame=moving&&!preference.matches?2+Math.floor(clock*6)%4:0;
   for(const [who,dx,dy] of [['leo',-10,-1],['itza',9,3]]){
    const sheet=getSelectedLook(outfits(),who)?.sheet,img=api.getCharacterImage?.(sheet)??api.assetImage?.(sheet);
    if(img){const x=Math.round(focus.x+dx),y=Math.round(focus.y+dy);ctx.fillStyle='#4B53395F';ctx.fillRect(x-6,y-1,13,2);
     ctx.save();ctx.translate(x,y);if(moving&&walkLeft)ctx.scale(-1,1);
     ctx.drawImage(img,frame*32,moving?48:0,32,48,-11,-32,22,33);ctx.restore();}
   }
  }
  if(route.length){const point=route.at(-1);ctx.fillStyle='#FBE9BC';ctx.fillRect(point.x-3,point.y-1,7,1);ctx.fillRect(point.x,point.y-4,1,7);}
  ctx.restore();canvas.dataset.cameraX=String(camera.x);canvas.dataset.cameraY=String(camera.y);
 }
 function tick(time){raf=0;if(!alive||document.hidden)return;const dt=last?Math.min(.05,(time-last)/1000):0;last=time;clock+=dt;update(dt);draw();schedule();}
 function schedule(){if(alive&&!raf&&!document.hidden&&(!preference.matches||route.length||keys.size||walkTarget!==null))raf=requestAnimationFrame(tick);}
 function resize(){if(!alive)return;const viewport=boatingViewport(stage.clientWidth,stage.clientHeight);canvas.width=viewport.width;canvas.height=viewport.height;Object.assign(canvas.style,{width:viewport.cssWidth+'px',height:viewport.cssHeight+'px',left:Math.floor((stage.clientWidth-viewport.cssWidth)/2)+'px',top:Math.floor((stage.clientHeight-viewport.cssHeight)/2)+'px'});canvas.dataset.pixelScale=String(viewport.scale);draw();}
 function pointer(event){
  if(event.button!==0)return;const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width*canvas.width+camera.x,y=(event.clientY-rect.top)/rect.height*canvas.height+camera.y;
  if(viewed)return;
  if(shore){walkTo(nearestShoreDistance(path(),x,y));return;}
  const island=BOAT_ISLANDS.find(item=>Math.hypot(x-item.arrival.x,y-item.arrival.y)<50);if(island){navigate(island);return;}
  keys.clear();viewed=null;message.hidden=true;destination=null;route=boatRoute(boat,nearestBoatWater(x,y));status.textContent='Remando juntos…';canvas.focus({preventScroll:true});render();schedule();
 }
 function keydown(event){const key=event.key.length===1?event.key.toLowerCase():event.key;if(viewed)return;if(vectors[key]){walkTarget=null;event.preventDefault();event.stopPropagation();keys.add(key);route=[];destination=null;viewed=null;message.hidden=true;schedule();}else if(key==='e'){event.preventDefault();event.stopPropagation();if(shore){if(walkDistance>=path().length-5)collect();else if(walkDistance<=4)board();}else discover();}}
 function keyup(event){keys.delete(event.key.length===1?event.key.toLowerCase():event.key);}
 function blur(){keys.clear();}
 function visibility(){last=0;keys.clear();if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{draw();schedule();}}
 function motion(){cancelAnimationFrame(raf);raf=0;last=0;draw();schedule();}
 const observer=new ResizeObserver(resize);observer.observe(stage);
 canvas.addEventListener('pointerup',pointer);canvas.addEventListener('keydown',keydown);canvas.addEventListener('blur',blur);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);preference.addEventListener('change',motion);
 drawCherrySketch(sketch.getContext('2d'));persist();render();resize();schedule();
 return ()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener('pointerup',pointer);canvas.removeEventListener('keydown',keydown);canvas.removeEventListener('blur',blur);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);preference.removeEventListener('change',motion);keys.clear();};
}
