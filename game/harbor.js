import {COAST_LAYOUT} from './coast-layout.js';
import './harbor.css';

// The harbor is an interaction in the overworld; it never opens a modal.
export function createHarbor({pair,onSpace=()=>{},onTravel=()=>{},onOrleans=()=>{},onCove=()=>{},onBoat=()=>{},onSay=()=>{},onBoard=()=>{}}){
  const frame=document.getElementById('game-frame');
  const panel=document.createElement('section');panel.className='harbor-hud';panel.hidden=true;
  panel.setAttribute('aria-label','Muelle de los viajes');
  const title=document.createElement('h2');title.textContent='Muelle de los viajes';
  const line=document.createElement('p');line.textContent='El barco está listo. ¿Nos escapamos a Hawái?';
  const actions=document.createElement('div');
  const board=document.createElement('button');board.type='button';board.textContent='Subir al barco · Hawái';
  const boat=document.createElement('button');boat.type='button';boat.textContent='Pasear en barca';
  const leave=document.createElement('button');leave.type='button';leave.textContent='Seguir paseando';
  const cove=document.createElement('button');cove.type='button';cove.textContent='Zarpar · Cala de las tortugas';
  const city=document.createElement('button');city.type='button';city.textContent='Zarpar · Nueva Orleans';
  city.addEventListener('click',()=>sail(onOrleans));
  const space=document.createElement('button');space.type='button';space.textContent='Estación espacial';
  space.addEventListener('click',()=>{if(open&&!departure){onBoard();close();onSpace();}});
  actions.append(cove,board,city,boat,space,leave);panel.append(title,line,actions);frame.append(panel);
  let open=false,departure=0,active=false,landing=onTravel;
  function close(){open=false;departure=0;panel.hidden=true;board.disabled=cove.disabled=city.disabled=boat.disabled=space.disabled=false;board.textContent='Subir al barco · Hawái';}
  function arrive(){
    open=true;departure=0;panel.hidden=false;line.textContent='¿A dónde zarpamos hoy?';
    onSay('ya tenemos un barco y muchas ganas de viajar juntos. ¿Nos vamos, amor?');
  }
  function sail(destination){
    if(!open||departure)return;
    onBoard();
    departure=.001;landing=destination;board.disabled=cove.disabled=city.disabled=boat.disabled=space.disabled=true;
    line.textContent='Un viaje más en nuestra historia.';
    onSay(destination===onOrleans?'¿Escuchas el jazz, amor? Ya llegamos a Nueva Orleans.':destination===onCove?'vamos a ver las tortuguitas, amor.':'toma mi mano. Nuestra siguiente parada es Hawái.');
  }
  board.addEventListener('click',()=>sail(onTravel));
  cove.addEventListener('click',()=>sail(onCove));
  boat.addEventListener('click',()=>{
    if(!open||departure)return;
    onBoard();close();onBoat();
  });
  leave.addEventListener('click',close);
  function tick(dt,{visible=true}={}){
    active=visible;
    if(open&&Math.hypot(pair.x-COAST_LAYOUT.hawaiiArrival[0],pair.y-COAST_LAYOUT.hawaiiArrival[1])>4)close();
    panel.hidden=!active||!open;
    if(departure&&active){departure+=dt;if(departure>=1.15){close();landing();}}
  }
  return {arrive,close,tick,isBoarding:()=>departure>0,isOpen:()=>open,
    dispose:()=>{close();panel.remove();}};
}
