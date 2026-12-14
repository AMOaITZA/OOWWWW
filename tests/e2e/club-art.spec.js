import {test,expect} from '@playwright/test';

test('the collar, neck and jaw stay together across all four sports kits',async({page})=>{
 await page.goto('/game.html');
 const issues=await page.evaluate(async()=>{
  const {drawTraining,gymPose}=await import('/game/orleans/gym.js');
  const art=await import('/game/assets.js');
  await art.prepareSceneAssets('orleans');
  const fits={leo:{look:'adidas'},itza:{look:'hombros'}};
  const api={getOutfits:()=>fits,getCharacterImage:url=>art.outfitImage(url,fits)};
  const tile=document.createElement('canvas');tile.width=84;tile.height=72;
  const g=tile.getContext('2d',{willReadFrequently:true}),errors=[];
  for(const [kit,hair] of [['black','negro'],['cherry','cafe'],['lilac','rubio'],['ocean','rosa']]){
   fits.leo.kit=fits.itza.kit=kit;fits.itza.hair=hair;
   for(const [id,speed] of [['dominada',2.55],['eliptica',3.6],['remo',2.55]]){
    const step=2*Math.PI/speed/64;
    for(const who of ['leo','itza'])for(let i=0;i<64;i++){
     g.clearRect(0,0,84,72);
     drawTraining(g,api,who,id,42,63,(i+.5)*step,true,1);
     const q=gymPose(id,i*step);
     const x=42+Math.round(q.shoulder[0])+(q.front?0:who==='itza'?2:1);
     const y=63+Math.round(q.shoulder[1]);
     // Follow the centre pixel from jaw to collar. The two skin rows
     // must remain visible even at maximum reach and while blinking.
     const column=g.getImageData(x,y-3,1,5).data;
     const tone=who==='itza'?[237,176,139]:[198,133,99];
     if([3,7,11,15,19].some(j=>column[j]!==255)||
        [8,12].some(j=>tone.some((v,k)=>column[j+k]!==v))){
      errors.push({id,who,kit,i});break;
     }
    }
   }
  }
  return errors;
 });
 expect(issues).toEqual([]);
});

test('all 31 stations animate both outfits inside the native sprite bounds',async({page})=>{
 await page.goto('/game.html');
 const result=await page.evaluate(async()=>{
  const gym=await import('/game/orleans/gym.js'),art=await import('/game/assets.js');
  await art.prepareSceneAssets('orleans');
  const fits={leo:{look:'adidas',kit:'ocean'},itza:{look:'hombros',kit:'black'}};
  const api={getOutfits:()=>fits,getCharacterImage:url=>art.outfitImage(url,fits)};
  const tile=document.createElement('canvas');tile.width=84;tile.height=72;
  const ctx=tile.getContext('2d',{willReadFrequently:true}),issues=[];
  for(const id of Object.keys(gym.exercises))for(const who of ['itza','leo']){
   const hashes=new Set();
   for(let i=0;i<24;i++){
    ctx.clearRect(0,0,84,72);gym.drawTraining(ctx,api,who,id,42,63,i*.11,true,1);
    const data=new Uint32Array(ctx.getImageData(0,0,84,72).data.buffer);
    let hash=0;
    for(let j=0;j<data.length;j++){
     if(data[j]&&(j<84||j>=84*71||j%84===0||j%84===83))issues.push([id,who,i,'edge']);
     hash=Math.imul(hash^data[j],16777619);
    }
    hashes.add(hash);
   }
   if(hashes.size<5)issues.push([id,who,'little motion']);
  }
  return {issues:issues.slice(0,10),count:Object.keys(gym.exercises).length};
 });
 expect(result).toEqual({issues:[],count:31});
});

test('club floor, pause, station changes, solo routines and returning to the street',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1600,height:760});
 await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
  position:{x:24,y:94},outfits:{itza:{look:'principal'},leo:{look:'principal'}},leoVoice:{enabled:false}
 })));
 const btn=name=>page.getByRole('button',{name,exact:true});
 await page.goto('/game.html');await page.locator('#start-game').click();
 await btn('Elegir viaje en el muelle').click();await btn('Zarpar · Nueva Orleans').click();
 await expect(btn('Plano')).toBeVisible();
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1000));
 const tap=async name=>{await btn(name).click();await page.clock.runFor(64);};
 await tap('Plano');await tap('Lugares para visitar');await tap('Together Strength Club');
 await page.clock.runFor(17000);
 const canvas=page.locator('.orleans .city-view');
 const box=await canvas.boundingBox();
 for(const [i,name] of ['Pecho','Espalda','Pierna','Glúteos','Bíceps','Tríceps','Hombros','Cardio'].entries()){
  const k=box.height/258;
  await canvas.click({position:{x:box.width/2+(66+i%4*116-240)*k,y:box.height+((i<4?151:219)-277)*k}});
  await page.clock.runFor(5600);
  await expect(page.getByLabel('Grupo muscular')).toHaveValue(name);
  await tap('Cerrar panel');
 }
 await tap('Entrenamiento libre');await page.getByLabel('Grupo muscular').selectOption('Espalda');
 await tap('Dominadas');await page.clock.runFor(5900);await tap('Pausar');
 const shot=()=>canvas.evaluate(c=>c.toDataURL());
 const frozen=await shot();await page.clock.runFor(600);expect(await shot()===frozen).toBe(true);
 await tap('Reanudar');await page.clock.runFor(600);expect(await shot()===frozen).toBe(false);
 await tap('Cambiar estación');await tap('Remo sentado en polea');await page.clock.runFor(2200);
 await tap('Finalizar ejercicio');await tap('Mi rutina');
 await page.getByLabel('Quién entrena').selectOption('itza');
 for(const id of ['curl','bici']){
  await page.getByLabel('Ejercicio para añadir').selectOption(id);await tap('Añadir estación');
 }
 await tap('Comenzar rutina');await page.clock.runFor(5700);
 await tap('Finalizar ejercicio');await tap('Continuar la rutina');await page.clock.runFor(5700);
 await expect(page.locator('.city-bar output')).toHaveText('Bicicleta estática');
 await tap('Finalizar ejercicio');await tap('Salir a la calle');
 await expect(btn('Plano')).toBeVisible();expect(errors).toEqual([]);
});
