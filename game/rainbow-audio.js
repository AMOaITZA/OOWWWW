// A celesta made of two sine partials. The short cues follow the game's effects volume.
export function flightAudio(api){
  let context,bus;
  const tunes={lift:[523,659,784,1047],flap:[587],gate:[784,988],wind:[392,494,587],land:[659,523],win:[523,659,784,988,1047,1319]};
  function play(cue){
    const settings=api.save.soundEffects;
    if(settings?.enabled===false||settings?.volume===0||document.hidden)return;
    if(cue==='wind'&&api.music?.getState?.().playing)return;
    try{
      context??=new AudioContext();if(context.state==='suspended')context.resume().catch(()=>{});
      if(!bus){bus=context.createGain();bus.connect(context.destination);}
      bus.gain.value=(settings?.volume??.35)*.38;
      const length=cue==='flap'?.14:cue==='wind'?.7:.38,volume=cue==='flap'?.065:cue==='wind'?.045:.14;
      tunes[cue].forEach((pitch,i)=>{
        const at=context.currentTime+i*(cue==='win'?.18:.11);
        for(const [ratio,level] of [[1,volume],[2.01,volume*.17]]){
          const osc=context.createOscillator(),env=context.createGain();
          osc.frequency.value=pitch*ratio;env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(level,at+.018);env.gain.exponentialRampToValueAtTime(.0001,at+length);
          osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02);osc.onended=()=>{osc.disconnect();env.disconnect();};
        }
      });
    }catch{/* Muted browsers can play the entire adventure. */}
  }
  return {play,mute(){if(bus)bus.gain.value=0;},dispose(){context?.close().catch(()=>{});}};
}
