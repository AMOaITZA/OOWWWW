// Times in seconds. Each dance ends on the last bar of its own score.
export const rhythms={arrival:.8,vows:.8,kiss:.8,hug:.75,cake:.75,waltz:.6,drums:.5,party:.4,end:.8};
export const dances=[
 {id:'cake',name:'El pastel',beats:8},
 {id:'waltz',name:'El primer vals',beats:48},
 {id:'drums',name:'Batucada',beats:32},
 {id:'party',name:'¡Fiesta loca!',beats:40}
];
const lengths=[10,12,8,6,0,15];
for(const dance of dances){
 dance.start=lengths[4];
 lengths[4]+=dance.beats*rhythms[dance.id];
}
export const chapterSeconds=lengths;
export const seconds=lengths.reduce((a,b)=>a+b,0);
export function shotAt(chapter,time){
 const cue=chapter===4?dances.findLast(d=>d.start<=time):null;
 const id=cue?.id??['arrival','vows','kiss','hug','cake','end'][chapter];
 const local=Math.max(0,time-(cue?.start??0));
 return {id,time:local,beat:local/rhythms[id],elapsed:lengths.slice(0,chapter).reduce((a,b)=>a+b,0)+time};
}
export const cues={
 arrival:[[0,'Leo · ¿Listos?'],[3.2,'Itza · Los dos sí. El de los anillos tiene prisa.'],[7.7,'Leo · Está bien, tú primero.']],
 vows:[[0,'Itza · Prometo guardarte el primer baile…'],[3.5,'Itza · …y el último pedacito de pastel.'],[6.3,'Leo · Yo prometo seguir sacándote a bailar.'],[9.3,'¿Quieren caminar juntos el resto de sus días?']],
 kiss:[[0,'Leo · Sí, quiero.'],[1.9,'Itza · Sí, quiero.'],[4.25,'¡Ya están casados!']],
 hug:[[0,'Leo · Hola, esposa mía.'],[2.8,'Itza · Hola, esposo. ¿Vamos por ese pastel?']],
 cake:[[0,'Itza · Dije el último pedacito, Leo.'],[3,'Leo · Este es el primero.']],
 waltz:[[0,'Leo · Un, dos, tres…'],[3.6,'Itza · Mírame a mí, no a tus pies.'],[7,''],[14.4,'Leo · ¿Una vuelta?'],[17.5,'Itza · Dos.'],[20,'']],
 drums:[[0,'¡Que entren los tambores!'],[3,'Toca la pista para acompañar el ritmo.'],[6,''],[7.8,'Itza · A ver si puedes seguirme.'],[10.7,'']],
 party:[[0,'Leo · ¡Ahora me toca a mí!'],[2.8,''],[8,'Itza · ¡La última!'],[10.5,'Leo · Eso dijiste hace tres canciones.'],[13.6,'']],
 end:[[0,'Leo · Ya no siento los pies.'],[3.7,'Itza · ¿Y si nos quedamos aquí?'],[7.7,'Leo · Me parece un buen lugar para empezar.'],[12,'Itza · Menos mal que guardé pastel.']]
};
export const lineAt=shot=>cues[shot.id].findLast(([at])=>at<=shot.time)?.[1]??'';
function ease(value){
 const v=Math.max(0,Math.min(1,value));
 return v*v*(3-2*v);
}
export const progress=(t,a,b)=>ease((t-a)/(b-a));
