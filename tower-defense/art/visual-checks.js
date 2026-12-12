// Run in a real browser: import('./art/visual-checks.js').then(m=>m.runVisualChecks())
import {Game} from '../engine.js';
import {Renderer} from '../render.js';
import {starterSprite} from './towers.js';
export async function runVisualChecks(){
 const maps=[],variants=[];
 for(let i=0;i<33;i++){
  const g=new Game(i<30?i+1:[10,20,30][i-30],{endless:i>=30}),cv=document.createElement('canvas'),start=performance.now();
  try{
   const r=new Renderer(cv,g),generatedMs=performance.now()-start;
   const samples=[];
   for(let j=0;j<20;j++){const t=performance.now();r.draw(null,null);samples.push(performance.now()-t);}
   const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
   let opaque=0;for(let j=3;j<data.length;j+=4)if(data[j]===255)opaque++;
   maps.push({level:g.id,endless:g.endless,theme:r.artInfo.theme,generatedMs:+generatedMs.toFixed(2),meanDrawMs:+(samples.reduce((a,b)=>a+b,0)/samples.length).toFixed(2),opaque:opaque/(cv.width*cv.height),pass:opaque===cv.width*cv.height});
  }catch(error){maps.push({level:g.id,endless:g.endless,pass:false,error:String(error)})}
  await new Promise(resolve=>requestAnimationFrame(resolve));
 }
 for(const id of ['archer','cannon'])for(const [level,branch] of [[1,null],[2,null],[3,null],[4,'A'],[4,'B'],[5,'A'],[5,'B']]){
  const cv=starterSprite(id,level,branch),same=starterSprite(id,level,branch)===cv,d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  let nonTransparent=0,edge=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){if(d[(y*cv.width+x)*4+3]){nonTransparent++;if(x===0||y===0||x===cv.width-1||y===cv.height-1)edge++;}}
  variants.push({id,level,branch,cached:same,edgePixels:edge,pass:same&&nonTransparent>0&&edge===0});
 }
 const result={maps,variants,passed:maps.every(x=>x.pass)&&variants.every(x=>x.pass)};
 console.table(maps);console.table(variants);return result;
}
