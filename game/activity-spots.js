// The garden grows beside the house, on the same village terrain.
export const GARDEN_SPOT=Object.freeze({id:'huerto',name:'Nuestro jardín',kind:'garden',
  tile:[44,51],arrival:[43,54]});
export const GARDEN_EXTERIOR=Object.freeze({x:672,y:778,width:96,height:58});
export function gardenAt(x,y){
  const bed=GARDEN_EXTERIOR;
  return x>=bed.x&&x<bed.x+bed.width&&y>=bed.y&&y<bed.y+bed.height;
}
export const gardenObstacles=()=>Array.from({length:12},(_,i)=>[42+i%6,50+Math.floor(i/6)]);
