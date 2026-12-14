import {ellipse,rect,line} from '../orleans/paint.js';
import {light,sparkle} from './art.js';
import {target,tile,plate,caption,dots,workbench,flower} from './workbench.js';
import {catchLight,reef} from './drift.js';
import {pollinate,rescue,water} from './garden.js';
import {conduits,syncDial,wiring} from './repairs.js';

function echo(id,n,cue){
 const pitches=[60,64,67,72],names=['Do','Mi','Sol','Do +'];
 const colors=['#81dfee','#ff9abb','#ffd27c','#a3e696'];
 const sequence={venus:[0,2,1,3,2],scope:[1,0,3,2,1]}[id].slice(0,3+n);
 const pads=pitches.map((_,i)=>tile(51+66*i,131,64,90));
 let elapsed=0,played=-1,step=0,active=-1,flash=0;
 function replay(){elapsed=step=flash=0;played=active=-1;}
 function note(i){cue([pitches[i]]);active=i;flash=.47;}
 return {
  targets:[...pads,target(259,49,18)],replay,color:'#bea0ff',
  hint:()=>played===sequence.length?'Repite la melodía':'Escucha las notas…',
  tick(dt){
   elapsed+=dt;flash=Math.max(0,flash-dt);
   const i=Math.floor((elapsed-.65)/.75);
   if(i<0||played===sequence.length||played===i)return;
   played=i;
   if(i<sequence.length)note(sequence[i]);
  },
  choose(i){
   if(i===4){replay();return;}
   if(played!==sequence.length)return;
   if(sequence[step]!==i){replay();return false;}
   note(i);step++;
  },
  done:()=>step===sequence.length,
  draw(g,api,t){
   dots(g,150,47,sequence.length,step);
   caption(g,'↻',259,55,20);
   for(const [i,{x}] of pads.entries()){
    const on=active===i&&flash>0,y=126+Math.sin(t*2+i)*3+(on?4:0);
    const color=colors[i];
    plate(g,x-28,89+(on?4:0),56,81,on?color:'#293453',color);
    rect(g,x-23,161+(on?4:0),46,4,color);
    if(on)light(g,x,y,53,color,.7);
    if(id==='venus')flower(g,x,y+13,t,color,.8);
    else{
     const tx=113+i*25,ty=76+Math.sin(i*4)*7;
     if(i)line(g,tx-25,76+Math.sin((i-1)*4)*7,tx,ty,'#acc9ff99');
     sparkle(g,tx,ty,on?5:2,color);
     ellipse(g,x,y-11,16,16,'#141d36');
     sparkle(g,x,y-11,on?12:7,color);
    }
    caption(g,names[i],x,y+25,17);
   }
  }
 };
}

export function challenge(zone,n,cue,win){
 const {id,kind}=zone;
 let game;
 if(kind==='echo')game=echo(id,n,cue);
 else if(kind==='rescue')game=rescue(n,cue);
 else if(kind==='reef')game=reef(n,cue);
 else if(kind==='catch'||id==='garden'&&n===1)game=catchLight(id,n,cue);
 else if(id==='garden')game=n===0?water(cue):pollinate(cue);
 else if(id==='engine'&&n===0)game=wiring(cue);
 else if(kind==='circuit'||id==='engine'&&n===1)game=conduits(id,n,cue);
 else game=syncDial(id,n,cue);
 return workbench(game,win,cue);
}
