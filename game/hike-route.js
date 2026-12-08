export const HEIGHT=4550,WIDTH=640,CAMP=1480,RIVER=2660,SUMMIT=210,START=4430;
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const trailX=y=>320+96*Math.sin(y/253)+43*Math.sin(y/113+.4);
export function trailRadius(y){
  const shoulder=51+10*Math.sin(y/122);
  const bridge=clamp((Math.abs(y-RIVER)-37)/54,0,1);
  const clearing=Math.exp(-Math.pow((y-CAMP)/94,2));
  return 22+(shoulder-22)*bridge+55*clearing;
}
export function walkingRadius(y){
  return trailRadius(y)-18*clamp((57-Math.abs(y-RIVER))/20,0,1);
}
export function openGround(x,y,stage){
  if(stage==='explore'||stage==='ascent')return true;
  const dx=x-trailX(CAMP),dy=y-CAMP;
  return !(dx>-53&&dx<41&&dy>-48&&dy<-21);
}
export const zones=[
  [3920,'Entrada del bosque'],[3050,'Bosque de los abedules'],[2450,'Puente de la cascada'],
  [1700,'Ladera de los ciervos'],[1180,'Claro de las luciérnagas'],[390,'Último ascenso'],[0,'Cima de los dos']
];
export const zoneAt=y=>zones.find(([edge])=>y>=edge)[1];
export const supplies=[
  ...[4200,3910,3570,3270,2980,2750,2410,2150,1870].map((y,i)=>({id:'w'+i,type:'wood',y,x:trailX(y)+(i%2?32:-31)})),
  ...[3730,2850,2020].map((y,i)=>({id:'p'+i,type:'food',y,x:trailX(y)+36}))
];
export const milestones=['explore','tent','fire','roast','ascent'];
export function resumeHike(saved={}){
  const ids=new Set(supplies.map(p=>p.id));
  const picked=[...new Set((Array.isArray(saved.picked)?saved.picked:[]).filter(id=>ids.has(id)))];
  const stage=milestones.includes(saved.stage)?saved.stage:'explore';
  const y=clamp(Number.isFinite(saved.y)?saved.y:START,stage==='ascent'?SUMMIT:CAMP-58,START);
  const x=clamp(Number.isFinite(saved.x)?saved.x:trailX(y),trailX(y)-walkingRadius(y),trailX(y)+walkingRadius(y));
  return {picked,stage,x,y,shared:!!saved.shared,trips:Math.max(0,Math.floor(Number(saved.trips)||0))};
}
export const story=[
 ['La luz que caminaba entre los árboles','wide'],
 ['Leo: Una noche, el guardabosques contó dos faroles. Solo había llevado uno.','leo'],
 ['Itza: ¿Y el otro?','itza'],
 ['Leo: Esperaba detrás de aquel pino. Cuando él daba un paso… la luz también.','trees'],
 ['Cada rama crujía un poquito más cerca. El guardabosques levantó su linterna.','branches'],
 ['La luz se quedó quieta. Él apagó su farol. ¿Y sabes qué hizo el otro?','embers'],
 ['Itza: ¿Se apagó también?','itza'],
 ['Leo: ¡Estornudó! Era un cervatillo con tres luciérnagas sobre la nariz.','glow'],
 ['Itza: Entonces eran cuatro los que tenían miedo. Pásame otro bombón.','wide']
];
