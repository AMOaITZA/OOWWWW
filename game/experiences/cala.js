import {createTrailAudio} from '../hike-audio.js';
import {createReef} from '../reef.js';
import {normalizeHawaii} from '../hawaii.js';
import {node,labeledButton} from './dom.js';
import {drawPair,advancePairAnimation} from '../pair.js';
import {hawaiiViewport} from '../hawaii.js';
import {createNest} from '../turtle-nest.js';
import {TILE} from '../world.js';
import {mountSceneMusic} from '../scene-music.js';
import './cala.css';

const WIDTH=800,HEIGHT=440;
const dock={x:162,y:270},nestSite={x:545,y:198};
const vectors={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
const tide=x=>Math.round(16*Math.sin(x/106)+8*Math.cos(x/52));
const waterline=x=>240+tide(x);
const onPier=(x,y)=>x>=dock.x-23&&x<=dock.x+22&&y>=221&&y<=307;

function landscape(api){
  const layer=document.createElement('canvas');layer.width=WIDTH;layer.height=HEIGHT;
  const g=layer.getContext('2d'),ground=api.assetImage('/assets/game/coast/ground.png');
  g.imageSmoothingEnabled=false;
  if(ground){
    for(let x=0;x<WIDTH;x++){
      const sx=x,offset=tide(x);
      g.drawImage(ground,sx,15,1,HEIGHT+40,x,offset-17,1,HEIGHT+40);
      if(offset>17)g.drawImage(ground,sx,15,1,1,x,0,1,offset-16);
    }
  }
  const tree=api.assetImage('/assets/game/objects/tree.png');
  if(tree)for(const [x,y,w,h] of [[84,-13,54,74],[360,-25,66,84],[397,0,48,60],[666,-8,52,67],[712,17,42,54]])g.drawImage(tree,x,y,w,h);
  const port=api.assetImage('/assets/game/coast/harbor.png');
  if(port){
    // Trace the pier and the entire rigging, including the tip of the mast.
    g.save();g.translate(dock.x-42,220);g.scale(150/190,89/101);g.translate(-54,-154);
    const outline=[[61,142],[66,142],[66,131],[73,128],[78,131],[78,141],[81,141],[81,132],[85,129],[90,131],[91,141],[155,141],[155,131],[160,129],[164,131],[164,142],[168,142],[168,131],[173,128],[178,131],[178,155],[180,161],[185,143],[206,139],[216,143],[217,123],[217,109],[232,107],[253,163],[253,254],[50,256],[54,166],[59,159]];
    g.beginPath();outline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
    g.drawImage(port,0,0);g.restore();
  }
  // A weathered trail marker at the northern end of the existing sandy track.
  for(let i=0;i<36;i++){
    const x=375+(i%2?-1:1)*(13+i%17),y=65+i*11%44;
    g.fillStyle=i%5?'#829058':'#dab886';g.fillRect(x,y-2,2,3);g.fillRect(x+3,y-3,1,3);
  }
  g.fillStyle='#6d5642';g.fillRect(395,73,4,22);g.fillStyle='#a9865a';g.fillRect(395,73,1,22);
  g.fillStyle='#735740';g.fillRect(378,69,39,13);g.fillStyle='#b38f61';g.fillRect(379,69,37,2);
  g.fillStyle='#f5ddb4';g.font='7px monospace';g.fillText('SENDERO',381,78);
  return layer;
}

export function mount(root,_data,api){
  const shell=node('section','cala'),canvas=node('canvas','cala-map');
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Cala de las tortugas. Toca para caminar o usa las flechas.');
  const title=node('div','cala-title','Cala de las tortugas');
  const hud=node('div','cala-hud'),status=node('p','cala-status','Toca la arena para caminar. Al este está el nido y al norte, el camino de montaña.');
  status.setAttribute('role','status');
  const actions=node('div','cala-actions');
  const button=(label,fn)=>{const b=labeledButton(label,fn,'cala-button');actions.append(b);return b;};
  const interact=button('',act);
  const cityBoat=button('Barco a Nueva Orleans',()=>{
    if(getZone()!=='dock'||crossing||nest.phase!=='idle')return;
    returning=true;toCity=true;crossing=1;target=null;keys.clear();refresh();
  });
  const pickup=button('Buscar conchita',()=>{
    if(!reef.collect()){reef.seek();canvas.focus();return;}
    const wallet=normalizeHawaii(api.save.hawaii);wallet.shells=Math.min(999999,wallet.shells+1);
    api.save.hawaii=wallet;api.onProgressChange?.();api.onSfx?.('chime');
    status.textContent='Guardaron una conchita. Tienen '+wallet.shells+' para el bar de Hawái.';canvas.focus();
  });
  const left=button('← Guiar',()=>nest.move(-1)),right=button('Guiar →',()=>nest.move(1));
  const guard=button('Espantar gaviota',()=>{if(nest.protect())status.textContent='La gaviota se aleja. Las crías siguen hacia el agua.';});
  const finish=button('Seguir explorando',()=>{nest.close();status.textContent='Toca la playa para seguir caminando.';refresh();canvas.focus();});
  hud.append(status,actions);shell.append(canvas,title,hud);root.append(shell);
  const releaseMusic=mountSceneMusic(shell,api.music);
  const ctx=canvas.getContext('2d'),land=landscape(api),audio=createTrailAudio(()=>api.save.soundEffects),nest=createNest({onGull:()=>audio.gull()}),keys=new Set();
  const pair={x:dock.x/TILE,y:dock.y/TILE,direction:'up',moving:false};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let x=api.arrival==='trail'?374:dock.x,y=api.arrival==='trail'?139:dock.y,view,cx=0,cy=0,target=null,clock=0,prev=0,raf=0,alive=true;
  let toTrail=false,toCity=false,cheer=0;
  if(api.arrival==='trail'){pair.direction='down';pair.x=x/TILE;pair.y=y/TILE;}
  let reef=null;
  pickup.hidden=true;
  let diving=false,crossing=1,returning=false,context='';
  const getZone=()=>Math.hypot(x-376,y-94)<32?'trail':Math.hypot(x-dock.x,y-dock.y)<40?'dock':Math.hypot(x-nestSite.x,y-nestSite.y)<47?'nest':y>waterline(x)+12?'swim':'sand';
  function refresh(){
    const zone=getZone(),phase=nest.phase;
    shell.dataset.zone=zone;shell.dataset.phase=phase;canvas.dataset.diving=String(diving);
    const label=zone==='trail'?'Entrar al sendero':zone==='dock'?'Volver en barco':zone==='nest'?'Cuidar el nido':zone==='swim'?(diving?'Salir a la superficie':'Bucear'):'';
    interact.hidden=!label||crossing>0||phase!=='idle';interact.textContent=label;
    cityBoat.hidden=zone!=='dock'||crossing>0||phase!=='idle'||!api.save.orleans;
    left.hidden=right.hidden=guard.hidden=phase!=='walk';finish.hidden=phase==='idle';
    context=zone+phase+diving;
  }
  function act(){
    if(crossing>0||nest.phase!=='idle')return;
    target=null;keys.clear();
    audio.unlock();
    switch(getZone()){
      case 'trail': returning=true;toTrail=true;crossing=1;status.textContent='El camino sube entre los pinos…';break;
      case 'dock': returning=true;crossing=1;status.textContent='De regreso al muelle del pueblo…';break;
      case 'nest': x=nestSite.x-38;y=nestSite.y-2;pair.direction='right';nest.start();status.textContent='¡Se abren los huevos! Guía a las crías hasta la espuma.';break;
      case 'swim': diving=!diving;if(diving)reef??=createReef(api);pickup.hidden=true;title.textContent=diving?'Arrecife de la cala':'Cala de las tortugas';status.textContent=diving?'Nada entre los corales. Las conchitas brillan cuando aparecen.':'Las olas los mecen junto a la orilla.';break;
    }
    refresh();canvas.focus();
  }
  function advance(dt){
    pair.moving=false;
    if(diving){
      reef.tick(dt,keys,vectors);pickup.hidden=!reef.hasShell();
      const label=reef.near()?'Recoger conchita':'Acercarse a la conchita';
      if(pickup.textContent!==label)pickup.textContent=label;
      return;
    }
    if(crossing>0){
      crossing=Math.max(0,crossing-dt*1.1);
      if(!crossing){if(returning){if(toTrail)api.openExperience('hiking');else if(toCity)api.openExperience('orleans');else api.requestClose();return;}refresh();}
    }else if(nest.phase!=='idle'){
      const previous=nest.phase;nest.tick(dt);
      if(previous!==nest.phase){
        if(nest.phase==='sea'){cheer=clock;api.onSfx?.('chime');}
        status.textContent={walk:'Si baja la gaviota, cambia el rumbo o espántala.',sea:'¡Las tres llegaron al mar! Pueden guardar una foto en el álbum.',shelter:'Las crías se refugiaron. Vuelvan al nido para intentarlo de nuevo.'}[nest.phase];refresh();
      }
    }else{
      let dx=0,dy=0;
      for(const key of keys){dx+=vectors[key][0];dy+=vectors[key][1];}
      if(!keys.size&&target){dx=target.x-x;dy=target.y-y;}
      const length=Math.hypot(dx,dy);
      if(length>.1){
        const swimming=y>waterline(x)&&!onPier(x,y);
        const speed=(swimming?67:100)*dt,step=target?Math.min(speed,length):speed;
        x=limit(x+dx/length*step,32,WIDTH-32);y=limit(y+dy/length*step,90,HEIGHT-22);
        pair.direction=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';pair.moving=true;
        if(target&&length<=step+.1)target=null;
        if(!swimming)diving=false;
      }
    }
    pair.x=x/TILE;pair.y=y/TILE;advancePairAnimation(pair,dt);
    if(context!==getZone()+nest.phase+diving)refresh();
  }
  function draw(){
    const t=reduced.matches?0:clock;
    if(diving){reef.draw(ctx,view.width,view.height,reduced.matches);return;}
    cx=limit(Math.round(x-view.width/2),0,WIDTH-view.width);
    cy=limit(Math.round(y-view.height*.54),0,HEIGHT-view.height);
    ctx.save();ctx.translate(-cx,-cy);ctx.drawImage(land,0,0);
    // Wave crests follow the curved shoreline, leaving the timber pier dry.
    for(let i=0;i<48;i++){
      const wx=(i*73+Math.round(t*4))%WIDTH,wy=waterline(wx)+8+(i%5)*18+Math.round(2*Math.sin(t+i));
      if(onPier(wx,wy)||Math.hypot(wx-dock.x-52,wy-275)<37)continue;
      ctx.fillStyle=i%3?'#d4edde80':'#fff4cf95';ctx.fillRect(wx,wy,4+i%9,1);
    }
    ctx.save();ctx.translate(nestSite.x-64,0);
    if(nest.phase!=='idle')nest.draw(ctx,128,nestSite.y+9,waterline(nestSite.x)+10);
    else{
      ctx.fillStyle='#aa8266';ctx.fillRect(55,nestSite.y+3,24,3);
      for(const [ex,ey] of [[56,0],[64,-2],[72,0]]){
        ctx.fillStyle='#c6a17f';ctx.fillRect(ex,nestSite.y+ey,6,5);
        ctx.fillStyle='#fff0ce';ctx.fillRect(ex+1,nestSite.y+ey-1,4,4);
      }
    }
    ctx.restore();
    const swimming=y>waterline(x)&&!onPier(x,y);
    ctx.save();
    if(swimming){ctx.beginPath();ctx.rect(x-46,y-59,92,38);ctx.clip();ctx.translate(0,Math.round(Math.sin(t*3)*1.5));}
    if(cheer&&clock-cheer<1.4)ctx.translate(0,-Math.abs(Math.sin((clock-cheer)*6))*4);
    drawPair(ctx,pair,api.getCharacterImage,api.getOutfits(),true);ctx.restore();
    if(swimming){ctx.fillStyle='#d7ffedac';ctx.fillRect(x-30,y-20,20,1);ctx.fillRect(x+5,y-20,24,1);}
    if(crossing>0){ctx.fillStyle='rgba(37,65,66,'+(returning?1-crossing:crossing)+')';ctx.fillRect(cx,cy,view.width,view.height);}
    ctx.restore();
    shell.dataset.x=String(Math.round(x));shell.dataset.y=String(Math.round(y));
  }
  function resize(){
    view=hawaiiViewport(shell.clientWidth,shell.clientHeight);canvas.width=view.width;canvas.height=view.height;
    ctx.imageSmoothingEnabled=false;draw();
  }
  function frame(time){
    if(!alive)return;
    const dt=prev?Math.min(.05,(time-prev)/1000):0;prev=time;
    if(!document.hidden&&!api.camera?.isOpen()){clock+=dt;advance(dt);if(alive)draw();}
    if(alive){audio.update('beach',false,clock,document.hidden||diving||api.camera?.isOpen());raf=requestAnimationFrame(frame);}
  }
  canvas.onpointerup=e=>{
    audio.unlock();
    if(e.button!==0||crossing||nest.phase!=='idle')return;
    const rect=canvas.getBoundingClientRect();
    if(diving){
      reef.tap((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);
      keys.clear();canvas.focus();return;
    }
    target={x:limit(cx+(e.clientX-rect.left)*canvas.width/rect.width,32,WIDTH-32),y:limit(cy+(e.clientY-rect.top)*canvas.height/rect.height,90,HEIGHT-22)};
    keys.clear();canvas.focus();
  };
  canvas.onkeydown=e=>{
    const key=e.key.toLowerCase();
    if(vectors[key]){e.preventDefault();target=null;keys.add(key);}
    if(key==='e'&&!e.repeat){e.preventDefault();act();}
  };
  const release=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear();
  const visibility=()=>{if(document.hidden){blur();audio.update('beach',false,clock,true);}};
  document.addEventListener('visibilitychange',visibility);
  canvas.onblur=blur;window.addEventListener('keyup',release);window.addEventListener('blur',blur);
  const observer=new ResizeObserver(resize);observer.observe(shell);
  refresh();resize();canvas.focus();raf=requestAnimationFrame(frame);
  return ()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();audio.stop();releaseMusic();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur);};
}
