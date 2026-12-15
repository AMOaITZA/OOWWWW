import {uniform} from './orleans/sportswear.js';
import {beachSheets,beachDance} from './beach-outfits.js';
import manifest from './data/assets.json';
import {CHARACTERS,equipmentUrls,getLookOptions} from './wardrobe.js';
import {loadWeddingImages,loadVillageCastle,weddingImage} from './wedding-assets.js';
import {getHairColor,hairVariant} from './hair.js';
import {WIDTH,HEIGHT,TILE} from './world.js';

// Vite resolves this inventory at build time. Missing optional outfits never
// produce HTTP requests, including when recovering an older saved selection.
const installedSheets=new Set(Object.keys(import.meta.glob('/assets/game/characters/**/*.png')));
const cache=new Map(),ready=new Map();
function load(url,{sheet=false,ground=false}={}){
  if(!url)return Promise.resolve(null);
  if(sheet&&!url.startsWith('wedding:')&&!installedSheets.has(url))return Promise.resolve(null);
  if(url.startsWith('wedding:')){
    const key=url.slice(8),file=manifest.wedding.characters[key];
    return file?load(file).then(image=>image||loadWeddingImages().then(()=>weddingImage(key))):loadWeddingImages().then(()=>weddingImage(key));
  }
  if(cache.has(url))return cache.get(url);
  const task=new Promise(resolve=>{
    const image=new Image();image.decoding='async';
    image.onload=()=>{
      if(sheet&&(image.naturalWidth!==192||image.naturalHeight!==144)){
        console.warn('[OOWWWW] Hoja inválida:',url,'se requieren 192×144');
        resolve(null);return;
      }
      if(ground&&(image.naturalWidth!==WIDTH*TILE||image.naturalHeight!==HEIGHT*TILE)){
        console.warn('[OOWWWW] Suelo inválido:',url,'se requieren '+WIDTH*TILE+'×'+HEIGHT*TILE);
        resolve(null);return;
      }
      resolve(image);
    };
    image.onerror=()=>resolve(null);
    image.src=url;
  });
  cache.set(url,task);
  task.then(image=>{if(image)ready.set(url,image);});
  return task;
}
export function assetImage(url){
  if(url?.startsWith('wedding:')){
    const key=url.slice(8);
    return weddingImage(key)||ready.get(manifest.wedding.characters[key])||null;
  }
  return ready.get(url)||null;
}
export function outfitImage(url,outfits){
  const image=assetImage(url);
  for(const who of CHARACTERS){
    const look=manifest.characters[who].looks.find(option=>option.sheet===url);
    if(!look)continue;
    const profile='walk-'+look.id;
    const actor=who==='itza'?hairVariant(image,profile,getHairColor(outfits)):image;
    return ['adidas','hombros'].includes(look.id)?uniform(actor,who,outfits?.[who]?.kit):actor;
  }
  return image;
}
export const hasAsset=url=>Boolean(assetImage(url));
const values=Object.values;
const {home,cooking,boating,garden,travel,coast}=manifest;
const seatedPoses=[home.seatedBodies,home.seatedCrossed,home.streetwearDining,home.streetwearTV];
const sceneFiles={
  space:['orbits','treasures','beings','station','ship','night','clouds','pilots','rest','orbitals'].map(name=>'/assets/game/space/'+name+'.webp'),
  orleans:[...['midway','corners','carriages','keepsakes','band','bistro','bouquet'].map(name=>'/assets/game/orleans/'+name+'.webp'),'/assets/game/characters/itza/hombros.png','/assets/game/characters/leo/adidas.png',...['facades','facades-market','pavement','street-atlas','rooms','rooftops','attractions','ride-vehicles','souvenirs','people','patisserie','machines'].map(name=>'/assets/game/orleans/'+name+'.png'),...seatedPoses,...['roble','cerezo','jacaranda'].map(tree=>'/assets/game/trees/'+tree+'.png')],
  pesca:[...values(manifest.fishing),...values(manifest.fishingScene)],
  casita:['/assets/game/space/treasures.webp','/assets/game/orleans/souvenirs.png',...values(home),cooking.foods,garden.flowers],
  cocina:values(cooking),
  huerto:[...values(garden),travel.giraffe,manifest.objects['tree-roble']],
  barca:[...values(boating),...seatedPoses],
  hiking:['/assets/game/hiking/understory.png','/assets/game/hiking/valley.png','/assets/game/hiking/pines.png','/assets/game/coast/ground.png',...['tree-roble','tree-abedul','tree-jacaranda','rock'].map(key=>manifest.objects[key]),...seatedPoses],
  cala:['/assets/game/reef/grotto.png','/assets/game/coast/ground.png',coast.harbor,manifest.objects.tree],
  hawai:['/assets/game/rainbow/sky-atlas.png',travel.hawaii,travel.giraffe,...values(beachSheets),beachDance.url],
  mirador:[travel.lakeside,coast.view,...seatedPoses]
};
export function prepareVillageAssets(){
  const urls=[...values(manifest.objects),...values(manifest.ambient),...values(manifest.architecture),
    ...values(manifest.moments),...values(manifest.secrets),coast.harbor,garden.exterior,garden.flowers];
  return Promise.all([load(manifest.world.ground,{ground:true}),loadVillageCastle(),...urls.map(url=>load(url))]);
}
const scenes=new Map();
export function prepareSceneAssets(id){
  if(!scenes.has(id)){
    const task=id==='boda'?Promise.all([loadWeddingImages(),
      ...['terrace.webp','ballroom.webp','parquet.webp','props.png'].map(name=>load('/assets/game/wedding/'+name))]):id==='armario'?prepareLooks():
      sceneFiles[id]?Promise.all(sceneFiles[id].map(url=>load(url))):null;
    if(task)scenes.set(id,task);
  }
  return scenes.get(id);
}
export async function prepareWorldAssets(){
  await Promise.all([prepareVillageAssets(),...Object.keys(sceneFiles).map(prepareSceneAssets),
    prepareSceneAssets('boda'),prepareSceneAssets('armario'),...values(manifest.dance).map(url=>load(url)),
    ...values(manifest.seated).flatMap(looks=>values(looks).map(url=>load(url)))]);
}
export function groundImage(){return assetImage(manifest.world.ground);}
export function ambientImage(kind){return assetImage(manifest.ambient?.[kind]);}
export function objectImage(kind){return assetImage(manifest.objects[kind]);}
export function momentImage(kind){return assetImage(manifest.moments?.[kind]);}
export function seatedImage(who,look,outfits){
  const image=assetImage(manifest.seated?.[who]?.[look]);
  const profile='seat-'+look;
  return who==='itza'?hairVariant(image,profile,getHairColor(outfits)):image;
}
export function weddingCharacterImage(key,outfits){
  const image=weddingImage(key);
  if(key==='leo-walk')return image;
  if(key==='itza-walk')return hairVariant(image,'walk-boda',getHairColor(outfits));
  const profile=key==='wedding-bench'?'wedding-bench-v2':key;
  return ['idle','vows','kiss','hug','celebrate','wedding-bench','wedding-bench-v2'].includes(key)
    ?hairVariant(image,profile,getHairColor(outfits)):image;
}
export function placeImage(id){return assetImage(manifest.architecture?.[id]);}
export async function prepareOutfit(outfits){
  // Always keep a real original sheet ready when a saved optional look is absent.
  const urls=new Set([...equipmentUrls(outfits),...CHARACTERS.map(who=>getLookOptions(who)[0]?.sheet)]);
  const seats=CHARACTERS.flatMap(who=>[manifest.seated[who][outfits?.[who]?.look],manifest.seated[who].principal]);
  await Promise.all([...urls].map(url=>load(url,{sheet:true})).concat(seats.map(url=>load(url)),load(manifest.appearance.itzaPortrait)));
}
export async function prepareLooks(){
  const sheets=CHARACTERS.flatMap(who=>getLookOptions(who).map(look=>load(look.sheet,{sheet:true})));
  await Promise.all([...sheets,load(manifest.appearance.itzaPortrait)]);
}
