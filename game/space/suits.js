import {drawCharacter} from '../pair.js';
import {getSelectedLook} from '../wardrobe.js';
import {blinkFrame} from '../itza-portrait.js';

const ink='#272740',steel='#687496',pearl='#fff6dd',shadow='#abbad1';
const palette={x:ink,w:pearl,s:shadow,m:steel,l:'#7bf6ea',y:'#ffd367'};
const body=[
 '...xxxxxxxxxxxx...',
 '..xssmmmmmmmmssx..',
 '.xwwsssssssssswwx.',
 '.xwaaaaaaaaaaaasx.',
 '.xwwwwwwwwwwwwssx.',
 '.xswwxxxxxwwywsxx.',
 '.xswwxllyxwwwssmx.',
 '.xswwxmmmxwwwssmx.',
 '..xssxxxxxwwssmx..',
 '..xmmaassssaammx..',
 '..xxxxxyyxxxxxxx..',
 '..xsswwwwwwsssmx..',
 '...xxxxxxmxxxxx...'
];
const glove=['.xxxx.','xwwssx','xwssmx','xaaamx','xwwssx','xwwssx','xssmmx','.xxxx.'];
const boot=['.xxxxx.','.xwwsx.','.xwssx.','.xaamx.','xwwwssx','xssmmmx','xxxxxxx'];
const pack=['.xxxxxxx.','xsswwwssx','xammmmmax','xswssswmx','xswssswmx','xsmlmlmmx','xsmsssmex','xsmmmmmmx','xaaaaaaax','xswssswmx','xsmsssmex','xsmmmmmex','.xxxxxxx.'];
function pixels(g,rows,x,y,accent){
 for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++){
  const key=row[i];if(key==='.')continue;
  g.fillStyle=palette[key]||accent;g.fillRect(x+i,y+j,1,1);
 }
}
function visor(g,accent,offset,rear=false){
 g.save();g.translate(0,-offset);
 // Horizontal spans for the layered glass, seal and helmet rim.
 const half=[6,9,11,12,13,14,14,15,15,15,15,15,15,15,14,14,13,12,11,9,6];
 for(let y=0;y<half.length;y++){
  const w=half[y],edge=y===0||y===20;
  g.fillStyle=ink;g.fillRect(16-w,y+3,edge?w*2:1,1);g.fillRect(15+w,y+3,1,1);
  if(edge)continue;
  g.fillStyle=y<11?pearl:shadow;
  g.fillRect(17-w,y+3,2,1);g.fillRect(13+w,y+3,2,1);
  g.fillStyle='#81deff18';g.fillRect(19-w,y+3,2*w-6,1);
 }
 if(rear){
  // The helmet back has an enamel shell and an illuminated communication strip.
  for(let j=1;j<20;j++){
   const w=half[j]-2;
   g.fillStyle=j<4?pearl:j<14?'#e3e4e7':j<17?shadow:steel;
   g.fillRect(16-w,j+3,w*2,1);
   g.fillStyle=j<11?shadow:steel;g.fillRect(14+w,j+3,2,1);
  }
  pixels(g,['....mmmmmmmmmmmmmmmm....','..mmssssssssssssssssmm..','mmssxxxxxxxxxxxxxxxxssmm',
   'aaaaxmaaamssssmaaamxaaaa','aaaaxmlllmssssmlllmxaaaa','mmssxxxxxxxxxxxxxxxxssmm','..mmssssssssssssssssmm..'],4,11,accent);
 }
 g.fillStyle=pearl;g.fillRect(9,4,14,1);g.fillRect(5,9,2,3);g.fillRect(7,7,4,2);
 g.fillStyle='#d9faffad';g.fillRect(8,10,2,1);g.fillRect(24,16,1,3);
 for(const x of [0,28]){g.fillStyle=ink;g.fillRect(x,13,4,7);g.fillStyle=accent;g.fillRect(x+1,14,2,5);g.fillStyle='#b4fcff';g.fillRect(x+1,15,2,1);}
 g.restore();
}
export function locker(g,x,y,t){
 g.save();g.translate(x,y);
 const rack=['...xxxxxxxxxxxxxxxxxxxxxxxxxx...','..xwwwwwwwwwwwwwwwwwwwwwwwwwwx..','.xsssmmssssssssssssssssssmmsssx.','xwmmmmmmmmmllllllllllmmmmmmmmmsx','xsxxxxxxxxxxxxxxxxxxxxxxxxxxxxmx'];
 pixels(g,rack,0,0,shadow);
 for(let i=5;i<50;i++)pixels(g,['xsmmxxxxxxxxxxxxxxxxxxxxxxxxmmsx'],0,i,shadow);
 for(let i=0;i<4;i++)pixels(g,['xxssmmmmmmmmmmmmmmmmmmmmmmmmssxx'],0,50+i,shadow);
 pixels(g,body,7,25,'#e58ebb');pixels(g,glove,4,26,'#e58ebb');pixels(g,glove,22,26,'#e58ebb');
 pixels(g,boot,9,38,'#e58ebb');pixels(g,boot,16,38,'#e58ebb');
 visor(g,'#e58ebb',-2);g.fillStyle=Math.cos(t*4)>0?'#8effe9':'#519dad';g.fillRect(11,48,10,1);
 g.restore();
}
function suited(g,api,who,direction,frame,t,options){
 const {air=0,walk=false,helmet=0,boots=false,wave=false,seated=false}=options;
 const right=direction==='right'||direction==='left',back=direction==='up';
 const accent=who==='itza'?'#e58ebb':'#64b4db';
 const sheet=api.getCharacterImage(getSelectedLook({[who]:{look:'principal'}},who,url=>!!api.getCharacterImage(url))?.sheet);
 const swing=walk?Math.round(Math.sin(t*12)*2):0;
 if(direction==='left'){g.translate(32,0);g.scale(-1,1);}
 if(right)pixels(g,pack,1,23,accent);
 const sleeve=(x,y,X,Y,width)=>{
  for(const [c,w,dx] of [[ink,width+2,0],[steel,width,0],[shadow,width-1,-.5],[pearl,2,-1]]){
   g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x+dx,y);g.lineTo(X+dx,Y);g.stroke();
  }
 };
 g.fillStyle=ink;g.fillRect(9,21,14,6);
 for(const s of [-1,1]){
  const dy=air?Math.round(Math.sin(t*4+s)*2)-2:Math.min(0,s*swing);
  const bx=13+s*(right?2:4)+(seated?4:air&&right?-4:swing*s);
  sleeve(16+s*3,33,bx+3,40+dy-(seated?4:0),5);
  pixels(g,boot,bx,37+dy-(seated?4:0),boots?'#ffcc61':accent);
  if(boots){g.fillStyle='#8dfbff';g.fillRect(bx+1,43+dy-(seated?4:0),5,1);}
 }
 pixels(g,body,7,24,accent);
 if(back)pixels(g,pack,12,24,accent);
 for(const s of [-1,1]){
  const raise=wave&&s===1?9+Math.sin(t*8)*2:air?5+Math.sin(t*4+s)*2:0;
  const x=13+s*(air?11:9),y=Math.round(28+s*swing-raise);
  sleeve(16+s*6,26,x+3,y+4,5);
  pixels(g,glove,x,y,accent);
 }
 if(sheet){
  const row=back?2:right?1:0;
  g.drawImage(sheet,frame*32,row*48,32,25,0,0,32,25);
  if(who==='itza'&&air&&right){
   g.drawImage(sheet,frame*32+4,row*48+20,7,10,2,19+Math.round(Math.sin(t*4)),8,10);
  }
 }
 if(helmet<30){
  g.save();g.globalAlpha*=1-helmet/31;
  visor(g,accent,Math.round(helmet/9),back);g.restore();
 }
}
export function traveler(g,api,who,x,y,t,options={}){
 const {direction='down',walk=false,scale=1,tilt=0,suit=true}=options;
 const frame=walk?2+Math.floor(t*8)%4:blinkFrame(t+(who==='leo'?1.3:0));
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
 g.translate(0,-22);g.rotate(tilt);g.translate(-16,-22);
 if(suit)suited(g,api,who,direction,frame,t,options);
 else drawCharacter(g,0,0,who,direction,frame,api.getCharacterImage,api.getOutfits());
 g.restore();
}
export function portraitSheet(api,who){
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=96;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 for(const [i,d] of ['down','right'].entries())traveler(g,api,who,16,44+i*48,0,{direction:d});
 return canvas;
}
