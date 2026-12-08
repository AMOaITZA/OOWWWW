export const pets=Object.freeze({
  giraffe:{name:'Jirafa arcoíris',home:'huerto',origin:'hawai',art:'/assets/game/travel/giraffe.png',
    activity:'rainbow-flight',interactions:['pet','feed']}
});
export function normalizePets(saved){
  const out={};
  for(const id of Object.keys(pets)){
    if(!saved?.[id])continue;
    const record=saved[id],best=Number.isInteger(record.best)?Math.min(20,Math.max(0,record.best)):0;
    out[id]={best,unlocked:record.unlocked===true||best===20};
  }
  return out;
}
export function recordFlight(save,score){
  const collection=normalizePets(save.pets),old=collection.giraffe||{best:0,unlocked:false};
  if(!Number.isInteger(score)||score<1||score>20||score<=old.best)return false;
  collection.giraffe={best:score,unlocked:old.unlocked||score===20};save.pets=collection;return true;
}
