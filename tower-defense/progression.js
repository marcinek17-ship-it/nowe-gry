import {DATA} from './data.js';
export const Progress=(function makeProgress(D){
const defaults=()=>({version:1,lang:null,settings:{music:.35,sound:.6,quality:"medium",shake:true,numbers:true,auto:false,mute:false},stars:{},talents:Array(20).fill(0),equipped:[],records:[0,0,0],stats:{played:0,started:0,wins:0,losses:0,time:0,kills:0,bosses:0,builds:0,upgrades:0,sold:0,gold:0,spent:0,dot:0,meteor:0,maxed:0,types:{},specs:{},powers:{},enemy:{},bestTime:{},special:{},damageTypes:{}},achievements:[],active:null});
const total=p=>Object.values(p.stars).reduce((a,b)=>a+b,0),spent=p=>p.talents.reduce((a,b)=>a+b*(b+1)/2,0),unlocked=p=>Math.min(30,Math.max(1,...Object.keys(p.stars).map(x=>Number(x)+1)));
const items=[];
function ach(pl,en,get,target){items.push({id:items.length+1,pl,en,get,target})}
for(const n of [1,5,10,20,30])ach("Ukończ "+n+" poziomów","Complete "+n+" levels",p=>Object.keys(p.stars).length,n);
for(const n of [10,30,60,90])ach("Zdobądź "+n+" gwiazdek","Earn "+n+" stars",total,n);
ach("Pokonaj sześciu bossów","Defeat six bosses",p=>D.enemies.slice(15).filter(e=>p.stats.enemy[e.id]).length,6);
for(const n of [100,500,1000,5000,10000])ach("Pokonaj "+n+" wrogów","Defeat "+n+" enemies",p=>p.stats.kills,n);
for(const [id,pl,en] of [["bat","latających","flying"],["knight","opancerzonych","armored"]])ach("Pokonaj 100 "+pl,"Defeat 100 "+en,p=>p.stats.enemy[id]||0,100);
ach("100 zabójstw efektami okresowymi","100 damage-over-time kills",p=>p.stats.dot,100);
for(const n of [10,50])ach("Pokonaj "+n+" bossów","Defeat "+n+" bosses",p=>p.stats.bosses,n);
for(const n of [10,100,500])ach("Wybuduj "+n+" wież","Build "+n+" towers",p=>p.stats.builds,n);
for(const n of [50,250])ach("Ulepsz "+n+" razy","Upgrade "+n+" times",p=>p.stats.upgrades,n);
ach("Wieża poziomu 5","Level 5 tower",p=>p.stats.maxed,1);
ach("Wszystkie rodzaje wież","All tower types",p=>Object.keys(p.stats.types).length,10);
ach("Wszystkie specjalizacje","All specializations",p=>Object.keys(p.stats.specs).length,20);
ach("Pięć rodzajów wież w wygranej","Five tower types in a win",p=>p.stats.special.five||0,1);
ach("Obie specjalizacje w meczu","Both branches in one game",p=>p.stats.special.both||0,1);
for(const n of [1,100,500])ach("Użyj mocy "+n+" razy","Cast powers "+n+" times",p=>Object.values(p.stats.powers).reduce((a,b)=>a+b,0),n);
ach("100 zabójstw meteorami","100 meteor kills",p=>p.stats.meteor,100);
ach("Wszystkie moce","All powers",p=>Object.keys(p.stats.powers).length,8);
for(let c=0;c<3;c++)for(const n of [10,20,30])ach(D.chapters[c][0]+": "+n+" fal",D.chapters[c][1]+": "+n+" waves",p=>p.records[c],n);
ach("50 nieskończonych fal","50 endless waves",p=>Math.max(...p.records),50);
for(const [key,pl,en] of [["noPower","Zwycięstwo bez mocy","Win without powers"],["noTalent","Zwycięstwo bez talentów","Win without talents"],["noSell","Zwycięstwo bez sprzedaży","Win without selling"],["perfectBoss","Boss bez utraty życia","Perfect boss victory"],["oneType","Zwycięstwo jednym rodzajem wież","Win with one tower type"]])ach(pl,en,p=>p.stats.special[key]||0,1);
function settle(p,g){const s=p.stats,r=g.stats;s.played++;s.time+=g.time;s.damageTypes??={};for(const [id,n] of Object.entries(r.damageTypes||{}))s.damageTypes[id]=(s.damageTypes[id]||0)+n;s[g.phase==="win"?"wins":"losses"]++;for(const k of ["kills","bosses","builds","upgrades","sold","gold","spent","dot","meteor","maxed"])s[k]+=r[k]||0;for(const k of ["types","specs","powers","enemy"])for(const [id,n] of Object.entries(r[k]))s[k][id]=(s[k][id]||0)+n;for(const b of D.towers)if(r.specs[b.id+"A"]&&r.specs[b.id+"B"])s.special.both=1;if(g.endless)p.records[g.m.chapter]=Math.max(p.records[g.m.chapter],g.completed);else if(g.phase==="win"){p.stars[g.id]=Math.max(p.stars[g.id]||0,g.stars());s.bestTime[g.id]=Math.min(s.bestTime[g.id]||Infinity,g.time);if(Object.keys(r.types).length>=5)s.special.five=1;if(g.id>=3&&!Object.keys(r.powers).length)s.special.noPower=1;if(g.id>5&&!g.talents.some(Boolean))s.special.noTalent=1;if(!r.sold)s.special.noSell=1;if(g.id%10===0&&g.stars()===3)s.special.perfectBoss=1;if(Object.keys(r.types).length===1)s.special.oneType=1;}p.active=null;const fresh=items.filter(a=>a.get(p)>=a.target&&!p.achievements.includes(a.id));p.achievements.push(...fresh.map(a=>a.id));return fresh}
const plain=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const finite=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0;
function safe(v,depth=0){if(depth>18)return false;if(v===null||typeof v==="boolean")return true;if(typeof v==="number")return Number.isFinite(v);if(typeof v==="string")return v.length<=300;if(Array.isArray(v))return v.length<=20000&&v.every(x=>safe(x,depth+1));if(!plain(v))return false;let entries=Object.entries(v);return entries.length<=20000&&entries.every(([k,x])=>!["__proto__","prototype","constructor"].includes(k)&&k.length<=100&&safe(x,depth+1))}
function migrate(raw){if(!plain(raw)||!safe(raw)||![0,1].includes(raw.version))return null;if(!plain(raw.stars)||!Array.isArray(raw.talents)||!plain(raw.stats))return null;let base=defaults();let v={...base,...raw,version:1,settings:{...base.settings,...raw.settings},stats:{...base.stats,...raw.stats}};return v;}
function validate(p){if(!plain(p)||!safe(p)||p.version!==1||!["pl","en",null].includes(p.lang)||!plain(p.settings)||!plain(p.stars)||!Array.isArray(p.talents)||p.talents.length!==20||p.talents.some(x=>!Number.isInteger(x)||x<0||x>3)||!Array.isArray(p.records)||p.records.length!==3||p.records.some(x=>!Number.isInteger(x)||x<0)||!plain(p.stats)||!Array.isArray(p.achievements)||!Array.isArray(p.equipped))return false;
if(Object.entries(p.stars).some(([k,v])=>!Number.isInteger(+k)||+k<1||+k>30||!Number.isInteger(v)||v<1||v>3)||spent(p)>total(p))return false;
if(p.equipped.length>3||new Set(p.equipped).size!==p.equipped.length||p.equipped.some(i=>!Number.isInteger(i)||!D.powers[i])||p.achievements.some(i=>!Number.isInteger(i)||i<1||i>50))return false;
let st=p.settings;if(!["low","medium","high"].includes(st.quality)||!["music","sound"].every(k=>finite(st[k])&&st[k]<=1)||!["shake","numbers","auto","mute"].every(k=>typeof st[k]==="boolean"))return false;
let base=defaults().stats;for(let [k,v] of Object.entries(base)){if(typeof v==="number"){if(!finite(p.stats[k]))return false}else if(!plain(p.stats[k])||Object.values(p.stats[k]).some(n=>!finite(n)))return false;}
let a=p.active;if(a){if(!plain(a)||!Number.isInteger(a.id)||a.id<1||a.id>30||typeof a.endless!=="boolean"||!["prep","wave"].includes(a.phase)||!["gold","life","maxLife","wave","time","completed","serial"].every(k=>finite(a[k]))||a.life>a.maxLife||!Array.isArray(a.towers)||!Array.isArray(a.enemies)||!Array.isArray(a.queue)||!Array.isArray(a.sites)||!Array.isArray(a.guards)||!Array.isArray(a.effects)||!plain(a.cooldowns)||!plain(a.stats)||!Array.isArray(a.talents)||a.talents.length!==20||a.talents.some(x=>!Number.isInteger(x)||x<0||x>3)||!Array.isArray(a.powers)||a.powers.length>3||a.powers.some(i=>!D.powers[i]))return false;
let m=a.endless?D.endlessMaps[Math.floor((a.id-1)/10)]:D.levels[a.id-1];if(a.towers.some(t=>!plain(t)||!D.towers[t.i]||!Number.isInteger(t.level)||t.level<1||t.level>5||!finite(t.x)||t.x>=m.w||!finite(t.y)||t.y>=m.h||!finite(t.spent)||!Number.isInteger(t.priority)||t.priority<0||t.priority>4||t.level>=4&&!["A","B"].includes(t.branch)))return false;
if(a.enemies.some(e=>!plain(e)||!D.enemies[e.i]||!m.routes[e.route]||!finite(e.hp)||!finite(e.max)||e.hp>e.max||!finite(e.d)||!plain(e.status)))return false;
if(a.queue.some(q=>!plain(q)||!D.enemies[q.enemy]||!m.routes[q.route]||!finite(q.at)))return false;
}return true}
return {defaults,total,spent,unlocked,items,settle,validate,migrate};
})(DATA);
