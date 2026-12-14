// Joints are solved in native sprite coordinates, before pixel snapping.
export function stamp(g,x,y,rows,ink){
 for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++){
  const color=ink[row[i]];
  if(color){g.fillStyle=color;g.fillRect(Math.round(x)+i,Math.round(y)+j,1,1);}
 }
}
export function stroke(g,[x,y],[u,v],color,width=1){
 const steps=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y),1)),r=(width-1)/2;
 g.fillStyle=color;
 for(let i=0;i<=steps;i++)g.fillRect(Math.round(x+(u-x)*i/steps-r),Math.round(y+(v-y)*i/steps-r),width,width);
}
export function strip(g,start,end,inks,w){
 stroke(g,start,end,inks[0],w+2);
 stroke(g,start,end,inks[1],w);
 const off=([x,y])=>[x-(w-1)/2,y-(w-1)/2];
 stroke(g,off(start),off(end),inks[2]);
}
