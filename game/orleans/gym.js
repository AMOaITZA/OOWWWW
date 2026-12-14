import {trainingSprite} from './training-sprites.js';
import {apparatus,mat} from './club-equipment.js';
import {getSelectedLook} from '../wardrobe.js';
const catalog=[
 ['Pecho',[['banca','Press de banca plano',0],['inclinado','Press inclinado',1],['press','Press en máquina',2],['pec','Aperturas en pec deck',3],['cruce','Aperturas en polea',2]]],
 ['Espalda',[['jalon','Jalón al pecho',2],['remo','Remo sentado en polea',2],['palanca','Remo en máquina',3],['dominada','Dominadas',4],['pullover','Pullover en polea',2]]],
 ['Pierna',[['rack','Sentadilla en rack',4],['prensa','Prensa de piernas',5],['extension','Extensión de cuádriceps',1],['femoral','Curl femoral',1],['gemelo','Elevación de pantorrillas',4],['bulgara','Sentadilla búlgara',1]]],
 ['Glúteos',[['hip','Hip thrust',1],['rack','Sentadilla en rack',4],['bulgara','Sentadilla búlgara',1]]],
 ['Bíceps',[['curl','Curl con mancuernas',-1],['martillo','Curl martillo',-1],['predicador','Curl en banco predicador',1],['curlpolea','Curl en polea',2]]],
 ['Tríceps',[['triceps','Extensión en polea',2],['trimaq','Extensión en máquina',3],['corona','Extensión por encima de la cabeza',-1]]],
 ['Hombros',[['hombro','Press de hombros',1],['lateral','Elevaciones laterales',-1],['posterior','Aperturas posteriores en máquina',3]]],
 ['Cardio',[['cinta','Caminata en caminadora',6],['bici','Bicicleta estática',7],['eliptica','Elíptica',7],['movil','Movilidad suave',-1]]]
];
export const groups=Object.fromEntries(catalog.map(([group,rows])=>[group,rows.map(([id])=>id)]));
export const exercises=Object.fromEntries(catalog.flatMap(([group,rows])=>rows.map(([id,name,machine])=>[id,{id,name,machine,group}])));

// Local pixels. Floor = 0. All joints and equipment share this frame, even
// when the hips move. Standing height matches the original 32 x 48 sheets.
const speed=id=>['cinta','bici','eliptica'].includes(id)?3.6:2.55;
export function gymPose(id,t){
 const a=t*speed(id);
 const s=Math.sin(a),c=Math.cos(a),p=(1-c)/2;
 let hip=[0,-11],shoulder=[0,-20],knee=[1,-6],foot=[1,-2];
 let elbow=[4,-15],hand=[8,-13],farFoot,farKnee,farHand,farElbow;
 let front=false,gear='',tilt=0;
 const seat=()=>{hip=[0,-10];shoulder=[0,-19];knee=[7,-9];foot=[8,-2];};
 const face=()=>{front=true;knee=[4,-6];foot=[4,-2];};
 switch(id){
 case 'banca':case 'inclinado':{
  const flat=id==='banca';
  hip=[0,-9];shoulder=flat?[-10,-10]:[-8,-15];tilt=flat?-1.47:-.79;
  knee=[8,-9];foot=[10,-2];elbow=[-3-3*p,shoulder[1]-1-5*p];
  hand=[flat?-5:-2,shoulder[1]-5-8*p];gear='plate';break;
 }
 case 'press':seat();elbow=[1+7*p,-13-4*p];hand=[6+10*p,-18];gear='lever';break;
 case 'pec':case 'posterior':{
  face();const u=id==='pec'?p:1-p;
  elbow=[14-6*u,-17+u];hand=[17-14*u,-19+2*u];gear='arms';break;
 }
 case 'cruce':face();elbow=[12-4*p,-20+6*p];hand=[17-14*p,-23+12*p];gear='twins';break;
 case 'jalon':face();elbow=[13,-24+11*p];hand=[14,-33+14*p];gear='lat';break;
 case 'remo':case 'palanca':{
  seat();const lever=id==='palanca';
  shoulder=[3-(lever?3:5)*p,-19];elbow=[9-13*p,-16+3*p];
  hand=[16-11*p,lever?-18+3*p:-15];gear=lever?'lever':'row';break;
 }
 case 'dominada':
  face();hip=[0,-15-9*p];shoulder=[0,-24-9*p];hand=[15,-38];
  elbow=[12+5*p,-29+2*p];knee=[4,-10-9*p];foot=[2,-6-9*p];gear='hang';break;
 case 'pullover':shoulder=[4,-19];elbow=[10,-23+10*p];hand=[16-8*p,-28+18*p];gear='high';break;
 case 'rack':
  face();hip=[0,-11+6*p];shoulder=[0,-20+6*p];knee=[5+4*p,-6];foot=[6,-2];
  elbow=[11,-15+6*p];hand=[13,-20+6*p];gear='squat';break;
 case 'prensa':seat();tilt=-.52;shoulder=[-5,-18];knee=[5+3*p,-16];foot=[10+5*p,-12-6*p];
  hand=[6,-10];elbow=[-1,-12];gear='sled';break;
 case 'extension':seat();foot=[7+7*Math.sin(p*1.57),-9+7*Math.cos(p*1.57)];
  hand=[5,-10];gear='roller';break;
 case 'femoral':hip=[0,-11];shoulder=[10,-14];tilt=.89;elbow=[14,-8];hand=[18,-9];
  knee=[-8,-10];foot=[-8-7*Math.cos(p*1.45),-10-7*Math.sin(p*1.45)];gear='roller';break;
 case 'hip':hip=[0,-5-5*p];shoulder=[-9,-10];tilt=-.87;elbow=[-4,-7-3*p];hand=[0,-7-5*p];
  knee=[8,-9];foot=[9,-2];gear='plate';break;
 case 'gemelo':face();hip=[0,-12-2*p];shoulder=[0,-21-2*p];knee=[4,-7-2*p];foot=[4,-3-p];
  elbow=[10,-16-2*p];hand=[13,-21-2*p];gear='squat';break;
 case 'bulgara':hip=[-2*p,-11+5*p];shoulder=[1,-20+5*p];knee=[6+2*p,-7];foot=[7,-2];
  farKnee=[-5,-6+3*p];farFoot=[-11,-9];elbow=[2,-15+5*p];hand=[3,-10+5*p];gear='dumbbell';break;
 case 'curl':case 'martillo':{
  face();const hammer=id==='martillo';
  const wrist=u=>[11+(hammer?1:3)*Math.sin(Math.PI*u)-u,-9-10*u];
  hand=wrist(p);farHand=wrist(1-p);elbow=[8,-14];gear=hammer?'hammer':'dumbbell';break;
 }
 case 'predicador':seat();shoulder=[3,-19];elbow=[9,-15];hand=[15-5*p,-12-9*p];gear='dumbbell';break;
 case 'curlpolea':elbow=[4,-15];hand=[8+2*Math.sin(p*Math.PI),-10-10*p];gear='low';break;
 case 'triceps':elbow=[5,-16];hand=[11-4*p,-19+10*p];gear='high';break;
 case 'trimaq':seat();elbow=[3,-14];hand=[8+2*p,-17+8*p];gear='lever';break;
 case 'corona':face();elbow=[13,-25];hand=[16,-21-12*p];gear='hammer';break;
 case 'hombro':face();elbow=[12+2*p,-15-10*p];hand=[14,-21-11*p];gear='dumbbell';break;
 case 'lateral':face();elbow=[8+4*p,-14-6*p];hand=[10+8*p,-10-11*p];gear='dumbbell';break;
 case 'cinta':hip=[0,-16-Math.abs(s)];shoulder=[1,hip[1]-9];knee=[2+3*s,-11];farKnee=[2-3*s,-11];
  foot=[1+6*s,-7-3*Math.max(0,c)];farFoot=[1-6*s,-7-3*Math.max(0,-c)];
  elbow=[-3*s,-20];hand=[4-4*s,-18-3*p];farElbow=[3*s,-20];farHand=[4+4*s,-21+3*p];gear='belt';break;
 case 'bici':hip=[0,-16];shoulder=[4,-24];elbow=[10,-19];hand=[16,-21];
  knee=[7+2*c,-14+3*s];farKnee=[7-2*c,-14-3*s];foot=[5+4*c,-8+4*s];farFoot=[5-4*c,-8-4*s];gear='cycle';break;
 case 'eliptica':hip=[0,-17+s];shoulder=[1,-26+s];knee=[1+3*s,-12];farKnee=[1-3*s,-12];
  foot=[6*s,-8+2*c];farFoot=[-6*s,-8-2*c];elbow=[6-3*s,-21];hand=[11-4*s,-25];farHand=[11+4*s,-25];farElbow=[6+3*s,-21];gear='stride';break;
 case 'apoyo':face();elbow=[10,-14-3*p];hand=[13+2*s,-19-5*p];farHand=[-7,-11];farElbow=[-8,-15];break;
 case 'movil':face();shoulder=[3*s,-20];elbow=[12,-18-6*p];hand=[16,-16-13*p];break;
 }
 const other=v=>front?[-v[0],v[1]]:[v[0]+3,v[1]-1];
 return {id,t,p,gear,front,tilt,hip,shoulder,hand,elbow,knee,foot,
  farKnee:farKnee||other(knee),farFoot:farFoot||other(foot),
  farHand:front?other(farHand||hand):farHand||other(hand),farElbow:farElbow||other(elbow)};
}

// Pool at most one cycle of each active character. At rest, the same
// sheet is reused until a look or station changes. Blinks and mounting
// frames use a scratch tile, never a growing animation history.
const tracks=new Map();
const previews=new Map();
function surface(){
 const c=document.createElement('canvas');c.width=84;c.height=72;return c;
}
function compose(g,q,person){
 g.save();g.translate(42,63);g.imageSmoothingEnabled=false;
 if(q.id!=='apoyo')mat(g,q);
 else{g.fillStyle='#1b112966';g.fillRect(-9,-1,18,2);}
 const equipment=apparatus(g,q,!person);
 equipment.back();
 if(person)person(g,equipment);
 else equipment.front();
 g.restore();
}
export function stationImage(id){
 if(!previews.has(id)){
  const c=surface();compose(c.getContext('2d'),gymPose(id,.35));previews.set(id,c);
 }
 return previews.get(id);
}
export function drawTraining(target,api,who,id,x,floor,t,sport,scale,settle=1){
 const fits=api.getOutfits(),look=getSelectedLook(fits,who);
 const sheet=api.getCharacterImage(look.sheet);
 const blink=Number((t+(who==='itza'?1.8:0))%4.3>4.13);
 const period=2*Math.PI/speed(id);
 const frame=Math.floor(64*(t%period)/period);
 const slot=settle<1||blink?64:frame;
 let track=tracks.get(who);
 if(!track){track={frames:[]};tracks.set(who,track);}
 if(track.sheet!==sheet||track.id!==id||track.sport!==sport){
  Object.assign(track,{sheet,id,sport,ready:new Set()});
 }
 const tile=track.frames[slot]??=surface();
 if(!track.ready.has(slot)){
  const g=tile.getContext('2d');g.clearRect(0,0,84,72);
  const q=gymPose(id,period*frame/64);
  q.blink=blink;
  // Bend into the station from a compact stance. Grip, crank and shoe
  // coordinates remain coupled over the whole transition.
  if(settle<1){
   const sign=q.front?-1:1;
   const rest={hip:[0,-11],shoulder:[0,-20],knee:[4,-6],foot:[4,-2],
    farKnee:[sign*5,-6],farFoot:[sign*5,-2],hand:[8,-10],elbow:[7,-15],
    farHand:[sign*8,-10],farElbow:[sign*7,-15]};
   for(const [key,start] of Object.entries(rest))
    q[key]=q[key].map((end,i)=>start[i]+settle*(end-start[i]));
   q.tilt*=settle;
  }
  compose(g,q,(ctx,gear)=>trainingSprite(ctx,who,{...fits[who],look:look.id},sheet,q,sport,gear));
  if(slot!==64)track.ready.add(slot);
 }
 target.drawImage(tile,Math.round(x-42*scale),Math.round(floor-63*scale),84*scale,72*scale);
}
