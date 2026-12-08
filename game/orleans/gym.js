import {rect,ellipse,line,atlas,dir,TAU} from './paint.js';
import {getSelectedLook} from '../wardrobe.js';
// Each movement has its own joint/equipment path. Coordinates are relative to the hip.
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
export function gymPose(id,t){
 const a=t*2.8,p=(1-Math.cos(a))/2,s=Math.sin(a),c=Math.cos(a);
 let hip=[0,0],shoulder=[1,-11],elbow=[8,-6],hand=[14,-7],knee=[4,10],foot=[4,19],gear='weight',farFoot=null;
 const seat=()=>{knee=[13,2];foot=[14,13];};
 switch(id){
 case 'banca':case 'inclinado':
  hip=[0,3];shoulder=id==='banca'?[-13,1]:[-10,-6];knee=[9,5];foot=[11,15];elbow=[shoulder[0]+6,shoulder[1]+2-10*p];hand=[shoulder[0]+2,shoulder[1]-5-13*p];gear='bar';break;
 case 'press':seat();elbow=[6+7*p,-4-4*p];hand=[7+16*p,-10];gear='lever';break;
 case 'pec':seat();elbow=[-6+18*p,-9];hand=[-6+22*p,-14];gear='lever';break;
 case 'cruce':shoulder=[3,-11];elbow=[-8+19*p,-14+8*p];hand=[-13+31*p,-14+12*p];gear='cableHigh';break;
 case 'jalon':seat();elbow=[7,-24+19*p];hand=[8,-30+20*p];gear='cableHigh';break;
 case 'remo':seat();shoulder=[4-6*p,-11];elbow=[13-20*p,-5];hand=[22-18*p,-5];gear='cable';break;
 case 'palanca':seat();shoulder=[5,-11];elbow=[10-17*p,-9+6*p];hand=[22-15*p,-11+5*p];gear='lever';break;
 case 'dominada':hip=[0,-8*p];elbow=[7,-17+9*p];hand=[5,-25+8*p];knee=[-3,8];foot=[-11,10];gear='fixed';break;
 case 'pullover':shoulder=[6,-10];elbow=[13,-22+17*p];hand=[20-12*p,-28+29*p];gear='cableHigh';break;
 case 'rack':hip=[-5*p,8*p];shoulder=[2+3*p,-11];elbow=[2,-5];hand=[4,-12];knee=[4+6*p,9-6*p];foot=[4+5*p,19-8*p];gear='bar';break;
 case 'prensa':seat();shoulder=[-7,-9];knee=[9+8*p,-4-4*p];foot=[13+15*p,-6-10*p];hand=[7,1];gear='sled';break;
 case 'extension':seat();foot=[14+11*p,14-16*p];gear='roller';break;
 case 'femoral':shoulder=[13,-3];elbow=[18,2];hand=[22,2];knee=[-10,2];foot=[-20+8*p,4-15*p];gear='roller';break;
 case 'hip':hip=[0,6-8*p];shoulder=[-12,-7+8*p];knee=[13,-1+7*p];foot=[14,14+8*p];hand=[1,0];gear='bar';break;
 case 'gemelo':hip=[0,-4*p];knee=[2,10];foot=[4,19+4*p];hand=[5,-13];gear='bar';break;
 case 'bulgara':hip=[0,7*p];knee=[10,7-p*4];foot=[11,19-7*p];farFoot=[-17,4-7*p];hand=[4,1];break;
 case 'curl':elbow=[4,-2];hand=[7+6*s,6-16*p];break;
 case 'martillo':elbow=[7,-4];hand=[11+3*s,4-15*p];gear='vertical';break;
 case 'predicador':seat();shoulder=[5,-11];elbow=[12,-6];hand=[21-10*p,-2-14*p];break;
 case 'curlpolea':elbow=[4,-3];hand=[8+4*s,5-16*p];gear='cableLow';break;
 case 'triceps':elbow=[6,-10];hand=[14-7*p,-14+17*p];gear='cableHigh';break;
 case 'trimaq':seat();elbow=[9,-5];hand=[14+3*p,-9+13*p];gear='lever';break;
 case 'corona':elbow=[2,-23];hand=[-6+8*p,-18-13*p];gear='vertical';break;
 case 'hombro':seat();elbow=[8,-11-10*p];hand=[7,-17-12*p];break;
 case 'lateral':elbow=[5+9*p,-4-10*p];hand=[6+17*p,3-17*p];break;
 case 'posterior':seat();shoulder=[6,-9];elbow=[14-19*p,-7-5*p];hand=[22-29*p,-8-6*p];gear='lever';break;
 case 'cinta':hip=[0,-Math.abs(s)*2];knee=[3+6*s,8];foot=[4+10*s,17-3*Math.max(0,c)];farFoot=[4-10*s,17-3*Math.max(0,-c)];hand=[6-5*s,-4];gear='belt';break;
 case 'bici':seat();shoulder=[5,-10];knee=[12+4*c,1+3*s];foot=[12+6*c,11+5*s];farFoot=[12-6*c,11-5*s];hand=[19,-8];gear='pedal';break;
 case 'eliptica':hip=[0,-s];knee=[4+5*s,8];foot=[4+9*s,16+2*c];farFoot=[4-9*s,16-2*c];hand=[15-5*s,-13];gear='pedal';break;
 case 'movil':shoulder=[4*s,-11];elbow=[8+4*s,-14-5*p];hand=[13*s,-18-7*p];gear='none';break;
 }
 return {hip,shoulder,elbow,hand,knee,foot,farFoot,gear};
}
export function drawTraining(g,api,who,ex,x,y,t,sport){
 const q=gymPose(ex.id,t),{hip,shoulder,elbow,hand,knee,foot,gear}=q;
 const sheet=api.getCharacterImage(getSelectedLook(api.getOutfits(),who)?.sheet),shirt=sport?(who==='itza'?'#493d50':'#995477'):(who==='itza'?'#524958':'#57636c');
 const limb=(a,b,color,thick=4)=>{line(g,...a,...b,'#35383e',thick+2);line(g,...a,...b,color,thick);};
 g.save();g.translate(x,y);g.scale(1.36,1.36);g.translate(...hip);
 const dx=hand[0],dy=hand[1],hx=shoulder[0],hy=shoulder[1];
 const other=gymPose(ex.id,['cinta','eliptica','bici','curl','martillo'].includes(ex.id)?t+Math.PI/2.8:t);
 const offset=([x,y])=>[x+3,y-1];
 limb([2,0],offset(other.knee),'#424755',3);limb(offset(other.knee),offset(q.farFoot||other.foot),'#454755',3);
 limb(offset(shoulder),offset(other.elbow),shirt,3);limb(offset(other.elbow),offset(other.hand),'#aa7e6a',2);

 if(gear.startsWith('cable')){const fixed=gear==='cableHigh'?[24,-31]:gear==='cableLow'?[25,16]:[27,-5];
  line(g,...fixed,...hand,'#2f383e',1);ellipse(g,...fixed,2,2,'#c4c0ae');
  for(let i=0;i<4;i++)rect(g,26,6+i*2-Math.abs(dy)*.19,8,1,'#697777');}

 limb([0,0],knee,'#525562');limb(knee,foot,'#53535a');rect(g,foot[0]-2,foot[1],7,2,'#e6ddc7');
 limb([0,1],shoulder,shirt,8);
 if(sheet){g.save();g.translate(hx,hy);
  // Rotate the actual jersey with the torso, leaving head and forearms independent.
  g.rotate(Math.atan2(-hy,-hx)-Math.PI/2);
  g.drawImage(sheet,10,48+28,13,9,-5,0,10,Math.max(8,Math.hypot(hx,hy)));g.restore();}
 if(sheet)g.drawImage(sheet,(Math.floor(t*.45)%8===7?32:0),48,32,25,Math.round(hx-12),Math.round(hy-17),22,19);
 limb(shoulder,elbow,shirt,4);limb(elbow,hand,'#ca997a',3);
 if(['bar','weight','vertical'].includes(gear)){
  g.save();g.translate(dx,dy);if(gear==='vertical')g.rotate(Math.PI/2);
  const l=gear==='bar'?10:4;line(g,-l,0,l,0,'#bdc7bc',2);
  for(const k of [-l,l]){rect(g,k-1,-3,3,7,'#35464b');rect(g,k-1,-2,1,5,'#8eaaa7');}g.restore();
 }else if(gear==='fixed'){line(g,dx-9,dy,dx+10,dy,'#3c484a',3);line(g,dx-9,dy-1,dx+10,dy-1,'#c9cebc');}
 else if(gear==='belt'){for(let i=0;i<7;i++){const strip=(i*6+t*16)%39;rect(g,strip-18,20-hip[1],3,1,'#899790');}}
 else if(gear==='lever'){line(g,20,11,dx,dy,'#67928d',3);rect(g,dx-2,dy-1,4,2,'#424b4b');}
 else if(gear==='sled'||gear==='roller'){line(g,15,12,...foot,'#718789',3);ellipse(g,...foot,gear==='sled'?5:3,3,'#608a85');}
 else if(gear==='pedal'){line(g,10,11,...foot,'#d3af75',2);line(g,foot[0]-3,foot[1]+2,foot[0]+3,foot[1]+2,'#293a3e',2);}
 g.restore();
}
export function machine(g,api,index,x,y,w,h){if(index>=0)atlas(g,api.assetImage(dir+'machines.png'),index,4,2,x,y,w,h);
 else for(let j=0;j<3;j++){rect(g,x+w*.12+j*11,y+h-9,8,2,'#a3b2ac');for(const s of [0,6])rect(g,x+w*.12+j*11+s,y+h-11,3,7,'#414d53');}}
