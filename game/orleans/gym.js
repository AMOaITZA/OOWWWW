import {trainingSprite} from './training-sprites.js';
import {apparatus,mat,pullGrip} from './club-equipment.js';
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
// Shoulder to cuff on a 32 x 48 walk frame is about ten pixels. The
// extra reach includes the grip. Keep the elbow inside both joint radii
// even when the far arm is foreshortened in profile.
export const armLength=11.5;
function fitArm(root,guide,goal){
 const dx=goal[0]-root[0],dy=goal[1]-root[1],reach=Math.hypot(dx,dy);
 const ux=dx/(reach||1),uy=dy/(reach||1),d=Math.min(reach,armLength);
 const hand=reach<=armLength?goal:[root[0]+d*ux,root[1]+d*uy];
 const gx=guide[0]-root[0],gy=guide[1]-root[1];
 const radius=armLength/2;
 const along=Math.max(d-radius,Math.min(radius,gx*ux+gy*uy));
 const limit=Math.sqrt(Math.max(0,radius**2-Math.max(along**2,(d-along)**2)));
 const bend=Math.max(-limit,Math.min(limit,gy*ux-gx*uy));
 return {hand,elbow:[root[0]+along*ux-bend*uy,root[1]+along*uy+bend*ux]};
}
function poseArms(q){
 const [x,y]=q.shoulder;
 q.root=[x+(q.front?5:0),y+1];
 q.farRoot=[x+(q.front?-5:2),y+1];
 Object.assign(q,fitArm(q.root,q.elbow,q.hand));
 const other=fitArm(q.farRoot,q.farElbow,q.farHand);
 q.farHand=other.hand;q.farElbow=other.elbow;
 return q;
}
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
  hand=[flat?-6:-4,shoulder[1]-4-5.5*p];gear='plate';break;
 }
 case 'press':seat();elbow=[1+4*p,-13-4*p];hand=[6+5*p,-17];gear='lever';break;
 case 'pec':case 'posterior':{
  face();const u=id==='pec'?p:1-p;
  elbow=[10-3*u,-17+2*u];hand=[15-12*u,-18+2*u];gear='arms';break;
 }
 case 'cruce':face();elbow=[10-4*p,-19+5*p];hand=[15-12*p,-22+11*p];gear='twins';break;
 case 'jalon':face();elbow=[10,-22+8*p];hand=[12,-28+11*p];gear='lat';break;
 case 'remo':case 'palanca':{
  seat();const lever=id==='palanca';
  shoulder=[3-(lever?3:5)*p,-19];elbow=[9-13*p,-16+3*p];
  hand=[14-10*p,lever?-17+3*p:-15];gear=lever?'lever':'row';break;
 }
 case 'dominada':{
  // Ease into the top. The hands never travel with the body. As the
  // shoulders rise, tuck the elbows and let the heels trail the hips.
  const lift=6*p,trail=Math.sin(a-.55);
  face();hip=[0,-17-lift];shoulder=[0,hip[1]-9];hand=[...pullGrip];
  elbow=[10+.25*p,-28.5+1.4*p];
  knee=[4,-12-lift];foot=[3,-8-lift+trail*.9];gear='hang';break;
 }
 case 'pullover':shoulder=[4,-19];elbow=[9,-21+10*p];hand=[13-5*p,-25+15*p];gear='high';break;
 case 'rack':
  face();hip=[0,-11+6*p];shoulder=[0,-20+6*p];knee=[5+4*p,-6];foot=[6,-2];
  elbow=[11,-15+6*p];hand=[12,-17+6*p];gear='squat';break;
 case 'prensa':seat();tilt=-.52;shoulder=[-5,-18];knee=[5+3*p,-16];foot=[10+5*p,-12-6*p];
  hand=[3,-10];elbow=[-2,-12];gear='sled';break;
 case 'extension':seat();foot=[7+7*Math.sin(p*1.57),-9+7*Math.cos(p*1.57)];
  hand=[5,-10];gear='roller';break;
 case 'femoral':hip=[0,-11];shoulder=[10,-14];tilt=.89;elbow=[14,-8];hand=[18,-9];
  knee=[-8,-10];foot=[-8-7*Math.cos(p*1.45),-10-7*Math.sin(p*1.45)];gear='roller';break;
 case 'hip':hip=[0,-5-5*p];shoulder=[-9,-10];tilt=-.87;elbow=[-4,-7-3*p];hand=[0,-7-5*p];
  knee=[8,-9];foot=[9,-2];gear='plate';break;
 case 'gemelo':face();hip=[0,-12-2*p];shoulder=[0,-21-2*p];knee=[4,-7-2*p];foot=[4,-3-p];
  elbow=[10,-16-2*p];hand=[12,-18-2*p];gear='squat';break;
 case 'bulgara':hip=[-2*p,-11+5*p];shoulder=[1,-20+5*p];knee=[6+2*p,-7];foot=[7,-2];
  farKnee=[-5,-6+3*p];farFoot=[-11,-9];elbow=[2,-15+5*p];hand=[3,-10+5*p];gear='dumbbell';break;
 case 'curl':case 'martillo':{
  face();const hammer=id==='martillo';
  const wrist=u=>[10+(hammer?1:2.5)*Math.sin(Math.PI*u),-9-10*u];
  hand=wrist(p);farHand=wrist(1-p);elbow=[8,-14];gear=hammer?'hammer':'dumbbell';break;
 }
 case 'predicador':seat();shoulder=[3,-19];elbow=[8,-15];hand=[13-4*p,-13-6*p];gear='dumbbell';break;
 case 'curlpolea':elbow=[4,-15];hand=[7+2*Math.sin(p*Math.PI),-10-10*p];gear='low';break;
 case 'triceps':elbow=[5,-16];hand=[11-5*p,-19+9*p];gear='high';break;
 case 'trimaq':seat();elbow=[3,-14];hand=[8,-17+7*p];gear='lever';break;
 case 'corona':face();elbow=[10,-21-2*p];hand=[14-2*p,-20-7*p];gear='hammer';break;
 case 'hombro':face();elbow=[9+1*p,-16-6*p];hand=[13,-19-8*p];gear='dumbbell';break;
 case 'lateral':face();elbow=[8+2*p,-14-5*p];hand=[9+7*p,-10-10*p];gear='dumbbell';break;
 case 'cinta':hip=[0,-16-Math.abs(s)];shoulder=[1,hip[1]-9];knee=[2+3*s,-11];farKnee=[2-3*s,-11];
  foot=[1+6*s,-7-3*Math.max(0,c)];farFoot=[1-6*s,-7-3*Math.max(0,-c)];
  elbow=[-3*s,-20];hand=[4-4*s,-18-3*p];farElbow=[3*s,-20];farHand=[4+4*s,-21+3*p];gear='belt';break;
 case 'bici':hip=[0,-16];shoulder=[4,-24];elbow=[10,-19];hand=[15,-21];
  knee=[7+2*c,-14+3*s];farKnee=[7-2*c,-14-3*s];foot=[5+4*c,-8+4*s];farFoot=[5-4*c,-8-4*s];gear='cycle';break;
 case 'eliptica':{
  const bob=.75*Math.cos(a*2);
  hip=[-.55*s,-17+bob];shoulder=[1-.65*s,-26+bob];
  knee=[2+3*s,-12+1.5*c];farKnee=[2-3*s,-12-1.5*c];
  foot=[5*s,-8+2*c];farFoot=[-5*s,-8-2*c];
  elbow=[5-1.5*s,-21+1.2*s];farElbow=[7+1.5*s,-21-1.2*s];
  hand=[10-2.5*s,-23+.6*c];farHand=[11+2.5*s,-23-.6*c];
  gear='stride';break;
 }
 case 'apoyo':face();elbow=[10,-14-3*p];hand=[13+2*s,-19-5*p];farHand=[-7,-11];farElbow=[-8,-15];break;
 case 'movil':face();shoulder=[1.5*s,-20];elbow=[10,-17-5*p];hand=[15-3*p,-15-11*p];break;
 }
 const other=v=>front?[-v[0],v[1]]:[v[0]+3,v[1]-1];
 return poseArms({id,t,p,gear,front,tilt,hip,shoulder,hand,elbow,knee,foot,
  farKnee:farKnee||other(knee),farFoot:farFoot||other(foot),
  farHand:front?other(farHand||hand):farHand||other(hand),farElbow:farElbow||other(elbow)});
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
   poseArms(q);
  }
  compose(g,q,(ctx,gear)=>trainingSprite(ctx,who,{...fits[who],look:look.id},sheet,q,sport,gear));
  if(slot!==64)track.ready.add(slot);
 }
 target.drawImage(tile,Math.round(x-42*scale),Math.round(floor-63*scale),84*scale,72*scale);
}
