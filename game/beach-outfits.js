import manifest from './data/assets.json' with {type:'json'};
import {getHairColor,hairVariant} from './hair.js';

export const beachSheets=manifest.travel.beachSheets;
export const beachDance={look:'playa',url:manifest.travel.beachDance,rows:{leo:0,itza:1}};
export function beachActor(who,outfits,assetImage){
  const image=assetImage?.(beachSheets[who]);
  return who==='itza'?hairVariant(image,'walk-principal',getHairColor(outfits)):image;
}
