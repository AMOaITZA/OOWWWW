import {width,height,at,stops,elevations,places,tramSign,route,openGround,streetVenue,cityState,products,menus,prizes} from '../orleans/city.js';
import {bookshop,buyBook} from '../orleans/bookshop.js';
import {streetRenderer,mapArt} from '../orleans/streets.js';
import {dir,rect,clamp,atlas,ellipse,line} from '../orleans/paint.js';
import {kits,clubLook,wearingKit} from '../orleans/sportswear.js';
import {outfitImage} from '../assets.js';
import {groups,exercises,drawTraining} from '../orleans/gym.js';
import {targets,ringEnd,ringScore,rideTimes,rideProgress,bottles} from '../orleans/fair.js';
import {actor,room,tables,stations,terrace,workout,ascent} from '../orleans/stage.js';
import {drawRide,rideFocus} from '../orleans/ride-shots.js';
import {gameBoard,throwingHand} from '../orleans/booths.js';
import {piece,promenade,ease,glint} from '../orleans/promenade.js';
import {market,carryFlowers,wishTimes,flightTime} from '../orleans/market.js';
import {jazzLength} from '../orleans/jazz.js';
import {cityAudio} from '../orleans/sound.js';
import {advancePairAnimation,drawPair} from '../pair.js';
// Two render pixels per street unit keep small sprites legible as the town grows.
const streetResolution=2;
import {chooseOutfit} from '../wardrobe.js';
import {normalizeHawaii} from '../hawaii.js';
import './orleans.css';
const moves={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const closest=(list,p)=>list.reduce((best,o)=>!best||dist(o,p)<dist(best,p)?o:best,null);
const landmarks=[...places,...stops];
const visiblePlaces=places.filter(p=>p.id!=='passage');
const cupNames=['Camelia','Corazón','Estrella','Luna'];
function node(tag,name,text){const n=document.createElement(tag);if(name)n.className=name;if(text)n.textContent=text;return n;}
function button(parent,text,fn){const b=node('button','',text);b.type='button';b.onclick=fn;parent.append(b);return b;}
function icon(b,name,i,cols,rows){
 const el=node('span','city-art');el.setAttribute('aria-hidden','true');
 el.style.backgroundImage='url('+dir+name+'.png)';el.style.backgroundSize=cols*28+'px '+rows*28+'px';
 el.style.backgroundPosition=-(i%cols)*28+'px '+(-Math.floor(i/cols)*28)+'px';b.prepend(el);
}
export function mount(root,data,api){
 const state=cityState(api.save.orleans),save=()=>{api.save.orleans=state;api.onProgressChange?.();};
 const audio=cityAudio(api),street=streetRenderer(api),keys=new Set();
 const shell=node('section','orleans'),canvas=node('canvas','city-view'),title=node('div','city-title'),panel=node('section','city-panel'),bar=node('div','city-bar');
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Nueva Orleans. Toca para caminar, usa las flechas o WASD y pulsa E para interactuar.');
 const output=node('output');output.setAttribute('aria-live','polite');panel.hidden=true;
 shell.append(canvas,title,panel,bar);root.append(shell);
 const g=canvas.getContext('2d'),ctxPhase=()=>api.lighting?.sample().phase||'day';
 let scene='city',p={x:645,y:838,dir:'down',moving:false},outside={...p},camera={x:0,y:0},frame=0,previous=0,clock=0,alive=true;
 let path=[],uponArrival=null,action=null,drawer='',nearest=null,message='',until=0,hudStamp='',choices,stageBox={x:0,y:0,k:1};
 let extent='';
 let group='Pecho',who='ambos',sport=state.sport!==false,cup=0,speed=1,routineIndex=-1;
 const kitFor=who=>Object.hasOwn(kits,state.kits?.[who])?state.kits[who]:wearingKit(api.getOutfits()[who],who)||'black';
 const clubLooks=()=>{const current=api.getOutfits();return {leo:{...current.leo,look:clubLook.leo,kit:kitFor('leo')},itza:{...current.itza,look:clubLook.itza,kit:kitFor('itza')}};};
 const clubApi={...api,getCharacterImage:url=>sport?outfitImage(url,clubLooks()):api.getCharacterImage(url),getOutfits:()=>sport?clubLooks():api.getOutfits()};
 let music=state.sound!==false,hiddenPhoto=new Set(),lastStat='';
 const base=()=>scene==='city'&&(!action||['tram','reward'].includes(action.type));
 const say=(text,seconds=3.2)=>{message=text;until=clock+seconds;hudStamp='';};
 const mode=()=>action?.type||'walk';
 function closePanel(){panel.hidden=true;panel.replaceChildren();drawer='';delete panel.dataset.club;delete panel.dataset.books;hudStamp='';}
 function show(id,name,description){
  panel.replaceChildren();if(scene==='club'){panel.dataset.club=id;panel.scrollTop=0;}drawer=id;panel.hidden=false;panel.append(node('h3','',name));
  if(description)panel.append(node('p','',description));choices=node('div','city-choices');panel.append(choices);hudStamp='';
 }
 function resetWalk(){keys.clear();path=[];uponArrival=null;p.moving=false;}
 function setActivity(a){resetWalk();closePanel();action={time:0,...a};until=0;
  if(a.type==='ride')Object.assign(action,{spin:0,orbit:0,touch:[],rate:a.speed});
  hudStamp='';canvas.focus({preventScroll:true});
 }
 function free(){action=null;routineIndex=-1;resetWalk();closePanel();canvas.focus({preventScroll:true});}
 function grant(id){if(!state.prizes.includes(id)){state.prizes.push(id);state.display=id;save();return prizes.find(p=>p[0]===id)?.[1];}return '';}
 function snapshot(){
  const picture=node('canvas');picture.width=canvas.width;picture.height=canvas.height;
  picture.getContext('2d').drawImage(canvas,0,0);
  return picture;
 }
 function memory(id,name,picture){
  if(state.memories[id]||hiddenPhoto.has(id)||!api.camera?.keepPostcard)return;
  hiddenPhoto.add(id);
  const phase=ctxPhase();
  api.camera.keepPostcard(picture||snapshot(),'orleans-'+id,name+' · Nueva Orleans').then(()=>{
   // IndexedDB can finish after the couple has left and re-entered the city.
   const current=api.save.orleans;
   current.memories[id]??={name,phase,date:new Date().toISOString()};api.onProgressChange?.();
  }).catch(()=>{if(alive)say('El álbum no pudo guardar esta foto. Puedes repetir la actividad.');}).finally(()=>hiddenPhoto.delete(id));
 }
 function reward(ids,name){
  const fresh=ids.map(grant).filter(Boolean);if(!fresh.length){free();say(name);return;}
  setActivity({type:'reward',ids:ids.filter(v=>fresh.includes(prizes.find(s=>s[0]===v)?.[1])),text:fresh.join(' · ')});
  audio.bell();
 }
 function inventory(){
  show('inventory','Vitrina de Nueva Orleans','Elige el recuerdo que quieras exhibir en la repisa de casa.');
  for(const [i,[id,name,condition]] of prizes.entries()){
   const owned=state.prizes.includes(id),b=button(choices,owned?(state.display===id?'En casa · ':'Exhibir · ')+name:name+' · '+condition,()=>{state.display=id;save();inventory();});
   b.disabled=!owned;icon(b,'souvenirs',i,4,3);
  }
  panel.append(node('p','',Object.values(state.memories).length+' postales en el álbum · Puntería '+(state.scores.magic||0)+' · Aros '+(state.scores.rings||0)));
 }
 function overview(){
  show('map','Plano de Nueva Orleans','Toca el plano para caminar. Las paradas verdes ya están descubiertas.');
  const mini=node('canvas');mini.width=400;mini.height=218;mini.setAttribute('aria-label','Plano de las calles y sus estaciones');panel.insertBefore(mini,choices);
  mapArt(mini.getContext('2d'),400,218,p,state.stops,state.secret);
  mini.onclick=e=>{const b=mini.getBoundingClientRect();walk({x:(e.clientX-b.left)*width/b.width,y:(e.clientY-b.top)*height/b.height});};
  for(const s of stops)button(choices,s.name,()=>walk(s));
  button(choices,'Lugares para visitar',()=>{show('places','Directorio de la ciudad','Elige un lugar para llegar caminando.');
   for(const site of visiblePlaces)button(choices,site.name,()=>walk(site,()=>interact(site.id)));});
 }
 function ticket(){
  show('ticket','Tranvía de Nueva Orleans','Cada parada se descubre al pasar junto a su señal.');
  for(const s of stops){const known=state.stops.includes(s.id);const b=button(choices,s.name+(known?'':' · Por descubrir'),()=>{setActivity({type:'tram',destination:s});audio.bell();});b.disabled=!known;}
  button(choices,'Viajar fuera de la ciudad',()=>{
   show('travel','Correspondencias','Elige dónde continuar el paseo.');
   for(const [id,name] of [['world','Pueblito de los Recuerdos'],['casita','Nuestra casita'],['hawai','Hawái'],['cala','Cala de las tortugas'],['hiking','Sendero de montaña'],['mirador','Orilla de los deseos'],['space','Estación espacial']])
    button(choices,name,()=>{setActivity({type:'tram',external:id});audio.bell();});
  });
 }
 function browse(collection=false){
  show('books',collection?'Mis libros':'Rue des Livres');
  bookshop(panel,choices,state.books,()=>normalizeHawaii(api.save.hawaii).shells,id=>{
   const wallet=normalizeHawaii(api.save.hawaii);
   if(!buyBook(state.books,wallet,id))return false;
   api.save.hawaii={...api.save.hawaii,shells:wallet.shells};save();audio.bell();return true;
  },collection);
 }
 function options(){
  show('options','Ambiente de la ciudad','');
  for(const [id,name] of [['clear','Despejado'],['cloud','Nublado'],['rain','Lluvia ligera']])button(choices,(state.weather===id?'✓ ':'')+name,()=>{state.weather=id;save();options();});
  button(choices,'Jazz ambiental · '+(music?'Activado':'Silenciado'),()=>{music=!music;state.sound=music;save();options();});
  button(choices,'Vitrina de recuerdos',inventory);
  if(state.books.length)button(choices,'Mis libros',()=>browse(true));
 }
 function walk(target,done){
  if(action)return;closePanel();keys.clear();
  path=scene==='city'?route(p,target):roomPath(target);
  uponArrival=done||null;
  if(!path.length&&dist(p,target)<16){const cb=uponArrival;uponArrival=null;cb?.();}
  canvas.focus({preventScroll:true});
 }
 function roomPath(dest){
  // Navigate via the clear aisles on either side of each table.
  const to={x:clamp(dest.x,27,453),y:clamp(dest.y,scene==='club'?133:175,249)};
  const path=[{x:p.x,y:p.y}],grid=8,queue=[path[0]],seen=new Map([[key(path[0]),null]]);
  function key(v){return Math.round(v.x/grid)+','+Math.round(v.y/grid);}
  let end=null;
  for(let i=0;i<queue.length;i++){
   const n=queue[i];if(dist(n,to)<11){end=n;break;}
   for(const [dx,dy] of [[grid,0],[-grid,0],[0,grid],[0,-grid]]){
    const q={x:n.x+dx,y:n.y+dy},k=key(q);if(seen.has(k)||!roomOpen(q.x,q.y))continue;seen.set(k,n);queue.push(q);
   }
  }
  if(!end)return [];const res=[];for(let q=end;q&&seen.get(key(q));q=seen.get(key(q)))res.push(q);
  res.reverse();if(roomOpen(to.x,to.y))res.push(to);return res;
 }
 function roomOpen(x,y){
  if(x<27||x>453||y<(scene==='club'?132:175)||y>249)return false;
  if(scene==='club')return stations.every(s=>Math.abs(s.x-x)>42||y<s.y-17||y>s.y+2);
  return tables.every(([a,b])=>Math.abs(x-a)>46||y<b-20||y>b+7);
 }
 function enter(id){
  outside={...p};scene=id;if(id==='club'){shell.classList.add('in-club');resize();}p={x:240,y:id==='club'?186:235,dir:'up',moving:false};free();
  if(id!=='club')say('Acérquense al mostrador para pedir.');
 }
 function leave(){scene='city';until=0;if(shell.classList.contains('in-club')){shell.classList.remove('in-club');resize();}p={...outside,moving:false,dir:'down'};free();}
 function approachCounter(){
  walk({x:265,y:182},counter);
 }
 function counter(){
  const wallet=normalizeHawaii(api.save.hawaii);show('counter',at(scene).name,wallet.shells+' conchitas · Cada pedido es para compartir.');
  for(const i of menus[scene]){
   const item=products[i],b=button(choices,item.name+' · '+item.cost,()=>{
    const money=normalizeHawaii(api.save.hawaii);
    if(money.shells<item.cost){counter();return;}
    api.save.hawaii={...api.save.hawaii,...money,shells:money.shells-item.cost};state.bag[item.id]++;save();
    setActivity({type:'prepare',item:item.id});
   });b.disabled=wallet.shells<item.cost;icon(b,'patisserie',i,5,2);
  }
  if(Object.values(state.bag).some(n=>n>0))button(choices,'Nuestros pedidos',orders);
 }
 function orders(){
  show('orders','Compartir un pedido','Elige lo que quieren llevar a la mesa.');
  for(const [i,item] of products.entries())if(state.bag[item.id]>0){const b=button(choices,item.name+' × '+state.bag[item.id],()=>chooseTable(item));icon(b,'patisserie',i,5,2);}
 }
 function chooseTable(item){
  show('tables','Una mesa para dos','¿Dónde quieren sentarse?');
  tables.forEach(([x,y],i)=>button(choices,['Mesa junto a la ventana','Mesa del centro','Mesa del rincón'][i],()=>walk({x,y:y+15},()=>{
   if(state.bag[item.id]<1)return;state.bag[item.id]--;save();
   setActivity({type:'dine',item:item.id,kind:item.kind,table:i,start:{...p}});
  })));
 }
 function gymMenu(selected=group){
  resetWalk();routineIndex=-1;group=selected;show('gym','Together Strength Club','');
  const select=node('select');select.setAttribute('aria-label','Quién entrena');for(const [id,name] of [['ambos','Ambos juntos'],['itza','Itza'],['leo','Leo']])select.add(new Option(name,id));select.value=who;select.onchange=()=>{who=select.value;};choices.append(select);
  const list=node('select');list.setAttribute('aria-label','Grupo muscular');for(const key of Object.keys(groups))list.add(new Option(key,key));list.value=group;list.onchange=()=>gymMenu(list.value);choices.append(list);
  button(choices,sport?'Ropa deportiva':'Ropa del armario',()=>{sport=!sport;state.sport=sport;save();hudStamp='';gymMenu();});
  const outfits=node('div','club-outfits');
  if(sport)choices.append(outfits);
  if(sport)for(const [person,name] of [['itza','Itza'],['leo','Leo']]){
   const select=node('select');select.setAttribute('aria-label','Conjunto de '+name);
   for(const [key,[color]] of Object.entries(kits))select.add(new Option(name+' · '+color,key));
   select.value=kitFor(person);
   const preview=node('canvas');preview.width=40;preview.height=50;
   preview.setAttribute('aria-hidden','true');
   const drawPreview=()=>{
    const ctx=preview.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,40,50);actor(ctx,clubApi,person,20,46);
   };
   select.onchange=()=>{state.kits={...state.kits,[person]:select.value};save();drawPreview();};
   const option=node('label');option.append(preview,select);outfits.append(option);drawPreview();
  }

  const rows=node('div','city-choices');panel.append(node('p','','Entrenamiento libre'),rows);
  rows.classList.add('club-moves');
  function cards(){
   rows.replaceChildren();
   for(const id of groups[group]){
    const b=button(rows,exercises[id].name,()=>beginWorkout(id));
    const thumb=node('canvas');thumb.width=84;thumb.height=72;thumb.setAttribute('aria-hidden','true');
    drawTraining(thumb.getContext('2d'),clubApi,who==='leo'?'leo':'itza',id,42,63,.7,sport,1);
    b.prepend(thumb);
   }
  }
  choices.addEventListener('change',cards);cards();
  button(panel,'Rutina personalizada',routine);
 }
 function routine(){
  resetWalk();routineIndex=-1;panel.hidden=false;show('routine','Mi rutina',state.routine.map((id,i)=>(i+1)+'. '+(exercises[id]?.name||'')).join(' · ')||'Añade estaciones en el orden que quieras recorrerlas.');
  const partner=node('select');partner.setAttribute('aria-label','Quién entrena');
  for(const [id,name] of [['ambos','Ambos juntos'],['itza','Itza'],['leo','Leo']])partner.add(new Option(name,id));
  partner.value=who;partner.onchange=()=>{who=partner.value;};choices.append(partner);
  const sel=node('select');sel.setAttribute('aria-label','Ejercicio para añadir');for(const e of Object.values(exercises))sel.add(new Option(e.name,e.id));choices.append(sel);
  button(choices,'Añadir estación',()=>{if(state.routine.length<32)state.routine.push(sel.value);save();routine();});
  if(state.routine.length){button(choices,'Quitar la última',()=>{state.routine.pop();save();routine();});button(choices,'Comenzar rutina',()=>{routineIndex=0;beginWorkout(state.routine[0]);});}
 }
 function beginWorkout(id){const ex=exercises[id];if(!ex)return;const station=stations.find(s=>s.key===(groups[group].includes(id)?group:ex.group));
  walk({x:station.x,y:station.y+10},()=>setActivity({type:'workout',id,who,sport}));}
 function cupsMenu(){
  show('cups','Tazas de porcelana','Elige la taza que van a compartir.');
  cupNames.forEach((name,i)=>{
   const b=button(choices,name,()=>{cup=i;setActivity({type:'ride',id:'cups',design:cup,speed});});
   const preview=node('canvas');preview.width=100;preview.height=86;
   atlas(preview.getContext('2d'),api.assetImage(dir+'carriages.webp'),2+i,3,2,0,-5,100,100);
   b.className='cup-choice';b.prepend(preview);
  });
 }
 function startGame(id){setActivity(id==='magic'?{type:id,score:0,combo:0,last:-10,hits:{},sparks:[]}:{type:id,score:0,turn:0,aim:.5,power:.48,flight:null,landed:[]});}
 function endGame(){
  const {type,score}=action;state.scores[type]=Math.max(state.scores[type]||0,score);save();memory('feria','Juntos en la feria');
  const rules=type==='magic'?[[5,'oso'],[12,'conejo'],[22,'jirafa']]:[[1,'chinchilla'],[5,'gato'],[9,'rana']];
  reward(rules.filter(([n])=>score>=n).map(v=>v[1]),'Ronda terminada · '+score+' puntos');say('Ronda terminada · '+score+' puntos');
 }
 function magicHit(x,y){
  const a=action,target=targets(a.time).find(k=>Math.hypot(k.x-x,k.y-y)<19&&!(a.hits[k.i]>a.time));if(!target){a.combo=0;return;}
  a.combo=a.time-a.last<2.5?a.combo+1:1;a.last=a.time;const points=(target.bonus?3:1)+(a.combo%3===0?2:0);a.score+=points;
  a.hits[target.i]=a.time+1.15;a.sparks.push({...target,points,at:a.time});audio.pop(a.combo);hudStamp='';
 }
 function throwRing(){if(action?.type!=='rings'||action.flight||action.turn>=5)return;
  action.flight={...ringEnd(action.aim,action.power),at:action.time,startX:throwingHand(action.turn)};hudStamp='';}
 function interact(id){
  if(action||scene!=='city')return;if(stops.some(s=>s.id===id)){ticket();return;}
  if(menus[id]||id==='club'){enter(id);return;}
  if(id==='cups'){cupsMenu();return;}
  if(rideTimes[id]){setActivity({type:'ride',id,design:cup,speed});return;}
  if(id==='magic'||id==='rings'){startGame(id);return;}
  if(id==='flowershop'){
   const wallet=normalizeHawaii(api.save.hawaii);show('flowershop','Un ramo para Itza',wallet.shells+' conchitas · Lirios rosados, rosas y margaritas.');
   const buy=button(choices,'Comprar flores · 1',()=>{const money=normalizeHawaii(api.save.hawaii);if(money.shells<1)return;
    api.save.hawaii={...api.save.hawaii,...money,shells:money.shells-1};state.bouquet=true;save();setActivity({type:'moment',id});});
   buy.disabled=wallet.shells<1;return;
  }
  if(id==='books'){setActivity({type:'moment',id});browse();return;}
  if(id==='passage'){setActivity({type:'ascend',id});return;}
  setActivity({type:'moment',id});
 }
 function discover(){
  if(scene!=='city')return;const s=closest(stops,p);
  if(dist(p,s)<47&&!state.stops.includes(s.id)){state.stops.push(s.id);save();say('Parada descubierta · '+s.name,2.4);}
 }
 function interactNear(){
  if(action||drawer)return;if(scene==='city'){if(nearest)interact(nearest.id);return;}
  if(scene==='terrace'){setActivity({type:'film'});return;}
  if(scene==='club'){const s=closest(stations,p);walk({x:s.x,y:s.y+10},()=>gymMenu(s.key));return;}
  approachCounter();
 }
 function actionEnd(){
  const a=action;if(!a)return;
  if(a.type==='ride'){
   memory(a.id,at(a.id).name,a.postcard);reward([{wheel:'rueda',coaster:'globo',cups:'taza'}[a.id]],'Volvieron a la plataforma.');
  }else if(a.type==='film'){
   state.secret=true;save();memory('terraza','Todas las luces de la ciudad');reward(['estrella'],'El mirador queda abierto para los dos.');
  }else if(a.type==='moment'){
   const id=a.id,names={band:'La plaza del jazz',bench:'Una tarde junto al río',riverbank:'Postal del Mississippi',books:'Rue des Livres',flowershop:'Flores del mercado',fountain:'La fuente de las camelias'};
   memory(id,names[id]||at(id).name);
   if(id==='band'||id==='riverbank'||id==='bench')reward([id==='band'?'cajita':'postal'],names[id]);else free();
  }else if(a.type==='workout'){
   memory('club','En el espejo del club');const next=routineIndex+1;
   if(routineIndex>=0&&next<state.routine.length){action=null;show('next','Una pausa entre estaciones',exercises[state.routine[next]].name);button(choices,'Continuar la rutina',()=>{routineIndex=next;beginWorkout(state.routine[next]);});button(choices,'Terminar aquí',free);}
   else{free();say('¡Choca esos cinco!');}
  }else if(a.type==='dine'){memory(scene,'Una mesa en '+at(scene).name);free();say('¿Damos otro paseo?');}
  else free();
 }
 function updateHud(){
  const a=action,type=mode(),hint=until>clock?message:'';
  const stamp=[scene,type,a?.id,drawer,nearest?.id,hint,a?.flight?1:0,a?.turn,a?.paused,a?.speed].join('/');
  if(hudStamp===stamp)return;hudStamp=stamp;bar.replaceChildren();output.textContent='';lastStat='';
  shell.dataset.mode=type;shell.dataset.venue=a?.id||(['rings','magic'].includes(type)?type:scene);
  if(drawer==='books'&&a?.id==='books'){button(bar,'Seguir paseando',actionEnd);return;}
  if(drawer){button(bar,'Cerrar panel',drawer==='next'?free:closePanel);return;}
  if(type==='walk'){
   if(hint&&scene!=='club'){output.textContent=hint;bar.append(output);}
   if(scene==='city'){
    button(bar,'Plano',overview);if(nearest)button(bar,stops.includes(nearest)?'Subir al tranvía':nearest.name,interactNear);
    button(bar,'Ambiente',options);
   }else if(scene==='terrace'){
    button(bar,'Todas las luces · Reproducir',()=>setActivity({type:'film'}));button(bar,'Bajar a la ciudad',leave);
   }else{
    if(scene==='club'){button(bar,'Entrenamiento libre',()=>gymMenu());button(bar,'Mi rutina',routine);}
    else{button(bar,'Pedir en el mostrador',approachCounter);if(Object.values(state.bag).some(n=>n>0))button(bar,'Elegir mesa',orders);}
    button(bar,'Salir a la calle',leave);
    if(scene==='club'&&sport)button(bar,'Salir con ropa del club',()=>{
     const current=api.getOutfits();for(const [who,fit] of Object.entries(clubLooks())){
      chooseOutfit(current,who,fit.look);current[who].kit=fit.kit;
     }
     api.onOutfitChange?.();leave();
    });
   }
   return;
  }
  bar.append(output);
  if(type==='ride'||type==='film'){button(bar,a.paused?'Reanudar':'Pausar',()=>{a.paused=!a.paused;hudStamp='';audio.quiet();});button(bar,'Omitir recorrido',actionEnd);
   if(a.id==='cups')button(bar,'Giro · '+a.speed+'×',()=>{speed=a.speed=a.speed>=1.5?.75:a.speed+.25;hudStamp='';});
  }else if(type==='magic'){button(bar,'Salir del puesto',free);}
  else if(type==='rings'){
   for(const [key,name] of [['aim','Dirección'],['power','Fuerza']]){const l=node('label','',name+' '),s=node('input');s.type='range';s.min=0;s.max=100;s.value=a[key]*100;s.style.width='64px';s.setAttribute('aria-label',name);s.oninput=()=>a[key]=+s.value/100;l.append(s);bar.append(l);}
   button(bar,'Lanzar aro',throwRing).disabled=!!a.flight||a.turn>=5;button(bar,'Salir',free);
  }else if(type==='dine'){button(bar,a.kind==='drink'?'Brindar juntos':'Compartir un bocado',()=>{
   if(a.time-a.shareAt<3.4)return;
   a.shareAt=Math.max(1.4,a.time);
   say(a.kind==='drink'?'Por esta tarde juntos.':'Guardé el último bocado para ti.');
  });button(bar,'Levantarse',actionEnd);}
  else if(type==='workout'){
   button(bar,a.paused?'Reanudar':'Pausar',()=>{a.paused=!a.paused;hudStamp='';});
   if(routineIndex<0)button(bar,'Cambiar estación',()=>{free();gymMenu();});
   button(bar,'Finalizar ejercicio',actionEnd);
  }
  else if(type==='moment'){
   if(a.id==='books')button(bar,'Hojear libros',()=>browse());
   if(a.id==='band')button(bar,a.danceAt===Infinity?'Bailar juntos':'Solo escuchar',()=>{
    a.danceAt=a.danceAt===Infinity?a.time:Infinity;
    a.extend=a.time+8;hudStamp='';
   });
   button(bar,'Seguir paseando',actionEnd);
  }
  else if(type==='reward')button(bar,'Guardar en la vitrina',free);
 }
 function stat(){
  if(!action||drawer)return;const a=action;
  const texts={ride:()=>at(a.id).name+' · '+Math.max(0,Math.ceil(rideTimes[a.id]-a.time))+' s',
   magic:()=>a.score+' puntos · '+Math.ceil(30-a.time)+' s · Toca las figuras',rings:()=>a.turn===5?'¡Último aro!':(a.turn%2?'Itza':'Leo')+' · Aro '+(a.turn+1)+'/5 · '+a.score+' puntos',
   film:()=>'Todas las luces de la ciudad',reward:()=>'Recuerdo · '+a.text,
   dine:()=>until>clock?message:'Una mesa para dos',prepare:()=>'Preparando '+products.find(p=>p.id===a.item).name,
   workout:()=>exercises[a.id].name,tram:()=>'Próxima parada · '+(a.destination?.name||'Correspondencias'),ascend:()=>'Subiendo por el patio de la librería…',
   moment:()=>({band:'Jazz en la plaza',books:'Un libro abierto guarda un pétalo entre sus páginas.',bench:'Se escucha el agua contra el embarcadero.',riverbank:'Un vapor dobla la curva del río.',fountain:a.time<4?'Leo cierra los ojos y pide un deseo.':a.time<6?'Ahora le toca a Itza.':'¿Habremos pedido lo mismo?',flowershop:a.time<3.6?'La florista le entrega el ramo a Leo.':a.time<6?'Leo · Estas son para ti.':'Itza · ¡Mira esos lirios rosas!'}[a.id])};
  const value=texts[a.type]?.()||'';if(value!==lastStat){output.textContent=value;lastStat=value;}
 }
 function updateWalk(dt){
  if(action||drawer||scene==='terrace'){p.moving=false;return;}
  let dx=0,dy=0;for(const key of keys){const vector=moves[key];if(vector){dx+=vector[0];dy+=vector[1];}}
  if(dx||dy){path=[];uponArrival=null;const len=Math.hypot(dx,dy),v=dt*(scene==='city'?91:89)/len,ok=scene==='city'?openGround:roomOpen;
   const nx=p.x+dx*v,ny=p.y+dy*v;p.moving=false;if(ok(nx,p.y)){p.moving||=nx!==p.x;p.x=nx;}if(ok(p.x,ny)){p.moving||=ny!==p.y;p.y=ny;}
  }else{
   p.moving=!!path.length;let budget=dt*(scene==='city'?116:100);
   while(budget>0&&path.length){const dest=path[0],n=dist(p,dest);dx=dest.x-p.x;dy=dest.y-p.y;
    if(n<=budget){p.x=dest.x;p.y=dest.y;budget-=n;path.shift();}
    else{p.x+=dx/n*budget;p.y+=dy/n*budget;budget=0;}
   }
   if(!path.length&&uponArrival){const cb=uponArrival;uponArrival=null;cb();}
  }
  if(dx||dy)p.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
  discover();
 }
 function updateAction(dt){
  const a=action;if(!a||a.paused)return;a.time+=dt;
  if(a.type==='ride'){
   a.touch=a.touch.filter(v=>a.time-v.at<1.3);
   if(a.id==='cups'){
    a.rate+=(a.speed-a.rate)*(1-Math.exp(-dt*4));
    const delta=rideProgress('cups',a.time)-rideProgress('cups',a.time-dt);
    a.orbit+=delta*Math.PI*4*a.rate;
    a.spin+=delta*Math.PI*8*a.rate;
   }
  }
  const crossed=at=>a.time>=at&&a.time-dt<at;
  if(a.type==='dine'&&a.kind==='drink'&&crossed(a.shareAt+1.35))audio.bell();
  if(a.id==='fountain'&&wishTimes.some(start=>crossed(start+flightTime)))audio.splash();
  if(a.id==='band'){
   const dancing=a.time>=(a.danceAt??1.6);
   a.hold=clamp((a.hold??0)+(dancing?1:-1)*dt/1.24,0,1);
  }
  if(a.type==='magic')a.sparks=a.sparks.filter(h=>a.time-h.at<.66);
  if(a.type==='prepare'&&a.time>=2.25){const item=products.find(v=>v.id===a.item);free();chooseTable(item);}
  else if(a.type==='ride'&&a.time>=rideTimes[a.id]||a.type==='film'&&a.time>=60||a.type==='moment'&&a.id!=='books'&&a.time>=(a.id==='band'?Math.max(jazzLength,a.extend??0):a.id==='fountain'?9:12))actionEnd();
  else if(a.type==='magic'&&a.time>=30)endGame();
  else if(a.type==='rings'&&a.flight&&a.time-a.flight.at>=.9){
   const score=ringScore(a.flight);
   if(score){
    const b=bottles.find(b=>Math.hypot((b.x-a.flight.x)*.75,b.y-a.flight.y)<12);
    a.landed.push({x:b.x,turn:a.turn});audio.bell();
   }
   a.score+=score;a.turn++;hudStamp='';
   a.result={at:a.time,x:a.flight.x,y:a.flight.y,score};
   a.flight=null;
  }else if(a.type==='rings'&&a.turn===5&&a.time-a.result.at>.7){endGame();
  }else if(a.type==='tram'&&a.time>=1.3){
   if(a.external){const id=a.external;free();if(id==='world')api.requestClose();else api.openExperience(id,id==='space'?'station':null);return;}
   const s=a.destination;p={x:s.x,y:s.y,dir:'down',moving:false};free();say(s.name);
  }else if(a.type==='ascend'&&a.time>=4.2){
   outside={...p};scene='terrace';free();if(!state.secret)setActivity({type:'film'});else say('La terraza de la librería');
  }
 }
 function cityDraw(w,h){
  camera.x=Math.round(clamp(p.x-w*.5,0,width-w));camera.y=Math.round(clamp(p.y-h*.61,0,height-h));
  const a=action,t=clock;
  const players={x:p.x,y:p.y,paint:()=>{
   g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(.61,.61);
   const cast={dawn:17,day:-6,dusk:-18,night:0}[ctxPhase()];
   if(cast&&state.weather==='clear'){
    for(const dx of [-13,13]){
     line(g,dx,0,dx+cast,6,'#37233735',8);
     ellipse(g,dx+cast,6,10,3,'#37233733');
    }
   }
   drawPair(g,{...p,x:0,y:0,direction:p.dir,clock:t},api.getCharacterImage,api.getOutfits(),true);
   if(state.bouquet)carryFlowers(g,api,p,t);
   g.restore();
  }};
  street.draw(g,camera,w,h,t,ctxPhase(),state.weather,[players]);
  if(a?.type==='tram'){
   const f=ease(a.time/1.3);
   rect(g,0,0,w,h,'rgba(39,32,44,'+Math.sin(f*Math.PI)*.6+')');
   piece(g,api,11,-90+(w+180)*f,h*.6,174,125);
  }
 }
 function render(){
  const setting=scene==='club'?'club':base()?'city':'stage';
  if(setting!==extent)resize();
  const w=canvas.width,h=canvas.height,a=action;
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  if(base()){
   g.save();g.scale(streetResolution,streetResolution);
   cityDraw(w/streetResolution,h/streetResolution);g.restore();
  }
  else{
   if(a?.type==='workout'){
    g.save();g.translate(w/2-240,h/2-135);
    workout(g,clubApi,a,clock,w,h);g.restore();return;
   }
   const fit=Math.min(w/480,h/270),cover=Math.max(w/480,h/270);
   const indoor=scene==='club'||menus[scene];
   const board=a?.type==='magic'||a?.type==='rings';
   const ride=a?.type==='ride',moment=a?.type==='moment'||a?.type==='ascend';
   let k=fit,focus=240;
   if(indoor){k=cover;focus=a?.type==='prepare'?232:p.x;}
   else if(moment)k=Math.min(cover,w/(a.type==='ascend'?383:a.id==='band'?296:250),h/270);
   else if(board&&w<h)k=w/(a.type==='rings'?320:393);
   else if(ride){
    k=Math.min(cover,w/(a.id==='cups'?188:256),h/270);
    focus=rideFocus(a);
   }
   if(board||ride||moment||scene==='terrace'){
    const bg=g.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#161329');bg.addColorStop(.55,'#573349');bg.addColorStop(1,'#191427');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    if((board||ride||moment)&&h-270*k>96){
     const top=(h-k*270)/2,bottom=h-top;
     for(const y of [top-2,bottom+2])rect(g,0,y,w,2,'#e0aa68');
     for(let i=0;i<24;i++){
      const dx=w/24,x=i*dx,at=i=>top-34+21*Math.abs(Math.sin(i*Math.PI/12));
      line(g,x,at(i),x+dx,at(i+1),'#a26b51',1.5);
      ellipse(g,x,at(i)+3,2.5,3.5,['#ffdd7e','#ff9895','#85dfcc'][i%3]);
     }
    }
    for(let i=0;i<55;i++){
     const y=i*i*47%h;
     if(Math.abs(y-h/2)>135*k)glint(g,i*89%w,y,.86+.72*Math.sin(clock*2+i),'#e8aa7977');
    }
   }
   if(scene==='club')k=Math.min(cover,h/258);
   let offsetY=indoor&&w>=h?h-270*k:(h-270*k)/2;
   if(a?.type==='dine'){
    const [x,y]=tables[a.table],f=clamp(a.time/1.65,0,1),ease=f*f*(3-2*f);
    k+=(Math.min(w/158,k*1.55)-k)*ease;
    focus+=(x-focus)*ease;
    const start=w>=h?h-270*k:(h-270*k)/2;
    offsetY=clamp(start+(h/2-(y-29)*k-start)*ease,Math.min(0,h-270*k),0);
   }
   const offsetX=k*480>w?clamp(w/2-focus*k,w-480*k,0):(w-480*k)/2;
   stageBox={x:offsetX,y:offsetY,k};
   g.save();g.translate(stageBox.x,stageBox.y);g.scale(k,k);
   if(ride||moment||board){g.beginPath();g.rect(0,0,480,270);g.clip();}
   if(ride)drawRide(g,api,a,actor,w<h);
   else if(a?.type==='ascend')ascent(g,api,a.time);
   else if(moment&&(a.id==='fountain'||a.id==='flowershop'))market(g,api,street,a,clock,ctxPhase(),state.weather);
   else if(moment)promenade(g,api,a,actor,drawer==='books');
   else if(a?.type==='rings'||a?.type==='magic')gameBoard(g,api,a,clock);
   else if(scene==='terrace')terrace(g,api,a?.type==='film'?a.time:clock,ctxPhase(),a,w<h);
   else room(g,scene==='club'?clubApi:api,scene,p,clock,a,w/k);
   g.restore();
  }
  // Keep a clear frame from the ride, but only add it to the album on exit.
  if(a?.type==='ride'&&!state.memories[a.id]&&!a.postcard&&a.time>={wheel:12,cups:2,coaster:8}[a.id]){
   a.postcard=snapshot();
  }
  if(a?.type==='reward'){
   const f=clamp(a.time/1.6,0,1),y=h*.49-Math.sin(f*Math.PI)*10;
   rect(g,0,0,w,h,'#231127aa');
   const prizeSize=Math.min(72,w*.27),total=a.ids.length;
   for(const [i,id] of a.ids.entries()){
    const dx=w/2+(i-(total-1)/2)*prizeSize,dy=y-5+Math.sin(a.time*2+i)*3;
    const size=prizeSize*(.5+.5*ease(a.time*3));
    ellipse(g,dx,y+prizeSize*.6,prizeSize*.4,4,'#1c132986');
    atlas(g,api.assetImage(dir+'souvenirs.png'),prizes.findIndex(v=>v[0]===id),4,3,dx-size/2,dy-size/2,size,size);
   }
   for(let i=0;i<29;i++){
    const u=(a.time*.45+i/29)%1;
    glint(g,w/2+Math.cos(i*7)*u*(total*prizeSize*.58+42),y+Math.sin(i*7)*u*89,2*(1-u));
   }
  }
 }
 function tick(now){
  if(!alive)return;
  // A resumed or rebased frame clock must never reverse rides or rain ripples.
  const dt=previous?clamp((now-previous)/1000,0,.08):0;
  previous=now;
  if(!document.hidden&&!api.camera?.isOpen?.()){
   if(!action?.paused)clock+=dt;
   updateWalk(dt);advancePairAnimation(p,dt);updateAction(dt);if(!alive)return;
   const nearby=closest(landmarks,p);nearest=scene==='city'&&dist(p,nearby)<35?nearby:null;
   const district=closest(stops,p);
   const placeTitle=scene==='terrace'?'Terraza de la librería':scene==='city'?'Nueva Orleans · '+district.name:at(scene).name;
   if(title.textContent!==placeTitle)title.textContent=placeTitle;
   const sound=action?.id==='band'?'quartet':scene==='terrace'?'terrace':scene==='club'?'gym':scene!=='city'?'cafe':action?.type==='ride'||['magic','rings'].includes(action?.type)?'fair':({music:'music',river:'river',fair:'fair'}[district.id]||'quarter');
   audio.tick(dt,sound,ctxPhase(),scene==='city'&&!action?dist(p,sound==='music'?at('band'):district):10,music&&!action?.paused,state.weather==='rain'&&scene==='city',action?.time??clock);
   updateHud();stat();render();
  }else audio.quiet();
  frame=requestAnimationFrame(tick);
 }
 function resize(){
  const r=shell.getBoundingClientRect();if(!r.width||!r.height)return;
  extent=scene==='club'?'club':base()?'city':'stage';
  const scale=extent==='stage'?Math.max(1,r.height/600,r.width/1024):scene==='club'?Math.max(1,r.height/576,r.width/1024):
   Math.max(1,Math.min(r.width/140,Math.max(r.height/192,r.width/416)))/streetResolution;
  canvas.width=Math.max(180,Math.min(width,Math.round(r.width/scale)));canvas.height=Math.max(145,Math.min(height,Math.round(r.height/scale)));
 }
 function point(e){const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};}
 function tap(e){
  audio.unlock();if(drawer){if(drawer==='next')free();else closePanel();return;}const c=point(e);
  if(base()&&!action){const target={x:c.x/streetResolution+camera.x,y:c.y/streetResolution+camera.y},site=closest(landmarks,target);
   const sign=stops.find(s=>{
    const {x,y}=tramSign(s);return Math.abs(x-target.x)<10&&Math.abs(y-target.y)<13;
   });
   const goal=sign||streetVenue(target.x,target.y)||(dist(site,target)<23?site:null);
   if(goal){walk(goal,()=>interact(goal.id));return;}
   const building=elevations.find(b=>target.x>=b.x&&target.x<=b.x+b.w&&target.y>b.y-b.h&&target.y<b.y);
   const entry=building&&places.find(s=>s.name===building.name);
   if(building?.name==='Rue des Livres'){walk(at('books'),()=>interact('books'));return;}
   if(entry){walk(entry,()=>interact(entry.id));return;}walk(target);return;}
  const x=(c.x-stageBox.x)/stageBox.k,y=(c.y-stageBox.y)/stageBox.k;
  if(action?.type==='ride'&&!action.paused){
   action.touch.push({x,y,at:action.time});audio.bell();return;
  }
  if(action?.type==='magic'){action.selected=null;magicHit(x,y);return;}
  if(action?.type==='rings'&&!action.flight){const b=bottles.find(b=>Math.abs(x-b.x)<14&&y>=b.y-8&&y<=b.y+34);
   action.aim=clamp(((b?.x??x)-90)/300,0,1);action.power=clamp((189-(b?.y??y))/84,0,1);hudStamp='';return;}
  if(action||scene==='terrace')return;
  if(scene==='club'){const s=stations.find(s=>Math.abs(s.x-x)<46&&y>=s.y-48&&y<=s.y+20);if(s){walk({x:s.x,y:s.y+10},()=>gymMenu(s.key));return;}}
  else{if(y<173){approachCounter();return;}
   if(tables.some(([px,py])=>Math.hypot(px-x,py-y)<23)&&Object.values(state.bag).some(n=>n>0)){orders();return;}}
  walk({x,y});
 }
 function keyDown(e){
  if(!alive||api.camera?.isOpen?.()||!root.closest('#experience')?.contains(document.activeElement))return;
  if(e.key==='Escape'&&(drawer||action)){e.preventDefault();e.stopPropagation();if(drawer==='next')free();else if(drawer)closePanel();else if(action.type==='prepare'||action.type==='tram'||action.type==='ascend')return;else free();return;}
  if(e.target.matches('input,select')||drawer)return;
  if(action?.type==='magic'&&e.target===canvas){
   const a=action;
   if(moves[e.key]){e.preventDefault();a.selected=((a.selected??0)+(moves[e.key][0]||moves[e.key][1])+7)%7;return;}
   if(e.key===' '||e.key==='Enter'||/^[1-7]$/.test(e.key)){
    e.preventDefault();if(e.repeat)return;
    const i=Number(e.key)?Number(e.key)-1:a.selected??0;
    const target=targets(a.time)[i];a.selected=i;magicHit(target.x,target.y);return;
   }
  }
  if(moves[e.key]&&!action){e.preventDefault();keys.add(e.key);audio.unlock();}
  if((e.key==='e'||e.key==='E')&&!e.repeat){e.preventDefault();interactNear();}
  if(action?.type==='rings'&&e.key===' '&&e.target===canvas){e.preventDefault();throwRing();}
 }
 function blur(){keys.clear();audio.quiet();previous=0;}
 const keyUp=e=>keys.delete(e.key),resizeObserver=new ResizeObserver(resize);resizeObserver.observe(shell);
 root.addEventListener('pointerdown',audio.unlock,{passive:true});canvas.addEventListener('pointerdown',tap);
 window.addEventListener('keydown',keyDown,true);window.addEventListener('keyup',keyUp);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur);
 save();resize();frame=requestAnimationFrame(tick);say('Toca la calle para caminar. El tranvía espera junto al letrero verde.',5);
 return ()=>{alive=false;cancelAnimationFrame(frame);resizeObserver.disconnect();audio.dispose();root.removeEventListener('pointerdown',audio.unlock);
  window.removeEventListener('keydown',keyDown,true);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur);shell.remove();};
}
