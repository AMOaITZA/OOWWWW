import test from 'node:test';
import assert from 'node:assert/strict';
import {allowed,flight,pair,distance,move,route} from '../game/space/motion.js';
import {worlds,restore,itinerary,remember} from '../game/space/worlds.js';
import {loadSave,writeSave} from '../game/save.js';

test('all surface activities reachable on foot, including every way back',()=>{
 assert.equal(new Set(worlds.map(w=>w.id)).size,9);
 for(const w of worlds){
  const p=pair(159,251),points=itinerary(w.id,{});
  for(const target of [...points.slice(1),points[0]]){
   if(target.id==='secret')continue;
   p.path=route(p,target,w.blocks);
   for(let i=0;i<160&&p.path.length;i++){
    move(p,new Set(),.05,w.blocks,w.id,false,i*.05);
    assert.ok(allowed(p.x,p.y,w.blocks));
   }
   assert.ok(distance(p,target)<1,w.id+' '+target.id);
  }
 }
});
test('shared flight, airborne secrets and valid landing independent of map coordinates',()=>{
 for(const w of worlds){
  const p=pair(159,251),goal=itinerary(w.id,{}).find(pt=>pt.id==='secret');
  assert.equal(allowed(goal.x,goal.y,w.blocks),false);
  assert.ok(flight(p,w.blocks));p.path=route(p,goal,w.blocks);
  for(let i=0;i<100;i++)move(p,new Set(['r']),.05,w.blocks,w.id,false,i*.05);
  assert.ok(distance(p,goal)<1);assert.ok(p.z>87);assert.ok(p.trail.length<=24);
  assert.equal(flight(p,w.blocks),false);
  p.path=route(p,{x:300,y:294},w.blocks);
  for(let i=0;i<100;i++)move(p,new Set(['c']),.05,w.blocks,w.id,false,5+i*.05);
  assert.ok(p.z<24);assert.ok(flight(p,w.blocks));
  for(let i=0;i<40;i++)move(p,new Set(),.05,w.blocks,w.id,false,10+i*.05);
  assert.equal(p.z,0);assert.equal(p.trail.length,0);
 }
});
test('Moon and boots lift the pair without changing ground position or bypassing walls',()=>{
 const max=(id,boots)=>{
  const p=pair();p.jump=.001;let z=0;
  for(let i=0;i<150;i++){move(p,new Set(),.02,[],id,boots,i*.02);z=Math.max(z,p.z);}
  assert.equal(p.x,300);assert.equal(p.y,256);assert.equal(p.z,0);return z;
 };
 assert.ok(max('moon',false)>max('mars',false));assert.ok(max('moon',true)>max('moon',false));
});
test('pre-space saves, persistent unique rewards and user appearance round-trip',()=>{
 const old=globalThis.localStorage;
 try{
  let value;globalThis.localStorage={setItem:(_,x)=>{value=x;},getItem:()=>value};
  writeSave({orleans:{prizes:['rueda']},outfits:{itza:{hair:'rosa'},leo:{}},hawaii:{shells:17},dayNight:{mode:'night'}});
  const save=loadSave();assert.equal(save.space,undefined);
  save.space=restore();remember(save.space.items,'mars');remember(save.space.items,'mars');writeSave(save);
  assert.deepEqual(loadSave(),save);
  assert.deepEqual(restore(loadSave().space).items,['mars']);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
