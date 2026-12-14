import test from 'node:test';
import assert from 'node:assert/strict';
import {circuit,expeditions,nextStep,solved,taskKey,toggle,trail} from '../game/space/expeditions.js';
import {advance,encounter,pulse} from '../game/space/encounters.js';
import {pair,move,flight,route,distance} from '../game/space/motion.js';
import {restore,remember} from '../game/space/worlds.js';

test('each panorama can be traversed both ways and resumes at the first unfinished task',()=>{
 const state=restore({items:['mars']});
 assert.equal(expeditions.length,12);
 for(const zone of expeditions){
  const p=pair(126,269);
  p.panorama=true;
  const points=trail(zone,state);
  for(const goal of [...points,points[0]]){
   p.path=route(p,goal,[]);
   for(let i=0;i<450&&p.path.length;i++)move(p,new Set(),.05,[],zone.id,false,i*.05);
   assert.ok(distance(p,goal)<1,zone.id+' '+goal.name);
   if(goal.n!==undefined){
    assert.equal(nextStep(state,zone),goal.n);
    remember(state.tasks,taskKey(zone,goal.n));
    assert.ok(solved(restore(state),zone,goal.n));
   }
  }
  assert.equal(nextStep(state,zone),-1);
  assert.ok(flight(p,[]));
  p.path=route(p,{x:1280,y:160},[]);
  for(let i=0;i<240;i++)move(p,new Set(),.05,[],zone.id,false,i*.05);
  assert.equal(p.x,1280);
  assert.equal(flight(p,[]),false);
 }
 assert.equal(state.tasks.length,36);
 assert.deepEqual(state.items,['mars']);
});
test('each switch puzzle has a solution and must be played',()=>{
 for(let n=0;n<3;n++){
  const bits=circuit(n);
  assert.ok(bits.includes(false));
  const solutions=Array.from({length:2**bits.length},(_,mask)=>
   bits.reduce((value,_,i)=>mask&(1<<i)?toggle(value,i):value,bits));
  assert.ok(solutions.some(row=>row.every(Boolean)));
 }
});
test('all nine encounters are winnable with the basic suit, with shield loss on contact',()=>{
 const cue=()=>{};
 for(const zone of expeditions.filter(z=>z.kind==='battle')){
  for(let n=0;n<3;n++){
   const p=pair(760,255),fight=encounter(zone,n,p,false);
   for(let i=0;i<240&&fight.enemies.length;i++){
    advance(fight,p,.05,cue);
    if(i%17===0)pulse(fight,p,cue);
   }
   assert.ok(fight.hp>0);
   assert.equal(fight.enemies.length,0);
   const idle=encounter(zone,n,p,false);
   for(let i=0;i<360&&idle.hp;i++)advance(idle,p,.05,cue);
   assert.equal(idle.hp,0);
  }
 }
});
