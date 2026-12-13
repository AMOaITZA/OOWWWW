import {test,expect} from '@playwright/test';
import {worlds} from '../../game/space/worlds.js';

const key='oowwww-game-v1';
const button=(parent,name)=>parent.getByRole('button',{name,exact:true});
const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function open(p,space){
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.url().includes('/game/space/')&&!r.ok()&&r.status()!==304)errors.push(r.url());});
 await p.addInitScript(([key,space])=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   position:{x:24,y:94},space,dayNight:{mode:'night'},outfits:{itza:{hair:'rosa',look:'principal'},leo:{look:'adidas'}},
   soundEffects:{enabled:false},leoVoice:{enabled:false},pets:{giraffe:{unlocked:true,best:20}},orleans:{prizes:['rueda']}
  }));
 },[key,space]);
 await p.goto('/game.html');await p.locator('#start-game').click();
 async function menu(){
  if(await p.locator('#world-menu-toggle').isVisible())await p.locator('#world-menu-toggle').click();
  await p.locator('#space-button').click();await expect(p.locator('.cosmos')).toBeVisible();
 }
 await menu();
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+1000));
 const run=async ms=>{await p.clock.runFor(ms);};
 const click=async name=>{await button(p,name).click();await run(64);};
 async function go(name,ms=5500){
  await click('Explorar');await button(p.locator('.deck'),name).click();await run(ms);
 }
 return {click,run,go,menu,errors};
}
test('launch, Mars sanctuary, skip, shared flight, reload and return to Earth',async({page:p})=>{
 test.setTimeout(150000);
 const {click,run,go,errors}=await open(p);
 const previous=await saved(p);
 await expect(button(p,'Continuar exploración')).toBeDisabled();
 await click('Iniciar aventura espacial');await go('Probar trajes',2200);
 await expect(p.locator('.cosmos')).toHaveAttribute('data-suited','true');
 await click('Despegar');await run(34000);
 await click('Sistema solar');await run(1300);await click('Marte');await click('Viajar a Marte');
 await expect(p.locator('.cosmos')).toHaveAttribute('data-film','travel');
 await run(12500);
 await go('Cueva luminosa');await run(300);
 await expect(p.locator('.cosmos')).toHaveAttribute('data-scene','temple');
 await go('Acercarse a Cosmi',25100);await click('Omitir');await click('Volver a Marte');await run(200);
 await p.keyboard.press('f');await run(850);
 await go('Isla suspendida',2400);await click('Unir estrellas');
 for(let i=0;i<7;i++)await click('Unir siguiente estrella');
 expect((await saved(p)).space.charts).toContain('mars');
 await click('Volver al paisaje');await click('Aterrizar');
 await expect(button(p,'Aterrizar')).toBeVisible();
 await p.keyboard.down('s');await run(650);await p.keyboard.up('s');await click('Aterrizar');await run(1300);
 await expect(button(p,'Volar')).toBeVisible();
 const progress=(await saved(p)).space;
 expect(progress.items).toEqual(['mars']);expect(progress.secrets).toEqual(['mars']);
 await p.clock.resume();await p.reload();await p.locator('#start-game').click();await p.locator('#space-button').click();
 await button(p,'Continuar exploración').click();
 await expect(button(p,'Volar')).toBeVisible();await button(p,'Cohete').click();
 await button(p,'Sistema solar').click();await button(p,'Tierra').click();await button(p,'Regresar a la Tierra').click();
 await button(p,'Omitir').click();await expect(p.locator('.cosmos')).toHaveAttribute('data-suited','false');
 await expect(button(p,'Volar')).toHaveCount(0);
 const after=await saved(p);
 for(const k of ['position','outfits','pets','orleans','dayNight'])expect(after[k]).toEqual(previous[k]);
 expect(after.space.items).toEqual(['mars']);expect(errors).toEqual([]);
});
test('free navigation, all rewards, accessories, friends, flag, finale and home',async({page:p})=>{
 test.setTimeout(210000);
 const {click,go,run,errors}=await open(p,{started:true,scene:'ship',orbit:'mars',visits:['mars'],items:['mars'],films:['travel']});
 await click('Continuar exploración');
 for(const w of worlds.filter(w=>w.id!=='mars')){
  await click('Sistema solar');await run(1400);await click(w.name);await click('Viajar a '+w.name);
  await expect(button(p,'Omitir')).toBeVisible();await click('Omitir');
  await go(w.item,4700);expect((await saved(p)).space.items).toContain(w.id);
  await go('Saludar a '+w.friend,4500);
  await go(w.action,6000);
  if(w.id==='moon')expect((await saved(p)).space.flag).toBe(true);
  const action={mercury:'Equipar botas',jupiter:'Crear burbujas',uranus:'Arcoíris pastel',neptune:'Encender proyector'}[w.id];
  if(action){
   await click('Explorar');await click('Tesoros del universo');await click(w.item);await click(action);
   if(w.id==='uranus')await click('Regresar');
   await run(w.id==='jupiter'?2900:1000);
  }
  await go('Volver al cohete');
 }
 await run(36000);
 await click('Seguir explorando');
 await click('Explorar');await click('Álbum espacial');await click('Nuestro pequeño universo');
 await expect(p.locator('.deck canvas')).toBeVisible();await click('Más postales');await click('Regresar');
 const result=(await saved(p)).space;
 expect(result.films).toContain('finale');expect(result.items.length).toBe(9);expect(result.friends.length).toBe(8);
 expect(result.memories).toContain('finale');expect(result.lit).toContain('jupiter');
 expect(result.boots).toBe(true);expect(result.color).toBe(4);expect(result.projector).toBe(true);
 await click('Sistema solar');await run(1400);await click('Tierra');await click('Regresar a la Tierra');await run(14000);
 await click('Nuestra casita');await p.locator('.home-outings summary').click();await click('Proyector de estrellas');
 expect((await saved(p)).space.projector).toBe(false);expect(errors).toEqual([]);
});
test('touch viewport, repeat launch and seated cabin interactions',async({browser})=>{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const {click,run,go,errors}=await open(p,{started:true,films:['launch']});
 await click('Iniciar aventura espacial');await button(p,'Despegar').tap();await run(2500);
 await click('Omitir');await go('Descansar',3000);await click('Levantarse');
 await go('Ver por la ventana',2700);await click('Levantarse');await go('Iluminación',2500);
 await p.setViewportSize({width:844,height:390});await run(130);
 await click('Sistema solar');await run(2600);await click('Saturno');
 await expect(button(p,'Viajar a Saturno')).toBeVisible();expect(errors).toEqual([]);await p.close();
});
test('the pier opens the port and the complete awakening grants one permanent power',async({page:p})=>{
 test.setTimeout(120000);
 const {click,run,go,errors}=await open(p,{started:true,scene:'temple',orbit:'mars',visits:['mars']});
 await click('Continuar exploración');await expect(p.locator('.cosmos')).toHaveAttribute('data-scene','temple');
 await go('Acercarse a Cosmi',50000);await click('Quedarse aquí');
 await go('Acercarse a Cosmi',900);await click('Omitir');await click('Volver a Marte');
 expect((await saved(p)).space.items).toEqual(['mars']);
 await p.clock.resume();await p.locator('#close-experience').click();
 await button(p,'Elegir viaje en el muelle').click();await button(p,'Estación espacial').click();
 await expect(button(p,'Despegar')).toBeVisible();await expect(button(p,'Volar')).toHaveCount(0);
 expect((await saved(p)).space.items).toEqual(['mars']);expect(errors).toEqual([]);
});
