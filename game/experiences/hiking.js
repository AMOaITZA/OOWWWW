import {node,labeledButton} from './dom.js';
import {drawCharacter} from '../pair.js';
import {drawHomeActor} from '../home-poses.js';
import {mountSceneMusic} from '../scene-music.js';
import {createTrailAudio} from '../hike-audio.js';
import {CAMP,SUMMIT,START,RIVER,WIDTH,HEIGHT,clamp,trailX,walkingRadius,openGround,zoneAt,supplies,resumeHike,story} from '../hike-route.js';
import {createLandscape,glow} from '../hike-landscape.js';
import {animal} from '../hike-wildlife.js';
import {campProps,campX,provision,flag} from '../hike-camp.js';
import './hiking.css';

const vectors={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
const duration={tent:18,fire:7,roast:14,story:45,out:5,flag:16,picnic:6,watch:5};
const action={
  explore:['Montar la tienda','Traigan seis ramas al claro.'],tent:['Encender la fogata','Enciendan la fogata en el claro.'],
  fire:['Asar bombones','Hay dos palitos junto al fuego.'],roast:['Escuchar la historia','Siéntense junto a las brasas.'],
  ascent:['Plantar nuestra bandera','Sigan el sendero hasta la cima.']
};
const secrets=[
  [4010,'Mirar las mariposas','Itza señala una mariposa color miel. Otra se posa junto a la primera.'],
  [3370,'Observar desde el sendero','Bajo el abedul, la osa espera a su cría. Juntos las miran desde aquí.'],
  [RIVER,'Escuchar la cascada','Por un momento, solo se oye el agua caer.'],
  [2220,'Observar al ciervo','Leo se queda quieto. El ciervo levanta las orejas y sigue pastando.'],
  [1040,'Leer la piedra','Alguien grabó dos iniciales en la piedra. La lluvia las ha llenado de musgo.']
];
const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
export function mount(root,_data,api){
  const state=resumeHike(api.save.hike),shell=node('section','hike'),canvas=node('canvas','hike-map');
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Sendero de montaña. Camina con flechas o tocando el camino. Pulsa E para interactuar.');
  const header=node('div','hike-header'),region=node('strong'),inventory=node('span');
  const back=labeledButton('← Cala',()=>{if(!film)leave();},'hike-back');
  header.append(region,inventory,back);
  const hud=node('div','hike-hud'),message=node('p','hike-message'),controls=node('div','hike-controls');
  message.setAttribute('role','status');
  const primary=labeledButton('',interact,'hike-action'),picnic=labeledButton('Compartir las provisiones',()=>begin('picnic'),'hike-action');
  const pause=labeledButton('Pausar',()=>{paused=!paused;pause.textContent=paused?'Continuar':'Pausar';keys.clear();canvas.focus();},'hike-action');
  const skip=labeledButton('Saltar historia',()=>{if(film==='story')finished();},'hike-action');
  controls.append(primary,picnic,pause,skip);hud.append(message,controls);shell.append(canvas,header,hud);root.append(shell);
  const music=mountSceneMusic(shell,api.music),g=canvas.getContext('2d'),world=createLandscape(api);
  const audio=createTrailAudio(()=>api.save.soundEffects),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const picked=new Set(state.picked),keys=new Set();
  let width=400,height=240,cx=0,cy=0,zoom=1,clock=0,last=0,id=0,alive=true,walking=false,step=0,dir='up';
  let target=null,film='',seconds=0,paused=false,fade=1,departing=false,completed=false,memo='',notice='',noticeUntil=0;
  let current=null,discovery=null,collect=null,saveAt=0,dirty=false,phase='day',campLight=0;
  const wood=()=>state.picked.filter(id=>id[0]==='w').length;
  const food=()=>state.picked.filter(id=>id[0]==='p').length;
  function save(){
    api.save.hike=completed?resumeHike({trips:state.trips+1}):{...state,picked:[...picked]};
    api.onProgressChange?.();dirty=false;
  }
  function leave(){if(departing)return;save();departing=true;fade=0;keys.clear();target=null;canvas.focus();}
  function say(line,ttl=3.2){notice=line;noticeUntil=clock+ttl;}
  function begin(which){
    if(film||departing)return;
    audio.unlock();film=which;seconds=0;paused=false;pause.textContent='Pausar';
    keys.clear();target=null;walking=false;canvas.focus();updateHUD();
  }
  function finished(){
    const done=film;film='';seconds=0;paused=false;
    if(done==='story'){begin('out');return;}
    const next={tent:'tent',fire:'fire',roast:'roast',out:'ascent'};
    if(next[done]){state.stage=next[done];state.x=campX;state.y=CAMP+39;save();}
    if(done==='out')say('El fuego está apagado. La cima los espera.');
    if(done==='picnic'){state.shared=true;save();say('La última manzana la compartieron entre los dos.');}
    if(done==='flag'){completed=true;leave();}
    canvas.focus();updateHUD();
  }
  function interact(){
    if(film||departing||fade>.1)return;
    audio.unlock();updateHUD();
    if(current?.id){
      if(picked.has(current.id))return;
      collect={item:current,start:clock};picked.add(current.id);state.picked=[...picked];save();
      api.onSfx?.('chime');say(current.type==='food'?'Unas manzanas para el picnic.':wood()===6?'¡Seis ramas! Ya pueden montar el campamento.':'Guardaron una rama en la mochila.');
    }else if(current==='camp'){
      if(state.stage==='explore'&&wood()<6)say('Aún faltan '+(6-wood())+' ramas. Busquen las que brillan junto al camino.');
      else begin({explore:'tent',tent:'fire',fire:'roast',roast:'story'}[state.stage]);
    }else if(current==='flag')begin('flag');
    else if(discovery)begin('watch');
    canvas.focus();updateHUD();
  }
  function filmLine(){
    if(film==='story')return story[Math.min(8,Math.floor(seconds/5))][0];
    if(film==='flag')return seconds<4?'Juntos desenrollan la bandera.':seconds<8?'El viento la toma por primera vez.':'No importa qué tan lejos esté la cima, siempre es mejor llegar juntos.';
    if(film==='tent')return ['Dejan las mochilas bajo los pinos.','Itza sujeta una esquina. Leo desenrolla la lona.','Entre los dos encajan las varillas.','¡Arriba! La lona atrapa un soplo de viento.','Una linterna para encontrar el camino de vuelta.'][Math.min(4,Math.floor(seconds/3.6))];
    if(film==='fire')return seconds<3?'Una chispa entre las ramas…':'La luz les alcanza las manos.';
    if(film==='roast')return seconds<4?'Dos palitos y un lugar junto al fuego.':seconds<9?'Itza gira el suyo despacito.':seconds<12?'Leo: El mío quedó… ¡de chocolate!':'Itza se ríe y le ofrece la mitad del suyo.';
    if(film==='out')return 'Apagan las brasas, recogen el claro y guardan la linterna.';
    if(film==='picnic')return 'Leo abre la cesta e Itza reparte la fruta.';
    return discovery?.[2]||'';
  }
  function updateHUD(){
    const y=state.y,nearCamp=Math.hypot(state.x-campX,y-CAMP)<83;
    if(!film){
      current=supplies.find(p=>!picked.has(p.id)&&Math.hypot(state.x-p.x,y-p.y)<49);
      if(!current&&nearCamp&&state.stage!=='ascent')current='camp';
      if(!current&&y<SUMMIT+57&&state.stage==='ascent')current='flag';
      discovery=secrets.find(([sy])=>Math.abs(y-sy)<45);
    }
    const name=zoneAt(y),label=current?.id?(current.type==='wood'?'Recoger rama':'Guardar manzanas'):current==='camp'?action[state.stage][0]:current==='flag'?action.ascent[0]:discovery?.[1];
    const line=film?filmLine():noticeUntil>clock?notice:state.stage==='explore'&&wood()>=6?'El claro está más arriba, después del puente.':action[state.stage][1];
    const key=[name,label,line,wood(),food(),state.shared,film,nearCamp,state.stage].join('|');
    if(key===memo)return;memo=key;
    shell.dataset.stage=state.stage;shell.dataset.film=film;shell.dataset.cinema=String(!!film);
    region.textContent=name;inventory.textContent='Madera '+wood()+'/6 · Provisiones '+(state.shared?0:food());
    message.textContent=line;primary.hidden=!!film||!label;primary.textContent=label||'';
    picnic.hidden=!!film||!nearCamp||!food()||state.shared||!['tent','fire','roast'].includes(state.stage);
    pause.hidden=skip.hidden=film!=='story';
  }
  function advance(dt){
    if(departing){fade=Math.min(1,fade+dt*1.2);if(fade===1)api.openExperience('cala','trail');return;}
    fade=Math.max(0,fade-dt*.85);
    if(paused)return;
    clock+=dt;
    if(film){seconds+=dt;if(seconds>=duration[film])finished();return;}
    let dx=0,dy=0;
    for(const k of keys){dx+=vectors[k][0];dy+=vectors[k][1];}
    if(target&&!keys.size){dx=target.x-state.x;dy=target.y-state.y;}
    const len=Math.hypot(dx,dy),speed=66;
    walking=false;
    if(len>.5){
      const amount=target?Math.min(speed*dt,len):dt*speed,oldY=state.y,oldX=state.x;
      state.y=clamp(oldY+dy/len*amount,state.stage==='ascent'?SUMMIT:CAMP-58,START);
      const center=trailX(state.y),r=walkingRadius(state.y);
      state.x=clamp(oldX+dx/len*amount+(!target?center-trailX(oldY):0),center-r,center+r);
      if(!openGround(state.x,state.y,state.stage)){
        if(openGround(state.x,oldY,state.stage))state.y=oldY;
        else if(openGround(oldX,state.y,state.stage))state.x=oldX;
        else{state.x=oldX;state.y=oldY;}
      }
      walking=Math.hypot(state.x-oldX,state.y-oldY)>.04;
      if(target&&(len<amount+1||!walking))target=null;
      if(walking){step+=dt;dirty=true;dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';}
    }else if(target)target=null;
    if(dirty&&clock>saveAt){save();saveAt=clock+3;}
  }
  function framing(dt,snap=false){
    let fx=state.x,fy=state.y,scale=1;
    if(film&&film!=='watch'){
      if(film==='flag'){fx=trailX(SUMMIT);fy=SUMMIT-55*smooth(seconds/11);scale=1.13-.13*smooth(seconds/13);}
      else{
        fx=campX;fy=CAMP-7;scale=1.16;
        if(film==='story'){
          const shot=story[Math.min(8,Math.floor(seconds/5))][1];
          const focus={leo:[-23,0,1.45],itza:[23,0,1.45],trees:[-65,-26,1.18],branches:[-46,-26,1.35],embers:[0,8,1.5],glow:[-52,-16,1.3]};
          const [dx,dy,z]=focus[shot]||[0,-3,1.16];fx+=dx;fy+=dy;scale=z;
        }
      }
    }
    const ease=snap?1:1-Math.exp(-dt*(film?2.8:6));zoom+=(scale-zoom)*ease;
    cx+=(clamp(fx-width/(2*zoom),0,WIDTH-width/zoom)-cx)*ease;
    cy+=(clamp(fy-height*.58/zoom,-32,HEIGHT-height/zoom)-cy)*ease;
  }
  function drawActors(t){
    const seated=['story','roast','picnic','out'].includes(film)&&seconds>(film==='roast'?2:.5);
    for(const [i,who] of ['leo','itza'].entries()){
      const side=i?1:-1;
      let x=state.x+side*13,y=state.y+i*3,d=dir,animated=walking;
      if(film&&film!=='watch'){
        const peak=film==='flag',progress=smooth(seconds/2),near=peak?15:film==='tent'?36:29;
        x+=( (peak?trailX(SUMMIT):campX)+side*near-x)*progress;
        y+=((peak?SUMMIT:CAMP)+(film==='tent'?-21:7)-y)*progress;
        d=peak&&seconds>6?'up':side<0?'right':'left';animated=seconds<1.8;
        if(film==='tent'){y+=Math.sin(seconds*2+i)*1.7;x+=side*Math.sin(seconds*.7)*2;}
        if(peak&&seconds>6&&seconds<8)y-=Math.abs(Math.sin(seconds*5))*4;
      }
      if(film==='watch'){
        d=discovery?.[0]===3370?'left':'right';y-=Math.sin(Math.min(seconds,1)*Math.PI)*1.6;
      }
      if(film==='story'){
        const beat=Math.floor(seconds/5),local=seconds%5;
        if(i===1&&beat===6)y-=Math.sin(clamp(local/.9,0,1)*Math.PI)*3;
        if(beat===8)y-=Math.abs(Math.sin(t*4+i))*1.3;
        x+=side*Math.sin(local*.8)*(i&&beat===4?2:1);
      }
      if(collect&&clock-collect.start<.65)y+=Math.sin((clock-collect.start)/.65*Math.PI)*3;
      g.fillStyle='#3e493949';g.beginPath();g.ellipse(x,y-1,10,3,0,0,7);g.fill();
      const frame=animated?2+Math.floor((film?seconds:step)/.14+i*.25)%4:(t+i*.61)%4.2<.16?1:0;
      const ox=Math.round(x-16),oy=Math.round(y-46+(seated?2:0));
      if(!seated||!drawHomeActor(g,{who,pose:'eat',frame:frame===1?1:0,x:ox,y:oy,outfits:api.getOutfits(),getCharacterImage:api.getCharacterImage,getRawImage:api.assetImage,getPoseImage:api.assetImage}))
        drawCharacter(g,ox,oy,who,d,frame,api.getCharacterImage,api.getOutfits());
      if(film==='story'||film==='watch'||film==='tent'||film==='picnic'){
        const beat=film==='story'?Math.floor(seconds/5):0,local=seconds%5;
        const speaking=film==='story'&&(i===0?[1,3,5,7].includes(beat):[2,6,8].includes(beat));
        const gesture=speaking?Math.sin(clamp(local/3,0,1)*Math.PI):film==='tent'||film==='picnic'?Math.abs(Math.sin(t*1.4+i)):film==='watch'&&i?1:0;
        if(gesture>.15){
          const handX=Math.round(x-side*(7+6*gesture)),handY=Math.round(y-14-4*gesture);
          g.fillStyle='#594c4b';g.fillRect(handX-(side<0?4:0),handY+1,6,3);
          g.fillStyle='#d89e7d';g.fillRect(handX,handY,3,2);
        }
        if(seated&&speaking&&local>.3&&local<4.2){
          const lipX=Math.round(x-side*7),lipY=oy+22;
          g.fillStyle='#8b5a50';g.fillRect(lipX,lipY,2,Math.sin(local*10)>.3?2:1);
        }
      }
      if(film==='roast'&&seated){
        const lift=seconds>9&&i===0?5:0,hx=x-side*8,hy=y-14+Math.sin(t*2+i);
        const tx=hx-side*17,ty=hy+8-lift+Math.sin(t*1.3+i)*2;
        g.strokeStyle='#8b6242';g.beginPath();g.moveTo(hx,hy);g.lineTo(tx,ty);g.stroke();
        g.fillStyle=seconds>9&&!i?'#674535':seconds>6?'#deae78':'#f2e4c8';g.fillRect(tx-2,ty-2,4,3);
        g.fillStyle='#d89f80';g.fillRect(hx-2,hy-1,3,2);
      }
    }
  }
  function render(dt){
    framing(dt);const t=reduced.matches?clock*.2:clock,top=cy,bottom=cy+height/zoom;
    phase=api.lighting?.sample().phase||'day';
    const atCamp=Math.abs(state.y-CAMP)<170,storyNight=atCamp&&['fire','roast','story','out'].includes(film);
    const desired=storyNight?(film==='fire'?smooth(seconds/6):1):film==='tent'?.42*smooth(seconds/15):0;
    campLight+=(desired-campLight)*Math.min(1,dt*2.5);
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#809b9c';g.fillRect(0,0,width,height);
    g.save();g.scale(zoom,zoom);g.translate(-Math.round(cx),-Math.round(cy));
    world.draw(g,top,bottom,t,campLight>.58?'night':phase,state,()=>drawActors(t),()=>{
      for(const item of supplies){
        if(item.y<top-12||item.y>bottom+12)continue;
        if(!picked.has(item.id))provision(g,item,t);
        else if(collect?.item===item&&clock-collect.start<.45){const k=(clock-collect.start)/.45;provision(g,{...item,y:item.y-k*7},t,1-k);}
      }
      if(top<CAMP+65&&bottom>CAMP-90)campProps(g,state.stage,film,seconds,t);
      if(film==='flag'&&seconds>2)flag(g,trailX(SUMMIT)+4,SUMMIT-8,t,(seconds-2)/4);
      if(film==='story'&&seconds>=14&&seconds<42){
        const reveal=smooth((seconds-33)/3),fx=campX-84+12*Math.sin(seconds*.43)+14*reveal,fy=CAMP-34+Math.sin(t*1.3)*2;
        if(reveal){g.save();g.globalAlpha=reveal;animal(g,'deer',fx-12,fy+10,t,1.25,true);g.restore();}
        for(let i=0;i<3;i++){
          const lx=fx+Math.cos(t+i*2)*(3+reveal*3),ly=fy+Math.sin(t*1.3+i)*3;
          glow(g,lx,ly,9,'#ffdb876a');g.fillStyle='#ffedac';g.fillRect(lx,ly,2,1);
        }
      }
    });
    const night=Math.max(phase==='night'?1:0,campLight),warm=phase==='dawn'||phase==='dusk';
    if(night||warm){g.fillStyle=night?'rgba(30,39,83,'+(night*.49)+')':phase==='dawn'?'#eaa3a44b':'#d88b4f50';g.fillRect(cx,cy,width/zoom+2,height/zoom+2);}
    if(atCamp&&(storyNight||['fire','roast'].includes(state.stage))){
      const power=film==='out'?1-smooth(seconds/4):film==='fire'?smooth(seconds/6):1;
      if(power){g.save();g.globalCompositeOperation='screen';glow(g,campX,CAMP+3,64,'rgba(255,136,60,'+power*(.42+.035*Math.sin(t*5))+')');g.restore();}
    }
    if(night<.2&&state.y>3050){
      for(let i=0;i<3;i++){
        const beam=cx+42+i*141+7*Math.sin(t*.24+i+cy/165);
        g.fillStyle=phase==='dawn'?'#ffe4af16':'#fff5bd12';g.beginPath();g.moveTo(beam,top);
        g.lineTo(beam+8,top);g.lineTo(beam-44,bottom);g.lineTo(beam-72,bottom);g.closePath();g.fill();
      }
    }
    for(let i=0;i<22;i++){
      const wy=Math.floor((top-35)/190)*190+(i*59)%Math.ceil(height/zoom+220);
      const wx=trailX(wy)+Math.sin(i*97)*135+Math.sin(t*.49+i)*9,py=wy+Math.cos(t*.8+i)*5;
      if(night>.25){g.fillStyle='#ffeea8';g.globalAlpha=.3+.65*Math.abs(Math.sin(t*1.1+i));g.fillRect(wx,py,2,1);g.globalAlpha=1;}
      else if(i%5===0){g.fillStyle=warm?'#d48f67':'#e9bc73';g.fillRect(wx,py,1+Math.abs(Math.sin(t*7))*3,2);g.fillRect(wx+2,py-2,2,2);}
      else{g.fillStyle='#f7ebbc6a';g.fillRect(wx,py,1,1);}
    }
    g.restore();
    if(fade>0){g.fillStyle='rgba(43,63,60,'+fade+')';g.fillRect(0,0,width,height);}
  }
  function resize(){const ratio=(shell.clientWidth||800)/(shell.clientHeight||440);
    width=Math.min(640,Math.max(196,Math.round(258*ratio)));height=Math.min(410,Math.round(width/ratio));
    canvas.width=width;canvas.height=height;g.imageSmoothingEnabled=false;framing(0,true);render(0);}
  function frame(now){
    const dt=last?Math.min(.08,(now-last)/1000):0;last=now;
    const blocked=document.hidden||api.camera?.isOpen();
    if(!blocked){advance(dt);if(!alive)return;updateHUD();render(paused?0:dt);}
    audio.update(film==='story'?'story':Math.abs(state.y-RIVER)<155?'river':campLight>.4?'fire':state.y<1100?'summit':'forest',phase==='night'||campLight>.5,clock,paused||blocked||departing);
    if(alive)id=requestAnimationFrame(frame);
  }
  canvas.onpointerup=e=>{
    if(film||departing||e.button!==0)return;audio.unlock();
    const rect=canvas.getBoundingClientRect(),y=clamp(cy+(e.clientY-rect.top)*height/rect.height/zoom,SUMMIT,START);
    const x=cx+(e.clientX-rect.left)*width/rect.width/zoom,r=walkingRadius(y);
    target={x:clamp(x,trailX(y)-r,trailX(y)+r),y};keys.clear();canvas.focus();
  };
  canvas.onkeydown=e=>{
    if(film||departing)return;
    const k=e.key.toLowerCase();if(vectors[k]){audio.unlock();e.preventDefault();keys.add(k);target=null;}
    if((k==='e'||k===' ')&&!e.repeat){e.preventDefault();interact();}
  };
  function keyup(e){keys.delete(e.key.toLowerCase());}
  function blur(){keys.clear();target=null;}
  function visibility(){if(document.hidden){blur();audio.update('forest',false,clock,true);if(dirty)save();}}
  function escape(e){if(e.key==='Escape'&&!api.camera?.isOpen()){e.stopImmediatePropagation();e.preventDefault();if(!film)leave();}}
  window.addEventListener('keydown',escape,true);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
  canvas.onblur=blur;document.addEventListener('visibilitychange',visibility);
  const observer=new ResizeObserver(resize);observer.observe(shell);updateHUD();resize();canvas.focus();id=requestAnimationFrame(frame);
  return ()=>{alive=false;if(dirty)save();cancelAnimationFrame(id);observer.disconnect();music();audio.stop();
    window.removeEventListener('keydown',escape,true);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);};
}
