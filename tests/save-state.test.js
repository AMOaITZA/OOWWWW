import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSave,writeSave} from '../game/save.js';

function withStorage(value,run){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  let stored=value;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>stored,setItem:(_key,next)=>{stored=next;}}});
  try{run();}finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
}
test('hair and lighting survive a full save round trip with position and outfits',()=>{
  withStorage(null,()=>{
    const save={position:{x:24,y:33},direction:'left',visited:['inicio','armario'],
      outfits:{leo:{look:'alternativo',glasses:true},itza:{look:'boda',hair:'rubio',glasses:true}},
      dayNight:{mode:'night',cycleStartedAt:1700000000000},leoVoice:{enabled:false},
      secretQuiz:{index:2,choices:{0:1}},voiceNotes:{filename:'mensaje-02.mp3',position:8,volume:.7}};
    writeSave(save);assert.deepEqual(loadSave(),save);
  });
});
test('older saves keep progress while lighting initializes separately',()=>{
  const old={position:{x:45,y:21},direction:'up',visited:['carta'],outfits:{leo:{look:'principal'},itza:{look:'alternativo'}}};
  withStorage(JSON.stringify(old),()=>{
    const loaded=loadSave();assert.equal(loaded.dayNight,undefined);
    assert.deepEqual(loaded.position,old.position);assert.deepEqual(loaded.outfits,old.outfits);assert.deepEqual(loaded.visited,old.visited);
  });
});

test('plush collection and household actions survive a save round trip',()=>{
  withStorage(null,()=>{
    const save={position:{x:71,y:50},direction:'up',outfits:{leo:{},itza:{}},visited:['casita'],
      dayNight:undefined,leoVoice:undefined,secretQuiz:undefined,voiceNotes:undefined,
      metPonyo:true,fishing:{collection:{freddy:1,bonnie:1,chica:1,foxy:1,'golden-freddy':1},casts:5,catches:5},
      home:{activity:'tv',visits:2,counts:{eat:1,sleep:1,tv:1}}};
    writeSave(save);assert.deepEqual(loadSave(),save);
  });
});

test('travel progress survives reload without replacing the village position',()=>{
  withStorage(null,()=>{
    const save={position:{x:76,y:42},direction:'up',outfits:{leo:{},itza:{}},visited:[],
      dayNight:undefined,leoVoice:undefined,secretQuiz:undefined,voiceNotes:undefined,
      hawaii:{visits:1,dances:2,giraffePets:1,shells:12,drinks:{pina:1,mango:0,coco:2},lastDrink:'coco'},
      lakeside:{visits:2,sits:1,shows:1,wishes:2}};
    writeSave(save);assert.deepEqual(loadSave(),save);
  });
});

test('new shared activities and photo metadata survive alongside earlier memories',()=>{
  withStorage(null,()=>{
    const save={position:{x:37,y:53},direction:'down',outfits:{leo:{},itza:{}},visited:['casita'],
      dayNight:undefined,leoVoice:undefined,secretQuiz:undefined,voiceNotes:undefined,
      cooking:{recipes:{pancakes:2}},garden:{flowers:{cosmos:2},decoration:'cosmos'},
      boating:{found:['carta']},camera:{shots:2,lastPhotoAt:123456},
      home:{activity:'tv',video:{position:23,volume:.4,muted:false}}};
    writeSave(save);assert.deepEqual(loadSave(),save);
  });
});

test('retiring Itza’s Adidas jacket preserves Leo’s outfit, face options and island progress',()=>{
  const old={outfits:{itza:{look:'adidas',hair:'rosa',glasses:false},leo:{look:'adidas'}},boating:{keepsakes:['cerezo']}};
  withStorage(JSON.stringify(old),()=>{
    const save=loadSave();writeSave(save);
    assert.deepEqual(loadSave().outfits,{itza:{look:'principal',hair:'rosa',glasses:true},leo:{look:'adidas'}});
    assert.deepEqual(save.boating,old.boating);
  });
});
