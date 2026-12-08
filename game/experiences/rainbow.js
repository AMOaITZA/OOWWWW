import {createFlight,SKY_HEIGHT} from '../rainbow-flight.js';
import {drawSky} from '../rainbow-sky.js';
import {drawGiraffe,giraffeArt} from '../giraffe.js';
import {recordFlight} from '../pets.js';
import {node,labeledButton} from './dom.js';
import './rainbow.css';

// Mounted over the Hawaiian beach. The host owns the only animation loop.
export function mountFlight(parent,api,actors,sound,onReturn){
  const layer=node('section','rainbow-flight'),sky=node('canvas','rainbow-sky');
  layer.setAttribute('aria-label','Rainbow Giraffe Adventure');sky.tabIndex=0;
  sky.setAttribute('aria-label','Vuelo en jirafa. Toca, pulsa espacio o flecha arriba para impulsarte.');
  const hud=node('div','rainbow-hud'),score=node('strong'),progress=node('progress'),note=node('span','rainbow-milestone');
  progress.max=20;progress.setAttribute('aria-label','Progreso del vuelo');note.setAttribute('role','status');hud.append(score,progress,note);
  const card=node('section','rainbow-card'),title=node('h2'),line=node('p'),detail=node('small');
  const portrait=node('canvas','rainbow-portrait');portrait.width=80;portrait.height=84;portrait.setAttribute('aria-hidden','true');
  const buttons=node('div','rainbow-choices'),pause=labeledButton('Pausar',()=>pauseFlight(),'rainbow-pause');
  const start=labeledButton('',mainAction),back=labeledButton('Regresar al mapa',()=>leave(false));
  const postcard=labeledButton('Guardar postal',async()=>{
    postcard.disabled=true;
    try{
      const saved=await api.camera.keepPostcard(sky,'rainbow-giraffe-postcard','Hasta el cielo podemos llegar juntos.');
      if(live)detail.textContent=saved.durable?'Postal guardada en Nuestro álbum.':'Postal disponible en el álbum durante esta sesión.';
    }catch(error){if(live){detail.textContent=error.message;postcard.disabled=false;}}
  });
  buttons.append(start,back,postcard);card.append(portrait,title,line,detail,buttons);layer.append(sky,hud,pause,card);parent.append(layer);
  const underneath=[...parent.children].filter(el=>el!==layer).map(el=>[el,el.inert]);
  underneath.forEach(([el])=>{el.inert=true;});
  const width=Math.min(432,Math.max(180,Math.round(SKY_HEIGHT*(parent.clientWidth||800)/(parent.clientHeight||450))));
  sky.width=width;sky.height=SKY_HEIGHT;
  const g=sky.getContext('2d'),pg=portrait.getContext('2d');g.imageSmoothingEnabled=pg.imageSmoothingEnabled=false;
  let game=createFlight(width),mode='ready',age=0,time=0,visualScore=0,lastScore=-1,milestoneUntil=-1,melody=0,live=true;
  function leave(home){
    if(!live||mode==='leaving')return;mode='leaving';age=0;layer.classList.add('rainbow-leaving');card.hidden=pause.hidden=true;
    layer.dataset.destination=home?'home':'map';sound.play('land');
  }
  function show(next){
    mode=next;age=0;layer.dataset.flight=mode;card.hidden=['playing','celebrate','cloud'].includes(mode);
    pause.hidden=mode!=='playing';portrait.hidden=mode!=='reward';
    postcard.hidden=mode!=='reward'||!api.camera?.keepPostcard;back.hidden=mode==='reward';detail.hidden=false;
    if(mode==='ready'){title.textContent='Rainbow Giraffe Adventure';line.textContent='Vuela junto a Itza y Leo y alcanza 20 puntos.';detail.textContent='Espacio, ↑ o un toque para ganar altura.';start.textContent='Empezar a volar';}
    if(mode==='paused'){title.textContent='Vuelo en pausa';line.textContent='Cuando quieras, seguimos.';detail.hidden=true;start.textContent='Continuar';}
    if(mode==='lost'){title.textContent='¡Buen intento!';line.textContent='Puntuación obtenida: '+game.state.score+'/20';detail.textContent='¡La jirafa está lista para volver a intentarlo!';start.textContent='Volver a intentar';}
    if(mode==='reward'){title.textContent='¡Muchas felicidades!';line.textContent='Completaste los 20 puntos y ahora tienes a la jirafa viviendo en tu casa.';detail.textContent='Hasta el cielo podemos llegar juntos.';start.textContent='¡Vamos a casa!';}
    if(!card.hidden)start.focus({preventScroll:true});else sky.focus({preventScroll:true});
  }
  function flap(){if(mode==='ready')show('playing');if(mode==='playing'&&game.impulse())sound.play('flap');}
  function mainAction(){
    if(mode==='lost'){game=createFlight(width);lastScore=-1;visualScore=0;milestoneUntil=-1;melody=0;show('ready');}
    else if(mode==='paused')show('playing');
    else if(mode==='reward')leave(true);
    else if(mode==='ready')flap();
  }
  function pauseFlight(){if(mode==='playing'){sound.mute();show('paused');}}
  function keys(e){
    if(!live)return;
    if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(mode==='playing')pauseFlight();else if(['ready','paused','lost'].includes(mode))leave(false);return;}
    if(e.key!==' '&&e.key!=='ArrowUp')return;
    if(mode==='ready'&&document.activeElement===back)return;
    if(!['ready','playing'].includes(mode))return;
    e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)flap();
  }
  function hidden(){if(document.hidden)pauseFlight();}
  sky.onpointerdown=e=>{if(e.button===0&&e.isPrimary){e.preventDefault();flap();}};
  window.addEventListener('keydown',keys,true);window.addEventListener('blur',pauseFlight);document.addEventListener('visibilitychange',hidden);
  function tick(dt){
    if(!live)return;
    if(mode!=='paused'){time+=dt;age+=dt;}
    if(mode==='leaving'&&age>.38){onReturn(layer.dataset.destination==='home');return;}
    const s=game.state;
    if(mode==='playing'){
      game.tick(dt);
      if(lastScore!==s.score&&s.score>0){
        if(s.score!==20)sound.play('gate');
        if([5,10,15].includes(s.score)){note.textContent={5:'¡Muy bien!',10:'¡Ya van por la mitad!',15:'¡Casi llegamos!'}[s.score];milestoneUntil=time+1.55;}
      }
      if(s.mode==='won'||s.mode==='lost'){
        if(recordFlight(api.save,s.score))api.onProgressChange?.();
        sound.play(s.mode==='won'?'win':'land');show(s.mode==='won'?'celebrate':'cloud');
      }else if(time>melody){melody=time+7;sound.play('wind');}
    }else if(mode==='cloud'&&age>.55)show('lost');
    else if(mode==='celebrate'&&age>4.3)show('reward');
    if(s.score!==lastScore){
      lastScore=s.score;score.textContent='Puntuación: '+s.score+'/20';progress.value=s.score;
      if(s.score&&score.animate)score.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],220);
    }
    note.hidden=time>milestoneUntil;
    visualScore+=(s.score-visualScore)*Math.min(1,dt*3);
    const phase=api.lighting?.sample().phase||'day';
    layer.dataset.phase=phase;
    drawSky(g,api,actors,s,time,phase,{celebration:mode==='reward'?4.3:mode==='celebrate'?age:0,loss:mode==='lost'?1:mode==='cloud'?age:0,progress:visualScore});
    if(mode==='reward'){pg.clearRect(0,0,80,84);drawGiraffe(pg,api.assetImage(giraffeArt),{x:45,y:78,t:time,mode:'watch',bend:.15});}
  }
  show('ready');tick(0);
  return {tick,pause:pauseFlight,dispose(){live=false;underneath.forEach(([el,inert])=>{el.inert=inert;});window.removeEventListener('keydown',keys,true);window.removeEventListener('blur',pauseFlight);document.removeEventListener('visibilitychange',hidden);layer.remove();}};
}
