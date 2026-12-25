// Step of gfx:gen (tools/gfx/gen.ts, STYLE), last over rigs/cast. Rebuild the portraits from the project's authored costumes. Faces: cast-face.mjs, arms and props: cast-pose.mts, who gets which and why: cast-acting.mjs.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {ACTING} from './cast-acting.mjs';
import {eyes,faceColors,halfGlasses,head as faceShapes,mouth,speak} from './cast-face.mjs';
const tmp=resolve('node_modules/.gfx-export/dialogue');
execFileSync(process.execPath,['--import','tsx','tools/gfx/cast-pose.mts'],{env:{...process.env,CAST:'',GFX_OUT:tmp}});
const root='assets/gfx/rigs/cast/';
const out=(process.env.GFX_OUT??'.')+'/'+root;
const rect=(c,x,y,w=1,h=1)=>({t:'rect',c,x,y,w,h});
const poly=(c,...p)=>({t:'poly',c,p});
const line=(c,...p)=>({t:'line',c,p});
const hues={an:'#bc6730',linh:'#7856ab',quang:'#397aa8',dat:'#7563ac',son:'#854732',vy:'#218868',duong:'#38578c',lam:'#504697',phong:'#996129',minh:'#365785',quyen:'#963c73',lang:'#54567e',huan:'#743850',ngu:'#546898',thu:'#994833',kien:'#3561a4'};
// People whose own hairline stays: headgear on top (their first hair colour is the hat's) or hair combed clear of the forehead.
const OWN_HAIRLINE='son moc duong mien tung doan cam quang linh lam nhan thinh tiep khoi lang huan'.split(' ');
/** Hair colour under a hat, for brows and moustache. */
const GREY={doan:{main:'#d2ced8',dark:'#8c8698'},thinh:{main:'#dfe3e8',dark:'#838c98'}};
/** Cut a window out of rects, so hair never hides the far eye. */
const clear=(shapes,x0,y0,x1,y1)=>shapes.flatMap(s=>{
 if(s.t!=='rect'||s.x>=x1||s.y>=y1||s.x+s.w<=x0||s.y+s.h<=y0)return [s];
 const a=Math.max(s.y,y0),b=Math.min(s.y+s.h,y1),out=[];
 if(s.y<a)out.push({...s,h:a-s.y});
 if(b<s.y+s.h)out.push({...s,y:b,h:s.y+s.h-b});
 if(s.x<x0)out.push({...s,y:a,h:b-a,w:x0-s.x});
 if(s.x+s.w>x1)out.push({...s,x:x1,y:a,h:b-a,w:s.x+s.w-x1});
 return out;
});
for(const file of readdirSync(out).filter(f=>f.endsWith('.rig.json'))){
 const id=file.split('.')[0];
 const r=JSON.parse(readFileSync(tmp+'/'+root+file,'utf8'));
 const parts=Object.fromEntries(r.parts.map(p=>[p.id,p]));
 const c=r.palette,act=ACTING[id];
 if(!act)throw new Error(id+': missing in cast-acting.mjs');
 const skin=c.a;
 if(id==='unknown')c.irisD='ink';
 const amber=id==='an';
 if(amber)Object.assign(c,{hairD:'#28243e',hairL:'#84789f',red:'#c9304d',redD:'#861a34',redL:'#f4705a'});
 if(id==='quang')Object.assign(c,{band:'#ffe14a',bandL:'#fff2a0',hairD:'#2f3154'});
 const hair=parts.toc.shapes[0].c;
 const headHeight=-Math.min(...[parts.toc,parts.tocSau,parts.ngoai].filter(Boolean).flatMap(p=>p.shapes.map(s=>s.y)));
 const scale=Math.min(1.64,84/headHeight);
 const z=n=>Math.round(n*scale);
 const neck=50;
 const bodyY=z(-parts.head.pivot[1])-neck;
 r.size=[112,144];r.anchor=[56,144];
 r.note=id+' · Chân dung thoại D · node tools/gfx/dialogue-d.mjs';
 for(const p of r.parts){
  if(p.id==='body'){p.pivot=[0,bodyY];continue}
  if(p.id==='head'){p.pivot=[0,-neck-bodyY];continue}
  if(p.id==='legs'){p.shapes=[];continue}
  const head=p.parent==='head';
  const bottom=head?neck-2:-bodyY-2;
  p.shapes=p.shapes.flatMap(s=>{
   const fit=u=>{const k=z(u);return Math.sign(k)*Math.min(53,Math.abs(k)<=29?Math.abs(k):29+Math.round((Math.abs(k)-29)*.61))};
   const x=fit(s.x),y=z(s.y),w=fit(s.x+s.w)-x,h=Math.min(bottom,z(s.y+s.h))-y;
   // Beyond x=29 the width is squeezed, so a 1 px column can round to nothing: keep it, or arms and glasses get holes.
   return h>0&&(w>0||Math.abs(x)<53)?[rect(s.c,x,y,Math.max(1,w),h)]:[];
  });
 }
 if(parts.mat){
 
 const tan=['#dda274','#e9c3a0','#eebd90'].includes(skin);
 const next=n=>c[Object.keys(c)[Object.keys(c).indexOf(hair)+n]];
 Object.assign(c,faceColors(act,GREY[id]??{main:c[hair],dark:next(1),grey:'bich cam'.includes(id)},tan,hues[id]??'#854631'));
 parts.mat.shapes=faceShapes(act);
 if(id==='doan'){c.gong='#5e586a';r.parts.push({id:'kinh',parent:'head',pivot:[0,0],z:23,shapes:halfGlasses()})}
 parts.eyes.shapes=eyes(act);
 parts.eyesUp.shapes=eyes(act,1);
 parts.eyesShut.shapes=eyes(act,0,true);
 const lips=(name,shapes,hidden)=>({id:name,parent:'head',pivot:[0,0],...(hidden?{hidden}:{}),z:21,shapes});
 r.parts.push(lips('rest',mouth(act)),lips('speak',speak(act,true),true),lips('soft',speak(act,false),true));
 const keys=r.anims.talk.keys;
 for(const [t,v] of [[0,1],[10,2],[20,1],[30,0],[40,2],[50,1],[60,0],[70,1],[80,2],[90,0],[100,1]]){
 let k=keys.find(k=>k.t===t);
 if(!k){k={t,ease:'step',parts:{}};keys.push(k)}
 k.parts.rest={show:v===0};k.parts.speak={show:v===2};k.parts.soft={show:v===1};
 }
 keys.sort((a,b)=>a.t-b.t);
 // Face-framing locks sit below glasses, headsets and the front hand.
 if(!OWN_HAIRLINE.includes(id)){
 // Fill the strip of forehead left between the old hairline and the new fringe.
 parts.toc.shapes.unshift(poly(hair,-17,-58,18,-58,23,-43,9,-46,-15,-42));
 const cut=-38;
 const gleam=Object.keys(c).find(k=>k===String.fromCharCode(hair.charCodeAt(0)+2)&&hair.length===1);
 if(gleam&&'dat quang kien thu linh minh lam an phong'.split(' ').includes(id)){
 parts.toc.shapes.push(poly(gleam,-22,-46,-13,-53,0,-55,-10,-51,-12,-48,-14,-50));
 }
 parts.toc.shapes.push(poly(hair,-23,-47,-7,-46,-13,-25,-13,-13,-19,-24,-23,-18),
 poly(hair,-15,-44,10,-48,3,cut,-1,-36,-10,-26,-7,-36),
 poly(hair,9,-47,23,-43,27,-30,19,-36,19,-30));
 }
 if(id==='dat'||id==='kien'||id==='phong')parts.toc.shapes.push(poly(hair,-19,-50,10,-50,-9,-27,-6,-37,-18,-23),poly(hair,6,-42,22,-46,13,-27,12,-36));
 if(id==='vy')parts.toc.shapes=clear(parts.toc.shapes,15,-32,27,-18);
 if(id==='kien')parts.toc.shapes.unshift(rect(hair,-9,-75,16,7));
 if(id==='phong')parts.toc.shapes.unshift(rect(hair,24,-47,5,11));
 if(id==='quang')parts.toc.shapes.push(poly('band',-25,-43,24,-40,24,-35,-25,-38),line('bandL',-24,-42,20,-40),poly('hairD',-18,-52,-8,-48,-14,-34));
 if(amber){
 parts.toc.shapes.push(poly(hair,-29,-38,-13,-48,-15,-20,-7,-5,-21,-14,-18,-7,-31,-16,-37,-11,-30,-23),
 poly('hairL',-26,-36,-18,-46,-23,-28,-21,-17,-26,-24,-31,-17),poly('hairL',-15,-46,-4,-53,9,-53,-6,-49,-15,-39),
 poly(hair,2,-48,15,-50,16,-29,9,-37,6,-31),rect('spark',-15,-17,2,5));
 parts.torso.shapes.push(poly('redD',-25,-61,-6,-54,8,-17,-16,-39),poly('red',-24,-60,-6,-52,3,-28,-17,-44),line('redL',-22,-58,-10,-52,-4,-43));
 }
 }
 writeFileSync(out+file,JSON.stringify(r)+'\n');
}


