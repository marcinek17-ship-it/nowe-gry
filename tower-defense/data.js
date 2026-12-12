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
["0,2 4,2 10,7 13,7 13,3 15,3"],
["0,8 4,8 4,3 11,3 11,8 15,8"],
["0,1 2,1 2,7 6,7 6,3 12,3 12,8 15,8"],
["0,4 5,4 5,1 12,1 12,6 15,6","0,8 8,8 8,4 12,4 12,6 15,6"],
["0,2 7,2 7,7 15,7","0,7 4,7 4,5 12,5 12,2 15,2"],
["0,5 3,5 3,1 8,1 8,7 12,7 12,2 15,2"],
["0,8 2,8 2,2 13,2 13,6 6,6 6,4 15,4"],
["0,2 4,2 4,8 10,8 10,3 15,3"],
["0,7 2,7 2,3 9,3 9,8 15,8","0,1 7,1 7,3 9,3 9,8 15,8"],
["0,5 3,5 3,1 12,1 12,8 15,8"],
["0,2 4,2 11,8 13,8 13,4 15,4","0,7 3,7 3,4 9,4 9,8 13,8 13,4 15,4"],
["0,4 2,4 2,8 8,8 8,1 13,1 13,5 15,5"],
["0,1 5,1 5,5 2,5 2,8 11,8 11,3 15,3"],
["0,3 5,3 11,7 11,1 15,1","0,8 7,8 7,5 13,5 13,8 15,8"],
["0,1 6,1 6,4 15,4","0,4 3,4 3,7 15,7","0,8 1,8 1,2 11,2 11,4 15,4"],
["0,7 3,7 3,2 7,2 7,8 11,8 11,1 15,1"],
["0,4 2,4 2,1 13,1 13,8 4,8 4,5 15,5","0,7 1,7 1,2 8,2 8,4 15,4"]
];
const counts=[5,6,7,8,8,7,9,10,11,13,7,8,9,8,10,9,11,10,12,14,9,10,10,12,11,12,11,13,14,15];
const mechanics=[["hill"],["swamp"],["magic"],["bridge","hill"],["remove"],["magic","remove"],["fork"],["fork","hill"],["swamp","remove"],["magic","bridge"],["ice"],["ice","hill"],["rune","fork"],["portal"],["ice","rune"],["remove","rune"],["hidden","fork"],["fork","ice"],["rune","swamp"],["ice","magic"],["geyser"],["fork","geyser"],["crystal"],["portal","crystal"],["geyser","magic"],["remove","crystal"],["portal","hidden"],["fork","rune"],["geyser","crystal"],["fork","crystal","geyser"]];
const rosters=[[0,1],[0,1,2],[0,2,1],[1,2,3],[0,2,3],[1,3,4],[0,4,5],[2,5,6],[1,6,7],[0,3,8],[6,8,9],[3,9,11],[7,10,11],[8,9,10],[3,11,9],[5,7,11],[8,10,13],[9,11,13],[3,7,14],[11,13,14],[2,12,13],[8,12,14],[9,12,14],[7,10,13],[12,13,14],[5,10,12],[8,13,14],[3,9,12],[11,12,14],[9,13,14]];
const bosses={5:15,10:16,15:17,20:18,25:19,30:20};
const parse=s=>s.split(" ").map(p=>p.split(",").map(Number));
const levels=layouts.map((paths,i)=>{const n=i+1,c=Math.floor(i/10),routes=paths.map(parse),roster=rosters[i];return {id:n,pl:names[i][0],en:names[i][1],chapter:c,w:16,h:10,routes,mode:["mixed","free","fixed"][i%3],mechanics:mechanics[i],gold:Math.min(600,340+i*10),life:20,scale:1+i*.047,waves:Array.from({length:counts[i]},(_,w)=>{const groups=[{enemy:roster[w%roster.length],count:5+Math.floor(w*1.35)+Math.floor(i/5),gap:Math.max(.35,1.02-w*.04),route:w%routes.length}];if(w>1&&roster.length>2)groups.push({enemy:roster[(w+1)%roster.length],count:3+Math.floor(w/2),gap:.75,route:(w+1)%routes.length});if(w===counts[i]-1&&bosses[n]!==undefined)groups.push({enemy:bosses[n],count:1,gap:1,route:0});return groups;})};});
return {title:"Tower Defense",towers,enemies,powers,chapters,talentNames,levels};
})();
