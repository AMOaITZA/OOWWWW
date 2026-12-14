import {node,paragraph,labeledButton} from './dom.js';
import {getLookOptions,getChoice,chooseOutfit} from '../wardrobe.js';
import {kits,clubLook,wearingKit} from '../orleans/sportswear.js';
import {drawCharacter} from '../pair.js';
import {prepareLooks,outfitImage} from '../assets.js';
import {drawItzaCloseup,itzaPortraitUrl} from '../itza-portrait.js';
import {HAIR_OPTIONS,getHairColor,chooseHairColor} from '../hair.js';
import '../hair.css';

export function mount(root,_data,api){
  let who='itza',facing='down',walking=false,clock=0,loading=true;
  paragraph(root,'Elige a Itza o Leo y prueba sus conjuntos. Tu elección se guarda automáticamente.','wardrobe-intro');
  const tabs=node('div','wardrobe-tabs');
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Personaje');
  const directions=node('div','wardrobe-direction');
  directions.setAttribute('role','group');directions.setAttribute('aria-label','Dirección de la vista previa');
  const items=node('div','wardrobe-items');
  items.setAttribute('role','group');items.setAttribute('aria-label','Conjuntos completos');
  const hair=node('fieldset','hair-picker'),hairLegend=node('legend'),hairOptions=node('div','hair-color-options');
  hairLegend.textContent='Color de cabello de Itza';
  hair.setAttribute('role','group');hair.setAttribute('aria-label','Color de cabello de Itza');
  hair.append(hairLegend,hairOptions);
  const preview=node('canvas','wardrobe-preview');
  preview.width=320;preview.height=250;
  preview.setAttribute('role','img');
  const info=paragraph(root,'Cargando conjuntos…','wardrobe-info');
  info.setAttribute('role','status');info.setAttribute('aria-live','polite');
  const walkButton=labeledButton('Ver caminata',()=>{
    walking=!walking;clock=0;walkButton.textContent=walking?'Detener animación':'Ver caminata';
    walkButton.setAttribute('aria-pressed',String(walking));draw();
  },'wardrobe-category');
  walkButton.setAttribute('aria-pressed','false');
  const layout=node('div','wardrobe-layout'),left=node('div','wardrobe-left'),right=node('div','wardrobe-right');
  const mirror=node('div','wardrobe-mirror'),mirrorLabel=node('span','wardrobe-mirror-label','El probador');
  mirrorLabel.setAttribute('aria-hidden','true');mirror.append(mirrorLabel,preview);
  const collection=node('section','wardrobe-collection');collection.append(info,items);
  left.append(tabs,mirror,directions,walkButton);
  const sports=node('fieldset','club-collection'),kitList=node('div','kit-list');
  sports.append(node('legend','','Ropa deportiva'),kitList);
  right.append(collection,sports,hair);layout.append(left,right);root.append(layout);
  let alive=true;
  const available=sheet=>Boolean(api.assetImage(sheet));
  function draw(){
    if(!alive)return;
    const ctx=preview.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#F3D9B1';ctx.fillRect(0,0,160,125);
    for(let y=0;y<125;y+=16){ctx.fillStyle='#D9C2A3';ctx.fillRect(0,y,160,1);}
    // Anchor the feet to the same baseline for every direction and frame.
    ctx.fillStyle='#C8AA8F';ctx.fillRect(55,108,50,4);
    const frame=walking?2+clock%4:0;
    ctx.save();ctx.scale(2,2);
    drawCharacter(ctx,24,7,who,facing,frame,url=>outfitImage(url,api.save.outfits),api.save.outfits);
    if(who==='itza'&&!wearingKit(api.save.outfits[who],who)){
      const look=getChoice(api.save.outfits,who,available);
      if(look&&look!=='boda')drawItzaCloseup(ctx,api.assetImage(itzaPortraitUrl),look,{down:0,right:1,up:2}[facing],frame,24,7,32,48);
    }
    ctx.restore();
  }
  function select(id,kit){
    if(loading||!chooseOutfit(api.save.outfits,who,id,available))return;
    if(kit){
      api.save.outfits[who].kit=kit;
      const city=api.save.orleans??={};
      city.kits={...city.kits,[who]:kit};
      city.sport=true;
    }
    const promise=api.onOutfitChange();
    render();
    Promise.resolve(promise).then(()=>{if(alive)draw();});
  }
  function selectHair(id){
    if(loading||!chooseHairColor(api.save.outfits,who,id))return;
    const promise=api.onOutfitChange();render();
    Promise.resolve(promise).then(()=>{if(alive)draw();});
  }
  function render(){
    if(!alive)return;
    // Restore focus after rebuilding controls; keyboard selection remains usable.
    const focus=root.contains(document.activeElement)?document.activeElement.dataset.wardrobeFocus:null;
    tabs.replaceChildren();directions.replaceChildren();items.replaceChildren();hairOptions.replaceChildren();
    hair.hidden=who!=='itza';
    for(const name of ['itza','leo']){
      const button=labeledButton(name==='itza'?'Itza':'Leo',()=>{who=name;clock=0;render();},'wardrobe-tab');
      button.dataset.wardrobeFocus='who-'+name;
      button.classList.toggle('selected',who===name);
      button.setAttribute('aria-pressed',String(who===name));tabs.append(button);
    }
    for(const [direction,label] of [['down','Frente'],['right','Lado'],['up','Espalda']]){
      const button=labeledButton(label,()=>{facing=direction;clock=0;render();},'wardrobe-face');
      button.dataset.wardrobeFocus='direction-'+direction;
      button.classList.toggle('selected',facing===direction);
      button.setAttribute('aria-pressed',String(facing===direction));directions.append(button);
    }
    const options=getLookOptions(who),selected=getChoice(api.save.outfits,who,available);
    const activeKit=wearingKit(api.save.outfits[who],who);
    kitList.replaceChildren();
    const base=options.find(look=>look.id===clubLook[who]);
    for(const [kit,[color]] of Object.entries(kits)){
      const choice=labeledButton(color,()=>select(base.id,kit),'club-kit');
      choice.dataset.wardrobeFocus='kit-'+kit;
      choice.setAttribute('aria-label','Deportivo · '+color);
      choice.setAttribute('aria-pressed',String(activeKit===kit));
      choice.disabled=loading||!available(base.sheet);
      const icon=node('canvas');icon.width=32;icon.height=48;icon.setAttribute('aria-hidden','true');
      const fits={...api.save.outfits,[who]:{...api.save.outfits[who],look:base.id,kit}};
      const sprite=outfitImage(base.sheet,fits);
      if(sprite)icon.getContext('2d').drawImage(sprite,0,0,32,48,0,0,32,48);
      choice.prepend(icon);kitList.append(choice);
    }
    for(const look of options){
      const installed=available(look.sheet);
      const button=labeledButton(look.name+(loading?'':installed?'':' · No disponible'),()=>select(look.id),'wardrobe-item');
      button.dataset.wardrobeFocus='look-'+look.id;
      button.classList.toggle('selected',!activeKit&&selected===look.id);
      button.setAttribute('aria-pressed',String(!activeKit&&selected===look.id));
      button.disabled=loading||!installed;
      if(!installed)button.title=loading?'Cargando vista previa':'Este conjunto todavía no está instalado.';
      items.append(button);
    }
    for(const color of HAIR_OPTIONS){
      const button=labeledButton(color.name,()=>selectHair(color.id),'wardrobe-item');
      button.dataset.wardrobeFocus='hair-'+color.id;
      button.style.setProperty('--hair-swatch',color.swatch);
      button.setAttribute('aria-pressed',String(getHairColor(api.save.outfits)===color.id));
      button.classList.toggle('selected',getHairColor(api.save.outfits)===color.id);
      button.disabled=loading;hairOptions.append(button);
    }
    const person=who==='itza'?'Itza':'Leo',count=options.filter(look=>available(look.sheet)).length;
    info.textContent=loading?'Cargando conjuntos…':person+' · '+count+' '+(count===1?'conjunto disponible':'conjuntos disponibles');
    const currentName=activeKit?'Deportivo · '+kits[activeKit][0]:options.find(look=>look.id===selected)?.name??'cargando conjunto';
    if(!loading&&activeKit)info.textContent=person+' · '+currentName;
    preview.setAttribute('aria-label','Vista previa de '+person+', '+currentName+(who==='itza'?', cabello '+HAIR_OPTIONS.find(color=>color.id===getHairColor(api.save.outfits)).name.toLowerCase():'')+', con lentes, '+({down:'de frente',right:'de lado',up:'de espalda'}[facing]));
    walkButton.disabled=loading||count===0;
    if(focus)root.querySelector('[data-wardrobe-focus="'+focus+'"]')?.focus({preventScroll:true});
    draw();
  }
  const timer=setInterval(()=>{if(walking){clock++;draw();}},130);
  prepareLooks().then(()=>{if(alive){loading=false;render();}});
  render();
  return ()=>{alive=false;clearInterval(timer);};
}
