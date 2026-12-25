// Step of gfx:gen (tools/gfx/gen.ts, STYLE). Do not run alone: npm run gfx:gen -- an
// Reuse the original solver's IK, timings and paper dynamics without changing its source.
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const temp=resolve('node_modules/.gfx-export/an-d/base');
const path='assets/gfx/rigs/actor/an.rig.json';
const out=resolve(process.env.GFX_OUT??'.',path);
mkdirSync(resolve(temp,'assets/gfx/rigs/actor'),{recursive:true});
execFileSync(process.execPath,['--import','tsx','tools/gfx/actors/an_quang/an.ts'],{env:{...process.env,GFX_OUT:temp}});
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const rig=read(resolve(temp,path)), anim=rig.anims;
rig.note='An · HAMIC · D · tóc bob tím than, mắt hổ phách, bút chì, áo khoác đỏ thẫm, thước ngoặc. Dựng lại bằng node tools/gfx/an-d.mjs sau gfx:gen.';
rig.palette={
  jacket:'#c9304d',shadow:'#861a34',light:'#f4705a',skirt:'#34407e',pleat:'#5c6cc0',
  silver:'#c8c0dc',shine:'#fffaff',lilac:'#83769b',dark:'#433d60',root:'#211e35',
  skin:'#ffdfc9',shade:'#df8f80',blush:'#f59688',iris:'#a15147',
  ink:'ink',paper:'paper',fold:'c.scene.wood:2',steel:'c.scene.metal:2',edge:'c.scene.metal:0',
  gold:'c.scene.t5_light:0',cream:'c.axis.h:2',dust:'c.scene.metal:0'
};
const part=id=>rig.parts.find(p=>p.id===id);
const rect=(c,x,y,w=1,h=1)=>({t:'rect',c,x,y,w,h});
const poly=(c,...p)=>({t:'poly',c,p});
const art=(id,...shapes)=>part(id).shapes=shapes;
const colors={a:'silver',w:'shine',f:'lilac',l:'dark',k:'root',t:'shade',s:'skin',b:'blush',m:'iris',
  j:'jacket',r:'shadow',h:'light',c:'cream',i:'ink',n:'skirt',p:'pleat',g:'gold'};
function pixels(x,y,...rows){
  return rows.flatMap((line,j)=>[...line.matchAll(/(.)\1*/g)].filter(m=>m[1]!=='.')
    .map(m=>rect(colors[m[1]],x+m.index,y+j,m[0].length)));
}
// Stationary fringe and separate tips keep the eyes crisp when the bob swings.
art('head',...pixels(-6,-11,
 '......fff','....faaffll','..lfflllflfl','.llalkkklklkk','.llklkktlktkk',
 '..kklktstkslk','..kklktksssst','..lktksssssss','..lklksssssss',
 '..klkltsbbsss','..kk.kltssms','......kttss'));
art('hair',...pixels(-6,-7,'.llk','.gkk','.klkl','lklk','.klkl','lkkl','k.k','..k'));
art('pencil',...pixels(-8,-10,'c','.g','..g','...g','....g','.....g'),rect('gold',-2,-3,1,2));
art('eyes',...pixels(1,-5,'iii..i','cck.ci','gmi.si'));
art('eyesFierce',...pixels(0,-5,'i....i','.iiici','.gmi.i'));
art('eyesShut',...pixels(1,-4,'....','iii..ii'));
art('eyesHurt',...pixels(1,-5,'..i..i','.i....i','i..','..','..rr'));
// Raised asymmetric collar, shirt and narrow tie tucked into the short jacket.
art('torso',...pixels(-7,-15,'hh.....ttt..h','.rhhjj.ttt.jr','.rjjjhhccnjjr','..rjjjjhcncjr',
 '..hjjjjrgcnjr','..jjjjjjrcnjr','..jjjjjjrgcnr','..rjjjjjrgcnr','..rjjjjjrgcnr'));
art('belly',...pixels(-5,-9,'rjjjjrgcnjr','rjjjjrgcnjr','rjjjjrgcnjr','rjjjjjrcnjr','rjjjjjrcnjr','rjjjjjrcnjr'));
art('waist',...pixels(-6,-6,'..rjjjrcnjr','..rjjjjrcjr','.hjjjjjrcjr','.jjjjjjrcjr','rjjjjjjrcjjr','rrrriiiiggir'));
part('skirt').pivot[1]=-1;part('hem').pivot[1]=-1;
art('skirt',...pixels(-7,0,'..knnnpnnpnk','..knpnknnpnnk','.knnpnknnpnnk','knnpnknnnnpnnk','.cccccccccccc'));
art('hem',...pixels(-8,1,'..knp','.knp','knnp','.cc'));
for(let i=1;i<=6;i++)art('strip'+i,rect(i%2?'paper':'fold',-1.3,-0.4,2.6,4.1));
rig.parts.push({id:'tail',parent:'waist',pivot:[-3,-6],z:22,shapes:[
  poly('shadow',1,0,-2,1,-10,9,-4,7,0,5),poly('jacket',0,0,-2,1,-9,8,-3,5),
  poly('light',-3,3,-8,7,-6,6)]});
for(const side of ['F','B']){
  const far=side==='B';
  art('thigh'+side,rect(far?'shade':'skin',-1.6,0,3.2,6.3));
  art('shin'+side,rect(far?'shade':'skin',-1.5,-1,3,3),
      poly(far?'root':'dark',-1.6,1,1.6,1,1.2,6,-1.1,6),rect('lilac',0,1,1,4),rect('gold',-1.5,1,3,1));
  art('foot'+side,rect('root',-1.5,-1,3,2),rect('shadow',-1.5,0,5,1),rect('steel',-1.5,1,5,1));
}
for (const s of ['F','O','B']){
  art('arm'+s,poly('shadow',-2,-1,1,-2,2,0,2,5,-2,5),rect('jacket',-2,-1,3,5),rect('light',-2,-1,1,3),rect('steel',-1,1,2,1));
  art('fore'+s,rect('shadow',-2,-1,4,4),rect('jacket',-2,-1,3,3),rect('root',-1.6,2,3.2,1.5),rect('skin',-1,3,2.5,2));
}
for(const id of ['ruler','rulerO'])art(id,rect('edge',-1,-2,2,19),rect('steel',-1,-2,1,19),
    rect('gold',-1,1,2,1),rect('steel',-1,15,4,2),rect('edge',0,16,3,1),rect('steel',-1,-2,4,1.5));
art('hook',rect('edge',-1,-3,5,1),rect('steel',2,-2,2,1));
art('cup',rect('edge',-2,0,4,5),rect('cream',-2,0,3,4),rect('gold',-1,-1,2,1));
// Low grip in repose, with the other sleeve folded in front.
part('armB').z=37;part('foreB').z=38;
for(const {t,parts:p} of anim.idle.keys){
  const breath=Math.cos(t*Math.PI/48);
  p.armF={r:-39,x:4};p.foreF={r:-49};p.ruler={r:68+2*breath,x:7,y:-2.5};
  p.armB={r:49};p.foreB={r:-82};
  p.torso={...p.torso,x:1};
  [64+4*breath,-5,-27,-8,18,63].forEach((r,i)=>p['strip'+(i+1)]={r});
  p.thighF={r:-35,x:1,y:1};p.shinF={r:34};p.footF={r:1};
  p.thighB={r:5,x:-1};p.shinB={r:16};p.footB={r:-21};
}
// Steel-blue paper glint stays visible on both the parchment and dark backdrops.
rig.palette.glint='c.scene.paper:2';
for(const a of Object.values(anim))for(const e of a.events??[])if(e.kind==='slash')e.c='glint';
function save(){
  const rows=Object.entries(anim).map(([name,{keys,...meta}])=>
    '  '+JSON.stringify(name)+': '+JSON.stringify(meta).slice(0,-1)+',"keys":[\n   '+keys.map(k=>JSON.stringify(k)).join(',\n   ')+'\n  ]}');
  const {parts,anims,...info}=rig;
  writeFileSync(out,JSON.stringify(info).slice(0,-1)+',\n "parts":[\n  '+parts.map(p=>JSON.stringify(p)).join(',\n  ')+
      '\n ],\n "anims":{\n'+rows.join(',\n')+'\n }\n}\n');
}




// Resolve sparse key channels at the phase boundaries. Explicit rest values
// keep an offset used in only one pose from leaking into adjacent poses.
function pose(name,last=false){
  const keys=anim[name].keys, result={};
  for(const p of rig.parts){
    const pose={r:0,x:0,y:0,show:!p.hidden};
    for(const key of last?keys:keys.toReversed()){
      const v=key.parts[p.id];
      if(v)Object.assign(pose,Object.fromEntries(Object.entries(v).filter(([c])=>c!=='show')));
    }
    for(const key of last?keys:[keys[0]])if(key.parts[p.id]?.show!==undefined)pose.show=key.parts[p.id].show;
    result[p.id]=pose;
  }
  return result;
}
function key(t,name,changes={},last=false){
  const parts=pose(name,last);
  for(const [id,v] of Object.entries(changes))Object.assign(parts[id],typeof v==='number'?{r:v}:v);
  return {t,parts};
}
function motion(ticks,keys,events=[],step=2){
  // Drop channels that never depart from the rest pose.
  for(const p of rig.parts)for(const [ch,zero] of Object.entries({r:0,x:0,y:0,show:!p.hidden})){
    if(keys.every(k=>k.parts[p.id][ch]===zero))for(const k of keys)delete k.parts[p.id][ch];
  }
  for(const k of keys)for(const id in k.parts)if(!Object.keys(k.parts[id]).length)delete k.parts[id];
  return {ticks,step,keys,...(events.length?{events}:{})};
}
const dust=(t,x,dir)=>({t,kind:'dust',life:5,c:'dust',x,y:0,n:3,dir});
// Let the jacket follow the hem, folding along the waist on landing.
for(const [state,a] of Object.entries(anim))for(const k of a.keys){
  const shift=k.parts.hem?.x??0;
  k.parts.tail={r:state==='ko'? -Math.min(55,k.t*5):Math.round(shift*13)};
}
const low={hip:{y:4,x:-2},head:{x:2,y:1},torso:{x:3},belly:{x:2},waist:{x:1},
  thighF:-68,shinF:74,footF:-6,thighB:-25,shinB:92,footB:-67,
  armF:-55,foreF:-50,ruler:35,armB:16,foreB:-72,strip1:84};
anim.getup=motion(24,[
  key(0,'ko',{},true),key(4,'ko',{head:{x:1},armB:119,strip1:164},true),
  key(8,'guard',{...low,hip:{x:-4,y:5},head:{x:0},torso:{r:-30,x:0},belly:{r:-20,x:0},
      waist:{r:-10,x:0},armF:-26,foreF:-36,ruler:12,armB:66,foreB:-28,strip1:128}),
  key(12,'guard',low),key(16,'guard',{...low,strip1:62,head:{x:3}}),
  key(20,'idle',{torso:{y:-1},strip1:28,hair:{x:-1}}),key(24,'idle')
],[dust(10,-6,-1)]);
const entry={...low,hip:{x:1,y:2},torso:{x:4},armF:52,foreF:18,ruler:25,strip1:96};
anim.tag_in=motion(14,[key(0,'run',{hip:{x:-8,y:-2},strip1:103}),key(4,'run',entry),
  key(8,'guard',{...low,hip:{x:0,y:3},strip1:98}),key(12,'idle',{strip1:36}),key(14,'idle')],[dust(4,-4,-1)]);
anim.tag_out=motion(14,[key(0,'idle'),key(4,'guard',low),key(8,'jump',{hip:{x:-4,y:-2},strip1:4}),
  key(14,'jump',{hip:{x:-11,y:-6},strip1:-33,head:{x:2},hair:{x:1}},true)],[dust(5,2,1)]);
anim.parry=motion(read('content/combat/rules.json').guard.parryWindow,[
  key(0,'guard',{armF:-42,foreF:-13,ruler:-52}),key(2,'guard',{armF:-68,foreF:-48,ruler:-74,strip1:76}),
  key(4,'guard',{armF:-61,foreF:-48,ruler:-70,strip1:81}),key(7,'guard',{},true)
],[],1);
const lower={armF:-19,foreF:-12,ruler:{r:21,x:2,y:-3},armB:10,foreB:-18,
  eyes:{show:false},eyesShut:{show:true},torso:{x:1,y:1},head:{r:13,x:1,y:1}};
const yieldPose=motion(36,[key(0,'idle'),key(9,'idle',{...lower,head:{r:4}}),
  key(18,'idle',{...lower,head:{r:18,x:1,y:2},strip1:26,hair:{x:1}}),key(36,'idle',lower)],[],3);
// The inventory currently excludes actor/an/yield. Keep the pose for review only.
writeFileSync(resolve(temp,'../yield.json'),JSON.stringify(yieldPose));
// Link the baked contact and recovery poses. Preserve the original anticipation
// until the last tick. Pin omitted channels before changing an endpoint so an
// offset at the join cannot propagate through the whole motion.
function pin(a,at,values) {
  for(const [id,channels] of Object.entries(values)){
    const cur=at.parts[id]??={};
    for(const [ch,value] of Object.entries(channels)){
      if(ch==='show'||value!==(ch==='sx'||ch==='sy'?1:0)||a.keys.some(k=>k.parts[id]?.[ch]!==undefined))cur[ch]=value;
    }
    if(!Object.keys(cur).length)delete at.parts[id];
  }
}
for(const [name,active] of Object.entries(anim)){
  if(active.phase!=='active')continue;
  const slot=name.split('.')[0],start=anim[slot+'.startup'],recover=anim[slot+'.recovery'];
  // Short strikes use a closer grip, so the far end stays inside the hitbox.
  if(slot==='air'||slot==='small'){
    const grip=slot==='air'?6:4;
    for(const k of active.keys)if(k.parts.ruler)k.parts.ruler.y=(k.parts.ruler.y??0)-grip;
    active.events[0].r=slot==='air'?25:24;
  }
  const wind=pose(slot+'.startup',true);
  if(slot==='attack2')Object.assign(wind.torso,{x:-1});
  const final=start.keys.at(-1);
  final.t=start.ticks-1;
  pin(start,final,wind);
  const contact={t:start.ticks,parts:{}};
  start.keys.push(contact);
  pin(start,contact,pose(name));
  if(start.ticks<=8)start.step=1;
  const rest=pose(slot+'.recovery',true);
  pin(recover,recover.keys.at(-1),rest);
  if(slot!=='air'){
    const settle=recover.keys.at(-1);
    settle.t=recover.ticks;
    const before=recover.keys.at(-2);
    for(const [id,v] of Object.entries({armF:{x:0},ruler:{x:0,y:0},thighB:{x:0},thighF:{x:0,y:0}}))
      Object.assign(before.parts[id]??={},v);
    pin(recover,settle,pose('idle'));
  }
  pin(recover,recover.keys[0],pose(name,true));
}
save();



