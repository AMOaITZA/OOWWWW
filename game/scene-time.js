import {lightingLabels} from './day-night.js';
// Destinations share the village clock, including the automatic five-minute cycle.
export function mountSceneTime(parent,lighting,surface=parent){
  if(!lighting)return ()=>{};
  const select=document.createElement('select');
  select.className='scene-time';select.setAttribute('aria-label','Horario del lugar');
  for(const [value,label] of Object.entries(lightingLabels)){
    select.add(new Option('Hora · '+label,value));
  }
  function sync(){
    const {mode,phase}=lighting.sample();
    if(select.value!==mode)select.value=mode;
    if(surface.dataset.scenePhase!==phase)surface.dataset.scenePhase=phase;
  }
  select.addEventListener('change',()=>{lighting.setMode(select.value);sync();});
  parent.append(select);sync();
  const timer=setInterval(sync,1000);
  return ()=>{clearInterval(timer);select.remove();delete surface.dataset.scenePhase;};
}
