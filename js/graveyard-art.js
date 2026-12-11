/* Approved local WebP assets; procedural fallback when not installed. */
const GY_ROOT='assets/graveyard/',gyImages={};
const gyNames=['soil','cracked','grass','path','moss','ritual','grave1','grave2','cross','crypt','angel','sarcophagus','tree','stump','thorn','roots','fence','bones','candles','rocks','tainted','chest','cursed-chest','rune-chest','elite-chest','urn','heal','power','guard','seal','guardian','priestess','malakor','cultist','cultist-art','cultist-portrait','elite-knight','elite-wraith','altar','stone-circle','fountain','bone-ritual',...['ghoul','skeleton','archer','wraith','gravedigger','necromancer'].flatMap(n=>[n+'-0',n+'-1'])];
if(typeof Image!=='undefined')for(const name of gyNames){const im=new Image();im.src=GY_ROOT+name+'.webp';gyImages[name]=im;}
function gyReady(n){const im=gyImages[n];return im&&im.complete&&im.naturalWidth>0?im:null;}
function gySprite(n,x,y,h,flip=false,alpha=1){
 const im=gyReady(n);if(!im)return false;const w=h*im.naturalWidth/im.naturalHeight;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.globalAlpha*=alpha;ctx.drawImage(im,-w/2,-h+12,w,h);ctx.restore();return true;
}
function gyVisible(x,y,p=220){const c=gyCamera();return x>=c.left-p&&x<=c.left+c.w+p&&y>=c.top-p&&y<=c.top+c.h+p;}
const gyPatterns=new Map();
function gyPattern(n){
 const im=gyReady(n);if(!im)return null;
 if(!gyPatterns.has(n)){
  // Mirror the tile across seams, using smaller stones than the original 384px texture.
  const s=n==='path'?176:256,buf=document.createElement('canvas');buf.width=buf.height=s*2;
  const b=buf.getContext('2d');
  if(b){for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){
    b.save();b.translate(xx*s+(xx?s:0),yy*s+(yy?s:0));b.scale(xx?-1:1,yy?-1:1);b.drawImage(im,0,0,s,s);b.restore();
  }gyPatterns.set(n,ctx.createPattern(buf,'repeat'));}
  else gyPatterns.set(n,ctx.createPattern(im,'repeat'));
 }
 return gyPatterns.get(n);
}
function gyDrawGround(){
 const c=gyCamera(),h=GRAVEYARD.half,s=256,sx=Math.floor(c.left/s),sy=Math.floor(c.top/s);
 ctx.fillStyle='#24212a';ctx.fillRect(c.left-8,c.top-8,c.w+16,c.h+16);
 const soil=gyPattern('soil');
 if(soil){ctx.fillStyle=soil;ctx.fillRect(c.left-12,c.top-12,c.w+24,c.h+24);}
 // Broad regional accents, never the old random texture checkerboard.
 const regions=[[-1810,100,900,1080,'moss'],[0,-1670,1000,790,'cracked'],[1740,-1050,780,800,'moss'],[0,1630,1450,700,'grass'],[-1680,-1520,640,630,'cracked'],[1680,1520,620,600,'cracked']];
 for(const [x,y,rx,ry,name] of regions){
  if(x+rx<c.left||x-rx>c.left+c.w||y+ry<c.top||y-ry>c.top+c.h)continue;
  const pattern=gyPattern(name);if(!pattern)continue;
  for(let i=0;i<5;i++){const k=1-i*.11;ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx*k,ry*k,0,0,Math.PI*2);ctx.clip();ctx.globalAlpha=.065;ctx.fillStyle=pattern;ctx.fillRect(x-rx,y-ry,rx*2,ry*2);ctx.restore();}
 }
 // A single continuous path mask prevents dark intersection rectangles.
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 for(const points of GY_PATHS){ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);}
 ctx.strokeStyle=gyPattern('path')||'#46434b';
 for(const [width,alpha] of [[144,.12],[132,.21],[120,.40],[108,.83]]){ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.stroke();}
 ctx.restore();
 // Feathered central stone clearing instead of a sharply cut circle.
 const moss=gyPattern('moss')||'#39373d';
 for(let i=0;i<6;i++){ctx.save();ctx.beginPath();ctx.arc(0,0,345-i*16,0,Math.PI*2);ctx.clip();ctx.fillStyle=moss;ctx.globalAlpha=.16;ctx.fillRect(-350,-350,700,700);ctx.restore();}
 const ritual=gyReady('ritual');if(ritual)ctx.drawImage(ritual,-150,-150,300,300);
 // A continuous stone footing, entirely on the textured map.
 const edge=h-GY_FENCE.inset;
 ctx.save();ctx.lineJoin='miter';ctx.strokeStyle='rgba(12,10,16,.48)';ctx.lineWidth=GY_FENCE.baseHalf*2+10;ctx.strokeRect(-edge,-edge,edge*2,edge*2);
 ctx.strokeStyle=gyPattern('cracked')||'#48434c';ctx.lineWidth=GY_FENCE.baseHalf*2;ctx.strokeRect(-edge,-edge,edge*2,edge*2);
 ctx.strokeStyle='rgba(128,115,132,.36)';ctx.lineWidth=3;ctx.strokeRect(-edge+GY_FENCE.baseHalf,-edge+GY_FENCE.baseHalf,(edge-GY_FENCE.baseHalf)*2,(edge-GY_FENCE.baseHalf)*2);ctx.restore();
}

// Continuous gothic enclosure. Render only visible spans; all four sides share the same posts,
// coping and wrought-iron rails. Top and bottom corners are exact shared endpoints.
function gyFenceSegments(){
 const edge=GRAVEYARD.half-GY_FENCE.inset,n=Math.ceil(edge*2/GY_FENCE.span),step=edge*2/n,out=[];
 for(let i=0;i<n;i++){
  const u=-edge+i*step,v=i===n-1?edge:-edge+(i+1)*step;
  out.push({ax:u,ay:-edge,bx:v,by:-edge,side:'north'},
   {ax:u,ay:edge,bx:v,by:edge,side:'south'},
   {ax:-edge,ay:u,bx:-edge,by:v,side:'west'},
   {ax:edge,ay:u,bx:edge,by:v,side:'east'});
 }
 return out;
}
let gyFenceCache=null;
function gyDrawFence(){
 const c=gyCamera(),H=GY_FENCE.height,segments=gyFenceCache||(gyFenceCache=gyFenceSegments());
 function line(x1,y1,x2,y2,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 }
 function quad(points,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();
 }
 function pillar(x,y,side){
  const w=26,hh=H+8,shift=side==='west'?-8:side==='east'?8:7;
  ctx.fillStyle='#25232b';ctx.fillRect(x-w/2-3,y-10,w+6,16);
  quad([[x-w/2,y],[x+w/2,y],[x+w/2,y-hh],[x-w/2,y-hh]],'#49444f');
  quad([[x+w/2,y],[x+w/2+shift,y-7],[x+w/2+shift,y-hh-7],[x+w/2,y-hh]],'#302d38');
  ctx.save();ctx.globalAlpha=.27;ctx.fillStyle=gyPattern('cracked')||'#77717c';ctx.fillRect(x-w/2,y-hh,w,hh);ctx.restore();
  for(let i=1;i<4;i++)line(x-w/2,y-i*16,x+w/2,y-i*16,'#292632',1.5);
  line(x-w/2+3,y-5,x-w/2+3,y-hh+4,'#69636d',2);
  quad([[x-18,y-hh],[x+18,y-hh],[x+14,y-hh-8],[x-14,y-hh-8]],'#68616c');
  quad([[x-14,y-hh-8],[x+14,y-hh-8],[x,y-hh-22]],'#514a5a');
  line(x,y-hh-21,x-11,y-hh-9,'#817585',1.4);
 }
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const visible=segments.filter(s=>Math.max(s.ax,s.bx)>=c.left-110&&Math.min(s.ax,s.bx)<=c.left+c.w+110&&Math.max(s.ay,s.by)>=c.top-110&&Math.min(s.ay,s.by)<=c.top+c.h+130);
 // Sort by ground depth: south rail is drawn over its supporting stones.
 visible.sort((p,q)=>Math.max(p.ay,p.by)-Math.max(q.ay,q.by));
 const posts=new Map();
 for(const s of visible){
  const {ax,ay,bx,by,side}=s,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),isSide=side==='west'||side==='east';
  const sx=isSide?(side==='west'?-9:9):0;
  // Broad plinth and capped low stone wall. Dark side face gives the ironwork depth.
  line(ax,ay-3,bx,by-3,'#211e28',26);
  line(ax,ay-10,bx,by-10,'#4c4651',22);
  line(ax,ay-17,bx,by-17,'#706876',7);
  const n=Math.max(2,Math.round(len/25));
  for(let i=1;i<n;i++){
   const t=i/n,x=ax+dx*t,y=ay+dy*t;
   if(isSide)line(x-8,y-10,x+8,y-10,'#322e38',1.4);
   else line(x,y-5,x,y-19,'#322e38',1.4);
  }
  // Two continuous rails with spear-tipped bars, including the side projections.
  for(const height of [25,49]){
   line(ax+sx,ay-height,bx+sx,by-height,'#201e29',6);
   line(ax+sx,ay-height-1,bx+sx,by-height-1,'#716674',2);
  }
  const bars=Math.max(4,Math.round(len/24));
  for(let i=1;i<bars;i++){
   const t=i/bars,x=ax+dx*t+sx,y=ay+dy*t;
   line(x,y-16,x,y-H,'#26232f',4);
   line(x-1,y-18,x-1,y-H+1,'#86778a',1.15);
   quad([[x-4,y-H+2],[x,y-H-8],[x+4,y-H+2],[x,y-H+5]],'#706573');
  }
  for(const [x,y] of [[ax,ay],[bx,by]])posts.set(x+':'+y,{x,y,side});
 }
 for(const p of [...posts.values()].sort((p,q)=>p.y-q.y))pillar(p.x,p.y,p.side);
 ctx.restore();
}

function gyDrawHazards(){
 for(const h of gy.hazards){if(!gyVisible(h.x,h.y))continue;ctx.save();ctx.fillStyle=h.delay>0?'rgba(234,95,145,.13)':'rgba(139,55,195,.26)';ctx.strokeStyle=h.delay>0?'#f787b0':'#b367eb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 if(boss&&boss.dashWarn>0){ctx.save();ctx.strokeStyle='rgba(239,95,120,.7)';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(boss.x,boss.y);ctx.lineTo(boss.x+boss.dashVx*.65,boss.y+boss.dashVy*.65);ctx.stroke();ctx.restore();}
}

function gyGroundObject(o){
 if(!gyVisible(o.x,o.y,260))return;
 if(o.used&&o.type.includes('chest')&&(o.openAge||0)>.42)return;
 const b=gyFootprint(o);if(!b)return;
 const rx=b.rx*1.5+13,ry=b.ry*1.45+12;
 ctx.save();ctx.translate(b.x,b.y+3);ctx.scale(rx,ry);
 const shadow=ctx.createRadialGradient(0,0,.12,0,0,1);
 shadow.addColorStop(0,'rgba(11,9,15,.53)');shadow.addColorStop(.58,'rgba(13,11,17,.32)');shadow.addColorStop(1,'rgba(15,13,19,0)');
 ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
 // Irregular soil around stone bases and wooden roots, with texture rather than a UI halo.
 const name=o.type==='tree'||o.type==='stump'?'moss':'cracked',pattern=gyPattern(name);
 if(pattern){
  for(let i=0;i<3;i++){const k=1-i*.17;ctx.save();ctx.beginPath();ctx.ellipse(b.x,b.y+1,(rx+9)*k,(ry+5)*k,0,0,Math.PI*2);ctx.clip();ctx.globalAlpha=.065;ctx.fillStyle=pattern;ctx.fillRect(b.x-rx-14,b.y-ry-12,(rx+14)*2,(ry+12)*2);ctx.restore();}
 }
}

function gyDrawObject(o){
 if(!gyVisible(o.x,o.y))return;
 const interactive=gy.objects.includes(o),shrine=['heal','power','guard','seal'].includes(o.type);
 if(o.used&&!shrine&&(o.openAge||0)>.42)return;
 const age=o.openAge||0,fade=o.used?(shrine?.47:Math.max(0,1-age/.42)):1;
 const h=gyHeight(o);
 if(interactive&&!o.used){
  const near=Math.hypot(player.x-o.x,player.y-o.y)<155;
  if(near||o.pending||o.ready){ctx.save();ctx.shadowColor=o.pending?'#c084fc':'#e6c77e';ctx.shadowBlur=near?12:5;ctx.globalAlpha=.32;gySprite(o.type,o.x,o.y,h,!!o.flip);ctx.restore();}
 }
 if(!gySprite(o.type,o.x,o.y,h,!!o.flip,fade)){
  ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#5a485e';ctx.fillRect(o.x-15,o.y-24,30,30);ctx.fillStyle='#f0d7b6';ctx.font='20px serif';ctx.textAlign='center';ctx.fillText(({chest:'▣',heal:'✚',power:'✦',guard:'◈',seal:'◎'})[o.type]||'◇',o.x,o.y);ctx.restore();
 }
 if(interactive&&!o.used&&Math.hypot(player.x-o.x,player.y-o.y)<140){
  ctx.save();ctx.font='600 12px Inter, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const label=gyObjectLabel(o),w=ctx.measureText(label).width+16;
  ctx.fillStyle='rgba(15,12,21,.88)';ctx.beginPath();ctx.roundRect(o.x-w/2,o.y+22,w,22,5);ctx.fill();
  ctx.fillStyle=o.pending?'#e4b7f9':'#f1e2bb';ctx.fillText(label,o.x,o.y+33);ctx.restore();
 }
}
function gyDrawPortal(o){
 if(!gyVisible(o.x,o.y))return;
 if(!gySprite('crypt',o.x,o.y,186))gyDrawObject({...o,height:186});
 const t=player.animTime||0;
 ctx.save();ctx.globalCompositeOperation='screen';
 const x=o.x,y=o.enterY-24,r=47;
 const glow=ctx.createRadialGradient(x,y,3,x,y,r);glow.addColorStop(0,'rgba(226,203,255,.55)');glow.addColorStop(.45,'rgba(158,82,238,.32)');glow.addColorStop(1,'rgba(120,58,200,0)');
 ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
 for(let i=0;i<7;i++){const a=i*2.399+t*.35,rr=13+i*3;ctx.fillStyle='rgba(215,187,255,.72)';ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72,1.8,0,Math.PI*2);ctx.fill();}
 ctx.restore();
 if(Math.hypot(player.x-o.x,player.y-o.enterY)<155){
  ctx.save();ctx.font='600 12px Inter, sans-serif';ctx.textAlign='center';ctx.fillStyle='#e5cfff';ctx.fillText('Teleport',o.x,o.enterY+25);ctx.restore();
 }
}
function gyDrawTeleportOverlay(){
 const p=gy.teleport;if(!p||(!p.active&&p.fx<=0))return;
 const a=p.active?(p.elapsed<.23?p.elapsed/.23:Math.max(0,1-(p.elapsed-.23)/.25))*.76:0;
 if(a>0){ctx.save();ctx.fillStyle='rgba(156,91,224,'+a+')';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}
 if(p.fx>0){const c=gyCamera(),x=(player.x-c.left)*c.scale,y=(player.y-c.top)*c.scale,r=(1-p.fx/.65)*100+20;ctx.save();const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(219,181,255,'+(p.fx*.45)+')');g.addColorStop(1,'rgba(142,63,220,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
}
function gyDrawTomb(t){if(gyVisible(t.x,t.y)&&!gySprite(t.asset||'grave1',t.x,t.y,gyHeight(t)))drawTombstone(t);}
function gyDrawEnemy(e){
 if(!gyVisible(e.x,e.y))return;
 const frame=Math.floor((e.animTime||0)*1.5)%2,n=['ghoul','skeleton','archer','wraith','gravedigger','necromancer'].includes(e.type)?e.type+'-'+frame:e.type;
 const h=['guardian','priestess'].includes(e.type)?118:e.isElite?84:e.type==='gravedigger'?70:58;
 if(!gySprite(n,e.x,e.y+Math.sin((e.animTime||0)*2)*1.5,h,player.x<e.x,e.hitFlash>0?.65:1)){
  const fallback=['wraith','necromancer','priestess','elite-wraith'].includes(e.type)?'archer':e.type==='gravedigger'||e.type==='guardian'||e.type==='elite-knight'?'skeleton':e.type;
  drawEnemyProcedural({...e,type:fallback});return;
 }
 if(e.isElite||e.hp<e.maxHp){ctx.fillStyle='#261d31';ctx.fillRect(e.x-22,e.y-h+3,44,4);ctx.fillStyle=e.isElite?'#e7b55c':'#d26979';ctx.fillRect(e.x-22,e.y-h+3,44*Math.max(0,e.hp/e.maxHp),4);}
}
function gyDrawBoss(b){if(!gySprite('malakor',b.x,b.y+Math.sin(b.animTime)*2,176,player.x<b.x))drawBossProcedural(b);}
function gyDrawHero(p){
 if(metaSave.activeHeroId!=='cultist'||!gyReady('cultist'))return false;
 const bob=Math.hypot(p.vx,p.vy)>1?Math.sin(p.animTime*2)*2:Math.sin(p.animTime)*.7;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(p.x,p.y+10,19,8,0,0,Math.PI*2);ctx.fill();ctx.restore();
 return gySprite('cultist',p.x,p.y+bob,77,p.facing<0,p.invulnTimer>0&&Math.floor(Date.now()/80)%2===0?.45:1);
}
function gyHeroImage(el,hero,full=false){
 if(!el)return;el.textContent=hero.icon;if(hero.id!=='cultist')return;
 const im=document.createElement('img');im.alt=hero.name;im.src=GY_ROOT+(full?'cultist-art':'cultist-portrait')+'.webp';im.style.cssText=full?'height:190px;max-width:100%;object-fit:contain;display:block;margin:auto':'width:44px;height:44px;object-fit:cover;border-radius:inherit';
 im.onerror=()=>{el.textContent=hero.icon;};el.textContent='';el.appendChild(im);
}
