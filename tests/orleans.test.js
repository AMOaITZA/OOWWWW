import test from 'node:test';
import assert from 'node:assert/strict';
import {route,openGround,places,stops,prizes,cityState,booths,streetVenue} from '../game/orleans/city.js';
import {rideTimes,rideProgress,ringEnd,ringScore,bottles,behind,trackPoint} from '../game/orleans/fair.js';
import {cupPosition,rideFocus} from '../game/orleans/ride-shots.js';
import {mealPose} from '../game/orleans/dining.js';
import {gymPose,exercises} from '../game/orleans/gym.js';
test('all public stops, venues and the hidden alley are reachable from the pier without crossing buildings',()=>{
 const port=stops[0];for(const dest of [...places,...stops.slice(1)]){
  assert.ok(openGround(dest.x,dest.y),dest.id);const path=route(port,dest);assert.deepEqual(path.at(-1),{x:dest.x,y:dest.y},dest.id);
  let start=port;for(const p of path){const d=Math.ceil(Math.hypot(start.x-p.x,start.y-p.y));for(let i=1;i<=d;i++)assert.ok(openGround(start.x+(p.x-start.x)*i/d,start.y+(p.y-start.y)*i/d),dest.id);start=p;}
 }
});
test('tapping the stage or a midway booth sends the couple to the path in front',()=>{
 for(const {id,x} of [...booths,{id:'band',x:912}]){
  const stage=id==='band',spot=streetVenue(x,stage?520:208);
  assert.equal(spot.id,id);assert.ok(openGround(spot.x,spot.y));
  assert.ok(spot.y-(stage?538:238)>=39);
 }
 assert.equal(streetVenue(485,323),undefined);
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
test('ride motion never reverses and the portrait camera follows the occupied teacup',()=>{
 for(const [id,duration] of Object.entries(rideTimes)){
  let previous=0;
  for(let i=0;i<=500;i++){
   const time=i*duration/500,p=rideProgress(id,time),orbit=p*4*Math.PI;
   assert.ok(p>=previous&&p<=1,id);previous=p;
   const focus=rideFocus({id,time,orbit});
   assert.ok(focus>=0&&focus<=480);
   if(id==='cups')assert.equal(focus,cupPosition(orbit).x);
  }
 }
});
test('linked coaster cars keep their rail distance on hills and across the station',()=>{
 for(const t of [0,.03,.16,.38,.63,.81,.98,1]){
  const start=behind(t,.111),end=t<start?t+1:t;
  let [x,y]=trackPoint(start),distance=0;
  for(let i=1;i<=100;i++){
   const [nx,ny]=trackPoint(start+(end-start)*i/100);
   distance+=Math.hypot(nx-x,.4*(ny-y));x=nx;y=ny;
  }
  assert.ok(Math.abs(distance-.111)<.001);
 }
});
test('partners take turns sipping, meet at the toast and return to their own pose',()=>{
 const start=4;
 assert.notEqual(mealPose(start,null,1).lift,mealPose(start,null,-1).lift);
 for(const side of [-1,1]){
  const pose=mealPose(start+1.5,start,side);
  assert.equal(pose.reach,1);assert.equal(pose.lift,0);assert.equal(pose.nod,0);
  assert.equal(mealPose(start+3.5,start,side).reach,0);
  assert.equal(mealPose(start+3.5,start,side).lift,mealPose(start+3.5,null,side).lift);
 }
});
test('all 31 exercise profiles animate distinct joint and equipment paths',()=>{
 const all=Object.values(exercises);assert.equal(all.length,31);const paths=all.map(e=>[0,.22,.47,1.04].map(t=>JSON.stringify(gymPose(e.id,t))));
 paths.forEach(p=>assert.ok(new Set(p).size>1));assert.equal(new Set(paths.map(p=>p.join('|'))).size,31);
});
