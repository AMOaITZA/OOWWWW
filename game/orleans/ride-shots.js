import {atlas,clamp,dir,glow,line,rect} from './paint.js';
import {trackPoint} from './fair.js';

export function rideShot(id,time){
 if(id==='wheel'&&time>=20.8&&time<27)return 'panorama';
 if(id==='wheel'&&((time>=8&&time<14)||(time>=32&&time<38)))return 'gondola';
 if(id==='coaster'&&((time>=5.5&&time<10.5)||(time>=15&&time<21)||(time>=29&&time<32)))return 'car';
 return 'wide';
}

// The same atlas cells appear on the midway, in the wide shot and in the close-up.
export function drawRideCloseup(g,api,action,progress,phase,shot,actor){
 const art=api.assetImage(dir+'ride-vehicles.png'),city=api.assetImage(dir+'rooftops.png');
 const wheel=shot==='gondola',time=action.time,track=trackPoint(progress),next=trackPoint(progress+.001);
 const x=wheel?(1+Math.sin(progress*Math.PI*2))/2:track[0];
 const elevation=wheel?(1-Math.cos(progress*Math.PI*2))/2:1-track[1];
 if(city){
  const sw=city.width*.73,sh=sw*270/480;
  g.drawImage(city,clamp(x,0,1)*(city.width-sw),(1-clamp(elevation,0,1))*(city.height-sh),sw,sh,0,0,480,270);
 }
 if(phase==='night')rect(g,0,0,480,270,'#13223d47');
 const tilt=wheel?Math.sin(time*1.3)*.012:Math.atan2((next[1]-track[1])*153,Math.abs(next[0]-track[0])*383)*.18;
 g.save();g.translate(240,183);g.rotate(tilt);
 if(wheel){
  line(g,0,-184,0,-123,'#384146',4);
  atlas(g,art,0,4,2,-75,-142,150,158);
  g.save();g.beginPath();g.rect(-40,-88,80,61);g.clip();
  actor(g,api,'leo',-16,-24,'right',Math.floor(time*2)%11===0?1:0,1.32,'eat');
  actor(g,api,'itza',17,-24,'left',Math.floor(time*2+4)%11===0?1:0,1.32,'eat');g.restore();
  if(phase==='night'||phase==='dusk')for(const side of [-1,1])glow(g,side*47,-90,11,.36);
 }else{
  const bounce=Math.sin(time*9)*.85;
  // Keep the wheels on the near rail, with moving ties to convey speed.
  for(let i=-9;i<=9;i++){
   const post=i*36-(time*95)%36;
   line(g,post,-1,post+36,48,'#573b40',5);
   line(g,post,-1,post+36,48,'#c38a66',2);
   line(g,post,1,post,136,'#493e4e',6);
   line(g,post,1,post,136,'#a16a57',3);
   if(phase==='night')glow(g,post,6,8,.6);
  }
  line(g,-340,1,340,1,'#422e3c',9);line(g,-340,-2,340,-2,'#edbc83',3);
  line(g,-340,48,340,48,'#754c49',6);line(g,-340,46,340,46,'#ce9261',2);
  // Riders sit behind the upholstered rim; the shared restraint crosses their laps.
  for(const [who,offset] of [['leo',-26],['itza',24]])actor(g,api,who,offset,-42+bounce,'right',Math.floor(time*1.7+offset)%8===0?1:0,1.45,'eat');
  atlas(g,art,1,4,2,-85,-92,170,120);
  line(g,-47,-43,45,-43,'#51494d',4);line(g,-47,-44,45,-44,'#bdab8c',1);
  for(let i=0;i<5;i++){
   const drift=(time*110+i*59)%360,px=165-drift;
   line(g,px,-98+i*11,px+8,-99+i*11,'#f6dab16c');
  }
 }
 g.restore();
}
