export const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
export function line(g,x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();}
export function ellipse(g,x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill();}
export function poly(g,pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
export function label(g,text,x,y,size=7,color='#fff3ca'){g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.fillStyle=color;g.fillText(text,x,y);}
export function glow(g,x,y,r,alpha=.4){const grad=g.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,'rgba(255,204,120,'+alpha+')');grad.addColorStop(1,'rgba(255,184,84,0)');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}
export function raster(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;paint(g);return c;}
export function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);}
export const dir='/assets/game/orleans/';
export function atlas(g,img,i,cols,rows,x,y,w,h){if(!img)return;const sw=img.width/cols,sh=img.height/rows;g.drawImage(img,i%cols*sw,Math.floor(i/cols)*sh,sw,sh,Math.round(x),Math.round(y),w,h);}
export function bench(g,x,y){for(let i=0;i<3;i++){rect(g,x-17,y-12+i*3,34,2,'#744b3f');rect(g,x-16,y-12+i*3,32,1,'#dfae77');}rect(g,x-19,y-3,38,3,'#8d5942');for(const s of [-14,14])rect(g,x+s,y,2,4,'#354649');}
export function lamp(g,x,y,lit){rect(g,x-3,y-2,7,2,'#273735');rect(g,x-1,y-29,3,28,'#384c46');rect(g,x,y-27,1,23,'#82907c');poly(g,[[x-4,y-31],[x+4,y-31],[x+2,y-25],[x-2,y-25]],lit?'#ffdb91':'#d1c4a2');poly(g,[[x-5,y-32],[x,y-37],[x+5,y-32]],'#36443f');if(lit)glow(g,x,y-29,24);}
export function tram(g,x,y){g.save();g.translate(x,y);ellipse(g,0,2,22,4,'#48434170');rect(g,-18,-15,36,16,'#255a4f');rect(g,-20,-16,40,3,'#6e493e');rect(g,-18,-18,36,3,'#d8a270');for(let n=-15;n<17;n+=7){rect(g,n,-12,5,7,'#f6d997');rect(g,n+1,-11,3,4,'#9cb7ad');}rect(g,-18,-4,36,1,'#d5ac62');for(const a of [-12,12])ellipse(g,a,1,3,3,'#313839');g.restore();}
