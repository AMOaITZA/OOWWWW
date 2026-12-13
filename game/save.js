import {normalizePets} from './pets.js';
const KEY = 'oowwww-game-v1';
const DEFAULT = {position:{x:30,y:25},direction:'down',outfits:{leo:{},itza:{}},visited:[]};
export function loadSave() {
  try {
    const data=JSON.parse(localStorage.getItem(KEY));
    if(!data || typeof data!=='object') return structuredClone(DEFAULT);
    const x=Number(data.position?.x),y=Number(data.position?.y);
    const outfits=data.outfits&&typeof data.outfits==='object'?data.outfits:{leo:{},itza:{}};
    for(const who of ['itza','leo'])if(outfits[who]?.glasses===false)outfits[who].glasses=true;
    if(outfits.itza?.look==='adidas')outfits.itza.look='principal';
    return {position:{x:Number.isFinite(x)?x:30,y:Number.isFinite(y)?y:25},
      direction:['up','down','left','right'].includes(data.direction)?data.direction:'down',
      outfits,
      ...(data.journey&&typeof data.journey==='object'?{journey:Object.fromEntries(
        Object.entries(data.journey).filter(([,value])=>value===true))}:{}),
      visited:Array.isArray(data.visited)?data.visited:[],
      dayNight:data.dayNight&&typeof data.dayNight==='object'?data.dayNight:undefined,
      leoVoice:data.leoVoice&&typeof data.leoVoice==='object'?data.leoVoice:undefined,
      secretQuiz:data.secretQuiz&&typeof data.secretQuiz==='object'?data.secretQuiz:undefined,
      voiceNotes:data.voiceNotes&&typeof data.voiceNotes==='object'?data.voiceNotes:undefined,
      ...(data.metPonyo===true?{metPonyo:true}:{}),
      ...(data.fishing&&typeof data.fishing==='object'?{fishing:data.fishing}:{}),
      ...(data.home&&typeof data.home==='object'?{home:data.home}:{}),
      ...(data.pets&&typeof data.pets==='object'?{pets:normalizePets(data.pets)}:{}),
      ...(data.space&&typeof data.space==='object'?{space:data.space}:{}),
      ...(data.orleans&&typeof data.orleans==='object'?{orleans:data.orleans}:{}),
      ...(data.hike&&typeof data.hike==='object'?{hike:data.hike}:{}),
      ...(data.hawaii&&typeof data.hawaii==='object'?{hawaii:data.hawaii}:{}),
      ...(data.lakeside&&typeof data.lakeside==='object'?{lakeside:data.lakeside}:{}),
      ...(data.cooking&&typeof data.cooking==='object'?{cooking:data.cooking}:{}),
      ...(data.garden&&typeof data.garden==='object'?{garden:data.garden}:{}),
      ...(data.boating&&typeof data.boating==='object'?{boating:data.boating}:{}),
      ...(data.camera&&typeof data.camera==='object'?{camera:data.camera}:{}),
      ...(data.soundEffects&&typeof data.soundEffects==='object'?{soundEffects:data.soundEffects}:{}),
      ...(data.hiddenSecrets&&typeof data.hiddenSecrets==='object'?{hiddenSecrets:data.hiddenSecrets}:{})};
  } catch {return structuredClone(DEFAULT);}
}
export function writeSave(save) {
  try {localStorage.setItem(KEY,JSON.stringify(save));}
  catch(err){console.warn('No se pudo guardar el progreso',err);}
}
