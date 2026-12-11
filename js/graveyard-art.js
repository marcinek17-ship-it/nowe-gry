/* Approved local WebP assets; procedural fallback when not installed. */
const GY_ROOT='assets/graveyard/',gyImages={};
const gyNames=['soil','cracked','grass','path','moss','ritual','grave1','grave2','cross','crypt','angel','sarcophagus','tree','stump','thorn','roots','fence','bones','candles','rocks','tainted','chest','cursed-chest','rune-chest','elite-chest','urn','heal','power','guard','seal','guardian','priestess','malakor','cultist','cultist-art','cultist-portrait','elite-knight','elite-wraith',...['ghoul','skeleton','archer','wraith','gravedigger','necromancer'].flatMap(n=>[n+'-0',n+'-1'])];
if(typeof Image!=='undefined')for(const name of gyNames){const im=new Image();im.src=GY_ROOT+name+'.webp';gyImages[name]=im;}
function gyReady(n){const im=gyImages[n];return im&&im.complete&&im.naturalWidth>0?im:null;}
function gySprite(n,x,y,h,flip=false,alpha=1){
 const im=gyReady(n);if(!im)return false;const w=h*im.naturalWidth/im.naturalHeight;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.globalAlpha*=alpha;ctx.drawImage(im,-w/2,-h+12,w,h);ctx.restore();return true;
}
function gyVisible(x,y,p=180){return Math.abs(x-player.x)<canvas.width/2+p&&Math.abs(y-player.y)<canvas.height/2+p;}
function gyHash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);}
function gyDrawGround(){
 const size=256,h=GRAVEYARD.half,sx=Math.floor((player.x-canvas.width/2)/size),sy=Math.floor((player.y-canvas.height/2)/size);
 ctx.fillStyle='#100c17';ctx.fillRect(player.x-canvas.width/2-20,player.y-canvas.height/2-20,canvas.width+40,canvas.height+40);
 ctx.save();ctx.beginPath();ctx.rect(-h,-h,2*h,2*h);ctx.clip();
 for(let y=sy;y<=sy+Math.ceil(canvas.height/size)+1;y++)for(let x=sx;x<=sx+Math.ceil(canvas.width/size)+1;x++){
  const px=x*size,py=y*size,n=gyHash(x,y),path=x===-1||x===0||y===-1||y===0;
  const name=path?'path':n<.5?'soil':n<.72?'grass':n<.87?'cracked':'moss',im=gyReady(name);
  if(im)ctx.drawImage(im,px,py,size+1,size+1);
  else{ctx.fillStyle=path?'#29242d':n<.5?'#211c27':'#25212a';ctx.fillRect(px,py,size+1,size+1);}
 }
 const ritual=gyReady('ritual');if(ritual)ctx.drawImage(ritual,-125,-125,250,250);
 ctx.restore();ctx.strokeStyle='#75608b';ctx.lineWidth=7;ctx.strokeRect(-h,-h,h*2,h*2);
}
function gyDrawHazards(){
 for(const h of gy.hazards){if(!gyVisible(h.x,h.y))continue;ctx.save();ctx.fillStyle=h.delay>0?'rgba(234,95,145,.13)':'rgba(139,55,195,.26)';ctx.strokeStyle=h.delay>0?'#f787b0':'#b367eb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 if(boss&&boss.dashWarn>0){ctx.save();ctx.strokeStyle='rgba(239,95,120,.7)';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(boss.x,boss.y);ctx.lineTo(boss.x+boss.dashVx*.65,boss.y+boss.dashVy*.65);ctx.stroke();ctx.restore();}
}
function gyDrawObject(o){
 if(o.used||!gyVisible(o.x,o.y))return;
 const h=['crypt','angel','tree'].includes(o.type)?150:['fence','sarcophagus','stump','thorn','tainted'].includes(o.type)?85:62;
 if(!gySprite(o.type,o.x,o.y,h,false,o.pending?.65:1)){
  ctx.fillStyle=o.pending?'#c16bde':'#5a485e';ctx.beginPath();ctx.arc(o.x,o.y,18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0d7b6';ctx.font='20px serif';ctx.textAlign='center';ctx.fillText(({chest:'▣',heal:'✚',power:'✦',guard:'◈',seal:'◎'})[o.type]||'◇',o.x,o.y+5);
 }
 if(gy.objects.includes(o)){ctx.save();ctx.strokeStyle=o.pending?'#f472b6':'rgba(222,185,100,.7)';ctx.beginPath();ctx.ellipse(o.x,o.y+9,25,11,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
function gyDrawTomb(t){if(gyVisible(t.x,t.y)&&!gySprite(t.asset||'grave1',t.x,t.y,58))drawTombstone(t);}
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
