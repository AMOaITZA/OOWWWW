import {test,expect} from '@playwright/test';

const key='oowwww-game-v1';
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
async function enter(page,seed){
  await page.addInitScript(({key,seed})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
  },{key,seed});
  await page.goto('/game.html',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Entrar',exact:true}).tap();
}
async function homeActivity(page,name){
  await page.getByText('Más en casa',{exact:true}).tap();
  await page.getByRole('button',{name,exact:true}).tap();
}
test('a slow island and kitchen do not block village entry or a tap at the house door',async({page})=>{
  let release;
  const waiting=new Promise(resolve=>{release=resolve;});
  const errors=[],requested=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/\/(archipelago|kitchen)\.png(?:\?|$)/,async route=>{
    requested.push(route.request().url());await waiting;await route.continue();
  });
  try{
    await enter(page,{position:{x:37,y:57}});
    await page.locator('#world-menu-toggle').tap();await page.locator('#map-button').tap();
    await page.getByRole('button',{name:'Nuestra casita',exact:true}).tap();
    const door=page.getByRole('button',{name:'Entrar a la casita',exact:true});
    await door.tap();
    await expect(page.locator('.home-scene')).toBeVisible();
    await homeActivity(page,'Cocinar juntos');
    await expect(page.locator('.scene-loading')).toBeVisible();
    await page.locator('#close-experience').tap();
    await page.locator('#world-menu-toggle').tap();await page.locator('#map-button').tap();
    await page.getByRole('button',{name:'Nuestra casita',exact:true}).tap();
    await expect(page.locator('.home-scene')).toBeVisible();
    release();
    await homeActivity(page,'Cocinar juntos');
    await page.locator('[data-cooking-choose="pastel"]').tap();
    const egg=page.locator('[data-cooking-ingredient="huevo"]');
    await egg.tap();await page.getByText('Recetario',{exact:true}).tap();
    await page.locator('[data-cooking-recipe="pastel"].cooking-recipe').tap();
    await expect(egg).toBeDisabled();
    await page.getByText('Recetario',{exact:true}).tap();
    await page.getByRole('button',{name:'Empezar de nuevo'}).tap();
    await expect(egg).toBeEnabled();
    expect(requested.some(url=>url.includes('kitchen.png'))).toBe(true);
    expect(errors).toEqual([]);
  }finally{release();}
});

test('a watered plot flowers while the garden is closed and survives a reload',async({page})=>{
  await enter(page,{position:{x:37,y:53}});
  const door=page.getByRole('button',{name:'Entrar a la casita',exact:true});
  await door.tap();await homeActivity(page,'Cuidar el huerto');
  await page.getByRole('button',{name:/Sembrar cosmos/}).tap();
  await page.getByRole('button',{name:'Regar las flores'}).tap();
  const deadline=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).garden.plots[4].readyAt,key);
  expect(deadline).toBeGreaterThan(Date.now());
  await page.locator('#close-experience').tap();await page.reload();
  await page.clock.setFixedTime(new Date(deadline+1000));
  await page.locator('#start-game').tap();await door.tap();await homeActivity(page,'Cuidar el huerto');
  await page.getByRole('button',{name:'Recoger flores'}).tap();
  await expect(page.locator('.garden-harvest-count')).toHaveText('1 flor recogida');
});

test('the recorder recognizes completed memories and fireworks from an older save',async({page})=>{
  await enter(page,{position:{x:98,y:23},boating:{keepsakes:['cerezo','estrellas','jardin']},lakeside:{shows:1}});
  await page.getByRole('button',{name:'Entrar · La grabadora de Leo'}).tap();
  await expect(page.locator('.recorder-count')).toHaveText('2 / 3 notas desbloqueadas');
  await expect(page.locator('[data-filename="mensaje-01.mp3"]')).toContainText('Acaricia a Ponyo');
  await expect(page.locator('[data-filename="mensaje-02.mp3"]')).toContainText('Desbloqueada');
  await expect(page.locator('[data-filename="mensaje-03.mp3"]')).toContainText('Desbloqueada');
  await expect(page.locator('.voice-note-audio')).not.toHaveAttribute('src',/.+/);
});
