import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises,gymPose} from '../game/orleans/gym.js';
import {pullGrip} from '../game/orleans/club-equipment.js';

const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
function cycle(id){
 const period=2*Math.PI/(['cinta','bici','eliptica'].includes(id)?3.6:2.55);
 return Array.from({length:65},(_,i)=>gymPose(id,i*period/64));
}

test('both sleeves stay within the walk sprite reach and move smoothly through each loop',()=>{
 for(const id of [...Object.keys(exercises),'apoyo']){
  const frames=cycle(id);
  for(const [i,q] of frames.entries()){
   for(const [root,elbow,hand] of [[q.root,q.elbow,q.hand],[q.farRoot,q.farElbow,q.farHand]]){
    // Native pixels, including the grip. Allow foreshortening in profile.
    assert.ok(distance(root,elbow)<=5.750001,id+' upper arm '+i);
    assert.ok(distance(elbow,hand)<=5.750001,id+' forearm '+i);
   }
   if(!i)continue;
   for(const joint of ['hand','elbow','farHand','farElbow','foot','farFoot']){
    assert.ok(distance(q[joint],frames[i-1][joint])<2,id+' '+joint+' frame '+i);
    if(i===64)assert.ok(distance(q[joint],frames[0][joint])<1e-6,id+' loop '+joint);
   }
  }
 }
});

test('pull-ups lift the body between fixed grips and tuck both elbows inside them',()=>{
 const frames=cycle('dominada');
 assert.ok(frames[0].hip[1]-frames[32].hip[1]>=5);
 for(const q of frames){
  assert.deepEqual(q.hand,pullGrip);
  assert.deepEqual(q.farHand,[-pullGrip[0],pullGrip[1]]);
  assert.ok(q.elbow[0]<q.hand[0]&&q.farElbow[0]>q.farHand[0]);
  assert.ok(q.hand[0]<=12);
 }
});

test('elliptical pedals alternate opposite the corresponding hand, keeping the torso together',()=>{
 const frames=cycle('eliptica');
 for(const q of frames){
  assert.ok(Math.abs(q.foot[0]+q.farFoot[0])<1e-6);
  assert.ok(Math.abs(q.foot[1]+q.farFoot[1]+16)<1e-6);
  assert.ok(Math.abs(q.hip[1]-q.shoulder[1]-9)<1e-6);
 }
 assert.ok(frames[16].foot[0]>frames[48].foot[0]);
 assert.ok(frames[16].hand[0]<frames[48].hand[0]);
 assert.ok(frames[16].farHand[0]>frames[48].farHand[0]);
});
