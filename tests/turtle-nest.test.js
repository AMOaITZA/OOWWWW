import test from 'node:test';
import assert from 'node:assert/strict';
import {createNest} from '../game/turtle-nest.js';

const advance=(nest,frames)=>{for(let i=0;i<frames;i++)nest.tick(1/60);};

test('the clutch can take shelter, hatch again, and reach the sea',()=>{
  const nest=createNest();
  nest.start();
  assert.equal(nest.phase,'eggs');
  advance(nest,120);
  assert.equal(nest.phase,'walk');
  advance(nest,360);
  assert.equal(nest.phase,'shelter');
  nest.start();
  for(let i=0;i<1300;i++){
    nest.tick(1/60);
    if(i%30===0)nest.protect();
  }
  assert.equal(nest.phase,'sea');
  nest.close();
  advance(nest,60);
  assert.equal(nest.phase,'idle');
});

test('changing lanes can protect the group without scaring the bird',()=>{
  const nest=createNest();
  nest.start();
  advance(nest,280);
  nest.move(-1);
  advance(nest,150);
  assert.equal(nest.phase,'walk');
});
