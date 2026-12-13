import {test,expect} from '@playwright/test';

const key='oowwww-game-v1';
const formal={itza:{look:'boda',hair:'cafe'},leo:{look:'boda'}};
const click=(page,name)=>page.getByRole('button',{name,exact:true}).click();
async function start(page,position){
 await page.setViewportSize({width:1850,height:875});
 await page.addInitScript(({key,position,formal})=>localStorage.setItem(key,JSON.stringify({
  position,outfits:formal,leoVoice:{enabled:false},dayNight:{mode:'day'}
 })),{key,position,formal});
 await page.goto('/game.html');await page.locator('#start-game').click();
}
test('the waltz plays turning poses, keeps the music player and exits to the last chapter',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await start(page,{x:105,y:54});
 await page.locator('#world').focus();await page.keyboard.press('e');
 const screen=page.locator('.wedding-cinema');
 await click(page,'Bailar el vals');
 await expect(screen).toHaveAttribute('data-dance','vuelta de la pareja');
 await expect(screen).toHaveAttribute('data-dance','paso al costado');
 await click(page,'Siguiente');
 await expect(page.locator('.wedding-stage-title')).toHaveText('Para recordar');
 await expect(screen).toHaveAttribute('data-dance','');
 await expect(page.locator('#music-audio')).not.toHaveAttribute('src',/.+/);
 expect(errors).toEqual([]);
});
test('wide flight uses a single full-width stage throughout launch',async({page})=>{
 test.setTimeout(90000);
 await start(page,{x:24,y:94});
 if(await page.locator('#world-menu-toggle').isVisible())await page.locator('#world-menu-toggle').click();
 await page.locator('#space-button').click();
 const stage=page.locator('.cosmos .stage');
 await expect(stage).toBeVisible();
 async function covers(){
  const box=await stage.boundingBox();
  expect(box.x).toBeLessThanOrEqual(.5);expect(box.x+box.width).toBeGreaterThanOrEqual(1849.5);
  expect(box.y).toBeLessThanOrEqual(.5);expect(box.y+box.height).toBeGreaterThanOrEqual(874.5);
 }
 await covers();
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1200));
 await click(page,'Iniciar aventura espacial');await page.clock.runFor(250);
 await click(page,'Explorar');await click(page,'Probar trajes');await page.clock.runFor(2500);
 await click(page,'Despegar');
 for(const dt of [4500,13500,10000,6200]){await page.clock.runFor(dt);await covers();}
 await expect(page.locator('.cosmos')).toHaveAttribute('data-scene','ship');
});
test('independent sports outfits persist without replacing the saved wedding clothes',async({page})=>{
 test.setTimeout(90000);
 await start(page,{x:24,y:94});await click(page,'Elegir viaje en el muelle');await click(page,'Zarpar · Nueva Orleans');
 await expect(page.locator('.orleans')).toBeVisible();
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1200));
 const tap=async name=>{await click(page,name);await page.clock.runFor(60);};
 await tap('Plano');await tap('Lugares para visitar');await tap('Together Strength Club');await page.clock.runFor(16000);
 await tap('Entrenamiento libre');
 await expect(page.getByLabel('Conjunto de Itza')).toHaveValue('black');
 await page.getByLabel('Conjunto de Leo').selectOption('ocean');
 await page.getByLabel('Grupo muscular').selectOption('Hombros');
 await tap('Press de hombros');await page.clock.runFor(5700);
 await tap('Finalizar ejercicio');await tap('Salir a la calle');
 const save=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 expect(save.outfits).toMatchObject(formal);expect(save.orleans.kits.leo).toBe('ocean');
});
