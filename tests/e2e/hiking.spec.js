import {test,expect} from '@playwright/test';

test('a couple can hike, camp, pause the story and return to the cala with the same light',async({page})=>{
  test.setTimeout(150000);page.setDefaultTimeout(9000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
    position:{x:24,y:94},leoVoice:{enabled:false},soundEffects:{enabled:false},dayNight:{mode:'dawn'}
  })));
  await page.clock.install();
  await page.goto('/game.html');await page.locator('#start-game').click();
  await page.getByRole('button',{name:'Elegir viaje en el muelle'}).click();
  await page.getByRole('button',{name:'Zarpar · Cala de las tortugas'}).click();
  await expect(page.getByRole('button',{name:'Volver en barco'})).toBeVisible();
  const beach=page.locator('.cala');
  async function walkBeach(key,attribute,limit,higher){
    await page.locator('.cala-map').focus();await page.keyboard.down(key);
    await expect.poll(async()=>Number(await beach.getAttribute(attribute)),{intervals:[60]} )[higher?'toBeGreaterThan':'toBeLessThan'](limit);
    await page.keyboard.up(key);
  }
  await walkBeach('ArrowRight','data-x',371,true);await walkBeach('ArrowUp','data-y',111,false);
  await page.getByRole('button',{name:'Entrar al sendero'}).click();
  const hike=page.locator('.hike'),canvas=page.locator('.hike-map'),btn=name=>page.getByRole('button',{name,exact:true});
  await expect(canvas).toBeVisible();
  // Real controls and continuous walking. A lower animation frequency keeps virtual travel inexpensive.
  await page.evaluate(()=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>raf(t=>raf(()=>raf(()=>raf(()=>f(t)))));});
  async function tick(ms){await page.clock.runFor(ms);}
  async function up(ms){await canvas.focus();await page.keyboard.down('ArrowUp');await tick(ms);await page.keyboard.up('ArrowUp');}
  const screenshot=async name=>{if(process.env.HIKE_SHOTS)await page.screenshot({path:'/tmp/hike-'+name+'.png'});};
  await tick(1200);await screenshot('entry');
  async function walkTo(label,maximum=60){
    for(let i=0;i<maximum;i++){
      if(await btn(label).isVisible())return;
      await up(500);
    }
    throw new Error('No se alcanzó '+label+' · '+await hike.innerText());
  }
  for(let i=0;i<6;i++){
    await walkTo('Recoger rama',25);await btn('Recoger rama').click();
    await expect(hike).toContainText('Madera '+(i+1)+'/6');
  }
  await screenshot('river');
  await walkTo('Montar la tienda',65);
  await btn('Montar la tienda').click();await tick(19000);
  await btn('Encender la fogata').click();await tick(7500);
  await btn('Asar bombones').click();await tick(6700);await screenshot('camp');await tick(7900);
  await btn('Escuchar la historia').click();await tick(11000);await btn('Pausar').click();
  const held=await page.locator('.hike-message').innerText();await tick(5000);
  await expect(page.locator('.hike-message')).toHaveText(held);await btn('Continuar').click();await tick(35000);await tick(5500);
  await expect(hike).toHaveAttribute('data-stage','ascent');
  await walkTo('Plantar nuestra bandera',70);await btn('Plantar nuestra bandera').click();await tick(11000);
  await expect(page.locator('.hike-message')).toContainText('siempre es mejor llegar juntos');await screenshot('summit');
  await tick(6800);await expect(beach).toBeVisible();
  await expect(page.locator('#experience .scene-time')).toHaveValue('dawn');
  await expect(beach).toHaveAttribute('data-zone','sand');await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oowwww-game-v1')).hike.trips)).toBe(1);
  await walkBeach('ArrowUp','data-y',112,false);await btn('Entrar al sendero').click();await expect(hike).toHaveAttribute('data-stage','explore');
  await expect(hike).toContainText('Madera 0/6');expect(errors).toEqual([]);
});

test('a saved camp can be revisited by touch, with picnic and story skip',async({page})=>{
  test.setTimeout(90000);page.setDefaultTimeout(9000);
  await page.setViewportSize({width:390,height:780});await page.clock.install();
  await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
    position:{x:24,y:94},leoVoice:{enabled:false},soundEffects:{enabled:false},
    hike:{stage:'roast',picked:['w0','w1','w2','w3','w4','w5','p0'],y:1515}
  })));
  await page.goto('/game.html');await page.locator('#start-game').click();
  await page.getByRole('button',{name:'Elegir viaje en el muelle'}).click();
  await page.getByRole('button',{name:'Zarpar · Cala de las tortugas'}).click();
  await expect(page.getByRole('button',{name:'Volver en barco'})).toBeVisible();
  const beach=page.locator('.cala'),map=page.locator('.cala-map');
  async function beachWalk(key,ms){await map.focus();await page.keyboard.down(key);await page.clock.runFor(ms);await page.keyboard.up(key);}
  while(Number(await beach.getAttribute('data-x'))<372)await beachWalk('ArrowRight',100);
  while(Number(await beach.getAttribute('data-y'))>109)await beachWalk('ArrowUp',100);
  const enter=page.getByRole('button',{name:'Entrar al sendero'});await enter.click();
  const hike=page.locator('.hike'),canvas=page.locator('.hike-map');
  await expect(hike).toHaveAttribute('data-stage','roast');await page.clock.runFor(1400);
  const box=await canvas.boundingBox();await canvas.click({position:{x:box.width*.5,y:box.height*.5}});await page.clock.runFor(900);
  await page.getByRole('button',{name:'Compartir las provisiones'}).click();await page.clock.runFor(6500);
  await expect(hike).toContainText('Provisiones 0');
  await page.getByRole('button',{name:'← Cala'}).click();await page.clock.runFor(1300);
  await expect(beach).toHaveAttribute('data-zone','sand');await page.clock.runFor(1300);await beachWalk('ArrowUp',410);
  await enter.click();await expect(hike).toHaveAttribute('data-stage','roast');await page.clock.runFor(1500);
  await expect(page.getByRole('button',{name:'Compartir las provisiones'})).toBeHidden();
  await page.getByRole('button',{name:'Escuchar la historia'}).click();
  await page.getByRole('button',{name:'Saltar historia'}).click();await page.clock.runFor(5500);
  await expect(hike).toHaveAttribute('data-stage','ascent');
});

test('the cala nest still hatches and the three turtles reach the foam after guarding',async({page})=>{
  await page.clock.install();
  await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
    position:{x:24,y:94},leoVoice:{enabled:false},soundEffects:{enabled:false}
  })));
  await page.goto('/game.html');await page.locator('#start-game').click();
  await page.getByRole('button',{name:'Elegir viaje en el muelle'}).click();
  await page.getByRole('button',{name:'Zarpar · Cala de las tortugas'}).click();
  const beach=page.locator('.cala'),map=page.locator('.cala-map');
  await expect(page.getByRole('button',{name:'Volver en barco'})).toBeVisible();await map.focus();
  await page.keyboard.down('ArrowUp');
  while(Number(await beach.getAttribute('data-y'))>200)await page.clock.runFor(80);
  await page.keyboard.up('ArrowUp');await page.keyboard.down('ArrowRight');
  while(Number(await beach.getAttribute('data-x'))<540)await page.clock.runFor(80);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button',{name:'Cuidar el nido'}).click();await page.clock.runFor(2250);
  await expect(beach).toHaveAttribute('data-phase','walk');
  await page.locator('#experience .scene-time').selectOption('dusk');
  for(let i=0;i<30;i++){
    if(await beach.getAttribute('data-phase')!=='walk')break;
    await page.getByRole('button',{name:'Espantar gaviota'}).click();await page.clock.runFor(700);
  }
  await expect(beach).toHaveAttribute('data-phase','sea');
  await page.getByRole('button',{name:'Seguir explorando'}).click();await expect(beach).toHaveAttribute('data-phase','idle');
});
