import {mountSceneTime} from '../scene-time.js';
import {beachActor} from '../beach-outfits.js';
import content from '../data/content.json';
import * as intro from './inicio.js';
import * as letter from './carta.js';
import * as gallery from './galeria.js';
import * as reasons from './razones.js';
import * as playlist from './playlist.js';
import * as tv from './recuerdos.js';
import * as counter from './contador.js';
import * as places from './lugares.js';
import * as ending from './final.js';
import * as wardrobe from './armario.js';
import * as boda from './boda.js';
import * as secreto from './secreto.js';
import * as grabadora from './grabadora.js';
import * as pesca from './pesca.js';
import * as casita from './casita.js';
import * as hallazgo from './hallazgo.js';
import * as hawai from './hawai.js';
import * as mirador from './mirador.js';
import * as cocina from './cocina.js';
import * as huerto from './huerto.js';
import * as barca from './barca.js';
import * as space from './space.js';
import {portraitSheet} from '../space/suits.js';
import * as orleans from './orleans.js';
import * as hiking from './hiking.js';
import * as cala from './cala.js';
import * as album from './album.js';
import {prepareSceneAssets} from '../assets.js';
import {activateDialog} from '../dialog.js';
import {createExperienceTransitions} from '../experience-transitions.js';
import manifest from '../data/assets.json';
import '../experience-theme.css';
import '../scene-presentation.css';
const modules={space,inicio:intro,carta:letter,galeria:gallery,razones:reasons,playlist,recuerdos:tv,contador:counter,lugares:places,final:ending,armario:wardrobe,boda,secreto,grabadora,pesca,casita,hallazgo,hawai,mirador,cocina,huerto,barca,album,cala,hiking,orleans};
const extraContent={space:{title:'Beyond the Stars',eyebrow:'Itza y Leo'},orleans:{title:'Nueva Orleans',eyebrow:'Una ciudad llena de recuerdos'},secreto:{title:'Nuestro rinconcito secreto',eyebrow:'Solo tú y yo'},grabadora:{title:'La grabadora de Leo',eyebrow:'Mi voz para ti'},
  pesca:{title:'Lago de los peluches',eyebrow:'Una misión para conocer a Ponyo'},
  casita:{title:'Nuestra casita',eyebrow:'Aquí estamos en casa'},
  hallazgo:{title:'Un secreto para ti',eyebrow:'Tesoros de nuestro mundo'},
  hiking:{title:'Sendero de montaña',eyebrow:'A Little Adventure Together'},
  cala:{title:'Cala de las tortugas',eyebrow:'Desde nuestro muelle'},
  hawai:{title:'Nuestra escapada a Hawái',eyebrow:'Un viaje contigo'},
  mirador:{title:'Orilla de los deseos',eyebrow:'Una noche para los dos'},
  cocina:{title:'Nuestra cocina',eyebrow:'Hecho entre los dos'},
  huerto:{title:'Nuestro jardín',eyebrow:'Algo bonito que crece contigo'},
  barca:{title:'Un paseo en barca',eyebrow:'Pequeñas islas, grandes recuerdos'},
  album:{title:'Nuestro álbum',eyebrow:'Recuerdos de nuestra Canon'}};
const immersiveScenes=new Set(['space','orleans','hiking','cala','hawai','casita','boda','pesca','mirador','cocina','huerto','barca','album']);
export function createHost(api){
  const panel=document.getElementById('experience');
  const body=document.getElementById('experience-content');
  const title=document.getElementById('experience-title');
  const category=document.getElementById('experience-category');
  const closeButton=document.getElementById('close-experience');
  const paper=panel.querySelector('.experience-panel');
  panel.dataset.presentation='scene';
  closeButton.textContent='← Volver';
  closeButton.title='Volver al mundo';
  const transition=createExperienceTransitions(panel,paper);
  const hero=document.createElement('header');hero.className='experience-hero';
  const art=document.createElement('img');art.className='experience-hero-art';
  art.alt='';art.setAttribute('aria-hidden','true');art.width=384;art.height=128;art.decoding='async';
  const heading=document.createElement('div');heading.className='experience-heading';
  heading.append(category,title);hero.append(art,heading);paper.insertBefore(hero,body);
  let cleanup=()=>{},releaseDialog=()=>{};
  function theme(id){
    const worldCamera=document.querySelector('.header-actions .camera-open-control');
    if(worldCamera)worldCamera.hidden=true;
    paper.dataset.experience=id;
    paper.dataset.sceneKind=immersiveScenes.has(id)?'immersive':'story';
    panel.dataset.experience=id;
    closeButton.hidden=id==='hawai'||id==='cala'||id==='hiking';
    const image=id==='boda'?manifest.wedding.background:manifest.experienceHeaders?.[id==='help'?'inicio':id];
    art.hidden=!image;if(image&&art.getAttribute('src')!==image)art.src=image;
    body.scrollTop=0;
  }
  function show(){
    releaseDialog=activateDialog(panel,{onClose:close,initialFocus:body.querySelector('.hawaii-back')||closeButton,
      fallbackFocus:document.getElementById('world')});
    // Reset after the dialog is visible: browsers can restore a hidden scroll
    // container's old offset when it is shown again.
    body.scrollTop=0;body.scrollLeft=0;
    transition.arrive();
  }
  function addSceneControls(id){
    const selectors=id==='casita'?[['.home-video-controls','Controles de la tele']]:
      id==='pesca'?[['.fishing-collection','Mis peluches']]:[];
    for(const [selector,label] of selectors){
      const controls=body.querySelector(selector);if(!controls)continue;
      const drawer=document.createElement('details');drawer.className='scene-options';
      const summary=document.createElement('summary');summary.textContent=label;
      drawer.append(summary);controls.replaceWith(drawer);drawer.append(controls);
    }
  }
  function followHouseCamera(id){
    if(id!=='casita')return ()=>{};
    const canvas=body.querySelector('.home-scene'),frame=body.querySelector('.home-scene-frame');
    if(!canvas||!frame)return ()=>{};
    let width=0,height=0,lastKey='';
    function update(){
      if(!width||!height)return;
      const activity=canvas.dataset.activity||'eat',key=activity+':'+width+':'+height;
      if(key===lastKey)return;lastKey=key;
      const scale=Math.max(width/canvas.width,height/canvas.height);
      const target=activity==='sleep'?85:activity==='tv'?374:234;
      const renderedWidth=canvas.width*scale,renderedHeight=canvas.height*scale;
      const x=Math.max(width-renderedWidth,Math.min(0,width/2-target*scale));
      const y=Math.max(height-renderedHeight,Math.min(0,height/2-canvas.height/2*scale));
      Object.assign(canvas.style,{position:'absolute',width:renderedWidth+'px',height:renderedHeight+'px',left:x+'px',top:y+'px',objectFit:'fill'});
      canvas.dataset.cameraFocus=String(target);
    }
    const resize=new ResizeObserver(entries=>{const rect=entries[0].contentRect;width=rect.width;height=rect.height;update();});
    const activity=new MutationObserver(update);resize.observe(frame);activity.observe(canvas,{attributes:true,attributeFilter:['data-activity']});
    return ()=>{resize.disconnect();activity.disconnect();};
  }
  let generation=0;
  async function open(id,arrival=null){
    if(!modules[id])return;
    if(!panel.hidden)close();
    transition.reset();
    body.replaceChildren();
    const data=content[id]||extraContent[id]||{};
    theme(id);
    title.textContent=data.title||id;
    category.textContent=data.eyebrow||'Nuestro pequeño mundo';
    const request=++generation,assets=prepareSceneAssets(id);
    if(assets){
      const pending=document.createElement('p');pending.className='scene-loading';pending.setAttribute('role','status');
      pending.textContent='Preparando '+title.textContent+'…';body.append(pending);
      closeButton.hidden=false;show();
      await assets;
      if(generation!==request||panel.hidden)return;
      pending.remove();
    }
    cleanup=modules[id].mount(body,data,{...api,arrival,requestClose:close,openExperience:open})||(()=>{});
    const releaseTime=id==='space'?()=>{}:mountSceneTime(paper,api.lighting,body);
    addSceneControls(id);
    const releaseHouseCamera=followHouseCamera(id),releaseModule=cleanup;
    const releasePhoto=immersiveScenes.has(id)&&id!=='album'?api.camera?.attach(body,{getScene:()=>({
      canvas:body.querySelector('canvas:not([aria-hidden="true"])'),title:data.title||id,container:panel,
      itzaLook:id==='space'&&body.querySelector('[data-suited=true]')?'space':id==='hawai'?'playa':undefined,
      characterImage:id==='space'&&body.querySelector('[data-suited=true]')?who=>portraitSheet(api,who):id==='hawai'?who=>beachActor(who,api.save.outfits,api.assetImage):undefined
    })}):null;
    cleanup=()=>{api.camera?.close();releasePhoto?.();releaseTime();releaseHouseCamera();releaseModule();};
    if(!assets)show();
    else if(id==='hiking'){
      closeButton.hidden=true;body.querySelector('.hike-map')?.focus({preventScroll:true});
    }else if(id==='cala'){
      closeButton.hidden=true;body.querySelector('.cala-map')?.focus({preventScroll:true});
    }else if(id==='hawai'){
      body.querySelector('.hawaii-back')?.focus({preventScroll:true});closeButton.hidden=true;
    }
  }
  function close(){
    if(panel.hidden)return;
    generation++;
    const bounds=paper.getBoundingClientRect();
    cleanup();cleanup=()=>{};
    releaseDialog();releaseDialog=()=>{};
    transition.depart(bounds,()=>body.replaceChildren());
    const worldCamera=document.querySelector('.header-actions .camera-open-control');
    if(worldCamera)worldCamera.hidden=false;
    api.onClose?.();
  }
  function help(){
    if(!panel.hidden)close();
    transition.reset();
    body.replaceChildren();
    theme('help');
    title.textContent='Cómo jugar';category.textContent='Controles';
    const p=document.createElement('p');
    p.textContent='Toca o haz clic en el suelo para caminar. Toca una casa para acercarte. Al llegar, pulsa el botón de entrada junto a la puerta. En computadora también puedes usar las flechas o WASD, y E cerca de una entrada para abrirla. El armario permite cambiar los conjuntos, incluidos el traje y el vestido de boda. En el mapa general encontrarás el Castillo de nuestra boda: camina hasta su puerta y pulsa el botón de entrada para entrar a la ceremonia. Allí puedes decir «Sí, quiero», saltar al vals o ver la boda completa. En la batucada y la fiesta, toca la pista para sumar percusión y confeti. También encontrarás Los gatitos y dos bancas: tócalos o pulsa E cerca para acariciar o sentarte. Pulsa E otra vez o camina para levantarte.';
    const customization=document.createElement('p');
    customization.textContent='En el armario puedes elegir el cabello negro, café, rosa pastel o rubio claro de Itza. Se conserva con sus conjuntos y al sentarse. Arriba del mundo puedes elegir Amanecer, Día, Atardecer, Noche o Automático. Las opciones manuales se mantienen; Automático alterna cinco minutos de día y cinco de noche.';
    const discoveries=document.createElement('p');
    discoveries.textContent='Explora el bosque: hay un rinconcito con preguntas de Leo, dos cofres y una cartita escondidos. En el estanque puedes pescar peluches para conocer a Ponyo. Nuestra casita permite comer, dormir y ver tu video en la tele. En Más en casa encontrarás la cocina para preparar recetas juntos y el huerto: siembra, riega, recoge flores y decora la casa con un ramo. Al sur está el Muelle de los viajes: puedes ir a Hawái o pasear en barca y descubrir regalos en tres islas. En la Cala de las tortugas, el letrero al norte de la playa marca el sendero de montaña. En Hawái pueden caminar, bailar, comprar bebidas y acariciar una jirafa. En la Orilla de los deseos pueden ver fuegos artificiales y estrellas fugaces. Usa Cámara para tomar fotos con tu Canon retro negra y guardarlas en Nuestro álbum. La grabadora guarda tus mensajes de voz.';
    body.append(p,customization,discoveries);show();
  }
  closeButton.addEventListener('click',close);
  panel.addEventListener('click',event=>{if(event.target===panel)close();});
  return {open,help,close,isOpen:()=>!panel.hidden};
}
