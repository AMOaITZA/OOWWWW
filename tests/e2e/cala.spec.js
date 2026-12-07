import {test,expect} from '@playwright/test';

test('the village pier takes the equipped couple to a walkable beach and back',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
    position:{x:24,y:94},outfits:{itza:{look:'boda',hair:'rubio'},leo:{look:'alternativo'}},
    leoVoice:{enabled:false}
  })));
  await page.goto('/game.html');
  await page.locator('#start-game').click();
  const pier=page.getByRole('button',{name:'Elegir viaje en el muelle'});
  await pier.click();
  await page.getByRole('button',{name:'Zarpar · Cala de las tortugas'}).click();
  const beach=page.locator('.cala'),back=page.getByRole('button',{name:'Volver en barco'});
  await expect(back).toBeVisible();
  await page.locator('.cala-map').focus();
  await page.keyboard.down('ArrowRight');
  await expect.poll(()=>beach.getAttribute('data-x').then(Number)).toBeGreaterThan(170);
  await page.keyboard.up('ArrowRight');
  await back.click();
  await expect(pier).toBeVisible();
  await expect(beach).toHaveCount(0);
});
