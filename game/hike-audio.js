// Short envelopes and one filtered noise bed share the saved effects volume.
export function createTrailAudio(settings){
  let ac,master,wind,noise,last=0;
  function unlock(){
    if(settings()?.enabled===false)return;
    try{
      if(!ac){
        ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
        const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);
        let v=0;for(let i=0;i<data.length;i++){v=(v+.08*(Math.random()-.5))*.97;data[i]=v;}
        noise=ac.createBufferSource();noise.buffer=buf;noise.loop=true;wind=ac.createBiquadFilter();wind.type='lowpass';
        noise.connect(wind);wind.connect(master);noise.start();
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{});
    }catch{}
  }
  function note(from,to,duration,gain=.12,type='sine',delay=0){
    if(!ac||ac.state!=='running')return;
    const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(gain,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function update(place,night,time,muted=false){
    if(!ac)return;
    master.gain.setTargetAtTime(muted||settings()?.enabled===false?0:(settings()?.volume??.35)*.48,ac.currentTime,.2);
    wind.frequency.setTargetAtTime(place==='beach'?720+Math.sin(time*.7)*280:place==='river'?1950:place==='fire'?820:540,ac.currentTime,.6);
    if(muted||time<last)return;
    last=time+(place==='fire'?1.2:3.8)+Math.random()*1.4;
    if(place==='beach')return;
    if(place==='story'){
      const step=Math.floor(time/4)%5;
      if(step===2)return;
      if(step===4){note(410,306,.43,.045);note(380,298,.5,.038,'sine',.5);}
      else{const pitch=[196,220,246,185][step];note(pitch,pitch,1.7,.048);note(pitch*1.5,pitch*1.5,.8,.027,'sine',.44);}
      return;
    }
    if(place==='fire'){note(165,45,.09,.13,'triangle');if(Math.random()<.4)note(310,304,.7,.035);}
    else if(place==='summit'){note(392,392,1.3,.06);note(494,494,1.1,.04,'sine',.34);}
    else if(night){note(440,322,.31,.08);note(410,292,.4,.065,'sine',.42);}
    else{note(1850,2480,.15,.075);note(2540,1710,.18,.06,'sine',.17);}
  }
  return {unlock,update,gull(){note(1320,760,.32,.11,'triangle');note(1180,700,.25,.085,'triangle',.33);},
    stop(){if(!ac)return;noise?.stop();ac.close().catch(()=>{});ac=null;}};
}
