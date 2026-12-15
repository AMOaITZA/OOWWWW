import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import pngjs from 'pngjs';
import {WEDDING_STAGES,stageFor,weddingPose} from '../game/experiences/boda.js';
import {drawWeddingCastle} from '../game/wedding-assets.js';

import {chapterSeconds,cues,dances,lineAt,rhythms,seconds,shotAt} from '../game/wedding-timeline.js';
import {stepName} from '../game/wedding-film.js';

const regions={idle:[0,240],vows:[412,154],kiss:[128,240],hug:[320,240],celebrate:[0,288],'wedding-bench':[448,240]};
const atlas=pngjs.PNG.sync.read(readFileSync(new URL('../assets/game/wedding/atlas.png',import.meta.url)));

test('romantic gestures reach their last pose and hold it until the chapter changes',()=>{
  for(const stage of WEDDING_STAGES.filter(s=>['vows','kiss','hug'].includes(s.id))){
    assert.equal(weddingPose(stage,0).frame,0);
    assert.equal(weddingPose(stage,stage.duration).frame,1);
    assert.equal(weddingPose(stage,30).frame,stage.frames-1,'No rebobinar un beso o abrazo');
    assert.equal(weddingPose(stage,120).frame,stage.frames-1);
    assert.equal(weddingPose(stage,0).frame,0,'Repetir vuelve al principio');
  }
});
test('all renewed ceremony frames keep their feet grounded and their couple centered',()=>{
  for(const stage of WEDDING_STAGES){
    for(let f=0;f<stage.frames;f++){
      const time=stage.id==='end'?(f===1?4.8:0):stage.duration*(f+(stage.id==='welcome'?2:0));
      const pose=weddingPose(stage,time);
      assert.equal(pose.frame,f,'La prueba debe visitar cada fotograma real de '+stage.id);
      const source=stage.asset==='wedding-bench-v2'
        ?pngjs.PNG.sync.read(readFileSync(new URL('../assets/game/wedding/pair-bench-v2.png',import.meta.url))):atlas;
      const [sx,sy]=regions[stage.asset]||[0,0];
      let left=64,right=0,bottom=0;
      for(let y=0;y<48;y++)for(let x=0;x<64;x++){
        if(source.data[((sy+y)*source.width+sx+pose.sourceX+x)*4+3]>=128){
          left=Math.min(left,x);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
        }
      }
      assert.equal(pose.width/64,2);assert.equal(pose.height/48,2);
      assert.equal(pose.y+bottom*2,232,stage.id+' mantiene los pies en el suelo');
      assert.ok(Math.abs(pose.x+(left+right)-240)<=1,stage.id+' mantiene la pareja centrada');
    }
  }
});
test('reduced motion holds a meaningful pose and the ending rests quietly',()=>{
  for(const stage of WEDDING_STAGES){
    assert.deepEqual(weddingPose(stage,0,true),weddingPose(stage,90,true));
  }
  const ending=WEDDING_STAGES.at(-1);
  assert.equal(weddingPose(ending,100).frame,0);
  assert.equal(stageFor(-1),WEDDING_STAGES[0]);
  assert.equal(stageFor(99),ending);
});
test('castle composition removes original spires and keeps roof aspect ratio',()=>{
  const calls=[],ctx={drawImage:(...args)=>calls.push(args)};
  const castle={dataset:{weddingSource:'atlas'}},roof={};
  assert.equal(drawWeddingCastle(ctx,castle,roof,12.2,10.7),true);
  assert.equal(calls.length,2);
  assert.deepEqual(calls[0],[castle,0,56,264,98,12,67,264,98]);
  const roofCall=calls[1];
  assert.equal(roofCall[7]/roofCall[8],231/84,'El techo no se aplasta');
  assert.equal(drawWeddingCastle(ctx,null,roof,0,0),false);
});
test('fallback castle is complete without applying atlas-specific cropping',()=>{
  const calls=[],ctx={drawImage:(...args)=>calls.push(args)},fallback={};
  drawWeddingCastle(ctx,fallback,{},0,0);
  assert.deepEqual(calls,[[fallback,0,0,264,154]]);
});

test('the reception changes on a downbeat after cake, 16 bars of waltz, batucada and the party',()=>{
  assert.deepEqual(dances.map(d=>d.id),['cake','waltz','drums','party']);
  assert.equal(dances[1].beats,16*3);
  let end=0;
  for(const {id,beats,start} of dances){
    assert.equal(start,end);
    const first=shotAt(4,start);
    assert.equal(first.id,id);
    assert.equal(first.beat,0);
    end+=beats*rhythms[id];
    const last=shotAt(4,end-.001);
    assert.equal(last.id,id);
    assert.equal(Math.floor(last.beat),beats-1);
  }
  assert.equal(chapterSeconds[4],end);
  assert.equal(shotAt(5,chapterSeconds[5]).elapsed,seconds);
  assert.equal(shotAt(5,0).id,'end');
  assert.equal(stepName('drums',10),'clap');
  assert.equal(stepName('party',39),'jump');
});

test('every line and rest belongs to a playable moment and resets when replayed',()=>{
  for(const [chapter,duration] of chapterSeconds.entries()){
    const shots=chapter===4?dances:[{...shotAt(chapter,0),start:0}];
    for(const {id,start} of shots){
      assert.equal(cues[id][0][0],0);
      let last=-1;
      for(const [time,line] of cues[id]){
        assert.ok(time>last&&time+start<duration);
        const shot=shotAt(chapter,time+start+.001);
        assert.equal(shot.id,id);
        assert.equal(lineAt(shot),line);
        last=time;
      }
      assert.equal(lineAt(shotAt(chapter,start)),cues[id][0][1]);
    }
  }
});
