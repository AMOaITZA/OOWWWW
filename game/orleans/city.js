import {library} from './bookshop.js';
// Coordinates are also used by the illustrated street plan and tram.
export const width=1280,height=900;
export const avenues=[62,350,645,925,1210],streets=[105,305,510,725,850];
export const stops=[
  ['port','Avenida de la Bienvenida',645,850],['quarter','French Quarter',350,510],
  ['food','Mercado de las Flores',645,510],['music','Plaza de los Músicos',925,510],
  ['river','Paseo del Mississippi',1210,725],['fair','Wonderland Fair',350,305],
  ['gym','Together Strength Club',925,305]
].map(([id,name,x,y])=>({id,name,x,y}));
// Keep the market sign between the fountain and the cart, including its tap target.
export const tramSign=stop=>({x:stop.x-(stop.id==='food'?0:37),y:stop.y-15});
export const buildings=[
  [125,478,150,154,4,'Rue des Livres'],[405,469,165,145,1,'Café de las Flores'],
  [710,467,151,140,2,'Jazz & Coffee'],[985,459,163,125,7,'Maison Aubert'],
  [104,680,169,132,2,'Atelier du cuivre'],[425,685,150,149,0,'Hôtel des Glycines'],
  [701,680,154,133,5,'Maison des Beignets'],[985,678,158,134,2,'Maison de la Lune'],
  [970,267,185,151,3,'Together Strength Club'],[700,265,153,132,0,'Passage du Marché'],
  [117,822,153,84,6,'Marché du Port'],[996,815,146,76,6,'Billetterie du fleuve']
].map(([x,y,w,h,art,name])=>({x,y,w,h,art,name}));
// Keep the original walkable blocks. Balconies and roofs project beyond them.
export const elevations=buildings.map(b=>{
 const w=Math.min(218,Math.round(b.w*1.28)),h=b.art===6?123:Math.min(198,Math.round(b.h*1.34));
 return {...b,x:Math.round(b.x+(b.w-w)/2),w,h};
});
export const places=[
 ['wheel','Rueda de la fortuna',135,273],['coaster','Montaña rusa',330,190],['cups','Tazas de porcelana',516,266],
 ['magic','Puntería mágica',260,277],['rings','Lanzamiento de aros',432,277],
 ['stall','Carrito de dulces',600,301],['flowers','Café de las Flores',492,485],['bakery','Maison des Beignets',778,696],
 ['jazz','Jazz & Coffee',786,483],['club','Together Strength Club',1058,286],['band','Escuchar al cuarteto',912,590],
 ['riverbank','Ver pasar el barco',1200,595],['bench','Banco junto al río',1204,785],['fountain','Fuente de las camelias',611,589],
 ['passage','Escalera del patio',113,413],['books','Librería Rue des Livres',201,493],
 ['flowershop','Puesto de flores',670,544]
].map(([id,name,x,y])=>({id,name,x,y}));
export const at=id=>places.find(p=>p.id===id);
// Artwork bounds are separate from the spot on the path where the couple stops.
export const booths=[{id:'magic',x:260,frame:5},{id:'rings',x:432,frame:6}];
const frontage=[
 ['band',850,477,974,542],['stall',549,216,632,263],['flowershop',654,460,721,504],
 ['wheel',59,51,206,235],['coaster',213,25,447,159],['cups',462,174,570,237],
 ['fountain',583,501,638,549],['bench',1184,745,1224,777],['passage',90,362,121,405],
 ...booths.map(({id,x})=>[id,x-33,183,x+33,238])
];
export function streetVenue(x,y){
 const zone=frontage.find(([,l,u,r,b])=>x>=l&&x<=r&&y>=u&&y<=b);
 return zone&&at(zone[0]);
}
const solid=buildings.map(b=>[b.x-5,b.y-b.h*.53,b.x+b.w+5,b.y+3])
 .concat([[487,100,554,138],[195,226,222,242],[65,137,201,233],[228,85,437,154],[466,174,566,230],
  ...booths.map(({x})=>[x-30,206,x+30,238]),[591,533,631,548],[860,515,963,538]]);
export function openGround(x,y){return x>=27&&x<=1224&&y>=52&&y<=872&&!solid.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);}
export function route(from,to){
 const step=8,cols=160,rows=112,total=cols*rows;
 const encode=(x,y)=>y*cols+x,center=k=>({x:(k%cols)*step+4,y:Math.floor(k/cols)*step+4});
 const nearest=p=>{
  const ix=Math.round((p.x-4)/step),iy=Math.round((p.y-4)/step);
  for(let r=0;r<25;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r||ix+i<0||iy+j<0||ix+i>=cols||iy+j>=rows)continue;
   const k=encode(ix+i,iy+j),q=center(k);if(openGround(q.x,q.y))return k;
  }return -1;
 };
 const start=nearest(from),end=nearest(to);if(start<0||end<0)return [];
 const queue=new Int32Array(total),prev=new Int32Array(total);prev.fill(-1);prev[start]=start;queue[0]=start;
 let head=0,tail=1;
 while(head<tail&&prev[end]===-1){
  const k=queue[head++];for(const n of [k-1,k+1,k-cols,k+cols]){
   if(n<0||n>=total||prev[n]!==-1)continue;
   const p=center(n);if(!openGround(p.x,p.y))continue;
   prev[n]=k;queue[tail++]=n;
  }
 }
 if(prev[end]===-1)return [];
 const path=[];for(let k=end;k!==start;k=prev[k])path.push(center(k));
 path.reverse();if(openGround(to.x,to.y))path.push({x:to.x,y:to.y});
 return path.filter((p,i)=>i===0||i===path.length-1||
  (path[i-1].x!==path[i+1].x&&path[i-1].y!==path[i+1].y));
}
export const products=[
 ['cafe','Café au lait',2,'drink'],['chocolate','Chocolate caliente',3,'drink'],['beignets','Beignets',3,'eat'],
 ['galleta','Galleta de mantequilla',1,'eat'],['croissant','Croissant',2,'eat'],['pastel','Pastel de fresa',3,'eat'],
 ['te','Té de jazmín',1,'drink'],['limonada','Limonada',2,'drink'],['helado','Helado de vainilla',2,'eat'],['palomitas','Palomitas',1,'eat']
].map(([id,name,cost,kind])=>({id,name,cost,kind}));
export const menus={flowers:[0,6,3,5],bakery:[2,1,4,3],jazz:[0,5,6,1],stall:[7,8,9]};
export const prizes=[
 ['oso','Oso de peluche','Consigue 5 puntos de puntería'],['conejo','Conejo de peluche','Consigue 12 puntos de puntería'],
 ['jirafa','Jirafa de peluche','Consigue 22 puntos de puntería'],['chinchilla','Chinchilla de peluche','Encesta un aro'],
 ['gato','Gatito de peluche','Suma 5 puntos con los aros'],['rana','Rana de peluche','Suma 9 puntos con los aros'],
 ['globo','Globo de corazón','Viaja en la montaña rusa'],['estrella','Estrella del mirador','Descubre la terraza'],
 ['rueda','Rueda en miniatura','Completa la rueda'],['taza','Taza de porcelana','Sube a las tazas'],
 ['postal','Postal del Mississippi','Contempla el río'],['cajita','Caja de música','Escucha al cuarteto']
];
export const sequence=[
 [8,'Leo','¿Ves esa luz verde? Es el toldo donde se me cayó el azúcar del beignet.'],
 [18,'Itza','Y más allá está la rueda. Desde aquí sí parece que cabe en mi mano.'],
 [30,'Leo','Cuando vuelva a pasar por esa esquina, voy a buscar este balcón.'],
 [42,'Itza','Entonces yo me quedo un ratito aquí, para saludarte desde arriba.'],
 [52,'','Hay lugares que se vuelven especiales por los recuerdos que dejamos en ellos.']
];
export function cityState(raw={}){
 const ids=(list,valid)=>[...new Set((Array.isArray(list)?list:[]).filter(v=>valid.includes(v)))];
 return {...raw,stops:ids(['port',...(Array.isArray(raw.stops)?raw.stops:[])],stops.map(s=>s.id)),
  books:ids(raw.books,library.map(b=>b.id)),prizes:ids(raw.prizes,prizes.map(p=>p[0])),memories:{...raw.memories},scores:{...raw.scores},
  bag:products.reduce((a,p)=>({...a,[p.id]:Math.max(0,Math.floor(Number(raw.bag?.[p.id])||0))}),{}),
  weather:['clear','cloud','rain'].includes(raw.weather)?raw.weather:'clear',routine:Array.isArray(raw.routine)?raw.routine.filter(v=>typeof v==='string').slice(0,32):[]};
}
