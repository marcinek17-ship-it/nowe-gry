export const DATA = (function makeData(){
const towers=[
["archer","Łucznicza","Archer",100,12,1.5,3.5,"physical",1,["Wielostrzał","Multishot","Strzelec wyborowy","Marksman"],"#d7af62",1],
["cannon","Działo","Cannon",160,45,.6,3,"physical",0,["Wielka eksplozja","Big blast","Pociski kasetowe","Cluster shot"],"#aeb8bf",1],
["ice","Lodu","Frost",125,8,1,3.5,"ice",0,["Zamrażanie","Deep freeze","Lodowa aura","Frost aura"],"#8fe8ff",2],
["fire","Ognia","Fire",150,15,1,3,"fire",0,["Rozprzestrzenianie ognia","Wildfire","Silne podpalenie","Inferno"],"#ff8452",4],
["crossbow","Kusznicza","Crossbow",175,65,.5,4.5,"physical",1,["Przebijające pociski","Piercing bolts","Niszczyciel pancerza","Armor breaker"],"#c4a080",6],
["lightning","Błyskawic","Lightning",200,25,.8,3.5,"electric",1,["Burza łańcuchowa","Chain storm","Porażenie","Shock"],"#f6d766",8],
["poison","Trucizny","Poison",145,10,1,3.5,"poison",0,["Zarażenie","Contagion","Osłabienie","Weakness"],"#a5de65",9],
["arcane","Magii tajemnej","Arcane",225,55,.8,4,"magic",1,["Magiczna eksplozja","Arcane blast","Skoncentrowany promień","Focus beam"],"#bb93fb",11],
["nature","Natury","Nature",180,15,.8,3,"magic",0,["Magiczne korzenie","Magic roots","Leśni obrońcy","Forest guardians"],"#80c18a",14],
["support","Wsparcia","Support",150,0,0,3,"magic",0,["Potęga","Might","Przyspieszenie","Haste"],"#ffe9a1",17]
].map(([id,pl,en,cost,damage,rate,range,type,air,spec,color,unlock])=>({id,pl,en,cost,damage,rate,range,type,air,spec,color,unlock}));
const enemies=[
["goblin","Goblin","Goblin",60,1,10,1,"#7ab84c"],["wolf","Wilk","Wolf",35,1.9,8,1,"#aeb2bc"],["orc","Ork","Orc",220,.7,20,2,"#68904a"],["knight","Opancerzony rycerz","Armored knight",180,.8,22,2,"#c4cbd7"],["mage","Mroczny mag","Dark mage",130,1,18,1,"#a587d8"],["troll","Troll","Troll",350,.6,35,3,"#7e9773"],["skeleton","Szkielet","Skeleton",75,1.1,12,1,"#eee4c9"],["ghost","Duch","Ghost",110,1.3,16,1,"#b3dfec"],["bat","Nietoperz","Bat",55,1.7,10,1,"#9f86af"],["shaman","Szaman","Shaman",150,.9,25,2,"#b8b25e"],["spider","Pająk","Spider",120,1.2,18,1,"#a96a5e"],["golem","Lodowy golem","Ice golem",400,.6,40,3,"#93daf9"],["elemental","Ognisty żywiołak","Fire elemental",250,1,30,2,"#ff7543"],["assassin","Cienisty zabójca","Shadow assassin",140,1.5,25,2,"#866ca0"],["sentinel","Runiczny strażnik","Runic sentinel",450,.7,45,3,"#ce9efc"],
["bigorc","Wielki Ork","Great Orc",1800,.5,150,5,"#85ab43"],["king","Król Goblinów","Goblin King",4500,.38,300,99,"#e3bd51"],["beast","Lodowa Bestia","Ice Beast",8000,.42,400,5,"#93eaff"],["frostking","Król Mrozu","Frost King",15000,.34,600,99,"#7dc5fd"],["demon","Demon Ognia","Fire Demon",25000,.4,800,5,"#ff6c48"],["dragon","Pradawny Smok","Ancient Dragon",45000,.3,1200,99,"#e99957"]
].map(([id,pl,en,hp,speed,gold,leak,color],i)=>({id,pl,en,hp,speed,gold,leak,color,boss:i>=15,main:i>=15&&i%2===0,air:id==="bat"}));
const powers=[
["meteor","Deszcz meteorów","Meteor shower",60,3,2.4],["blizzard","Lodowa burza","Blizzard",45,7,3],["wrath","Gniew niebios","Heaven's wrath",50,12,3],["roots","Magiczne korzenie","Magic roots",40,16,3],["guards","Przywołanie strażników","Summon guards",60,19,1.5],["rage","Szał bojowy","Battle rage",55,22,3],["time","Zakrzywienie czasu","Time warp",90,26,3],["shield","Święta tarcza","Holy shield",120,28,0]
].map(([id,pl,en,cd,unlock,range])=>({id,pl,en,cd,unlock,range}));
const chapters=[["Zielone Królestwo","Green Kingdom"],["Mroźne Ziemie","Frozen Lands"],["Kraina Popiołu","Ashlands"]];
const talentNames=[["Obrażenia fizyczne","Physical damage"],["Magiczne obrażenia","Magic damage"],["Szybkość ataku","Attack speed"],["Zasięg","Range"],["Przebicie pancerza","Armor penetration"],["Odnowienie mocy","Power cooldown"],["Siła mocy","Power damage"],["Czas efektów","Effect duration"],["Obszar mocy","Power radius"],["Podpalenie i trucizna","Damage over time"],["Początkowe złoto","Starting gold"],["Nagrody za wrogów","Enemy rewards"],["Premia za falę","Wave reward"],["Zwrot sprzedaży","Sell refund"],["Koszt ulepszeń","Upgrade cost"],["Życie bazy","Base health"],["Ochrona bazy","Base protection"],["Spowolnienie","Slow strength"],["Strażnicy","Guard strength"],["Ostatnia ochrona","Emergency shield"]];
const names=[["Leśna brama","Forest gate"],["Zakole rzeki","River bend"],["Stary trakt","Old road"],["Kamienny most","Stone bridge"],["Obóz orków","Orc camp"],["Ruiny opactwa","Abbey ruins"],["Dwie strażnice","Twin outposts"],["Szlak kupców","Merchant trail"],["Zielony labirynt","Green maze"],["Korona goblinów","Goblin crown"],["Biała przełęcz","White pass"],["Zamarznięty trakt","Frozen road"],["Runiczne jezioro","Runic lake"],["Bramy lodu","Ice gates"],["Legowisko bestii","Beast lair"],["Śnieżny fort","Snow fort"],["Ukryta dolina","Hidden valley"],["Zimowe rozstaje","Winter crossroads"],["Lodowy labirynt","Ice maze"],["Tron mrozu","Frozen throne"],["Czarny trakt","Black road"],["Popielny wąwóz","Ash ravine"],["Krąg lawy","Lava circle"],["Kryształowa forteca","Crystal fortress"],["Brama demona","Demon gate"],["Spalony las","Burnt forest"],["Podziemna brama","Underground gate"],["Trzy fronty","Three fronts"],["Serce wulkanu","Volcano heart"],["Smoczy tron","Dragon throne"]];
const layouts=[
["0,4 4,4 4,7 10,7 10,3 15,3"],
["0,2 5,2 5,6 9,6 9,8 15,8"],
["0,7 3,7 3,2 8,2 8,5 12,5 12,8 15,8"],
["0,5 5,5 5,2 10,2 10,5 15,5","0,8 4,8 4,5 5,5 5,2 10,2 10,5 15,5"],
["0,3 3,3 3,8 12,8 12,2 15,2"],
["0,1 7,1 7,5 3,5 3,8 15,8"],
["0,2 6,2 6,4 11,4 11,7 15,7","0,7 3,7 3,4 6,4 11,4 11,7 15,7"],
["0,4 3,4 3,1 11,1 11,6 15,6","0,4 3,4 3,8 10,8 10,6 15,6"],
["0,8 2,8 2,2 5,2 5,6 9,6 9,2 13,2 13,7 15,7"],
["0,5 2,5 2,1 12,1 12,8 5,8 5,5 15,5"],
["0,1 4,1 4,6 11,6 11,3 15,3"],
["0,7 5,7 5,1 9,1 9,4 15,4"],
["0,3 3,3 3,7 8,7 8,2 15,2","0,3 3,3 3,1 11,1 11,2 15,2"],
["0,2 2,2 2,7 5,7 9,2 12,2 12,7 15,7"],
["0,8 4,8 4,3 11,3 11,8 15,8"],
["0,1 2,1 2,7 6,7 6,3 12,3 12,8 15,8"],
["0,4 5,4 5,1 12,1 12,6 15,6","0,8 8,8 8,4 12,4 12,6 15,6"],
["0,2 7,2 7,7 15,7","0,7 4,7 4,5 12,5 12,2 15,2"],
["0,5 3,5 3,1 8,1 8,7 12,7 12,2 15,2"],
["0,8 2,8 2,2 13,2 13,6 6,6 6,4 15,4"],
["0,2 4,2 4,8 10,8 10,3 15,3"],
["0,7 2,7 2,3 9,3 9,8 15,8","0,1 7,1 7,3 9,3 9,8 15,8"],
["0,5 3,5 3,1 12,1 12,8 15,8"],
["0,1 3,1 3,5 5,5 10,2 13,2 13,8 15,8","0,7 4,7 4,3 8,3 8,8 15,8"],
["0,4 2,4 2,8 8,8 8,1 13,1 13,5 15,5"],
["0,1 5,1 5,5 2,5 2,8 11,8 11,3 15,3"],
["0,3 2,3 2,7 5,7 10,2 12,2 12,6 15,6","0,8 3,8 3,4 7,4 7,8 12,8 12,5 15,5"],
["0,1 6,1 6,4 15,4","0,4 3,4 3,7 15,7","0,8 1,8 1,2 11,2 11,4 15,4"],
["0,7 3,7 3,2 7,2 7,8 11,8 11,1 15,1"],
["0,4 2,4 2,1 13,1 13,8 4,8 4,5 15,5","0,7 1,7 1,2 8,2 8,4 15,4"]
];
const counts=[5,6,7,8,8,7,9,10,11,13,7,8,9,8,10,9,11,10,12,14,9,10,10,12,11,12,11,13,14,15];
const mechanics=[["hill"],["swamp"],["magic"],["bridge","hill"],["remove"],["magic","remove"],["fork"],["fork","hill"],["swamp","remove"],["magic","bridge"],["ice"],["ice","hill"],["rune","fork"],["portal"],["ice","rune"],["remove","rune"],["hidden","fork"],["fork","ice"],["rune","swamp"],["ice","magic"],["geyser"],["fork","geyser"],["crystal"],["portal","crystal"],["geyser","magic"],["remove","crystal"],["portal","hidden"],["fork","rune"],["geyser","crystal"],["fork","crystal","geyser"]];
const rosters=[[0,1],[0,1,2],[0,2,1],[1,2,3],[0,2,3],[1,3,4],[0,4,5],[2,5,6],[1,6,7],[0,3,8],[6,8,9],[3,9,11],[7,10,11],[8,9,10],[3,11,9],[5,7,11],[8,10,13],[9,11,13],[3,7,14],[11,13,14],[2,12,13],[8,12,14],[9,12,14],[7,10,13],[12,13,14],[5,10,12],[8,13,14],[3,9,12],[11,12,14],[9,13,14]];
const bosses={5:15,10:16,15:17,20:18,25:19,30:20};
const parse=s=>s.split(" ").map(p=>p.split(",").map(Number));
const scripts=["0:6;0:8 1:3;1:10;0:12 1:5;2:3 0:10","0:8;1:8;0:10 1:4;2:3 0:9;1:12 2:3;0:16 2:5","0:9;1:10;0:10 2:3;2:5 1:6;1:15;0:16 2:5;2:8 1:12","0:10;1:12;2:4 0:10;3:4 1:7;0:18;2:7 1:10;3:7 0:12;3:9 2:6","0:12;1:12 0:5;2:5 0:10;3:5 1:10;0:20 2:6;1:18 3:6;2:10 3:7;0:12","0:12;1:12;3:4 0:14;4:6 1:9;2:8 4:5;3:8 1:13;4:12 2:8","0:14;1:14 0:6;3:6 0:10;4:7 1:10;5:4 0:15;2:9 4:7;1:20 3:8;5:6 4:8;2:10 5:7","0:15;1:15;2:7 0:12;5:4 1:10;6:12 3:5;0:24 6:10;3:9 2:7;5:8 6:12;1:25 4:9;5:9 3:10","1:14 0:8;6:12;2:7 6:8;7:10 1:8;6:20;3:8 7:10;4:8 6:15;5:6 7:12;1:28 6:12;3:12 5:7;7:20 2:10","0:18;1:15;2:8 0:14;3:7 1:10;8:12 0:8;6:18 3:6;4:8 8:12;5:7 0:15;1:25 2:8;3:12 8:14;6:20 4:10;5:8 3:10;0:20","0:18;6:14 1:7;8:15 0:10;9:5 6:12;3:8 8:12;6:22 9:8;5:8 8:18","6:12 0:10;1:16 3:4;3:7 9:4;11:3 6:12;8:18 3:6;9:8 11:4;6:24 3:10;11:7 9:8","0:16 6:8;7:12;8:16 1:9;10:5 6:12;11:4 7:10;9:7 8:15;10:12 6:18;11:7 7:15;10:14 11:7","1:17 0:9;8:14 6:10;10:6 3:6;9:7 8:12;11:4 1:15;8:24 10:8;9:12 3:9;10:14 11:6","0:18 3:5;6:18;9:5 1:13;11:4 6:12;3:9 8:15;10:10 9:6;11:7 3:9;7:18 9:8;11:8 8:18;3:8","0:20;6:18 1:8;5:5 7:10;11:4 6:13;7:18 9:6;3:11 5:6;1:25 11:5;9:10 7:16;11:8 5:8","6:18 0:10;8:18;10:8 1:12;7:15 8:10;13:6 6:14;11:5 10:8;8:24 9:8;13:12 1:15;10:14 5:6;11:7 13:12;8:30 10:12","0:20;1:20 6:8;9:6 8:10;11:5 6:15;13:7 9:7;8:22 3:10;10:13 11:5;13:13 7:12;9:10 11:8;13:18 8:25","6:20;3:8 1:12;7:16 8:12;14:4 6:15;11:5 3:9;7:22 14:4;9:9 8:18;14:7 3:10;13:13 6:20;11:8 7:16;14:9 9:9;14:11 3:14","0:22;6:20 1:10;11:5 3:8;13:7 8:12;9:8 6:18;14:5 1:15;11:8 13:8;8:25 9:8;14:8 3:10;13:13 7:15;11:9 14:6;9:10 8:28;14:9 11:8;6:15","0:24;6:20 1:10;2:9 8:14;12:5 6:15;13:7 1:15;10:12 12:5;9:10 13:8;12:11 8:18;13:15 2:10","6:22;1:25;8:20 3:7;12:6 6:15;14:5 8:13;13:9 10:10;12:12 3:9;14:8 8:20;13:15 12:8;14:11 8:25","0:22 6:10;8:22;9:7 1:15;12:6 3:9;14:5 6:18;10:13 9:7;12:12 13:9;14:8 8:23;12:14 9:10;14:12 13:12","6:22;1:24 8:8;7:16 3:8;10:9 6:15;13:8 8:14;14:6 7:12;12:9 10:10;13:13 9:8;7:24 14:6;10:15 12:9;14:10 13:12;13:18 10:15","0:24;6:24 1:10;12:6 3:10;13:8 8:15;14:6 6:18;10:13 12:8;13:13 9:9;14:9 8:24;12:14 13:12;14:10 9:12;6:15","0:25;1:25;6:22 8:12;5:6 3:9;10:10 12:6;13:9 9:8;14:6 8:20;5:11 10:12;12:12 13:9;14:10 9:10;12:15 5:10;10:20 14:12","6:22;8:22 0:10;13:7 1:16;14:5 6:20;12:8 8:15;10:14 9:8;13:14 3:10;14:8 8:24;12:13 9:10;13:17 14:8;14:12 8:28","0:24;1:26 6:10;3:9 8:16;9:8 6:18;12:7 10:10;13:10 8:18;14:7 1:18;12:12 3:10;9:12 13:10;14:9 8:26;12:15 10:14;13:18 9:12;14:12 12:12","6:25;8:24;11:5 1:15;12:7 6:19;14:6 3:10;13:11 8:17;9:10 11:7;12:12 10:13;14:9 8:24;11:10 13:11;12:15 9:12;14:12 10:16;13:18 11:10;14:14 12:15","0:26;6:24 1:12;9:8 8:14;13:8 3:11;14:6 6:20;12:8 10:12;9:11 13:10;14:8 8:25;11:9 12:10;13:15 9:12;14:10 3:15;12:16 10:15;9:14 13:18;14:14 12:12;6:20"];
const levels=layouts.map((paths,i)=>{const n=i+1,c=Math.floor(i/10),routes=paths.map(parse),roster=rosters[i];return {id:n,pl:names[i][0],en:names[i][1],chapter:c,w:16,h:10,routes,mode:["mixed","free","fixed"][i%3],mechanics:mechanics[i],gold:Math.min(600,380+i*12),life:20,scale:1+i*.021,waves:scripts[i].split(";").map((wave,w)=>{const groups=wave.split(" ").map((g,j)=>{let [enemy,count]=g.split(":").map(Number);return {enemy,count,gap:Math.max(.34,1.08-w*.035-(j*.06)),route:(w+j)%routes.length}});if(w===scripts[i].split(";").length-1&&bosses[n]!==undefined)groups.push({enemy:bosses[n],count:1,gap:1,route:0});return groups;})};});
const endlessMaps=[
{...levels[9],routes:[parse("0,2 3,2 3,7 8,7 8,2 12,2 12,5 15,5"),parse("0,8 6,8 6,4 12,4 12,5 15,5")],mode:"mixed",mechanics:["hill","magic","fork","remove"]},
{...levels[19],routes:[parse("0,3 4,3 4,8 9,8 9,2 13,2 13,6 15,6"),parse("0,7 2,7 2,1 7,1 7,5 13,5 13,6 15,6")],mode:"free",mechanics:["ice","rune","portal","fork"]},
{...levels[29],routes:[parse("0,1 5,1 5,5 10,5 10,8 15,8"),parse("0,8 3,8 3,3 9,3 9,6 15,6"),parse("0,4 2,4 2,7 7,7 7,1 13,1 13,4 15,4")],mode:"mixed",mechanics:["crystal","geyser","hidden","fork"]}
];for(const m of [...levels,...endlessMaps]){
m.portals=m.mechanics.includes("portal")?m.routes.map((r,route)=>{let idx=r.findIndex((p,i)=>i>0&&p[0]!==r[i-1][0]&&p[1]!==r[i-1][1]);if(idx<1&&route!==0)return null;if(idx<1)idx=2;let from=0;for(let i=1;i<idx;i++)from+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return {route,index:idx,from,to:from+Math.hypot(r[idx][0]-r[idx-1][0],r[idx][1]-r[idx-1][1]),entrance:r[idx-1],exit:r[idx]}}).filter(Boolean):[];
m.bridge=m.mechanics.includes("bridge")?{x:m.id===4?8:7}:null;
m.hiddenWave=m.mechanics.includes("hidden")?Math.ceil(m.waves.length/2):0;
m.zones={ice:[5,9],swamp:[6,9]};
}return {title:"Tower Defense",towers,enemies,powers,chapters,talentNames,levels,endlessMaps,assets:{towers:{},enemies:{}}};
})();
