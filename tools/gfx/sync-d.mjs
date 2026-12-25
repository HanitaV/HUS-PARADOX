// Step of gfx:gen (tools/gfx/gen.ts, STYLE), after an-d. D preserves the original skeleton and timing.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
const out=resolve(process.env.GFX_OUT??'.');
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const box=(c,x,y,w=1,h=1)=>({t:'rect',c,x,y,w,h});
const iris={an:'#c97b35',dat:'#776399',quang:'#376c9a',linh:'#8454a2',son:'#754433',minh:'#556ba6',vy:'#287961',phong:'#ba6335',duong:'#406f87',lam:'#6056a1',quyen:'#964b70',huan:'#64508e',lang:'#884c69'};
function mask(part){
 const m=new Map();
 for(const s of part.shapes)if(s.t==='rect'&&Number.isInteger(s.x)&&Number.isInteger(s.y))
 for(let x=s.x;x<s.x+s.w;x++)for(let y=s.y;y<s.y+s.h;y++)m.set(x+','+y,{x,y,c:s.c});
 return [...m.values()];
}
// Sweep highlights along each existing silhouette, leaving accessories intact.
function facets(part,big,offset=0,allowed=null){
 if(!part)return;
 const points=mask(part).filter(o=>!allowed||allowed.includes(o.c));
 if(!points.length)return;
 const top=Math.min(...points.map(o=>o.y)),left=Math.min(...points.map(o=>o.x));
 const mid=Math.max(...points.map(o=>o.x))-left;
 for(const {x,y} of points){
  const u=x-left,v=y-top;
  const edge=big?Math.round(6+Math.abs(u-mid*.42)*.35):Math.round(1+Math.abs(u-mid*.45)*.4);
  const strand=(u+Math.floor(v*.64)+offset)%(big?12:5);
  if((v===edge||big&&v===edge+1)&&strand<(big?8:3))part.shapes.push(box(strand<2?'shineD':'rimD',x,y));
  else if(big&&v>edge+1&&v<edge+6&&u+v>mid*.47&&u+v<mid*.55)part.shapes.push(box('rimD',x,y));
 }
}
function portrait(r,p,id){
 if(id==='an')Object.assign(r.palette,{w:'#433d60',x:'#2b2843',y:'#83769b',z:'#18192e',i:'#302944',k:'#c9304d',l:'#861a34',n:'#581b39'});
 facets(p.toc,true,id.length);
 if(!p.mat)return;
 const color=name=>Object.keys(r.palette).find(k=>r.palette[k]===name);
 const lipColor=color('#a8543f');
 const blush=color('#ee8f7c')??'b';
 const white=color('#fbf6ea')??'whiteD';
 if(id==='nhan')Object.assign(r.palette,{inkD:r.palette.g,irisD:r.palette.h,mouthD:r.palette.e,rimD:r.palette.z,shineD:r.palette.i});
 const fringe={an:[-8,-35,7,-35,-1,-23,0,-29,-9,-18],dat:[-10,-35,10,-36,5,-24,4,-29,-3,-22],quang:[-9,-32,0,-32,-7,-20],minh:[-7,-34,6,-35,-2,-22],vy:[-9,-31,4,-34,-5,-23],lam:[-10,-33,6,-34,2,-24,1,-28,-6,-20],phong:[-10,-30,2,-30,-6,-22]}[id];
 if(fringe){
 const base=p.toc.shapes[0].c;
 p.toc.shapes.push({t:'poly',c:base,p:fringe});
 }
 if(id==='an'){
 p.toc.shapes.push({t:'poly',c:'w',p:[5,-34,14,-33,16,-22,11,-27,9,-21]},box('y',-4,-32,5,2),box('z',-11,-18,2,12),box('irisD',-9,-10,2,3));
 p.torso.shapes.push({t:'poly',c:'l',p:[-17,-37,-5,-34,5,-13,-13,-25]}, {t:'poly',c:'k',p:[-17,-37,-6,-33,2,-19,-11,-28]},box('m',-13,-34,5,2));
 }
 for(const eye of [p.eyes,p.eyesUp]){
  const pupils=mask(eye).filter(o=>o.y>=-21&&o.y<=-12&&o.c!==white&&o.c!=='b');
  for(const side of [false,true]){
   const points=pupils.filter(q=>(q.x>=10)===side);
   if(!points.length)continue;
   const y=Math.min(...points.map(q=>q.y)),end=Math.max(...points.map(q=>q.y));
   if(end-y<3)continue;
   const x=Math.min(...points.map(q=>q.x))+(side?0:1);
   const w=side?6:8;
   eye.shapes.push(box('a',x-1,y,w+1,end-y+1),box(white,x,y+1,w-1,end-y-1),
    box('inkD',x-1,y,w),box('inkD',x+1,y-1,w-3),box('inkD',x+w-2,y+1,2),
    box('inkD',x+w-5,y+1,4,end-y-1),box('irisD',x+w-5,end-2,4,2),
    box('inkD',x+w-4,y+1,2,Math.max(1,end-y-2)),box('irisD',x+w-4,end,2),
    box(white,x+w-5,y+1,2),box(white,x+w-2,end-1));
   if(!side)eye.shapes.push(box('inkD',x-2,y-1,2),box('inkD',x-1,y+1,2));
  }
 }
 const lip=p.mat.shapes.filter(s=>s.c===lipColor&&s.y>=-8);
 if(!lip.length||!r.anims.talk)return;
 const x=Math.min(...lip.map(o=>o.x)), y=-7;
 r.parts.push({id:'voiceD',parent:'head',z:21,pivot:[x,y],hidden:true,shapes:[
 box('a',-1,-1,8,5),box(lipColor,0,0,6),box('mouthD',1,1,4,2),box(white,1,1,3),box(blush,2,3,2)]});
 const keys=r.anims.talk.keys;
 for(const [t,show] of [[0,false],[10,true],[30,false],[40,true],[50,false],[70,true],[90,false]]){
 let k=keys.find(k=>k.t===t);
 if(!k){k={t,parts:{}};keys.push(k)}
 k.parts.voiceD={show};
 }
 keys.sort((a,b)=>a.t-b.t);
}
function actor(r,p,id){
 const npc=!!p.body1;
 if(id==='son')Object.assign(r.palette,{irisD:r.palette.hair,inkD:r.palette.eye,metalD:r.palette.hatLight});
 if(['class','group'].includes(id))Object.assign(r.palette,{rimD:r.palette.h,shineD:r.palette.j});
 facets(p.hair??p.puff??p.head,false,id.length,npc?null:['hair','hairLight','hairDark']);
 const face=p.eyes??p.head;
 const dots=face.shapes.filter(s=>s.c===(npc?'e':'eye'));
 if(!dots.length)return;
 const x=dots[0].x,y=dots[0].y-(face.shapes[0]?.c==='white'?1:0);
 const far=dots.find(o=>o.x>x+1)?.x??x+3;
 face.shapes.push(box('inkD',x-2,y-1,3),box('whiteD',x-1,y),box('inkD',x,y),
 box('irisD',x,y+1),box('inkD',far-1,y-1,2),box('inkD',far,y),box('irisD',far,y+1));
 if(npc)return;
 const [sweep,drop]=({dat:[-2,3],quang:[-3,2],minh:[1,3],vy:[-2,2],phong:[-4,3],lam:[1,4],duong:[-1,3],quyen:[-2,4],lang:[1,3],huan:[-1,2]})[id]??[0,0];
 if(drop){
 const hair=p.hair??p.head;
 hair.shapes.push({t:'poly',c:'hair',p:[-4,y-4,1,y-4,sweep,y-4+drop,-1,y-3,-3,y-1]},box('rimD',-3,y-4,2));
 }
 const cloth=p.torso;
 const main=({dat:'shirt',quang:'shirt',linh:'yellow',son:'green'})[id]??'main';
 const trim=({dat:'shirtLight',quang:'shirtLight',linh:'yellowLight',son:'greenLight'})[id]??'light';
 const area=mask(cloth).filter(o=>o.c===main);
 if(area.length&&r.palette[trim]){
 const y0=Math.min(...area.map(o=>o.y)),x0=Math.min(...area.map(o=>o.x));
 for(const q of area){
 const u=q.x-x0,v=q.y-y0;
 if(u===Math.floor(v/2)&&v<5)cloth.shapes.push(box(trim,q.x,q.y));
 if(u===3+Math.floor(v/3)&&v<6)cloth.shapes.push(box(v===3?'metalD':'inkD',q.x,q.y));
 }
 }
}
for(const family of ['actor','cast']){
 const root=out+'/assets/gfx/rigs/'+family;
 mkdirSync(root,{recursive:true});
 for(const file of readdirSync(root).filter(f=>f.endsWith('.rig.json'))){
 const path=root+'/'+file,id=file.split('.rig')[0];
 if(family==='actor'&&['an','kien','thu','ngu','giang'].includes(id))continue;
 const r=read(path);
 if(r.palette.irisD)continue;
 const p=Object.fromEntries(r.parts.map(o=>[o.id,o]));
 Object.assign(r.palette,{inkD:'ink',irisD:iris[id]??'#905340',rimD:'#847b9e',shineD:'#bdb6d0',mouthD:'#672739',whiteD:'c.axis.h:2',metalD:'c.scene.metal:2'});
 if(family==='cast')portrait(r,p,id);else actor(r,p,id);
 writeFileSync(path,JSON.stringify(r,null,0)+'\n');
 }
}
const minh=out+'/assets/gfx/rigs/actor/minh.rig.json';
const npcMinh=out+'/assets/gfx/rigs/actor/npc.minh.rig.json';
if(!existsSync(npcMinh)&&existsSync(minh)&&read('assets/gfx/inventory.json').items.some(i=>i.key==='actor/npc.minh/idle')){
 const m=read(minh);
 m.key='actor/npc.minh';m.note='Minh · đứng trong phòng, không mang kiếm.';
 m.anims={idle:m.anims.idle};
 for(const part of m.parts)if(part.id.startsWith('blade'))part.shapes=[];
 writeFileSync(npcMinh,JSON.stringify(m)+'\n');
}

