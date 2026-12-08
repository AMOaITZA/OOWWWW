import {trailX,trailRadius,CAMP,RIVER,WIDTH,HEIGHT} from './hike-route.js';
import {wildlife} from './hike-wildlife.js';
export function polygon(g,points,color){
  g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();
}
export function glow(g,x,y,r,color){
  const gradient=g.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
  g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);
}
const noise=n=>{const v=Math.sin(n*78.233+1.24)*43758.5453;return v-Math.floor(v);};
const bank=x=>RIVER+Math.sin(x/67)*7;
const rim=x=>152+8*Math.sin(x/30)+7*Math.cos(x/71);
const alpine=y=>y<1190||y>1640&&y<2390;
export function createLandscape(api){
  const floor=document.createElement('canvas');floor.width=WIDTH;floor.height=HEIGHT;
  const g=floor.getContext('2d');g.imageSmoothingEnabled=false;
  const grass=api.assetImage('/assets/game/coast/ground.png'),understory=api.assetImage('/assets/game/hiking/understory.png');
  const panorama=api.assetImage('/assets/game/hiking/valley.png');
  const pines=api.assetImage('/assets/game/hiking/pines.png');
  const trees=['roble','abedul','jacaranda'].map(name=>api.assetImage('/assets/game/trees/'+name+'.png'));
  const rock=api.assetImage('/assets/game/objects/rock.png');
  g.fillStyle='#9ca66d';g.fillRect(0,0,WIDTH,HEIGHT);
  if(grass)for(let y=135;y<HEIGHT;y+=32)for(let x=0;x<WIDTH;x+=32){
    const seed=x+y*7;g.drawImage(grass,Math.floor(grass.width*.48)+Math.floor(noise(seed)*38),18+Math.floor(noise(seed+1)*20),32,32,x,y,32,32);
  }
  // Soil follows the same winding centreline as walking and bridge collision.
  for(let y=137;y<HEIGHT;y+=2){
    const c=trailX(y),w=trailRadius(y)-5+2*Math.sin(y/17),j=noise(y)*3;
    g.fillStyle=alpine(y)?'#9a92737a':'#78905b70';g.fillRect(0,y,WIDTH,2);
    for(const [offset,color] of [[6,'#9b9567'],[3,'#b2a075'],[0,alpine(y)?'#bfad89':'#cbb68a']]){
      g.fillStyle=color;g.fillRect(Math.floor(c-w-offset+j),y,2*(w+offset),2);
    }
  }
  for(let i=0;i<62000;i++){
    const x=Math.floor(noise(i+4)*WIDTH),y=Math.floor(noise(i+8)*HEIGHT),n=noise(i+2);
    const path=Math.abs(x-trailX(y))<trailRadius(y);
    g.fillStyle=path?['#aa967766','#ecd6ab70','#b8a08285'][i%3]:['#74855595','#c7bf8080','#7f8d5b99'][i%3];
    g.fillRect(x,y,n*3+1,1);
    if(!path&&n>.88){g.fillRect(x+1,y-2,1,3);g.fillRect(x+3,y-1,1,2);
      if(i%3===0){g.fillStyle=['#f1d484','#e5b5a4','#e8dfa8','#c3add0'][i%4];g.fillRect(x,y-3,2,2);}}
  }
  if(understory){
    for(let i=0;i<3000;i++){
      const y=Math.round(160+noise(i+753)*(HEIGHT-160)),c=trailX(y);
      const x=Math.round(c+(i%2?-1:1)*(trailRadius(y)+4+Math.pow(noise(i+128),1.7)*190));
      if(Math.abs(y-RIVER)<35||Math.abs(y-CAMP)<76&&Math.abs(x-c)<83)continue;
      const v=noise(i+34),index=v>.63?3+i%3:i%3,size=10+Math.round(noise(i+599)*16);
      g.drawImage(understory,index*36,116,36,26,x-size/2,y-size*.7,size,size*.72);
    }
    for(let y=375;y<2320;y+=157){
      if(!alpine(y))continue;
      const x=trailX(y)+(Math.floor(y/157)%2?-1:1)*(105+noise(y)*45);
      g.drawImage(understory,132,10,120,83,x-38,y-43,77,53);
    }
  }
  // Along two switchbacks the trees give way to a view down into the valley.
  const overlooks=[[550,900],[1850,2060]];
  function bluff(y,start,end){
    const fraction=(y-start)/(end-start),opening=Math.pow(Math.max(0,Math.sin(Math.PI*fraction)),.42);
    return (trailX(y)-trailRadius(y)-16)*opening+3*Math.sin(y/11);
  }
  if(panorama)for(const [start,end] of overlooks){
    g.save();g.beginPath();g.moveTo(0,start);
    for(let y=start;y<=end;y+=2)g.lineTo(bluff(y,start,end),y);
    g.lineTo(0,end);g.closePath();g.clip();g.drawImage(panorama,0,start,WIDTH*.7,end-start);g.restore();
    for(let y=start;y<end;y+=2){
      const x=bluff(y,start,end),w=9+4*Math.sin(y*.027)+noise(y)*2;
      g.fillStyle='#747b6a';g.fillRect(x-w,y,w,2);g.fillStyle='#9d9a7c';g.fillRect(x-w*.42,y,w*.42+2,2);
      if(y%8===0){g.fillStyle='#b5aa85';g.fillRect(x-w,y,4,1);}
    }
  }
  if(understory)for(let i=0;i<110;i++){
    const y=3080+noise(i+84)*900,x=trailX(y)+(i%2?-1:1)*(trailRadius(y)+5+noise(i+96)*63);
    g.fillStyle='#d8c6a0';g.fillRect(x,y-3,2,3);g.fillStyle='#ae795a';g.fillRect(x-2,y-4,6,2);
    g.fillStyle='#dba87e';g.fillRect(x-1,y-5,4,1);
  }
  const objects=[];
  for(let i=0;i<1900;i++){
    const y=Math.floor(170+noise(i+11)*(HEIGHT-170)),x=Math.floor(noise(i+9011)*WIDTH);
    const clear=Math.abs(x-trailX(y));
    if(overlooks.some(([a,b])=>y>a&&y<b&&x<bluff(y,a,b)+6))continue;
    if(clear<trailRadius(y)+12||Math.abs(y-RIVER)<65||y<360||Math.abs(y-CAMP)<100&&clear<148)continue;
    const n=noise(i+41),isRock=n<.18||(alpine(y)&&n<.56);
    const pine=i%4!==1&&y<3820||i%6===0;
    if(!isRock&&i%3!==0)continue;
    if((y>3300&&y<3440&&x<trailX(3370)&&clear<158)||(Math.abs(y-2220)<42&&clear<115))continue;
    const size=isRock?10+n*43:(pine?42:52)+noise(i+17)*42+(y>3050&&y<3930?18:0);
    objects.push({x,y,size,tree:!isRock,pine,idx:i});
  }
  objects.sort((a,b)=>a.y-b.y);
  function object(o,t){
    const {x,y,size,tree,pine,idx}=o;
    const img=tree?(pine?pines:trees[idx%13===0?2:idx%2]):rock;
    if(!img)return;
    const w=Math.round(size*(tree?(pine?.68:.94):1.5)),h=Math.round(size);
    gShadow(x,y,w);
    const sway=tree?Math.round(Math.sin(t*.68+idx)*.7):0;
    if(tree&&pine)ctx.drawImage(img,idx%2*80,0,80,124,Math.round(x-w/2)+sway,y-h,w,h);
    else ctx.drawImage(img,Math.round(x-w/2)+sway,y-h,w,h);
  }
  let ctx;
  function gShadow(x,y,w){ctx.fillStyle='#354d442d';ctx.beginPath();ctx.ellipse(x+4,y-1,w*.43,w*.095,0,0,Math.PI*2);ctx.fill();}
  function stream(t){
    const c=trailX(RIVER);
    for(let x=0;x<WIDTH;x+=3){
      const b=bank(x);ctx.fillStyle='#83795c';ctx.fillRect(x,b-27,3,52);
      ctx.fillStyle='#397779';ctx.fillRect(x,b-24,3,46);ctx.fillStyle='#579792';ctx.fillRect(x,b-18,3,32);
      ctx.fillStyle='#8cbbb0';ctx.fillRect(x,b+17,3,3);
      if(x%9===0){ctx.fillStyle='#c6c19a';ctx.fillRect(x,b-26,2,2);ctx.fillRect(x+1,b+21,4,1);}
    }
    for(let i=0;i<100;i++){const x=(i*53+t*(8+i%5))%WIDTH;
      ctx.fillStyle=i%3?'#c0e0c08a':'#397c78';ctx.fillRect(x,bank(x)-19+noise(i)*37,2+i%6,1);}
    const falls=c+88;
    if(understory)ctx.drawImage(understory,0,0,130,88,falls-60,RIVER-92,130,88);
    for(let i=0;i<15;i++){const x=falls-6+i*1.4;
      ctx.fillStyle=i%3?'#d1e9d66e':'#eff4db9c';ctx.fillRect(x+1,RIVER-61+(t*(23+i%7)+i*13)%46,1,2+i%6);}
    for(let i=0;i<12;i++){ctx.fillStyle='#e2e8c69f';ctx.fillRect(falls-9+i*2,RIVER-11+Math.sin(t*3+i)*2,3,1);}
    for(let i=0;i<4;i++){const x=c+51+i*22+Math.sin(t*.6+i)*8;ctx.fillStyle='#486f66';ctx.fillRect(x,RIVER+5+Math.sin(t+i)*3,5,2);}
    for(let j=-35;j<=36;j+=5){
      const x=trailX(RIVER+j);ctx.fillStyle='#685342';ctx.fillRect(x-27,RIVER+j,55,5);ctx.fillStyle=j%2?'#b49369':'#c6a47b';ctx.fillRect(x-26,RIVER+j,53,3);
      ctx.fillStyle='#92724e';ctx.fillRect(x-19+j%5,RIVER+j+1,12,1);
    }
    for(const side of [-1,1])for(let j=-34;j<37;j++){
      const x=trailX(RIVER+j)+side*27;ctx.fillStyle='#765a45';ctx.fillRect(x,RIVER+j-5,2,2);
      if((j+34)%23===0){ctx.fillStyle='#57493b';ctx.fillRect(x-1,RIVER+j-9,4,11);ctx.fillStyle='#cfaf77';ctx.fillRect(x-1,RIVER+j-10,4,2);}
    }
  }
  function drawSky(top,t,phase){
    if(!panorama||top>175)return;
    ctx.save();ctx.beginPath();ctx.moveTo(0,-160);ctx.lineTo(WIDTH,-160);
    for(let x=WIDTH;x>=0;x-=4)ctx.lineTo(x,rim(x));ctx.closePath();ctx.clip();
    const skyTop=-22+Math.max(top,0)*.23;
    ctx.drawImage(panorama,-10,skyTop,660,196);
    const night=phase==='night',warm=phase==='dawn'||phase==='dusk';
    if(night||warm){ctx.fillStyle=night?'#162343bc':phase==='dawn'?'#e9a7a660':'#e5a25e70';ctx.fillRect(0,-160,WIDTH,340);}
    const sy=skyTop+(warm?46:27);glow(ctx,395,sy,34,night?'#f6e6a852':'#fff0aa85');ctx.fillStyle=night?'#f4eac7':'#ffebb2';
    ctx.beginPath();ctx.arc(395,sy,night?7:10,0,7);ctx.fill();
    if(night)for(let i=0;i<70;i++){ctx.fillStyle='#f4eac7';ctx.fillRect(noise(i+7)*WIDTH,skyTop+noise(i+13)*53,1,1);}
    for(let i=0;i<9;i++){
      const x=(i*84+t*1.2)%710-38,y=12+(i*11)%63;
      ctx.fillStyle=night?'#98a1b135':'#ffead681';ctx.fillRect(x,y,27,2);ctx.fillRect(x+7,y-2,14,2);
    }
    ctx.restore();
  }
  function draw(context,top,bottom,t,phase,player,drawActors,props){
    ctx=context;ctx.drawImage(floor,0,0);drawSky(top,t,phase);
    if(top<RIVER+80&&bottom>RIVER-100)stream(t);
    const visible=objects.filter(o=>o.y>top-6&&o.y<bottom+95);
    for(const o of visible)if(o.y<=player.y)object(o,t);
    wildlife(ctx,top,bottom,t,phase,trailX,player);props();drawActors();
    for(const o of visible)if(o.y>player.y)object(o,t);
  }
  return {draw};
}
