export const lights=['Normal','Cálida','Violeta','Noche estrellada'];
export const trailNames=['Lavanda','Turquesa','Rosa','Azul','Arcoíris pastel'];
export const colors=['#d7a1ff','#67f9ed','#ff99cb','#77bcff','#ffdf95'];
export const earth={id:'earth',name:'Tierra',orb:3,description:'Volver al puerto de lanzamiento y recuperar nuestra ropa.'};
// Ground coordinates are feet positions. Scenery, walkable footprints and the aerial layer stay independent.
export const worlds=[
 ['mercury','Mercurio',1,'Cumbres de oro','Botas gravitacionales','Equipamiento','Actívalas para saltar más alto y flotar al bajar.','Geoda','Escuchar los cristales','Los cristales le contestan al Sol con un acorde.',[493,265,228,226,352,198,163],[[300,266,51,13,14],[413,224,39,14,14]]],
 ['venus','Venus',2,'El jardín de las nubes','Flor de Venus','Decoraciones','Sus pétalos dan luz de noche en nuestra casita.','Dalia','Abrir el jardín','Mira, las flores se abren al ritmo de nuestra respiración.',[269,211,457,267,185,273,395],[[365,240,45,15,13],[485,205,44,13,15]]],
 ['moon','La Luna',4,'Nuestro primer paso','Lámpara lunar','Decoraciones','Una luna pequeña para la mesa de casa.','Luni','Plantar bandera I + L','Leo · Si miras bien, allá abajo está nuestra casa.',[478,213,300,272,184,215,362],[[366,235,44,14,12]]],
 ['mars','Marte',5,'El valle de Cosmi','Poderes cósmicos de Itza','Descubrimientos','Vuela con Leo. F activa el vuelo, R sube y C baja.','Milo','Leer las runas','Milo · Sigue las lucecitas violetas hasta la cueva del este.',[495,209,262,232,160,272,367],[[332,274,47,15,13],[419,219,36,13,14]]],
 ['jupiter','Júpiter',6,'El balcón de las tormentas','Lanzador de burbujas cósmicas','Accesorios','Enciende los cristales del cielo con burbujas de colores.','Cirro','Mirar la Gran Mancha Roja','Itza · Parece una flor que da vueltas en las nubes.',[378,274,177,219,510,205,244],[[293,223,43,16,12],[473,276,45,15,14]]],
 ['saturn','Saturno',7,'El paseo de los anillos','Miniatura de Saturno','Decoraciones','Sus anillos se mecen sobre nuestra repisa.','Lucero','Pasear junto a los anillos','Leo · Me quedaría aquí hasta ver pasar cada pedacito de hielo.',[521,258,357,210,211,238,443],[[303,270,42,14,14]]],
 ['uranus','Urano',8,'Corrientes de aurora','Cristal de aurora','Cristales','Cambia el color de la estela en Tesoros.','Nimbo','Seguir la corriente','La corriente de luz nos lleva al este.',[210,210,396,284,253,247,485],[[330,210,40,13,15],[464,278,36,11,14]]],
 ['neptune','Neptuno',9,'El océano de estrellas','Linterna de estrellas','Accesorios','Proyecta constelaciones aquí y en la habitación.','Marea','Llamar a las medusas','Itza · ¡Vinieron a vernos! Cada una trae su propia constelación.',[348,203,501,244,255,282,195],[[394,267,49,14,13],[220,209,36,12,15]]],
 ['pluto','Plutón',10,'El corazón de un planeta enano','Corazón de Plutón','Recuerdos','Guarda en casa un pedacito del cielo más lejano.','Nieve','Mirar las estrellas','Leo · Desde aquí el Sol parece otra estrella. Yo sabría encontrar la nuestra.',[462,264,231,268,319,201,497],[[385,236,42,14,14],[169,202,33,10,12]]]
].map(([id,name,orb,description,item,category,use,friend,action,line,coords,blocks],i)=>({id,name,orb,description,item,category,use,friend,action,line,coords,blocks,i}));
export const lookup=id=>worlds.find(w=>w.id===id);
export function remember(list,item){if(!list.includes(item))list.push(item);}
export function restore(raw={}){
 const state={...raw};
 for(const key of ['visits','items','friends','secrets','memories','charts','lit','films','sights','hidden','tasks','missions','logs']){
  state[key]=Array.isArray(raw[key])?[...new Set(raw[key].filter(x=>typeof x==='string'))]:[];
 }
 if(!['station','ship','temple'].includes(state.scene)&&!lookup(state.scene))state.scene='station';
 if(!lookup(state.orbit))state.orbit='earth';
 if(!lights[state.light])state.light=0;
 if(!trailNames[state.color])state.color=0;
 return state;
}
export function landmark(id,name,x,y,icon=null,index=0){return {id,name,x,y,icon,index};}
export function itinerary(place,state){
 const point=landmark;
 if(place==='station')return [
  point('suit',state.suited?'Guardar trajes':'Probar trajes',135,236,'orbits',15),
  point('guide','Saludar a Píxel',227,219,'orbits',14),point('launch','Despegar',446,215,'orbits',12)
 ];
 if(place==='ship')return [
  point('map','Sistema solar',300,212,'orbits',15),point('rest','Descansar',81,226),
  point('window','Ver por la ventana',205,211),point('bag','Vitrina',511,227,'treasures',15),
  point('light','Iluminación',400,221),...(lookup(state.orbit)?[point('exit','Bajar a '+lookup(state.orbit).name,300,295)]:[])
 ];
 if(place==='temple')return [point('cosmi','Acercarse a Cosmi',300,211,'beings',1),point('leave','Volver al valle',300,295)];
 const w=lookup(place);
 if(!w)return [];
 const [x,y,a,b,c,d,e]=w.coords;
 const list=[point('board','Volver al cohete',79,255,'orbits',12),
  point('friend','Saludar a '+w.friend,a,b,'beings',w.i+4),
  point('sight',place==='moon'&&state.flag?'Contemplar la Tierra':w.action,c,d),
  point('secret','Isla suspendida',e,160,'treasures',9)];
 if(place!=='mars')list.push(point('item',w.item,x,y,'treasures',w.i));
 else list.push(point('cave','Cueva luminosa',x,y,'orbits',11));
 return list;
}
