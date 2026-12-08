import test from 'node:test';
import assert from 'node:assert/strict';
import {createFlight,RIDER_X} from '../game/rainbow-flight.js';
import {recordFlight} from '../game/pets.js';

test('fixed-step flight waits for a gesture and stops on a missed gate or boundary',()=>{
  const f=createFlight(320,()=>.5);f.tick(2);assert.equal(f.state.travel,0);f.impulse();
  for(let i=0;i<200;i++)f.tick(1/60);
  assert.equal(f.state.mode,'lost');assert.equal(f.impulse(),false);
  const t=f.state.travel;f.tick(.1);assert.equal(f.state.travel,t);
});
test('each course can be flown using only flaps at desktop and mobile frame rates',()=>{
  for(const fps of [24,30,60,120])for(const sample of [0,.5,.999]){
    const f=createFlight(fps===24?230:380,()=>sample),s=f.state;f.impulse();
    const points=[];
    for(let i=0;i<fps*85&&s.mode==='playing';i++){
      const next=s.gates.find(g=>g.x+g.w>RIDER_X-12);
      if(s.vy>15&&s.y>(next?.center??108)+7)f.impulse();
      const before=s.score;f.tick(1/fps);if(s.score!==before)points.push(s.score);
      assert.ok(s.trail.length<=64);
    }
    assert.equal(s.mode,'won');assert.deepEqual(points,Array.from({length:20},(_,i)=>i+1));
    assert.equal(s.gates.length,0);assert.equal(f.impulse(),false);f.tick(1);assert.equal(s.score,20);
  }
});
test('one pet per save, including later losses, retries and repeated wins',()=>{
  const save={};recordFlight(save,7);assert.equal(save.pets.giraffe.unlocked,false);recordFlight(save,20);
  const restored=JSON.parse(JSON.stringify(save));recordFlight(restored,5);recordFlight(restored,20);
  assert.deepEqual(restored.pets,{giraffe:{best:20,unlocked:true}});
});
