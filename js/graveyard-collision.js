/* Map footprints, sliding collision, and shared flow-field navigation. */
const GY_FOOT={
 // Sprite-relative width, depth, and ground offset; exclude tall silhouettes and foliage.
 tree:[.53,.23,-.055],stump:[.83,.43,-.11],angel:[.70,.22,-.045],
 sarcophagus:[1.02,.37,-.10],fence:[1.34,.26,-.04],
 grave1:[.78,.22,-.055],grave2:[.73,.22,-.055],cross:[.53,.19,-.045],urn:[.49,.22,-.055],
 crypt:[.76,.29,-.075],altar:[.67,.29,-.055],fountain:[.70,.32,-.065],
 heal:[.69,.27,-.06],power:[.63,.32,-.06],guard:[.67,.26,-.06],
 chest:[1.10,.40,-.08],'cursed-chest':[.85,.35,-.07],'rune-chest':[1.06,.37,-.07],'elite-chest':[.94,.39,-.07]
};
function gyHeight(o){
 if(o.height)return o.height;
 if(o.type==='grave')return 62;
 if(o.type==='crypt')return 186;
 if(o.type==='tree'||o.type==='angel')return 150;
 if(['heal','power','guard'].includes(o.type))return 98;
 if(['fence','sarcophagus','stump','thorn','tainted'].includes(o.type))return 85;
 return 62;
}
function gyFootprint(o){
 const key=o.asset||o.type,d=GY_FOOT[key];
 if(!d)return null;
 const h=gyHeight(o);
 return {x:o.x,y:o.y+h*d[2],rx:h*d[0]/2,ry:h*d[1]/2,o};
}
const GY_BUCKET=160,gyGrid=new Map(),gyFootByObject=new Map(),gyFlow=new Map();
let gyNavVersion=0;
function gyActiveFoot(b){
 const o=b.o;
 return !o.removed&&!(o.used&&['chest','cursed-chest','rune-chest','elite-chest'].includes(o.type));
}
function gyAddFoot(o){
 const b=gyFootprint(o);if(!b)return;
 gyFootByObject.set(o,b);
 for(let y=Math.floor((b.y-b.ry)/GY_BUCKET);y<=Math.floor((b.y+b.ry)/GY_BUCKET);y++)
 for(let x=Math.floor((b.x-b.rx)/GY_BUCKET);x<=Math.floor((b.x+b.rx)/GY_BUCKET);x++){
  const k=x+':'+y;let a=gyGrid.get(k);if(!a){a=[];gyGrid.set(k,a);}a.push(b);
 }
 gyNavVersion++;
}
function gyBuildFootprints(){
 gyGrid.clear();gyFootByObject.clear();gyFlow.clear();gyNavVersion++;
 for(const o of [...gy.decor,...gy.objects,...gy.portals,...tombstones])gyAddFoot(o);
}
function gyRemoveFoot(o){o.removed=true;gyNavVersion++;}
function gyFootDistance(b,x,y){
 return Math.hypot(Math.max(0,Math.abs(x-b.x)-b.rx),Math.max(0,Math.abs(y-b.y)-b.ry));
}
function gyBlocked(x,y,r=14){
 const limit=GRAVEYARD.half-GY_WALL_MARGIN-Math.max(0,r-14);
 if(Math.abs(x)>limit+1e-6||Math.abs(y)>limit+1e-6)return true;
 for(let j=Math.floor((y-r)/GY_BUCKET);j<=Math.floor((y+r)/GY_BUCKET);j++)
 for(let i=Math.floor((x-r)/GY_BUCKET);i<=Math.floor((x+r)/GY_BUCKET);i++)
  for(const b of gyGrid.get(i+':'+j)||[])if(gyActiveFoot(b)&&gyFootDistance(b,x,y)<r-1e-6)return true;
 return false;
}
function gyActorRadius(o){return o===player?14:Math.min(32,Math.max(12,(o.radius||18)*.72));}
function gyFreePoint(x,y,r=14){
 const lim=GRAVEYARD.half-GY_WALL_MARGIN-Math.max(0,r-14);
 x=Math.max(-lim,Math.min(lim,x));y=Math.max(-lim,Math.min(lim,y));
 if(!gyBlocked(x,y,r))return {x,y};
 for(let dist=12;dist<=240;dist+=12)for(let k=0;k<24;k++){
  const a=k*Math.PI/12,xx=x+Math.cos(a)*dist,yy=y+Math.sin(a)*dist;
  if(!gyBlocked(xx,yy,r))return {x:xx,y:yy};
 }
 return {x:0,y:0};
}
function gyMoveActor(o,dx,dy){
 const r=gyActorRadius(o),ox=o.x,oy=o.y;
 if(gyBlocked(o.x,o.y,r)){const p=gyFreePoint(o.x,o.y,r);o.x=p.x;o.y=p.y;}
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/7)),sx=dx/n,sy=dy/n;
 for(let i=0;i<n;i++){
  const x=o.x+sx,y=o.y+sy;
  if(!gyBlocked(x,y,r)){o.x=x;o.y=y;continue;}
  // Slide along either face instead of sticking or jumping across a thin obstacle.
  if(Math.abs(sx)>=Math.abs(sy)){
   if(!gyBlocked(x,o.y,r))o.x=x;
   if(!gyBlocked(o.x,y,r))o.y=y;
  }else{
   if(!gyBlocked(o.x,y,r))o.y=y;
   if(!gyBlocked(x,o.y,r))o.x=x;
  }
 }
 return Math.hypot(o.x-ox,o.y-oy);
}
function gyClearLine(x,y,tx,ty,r){
 const n=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/10));
 for(let k=1;k<=n;k++){const t=k/n;if(gyBlocked(x+(tx-x)*t,y+(ty-y)*t,r))return false;}
 return true;
}
const GY_NAV_STEP=48;
function gyNavigation(radius){
 const lim=GRAVEYARD.half-GY_WALL_MARGIN,step=GY_NAV_STEP,n=Math.floor(lim*2/step)+1,origin=-lim+(lim*2-(n-1)*step)/2;
 const cell=(x,y)=>Math.max(0,Math.min(n-1,Math.round((y-origin)/step)))*n+Math.max(0,Math.min(n-1,Math.round((x-origin)/step)));
 const target=cell(player.x,player.y),cached=gyFlow.get(radius);
 if(cached&&cached.version===gyNavVersion&&cached.target===target)return cached;
 const blocked=cached&&cached.version===gyNavVersion?cached.blocked:new Uint8Array(n*n);
 if(!cached||cached.version!==gyNavVersion)for(let i=0;i<blocked.length;i++){
  blocked[i]=gyBlocked(origin+(i%n)*step,origin+Math.floor(i/n)*step,radius)?1:0;
 }
 const dist=new Int32Array(n*n);dist.fill(-1);
 const queue=new Int32Array(n*n);let head=0,tail=0;
 const tx=target%n,ty=Math.floor(target/n);
 // A player can stand closer to a wall than a large enemy; seed nearby accessible cells.
 for(let ring=0;ring<=4&&tail===0;ring++)for(let yy=Math.max(0,ty-ring);yy<=Math.min(n-1,ty+ring);yy++)for(let xx=Math.max(0,tx-ring);xx<=Math.min(n-1,tx+ring);xx++){
  const i=yy*n+xx;if(blocked[i]||dist[i]>=0)continue;
  dist[i]=0;queue[tail++]=i;
 }
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 while(head<tail){
  const i=queue[head++],x=i%n,y=Math.floor(i/n);
  for(const [dx,dy] of dirs){
   const xx=x+dx,yy=y+dy;if(xx<0||xx>=n||yy<0||yy>=n)continue;
   const j=yy*n+xx;if(blocked[j]||dist[j]>=0)continue;
   dist[j]=dist[i]+1;queue[tail++]=j;
  }
 }
 const field={version:gyNavVersion,target,blocked,dist,n,origin,step,cell};gyFlow.set(radius,field);return field;
}
function gyChase(o,dx,dy,distance){
 if(distance<=0)return;
 const len=Math.hypot(dx,dy);if(len<.001)return;
 const r=gyActorRadius(o);
 // Spectral wraiths retain their intended ability to phase through scenery.
 if(o.type==='wraith'||o.type==='elite-wraith'){o.x=gyClamp(o.x+dx/len*distance);o.y=gyClamp(o.y+dy/len*distance);return;}
 const ux=dx/len,uy=dy/len,look=Math.min(len,Math.max(56,distance*3));
 if(gyClearLine(o.x,o.y,o.x+ux*look,o.y+uy*look,r)){
  gyMoveActor(o,ux*distance,uy*distance);return;
 }
 // Shared grid for ordinary enemies and a wider grid for the boss/large elites.
 const nr=r<=15?15:r<=23?23:32,field=gyNavigation(nr),{n,origin,step,dist}=field;
 const i=field.cell(o.x,o.y),ix=i%n,iy=Math.floor(i/n);
 let best=null,score=Infinity;
 for(let yy=Math.max(0,iy-2);yy<=Math.min(n-1,iy+2);yy++)for(let xx=Math.max(0,ix-2);xx<=Math.min(n-1,ix+2);xx++){
  const j=yy*n+xx;if(dist[j]<0)continue;
  const x=origin+xx*step,y=origin+yy*step,d=Math.hypot(x-o.x,y-o.y);
  if(d<5||!gyClearLine(o.x,o.y,x,y,r))continue;
  const s=dist[j]*step+d*.64;if(s<score){score=s;best={x,y,d};}
 }
 if(best){gyMoveActor(o,(best.x-o.x)/best.d*Math.min(distance,best.d),(best.y-o.y)/best.d*Math.min(distance,best.d));return;}
 gyMoveActor(o,ux*distance,uy*distance);
}
function gyCanInteract(o){
 const b=gyFootByObject.get(o);return b?gyFootDistance(b,player.x,player.y)<=35:Math.hypot(o.x-player.x,o.y-player.y)<=46;
}
