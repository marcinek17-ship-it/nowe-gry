/* Authored Shadow Graveyard layout and world camera. */
const GY_PATHS=[
 [[-2560,0],[2560,0]],[[0,-2560],[0,2560]],
 [[-1680,-1520],[-1680,-650],[-970,-650],[-970,0]],
 [[1680,1520],[1680,650],[970,650],[970,0]],
 [[-1680,-650],[-1680,850],[-1100,850],[-1100,0]],
 [[0,-1030],[1260,-1030],[1260,0]],[[0,1200],[-1080,1200],[-1080,1880]]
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
 o('chest',-330,-1770);o('rune-chest',330,-1770);o('seal',0,-1950);
 // West: older graveyard.
 for(const y of [-380,-180,220,420,620])for(const x of [-2100,-1910])g((y+x)%3?'grave2':'cross',x,y);
 for(const y of [-480,740])for(const x of [-2150,-1950])d('fence',x,y,{height:72,flip:x===-1950});
 d('tree',-2270,-700,{height:180});d('tree',-2270,890,{height:162,flip:true});
 d('roots',-2200,910,{height:62,ground:true});d('bones',-1820,520,{height:40,ground:true});
 o('cursed-chest',-2010,70);o('chest',-1370,-470);
 // East: sanctuary court.
 d('angel',1510,-1470,{height:136});d('angel',1960,-1470,{height:136,flip:true});
 d('candles',1550,-1380,{height:46});d('candles',1920,-1380,{height:46});
 d('altar',1740,-1570,{height:100});o('heal',1740,-1190);o('power',2080,-1090);
 d('tree',2180,-1630,{height:175});d('tree',2240,-780,{height:148,flip:true});
 d('fountain',1740,-730,{height:95});o('guard',1740,-480);o('chest',1120,-850);
 // South: spacious battlefield and ritual sites.
 d('sarcophagus',-1350,1650,{height:92});d('sarcophagus',-1590,1650,{height:92});
 d('angel',-1470,1500,{height:130});o('cursed-chest',-1470,1790);
 o('seal',0,1980);d('bone-ritual',0,1820,{height:105,ground:true});
 o('heal',-770,1050);o('chest',770,1050);
 for(const x of [-640,-460,460])for(const y of [1450,1660,1870])g('grave2',x,y);
 // Exactly two crypts with clear front approaches and exit points.
 for(const [x,y] of [[-1680,-1520],[1680,1520]]){
  put(portals,'crypt',x,y,{enterY:y+42,exitY:y+132});
  d('candles',x-115,y+20,{height:43});d('candles',x+115,y+20,{height:43,flip:true});
  d('tree',x-245,y-160,{height:164});d('tree',x+245,y-160,{height:148,flip:true});
 }
 // Perimeter and sparse clusters.
 for(let x=-2320;x<=2320;x+=320){d('fence',x,-2400,{height:74,flip:x>0});d('fence',x,2440,{height:74,flip:x<0});}
 for(const side of [-1,1])for(let y=-2170;y<=2170;y+=435){d('tree',side*2390,y,{height:152+(Math.abs(y)%31),flip:side>0});d('rocks',side*2290,y+100,{height:43,ground:true});}
 for(const [x,y] of [[-930,-1830],[970,-1830],[-850,580],[830,450],[-1930,1280],[1940,-400],[1040,1980],[-1900,2050],[900,-370],[-920,-330]]){
  d('stump',x,y,{height:53});d('thorn',x+65,y+36,{height:43});d('bones',x-51,y+46,{height:30,ground:true});
 }
 return {decor,objects,graves,portals};
}
function gyTeleportUpdate(dt){
 const p=gy.teleport;
 p.cooldown=Math.max(0,p.cooldown-dt);p.fx=Math.max(0,p.fx-dt);
 if(p.active){
  p.elapsed+=dt;player.vx=player.vy=0;player.invulnTimer=Math.max(player.invulnTimer,.55);
  if(!p.moved&&p.elapsed>=.23){
   p.moved=true;const dest=gy.portals[p.dest];player.x=dest.x;player.y=dest.exitY;
   spawnParticles(player.x,player.y,'#d8b4fe',24);p.fx=.65;sound.playTone(420,'sine',.28,.2);
   const cam=gyCamera(),limit=Math.max(cam.w,cam.h)+850;
   for(const e of enemies)if(!e.isElite&&Math.hypot(e.x-player.x,e.y-player.y)>limit){const q=gyOffscreen();e.x=q.x;e.y=q.y;}
  }
  if(p.elapsed>=.48){p.active=false;p.cooldown=1.6;player.invulnTimer=Math.max(player.invulnTimer,.5);}
  return;
 }
 if(p.cooldown>0)return;
 const i=gy.portals.findIndex(o=>Math.hypot(player.x-o.x,player.y-o.enterY)<34);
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
