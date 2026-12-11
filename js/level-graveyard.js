/* Cmentarz Cieni — level-specific configuration and mechanics. */
const GRAVEYARD={id:1,hero:'cultist',duration:300,half:2560};
const gy={objects:[],decor:[],hazards:[],milestones:new Set(),power:0,guard:0,finished:false,portals:[],teleport:{active:false,cooldown:0,fx:0}};
const GY_ENEMIES={
 ghoul:[30,8,82,16,4],skeleton:[45,12,88,17,5],bat:[18,6,145,13,3],archer:[35,10,80,16,5],
 hound:[40,14,112,17,5],wraith:[60,12,92,18,6],gravedigger:[130,22,55,23,9],necromancer:[90,15,66,20,8],
 guardian:[650,20,72,34,45],priestess:[1100,24,85,33,65],'elite-knight':[260,18,85,24,20],'elite-wraith':[220,16,100,24,20]
};
const gyText=(pl,en)=>currentLang==='pl'?pl:en;
// Match the inner face of the stone perimeter, leaving room for the character radius.
const GY_WALL_MARGIN=GY_FENCE.inset+GY_FENCE.baseHalf+GY_FENCE.clearance;
const gyClamp=v=>Math.max(-GRAVEYARD.half+GY_WALL_MARGIN,Math.min(GRAVEYARD.half-GY_WALL_MARGIN,v));
function gySpawn(type,x,y,elite=false){
 const [base,dmg,speed,radius,xp]=GY_ENEMIES[type],hp=Math.round(base*(elite?1:1+Math.min(1.3,player.survivalTimer/260)));
 const e={type,x:gyClamp(x),y:gyClamp(y),hp,maxHp:hp,dmg,speed,radius,xp,isElite:elite,hitFlash:0,animTime:Math.random()*5,specialTimer:2+Math.random()*3,shootCooldown:1.5+Math.random()};
 const p=gyFreePoint(e.x,e.y,gyActorRadius(e));e.x=p.x;e.y=p.y;enemies.push(e);return e;
}
function gyPool(t){
 if(t<30)return ['ghoul','ghoul','skeleton'];
 if(t<60)return ['ghoul','skeleton','bat'];
 if(t<120)return ['ghoul','skeleton','bat','archer'];
 if(t<150)return ['skeleton','archer','hound','ghoul'];
 if(t<180)return ['hound','wraith','skeleton','archer'];
 if(t<240)return ['wraith','gravedigger','necromancer','archer','hound'];
 return ['ghoul','skeleton','bat','archer','hound','wraith','gravedigger','necromancer'];
}
function gyOffscreen(){
 const c=gyCamera(),h=GRAVEYARD.half-GY_WALL_MARGIN,options=[];
 if(c.left-100>=-h)options.push(()=>({x:Math.max(-h,c.left-100-Math.random()*130),y:gyClamp(c.top+Math.random()*c.h)}));
 if(c.left+c.w+100<=h)options.push(()=>({x:Math.min(h,c.left+c.w+100+Math.random()*130),y:gyClamp(c.top+Math.random()*c.h)}));
 if(c.top-100>=-h)options.push(()=>({x:gyClamp(c.left+Math.random()*c.w),y:Math.max(-h,c.top-100-Math.random()*130)}));
 if(c.top+c.h+100<=h)options.push(()=>({x:gyClamp(c.left+Math.random()*c.w),y:Math.min(h,c.top+c.h+100+Math.random()*130)}));
 if(options.length)return options[Math.floor(Math.random()*options.length)]();
 return [{x:-h,y:-h},{x:h,y:-h},{x:-h,y:h},{x:h,y:h}].sort((a,b)=>Math.hypot(b.x-player.x,b.y-player.y)-Math.hypot(a.x-player.x,a.y-player.y))[0];
}
function gyReset(){
 const l=gyLayout();
 Object.assign(gy,{objects:l.objects,decor:l.decor,portals:l.portals,hazards:[],milestones:new Set(),power:0,guard:0,finished:false,teleport:{active:false,cooldown:0,fx:0}});
 tombstones=l.graves;gyBuildFootprints();
}
function gyDamage(dmg){
 if(currentState!==STATE.PLAYING||player.invulnTimer>0)return;
 player.hp-=Math.max(1,dmg*(gy.guard>0?.6:1));player.invulnTimer=.45;screenShakeTime=.2;sound.playHit();
 if(player.hp<=0){
  if(player.revivesLeft>0){player.revivesLeft--;player.hp=Math.round(player.maxHp*.5);player.invulnTimer=2;showToast(gyText('Odrodzenie duszy!','Soul resurrection!'));}
  else handleGameOver(false);
 }
}
function gyHazard(x,y,r,delay,active,dmg,kind='ritual'){gy.hazards.push({x,y,r,delay,active,dmg,kind});}
function gyReward(o){
 const roll=Math.random();let message='';
 if(o.type==='heal'){
  const hp=player.hp;player.hp=Math.min(player.maxHp,player.hp+player.maxHp*.3);
  message='+'+Math.round(player.hp-hp)+' HP';sound.playHeal();
 }else if(o.type==='power'){gy.power=20;message=gyText('+25% obrażeń · 20 s','+25% damage · 20 s');}
 else if(o.type==='guard'){gy.guard=15;message=gyText('−40% otrzymywanych obrażeń · 15 s','−40% damage taken · 15 s');}
 else if(o.ready||o.type==='rune-chest'||o.type==='elite-chest'){
  const xp=o.type==='rune-chest'?40:25;player.xp+=xp;player.goldRun+=25;
  message='+'+xp+' XP · +25 '+gyText('złota','gold');checkLevelUp();
 }else if(roll<.35){const n=18+Math.floor(Math.random()*13);player.goldRun+=n;message='+'+n+' '+gyText('złota','gold');}
 else if(roll<.65){player.xp+=15;message='+15 XP';checkLevelUp();}
 else if(roll<.85){const hp=player.hp;player.hp=Math.min(player.maxHp,player.hp+player.maxHp*.2);message='+'+Math.round(player.hp-hp)+' HP';}
 else if(roll<.95){gy.power=12;message=gyText('+25% obrażeń · 12 s','+25% damage · 12 s');}
 else{vacuumActiveTimer=4;vacuumOrigin={x:player.x,y:player.y};message=gyText('Przyciąganie dusz · 4 s','Soul magnet · 4 s');}
 sound.playCoin();spawnParticles(o.x,o.y,'#e8c879',12);spawnDamageNumber(o.x,o.y-20,message,'#f5d894');showToast(message);
}
function gyUpdate(dt){
 gy.power=Math.max(0,gy.power-dt);gy.guard=Math.max(0,gy.guard-dt);
 player.x=gyClamp(player.x);player.y=gyClamp(player.y);
 gyTeleportUpdate(dt);
 const t=player.survivalTimer;
 for(const [at,type] of [[90,'guardian'],[210,'priestess']]){
  if(t>=at&&!gy.milestones.has(type)){
   gy.milestones.add(type);const p=gyOffscreen();gySpawn(type,p.x,p.y,true);
   sound.playEliteAlert();showToast(type==='guardian'?gyText('Strażnik Krypty!','Crypt Guardian!'):gyText('Kapłanka Cienia!','Shadow Priestess!'));
  }
 }
 for(const [at,name] of [[120,'fog'],[150,'graves'],[270,'ritual']]){
  if(t>=at&&!gy.milestones.has(name)){
   gy.milestones.add(name);
   if(name==='graves'){
    for(const g of tombstones.filter(g=>Math.hypot(g.x-player.x,g.y-player.y)<700).slice(0,6))gySpawn('skeleton',g.x,g.y+30);
    showToast(gyText('Przebudzenie grobów!','Graves awaken!'));
   }else{
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;gyHazard(gyClamp(player.x+Math.cos(a)*140),gyClamp(player.y+Math.sin(a)*140),95,1.3,name==='fog'?12:6,8,name);}
    showToast(name==='fog'?gyText('Przeklęta mgła!','Cursed fog!'):gyText('Mroczny rytuał!','Dark ritual!'));
   }
  }
 }
 for(const o of gy.objects){
  if(o.used){o.openAge=(o.openAge||0)+dt;continue;}
  if(o.pending){if(o.group.every(e=>e.hp<=0||!enemies.includes(e))){o.pending=false;o.ready=true;}continue;}
  if(gy.teleport.active)continue;
  if(!gyCanInteract(o))continue;
  if(!o.ready&&(o.type==='cursed-chest'||o.type==='seal')){
   o.pending=true;o.group=[];const n=o.type==='seal'?7:5;
   for(let i=0;i<n;i++){const a=i*2*Math.PI/n;o.group.push(gySpawn(i%3===0?'skeleton':'ghoul',o.x+Math.cos(a)*110,o.y+Math.sin(a)*110));}
   showToast(gyText('Pokonaj strażników!','Defeat the guardians!'));continue;
  }
  o.used=true;o.openAge=0;gyNavVersion++;gyReward(o);if(currentState!==STATE.PLAYING)return;
 }
 for(let i=gy.hazards.length-1;i>=0;i--){
  const h=gy.hazards[i];if(h.delay>0){h.delay-=dt;continue;}h.active-=dt;
  if(Math.hypot(player.x-h.x,player.y-h.y)<h.r)gyDamage(h.dmg);
  if(h.active<=0)gy.hazards.splice(i,1);
 }
}
function gySpecial(en,dt,d){
 en.specialTimer=(en.specialTimer??3)-dt;
 if(en.specialTimer>0)return;
 if(en.type==='hound'&&d<260){en.specialTimer=4;en.chargeTime=.45;}
 if(['gravedigger','guardian'].includes(en.type)&&d<180){en.specialTimer=4;gyHazard(en.x,en.y,en.type==='guardian'?115:75,.85,.35,en.dmg+4,'slam');}
 if(['necromancer','priestess','elite-wraith'].includes(en.type)&&d<480){
  en.specialTimer=5;
  if(enemies.length<75)for(let i=0;i<(en.type==='priestess'?3:1);i++)gySpawn('skeleton',en.x+Math.cos(i*2.1)*50,en.y+Math.sin(i*2.1)*50);
  if(en.type!=='necromancer')gyHazard(player.x,player.y,80,1.2,2.4,12);
 }
}
function gyDefeated(en){if(['guardian','priestess'].includes(en.type)){const p=gyFreePoint(en.x,en.y,44),o={...p,type:'elite-chest',used:false};gy.objects.push(o);gyAddFoot(o);}}
function gyBoss(dt){
 if(!boss)return;
 boss.animTime+=dt*3;boss.attackTimer+=dt;boss.dashTimer+=dt;
 const phase=boss.hp<=boss.maxHp*.35?3:boss.hp<=boss.maxHp*.7?2:1;
 if(phase!==boss.phase){boss.phase=phase;screenShakeTime=.35;showToast(gyText('Malakor: faza ','Malakor: phase ')+phase);
  document.getElementById('bossPhaseText').innerText=gyText('Faza ','Phase ')+phase;
  for(let k=0;k<4;k++){const a=k*Math.PI/2;gySpawn('skeleton',boss.x+Math.cos(a)*90,boss.y+Math.sin(a)*90);}
 }
 let dx=player.x-boss.x,dy=player.y-boss.y,d=Math.hypot(dx,dy)||1;
 if(boss.dashWarn>0){boss.dashWarn-=dt;if(boss.dashWarn<=0){boss.isDashing=true;boss.dashDuration=.65;}}
 else if(boss.isDashing){gyMoveActor(boss,boss.dashVx*dt,boss.dashVy*dt);boss.dashDuration-=dt;if(boss.dashDuration<=0)boss.isDashing=false;}
 else{
  if(d>90)gyChase(boss,dx,dy,(78+phase*12)*dt);
  if(boss.dashTimer>=7-phase*.7&&d<430){boss.dashTimer=0;boss.dashWarn=.8;boss.dashVx=dx/d*340;boss.dashVy=dy/d*340;}
 }
 if(boss.attackTimer>=4-phase*.6){boss.attackTimer=0;const ang=Math.atan2(dy,dx),n=5+phase*2;
  for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*.23;enemyProjectiles.push({x:boss.x,y:boss.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,angle:a,dmg:14+phase*2,radius:8,life:3.2,type:'void_bolt'});}
  if(phase>=2)gyHazard(player.x,player.y,90,1.2,phase===3?3:1.5,16);
  if(phase===3)for(let i=0;i<3;i++){const a=i*Math.PI*2/3;gyHazard(boss.x+Math.cos(a)*130,boss.y+Math.sin(a)*130,72,1.25,2,18);}
 }
 boss.x=gyClamp(boss.x);boss.y=gyClamp(boss.y);
 document.getElementById('bossHpFill').style.width=Math.max(0,boss.hp/boss.maxHp*100)+'%';
 if(Math.hypot(player.x-boss.x,player.y-boss.y)<boss.radius+16)gyDamage(24+phase*3);
}
