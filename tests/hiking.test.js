import test from 'node:test';
import assert from 'node:assert/strict';
import {resumeHike,supplies,trailX,walkingRadius,RIVER,CAMP,START,SUMMIT,openGround,zoneAt} from '../game/hike-route.js';

test('the continuous route has seven regions, surplus reachable wood, and a narrow bridge',()=>{
  const visited=new Set();
  for(let y=SUMMIT;y<=START;y++)visited.add(zoneAt(y));
  assert.equal(visited.size,7);assert.ok(supplies.filter(item=>item.type==='wood').length>=8);
  for(const p of supplies)assert.ok(Math.abs(p.x-trailX(p.y))<walkingRadius(p.y));
  assert.ok(walkingRadius(RIVER)<8);
  assert.equal(openGround(trailX(CAMP),CAMP-30,'fire'),false);
});
test('hike checkpoints reject duplicate supplies and respect the camp gate',()=>{
  const first=resumeHike();assert.equal(first.y,START);
  const recovered=resumeHike({picked:['w1','w1','p0','invalid'],y:0,stage:'fire',trips:2});
  assert.deepEqual(recovered.picked,['w1','p0']);assert.equal(recovered.y,CAMP-58);
  const afterCamp=resumeHike({...recovered,stage:'ascent',y:SUMMIT});
  assert.equal(afterCamp.y,SUMMIT);assert.equal(afterCamp.trips,2);
});
