import {worlds,landmark} from './worlds.js';

// The three rows of each atlas follow the order of the solar chart.
const routes=[
 ['Forja solar','battle','Geoda · Las sombras devoran la luz. Despejen los tres espejos antes de encender el horno.',
  ['Espejo del alba','Espejo del cénit','Espejo del ocaso'],'Encender la forja','El primer rayo atraviesa los tres espejos. Geoda les regala un sol de bolsillo.',
  'En Mercurio, entre dos amaneceres transcurren unos 176 días terrestres. Eso equivale a dos años de Mercurio.',14],
 ['Jardines colgantes','echo','Dalia · Mi jardín perdió la voz. Escuchen cada campana y devuélvanle su canción.',
  ['Campana de rocío','Orquídea de nube','Cáliz de luz'],'Abrir el capullo','El capullo se abre y una nube de polen dorado vuelve a las terrazas.',
  'Venus gira en sentido contrario al de la Tierra. Desde su superficie el Sol saldría por el oeste.',13],
 ['Base Selene','tune','Luni · ¿Me ayudan a llamar a la Tierra? Hay que sincronizar tres repetidores.',
  ['Repetidor de la base','Módulo de enlace','Gran antena'],'Llamar a la Tierra','Entre la estática se oye a Píxel. «¡Los veo junto a la antena! Saluden con las dos manos».',
  'La luz tarda cerca de 1,3 segundos en llegar desde la Luna a la Tierra. Una conversación por radio tiene esa misma demora en cada sentido.',12],
 ['Ciudad de las dunas','battle','Milo · Se apagaron los guardianes. Liberen las puertas de las sombras del cañón.',
  ['Puerta de basalto','Puente de las runas','Guardián de jade'],'Despertar la ciudad','Las estatuas abren los ojos. Milo enciende el camino de vuelta para su gente.',
  'Al atardecer, el polvo fino de Marte dispersa la luz de tal forma que el cielo cercano al Sol puede verse azul.',3],
 ['Puerto del vendaval','battle','Cirro · Las sombras se esconden entre las aspas. Si las vencen, el dirigible podrá salir.',
  ['Muelle del oeste','Aspas de cobre','Turbina mayor'],'Soltar amarras','La tripulación toca la campana y el dirigible se eleva sobre el ojo de la tormenta.',
  'Júpiter gira tan rápido que un día allí dura unas diez horas. Las nubes forman bandas de vientos opuestos.',4],
 ['Acueducto de hielo','tune','Lucero · Atrapen el reflejo de tres trozos del anillo cuando la luz cruce el centro.',
  ['Prisma de escarcha','Prisma de ámbar','Prisma celeste'],'Tender el arco','Un arco de hielo une las islas. Lucero se desliza hasta la otra orilla.',
  'Los anillos de Saturno contienen innumerables fragmentos de hielo. Algunos son granos diminutos y otros tienen el tamaño de una montaña.',5],
 ['Palacio de cristal','circuit','Nimbo · Cada interruptor cambia también a sus vecinos. Enciendan todas las luces para descongelar el palacio.',
  ['Vestíbulo polar','Galería de hielo','Salón de auroras'],'Abrir el palacio','La aurora atraviesa las vidrieras y dibuja un río verde sobre el suelo.',
  'El eje de Urano está tan inclinado que parece rodar de lado alrededor del Sol. Cada estación dura unos 21 años terrestres.',6],
 ['Arrecife de las voces','echo','Marea · Mis pequeñas medusas se perdieron. Repitan sus cantos para reunir el banco.',
  ['Canto del coral','Eco del abismo','Voz de la marea'],'Guiar al banco','Las familias se reúnen bajo los arcos de coral. Sus luces laten al mismo tiempo.',
  'La luna más grande de Neptuno, Tritón, lo orbita en sentido contrario al giro del planeta.',7],
 ['Aldea de la nieve','rescue','Nieve · Mi cría se perdió en la ventisca. Búsquenla junto a las primeras casas y tráiganla al refugio.',
  ['Buscar a Copito','Envolverlo en una manta','Compartir sopa caliente'],'Reunir a la familia','Copito salta a los brazos de Nieve. En la ventana quedan tres huellas y un corazón de vapor.',
  'La zona brillante con forma de corazón de Plutón se llama región de Tombaugh. Parte de ella es una enorme llanura de hielo de nitrógeno.',8],
 ['Invernadero','cultivate','Píxel · Quiero estrenar el huerto orbital. Busca las cápsulas y dale a cada planta lo que necesita.',
  ['Germinar la semilla','Cuidar el brote','Polinizar la flor'],'Recoger la cosecha','¡La primera cosecha de la nave! Las flores se quedan en la cabina durante el viaje.',
  'En órbita, las raíces pueden crecer en sustratos porosos que distribuyen agua y aire sin depender de la gravedad.',13],
 ['Observatorio','echo','Píxel · El telescopio capta pulsos de luz. Los convertí en notas. ¿Pueden reconstruir la señal?',
  ['Esfera armilar','Telescopio','Mesa de cartas'],'Proyectar el cielo','La señal se transforma en una lluvia de estrellas sobre los ventanales del puente.',
  'Un telescopio recoge luz del pasado. Cuando miras la galaxia de Andrómeda la ves como era hace unos dos millones y medio de años.',9],
 ['Sala de máquinas','circuit','Píxel · Hay tres paneles a media potencia. Cada botón cambia su luz y las contiguas. ¡Enciéndanlas todas!',
  ['Batería auxiliar','Núcleo central','Motor de estribor'],'Arrancar el núcleo','Motor a plena potencia. El pulso de los trajes ahora llega más lejos en los combates.',
  'Los radiadores de una nave expulsan calor en forma de radiación infrarroja. En el vacío no hay aire que se lo lleve.',0]
];
export const expeditions=routes.map(([name,kind,intro,steps,finish,ending,fact,icon],i)=>({
 id:worlds[i]?.id||['garden','scope','engine'][i-9],name,kind,intro,steps,finish,ending,fact,icon,
 atlas:'expedition-'+Math.floor(i/3),row:i%3,ship:i>=9,actor:worlds[i]?i+4:14
}));
export const destinations=scene=>expeditions.filter(zone=>zone.ship?scene==='ship':zone.id===scene);
export const taskKey=(zone,n)=>zone.id+'-'+n;
export const solved=(state,zone,n)=>state.tasks.includes(taskKey(zone,n));
export const nextStep=(state,zone)=>zone.steps.findIndex((_,n)=>!solved(state,zone,n));
export function trail(zone,state){
 const point=landmark,done=state.missions.includes(zone.id);
 const positions=zone.id==='scope'?[270,565,1065]:zone.id==='engine'?[367,768,1172]:[360,761,1140];
 return [
  point('return',zone.ship?'Volver a la cabina':'Volver al cohete',68,266,'orbits',12),
  point('brief','Hablar con '+(zone.ship?'Píxel':worlds.find(w=>w.id===zone.id).friend),208,250,zone.ship?'orbits':'beings',zone.actor),
  ...zone.steps.map((label,n)=>({...point('task'+n,label+(solved(state,zone,n)?' ✓':''),positions[n],[291,245,287][n],'treasures',zone.icon),n})),
  point('archive','Leer cápsula de datos',zone.id==='scope'?866:566,239,'orbits',15),
  point('finish',done?'Recordar la misión':zone.finish,1417,257,'treasures',9)
 ];
}
export const crops=[
 ['La semilla está seca. La raíz aún no ha salido.','Una gota de agua','Más polen','Bajar la persiana'],
 ['El brote está pálido y se inclina hacia la ventana.','Encender la lámpara','Cubrirlo de tierra','Añadir polen'],
 ['Las flores ya están abiertas y aquí no hay abejas.','Pasar un pincel entre flores','Apagar la luz','Cortar el tallo']
];
export function toggle(bits,index){
 return bits.map((bit,i)=>Math.abs(i-index)<=1?!bit:bit);
}
export function circuit(n){
 const count=3+n;
 let bits=Array(count).fill(true);
 for(const i of [[0,1],[1,3],[0,2,4]][n])bits=toggle(bits,i);
 return bits;
}
