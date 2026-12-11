/* Authored Shadow Graveyard layout and world camera. */
// Fence footprint and collision share these dimensions, not sprite extents.
const GY_FENCE={inset:96,baseHalf:19,clearance:23,height:60,span:190};
const GY_PATHS=[
 [[-2250,0],[2250,0]],[[0,-2250],[0,2250]],
 [[-1680,-1520],[-1680,-650],[-970,-650],[-970,0]],
 [[1680,1520],[1680,650],[970,650],[970,0]],
 [[-1680,-650],[-1680,850],[-1100,850],[-1100,0]],
 [[0,-1030],[1260,-1030],[1260,0]],[[0,1200],[-1080,1200],[-1080,1880]],
 [[1260,-1030],[1740,-1030]], [[0,-1950],[-900,-1950]], [[-1680,850],[-1430,850],[-1430,1050]], [[970,650],[1850,650],[1850,1020]]
];
function gyCamera(x=player.x,y=player.y,w=canvas.width,h=canvas.height){
 const half=GRAVEYARD.half,size=half*2,scale=Math.max(1,w/size,h/size),vw=w/scale,vh=h/scale;
 return {scale,w:vw,h:vh,left:Math.max(-half,Math.min(half-vw,x-vw/2)),top:Math.max(-half,Math.min(half-vh,y-vh/2))};
}
function gyScreenToWorld(x,y){const c=gyCamera();return {x:c.left+x/c.scale,y:c.top+y/c.scale};}
function gyLayout(){
 const decor=[],objects=[],graves=[],portals=[];
 const put=(list,type,x,y,extra={})=>{const o={type,x,y,...extra};list.push(o);return o;};
 const d=(type,x,y,extra)=>put(decor,type,x,y,extra);
 const o=(type,x,y)=>put(objects,type,x,y,{used:false});
 const g=(asset,x,y)=>put(graves,'grave',x,y,{asset,hp:35,maxHp:35,radius:20});
 d('angel',-260,-260,{height:126});d('angel',260,-260,{height:126,flip:true});
 d('candles',-170,-230,{height:36});d('candles',170,-230,{height:36,flip:true});
 d('stone-circle',0,-470,{height:100,ground:true});
 // North: orderly burial court.
 for(const x of [-630,-440,440,630])for(const y of [-1850,-1650,-1450,-1250])g((Math.abs(x)+Math.abs(y))%3===0?'cross':'grave1',x,y);
 for(const x of [-640,-430,430,640])d('sarcophagus',x,-2050,{height:90});
 d('angel',-260,-2100,{height:140});d('angel',260,-2100,{height:140,flip:true});
 o('chest',-310,-1740);o('rune-chest',310,-1740);o('seal',0,-1950);
 o('heal',-900,-2050);o('guard',920,-2100);o('chest',-1240,-2050);
 d('candles',-980,-2050,{height:35});d('candles',1000,-2100,{height:35,flip:true});
 for(const x of [-1150,-960])for(const y of [-1390,-1180])g('grave1',x,y);
 // West: older graveyard.
 for(const y of [-380,-180,220,420,620])for(const x of [-2100,-1910])g((y+x)%3?'grave2':'cross',x,y);
 for(const y of [-480,740])for(const x of [-2150,-1950])d('fence',x,y,{height:72,flip:x===-1950});
 d('tree',-2180,-700,{height:154});d('tree',-2180,890,{height:142,flip:true});
 d('roots',-2100,960,{height:55,ground:true});d('bones',-1820,520,{height:40,ground:true});
 o('cursed-chest',-2010,70);o('chest',-1370,-470);
 o('heal',-1430,1050);o('power',-1440,390);o('chest',-1950,1100);
 d('candles',-1515,1050,{height:34});d('candles',-1355,390,{height:34});
 // East: sanctuary court.
 d('angel',1510,-1470,{height:136});d('angel',1960,-1470,{height:136,flip:true});
 d('candles',1550,-1380,{height:46});d('candles',1920,-1380,{height:46});
 d('altar',1740,-1570,{height:100});o('heal',1740,-1190);o('power',2080,-1090);
 d('tree',2180,-1630,{height:150});d('tree',2170,-780,{height:134,flip:true});
 d('fountain',1740,-730,{height:95});o('guard',1740,-480);o('chest',1420,-850);
 o('chest',2090,300);for(const x of [1940,2150])for(const y of [580,800,1020])g(y===800?'urn':'grave2',x,y);
 // South: spacious battlefield and ritual sites.
 d('sarcophagus',-1350,1650,{height:92});d('sarcophagus',-1590,1650,{height:92});
 d('angel',-1470,1500,{height:130});o('cursed-chest',-1470,1790);
 o('seal',0,1980);d('bone-ritual',0,1820,{height:105,ground:true});
 o('heal',-770,1050);o('chest',770,1050);o('chest',1160,2120);o('rune-chest',1240,1270);
 d('candles',-855,1050,{height:35});
 for(const x of [-640,-460,460])for(const y of [1450,1660,1870])g('grave2',x,y);
 for(const x of [-2110,-1900])for(const y of [1480,1690,1900])g(y===1690?'urn':'grave2',x,y);
 g('urn',810,1830);
 // Exactly two crypts with clear front approaches and exit points.
 for(const [x,y] of [[-1680,-1520],[1680,1520]]){
  put(portals,'crypt',x,y,{enterY:y+42,exitY:y+132});
  d('candles',x-115,y+20,{height:43});d('candles',x+115,y+20,{height:43,flip:true});
  d('tree',x-245,y-160,{height:164});d('tree',x+245,y-160,{height:148,flip:true});
 }
 // Leave an uninterrupted strip between the fence and the nearest large silhouettes.
 // The connected outer fence is rendered separately; broken fence sprites remain inside the old cemetery.
 for(const side of [-1,1])for(const y of [-2090,-1170,-260,1180,2110]){
  d('tree',side*2210,y,{height:132+(Math.abs(y)%19),flip:side>0});
  d('rocks',side*2300,y+86,{height:32,ground:true});
 }
 for(const y of [-2200,2260])for(const x of [-1620,-820,820,1620]){
  d('thorn',x,y,{height:46,flip:x>0});d('rocks',x+70,y+36,{height:34,ground:true});
 }
 for(const [x,y] of [[-930,-1830],[970,-1830],[-850,580],[830,450],[-1930,1280],[1940,-400],[1040,1980],[-1900,2050],[900,-370],[-920,-330]]){
  d('stump',x,y,{height:53});d('thorn',x+65,y+36,{height:43});d('bones',x-51,y+46,{height:30,ground:true});
 }
 // Set chest bases in small matching rubble/ivy clusters, never on a hard obstacle.
 for(const item of objects.filter(o=>o.type.includes('chest'))){
  d('rocks',item.x-47,item.y+8,{height:19,ground:true});
  d('bones',item.x+43,item.y+12,{height:16,ground:true,flip:true});
 }
 return {decor,objects,graves,portals};
}
function gyTeleportUpdate(dt){
 const p=gy.teleport;
 p.cooldown=Math.max(0,p.cooldown-dt);p.fx=Math.max(0,p.fx-dt);
 if(p.active){
  p.elapsed+=dt;player.vx=player.vy=0;player.invulnTimer=Math.max(player.invulnTimer,.55);
  if(!p.moved&&p.elapsed>=.23){
   p.moved=true;const dest=gy.portals[p.dest],exit=gyFreePoint(dest.x,dest.exitY,14);player.x=exit.x;player.y=exit.y;
   spawnParticles(player.x,player.y,'#d8b4fe',24);p.fx=.65;sound.playTone(420,'sine',.28,.2);
   const cam=gyCamera(),limit=Math.max(cam.w,cam.h)+850;
   for(const e of enemies)if(!e.isElite&&Math.hypot(e.x-player.x,e.y-player.y)>limit){const q=gyOffscreen(),free=gyFreePoint(q.x,q.y,gyActorRadius(e));e.x=free.x;e.y=free.y;}
  }
  if(p.elapsed>=.48){p.active=false;p.cooldown=1.6;player.invulnTimer=Math.max(player.invulnTimer,.5);}
  return;
 }
 if(p.cooldown>0)return;
 const i=gy.portals.findIndex(o=>Math.hypot(player.x-o.x,player.y-o.enterY)<30);
 if(i<0)return;
 Object.assign(p,{active:true,elapsed:0,moved:false,dest:1-i,fx:0});
 player.vx=player.vy=0;player.invulnTimer=Math.max(player.invulnTimer,.6);
 spawnParticles(player.x,player.y,'#c084fc',22);sound.playTone(220,'sine',.24,.2);
 showToast(gyText('Przejście przez kryptę','Crypt passage'));
}
function gyObjectLabel(o){
 const pl=currentLang==='pl';
 const names={chest:['Skrzynia','Chest'],'cursed-chest':['Przeklęta skrzynia','Cursed chest'],'rune-chest':['Runiczna skrzynia','Rune chest'],'elite-chest':['Nagroda strażników','Guardian reward'],heal:['Kapliczka leczenia','Healing shrine'],power:['Ołtarz mocy','Power altar'],guard:['Ołtarz ochrony','Protection altar'],seal:['Pieczęć rytuału','Ritual seal']};
 if(o.pending)return pl?'Pokonaj strażników':'Defeat the guardians';
 if(o.ready)return pl?'Odbierz nagrodę':'Claim reward';
 return (names[o.type]||['',''])[pl?0:1];
}
