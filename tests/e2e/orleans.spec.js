import {test,expect} from '@playwright/test';
const saveKey='oowwww-game-v1';
async function enter(page,{rain=false}={}){
 await page.addInitScript(key=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
  position:{x:24,y:94},outfits:{itza:{look:'principal',hair:'rosa'},leo:{look:'adidas'}},pets:{},
  dayNight:{mode:'night'},soundEffects:{enabled:false},leoVoice:{enabled:false}
 }));},saveKey);
 await page.goto('/game.html');await page.locator('#start-game').click();
 await page.getByRole('button',{name:'Elegir viaje en el muelle'}).click();
 await page.getByRole('button',{name:'Zarpar · Nueva Orleans'}).click();
 await expect(page.getByRole('button',{name:'Plano',exact:true})).toBeVisible();
 if(rain){
  await b(page,'Ambiente').click();await b(page,'Lluvia ligera').click();await b(page,'Cerrar panel').click();
  // Rebase the animation clock with active ripples and verify the next frame renders.
  await page.waitForFunction(()=>performance.now()>1300);
 }
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1000));
}
const b=(p,name)=>p.getByRole('button',{name,exact:true});
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
async function click(page,name){await b(page,name).click();await page.clock.runFor(48);}
async function venue(page,name,ms=18000){
 await click(page,'Plano');await click(page,'Lugares para visitar');await click(page,name);await page.clock.runFor(ms);
}
test('Rue des Livres lets both readers browse for free, buy and reread all four excerpts',async({page})=>{
 await page.setViewportSize({width:390,height:844});await enter(page);
 await venue(page,'Librería Rue des Livres',18000);
 const quote=page.locator('.open-book blockquote'),price='Comprar · 2 conchitas';
 for(const [i,[name,line]] of [
  ['El extranjero','Mamá'],['La metamorfosis','Gregorio Samsa'],
  ['La campana de cristal','higuera'],['Si los gatos desaparecieran del mundo','mi vida']
 ].entries()){
  await click(page,name);await expect(quote).toContainText(line);
  expect((await read(page)).orleans.books).toHaveLength(i);
  await click(page,price);await expect(quote).toContainText(line);
  await expect(b(page,price)).toHaveCount(0);
  expect((await read(page)).hawaii.shells).toBe(10-i*2);
 }
 await click(page,'Seguir paseando');await click(page,'Ambiente');await click(page,'Mis libros');
 await click(page,'La campana de cristal');await expect(quote).toContainText('higuera');
 await expect(b(page,price)).toHaveCount(0);await page.reload();
 expect((await read(page)).orleans.books).toHaveLength(4);
});
test('New Orleans serves a paid meal, remembers a tram stop and preserves equipped looks',async({page})=>{
 test.setTimeout(110000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await enter(page,{rain:true});
 await venue(page,'Café de las Flores',9000);await click(page,'Pedir en el mostrador');await page.clock.runFor(2800);
 await click(page,'Café au lait · 2');await page.clock.runFor(2600);
 await click(page,'Mesa junto a la ventana');await page.clock.runFor(4500);
 await click(page,'Brindar juntos');await page.clock.runFor(2100);
 await click(page,'Levantarse');await click(page,'Salir a la calle');
 const state=await read(page);expect(state.hawaii.shells).toBe(10);expect(state.orleans.bag.cafe).toBe(0);expect(state.outfits.itza.hair).toBe('rosa');
 await click(page,'Plano');await click(page,'Mercado de las Flores');await page.clock.runFor(3500);await click(page,'Subir al tranvía');
 await click(page,'Avenida de la Bienvenida');await page.clock.runFor(1800);await expect(b(page,'Plano')).toBeVisible();
 expect((await read(page)).orleans.stops).toContain('food');expect((await read(page)).orleans.weather).toBe('rain');expect(errors).toEqual([]);
});
test('a couple can listen to the quartet, dance and return to the plaza with one music box',async({page})=>{
 await enter(page);const before=(await read(page)).outfits;
 await venue(page,'Escuchar al cuarteto',8000);
 await click(page,'Solo escuchar');await page.clock.runFor(2600);
 await click(page,'Bailar juntos');await page.clock.runFor(4400);
 expect((await read(page)).outfits).toEqual(before);
 await click(page,'Seguir paseando');await click(page,'Guardar en la vitrina');
 await expect(b(page,'Plano')).toBeVisible();
 expect((await read(page)).orleans.prizes.filter(id=>id==='cajita')).toHaveLength(1);
});
test('wheel makes a complete circuit, both can exercise, and the display survives a visit home',async({page})=>{
 test.setTimeout(150000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await enter(page);
 await venue(page,'Rueda de la fortuna',15000);await expect(b(page,'Omitir recorrido')).toBeVisible();
 await page.clock.runFor(49000);await click(page,'Guardar en la vitrina');expect((await read(page)).orleans.prizes).toContain('rueda');
 await venue(page,'Together Strength Club');await click(page,'Entrenamiento libre');
 await click(page,'Press de banca plano');await page.clock.runFor(5800);await expect(b(page,'Finalizar ejercicio')).toBeVisible();
 await click(page,'Finalizar ejercicio');await click(page,'Salir a la calle');
 await click(page,'Plano');await click(page,'Together Strength Club');await page.clock.runFor(4300);
 await click(page,'Subir al tranvía');await click(page,'Viajar fuera de la ciudad');await click(page,'Nuestra casita');
 await page.clock.runFor(2000);await expect(page.locator('.home-scene')).toBeVisible();
 await page.reload();expect((await read(page)).orleans.display).toBe('rueda');expect(errors).toEqual([]);
});
async function stageTap(page,x,y){
 const point=await page.locator('.city-view').evaluate((c,[x,y])=>{
  const k=Math.min(c.width/480,c.height/270),b=c.getBoundingClientRect();
  return {x:((c.width-480*k)/2+x*k)*b.width/c.width,y:((c.height-270*k)/2+y*k)*b.height/c.height};
 },[x,y]);
 await page.locator('.city-view').click({position:point,force:true});
}
test('magical targets, five alternating throws, teacups and coaster award repeatable keepsakes',async({page})=>{
 test.setTimeout(150000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await enter(page);
 await venue(page,'Puntería mágica',12000);
 // Tap each moving lane in successive passes. All input goes through the display.
 for(let cycle=0;cycle<2;cycle++)for(let i=0;i<7;i++){
  const x=76+i*53,y=98+i%3*29;
  for(const dx of [-8,8])for(const dy of [-6,6])await stageTap(page,x+dx,y+dy);
  await page.clock.runFor(150);
 }
 await page.clock.runFor(31000);await click(page,'Guardar en la vitrina');
 await venue(page,'Lanzamiento de aros',5000);
 const range=async(name,value)=>page.getByRole('slider',{name}).evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));},value);
 for(let i=0;i<5;i++){await range('Dirección',73);await range('Fuerza',81);await click(page,'Lanzar aro');await page.clock.runFor(1040);}
 // The last landed ring stays visible briefly before the prize is presented.
 await page.clock.runFor(750);
 await click(page,'Guardar en la vitrina');
 await venue(page,'Tazas de porcelana',3100);await click(page,'Luna');await click(page,'Giro · 1×');
 await page.clock.runFor(28000);await click(page,'Guardar en la vitrina');
 await venue(page,'Montaña rusa',6000);await page.clock.runFor(39000);await click(page,'Guardar en la vitrina');
 const s=(await read(page)).orleans;expect(s.scores.rings).toBe(15);expect(s.scores.magic).toBeGreaterThanOrEqual(5);
 expect(s.prizes).toEqual(expect.arrayContaining(['oso','rana','taza','globo']));expect(errors).toEqual([]);
});
test('the secret balcony can be found on foot, paused, revisited and photographed',async({page})=>{
 test.setTimeout(100000);await enter(page);await click(page,'Plano');await click(page,'Lugares para visitar');
 await expect(b(page,'Escalera del patio')).toHaveCount(0);await click(page,'Cerrar panel');
 await click(page,'Plano');const map=page.locator('.city-panel canvas');
 const bounds=await map.boundingBox();await map.click({position:{x:bounds.width*113/1280,y:bounds.height*413/900}});
 await page.clock.runFor(14500);await click(page,'Escalera del patio');await page.clock.runFor(4800);await click(page,'Pausar');
 await page.clock.runFor(65000);await expect(b(page,'Reanudar')).toBeVisible();await click(page,'Reanudar');await page.clock.runFor(61000);
 await click(page,'Guardar en la vitrina');await expect(b(page,'Todas las luces · Reproducir')).toBeVisible();
 await click(page,'Todas las luces · Reproducir');await click(page,'Omitir recorrido');await click(page,'Bajar a la ciudad');
 const state=(await read(page)).orleans;expect(state.secret).toBe(true);expect(state.memories.terraza.name).toBe('Todas las luces de la ciudad');expect(state.prizes.filter(p=>p==='estrella')).toHaveLength(1);
});
test('on a portrait phone a custom routine keeps both partners present and the ferry returns from Hawaii',async({page})=>{
 test.setTimeout(120000);await page.setViewportSize({width:390,height:844});await enter(page);
 await venue(page,'Together Strength Club',15000);await click(page,'Mi rutina');
 const choose=page.getByRole('combobox',{name:'Ejercicio para añadir'});
 for(const exercise of ['bici','jalon']){await choose.selectOption(exercise);await click(page,'Añadir estación');}
 await click(page,'Comenzar rutina');await page.clock.runFor(6500);await click(page,'Finalizar ejercicio');
 await click(page,'Continuar la rutina');await page.clock.runFor(7000);await click(page,'Finalizar ejercicio');
 await click(page,'Salir con ropa del club');await click(page,'Plano');await click(page,'Together Strength Club');
 await page.clock.runFor(3500);await click(page,'Subir al tranvía');await click(page,'Viajar fuera de la ciudad');await click(page,'Hawái');
 await page.clock.runFor(2000);await expect(b(page,'Barco a Nueva Orleans')).toBeVisible();
 await click(page,'Barco a Nueva Orleans');await page.clock.runFor(500);await expect(b(page,'Plano')).toBeVisible();
 const s=await read(page);expect(s.orleans.routine).toEqual(['bici','jalon']);expect(s.outfits.itza).toMatchObject({look:'hombros',hair:'rosa'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
});
test('the market handoff costs one shell and leaves the bouquet and rain in the street',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await enter(page,{rain:true});
 await venue(page,'Puesto de flores',9000);
 const wallet=parseInt(await page.locator('.city-panel p').innerText(),10);
 await click(page,'Comprar flores · 1');
 await page.clock.runFor(7200);
 await expect(page.locator('.orleans output')).toContainText('lirios');
 await click(page,'Seguir paseando');
 await venue(page,'Fuente de las camelias',3300);
 await expect(page.locator('.orleans')).toHaveAttribute('data-venue','fountain');
 await page.clock.runFor(10000);
 const save=await read(page);
 expect(save.hawaii.shells).toBe(wallet-1);
 expect(save.orleans).toMatchObject({bouquet:true,weather:'rain'});
 await expect(b(page,'Plano')).toBeVisible();expect(errors).toEqual([]);
});
