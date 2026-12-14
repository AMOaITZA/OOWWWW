import test from 'node:test';
import assert from 'node:assert/strict';
import {expeditions,nextStep,solved,taskKey,trail} from '../game/space/expeditions.js';
import {tracePower,turn} from '../game/space/repairs.js';
import {challenge} from '../game/space/challenges.js';
import {advance,aim,encounter,fire} from '../game/space/encounters.js';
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
test('conduits carry light through aligned corners and stop at gaps or closed loops',()=>{
 const tiles=[6,10,12,9,5,3,3,10,9];
 assert.equal(tracePower(tiles).lit,true);
 tiles[0]=turn(tiles[0]);
 assert.equal(tracePower(tiles).lit,false);
 assert.equal(tracePower([6,12,5,6,9,10,3,10,5]).lit,false);
});
function play(id,n){
 let wins=0;
 const game=challenge(expeditions.find(zone=>zone.id===id),n,()=>{},()=>wins++);
 function run(frames){
  let closed=false;
  for(let i=0;i<frames;i++)closed=game.tick(.05);
  return closed;
 }
 return {...game,run,wins:()=>wins};
}
test('the greenhouse queues distinct pots and saves once before the celebration ends',()=>{
 const rain=play('garden',0);
 for(const digit of '3112')rain.key(digit);
 assert.equal(rain.run(70),false);
 assert.equal(rain.wins(),1);
 assert.equal(rain.run(30),true);
 assert.equal(rain.wins(),1);
 const bee=play('garden',2);
 for(const x of [60,60,240]){
  bee.pointer(x,113,'down');bee.pointer(150,146,'up');bee.run(1);
  assert.equal(bee.wins(),Number(x===240));
 }
});
test('move the pot by dragging, tapping or pressing arrows to collect light',()=>{
 const game=play('garden',1);
 game.key('arrowleft');game.run(29);
 game.pointer(60,130,'down');game.pointer(240,130,'move');game.pointer(240,130,'up');game.run(29);
 game.pointer(150,70,'down');game.pointer(150,70,'up');game.run(29);
 game.key('1');game.run(29);
 assert.equal(game.wins(),1);
});
test('invalid cable pairs reset, and wires can be connected from either side',()=>{
 const game=play('engine',0);
 for(const digit of '1451')game.key(digit);
 game.run(1);assert.equal(game.wins(),0);
 game.pointer(56,112,'down');game.pointer(244,165,'up');
 game.key('4');game.key('3');
 game.run(1);assert.equal(game.wins(),1);
});
test('the observatory ignores early input and accepts the corners of the note pads',()=>{
 const notes=play('scope',0);
 notes.key('2');notes.run(70);
 for(const x of [144,78,276])notes.pointer(x,169,'down');
 notes.run(1);assert.equal(notes.wins(),1);
});
test('the reef replays a missed shuffle and never awards a premature tap',()=>{
 const game=play('neptune',0);
 game.key('3');game.run(73);game.key('1');game.run(1);
 assert.equal(game.wins(),0);
 game.run(73);game.key('3');game.run(1);
 assert.equal(game.wins(),1);
});
test('target locks, cooldown, and the engine upgrade apply to both lasers',()=>{
 const p=pair(),cue=()=>{};
 for(const boost of [false,true]){
  const f=encounter({id:'mars'},0,p,boost);
  for(let i=0;i<33;i++)advance(f,p,.0625,cue);
  const target=f.enemies[1];
  assert.ok(aim(f,target.x,target.y));
  fire(f,p,cue);fire(f,p,cue);
  assert.equal(target.hp,1);
  for(let i=0;i<4;i++)advance(f,p,.05,cue);
  fire(f,p,cue);
  assert.equal(f.enemies.includes(target),!boost);
 }
});
test('all nine encounters are winnable with the basic suit, with shield loss on contact',()=>{
 const cue=()=>{};
 for(const zone of expeditions.filter(z=>z.kind==='battle')){
  for(let n=0;n<3;n++){
   const p=pair(760,255),fight=encounter(zone,n,p,false);
   fight.held=true;
   for(let i=0;i<300&&fight.enemies.length;i++){
    const enemy=fight.enemies.find(e=>e.delay<=0);
    if(enemy&&i%10===0)aim(fight,enemy.x,enemy.y);
    advance(fight,p,.05,cue);
   }
   assert.ok(fight.hp>0);
   assert.equal(fight.enemies.length,0);
   const idle=encounter(zone,n,p,false);
   for(let i=0;i<460&&idle.hp;i++)advance(idle,p,.05,cue);
   assert.equal(idle.hp,0);
  }
 }
});
