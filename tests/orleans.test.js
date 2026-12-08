import test from 'node:test';
import assert from 'node:assert/strict';
import {route,openGround,places,stops,prizes,cityState} from '../game/orleans/city.js';
import {rideTimes,rideProgress,ringEnd,ringScore,bottles} from '../game/orleans/fair.js';
import {gymPose,exercises} from '../game/orleans/gym.js';
test('all public stops, venues and the hidden alley are reachable from the pier without crossing buildings',()=>{
 const port=stops[0];for(const dest of [...places,...stops.slice(1)]){
  assert.ok(openGround(dest.x,dest.y),dest.id);const path=route(port,dest);assert.deepEqual(path.at(-1),{x:dest.x,y:dest.y},dest.id);
  let start=port;for(const p of path){const d=Math.ceil(Math.hypot(start.x-p.x,start.y-p.y));for(let i=1;i<=d;i++)assert.ok(openGround(start.x+(p.x-start.x)*i/d,start.y+(p.y-start.y)*i/d),dest.id);start=p;}
 }
});
test('new fields initialize without duplicating trophies, inventing stops or changing other game data',()=>{
 const raw={prizes:['oso','oso','junk'],stops:['fair','fair','hidden'],bag:{cafe:2},scores:{magic:9},display:'oso'};
 const state=cityState(raw);assert.deepEqual(state.prizes,['oso']);assert.deepEqual(state.stops,['port','fair']);assert.equal(state.bag.cafe,2);assert.equal(state.scores.magic,9);assert.equal(prizes.length,12);assert.deepEqual(raw.prizes,['oso','oso','junk']);
});
test('rides complete their route, the wheel pauses at its apex and five bottle tops are attainable',()=>{
 for(const [id,t] of Object.entries(rideTimes)){assert.equal(rideProgress(id,0),0);assert.ok(Math.abs(rideProgress(id,t)-1)<.0001);}
 assert.equal(rideProgress('wheel',24),.5);
 for(const b of bottles)assert.equal(ringScore(ringEnd((b.x-90)/300,(189-b.y)/84)),b.value);
 assert.equal(ringScore({x:90,y:189}),0);
});
test('all 31 exercise profiles animate distinct joint and equipment paths',()=>{
 const all=Object.values(exercises);assert.equal(all.length,31);const paths=all.map(e=>[0,.22,.47,1.04].map(t=>JSON.stringify(gymPose(e.id,t))));
 paths.forEach(p=>assert.ok(new Set(p).size>1));assert.equal(new Set(paths.map(p=>p.join('|'))).size,31);
});
