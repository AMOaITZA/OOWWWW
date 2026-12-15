import {TAU,clamp} from './paint.js';

// "Faroles del mercado" · 12 bars in F, 75 bpm. Offbeats fall on the
// last eighth of a triplet. Stage cues and the audio share this score.
export const beatSeconds=60/75;
const changes=[
 // bass line          piano voicing
 [[41,45,48,49],[57,60,64,67]], // Fmaj9
 [[50,48,45,39],[54,60,63,69]], // D7b9
 [[43,46,50,49],[53,57,58,62]], // Gm9
 [[48,43,46,44],[52,58,62,69]], // C13
 [[45,48,52,51],[55,59,60,64]], // Am9
 [[50,45,48,44],[54,60,64,71]], // D13
 [[43,50,53,52],[53,57,58,62]], // Gm9
 [[48,46,43,42],[52,58,62,69]], // C13
 [[41,45,48,47],[57,60,64,67]], // Fmaj9
 [[46,50,53,51],[57,60,62,65]], // Bbmaj9
 [[43,50,48,42],[53,57,58,62]], // Gm9 → C7
 [[41,48,45,40],[57,60,62,67]]  // F6/9
];
export const jazzLength=changes.length*4*beatSeconds;
const swing=2/3;
const phrases=[
 // Saxophone calls, muted brass answers, then the singer takes the bridge.
 [0,0,69,1.55],[0,1+swing,72,.36],[0,2,76,.9],[0,3,74,.46],[0,3+swing,72,.36],
 [0,4,69,1.8],[1,5+swing,66,.4],[1,6,69,.86],[1,7,72,.64],
 [0,8,70,1.5],[0,9+swing,69,.35],[0,10,67,1.1],[0,11+swing,65,.35],
 [0,12,64,1.65],[1,13+swing,67,.43],[1,14,70,.59],[1,14+swing,69,1.17],
 [3,16,67,1.58],[3,17+swing,69,.37],[3,18,72,1.37],[3,19+swing,71,.36],
 [3,20,69,1.9],[0,21+swing,66,.32],[0,22,64,.72],[0,23,62,.59],
 [3,24,65,1.46],[3,25+swing,67,.31],[3,26,69,.88],[3,27,70,.83],
 [3,28,67,2.24],[1,29+swing,70,.31],[1,30,74,.82],[1,31,76,.67],
 [0,32,77,1.58],[0,33+swing,76,.37],[0,34,72,1.46],[0,35+swing,69,.32],
 [1,36,74,1.3],[1,37+swing,72,.37],[1,38,69,1.32],[1,39+swing,65,.38],
 [0,40,67,.89],[0,41,69,.53],[0,41+swing,70,.36],[0,42,72,1.24],[0,43+swing,67,.4],
 [0,44,69,2.95],[1,44,72,2.45],[3,44,65,3.2]
];
export function phrasing(player,time){
 const beat=(time%jazzLength)/beatSeconds;
 if(player===2)return Math.exp(-(beat%1)*6);
 let level=0;
 for(const [soloist,at,,duration] of phrases)if(soloist===player){
  level=Math.max(level,Math.min((beat-at+.22)/.36,(at+duration-beat+.2)/.45));
 }
 return clamp(level,0,1);
}

export function combo(ctx,output){
 const bus=ctx.createGain();bus.connect(output);
 // Phase-coherent harmonics avoid the harsh edge of a raw sawtooth.
 const waves=[
  [1,.36,.27,.13,.08,.045,.04,.02],[1,.54,.3,.2,.087,.05,.025],
  [1,.43,.17,.075,.02],[1,.21,.06,.12,.08,.018],[1,.28,.11,.044]
 ].map(partials=>ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.from([0,...partials])));
 const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.43),ctx.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function brush(at,accent){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=accent?2900:5200;filter.Q.value=.74;
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(accent?.028:.018,at+(accent?.05:.009));
  env.gain.exponentialRampToValueAtTime(.0001,at+(accent?.39:.16));
  src.connect(filter).connect(env).connect(bus);src.start(at);
 }
 function tone(instrument,pitch,at,length,volume){
  const voice=ctx.createOscillator(),env=ctx.createGain(),lead=instrument!==2&&instrument!==4;
  const hz=440*2**((pitch-69)/12);
  voice.setPeriodicWave(waves[instrument]);
  voice.frequency.setValueAtTime(hz*(lead?.985:1.004),at);
  voice.frequency.exponentialRampToValueAtTime(hz,at+(lead?.092:.031));
  const gain=env.gain;
  gain.setValueAtTime(0,at);
  gain.linearRampToValueAtTime(volume,at+(lead?.068:.012));
  if(lead){
   const vibrato=ctx.createOscillator(),depth=ctx.createGain();
   vibrato.frequency.value=4.8+instrument*.23;
   depth.gain.setValueAtTime(0,at);
   depth.gain.linearRampToValueAtTime(instrument===3?15:9,at+.48);
   vibrato.connect(depth).connect(voice.detune);vibrato.start(at);vibrato.stop(at+length+.14);
   gain.linearRampToValueAtTime(volume*.76,at+length*.78);
  }
  gain.exponentialRampToValueAtTime(.0001,at+length+.12);
  voice.connect(env).connect(bus);voice.start(at);voice.stop(at+length+.14);
 }
 function play(n,at){
  const bar=Math.floor(n/4),slot=n%4;
  const [bass,voicing]=changes[bar];
  const chord=n===42?changes[3][1]:voicing;
  const last=bar===11;
  if(!last||slot===0){
   tone(2,bass[slot],at,last?2.35:.72,slot%2?.148:.19);
   brush(at,slot%2);if(slot%2)brush(at+swing*beatSeconds,false);
  }
  if(slot===0||!last&&slot===2){
   const pickup=slot===2&&n!==42?swing*beatSeconds:0;
   chord.forEach((note,j)=>tone(4,note,at+pickup+j*.016,last?2.82:slot?.64:1.27,slot?.028:.044));
  }
  for(const [i,start,note,duration] of phrases)if(Math.floor(start)===n){
   tone(i,note,at+(start-n)*beatSeconds,duration*beatSeconds,i===1?.078:.11);
  }
 }
 let next=0;
 return {
  advance(time){
   const beat=time/beatSeconds;
   // Schedule the next downbeat in audio time, without replaying missed bars.
   if(beat<next-1.5||beat>next+1)next=Math.floor(beat);
   while(next<=beat+.1){
    play(next%48,ctx.currentTime+Math.max(.006,(next-beat)*beatSeconds));
    next++;
   }
  },
  stop(){
   bus.gain.setTargetAtTime(0,ctx.currentTime,.044);
  }
 };
}
