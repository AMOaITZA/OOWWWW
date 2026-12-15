import {test,expect} from '@playwright/test';

test('the wedding can pause on the drums, play through the last dance and finish on the floor',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>localStorage.setItem('oowwww-game-v1',JSON.stringify({
  position:{x:105,y:54},leoVoice:{enabled:false},soundEffects:{enabled:true}
 })));
 await page.goto('/game.html');
 await page.locator('#start-game').click();
 await page.locator('#world').focus();
 await page.keyboard.press('e');
 const stage=page.locator('.wedding-cinema');
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 const shot=id=>expect(stage).toHaveAttribute('data-shot',id);
 await shot('arrival');
 await page.clock.install();
 await page.clock.pauseAt(new Date(Date.now()+500));
 await click('Nuestras promesas');
 await click('Sí, quiero');
 await shot('kiss');
 await click('El pastel');
 await shot('cake');
 await page.clock.runFor(6200);
 await shot('waltz');
 await click('Batucada');
 await shot('drums');
 await page.clock.runFor(550);
 await stage.click({position:{x:108,y:461}});
 await click('Pausar historia');
 const picture=()=>stage.evaluate(canvas=>canvas.toDataURL('image/jpeg',.3));
 const frozen=await picture();
 await page.clock.runFor(450);
 expect(await picture()).toEqual(frozen);
 await click('Reproducir historia');
 await page.clock.runFor(15600);
 await shot('party');
 await page.clock.runFor(16400);
 await shot('end');
 await page.clock.runFor(15100);
 await expect(page.locator('.wedding-vow')).toContainText('guardé pastel');
 await click('Reproducir historia');
 await shot('arrival');
 await page.keyboard.press('Escape');
 await expect(stage).toHaveCount(0);
 expect(errors).toEqual([]);
});
