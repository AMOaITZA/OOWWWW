import test from 'node:test';
import assert from 'node:assert/strict';
import {GARDEN_FLOWERS,GARDEN_PLOTS,GARDEN_GROW_SECONDS,normalizeGarden,plantGarden,waterGarden,syncGardenGrowth,advanceGarden,gardenStage,harvestGarden,decorateGarden,getHomeDecoration,gardenViewport} from '../game/garden.js';

test('garden validates corrupted progress while keeping legitimate bouquets',()=>{
  const state=normalizeGarden({plots:[{flower:'cosmos',watered:true,growth:4},{flower:'nope',watered:true,growth:1}],inventory:{cosmos:-2,girasol:3},decorations:['cosmos','fake'],decoration:'cosmos'});
  assert.equal(state.plots.length,6);assert.equal(gardenStage(state.plots[0]),3);assert.deepEqual(state.plots[1],{flower:null,watered:false,growth:0});
  assert.equal(state.inventory.cosmos,0);assert.equal(state.inventory.girasol,3);assert.deepEqual(state.decorations,['cosmos']);assert.equal(state.decoration,'cosmos');
});
test('a flower must be planted and watered before it can grow or be harvested',()=>{
  let state=plantGarden(null,0,'lavanda').state;
  assert.equal(plantGarden(state,0,'cosmos').changed,false);
  state=advanceGarden(state,60);assert.equal(gardenStage(state.plots[0]),1);assert.equal(harvestGarden(state,0).changed,false);
  state=waterGarden(state,0).state;assert.equal(waterGarden(state,0).changed,false);
  state=advanceGarden(state,GARDEN_GROW_SECONDS/2);assert.equal(gardenStage(state.plots[0]),2);
  state=advanceGarden(state,GARDEN_GROW_SECONDS/2);assert.equal(gardenStage(state.plots[0]),3);
  const result=harvestGarden(state,0);assert.equal(result.changed,true);assert.equal(result.flower,'lavanda');assert.equal(result.state.inventory.lavanda,1);assert.equal(result.state.harvested,1);
  assert.equal(harvestGarden(result.state,0).changed,false);
});
test('home vases consume one harvested flower once and remain reusable',()=>{
  let state=normalizeGarden({inventory:{cosmos:1,girasol:1}});
  assert.equal(decorateGarden(state,'lavanda').changed,false);
  state=decorateGarden(state,'cosmos').state;assert.equal(state.inventory.cosmos,0);assert.equal(getHomeDecoration(state).source.y,96);
  state=decorateGarden(state,'girasol').state;assert.equal(state.inventory.girasol,0);
  state=decorateGarden(state,'cosmos').state;assert.equal(state.inventory.cosmos,0);assert.equal(state.decoration,'cosmos');
  assert.equal(getHomeDecoration(decorateGarden(state,null).state),null);
});
test('invalid actions do not modify another plot and growth never reverses',()=>{
  for(const index of [-1,6,NaN,'0'])assert.equal(plantGarden(null,index,'cosmos').changed,false);
  assert.equal(plantGarden(null,0,'fake').changed,false);
  const state=waterGarden(plantGarden(null,0,'cosmos').state,0).state;
  assert.deepEqual(advanceGarden(state,NaN),state);assert.deepEqual(advanceGarden(state,-7),state);
  assert.equal(advanceGarden(state,Infinity).plots[0].growth,0);
  assert.equal(advanceGarden(state,10000).plots[0].growth,1);
});
test('all garden plots and flower frames fit their shared scene resources',()=>{
  assert.deepEqual(GARDEN_FLOWERS.map(({frame})=>frame),[0,1,2,3,4,5]);assert.equal(GARDEN_PLOTS.length,6);
  for(const plot of GARDEN_PLOTS)assert.ok(plot.x>32&&plot.x<608&&plot.y>32&&plot.y<368);
  for(const size of [[390,844],[844,390],[1920,1080]]){
    const viewport=gardenViewport(...size);assert.ok(viewport.cssWidth>=size[0]);assert.ok(viewport.cssHeight>=size[1]);assert.ok(Number.isInteger(viewport.scale));assert.ok(viewport.width<=640&&viewport.height<=400);
  }
});

test('each new flower grows from a seed into the matching vase in the house',()=>{
  for(const [id,label,frame] of [['lirio','Lirios',3],['rosa','Rosas rosas',4],['peonia','Peonías',5]]){
    let state=plantGarden(null,4,id).state;
    assert.equal(gardenStage(state.plots[4]),1);
    state=advanceGarden(waterGarden(state,4).state,GARDEN_GROW_SECONDS/2);
    assert.equal(gardenStage(state.plots[4]),2);
    state=advanceGarden(state,GARDEN_GROW_SECONDS/2);
    assert.equal(gardenStage(state.plots[4]),3);
    const harvest=harvestGarden(state,4);
    assert.equal(harvest.flower,id);assert.equal(harvest.state.inventory[id],1);
    state=decorateGarden(harvest.state,id).state;
    const vase=getHomeDecoration(normalizeGarden(state));
    assert.equal(vase.label,'Florero de '+label.toLowerCase());
    assert.deepEqual(vase.source,{x:frame*32,y:96,width:32,height:32});
    assert.equal(state.inventory[id],0);
  }
});

test('loading a three-species garden preserves its plants, stock and displayed bouquet',()=>{
  const old={visits:3,planted:9,harvested:6,
    plots:[{flower:'lavanda',watered:true,growth:.5},{flower:'cosmos',watered:false,growth:0},{flower:'girasol',watered:true,growth:1}],
    inventory:{cosmos:2,lavanda:1,girasol:3},decorations:['cosmos','girasol'],decoration:'girasol'};
  const loaded=normalizeGarden(old);
  assert.deepEqual(loaded.plots.slice(0,3),old.plots);
  assert.deepEqual(loaded.inventory,{...old.inventory,lirio:0,rosa:0,peonia:0});
  assert.deepEqual(loaded.decorations,old.decorations);assert.equal(loaded.decoration,old.decoration);
  assert.equal(loaded.harvested,6);assert.equal(loaded.planted,9);assert.equal(loaded.visits,3);
});

test('watered plots catch up after closing the game and older plots retain partial growth',()=>{
  let state=plantGarden(null,0,'peonia').state;
  state=plantGarden(state,1,'lirio').state;
  state=waterGarden(state,0,1000).state;
  const restored=syncGardenGrowth(JSON.parse(JSON.stringify(state)),8001);
  assert.equal(harvestGarden(restored,0).flower,'peonia');
  assert.equal(restored.plots[1].growth,0);
  const old=syncGardenGrowth({plots:[{flower:'rosa',watered:true,growth:.5}]},1000);
  assert.equal(old.plots[0].readyAt,4500);
  assert.equal(syncGardenGrowth(old,500).plots[0].growth,.5);
  assert.equal(syncGardenGrowth(old,4500).plots[0].growth,1);
});
