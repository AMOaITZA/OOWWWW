import {circuit,toggle,crops} from './expeditions.js';
import {node} from '../experiences/dom.js';

// Time is advanced by the scene clock, so opening the camera or hiding the
// tab cannot consume a listening round or an alignment window.
export function challenge(zone,n,{show,choice,close,cue,win,deck}){
 const title=zone.steps[n];
 let tick=null;
 function panel(text){
  show('challenge',title,text);
  return deck.querySelector('p');
 }
 if(zone.kind==='cultivate'){
  const [question,...answers]=crops[n];
  const status=panel(question);
  for(const i of [[1,0,2],[2,1,0],[0,2,1]][n])choice(answers[i],()=>{
   if(!i)win();
   else{cue([52,47]);status.textContent='El sensor sigue en rojo. '+question;}
  });
 }else if(zone.kind==='circuit'){
  let bits=circuit(n);
  panel('Enciende todas las luces. Cada botón invierte su estado y el de sus vecinos inmediatos.');
  const buttons=bits.map((_,i)=>choice('',()=>{
   bits=toggle(bits,i);cue([60+i*3]);refresh();
   if(bits.every(Boolean))win();
  }));
  function refresh(){
   buttons.forEach((b,i)=>{
    b.textContent=(i+1)+(bits[i]?' · Luz':' · Apagado');
    b.setAttribute('aria-pressed',bits[i]);
   });
  }
  refresh();
  choice('Reiniciar panel',()=>{bits=circuit(n);refresh();});
 }else if(zone.kind==='echo'){
  const status=panel('Escucha y observa las notas. Luego repite la secuencia.');
  const notes=[60,64,67,72],names=['Do','Mi','Sol','Do alto'];
  const song={venus:[0,2,1,3,2],neptune:[3,2,0,1,3],scope:[1,0,3,2,1]}[zone.id].slice(0,3+n);
  let elapsed=0,played=-1,step=0;
  const pads=notes.map((pitch,i)=>choice(names[i],()=>{
   if(played<song.length)return;
   cue([pitch]);
   if(song[step]!==i){replay();status.textContent='Inténtalo otra vez. Escucha…';return;}
   step++;
   if(step===song.length)win();
   else status.textContent='¡Bien! '+step+' de '+song.length;
  }));
  function replay(){
   elapsed=0;played=-1;step=0;
   for(const b of pads){b.disabled=true;b.className='';}
  }
  replay();
  tick=dt=>{
   elapsed+=dt;
   const i=Math.floor((elapsed-.5)/.76);
   if(i===played||i<0||played===song.length)return;
   played=i;
   for(const b of pads)b.className='';
   if(i===song.length){
    for(const b of pads)b.disabled=false;
    status.textContent='Tu turno · '+song.length+' notas';return;
   }
   status.textContent='Escucha · '+names[song[i]];
   pads[song[i]].className='primary';cue([notes[song[i]]]);
  };
  choice('Volver a escuchar',replay);
 }else if(zone.kind==='tune'){
  const status=panel('Pulsa cuando la aguja pase por la banda dorada. Acierta dos veces.');
  const track=node('div','signal-track'),cursor=node('span');
  track.append(cursor);deck.insertBefore(track,deck.querySelector('.options'));
  let elapsed=0,value=1,hits=0,wait=0;
  tick=dt=>{
   elapsed+=dt;wait-=dt;value=Math.cos(elapsed*(2+n*.43));
   cursor.style.left=(49+48*value)+'%';
  };
  choice('Sincronizar',()=>{
   if(wait>0)return;
   wait=.55;
   if(Math.abs(value)>.32){status.textContent='Fuera de la banda. Espera al centro.';cue([49]);return;}
   if(++hits===2)win();
   else{cue([72,79]);status.textContent='Primera señal fijada. ¡Una más!';}
  }).className='primary';
 }else{
  panel(['Copito tiembla detrás del buzón. Se acerca al oír tu voz.','Copito asoma la nariz por la manta. Ya puede cruzar la plaza.','La sopa le devuelve el color. Desde el refugio llega un silbido familiar.'][n]);
  choice(['Invitarlo a seguirnos','Arropar a Copito','Darle un poco de sopa'][n],win).className='primary';
 }
 choice('Volver al recorrido',close);
 return tick;
}
