import {node,labeledButton} from './dom.js';
import {weddingAssetStatus} from '../wedding-assets.js';
import {renderWedding} from '../wedding-film.js';
import {chapterSeconds,dances,lineAt,shotAt} from '../wedding-timeline.js';
import PAIR_ANCHORS from '../data/character-frames.json' with {type:'json'};

import {weddingMusic} from '../wedding-waltz.js';
export const WEDDING_STAGES=[
  {id:'welcome',name:'La llegada',asset:'idle',frames:2,duration:1.25},
  {id:'vows',name:'Nuestras promesas',asset:'vows',frames:4,duration:.8},
  {id:'kiss',name:'El gran sí',asset:'kiss',frames:3,duration:1},
  {id:'hug',name:'El abrazo',asset:'hug',frames:2,duration:1.2},
  {id:'celebrate',name:'¡A celebrar!',asset:'celebrate',frames:3,duration:.85},
  {id:'end',name:'Para recordar',asset:'wedding-bench-v2',frames:2,duration:1.8}
];
export const stageFor=index=>WEDDING_STAGES[Math.min(WEDDING_STAGES.length-1,Math.max(0,index))];
// El empaquetador registra pies y centros de los nuevos fotogramas reales.
// La ceremonia usa esos anclajes en todas las poses, incluido el asiento.
function poseFrame(stage,time,reduced){
  if(reduced)return ['vows','kiss','hug'].includes(stage.id)?stage.frames-1:0;
  const step=Math.floor(time/stage.duration);
  // Los votos y el beso avanzan una vez y sostienen la pose, sin rebobinarla.
  if(['vows','kiss','hug'].includes(stage.id))return Math.min(stage.frames-1,step);
  if(stage.id==='end')return time%5>4.7?1:0;
  if(stage.id==='celebrate')return [0,1,2,1][step%4];
  return step%stage.frames;
}

// Geometría de dibujo comprobable sin Canvas ni reloj del navegador.
export function weddingPose(stage,time,reduced=false){
  const frame=poseFrame(stage,Math.max(0,time),reduced);
  const anchor=PAIR_ANCHORS[stage.asset];
  const arrival=stage.id==='welcome'&&!reduced?Math.max(0,1-time/1.5):0;
  return {frame,sourceX:frame*64,sourceFeet:anchor.feet[frame],
    x:176+Math.round(anchor.x[frame]-arrival*10),
    y:232-anchor.feet[frame]*2+Math.round(arrival*8),width:128,height:96};
}

const scenes=WEDDING_STAGES.flatMap(({name},chapter)=>chapter===4
 ?dances.map(d=>({name:d.name,chapter,start:d.start,id:d.id}))
 :[{name,chapter,start:0,id:shotAt(chapter,0).id}]);
const stillTimes={arrival:8.6,vows:6,kiss:5,hug:2,cake:1,waltz:0,drums:4,party:2.4,end:9};
const icons={
 back:'M17 5L8 12L17 19',next:'M7 5L16 12L7 19',pause:'M8 5V19 M16 5V19',
 play:'M7 5L18 12L7 19Z',replay:'M5 5V11H11 M5 11A8 8 0 1 1 6 17'
};
function symbol(button,label,icon){
 button.title=label;button.setAttribute('aria-label',label);
 button.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="'+icons[icon]+'" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/></svg>';
}
export function mount(root,_data,api){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const score=weddingMusic(api),shell=node('section','wedding-ceremony');
 const status=node('p','wedding-stage-number'),title=node('h3','wedding-stage-title');
 const canvas=node('canvas','wedding-cinema'),story=node('p','wedding-vow');
 const notice=node('p','wedding-art-notice'),controls=node('div','wedding-controls');
 const rail=node('div','wedding-rail'),caption=node('div','wedding-scene-name');
 const ctx=canvas.getContext('2d');
 canvas.width=960;canvas.height=540;canvas.setAttribute('role','img');
 shell.setAttribute('aria-label','La boda de Itza y Leo');
 controls.setAttribute('role','group');controls.setAttribute('aria-label','Controles de los capítulos');
 story.setAttribute('aria-live','polite');notice.setAttribute('role','status');
 let chapter=0,time=0,last=0,frame=0,active=true,running=true,continuous=true;
 let frozen=null,fade=0,current='',lastLine='',width=0,height=0;
 let sparks=[],reduced=motion.matches;
 const button=(label,icon,fn)=>{
  const b=labeledButton(label,fn,'wedding-nav');symbol(b,label,icon);return b;
 };
 const back=button('Anterior','back',()=>jump(chapter-1,0,false));
 const next=button('Siguiente','next',()=>jump((chapter+1)%6,0,false));
 const replay=button('Repetir escena','replay',()=>jump(chapter,scenes.find(s=>s.id===current).start,continuous));
 const play=button('Pausar historia','pause',()=>{
  if(continuous&&running){running=false;score.quiet();}
  else if(chapter===5&&!continuous)jump(0,0,true);
  else{
   if(time>=chapterSeconds[chapter])jump(chapter+1,0,true);
   continuous=true;running=true;
  }
  updatePlay();
 });
 const yes=labeledButton('Sí, quiero',()=>{jump(2,0,continuous);next.focus({preventScroll:true});},'wedding-nav wedding-yes');
 const markers=scenes.map(s=>{
  const text=s.id==='waltz'?'Bailar el vals':s.name;
  const b=labeledButton('',()=>jump(s.chapter,s.start,true),'wedding-mark');
  b.setAttribute('aria-label',text);b.title=text;rail.append(b);return b;
 });
 const track=node('div','wedding-track');
 track.append(caption,rail);controls.append(back,play,next,track,replay,yes);
 shell.append(canvas,status,title,story,notice,controls);root.append(shell);
 function updatePlay(){
  const playing=running&&continuous;
  symbol(play,playing?'Pausar historia':'Reproducir historia',playing?'pause':'play');
  play.setAttribute('aria-pressed',String(playing));
 }
 function snapshot(){
  if(reduced||!current)return;
  frozen=document.createElement('canvas');frozen.width=canvas.width;frozen.height=canvas.height;
  frozen.getContext('2d').drawImage(canvas,0,0);fade=.42;
 }
 function jump(n,at=0,auto=true){
  snapshot();score.quiet();
  chapter=Math.max(0,Math.min(n,5));time=at;current='';sparks=[];continuous=auto;running=true;
  const stage=stageFor(chapter);
  shell.dataset.stage=stage.id;title.textContent=stage.name;
  status.textContent='Capítulo '+(chapter+1)+' de '+WEDDING_STAGES.length;
  yes.hidden=stage.id!=='vows';back.disabled=chapter===0;
  symbol(next,chapter===5?'Volver al principio':'Siguiente','next');
  if(chapter===5)api.onMilestone?.('wedding');
  updatePlay();draw();
 }
 function draw(){
  const shot=shotAt(chapter,time),stage=stageFor(chapter);
  if(current!==shot.id){
   if(current&&shot.id!=='party')snapshot();
   current=shot.id;canvas.dataset.shot=current;sparks=[];
   const i=scenes.findIndex(s=>s.id===current);
   caption.textContent=scenes[i].name;
   markers.forEach((mark,j)=>{mark.setAttribute('aria-current',i===j?'step':'false');mark.classList.toggle('past',j<i);});
   canvas.setAttribute('aria-label',scenes[i].name);
   canvas.dataset.backdrop=api.getWeddingImage('cinematic-background')?'illustrated':'fallback';
  }
  const line=lineAt(shot);
  if(lastLine!==line){story.textContent=line;lastLine=line;story.hidden=!line;}
  const status=weddingAssetStatus();
  if(notice.dataset.state!==status){
   notice.dataset.state=status;notice.hidden=status==='atlas';
   notice.textContent=status==='loading'?'Cargando el arte de la ceremonia…':
    status==='fallback'?'Arte de respaldo de la ceremonia.':'No se pudo cargar el arte de la ceremonia.';
  }
  const displayTime=reduced?stillTimes[current]:shot.time;
  const view=reduced?{...shot,time:displayTime,beat:0}:shot;
  const pose=weddingPose(stage,displayTime,reduced);
  const aspect=(width||shell.clientWidth)/Math.max(1,height||shell.clientHeight);
  ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
  canvas.dataset.frame=String(pose.frame);
  canvas.dataset.dance=renderWedding(ctx,api,view,stage,pose,aspect,reduced,sparks);
  if(frozen&&fade>0){
   ctx.globalAlpha=fade/.42;ctx.drawImage(frozen,0,0,480,270);ctx.globalAlpha=1;
  }
 }
 function animate(now){
  if(!active||document.hidden)return;
  const dt=last?Math.max(0,Math.min(.09,(now-last)/1000)):0;last=now;
  const covered=api.camera?.isOpen?.(),w=shell.clientWidth,h=shell.clientHeight;
  const resized=w!==width||h!==height;
  width=w;height=h;
  if(!covered&&(running||fade>0||resized)){
   if(running)time+=dt;
   fade=Math.max(0,fade-dt);if(!fade)frozen=null;
   if(time>=chapterSeconds[chapter]&&running){
    if(continuous&&chapter<5)jump(chapter+1,time-chapterSeconds[chapter]);
    else{running=false;continuous=false;time=chapterSeconds[chapter];updatePlay();}
   }
   draw();
  }
  score.play(shotAt(chapter,time),running&&!covered);
  frame=requestAnimationFrame(animate);
 }
 function visibility(){
  cancelAnimationFrame(frame);last=0;
  if(document.hidden)score.quiet();
  else if(active)frame=requestAnimationFrame(animate);
 }
 function motionChanged(e){reduced=e.matches;fade=0;frozen=null;draw();}
 function onBeat(e){
  if(!running||!['drums','party'].includes(current))return;
  const r=canvas.getBoundingClientRect(),k=Math.max(r.width/480,r.height/270);
  const x=240+(e.clientX-r.left-r.width/2)/k,y=135+(e.clientY-r.top-r.height/2)/k;
  score.accent(Math.floor(4*(e.clientX-r.left)/r.width));
  sparks=[...sparks.slice(-6),{x,y,start:shotAt(chapter,time).time}];
 }
 shell.addEventListener('pointerdown',score.enable);
 controls.addEventListener('click',score.enable);
 canvas.addEventListener('pointerdown',onBeat);
 document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',motionChanged);
 score.enable();jump(0);visibility();
 return ()=>{
  active=false;cancelAnimationFrame(frame);score.dispose();
  document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',motionChanged);
  shell.remove();
 };
}
