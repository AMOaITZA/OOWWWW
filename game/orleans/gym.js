import {rect,ellipse,line,atlas,dir,TAU} from './paint.js';
import {kits} from './sportswear.js';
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
 case 'pec':seat();elbow=[-6+18*p,-9];hand=[-6+22*p,-10];gear='lever';break;
 case 'cruce':shoulder=[3,-11];elbow=[-8+19*p,-14+8*p];hand=[-13+31*p,-14+12*p];gear='cableHigh';break;
 case 'jalon':seat();elbow=[11,-20+16*p];hand=[14,-30+20*p];gear='cableHigh';break;
 case 'remo':seat();shoulder=[4-6*p,-11];elbow=[13-20*p,-5];hand=[22-18*p,-5];gear='cable';break;
 case 'palanca':seat();shoulder=[5,-11];elbow=[10-17*p,-9+6*p];hand=[22-15*p,-11+5*p];gear='lever';break;
 case 'dominada':hip=[0,-8*p];elbow=[7,-17+9*p];hand=[12,-30+8*p];knee=[-3,8];foot=[-11,10];gear='fixed';break;
 case 'pullover':shoulder=[6,-10];elbow=[13,-22+17*p];hand=[20-12*p,-28+29*p];gear='cableHigh';break;
 case 'rack':hip=[-5*p,8*p];shoulder=[2+3*p,-11];elbow=[2,-5];hand=[9,-9];knee=[4+6*p,9-6*p];foot=[4+5*p,19-8*p];gear='bar';break;
 case 'prensa':seat();shoulder=[-7,-9];knee=[9+8*p,-4-4*p];foot=[13+15*p,-6-10*p];hand=[7,1];gear='sled';break;
 case 'extension':seat();foot=[14+11*p,14-16*p];gear='roller';break;
 case 'femoral':shoulder=[13,-3];elbow=[18,2];hand=[22,2];knee=[-10,2];foot=[-20+8*p,4-15*p];gear='roller';break;
 case 'hip':hip=[0,6-8*p];shoulder=[-12,-7+8*p];knee=[13,-1+7*p];foot=[14,14+8*p];hand=[1,0];gear='bar';break;
 case 'gemelo':hip=[0,-4*p];knee=[2,10];foot=[4,19+4*p];hand=[10,-10];gear='bar';break;
 case 'bulgara':hip=[0,7*p];knee=[10,7-p*4];foot=[11,19-7*p];farFoot=[-17,4-7*p];hand=[4,1];break;
 case 'curl':elbow=[4,-2];hand=[11+5*s,6-15*p];break;
 case 'martillo':elbow=[7,-4];hand=[13+3*s,4-14*p];gear='vertical';break;
 case 'predicador':seat();shoulder=[5,-11];elbow=[12,-6];hand=[24-7*p,-2-14*p];break;
 case 'curlpolea':elbow=[4,-3];hand=[8+4*s,5-16*p];gear='cableLow';break;
 case 'triceps':elbow=[6,-10];hand=[14-7*p,-14+17*p];gear='cableHigh';break;
 case 'trimaq':seat();elbow=[9,-5];hand=[14+3*p,-9+13*p];gear='lever';break;
 case 'corona':elbow=[-10,-19];hand=[-15+4*p,-14-14*p];gear='vertical';break;
 case 'hombro':seat();elbow=[12,-8-10*p];hand=[16,-17-11*p];break;
 case 'lateral':elbow=[5+9*p,-4-10*p];hand=[6+17*p,3-17*p];break;
 case 'posterior':seat();shoulder=[6,-9];elbow=[14-19*p,-7-5*p];hand=[22-29*p,-8-6*p];gear='lever';break;
 case 'cinta':hip=[0,-Math.abs(s)*2];knee=[3+6*s,8];foot=[4+10*s,17-3*Math.max(0,c)];farFoot=[4-10*s,17-3*Math.max(0,-c)];hand=[6-5*s,-4];gear='belt';break;
 case 'bici':seat();shoulder=[5,-10];knee=[12+4*c,5+4*s];foot=[11+6*c,19+6*s];farFoot=[11-6*c,19-6*s];elbow=[14,-3];hand=[23,-6];gear='pedal';break;
 case 'eliptica':hip=[0,-s];knee=[4+5*s,8];foot=[4+9*s,16+2*c];farFoot=[4-9*s,16-2*c];hand=[15-5*s,-13];gear='pedal';break;
 case 'movil':shoulder=[4*s,-11];elbow=[10+4*s,-12-7*p];hand=[16+4*s,-14-12*p];gear='none';break;
 }
 return {hip,shoulder,elbow,hand,knee,foot,farFoot,gear};
}
export function drawTraining(g,api,who,ex,x,y,t,sport){
 const q=gymPose(ex.id,t),{hip,shoulder,elbow,hand,knee,foot,gear}=q;
 const fits=api.getOutfits(),sheet=api.getCharacterImage(getSelectedLook(fits,who)?.sheet);
 const [,seam,shirt,highlight,trim]=sport?kits[fits[who].kit]||kits.black:['','#262232','#544c58','#706d83','#e8decd'];
 const pant=sport?'#1d1c26':'#3c3d4a',skin=who==='itza'?'#efb593':'#c89373';
 const shoe=([x,y])=>{
  rect(g,x-2,y-1,7,4,'#141320');rect(g,x-2,y,6,2,'#dedce1');rect(g,x-1,y-1,3,2,'#fff9df');
 };
 const limb=(a,b,color,thick=4)=>{line(g,...a,...b,'#13131d',thick+1.5);line(g,...a,...b,color,thick);ellipse(g,...b,thick/2,thick/2,color);};
 g.save();g.translate(x,y);g.scale(2.4,2.4);g.lineCap='round';g.translate(...hip);
 const dx=hand[0],dy=hand[1],hx=shoulder[0],hy=shoulder[1];
 const other=gymPose(ex.id,['cinta','eliptica','bici','curl','martillo'].includes(ex.id)?t+Math.PI/2.8:t);
 const offset=([x,y])=>[x+3,y-1];
 limb([2,0],offset(other.knee),'#14141d',4);limb(offset(other.knee),offset(q.farFoot||other.foot),'#171720',4);shoe(offset(q.farFoot||other.foot));
 limb(offset(shoulder),offset(other.elbow),shirt,3);limb(offset(other.elbow),offset(other.hand),sport?seam:'#aa7e6a',3);

 if(gear.startsWith('cable')){
  const tx=ex.id==='jalon'?15:ex.id==='remo'?22:27;
  const fixed=[tx,gear==='cableHigh'?-32:gear==='cableLow'?14:-5];
  line(g,...fixed,...hand,'#1c1c29',1.5);ellipse(g,...fixed,2,2,'#b29373');ellipse(g,...fixed,1,1,'#3d4353');
  for(let i=0;i<4;i++)rect(g,tx-3,9+i*2-Math.hypot(dx-tx,dy-fixed[1])*.2,7,1.6,i===0?'#b79962':'#383642');
 }
 limb([0,0],knee,pant,5);limb(knee,foot,pant,4.7);shoe(foot);
 line(g,0,-1,knee[0],knee[1]-1,'#393845',1);line(g,knee[0],knee[1]-1,foot[0],foot[1]-1,'#363643',1);
 limb([0,0],shoulder,shirt,9);
 g.save();g.rotate(Math.atan2(hx,-hy));
 const length=Math.hypot(hx,hy);
 if(!sport&&sheet)g.drawImage(sheet,10,76,13,9,-5,-length,10,length);
 else{
  rect(g,-4,-length,1,length,highlight);rect(g,2,-length,2,length,seam);
  rect(g,-4,-2,9,1,seam);rect(g,1,-2,2,1,trim);
  if(who==='leo'){ellipse(g,2,-8,1.6,1.6,trim);ellipse(g,2,-8,.85,.85,shirt);}
 }
 g.restore();
 const head=()=>{
  if(!sheet)return;
  g.save();g.translate(hx,hy);
  g.rotate(({banca:-1.27,inclinado:-.48,femoral:1.06,prensa:-.32,hip:-.39})[ex.id]||0);
  g.drawImage(sheet,(t%3.8>3.64?32:0),48,32,26,-14,-21,28,23);
  g.restore();
 };
 limb(shoulder,elbow,shirt,4);limb(elbow,hand,sport?shirt:skin,3);
 line(g,hx,hy-1,elbow[0],elbow[1]-1,highlight,.9);ellipse(g,dx,dy,1.95,1.95,skin);
 if(['bar','weight','vertical'].includes(gear)){
  g.save();g.translate(dx,dy);if(gear==='vertical')g.rotate(Math.PI/2);
  const l=gear==='bar'?8:4;
  line(g,-l,0,l,0,'#292834',3);line(g,-l,0,l,0,'#bdc7bc',1);ellipse(g,0,0,1.7,1.6,skin);
  for(const k of [-l,l]){rect(g,k-2,-3,4,7,'#1d1a26');rect(g,k-1,-4,2,9,'#363342');rect(g,k-1,-3,1,6,'#908481');rect(g,k,-1,1,2,'#e7b769');}g.restore();
 }else if(gear==='fixed'){line(g,dx-9,dy,dx+10,dy,'#3c484a',3);line(g,dx-9,dy-1,dx+10,dy-1,'#c9cebc');}
 else if(gear==='belt'){for(let i=0;i<7;i++){const strip=(i*6+t*16)%39;rect(g,strip-18,20-hip[1],3,1,'#899790');}}
 else if(gear==='lever'){
  const anchor=ex.id==='pec'||ex.id==='posterior'?[19,-27]:[21,11];
  line(g,...anchor,dx,dy,'#322633',3);line(g,...anchor,dx,dy,'#bf9365',1);
  ellipse(g,...anchor,2,2,'#53383d');ellipse(g,...anchor,1,1,'#edc481');
  rect(g,dx-1,dy-3,2,7,'#223036');ellipse(g,dx,dy,1.7,1.7,skin);
 }
 else if(gear==='sled'||gear==='roller'){
  line(g,15,12,...foot,'#392f35',4);line(g,15,12,...foot,'#a6947b',1.4);
  if(gear==='sled'){
   g.save();g.translate(...foot);g.rotate(.34);rect(g,1,-6,3,13,'#352f37');rect(g,3,-6,1,12,'#bf8b52');g.restore();
  }else ellipse(g,...foot,3,3,'#608a85');
 }
 else if(gear==='pedal'){
  const [cx,cy]=ex.id==='bici'?[11,19]:[6,18];
  for(const end of [foot,offset(q.farFoot)]){
   line(g,cx,cy,end[0],end[1]+2,'#392c38',2.5);
   line(g,cx,cy,end[0],end[1]+2,'#b99669',1);
   line(g,end[0]-3,end[1]+2,end[0]+3,end[1]+2,'#292332',2);
  }
  ellipse(g,cx,cy,2,2,'#382934');ellipse(g,cx,cy,1,1,'#fab456');
  if(ex.id==='bici'){
   line(g,22,1,dx+1,dy,'#382f38',3);line(g,dx-2,dy,dx+3,dy,'#342e3a',2);
  }else{
   line(g,foot[0]+4,foot[1]+2,dx,dy-4,'#362d33',2);
   line(g,foot[0]+4,foot[1]+2,dx,dy-4,'#cfaf8d',.6);
  }
  ellipse(g,dx,dy,1.8,1.8,skin);
 }
 head();
 g.restore();
}
export function machine(g,api,index,x,y,w,h){if(index>=0)atlas(g,api.assetImage(dir+'machines.png'),index,4,2,x,y,w,h);
 else{
  for(let n=0;n<2;n++){
   const Y=y+h-8-n*15;
   for(const u of [.16,.84])line(g,x+w*u,y+h,x+w*u,Y-4,'#251f2b',4);
   rect(g,x+w*.1,Y,w*.8,4,'#3e3034');rect(g,x+w*.1,Y,w*.8,1,'#b78a62');
   for(let j=0;j<3;j++){
    const X=x+w*(.25+j*.25);
    rect(g,X-6,Y-4,12,2,'#c1ad99');
    for(const s of [-6,6]){ellipse(g,X+s,Y-4,3,5,'#201f2a');ellipse(g,X+s,Y-5,2,3,'#524853');rect(g,X+s-1,Y-6,2,2,'#c59969');}
   }
  }
 }
}
