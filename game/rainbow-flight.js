// All distances are in the same logical pixels, independent of screen size.
export const SKY_HEIGHT=216, RIDER_X=64, GOAL=20;
const STEP=1/120, COLUMN=32;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function createFlight(width,random=Math.random){
  let accumulator=0,sample=0,previousCenter=SKY_HEIGHT/2,created=0;
  const s={width,height:SKY_HEIGHT,mode:'ready',y:104,vy:0,score:0,travel:0,age:0,flash:0,kick:0,gates:[],trail:[]};
  function impulse(){
    if(s.mode!=='ready'&&s.mode!=='playing')return false;
    s.mode='playing';s.vy=-89;s.kick=1;return true;
  }
  function spawn(x){
    const tier=Math.min(3,Math.floor(Math.max(0,created-1)/5));
    const gap=108-tier*6;
    previousCenter=clamp(previousCenter+(random()-.5)*(created?44:14),gap/2+18,SKY_HEIGHT-gap/2-18);
    s.gates.push({x,w:COLUMN,gap,center:previousCenter,scored:false,variant:created%3});created++;
  }
  function step(){
    const speed=54+Math.min(3,Math.floor(Math.max(0,s.score-1)/5))*3;
    s.age+=STEP;s.vy=Math.min(128,s.vy+196*STEP);s.y+=s.vy*STEP;
    s.kick=Math.max(0,s.kick-STEP*3);s.flash=Math.max(0,s.flash-STEP*2.2);s.travel+=speed*STEP;
    if(!s.gates.length)spawn(Math.max(s.width+12,RIDER_X+153));
    const last=s.gates.at(-1);
    if(created<GOAL&&last.x<s.width-101)spawn(last.x+143);
    if(s.y-12<0||s.y+12>s.height){s.mode='lost';return;}
    for(const gate of s.gates){
      gate.x-=speed*STEP;
      if(gate.x<RIDER_X+13&&gate.x+gate.w>RIDER_X-12&&
        (s.y-12<gate.center-gate.gap/2||s.y+12>gate.center+gate.gap/2)){s.mode='lost';return;}
      if(!gate.scored&&gate.x+gate.w<RIDER_X-12){
        gate.scored=true;s.score++;s.flash=1;
        if(s.score===GOAL){s.mode='won';s.gates.length=0;return;}
      }
    }
    if(s.gates[0]?.x<-COLUMN)s.gates.shift();
    sample+=STEP;
    if(sample>=1/28){sample-=1/28;s.trail.push({travel:s.travel,y:s.y+5});if(s.trail.length>64)s.trail.shift();}
  }
  function tick(seconds){
    if(s.mode!=='playing')return;
    accumulator+=Math.min(.12,Math.max(0,seconds));
    while(accumulator>=STEP&&s.mode==='playing'){step();accumulator-=STEP;}
  }
  return {state:s,impulse,tick};
}
