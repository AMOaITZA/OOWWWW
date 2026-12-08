// The body, feet and head are separate so a resting animal can breathe or look up.
const fur={o:'#493f3a',b:'#82583e',m:'#ad7950',l:'#d5a16b',w:'#efdbb1',e:'#272d31',g:'#687950'};
const bodies={
  deer:['    oooooooo   ','  obmllmmmmmo  ',' obmlwlwlmbbbo ',' obmmmmmmmbbbo ','  obbmmlmmbbo  ','   obbbbbbbo   '],
  bear:['    oooooooo    ','  obbbbbmmmboo  ',' obbmmmmmmbbbbo ','obbbmmmmmmbbbbbo','obbbmmmmbbbbbboo',' obbbbbbbbbbbbo ','  oobbbbbbbboo  '],
  rabbit:['  ooooo  ',' obllmbo ','obllmmmbo','obmmmmbbo',' wobbbbo '],
  squirrel:['ooo      ','omlo     ','ommo ooo ',' omoommmo','  ommlmbo','  obbbbo ']
};
const heads={
  deer:[' o   o  ',' lo ol  ','  omo   ','  ommmo ','  omelmo','   obwwo'],
  bear:[' oo  oo ',' oboobo ',' obmmbo ',' obmeblo','  obmlwe','   obbbo'],
  rabbit:['o  o  ','lo lo ','lo lo ',' ommmo',' omeww','  obbo'],
  squirrel:['  o o  ','  obmo ','  omeme','   obwo']
};
function pixels(g,rows,x,y,palette){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const color=palette[row[i]];if(color){g.fillStyle=color;g.fillRect(x+i,y+j,1,1);}}});
}
export function animal(g,kind,x,y,t,size=1,attention=false){
  const phase=t*.6,cycle=t*(kind==='rabbit'?4:2),rest=Math.cos(phase)>.18;
  const hop=kind==='rabbit'&&!rest?Math.abs(Math.sin(cycle))*5:0;
  g.save();g.translate(Math.round(x),Math.round(y-hop*size));g.scale(size,size);
  const len=bodies[kind][0].length;
  for(let i=0;i<4;i++){
    const foot=rest?0:Math.round(Math.sin(cycle+i*2)*1.7);
    g.fillStyle=i%2?'#594032':'#795643';
    const px=2+(i>>1)*(len-6)+i%2;
    const leg=kind==='deer'?7:3;
    g.fillRect(px,-leg,2,leg-1);g.fillRect(px+foot-1,-2,3,2);
  }
  const lift=Math.round(Math.sin(t*1.7)*.55),by=-bodies[kind].length-(kind==='deer'?5:2)+lift;
  pixels(g,bodies[kind],0,by,fur);
  const sniff=attention?-2:Math.round(1.9*Math.sin(phase-1));
  pixels(g,heads[kind],len-4,by-3+sniff,fur);g.restore();
}
function flying(g,x,y,t,owl){
  const wing=Math.round(Math.sin(t*6)*3);
  if(owl){pixels(g,['o   o','obmbo','owwwo','oeweo',' obo ',' bmb ','  oo '],x,y,fur);return;}
  g.fillStyle='#465563';g.fillRect(x-4,y+wing,3,1);g.fillRect(x-2,y+Math.round(wing/2),3,2);
  g.fillStyle='#ddb572';g.fillRect(x,y,4,2);g.fillStyle='#4f5e57';g.fillRect(x+2,y-1,2,2);
}
export function wildlife(g,top,bottom,t,phase,trail,player){
  const night=phase==='night';
  for(const [kind,wy,side,dist,size] of [
    ['rabbit',4252,1,66,1.3],['squirrel',3860,-1,77,1.25],['bear',3370,-1,120,2.2],
    ['bear',3383,-1,85,1.18],['rabbit',3110,1,65,1.4],['deer',2220,1,74,1.7],
    ['deer',2130,-1,98,1.4],['squirrel',1810,1,77,1.4],['rabbit',880,-1,76,1.25]
  ]){
    if(wy<top-35||wy>bottom+35)continue;
    const u=t+wy*.17,dx=kind==='bear'?6:13;
    const x=trail(wy)+side*dist+dx*Math.sin(u*.37);
    const y=kind==='squirrel'?wy-9*Math.max(0,Math.sin(u*.4)):wy;
    animal(g,kind,x,y,night&&kind==='bear'?t*.22:u,size,Math.hypot(x-player.x,y-player.y)<100);
  }
  for(let i=Math.floor(top/190);i<=Math.ceil(bottom/190);i++){
    const y=i*190+12,x=trail(y)+(i%2?-96:90);
    if(night){if(i%3===0)flying(g,Math.round(x),y-25,t,true);}
    else for(let j=0;j<2;j++)flying(g,Math.round(x+Math.sin(t*.28+i)*34+j*9),Math.round(y-28+6*Math.sin(t*.6+i+j)),t+j,false);
  }
}
