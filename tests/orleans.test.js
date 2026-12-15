import test from 'node:test';
import assert from 'node:assert/strict';
import {route,openGround,places,stops,prizes,cityState,booths,streetVenue} from '../game/orleans/city.js';
import {rideTimes,rideProgress,ringEnd,ringScore,bottles,behind,trackPoint} from '../game/orleans/fair.js';
import {cupPosition,rideFocus,rideShot} from '../game/orleans/ride-shots.js';
import {plantings} from '../game/orleans/streets.js';
import {products,tramSign} from '../game/orleans/city.js';
import {giftPose} from '../game/orleans/market.js';
import {swayPose} from '../game/orleans/promenade.js';
import {jazzLength,beatSeconds,phrasing} from '../game/orleans/jazz.js';
import {mealPose,seatedPose} from '../game/orleans/dining.js';
import {stairPosition} from '../game/orleans/stage.js';
import {library,buyBook,bookPrice} from '../game/orleans/bookshop.js';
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
 assert.equal(streetVenue(102,381).id,'passage');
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
test('each book is paid for once, the collection survives a reload and invalid orders cost nothing',()=>{
 const wallet={shells:bookPrice*library.length},shelf=cityState().books;
 assert.equal(library.length,4);
 assert.equal(buyBook(shelf,wallet,'other'),false);
 for(const book of library){
  assert.ok(buyBook(shelf,wallet,book.id));assert.equal(buyBook(shelf,wallet,book.id),false);
 }
 assert.equal(wallet.shells,0);assert.equal(buyBook([],wallet,library[0].id),false);
 assert.deepEqual(cityState({books:[...shelf,shelf[0],'other']}).books,library.map(b=>b.id));
});
test('the stair landing is reached one tread at a time and the wheel follows its cabin',()=>{
 let prev=stairPosition(0);
 for(let i=1;i<=360;i++){
  const next=stairPosition(i/360);
  assert.ok(next.x>prev.x&&next.y<=prev.y&&prev.y-next.y<2);prev=next;
  assert.ok(['gondola','panorama'].includes(rideShot('wheel',rideTimes.wheel*i/360)));
 }
 assert.equal(prev.y,115);assert.equal(rideShot('wheel',24),'panorama');
});
test('both diners keep their feet in place when they share food or toast',()=>{
 for(const side of [-1,1])for(let i=0;i<=240;i++){
  const pose=seatedPose({time:1.5+i*.05,shareAt:5},side);
  assert.equal(pose.foot,12);assert.ok(pose.hand[1]<pose.elbow[1]);
  assert.ok(pose.hand[0]>pose.elbow[0]&&pose.hand[0]<32);
 }
});
test('market tram sign clears the fountain and neighboring trees have room for their canopies',()=>{
 const sign=tramSign(stops.find(s=>s.id==='food'));
 assert.ok(sign.x-6>638&&sign.x+6<654);
 for(const [i,[x,y]] of plantings.entries())for(const [u,v] of plantings.slice(i+1)){
  assert.ok(Math.hypot(x-u,y-v)>100);
 }
});
test('the ribbon is held throughout the transfer, with a two-hand overlap',()=>{
 const take=giftPose(5.5);
 assert.deepEqual(take.actors.map(p=>p.grip),[1,1]);
 assert.deepEqual(giftPose(8).actors.map(p=>p.grip),[0,1]);
 for(let i=90;i<=660;i++){
  const {actors,x,y}=giftPose(i/60);
  assert.ok(actors.some(p=>p.grip===1));
  for(const [j,p] of actors.entries())if(p.grip===1){
   const handX=p.x+(j?-1:1)*(p.hand[0]-16)*.77;
   assert.ok(Math.abs(handX-x)<1);
   assert.ok(Math.abs(p.y+(p.hand[1]-46)*.77-y)<.001);
  }
 }
});
test('slow dance keeps hands joined through every weight shift and brings all four players in',()=>{
 const peaks=[0,0,0,0];
 for(let i=0;i<jazzLength*30;i++){
  const t=i/30,[a,b]=swayPose(t,1);
  assert.ok(Math.abs(a.x+a.hand[0]-15-(b.x-b.hand[0]+15))<.001);
  assert.ok(Math.abs(a.y+a.hand[1]-b.y-b.hand[1])<.001);
  assert.ok(b.x-a.x>28);
  peaks.forEach((peak,j)=>peaks[j]=Math.max(peak,phrasing(j,t)));
 }
 assert.deepEqual(peaks,[1,1,1,1]);
 assert.equal(jazzLength,beatSeconds*48);
});
test('all ten orders have separate bites and a supported wrist, including a mid-cycle toast',()=>{
 for(const {kind,id:item} of products)for(let n=0;n<480;n++){
  const a={time:1.5+n/30,item,kind,shareAt:4};
  const diners=[-1,1].map(s=>seatedPose(a,s));
  assert.ok(diners.every(p=>p.hand[0]>p.elbow[0]&&p.hand[0]<32&&p.hand[1]<p.elbow[1]));
  assert.ok(diners[0].lift*diners[1].lift<.05);
  assert.ok(diners[0].nod*diners[1].nod===0);
 }
});
