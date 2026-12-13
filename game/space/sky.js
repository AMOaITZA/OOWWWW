import {line} from '../orleans/paint.js';
import {art,duo,light,sparkle,sprite,stars} from './art.js';

// Coordinates are in the cinematic frame. Each pattern is traced in a single stroke.
export const constellations=[
 ['La corona',[[201,110],[254,151],[300,76],[346,151],[399,110],[373,202],[227,202],[201,110]]],
 ['La flor',[[300,210],[300,142],[246,170],[220,119],[277,119],[265,67],[335,67],[323,119],[380,119],[354,170],[300,142]]],
 ['La media luna',[[350,75],[288,86],[265,142],[298,190],[359,201],[308,226],[235,206],[211,130],[262,66],[350,75]]],
 ['El cometa',[[181,198],[311,123],[348,68],[407,109],[382,165],[311,123],[215,225]]],
 ['El remolino',[[202,177],[238,94],[343,72],[400,154],[330,202],[269,171],[314,123],[340,150]]],
 ['La órbita',[[193,178],[265,85],[342,96],[390,154],[268,199],[211,144],[404,91]]],
 ['La aurora',[[169,158],[229,86],[259,193],[316,66],[358,188],[417,96]]],
 ['La medusa',[[218,209],[248,160],[222,118],[268,71],[330,71],[378,118],[352,160],[382,209],[303,166],[248,160]]],
 ['El corazón',[[300,216],[201,128],[223,74],[266,75],[300,110],[334,75],[377,74],[399,128],[300,216]]]
];
export function skyView(g,api,w,t,step){
 g.drawImage(art(api,'night'),0,0);stars(g,t,.65);
 sprite(g,api,'orbits',w.orb,556,278,181,181,.08*Math.sin(t*.5));
 sprite(g,api,'orbits',13,85,202+5*Math.sin(t),69,69,-.3);
 const [,dots]=constellations[w.i];
 for(let i=0;i<dots.length;i++){
  const [x,y]=dots[i];
  if(i&&i<step)line(g,...dots[i-1],x,y,'#ffdda4',1.6);
  const current=i===step;
  if(current||i<step)light(g,x,y,current?21+6*Math.cos(t*6):12,current?'#ffc28a':'#ff91e5');
  sparkle(g,x,y,current?6:i<step?4:2,i<=step?'#ffe6a4':'#938cbc');
 }
 duo(g,api,300,316,t,{direction:'up',scale:1.26,air:18,wave:step===dots.length});
}
