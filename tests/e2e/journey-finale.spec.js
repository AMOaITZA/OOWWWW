import {test,expect} from '@playwright/test';
import places from '../../game/data/places.json' with {type:'json'};
import moments from '../../game/data/moments.json' with {type:'json'};
import {BOAT_ISLANDS} from '../../game/boating.js';
import {PLUSHIES} from '../../game/fishing.js';
import {RECIPES} from '../../game/cooking.js';
import {GARDEN_FLOWERS} from '../../game/garden.js';
import {HAWAII_DRINKS} from '../../game/hawaii.js';
import {SECRETS} from '../../game/hidden-secrets.js';
import {SECRET_QUESTIONS} from '../../game/secret-quiz.js';

const key='oowwww-game-v1';
const ids=items=>items.map(item=>item.id);
const counts=items=>Object.fromEntries(ids(items).map(id=>[id,1]));
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('the last home activity unlocks the invitation and the next homecoming reveals a persistent cradle',async({page})=>{
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const [x,y]=places.find(p=>p.id==='casita').arrival;
  const seed={
    position:{x,y},visited:ids(places),fishing:{collection:counts(PLUSHIES)},metPonyo:true,
    hiddenSecrets:{found:ids(SECRETS)},boating:{found:ids(BOAT_ISLANDS),keepsakes:ids(BOAT_ISLANDS)},
    garden:{decorations:ids(GARDEN_FLOWERS)},home:{counts:{eat:1,sleep:1}},cooking:{servings:counts(RECIPES)},
    hawaii:{dances:1,giraffePets:1,drinks:counts(HAWAII_DRINKS)},lakeside:{shows:1,wishes:1},
    camera:{shots:1},secretQuiz:{index:SECRET_QUESTIONS.length,choices:SECRET_QUESTIONS.map(q=>q.options[0].id)},
    journey:{...Object.fromEntries(ids(moments).map(id=>[id,true])),album:true,kiss:true,wedding:true}
  };
  await page.addInitScript(({key,seed})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
    window.cries=0;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.abs(this.buffer?.duration-1.48)<.001)window.cries++;
      return start.apply(this,args);
    };
  },{key,seed});
  await page.goto('/game.html');await page.locator('#start-game').tap();
  const menu=page.locator('#world-menu-toggle'),map=page.locator('#map-button');
  await expect(menu).toBeVisible();await expect(map).toBeHidden();
  await menu.tap();await map.tap();await page.getByText('Progreso del viaje',{exact:true}).tap();
  await expect(page.locator('#journey-steps')).toContainText('Compartir un día en casa · Ver la tele');
  await page.locator('#close-map').tap();await expect(menu).toBeFocused();
  await expect(page.locator('#home-invitation')).toBeHidden();
  await page.locator('#enter-place').tap();await expect(page.locator('[data-home-activity="nursery"]')).toHaveCount(0);
  await page.locator('[data-home-activity="tv"]').tap();
  await expect(page.locator('#journey-announcement')).toHaveText('Regresa a casa y ve la sorpresa final');
  await page.locator('#close-experience').tap();
  await page.getByRole('button',{name:'Regresa a casa y ve la sorpresa final'}).tap();
  const scene=page.locator('.home-scene');
  await expect(scene).toHaveAttribute('data-activity','nursery');await expect(scene).toHaveAttribute('data-baby','crying');
  await expect.poll(()=>page.evaluate(()=>window.cries)).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Acunar al bebé'}).tap();await expect(scene).toHaveAttribute('data-baby','sleeping');
  await page.reload();await page.locator('#start-game').tap();await expect(page.locator('#home-invitation')).toBeHidden();
  await page.locator('#enter-place').tap();await page.getByRole('button',{name:'Ver la cuna'}).tap();
  await expect(scene).toHaveAttribute('data-baby','sleeping');expect(await page.evaluate(()=>window.cries)).toBe(0);
  expect(errors).toEqual([]);
});
