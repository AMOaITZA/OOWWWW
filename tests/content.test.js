import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const content=JSON.parse(read('game/data/content.json'));
const letterSrc=read('js/transitions.js'),tvSrc=read('js/TV-CAROUSEL.js');
test('letter is literally unchanged',()=>{const original=letterSrc.match(/const LETTER_TEXT = `([\s\S]*?)`;/)?.[1];assert.equal(content.carta.text,original);assert.equal(original.length,1918);});
test('104 reasons preserve original spelling and order',()=>{
  assert.equal(content.razones.items.length,104);
  assert.equal(digest(content.razones.items),'828011a4fb0a5e4be61fc83e6efdffa869f349a5119cfc6b524a3ef3ae31f508');
});
function digest(items){return createHash('sha256').update(JSON.stringify(items)).digest('hex');}
test('gallery keeps all eight exact captions and file paths',()=>{
  assert.equal(content.galeria.photos.length,8);
  assert.equal(digest(content.galeria.photos),'f18f7b46dddfd959f36d38de9af1a7a7764e35764471ab0ef0251ccf06c592de');
});
test('television keeps all twenty-one memories and GIF addresses',()=>{
  const src=tvSrc.slice(tvSrc.indexOf('const MEMORIES = ['),tvSrc.indexOf('];',tvSrc.indexOf('const MEMORIES = ['))+2);
  const original=[...src.matchAll(/\{\s*icon:\s*"([^"]+)",\s*text:\s*"([^"]+)",\s*gif:\s*"([^"]+)"\s*\}/g)].map(x=>({icon:x[1],text:x[2],gif:x[3]}));
  assert.equal(original.length,21);assert.deepEqual(content.recuerdos.memories,original);
});
test('playlist source and counter start stay unchanged',()=>{
  assert.equal(new URL(content.playlist.embed).pathname,'/embed/playlist/0W09mSxBLSwyHqd6LJIu2y');
  assert.equal(content.contador.since,'2025-04-03T00:00:00');
});
