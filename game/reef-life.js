// Side views are drawn on the same native pixel grid as the villagers.
const species=[
  {ink:'#3f384c',body:'#e88642',light:'#ffca72',stripe:'#fff0d6',fin:'#ad5f43',
    rows:['       ff       ','     ffbblf     ','    ibbsllsbi   ','    ibbsbbsbei  ','  iibbbssbsbeli ','  iibbbssbsbbbi ','    ibbsbbsbbi  ','     ibsbbssi   ','       iffi     ']},
  {ink:'#323e5b',body:'#e6b64e',light:'#fff094',stripe:'#3e5465',fin:'#d08954',
    rows:['       ll       ','       lsl      ','      lbssl     ','     lbsbsbl    ','    ibssbssbi   ','   ibsslbssbei  ','  ibsslbssbbbi  ','   ibslbssbbbi  ','    ibbssbbbi   ','     ibsbbi     ','       sbi      ','       si       ']},
  {ink:'#304362',body:'#418cba',light:'#8ed9df',stripe:'#415e95',fin:'#dfb754',
    rows:['      lllll       ','    llbbbssl      ','   ibbsssbbblei   ',' ibbssbbblllbbbi  ','   isslllbbbbbbi  ','    ibbbbbbbbi    ','      iiffig      ']}
];
function fishFrames(spec){
  return [1,0,-1,0].map((tail,frame)=>{
    const canvas=document.createElement('canvas');canvas.width=22;canvas.height=16;
    const g=canvas.getContext('2d');
    const palette={i:spec.ink,b:spec.body,l:spec.light,s:spec.stripe,f:spec.fin,e:'#202e3a'};
    const mid=Math.floor(spec.rows.length/2)+2;
    g.fillStyle=spec.fin;
    for(let dx=0;dx<4;dx++){
      const half=3-dx+(tail===1?1:0);
      g.fillRect(dx+1,mid-half+tail,1,2*half+1);
    }
    spec.rows.forEach((row,y)=>[...row].forEach((k,x)=>{
      if(palette[k]){g.fillStyle=palette[k];g.fillRect(2+x,y+2,1,1);}
    }));
    g.fillStyle=spec.light;g.fillRect(11,mid+1,2,1);
    if(frame===0||frame===3){g.fillStyle=spec.fin;g.fillRect(10,mid+2,2,1);}
    return canvas;
  });
}
function manta(g,time){
  const t=time*.45,flap=Math.sin(t*2.4);
  const x=324+168*Math.sin(t*.24),y=101+26*Math.cos(t*.35);
  g.save();g.translate(x,y);g.scale(Math.cos(t*.24)<0?-1:1,1);g.rotate(.08*Math.cos(t));
  const wing=-12-flap*9;
  g.strokeStyle='#44697b';g.lineWidth=1.5;g.beginPath();g.moveTo(-10,3);g.quadraticCurveTo(-26,2,-44,8+flap*3);g.stroke();
  g.fillStyle='#426e80';g.beginPath();g.moveTo(12,-1);g.quadraticCurveTo(2,-4,-8,wing);
  g.quadraticCurveTo(-11,wing+5,-8,-4);g.lineTo(-15,3);g.lineTo(-8,5);
  g.quadraticCurveTo(-12,13,-14,18+flap*6);g.quadraticCurveTo(2,11,9,5);g.quadraticCurveTo(16,5,12,-1);g.fill();
  g.strokeStyle='#77abab';g.lineWidth=1;g.beginPath();g.moveTo(-8,wing+1);g.quadraticCurveTo(1,-4,10,-1);g.stroke();
  g.fillStyle='#85abae';for(let i=0;i<7;i++)g.fillRect(-7+(i*7)%17,(i*5)%6-1,1,1);
  g.fillStyle='#314f67';g.fillRect(10,0,2,1);g.restore();
}
function jelly(g,t,x,y,size){
  const pulse=(1+Math.sin(t*2))/2;
  g.save();g.translate(Math.round(x+4*Math.sin(t*.48)),Math.round(y+5*Math.sin(t*.78)));g.scale(size,size);
  const r=7+pulse*2,h=6+pulse;
  g.fillStyle='#ccaed578';g.beginPath();g.ellipse(0,0,r,h,0,Math.PI,2*Math.PI);g.closePath();g.fill();
  g.strokeStyle='#e1cde4bd';g.lineWidth=1;g.stroke();
  for(let i=-2;i<=2;i++){
    g.beginPath();g.moveTo(i*3,0);g.quadraticCurveTo(i*3+3,4,i*3+Math.sin(t+i)*2,8+pulse*3);g.stroke();
  }
  g.fillStyle='#ffe5dfc0';g.fillRect(-4,-4,3,1);g.restore();
}
export function createReefLife(){
  const atlas=species.map(fishFrames);
  return function drawLife(g,t,diverX,diverY){
    manta(g,t);
    jelly(g,t,145,132,.8);jelly(g,t+2,163,145,.57);
    jelly(g,t+.5,557,113,.72);
    for(let school=0;school<5;school++){
      const direction=school%2?-1:1,kind=school%3;
      const lead=((65+school*123+t*(9+school)*direction)%740+740)%740-50;
      const base=80+school*31+Math.sin(t*.55+school)*6;
      for(let i=0;i<(school%3)+3;i++){
        const phase=t*2+i*1.4+school;
        const x=lead+direction*(i*12+3*Math.sin(phase*.46));
        let y=base+(i%2?1:-1)*i*3+Math.sin(phase)*2;
        const distance=Math.hypot(diverX-x,diverY-y);
        y+=Math.sign(y-diverY)*Math.max(0,32-distance)*.45;
        const frame=Math.floor(phase*2)%4,f=atlas[kind][frame];
        g.save();g.translate(Math.round(x),Math.round(y));g.scale(direction*(.62+school*.1),.62+school*.1);
        g.drawImage(f,-10,-7);g.restore();
      }
    }
    // Ribbons of kelp bend progressively from the base to the tip.
    for(const [x,y,height] of [[55,252,27],[68,251,34],[187,326,23],[492,294,24],[582,275,33],[594,278,22]]){
      for(let j=0;j<3;j++){
        const bend=Math.sin(t*.9+x*.2+j)*4;
        g.beginPath();g.moveTo(x+j*3,y);
        g.bezierCurveTo(x-4+j*3,y-height*.33,x+5+j*3,y-height*.64,x+bend+j*4,y-height+j*4);
        g.strokeStyle=['#346863','#598e76','#76a787'][j];g.lineWidth=2;g.stroke();
      }
    }
  };
}
