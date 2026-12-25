// Step of gfx:gen (tools/gfx/gen.ts, STYLE), after an-d: the four guests are built from An's rig.
import {readFileSync,writeFileSync} from 'node:fs';
import {rigFrame,solve} from '../../src/gfx/rig.ts';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const out=process.env.GFX_OUT??'.';
const inventory=read('assets/gfx/inventory.json').items;
const pal=read('content/art/palette.json');
const rect=(c,x,y,w,h)=>({t:'rect',c,x,y,w,h});
const poly=(c,...p)=>({t:'poly',c,p});
const designs={
 kien:['#3f78ea','#1c439c','#5e678c','#f08f5a','#383c63','#677198'],
 ngu:['#5570b4','#213c77','#ffffff','#a8584a','#594055','#92617b'],
 thu:['#cc5f5c','#8a2a2e','#f3e3c2','#f2b63c','#322638','#75516b'],
 giang:['#b83c44','#74222b','#3c4152','#d9a441','#2a2435','#66424a']
};
function face(r,id){
 // The card chain leaves one loose pixel inside the crop; the welding mask needs three more rows above.
 if(id==='ngu'){r=structuredClone(r);r.parts.find(p=>p.id==='ruler').shapes=[];}
 const up=id==='giang'?17:14;
 const b=rigFrame(r,'idle',0,pal),head=solve(r,r.anims.idle,0).find(p=>p.id==='head');
 const colors={},shapes=[];
 for(let y=0;y<24;y++)for(let x=0;x<24;x++){
 const k=4*((head.y-up+y)*b.w+head.x-12+x);
 if(k<0||b.data[k+3]!==255)continue;
 const rgb='#'+Buffer.from(b.data.slice(k,k+3)).toString('hex');
 if(!colors[rgb]&&Object.keys(colors).length<16)colors[rgb]='c'+Object.keys(colors).length;
 const dist=s=>[1,3,5].reduce((d,i)=>d+(parseInt(s.slice(i,i+2),16)-parseInt(rgb.slice(i,i+2),16))**2,0);
 const c=colors[rgb]??colors[Object.keys(colors).sort((a,b)=>dist(a)-dist(b))[0]];
 shapes.push(rect(c,x,y,1,1));
 }
 const key='icon/face.'+id;
 writeFileSync(out+'/assets/gfx/shapes/'+key+'.shape.json',JSON.stringify({v:1,key,render:'strip',size:[24,24],anchor:[12,12],palette:Object.fromEntries(Object.entries(colors).map(([a,b])=>[b,a])),shapes})+'\n');
}
for(const [id,[jacket,shadow,sub,accent,dark,lilac]] of Object.entries(designs)){
 const r=read(out+'/assets/gfx/rigs/actor/an.rig.json'),base=r.anims;
 const items=inventory.filter(i=>i.lot==='actor-'+id);
 if(!items.length)continue;
 r.key='actor/'+id;r.note='D · '+id+' · tools/gfx/guests-d.mjs';r.hitbox=items[0].hitbox;r.anims={};
 const p=Object.fromEntries(r.parts.map(o=>[o.id,o]));
 const K=id==='kien',N=id==='ngu',T=id==='thu',G=id==='giang';
 Object.assign(r.palette,{jacket,shadow,sub,accent,dark,lilac,light:K?'#80bbff':N?'#95afe8':T?'#ec9390':'#ee7165',glint:N?'paper':'c.scene.metal:0'});
 // Same hair and skin as the dialogue portraits.
 Object.assign(r.palette,{kien:{root:'#2a2732',dark:'#3e3a48',lilac:'#676076',skin:'#eebd90',shade:'#c98a60'},ngu:{root:'#402622',dark:'#5c3a34',lilac:'#8e6052'},thu:{root:'#372026',dark:'#51343a',lilac:'#83565a'}}[id]);
 p.pencil.shapes=[];
 if(K||G){
 p.head.shapes=p.head.shapes.filter(s=>s.c!=='blush'&&s.c!=='iris');
 p.head.shapes.push(rect('root',-6,-9,3,8),rect('skin',0,-3,6,2),rect('shade',1,-1,4,1),rect('iris',3,-1,2,1));
 // Mouth stays one row clear of the pupils: touching, they read as a black gash.
 p.eyes.shapes=[rect('ink',1,-5,3,1),rect('ink',6,-5,1,1),rect('cream',1,-4,1,1),rect('ink',2,-4,1,2),rect('cream',5,-4,1,1),rect('ink',6,-4,1,2)];
 }
 if(T)p.head.shapes.push(rect('root',-5,-8,4,6),rect('dark',-6,-10,4,5));
 if(N)p.head.shapes.push(rect('dark',-5,-9,4,5),rect('lilac',-3,-10,4,2));
 p.hair.shapes=[];
 p.hook.shapes=[];
 if(K||G){
 p.skirt.shapes=[rect('sub',-5,-1,10,4),rect('root',-5,-1,10,1),rect('accent',1,-1,2,1)];
 for(const side of ['F','B']){
 p['thigh'+side].shapes=[rect('sub',-2,-1,4,8),rect('root',-2,0,1,6)];
 p['shin'+side].shapes=[rect('sub',-2,-1,4,7),rect('root',-2,1,1,5)];
 }
 }
 p.hem.shapes=[];p.tail.shapes=[];
 const extra=(...s)=>p.head.shapes.push(...s);
 if(K){
 extra(poly('dark',-6,-7,-7,-13,-3,-10,0,-14,1,-10,6,-12,4,-7),rect('edge',-6,-11,2,8),rect('root',-8,-8,6,7),rect('accent',-7,-7,4,5),rect('dark',-6,-6,2,3));
 p.torso.shapes.push(rect('jacket',-7,-10,5,5),rect('shadow',-6,-6,3,3));
 }else if(N){
 p.hair.shapes=[rect('dark',-9,-10,6,8),rect('lilac',-10,-8,3,4),rect('dark',-12,-5,7,5),rect('lilac',-10,-3,3,2),rect('dark',-9,-1,3,4)];
 p.torso.shapes.push(poly('cream',-10,-14,0,-11,8,-13,4,-9,1,-5,-2,-9),rect('accent',0,-10,2,2));
 p.skirt.shapes.push(poly('shadow',-4,0,4,0,7,5,-7,5));
 }else if(T){
 extra(rect('dark',-9,-15,7,7),rect('lilac',-8,-16,5,2),poly('accent',-12,-15,-11,-16,-4,-11,-4,-10),rect('root',-1,-6,8,1),rect('edge',0,-3,4,1));
 p.skirt.shapes=[poly('shadow',-5,-1,4,-1,7,9,-8,9),poly('jacket',-4,-1,3,-1,4,7,-6,7),rect('sub',-4,3,6,1)];
 p.torso.shapes.push(rect('sub',-6,-12,2,7),rect('sub',4,-12,2,6));
 }else{
 extra(poly('root',-7,-8,-8,-16,6,-14,7,-8),rect('edge',-7,-14,13,6),rect('ink',-4,-13,9,4),rect('glint',-3,-12,5,1),rect('accent',-7,-10,2,3));
 p.torso.shapes.push(rect('shadow',-9,-12,5,6),rect('jacket',-9,-12,6,4),rect('jacket',4,-12,5,6),rect('edge',-8,-10,4,1));
 p.waist.shapes.push(rect('root',-7,-2,13,2),rect('steel',-7,-1,3,3),rect('edge',-5,0,3,3));
 }
 for(const side of ['B','F','O'])if(T||G)p['fore'+side].shapes.at(-1).c=T?'cream':'accent';
 for(let i=1;i<=6;i++){
 const s=p['strip'+i];
 s.shapes=K?[rect('root',0,-.5,1,4),...(i===6?[rect('accent',-1,1,3,3)]:[])]:N?[poly('cream',-1,0,2,0,2,4,-1,4)]:T?[rect('sub',0,0,1,4)]:[];
 }
 const weapon=K?[rect('root',-2,-3,4,9),poly('jacket',-2,4,2,4,6,13,-6,13),rect('edge',-6,12,12,2),rect('accent',-5,11,10,1)]:
 N?[rect('accent',0,-2,1,17),...[1,6,11].flatMap((y,i)=>[rect('shadow',i%2?-4:0,y,5,5),rect('paper',i%2?-3:1,y,4,4)])]:
 T?[rect('shadow',-3,-6,6,23),rect('copper',-2,-6,4,22),rect('sub',-3,10,6,2),rect('sub',-3,-4,6,2)]:
 [rect('edge',-2,-5,4,20),rect('steel',-1,-4,1,18),poly('steel',-2,10,-5,14,-4,18,-2,19,-2,15,2,15,2,19,5,17,5,13,2,10)];
 r.palette.copper='c.scene.wood:0';
 p.ruler.shapes=weapon;p.rulerO.shapes=weapon;
 const hold=(k,wave=0)=>{
 k.parts.armF.x=K?2:3;
 const show=k.parts.ruler.show;
 k.parts.ruler=K?{r:2+wave*6,x:0,y:0}:T?{r:90,x:6,y:0}:G?{r:-57+wave*7,x:-4,y:-2.5}:{r:64+wave*10,x:5,y:-1};
 if(show!==undefined)k.parts.ruler.show=show;
 };
 for(const it of items){
 if(it.ticks===0)continue; // no recovery in the simulation
 const n=it.key.split('/')[2],slot=n.replace(/^swap\./,'recall.').replace(/^clause\./,'skill1.').replace(/^receive\./,'counter.');
 const a=structuredClone(base[slot]),ticks=it.ticks??a.ticks;
 const scale=t=>Math.round(t*ticks/a.ticks);
 const keys=new Map();
 for(const k of a.keys){
 k.t=scale(k.t);
 if(n==='idle'){
 const wave=Math.sin(k.t*Math.PI/48);
 hold(k,wave);
 if(K){k.parts.torso.x=2;k.parts.head={x:1,y:1}}
 }else if(k.parts.ruler?.r===70&&k.parts.ruler.x===7){
 hold(k); // the key that rejoins idle must rejoin THIS fighter's idle, not An's
 if(K){k.parts.torso={...k.parts.torso,x:2};k.parts.head={...k.parts.head,x:1,y:1}}
 }
 keys.set(k.t,k);
 }
 a.keys=[...keys.values()];
 for(const e of a.events??[]){e.t=Math.min(ticks-1,scale(e.t));if(e.kind==='slash'){if(N)e.flat=.24;if(G||T)e.w=5}}
 if(K&&n==='skill2.active')for(const k of a.keys)k.parts.ruler={...k.parts.ruler,show:false};
 if(G&&n==='tag_in')a.keys.forEach((k,i)=>{k.parts.ruler.sy=i===a.keys.length-1?1:.75});
 if(K)a.events=a.events?.filter(e=>e.kind!=='slash');
 a.ticks=ticks;a.step=Math.min(a.step??1,Math.max(1,Math.floor(ticks/it.minFrames)||1));
 r.anims[n]=a;
 }
 if(K){
 // Sound leaves the horn as two short crescents. Outlined bars would read as the hatching of sig.zone.
 for(const [n,a] of Object.entries(r.anims))if(/^(attack|skill|ultimate|assist)/.test(n)&&a.phase==='active'&&n!=='skill2.active'){
 const [ax,ay]=a.anchor??r.anchor,m=solve(r,a,Math.floor(a.ticks/2)).find(b=>b.id==='ruler').mat;
 const dir=Math.round(Math.atan2(m[3],m[2])*180/Math.PI),x=Math.round(m[4]-ax+m[2]*5),y=Math.round(m[5]-ay+m[3]*5);
 for(const [k,radius] of [[0,12],[2,16]])(a.events??=[]).push({t:k,kind:'slash',life:Math.max(2,a.ticks-k),c:'light',x,y,r:radius,a0:dir-38,a1:dir+38,w:3});
 }
 }
 writeFileSync(out+'/assets/gfx/rigs/'+r.key+'.rig.json',JSON.stringify(r)+'\n');face(r,id);
}
for(const [name,blue,trim] of [['kien_loa','#3f78ea','#f08f5a'],['ngu_card','#5570b4','#a8584a']]){
 const key='prop/obj.'+name,item=inventory.find(i=>i.key===key);
 const path=out+'/assets/gfx/shapes/'+key+'.shape.json';
 if(!item||readFilePresent(path))continue;
 const shapes=name==='kien_loa'?[rect('ink',-6,-3,12,3),rect('steel',-5,-3,10,2),rect('ink',-2,-17,4,15),rect('steel',-1,-15,2,12),poly('ink',-7,-20,7,-25,7,-10,-7,-14),poly('blue',-6,-19,6,-23,6,-12,-6,-15),rect('trim',3,-22,2,10),rect('steel',5,-24,2,13),rect('ink',-8,-19,3,5)]:
 [rect('ink',-6,-8,12,8),rect('blue',-5,-7,10,6),rect('paper',-4,-7,8,5),rect('trim',-5,-7,2,6)];
 writeFileSync(path,JSON.stringify({v:1,key,render:'strip',size:[item.w,item.h],anchor:item.anchor,palette:{ink:'ink',blue,trim,steel:'c.scene.metal:0',paper:'paper'},shapes})+'\n');
}
import {existsSync as readFilePresent} from 'node:fs';
