import {test,expect} from '@playwright/test';

test('a dive earns shells for Hawaii and preserves the equipped outfits and world time',async({page})=>{
  const key='oowwww-game-v1',outfits={itza:{look:'boda',hair:'rosa'},leo:{look:'alternativo'}};
  await page.addInitScript(({key,outfits})=>localStorage.setItem(key,JSON.stringify({
    position:{x:24,y:94},direction:'down',outfits,leoVoice:{enabled:false}
  })),{key,outfits});
  await page.goto('/game.html');
  await page.locator('#start-game').click();
  const pier=page.getByRole('button',{name:'Elegir viaje en el muelle'});
  await pier.click();
  await page.getByText('Zarpar · Cala de las tortugas').click();
  await expect(page.getByRole('button',{name:'Volver en barco'})).toBeVisible();
  const map=page.locator('.cala-map'),dive=page.getByRole('button',{name:'Bucear'});
  await map.focus();await page.keyboard.down('ArrowDown');
  await expect(dive).toBeVisible();await page.keyboard.up('ArrowDown');await dive.click();
  await expect(map).toHaveAttribute('data-diving','true');
  await page.getByRole('button',{name:'Acercarse a la conchita'}).click();
  await page.getByRole('button',{name:'Recoger conchita'}).click();
  const hour=page.locator('#experience').getByLabel('Horario del lugar');
  await hour.selectOption('night');
  await page.getByRole('button',{name:'Salir a la superficie'}).click();
  await expect(map).toHaveAttribute('data-diving','false');
  await page.keyboard.press('Escape');await pier.click();
  await page.getByRole('button',{name:'Subir al barco · Hawái'}).click();
  await expect(page.locator('.hawaii-wallet')).toContainText('13');
  await expect(hour).toHaveValue('night');await hour.selectOption('day');
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  expect(saved.outfits).toEqual(outfits);expect(saved.dayNight.mode).toBe('day');
});
