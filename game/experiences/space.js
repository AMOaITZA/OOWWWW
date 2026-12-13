import {constellations,skyView} from '../space/sky.js';
import {shelf,animation,projection} from '../space/treasures.js';
import {orchestra} from '../space/music.js';
import {node,labeledButton} from './dom.js';
import {clamp,ellipse,rect} from '../orleans/paint.js';
import {flight,pair,distance,route,move} from '../space/motion.js';
import {worlds,restore,remember,lookup,earth,lights,trailNames,itinerary} from '../space/worlds.js';
import {art,path,stars,duo,bridge,sprite,light,sparkle,camera} from '../space/art.js';
import {finale,awakening,launch,port,windows,voyage} from '../space/films.js';
import {being,environment,explorers,props} from '../space/terrain.js';
import './space.css';

function add(parent,label,fn,sheet,index=0){
 const b=labeledButton(label,fn,'');
 if(sheet){
  const icon=node('span','star-icon');
  icon.style.backgroundImage='url('+path+sheet+'.webp)';
  icon.style.backgroundPosition=(index%4*100/3)+'% '+(Math.floor(index/4)*100/3)+'%';
  b.prepend(icon);
 }
 parent.append(b);return b;
}
export function mount(root,data,api){
 const music=orchestra(api);
 let step=0,effect=null,capture='',cueKey='',scale=1,scrollX=0,scrollY=0,dimensions='';
 const state=restore(api.save.space),save=()=>{api.save.space=state;api.onProgressChange();};
 const host=node('section','cosmos'),canvas=node('canvas','stage'),hud=node('div','hud'),title=node('div','readout'),notice=node('output'),deck=node('section','deck');
 const frame=document.createElement('canvas');frame.width=600;frame.height=360;
 const g=frame.getContext('2d'),screen=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Toca para caminar o usa las flechas. E para interactuar.');
 notice.setAttribute('aria-live','polite');host.append(canvas,title,hud,notice,deck);root.append(host);
 const keys=new Set(),buf=new Map();
 let scene='start',points=[],blocks=[],p=pair(),pending,film,view='',page='',options,stamp='',message='',until=0;
 let alive=true,time=0,last=0,raf,loading=false,offset=0,near;
 const planet=()=>lookup(state.orbit)||earth;
 const suited=()=>scene!=='station'||!!state.suited;
 const say=(s,secs=3.6)=>{message=s;until=time+secs;};
 const stop=()=>{p.path=[];p.walk=false;pending=null;keys.clear();};
 function close(){
  deck.hidden=true;page='';deck.replaceChildren();stamp='';canvas.focus({preventScroll:true});
 }
 function show(id,name,description){
  hud.hidden=true;
  stop();stamp='';page=id;deck.dataset.page=id;deck.hidden=false;deck.replaceChildren(node('h3','',name));
  if(description)deck.append(node('p','',description));
  options=node('div','options');deck.append(options);deck.scrollTop=0;
 }
 const choice=(...args)=>add(options,...args);
 const back=()=>choice('Regresar',scene==='start'?start:close);
 function start(){
  show('start','Beyond the Stars','Itza y Leo · Bitácora de viaje');
  choice('Iniciar aventura espacial',()=>enter('station'),'orbits',12).className='primary';
  choice('Continuar exploración',()=>enter(state.scene)).disabled=!state.started;
  choice('Álbum de descubrimientos espaciales',album);
  choice('Regresar',api.requestClose);
 }
 function album(){
  show('album','Álbum espacial',state.visits.length+' de 9 mundos · '+state.secrets.length+' estrellas');
  for(const w of worlds)if(state.visits.includes(w.id)){
   const notes=[w.description,state.friends.includes(w.id)?w.friend:'',state.items.includes(w.id)?w.item:'',state.secrets.includes(w.id)?'Estrella de la isla':'',state.charts.includes(w.id)?constellations[w.i][0]:'',state.lit.includes(w.id)?'Cristal encendido':''].filter(Boolean);
   choice(w.name,()=>{show('memory',w.name,notes.join(' · '));preview(w.id);choice('Más postales',album);},'orbits',w.orb);
  }
  for(const [id,name] of [['ship','Nuestra nave'],['cosmi','El primer vuelo'],['finale','Nuestro pequeño universo']]){
   if(state.memories.includes(id))choice(name,()=>{show('memory',name);preview(id);choice('Más postales',album);});
  }
  if(state.started)choice('Tesoros del universo',bag);
  choice('Abrir nuestro álbum',()=>api.openExperience('album'));back();
 }
 async function preview(id){
  const slot=node('canvas');slot.width=420;slot.height=252;deck.insertBefore(slot,options);
  try{
   const photo=await api.camera.getPhoto('space-'+id);
   const bitmap=await createImageBitmap(photo.blob);
   slot.getContext('2d').drawImage(bitmap,0,0,420,252);bitmap.close();
  }catch{slot.replaceWith(node('p','','Visita el lugar otra vez para recuperar la foto.'));}
 }
 function postcard(id,label){
  if(!id)return;
  const snapshot=document.createElement('canvas');snapshot.width=600;snapshot.height=360;
  snapshot.getContext('2d').drawImage(frame,0,0);
  api.camera.keepPostcard(snapshot,'space-'+id,label).then(()=>{
   if(!alive)return;
   remember(state.memories,id);save();
  }).catch(()=>{if(alive)say('No se pudo guardar la postal. Revisa el espacio del álbum.');});
 }
 function texture(id){return art(api,id)||buf.get(id);}
 async function load(id,done){
  if(loading)return;
  stop();close();
  if(texture(id)){done();return;}
  loading=true; say('Acercándonos…',60);
  const img=new Image();img.src=path+id+'.webp';
  try{await img.decode();}
  catch{
   if(!alive)return;
   loading=false;until=0;show('retry','Se perdió la señal','No se pudo cargar el paisaje. Tu progreso está a salvo.');
   choice('Reintentar',()=>load(id,done));back();return;
  }
  if(!alive)return;
  loading=false;until=0;buf.set(id,img);done();update();
 }
 function enter(id){
  if(!texture(id)){load(id,()=>enter(id));return;}
  effect=null;capture=lookup(id)||id==='ship'?id:'';
  close();stop();film=null;view='';scene=id;state.scene=id;state.started=true;
  if(scene==='station'){state.orbit='earth';state.suited=false;}
  if(lookup(id)){state.orbit=id;remember(state.visits,id);}
  for(const key of buf.keys())if(key!==id)buf.delete(key);
  p=scene==='station'?pair(287,260):lookup(id)?pair(159,251):pair();
  points=itinerary(scene,state);blocks=lookup(id)?.blocks||[];save();stamp='';until=0;
  if(scene==='ship'&&!state.films.includes('finale')&&worlds.every(w=>state.items.includes(w.id)&&state.visits.includes(w.id)))celebrate();
  if(scene==='station')say('Toca el suelo para caminar o el cohete para despegar.');
 }
 function celebrate(){
  play('finale',35,t=>finale(g,api,t,()=>shelf(g,api,state,t),being),()=>{
   show('celebration','Nuestro pequeño universo','Exploramos un universo entero y todavía nos quedan infinitas aventuras por descubrir.');
   choice('Seguir explorando',close);choice('Volver a verla',celebrate);
  });
 }
 function play(id,length,paint,finish,skip=state.films.includes(id)){
  stop();close();until=0;film={id,length,paint,finish,skip,t:0};stamp='';
 }
 function end(){
  if(!film)return;
  const current=film;
  if(!film.snapshot&&['cosmi','finale'].includes(film.id)){
   g.save();film.paint(film.id==='cosmi'?25:32);g.restore();
   postcard(film.id,film.id==='cosmi'?'El primer vuelo':'Nuestro pequeño universo');
  }
  film=null;remember(state.films,current.id);save();stamp='';current.finish();
 }
 function soar(){
  if(!lookup(scene)||!state.items.includes('mars'))return;
  stop();
  if(!flight(p,blocks)){say('Busca suelo libre un poco más abajo para aterrizar.');return;}
  music.cue(p.altitude?[64,71,76,83]:[79,74,67]);
  say(p.altitude?'Vuelo cósmico compartido · R sube y C baja':'De vuelta en tierra',2);
 }
 function jump(){if(!p.z&&!p.altitude&&!p.jump)p.jump=.001;}
 function go(point){
  if(point.id==='secret'&&!p.altitude){close();say('Solo se alcanza volando. Busca a Cosmi en Marte.');return;}
  if(point.id==='secret')p.altitude=Math.max(60,p.altitude);
  close();stop();pending=point.id==='launch'?{...point,x:155,y:236}:point;p.path=route(p,pending,blocks);
 }
 function trace(){
  const w=lookup(scene),[name,dots]=constellations[w.i];
  if(step>=dots.length)return;
  music.cue([[72,74,76,79,81,84,86,88,91,93,96][step]]);
  if(++step===dots.length){
   remember(state.charts,scene);save();say('Constelación descubierta · '+name,5);stamp='';
  }
 }
 function act(pt){
  if(pt.id==='secret'){
   if(!p.altitude||p.z<40){say('Sube un poco más para tocar la estrella.');return;}
   if(!state.secrets.includes(scene)){stamp='';music.cue();remember(state.secrets,scene);save();say('Estrella de '+lookup(scene).name+' · '+state.secrets.length+' de 9');}
   else say('Ya guardaron esta estrella.');
   return;
  }
  const w=lookup(scene);
  music.cue(pt.id==='friend'?[66+w.i,78+w.i,73+w.i]:[64,71]);
  switch(pt.id){
   case 'suit':state.suited=!state.suited;points=itinerary(scene,state);save();break;
   case 'guide':say('Píxel · ¡Todo listo! Elige Despegar y les preparo los cascos.');break;
   case 'launch':play('launch',30,seconds=>launch(g,api,seconds,state.suited),()=>enter('ship'));break;
   case 'window':case 'rest':view=pt.id;break;
   case 'light':state.light=(state.light+1)%lights.length;save();say(lights[state.light]);break;
   case 'map':system();break;
   case 'exit':enter(state.orbit);break;
   case 'board':enter('ship');break;
   case 'item':
    if(state.items.includes(scene)){detail(w);break;}
    remember(state.items,scene);save();music.cue([72,76,79,84]);
    effect={kind:'pickup',index:w.i,at:time};say(w.item+' · Guardado en Tesoros');break;
   case 'sight':
    remember(state.sights,scene);
    if(scene==='moon'&&!state.flag){
     play('flag',2.4,s=>{
      g.drawImage(texture(scene),0,0);
      environment(g,api,w,p,state,s,{kind:'flag',at:0});
      duo(g,api,p.x+13,p.y,s,{wave:true});
     },()=>{state.flag=true;points=itinerary(scene,state);save();say('I + L · Nuestra primera bandera');});
     break;
    }
    if(scene==='mercury')music.cue([72,76,79,83,91]);
    if(scene==='uranus')p.path=route(p,{x:514,y:247},blocks);
    effect={kind:'sight',at:time};save();say(w.line,5);break;
   case 'cave':enter('temple');break;
   case 'leave':enter('mars');break;
   case 'cosmi':play('cosmi',48,s=>awakening(g,api,s,texture('temple'),being),unlock,true);break;
   case 'friend':remember(state.friends,scene);save();say(lookup(scene).line);break;
   case 'bag':bag();break;
  }
  stamp='';
 }
 function unlock(){
  music.cue([72,79,86,91]);
  remember(state.items,'mars');remember(state.friends,'cosmi');save();
  show('power','¡Itza ha desbloqueado los poderes cósmicos!','Ahora puede volar libremente por los mundos del sistema solar y descubrir lugares que antes eran inaccesibles.');
  const card=node('canvas');card.width=330;card.height=127;
  const c=card.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(art(api,'spiral'),0,0,330,165);stars(c,7);
  light(c,165,62,74,'#ff9df3');duo(c,api,165,121,7,{scale:1.76,air:16,wave:true});
  deck.prepend(card);choice('Volver a Marte',()=>enter('mars'));choice('Quedarse aquí',close);
 }
 function explore(){
  show('walk',title.textContent,'Elige dónde ir o toca el paisaje para caminar.');
  for(const pt of points)choice(pt.name,()=>go(pt),pt.icon,pt.index);
  if(scene==='ship'&&state.films.includes('finale'))choice('Nuestro pequeño universo',celebrate);
  if(lookup(scene)){
   if(state.secrets.includes(scene))choice('Unir estrellas',()=>{close();step=0;view='sky';},'treasures',9);
   choice('Tesoros del universo',bag);
  }
  choice('Álbum espacial',album);
  choice(state.muted?'Activar sonido':'Silenciar',()=>{state.muted=!state.muted;save();explore();});
  back();
 }
 function bag(){
  show('bag','Tesoros del universo',state.items.length+' de 9 tesoros · '+state.secrets.length+' estrellas de las islas');
  for(const w of worlds)choice(state.items.includes(w.id)?w.item:'Buscar en '+w.name,()=>detail(w),'treasures',w.i);
  back();
 }
 function detail(w){
  const owned=state.items.includes(w.id);
  show('treasure',w.item,w.name+' · '+w.category+' · '+(owned?w.use:'Aún por encontrar'));
  if(owned){
   if(w.id==='mercury')choice(state.boots?'Quitar botas':'Equipar botas',()=>{
    state.boots=!state.boots;save();effect={kind:'equip',index:0,at:time};music.cue();if(scene==='start')detail(w);else close();
   });
   if(w.id==='uranus')trailNames.forEach((name,i)=>{
    const b=choice(name,()=>{state.color=i;save();detail(w);});if(i===state.color)b.className='primary';
   });
   if(w.id==='jupiter'&&lookup(scene))choice('Crear burbujas',()=>{
    close();effect={kind:'bubble',at:time,x:p.x,y:p.y-p.z};music.cue([81,88,84,91]);say('Las burbujas buscan el cristal de la isla.');
   });
   if(w.id==='neptune')choice(state.projector?'Apagar proyector':'Encender proyector',()=>{
    state.projector=!state.projector;save();if(scene==='start')detail(w);else close();
   });
   if(!['mars','mercury','jupiter'].includes(w.id))choice(state.hidden.includes(w.id)?'Exhibir en casa':'Quitar de la repisa',()=>{
    if(state.hidden.includes(w.id))state.hidden=state.hidden.filter(id=>id!==w.id);else state.hidden.push(w.id);
    save();detail(w);
   });
  }
  choice('Otros tesoros',bag);back();
 }
 function system(){
  show('system','Sistema solar','Desde la cabina · Elige tu próximo destino');
  for(const w of [worlds[0],worlds[1],earth,...worlds.slice(2)]){
   const visited=w===earth||state.visits.includes(w.id);
   const b=choice(w.name,()=>{
    show('destination',w.name,w.description);
    const icon=node('span','star-icon');icon.style.backgroundPosition=b.firstChild.style.backgroundPosition;
    deck.prepend(icon);
    if(w!==earth){
     deck.insertBefore(node('p','',(!visited?'Por descubrir':state.items.includes(w.id)?'Conseguido':'Por encontrar')+' · '+w.item),options);
     deck.insertBefore(node('p','',(state.friends.includes(w.id)?w.friend:'Amistad pendiente')+' · '+(state.secrets.includes(w.id)?'Estrella guardada':'Isla sin explorar')),options);
    }
    choice(w===earth?'Regresar a la Tierra':'Viajar a '+w.name,()=>{
     const arrival=w===earth?'station':w.id;
     load(arrival,()=>play('travel',w===earth?13:12,s=>voyage(g,api,s,w.orb,texture(arrival)),()=>enter(arrival)));
    }).className='primary';
    choice('Cambiar destino',system);back();
   },'orbits',w.orb);
   b.dataset.visited=visited;b.dataset.reward=state.items.includes(w.id);
  }
  choice('Cerrar mapa',close);
 }
 function update(){
  near=points.filter(pt=>distance(p,pt)<42).sort((a,b)=>distance(a,p)-distance(b,p))[0];
  const tag=JSON.stringify([scene,page,view,film?.id,near?.name,state.light,state.suited,loading,!!p.altitude]);
  if(tag===stamp)return;stamp=tag;
  host.dataset.scene=scene;host.dataset.suited=String(suited());host.dataset.busy=String(!!(film||page||loading));
  host.dataset.film=film?.id||'';hud.replaceChildren();hud.hidden=!!page||loading;title.hidden=!!page||!!film;
  title.textContent=({station:'Estación terrestre',ship:'A bordo · '+planet().name})[scene]||lookup(scene)?.name||'Templo de las estrellas';
  if(page||loading)return;
  const button=(...args)=>add(hud,...args);
  if(film){if(film.skip)button('Omitir',end);return;}
  if(view==='sky'){
   if(step<constellations[lookup(scene).i][1].length)button('Unir siguiente estrella',trace);
   button('Volver al paisaje',()=>{view='';until=0;});return;
  }
  if(view){button('Levantarse',()=>{view='';});return;}
  if(near?.id==='secret'&&state.secrets.includes(scene)){
   button('Unir estrellas',()=>{stop();view='sky';step=0;until=0;},'treasures',9);
  }else if(near)button(near.name,()=>{stop();act(near);}).className='primary';
  button('Explorar',explore);
  const main=points.find(pt=>pt.id===({station:'launch',ship:'map'})[scene]);
  if(main&&near!==main)button(main.name,()=>go(main),main.icon,main.index);
  if(lookup(scene)){
   if(!p.altitude)button('Saltar',jump);
   if(state.items.includes('mars')){
    button(p.altitude?'Aterrizar':'Volar',soar,'treasures',3);
    if(p.altitude){
     button('Subir',()=>{p.altitude=clamp(p.altitude+20,23,88);});
     button('Bajar',()=>{p.altitude=clamp(p.altitude-20,23,88);});
    }
   }
  }
  if(lookup(scene)&&near?.id!=='board')button('Cohete',()=>go(points[0]),'orbits',12);
  if(scene==='ship'&&near?.id!=='bag')button('Tesoros',bag);
  if(scene==='station')button('Nuestra casita',()=>api.openExperience('casita'));
  host.style.setProperty('--bar',hud.offsetHeight+'px');
 }
 function render(){
  g.save();
  scrollX=scrollY=0;scale=1;
  if(film){
   g.save();film.paint(film.t);g.restore();
   const cuts=film.id==='launch'?[13,20,23.6]:film.id==='travel'?[2.8,8.4]:[];
   const edge=Math.min(film.t,film.length-film.t,...cuts.map(at=>Math.abs(film.t-at)));
   if(edge<.32){g.globalAlpha=1-edge/.32;rect(g,0,0,600,360,'#0b1027');g.globalAlpha=1;}
   if(!film.snapshot&&((film.id==='cosmi'&&film.t>24)||(film.id==='finale'&&film.t>31))){
    postcard(film.id,film.id==='cosmi'?'El primer vuelo':'Nuestro pequeño universo');film.snapshot=true;
   }
  }
  else if(scene==='start'){
   g.drawImage(art(api,'night'),0,0);stars(g,time,2);
   sprite(g,api,'orbits',3,45,318,314,314,time*.012);
   sprite(g,api,'orbits',13,499,130+7*Math.sin(time),123);
  }else if(view==='sky')skyView(g,api,lookup(scene),time,step);
  else if(view==='window')windows(g,api,time,planet().orb);
  else{
   if(view==='rest')camera(g,106,175,1.9);
   if(scene==='temple'){
    g.drawImage(texture(scene),0,0);stars(g,time,0,42,167);
    light(g,300,82,85,'#ca77ff',.7+.16*Math.cos(time*3));
    for(let i=0;i<6;i++){
     const x=300+(i%2?1:-1)*(62+12*i),y=196+i*17;
     light(g,x,y,42,'#7aeeff',clamp(1-Math.hypot(p.x-x,p.y-y)/185,.16,1));
     sprite(g,api,'orbits',11,x,y+Math.sin(time*2+i)*6,26);
    }
    being(g,api,0,273,180,time,45,true);
   }
   if(scene==='station')port(g,api,time);
   if(scene==='ship'){
    bridge(g,api,time,planet().orb);shelf(g,api,state,time);
    rect(g,0,0,600,360,['#00000000','#ff9f421f','#9623e337','#0d063666'][state.light]);
    if(state.light===3)stars(g,time,1);
   }
   const w=lookup(scene);
   if(w){
    const scenic=effect?.kind==='sight'&&scene!=='uranus';
    const age=time-(effect?.at||time);
    const pan=scenic?Math.min(1,age,6-age):0;
    scale=1+Math.min(1,p.z/65)*.075+pan*.26;
    const focus=scene==='jupiter'?428:scene==='pluto'?201:300;
    scrollX=300-scale*clamp(pan?focus:p.x,300/scale,600-300/scale);
    scrollY=180-scale*clamp(pan?130:p.y-p.z*.6,180/scale,360-180/scale);
    g.translate(scrollX,scrollY);g.scale(scale,scale);
    g.drawImage(texture(scene),0,0);sprite(g,api,'orbits',12,76,172,104);
    environment(g,api,w,p,state,time,effect);props(g,api,w,false,p,time);
   }
   if(!w)for(const pt of points)if(pt!==near)sparkle(g,pt.x,pt.y-26,Math.sin(time*3+pt.x)>0?2:1);
   const rest=view==='rest';
   if(w)explorers(g,api,p,time,state);
   else{
   ellipse(g,p.x,p.y,36,6,'#120f3055');
   duo(g,api,p.x,rest?191:p.y,time,{suit:suited(),scale:1.22,walk:p.walk,direction:rest?'down':p.dir,seated:rest});
   }
   if(w)props(g,api,w,true,p,time);
   if(effect)animation(g,api,effect,time,p,w);
   if(state.projector&&scene!=='station')projection(g,time);
  }
  g.restore();
  if(capture){postcard(capture,lookup(capture)?.description||'Nuestra nave');capture='';}
  const w=canvas.width;
  offset=clamp(p.x*scale+scrollX-w/2,0,600-w);
  screen.imageSmoothingEnabled=false;screen.drawImage(frame,Math.round(offset),0,w,360,0,0,w,360);
 }
 function resize(){
  const aspect=host.clientWidth/Math.max(1,host.clientHeight);
  const signature=[host.clientWidth,host.clientHeight,!!film,!!page,!!view].join('/');
  if(signature===dimensions)return;
  dimensions=signature;
  const w=film||page||view?600:clamp(Math.round(360*aspect),270,600);
  if(canvas.width!==w||canvas.height!==360){canvas.width=w;canvas.height=360;}
  const k=Math.min(host.clientWidth/w,host.clientHeight/360);
  // Fill a wide display with a single continuous shot. Keep the active floor
  // and the navigation controls in frame on ultrawide phones.
  const wide=aspect>=600/360;
  canvas.style.width=wide?'100%':w*k+'px';
  canvas.style.height=wide?Math.min(host.clientWidth*.6,host.clientHeight*1.16)+'px':360*k+'px';
 }
 function tick(now){
  const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;raf=requestAnimationFrame(tick);
  if(document.hidden||api.camera.isOpen())return;
  time+=dt;
  music.tick(dt,film?.id||scene,!state.muted);
  if(effect?.kind==='bubble'&&time-effect.at>2.3&&!state.lit.includes(scene)){
   remember(state.lit,scene);save();music.cue([79,84,88]);say('Se encendió el cristal de '+lookup(scene).name+'.');
  }
  if(effect&&time-effect.at>(effect.kind==='sight'?6:3.4))effect=null;
  if(film?.id==='launch'&&film.t>=16&&film.t<20&&cueKey!==Math.floor(film.t)){cueKey=Math.floor(film.t);music.cue([cueKey===19?84:72]);}
  if(film){film.t+=dt;if(film.t>=film.length)end();}
  else if(!page&&!view&&!loading){
   move(p,keys,dt,blocks,scene,state.boots,time);
   if(!p.path.length&&pending){const target=pending;pending=null;p.walk=false;if(distance(target,p)<12)act(target);else say('Acércate un poco más.');}
  }
  if(film?.id==='finale'){
   const t=film.t;
   say(t<5?'Cada tesoro tiene una historia.':t<10?'Itza · ¿Te acuerdas de nuestro primer despegue?':t<25?['Nuestra primera huella','El regalo de Cosmi','La luz de los anillos','Un cielo de cristal','Nuevos amigos'][Math.floor((t-10)/3)]:'Nuestro pequeño universo',.1);
  }
  if(film?.id==='cosmi'){
   const t=film.t;
   say(t<6?'El despertar cósmico de Itza':t<12?'Cosmi · ¿Ves cómo se acerca? Te ha elegido.':t<18?'Itza · Leo, me cosquillean las manos…':t<25?'Leo · ¡Estás volando!':t<34?'Itza · ¡Ven! Creo que hay luz para los dos.':t<42?'Cosmi · Tómale la mano. La luz sabrá qué hacer.':'',.1);
  }
  update();resize();render();notice.hidden=!!page||!message||time>=until;
  if(!notice.hidden&&notice.textContent!==message)notice.textContent=message;
 }
 function pointer(event){
  if(page||film||loading||(view&&view!=='sky'))return;
  const r=canvas.getBoundingClientRect(),x=(offset+(event.clientX-r.left)*canvas.width/r.width-scrollX)/scale,y=((event.clientY-r.top)*360/r.height-scrollY)/scale;
  if(view==='sky'){
   const goal=constellations[lookup(scene).i][1][step];
   if(goal&&Math.hypot(goal[0]-x,goal[1]-y)<30)trace();
   return;
  }
  const point=points.find(pt=>Math.abs(x-pt.x)<32&&y<=pt.y+8&&y>pt.y-(pt.id==='launch'?200:pt.id==='board'?145:pt.id==='secret'?108:60));
  if(point)go(point);else{stop();p.path=route(p,{x,y},blocks);}
 }
 function keydown(e){
  if(api.camera.isOpen()||e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.key.toLowerCase();
  if(key==='escape'&&(film||view||page&&page!=='start')){
   e.preventDefault();e.stopImmediatePropagation();
   if(film){if(film.skip)end();}else if(view)view='';else if(scene==='start')start();else close();
   return;
  }
  if(view==='sky'&&key==='e'&&!e.repeat)trace();
  if(page||film||loading||view)return;
  if(['arrowup','arrowdown','arrowright','arrowleft','w','a','s','d'].includes(key)){
   keys.add(key);pending=null;e.preventDefault();
  }else if(key==='f'&&!e.repeat)soar();
  else if(['r','c'].includes(key))keys.add(key);
  else if(key==='j'&&lookup(scene))jump();
  else if(key==='e'&&!e.repeat){if(near){stop();act(near);}else explore();}
 }
 const release=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear();
 host.addEventListener('pointerdown',music.unlock);
 host.addEventListener('keydown',music.unlock);
 window.addEventListener('keydown',keydown,true);window.addEventListener('keyup',release);window.addEventListener('blur',blur);
 canvas.addEventListener('pointerdown',pointer);
 if(api.arrival==='station')enter('station');else start();
 raf=requestAnimationFrame(tick);
 return ()=>{alive=false;music.dispose();cancelAnimationFrame(raf);buf.clear();window.removeEventListener('keydown',keydown,true);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur);};
}
