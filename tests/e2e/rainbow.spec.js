import {test,expect} from '@playwright/test';

test('from the Hawaiian giraffe to a permanent garden pet and an album postcard',async({page})=>{
  test.setTimeout(110000);page.setDefaultTimeout(9000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().includes('/assets/game/')&&r.status()>=400)errors.push(r.url());});
  await page.clock.install();
  // Read the simulation for steering; all gameplay inputs still go through the canvas.
  await page.route('**/game/rainbow-flight.js*',async route=>{
    const response=await route.fetch(),code=await response.text();
    const instrumented=code.replace('return {state:s,impulse,tick};','window.flightTelemetry=s;return {state:s,impulse,tick};');
    expect(instrumented).not.toBe(code);await route.fulfill({response,body:instrumented});
  });
  await page.addInitScript(()=>{
    if(!localStorage.getItem('oowwww-game-v1'))localStorage.setItem('oowwww-game-v1',JSON.stringify({position:{x:24,y:94},dayNight:{mode:'night'},soundEffects:{enabled:false},leoVoice:{enabled:false}}));
  });
  const button=name=>page.getByRole('button',{name,exact:true});
  const photos=async name=>{if(process.env.RAINBOW_SHOTS)await page.screenshot({path:'/tmp/rainbow-'+name+'.png'});};
  async function board(){
    await page.locator('#start-game').click();await button('Elegir viaje en el muelle').click();
    await button('Subir al barco · Hawái').click();await button('Visitar a la jirafa').click();await page.clock.runFor(4200);
  }
  async function mount(){await button('Subirse a la jirafa').click();await page.clock.runFor(4100);await expect(button('Empezar a volar')).toBeVisible();}
  await page.goto('/game.html');await board();
  await button('Acariciar a la jirafa').click();await page.clock.runFor(1700);await photos('pet');await page.clock.runFor(2000);
  await button('Saludar a la jirafa').click();await mount();await photos('ready');
  const layer=page.locator('.rainbow-flight'),readSave=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oowwww-game-v1')));
  await page.keyboard.press('ArrowUp');await page.clock.runFor(240);await button('Pausar').click();
  const held=await page.evaluate(()=>window.flightTelemetry.y);await page.clock.runFor(3000);expect(await page.evaluate(()=>window.flightTelemetry.y)).toBe(held);
  await button('Continuar').click();await page.clock.runFor(3500);await expect(button('Volver a intentar')).toBeVisible();
  await button('Volver a intentar').click();await expect(layer).toHaveAttribute('data-flight','ready');
  await page.locator('.rainbow-sky').click({position:{x:18,y:100}});
  await page.evaluate(()=>{
    const steer=()=>{
      const s=window.flightTelemetry;
      if(s.mode!=='playing')return;
      const gate=s.gates.find(g=>g.x+g.w>52);
      if(s.vy>15&&s.y>(gate?.center??108)+7){
        const target=document.querySelector('.rainbow-sky');
        target.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true,cancelable:true}));
        target.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowUp',bubbles:true}));
      }
      requestAnimationFrame(steer);
    };steer();
  });
  await page.clock.runFor(9500);await photos('flight');
  for(let i=0;i<30&&await layer.getAttribute('data-flight')==='playing';i++)await page.clock.runFor(2200);
  expect((await readSave()).pets.giraffe).toEqual({unlocked:true,best:20});
  await page.clock.runFor(4500);await expect(layer).toHaveAttribute('data-flight','reward');await photos('win');
  await button('Guardar postal').click();await expect(layer).toContainText('Postal guardada');
  await button('¡Vamos a casa!').click();await page.clock.runFor(800);await expect(page.locator('.garden-trip')).toBeVisible();await page.clock.runFor(2200);
  await button('Dar de comer').click();await page.clock.runFor(1500);await photos('garden');await page.clock.runFor(2100);
  await button('Saludar a la jirafa').click();await button('Acariciar').click();await page.clock.runFor(3700);
  await button('Volver a los bancales').click();await page.clock.runFor(2500);
  await expect(page.locator('.garden-plots button')).toHaveCount(6);
  await page.reload();await board();await mount();await button('Empezar a volar').click();await page.clock.runFor(3000);
  await button('Regresar al mapa').click();await page.clock.runFor(600);await expect(layer).toHaveCount(0);
  expect((await readSave()).pets).toEqual({giraffe:{unlocked:true,best:20}});expect((await readSave()).dayNight.mode).toBe('night');
  expect(errors).toEqual([]);
});

test('touch flight pauses on focus loss and survives rotation',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage();await page.clock.install();
  await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({position:{x:24,y:94},leoVoice:{enabled:false},soundEffects:{enabled:false}})));
  await page.goto('http://127.0.0.1:5173/game.html');await page.locator('#start-game').tap();
  const btn=name=>page.getByRole('button',{name,exact:true});
  await btn('Elegir viaje en el muelle').tap();await btn('Subir al barco · Hawái').tap();
  await btn('Visitar a la jirafa').tap();await page.clock.runFor(4300);
  await btn('Subirse a la jirafa').tap();await page.clock.runFor(4100);await btn('Empezar a volar').tap();
  await page.clock.runFor(150);await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  const layer=page.locator('.rainbow-flight');await expect(layer).toHaveAttribute('data-flight','paused');
  await page.setViewportSize({width:844,height:390});await page.clock.runFor(3500);await expect(layer).toHaveAttribute('data-flight','paused');
  await btn('Continuar').tap();await page.locator('.rainbow-sky').tap({position:{x:134,y:130}});
  await expect(layer).toHaveAttribute('data-flight','playing');
  await btn('Pausar').tap();await btn('Regresar al mapa').tap();await page.clock.runFor(800);await expect(layer).toHaveCount(0);
  await expect(page.locator('.hawaii-trip')).toHaveAttribute('data-hawaii-zone','giraffe');
  await context.close();
});
