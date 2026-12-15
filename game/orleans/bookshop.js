// The four excerpts retain the wording of the Spanish editions linked below.
export const library=[
 {id:'extranjero',title:'El extranjero',author:'Albert Camus',ink:'#813e32',cloth:'#bb5438',
  quote:'Mamá se ha muerto hoy. O puede que ayer, no lo sé.',
  source:'https://www.penguinlibros.com/es/literatura-contemporanea/410128-libro-el-extranjero-edicion-especial-9788466388153/fragmento'},
 {id:'metamorfosis',title:'La metamorfosis',author:'Franz Kafka',ink:'#183b3d',cloth:'#27625a',
  quote:'Al despertar Gregorio Samsa una mañana, tras un sueño intranquilo, se encontró en su cama convertido en un monstruoso insecto.',
  source:'https://www.alianzaeditorial.es/libro/bibliotecas-de-autor/la-metamorfosis-franz-kafka-9788420651361/'},
 {id:'campana',title:'La campana de cristal',author:'Sylvia Plath',ink:'#4b2844',cloth:'#80476e',
  quote:'Vi mi vida extendiendo sus ramas frente a mí como la higuera verde del cuento.',
  source:'https://www.uma.es/facultad-de-ciencias/navegador_de_ficheros/Decanato/descargar/Curso_22-23/D%C3%ADa_del_Libro/Dia%20de%20libro%20Ed.%202023.pdf#page=19'},
 {id:'gatos',title:'Si los gatos desaparecieran del mundo',author:'Genki Kawamura',ink:'#212d50',cloth:'#394c7e',
  quote:'Si los gatos desaparecieran del mundo, ¿cómo cambiarían el mundo y mi vida?',
  source:'https://www.alianzaeditorial.es/primer_capitulo/si-los-gatos-desaparecieran-del-mundo.pdf'}
];
export const bookPrice=2;
export function buyBook(shelf,wallet,id){
 if(!library.some(b=>b.id===id)||shelf.includes(id)||wallet.shells<bookPrice)return false;
 wallet.shells-=bookPrice;shelf.push(id);return true;
}

// Gold stamping at 36 × 46 px. The titles remain readable text at every size.
function cover(book){
 const c=document.createElement('canvas');c.width=36;c.height=46;
 c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d'),gold='#f5c46e',ivory='#fff1bd';
 const box=(x,y,w,h,col=gold)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const disc=(x,y,r,col)=>{for(let j=-r;j<=r;j++){
  const d=Math.round(Math.sqrt(r*r-j*j));box(x-d,y+j,d*2+1,1,col);
 }};
 box(0,1,36,45,'#271729');box(1,1,34,44,book.ink);box(2,43,32,2,ivory);
 box(2,0,33,43,book.cloth);box(3,0,2,43,book.ink);box(1,0,1,43,gold);
 for(const s of [7,32])box(s,3,1,37);
 for(const y of [3,39]){
  box(7,y,26,1);box(0,y,5,1);
  for(const x of [9,29])box(x,y===3?5:36,2,2,ivory);
 }
 if(book.id==='extranjero'){
  disc(20,17,6,gold);disc(20,17,4,ivory);
  for(let i=0;i<5;i++)for(let j=0;j<21;j++)box(10+j,24+2*i+Math.sin(j*.6+i),1,1,i%2?book.ink:gold);
 }else if(book.id==='metamorfosis'){
  disc(20,16,3,ivory);disc(20,23,5,gold);box(20,19,1,10,book.ink);
  for(const d of [-1,1])for(let i=0;i<5;i++){
   box(20+d*(i+2),15-i,1,1);
   box(20+d*(4+i),21-i,1,1);box(20+d*(4+i),23+i*.3,1,1);
   box(20+d*(4+i),26+i*1.4,1,2);
  }
 }else if(book.id==='campana'){
  disc(20,16,8,'#c2849c');box(12,16,17,14,'#c2849c');box(10,30,21,2,ivory);
  box(14,15,1,9,ivory);box(16,12,1,3,ivory);box(20,18,1,12,book.ink);
  for(const [x,y] of [[17,21],[22,23],[18,25],[20,17]])disc(x,y,2,gold);
 }else{
  disc(22,14,6,ivory);disc(19,12,5,book.cloth);
  disc(19,24,4,book.ink);disc(19,30,4,book.ink);box(15,19,2,5,book.ink);box(21,19,2,5,book.ink);
  box(17,24,1,1,gold);box(21,24,1,1,gold);
  box(22,31,6,2,book.ink);box(26,28,2,4,book.ink);box(11,34,18,1);
 }
 return c;
}
export function bookshop(panel,choices,owned,balance,purchase,collection=false){
 const books=library.filter(b=>!collection||owned.includes(b.id));
 panel.dataset.books='';choices.replaceChildren();
 const rack=document.createElement('div'),page=document.createElement('article');
 rack.className='book-rack';page.className='open-book';
 page.setAttribute('aria-live','polite');choices.append(rack,page);
 function read(book,newCopy=false){
  for(const b of rack.children)b.setAttribute('aria-pressed',String(b.dataset.id===book.id));
  page.replaceChildren();
  const put=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;page.append(e);return e;};
  put('h4',book.title);put('cite',book.author);
  put('blockquote','«'+book.quote+'»');
  if(owned.includes(book.id)){
   put('small',newCopy?'Guardado en Mis libros  ·  '+balance()+' conchitas':'En Mis libros');
  }else{
   const b=put('button','Comprar · '+bookPrice+' conchitas');b.type='button';
   b.disabled=balance()<bookPrice;
   b.onclick=()=>{const ok=purchase(book.id);read(book,ok);};
   put('small',b.disabled?'Conchitas insuficientes':'Tienes '+balance()+' conchitas');
  }
  page.getAnimations().forEach(a=>a.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   page.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210});
  }
 }
 for(const book of books){
  const b=document.createElement('button');b.type='button';b.dataset.id=book.id;
  b.append(cover(book),document.createTextNode(book.title));b.onclick=()=>read(book);rack.append(b);
 }
 if(books.length)read(books[0]);
}
