// Bước STYLE của gfx:gen, sau guests-d và trước icons. Không chạy lẻ: npm run gfx:gen -- an
// Làm 17 đấu sĩ sống hơn lúc đứng yên: chớp mắt một khung (4–8 tick), một cử chỉ riêng, đồ vật trễ nhịp lúc chạy.
// Khung 0 của idle giữ nguyên tư thế nghỉ, vì mọi đòn nối về khung đó và icon/face.* cắt từ khung đó.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
const root=(process.env.GFX_OUT??'.')+'/assets/gfx/rigs/actor/';
const MARK=' · alive-d';
/** Bề ngang tối đa của dải khung (tools/check-assets.ts). Bước nướng, tức độ dài một lần nhắm mắt, là số nhỏ nhất còn lọt. */
const STRIP=4096;
const stepOf=(ticks,width)=>[4,6,8].find(s=>ticks%s===0&&ticks/s*width<=STRIP);
const REST={r:0,x:0,y:0,sx:1,sy:1};
const round=v=>Math.round(v*100)/100+0;

/** Giá trị một kênh ở tick t; cùng luật với channel() trong src/gfx/rig.ts. */
function sample(a,id,ch,t){
  const at=a.keys.filter(k=>k.parts[id]?.[ch]!==undefined).map(k=>({t:k.t,v:k.parts[id][ch],step:k.ease==='step'}));
  if(!at.length)return REST[ch];
  let i=at.length-1;while(i>=0&&at[i].t>t)i--;
  const first=at[0],last=at.at(-1);
  const from=i<0?(a.loop?{...last,t:last.t-a.ticks}:first):at[i];
  const to=i+1<at.length?at[i+1]:a.loop?{...first,t:first.t+a.ticks}:last;
  return from.step||to.t<=from.t?from.v:from.v+(to.v-from.v)*Math.max(0,Math.min(1,(t-from.t)/(to.t-from.t)));
}
function visible(a,part,t){
  let v=!part.hidden;
  for(const k of a.keys)if(k.t<=t&&k.parts[part.id]?.show!==undefined)v=k.parts[part.id].show;
  return v;
}

// ── Cử chỉ: hàm của tick, trả độ lệch cộng thêm vào tư thế thở có sẵn ──
/** Đường đi qua các mốc [tick, giá trị], êm hai đầu, ngoài khoảng thì giữ mốc gần nhất. */
function path(t,...p){
  if(t<=p[0][0])return p[0][1];
  for(let i=1;i<p.length;i++)if(t<=p[i][0]){
    const k=(t-p[i-1][0])/(p[i][0]-p[i-1][0]);
    return p[i-1][1]+(p[i][1]-p[i-1][1])*k*k*(3-2*k);
  }
  return p.at(-1)[1];
}
/** 0 → 1 → 0: lên từ a tới b, giữ tới c, về ở d. */
const lift=(t,a,b,c,d)=>path(t,[a,0],[b,1],[c,1],[d,0]);
/** Đung đưa tắt dần sau cú giật ở tick t0; hết hẳn trước khi vòng lặp khép. */
const settle=(t,t0,size,period=30)=>t<t0||t>t0+66?0:size*Math.sin((t-t0)*2*Math.PI/period)*(1-(t-t0)/66);
/** Xoay một bộ phận quanh điểm (x,y) của chính nó thay vì quanh khớp. */
const about=(x,y,r)=>{const a=r*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{r,x:x-c*x+s*y,y:y-s*x-c*y}};
/** Sóng chạy dọc dải: đốt sau trễ hơn đốt trước, bằng 0 ở tick 0. */
const wave=(t,size)=>Object.fromEntries([1,2,3,4,5,6].map(i=>['strip'+i,{r:size*(.5+i*.16)*(Math.sin(t*Math.PI/48-i*.6)-Math.sin(-i*.6))}]));

const GESTURE={
  // Đưa tay lên tai, vê cây bút chì hai lần.
  an(t){
    const up=lift(t,66,84,126,144),twist=t<84||t>126?0:[0,-22,8,-22,8,0,0,0][Math.floor((t-84)/6)]??0;
    return{...wave(t,9),armB:{r:81*up},foreB:{r:142*up},pencil:about(-3,-3,twist)};
  },
  // Nhấc mũi thước gõ nhẹ hai nhịp, quả dọi ở hông đưa theo.
  minh(t){
    const tap=lift(t,84,96,96,102)+lift(t,108,120,120,126);
    return{blade:{r:-20*tap},foreF:{r:-8*tap},head:{x:lift(t,84,90,120,132)},line:{r:settle(t,96,16)}};
  },
  // Nghiêng bình tưới; mầm trên đầu rướn lên rồi nở hoa một lát.
  vy(t){
    const pour=lift(t,72,90,120,138);
    return{can:{r:24*pour},armF:{r:-10*pour},sprout:{r:settle(t,90,9,24),sy:.25*lift(t,84,96,138,150)},
      bloom:{x:.5,y:1,sx:-.45,sy:-.45},show:{bloom:t>=96&&t<144}};
  },
  // Rướn nhìn xa, dộng cọc xuống đất hai cái; cờ giật sau một nhịp.
  duong(t){
    const up=lift(t,96,102,102,108)+lift(t,114,120,120,126);
    return{pole:{x:2*up},head:{x:lift(t,78,90,132,144)},hat:{y:-lift(t,84,96,126,138)},flag:{r:settle(t,108,20,24)}};
  },
  // Xốc lại túi trên vai; túi rơi xuống trễ, cuộn dây ở hông lắc theo.
  lam(t){
    const heave=path(t,[84,0],[90,.6],[96,-1],[102,-1],[108,0]);
    return{bag:{x:lift(t,90,102,102,114),y:path(t,[90,0],[96,-2],[102,-3],[108,1],[120,1],[126,0]),r:path(t,[90,0],[102,5],[114,-3],[126,0])},
      foreF:{r:-14*lift(t,84,96,102,114)},head:{y:heave>0?heave:0},hood:{y:heave>0?heave:0},coil:{r:settle(t,96,18,28)}};
  },
  // Xoay cán ô trên vai: các múi vải lật trái phải bốn lần.
  phong(t){
    const turn=t<84||t>=132?1:[-1,1,-1,1,-1,1,-1,1][Math.floor((t-84)/6)]??1;
    return{umOpenO:{sx:turn-1},umOpen:{sx:turn-1},umO:{r:3*lift(t,78,90,126,138)},um:{r:3*lift(t,78,90,126,138)}};
  },
  // Gật theo nhạc trong tai nghe bốn nhịp; loa nhún trễ nửa nhịp.
  kien(t){
    const beat=[78,96,114,132],nod=s=>beat.reduce((n,b)=>n+lift(t,b+s,b+s+6,b+s+6,b+s+12),0);
    return{...wave(t,6),head:{y:nod(0)},ruler:{r:-7*nod(6)}};
  },
  // Hất cổ tay cho chuỗi thẻ tung lên rồi rũ xuống.
  ngu(t){
    const f=path(t,[78,0],[90,14],[102,-42],[114,16],[126,-8],[138,0]);
    return{...wave(t,7),ruler:{r:f},foreF:{r:.25*f}};
  },
  // Đẩy gọng kính bằng tay sau, hơi ngẩng lên.
  thu(t){
    const up=lift(t,78,96,114,132);
    return{...wave(t,7),armB:{r:-174*up},foreB:{r:17*up},head:{y:-lift(t,96,102,108,120)}};
  },
  // Xoay cổ tay cho cờ lê lật qua lật lại.
  giang(t){return{ruler:{r:path(t,[78,0],[90,34],[102,-14],[114,34],[132,0])},foreF:{r:-6*lift(t,78,90,114,132)}}},
};
// Quang, Linh, Sơn, Đạt, Quyên, Lãng, Huân có cử chỉ ngay trong script nền của mình.

/** Tick bắt đầu nhắm mắt: né lúc đang đổi nét mặt, và mỗi người một nhịp để hai người đứng cạnh không chớp cùng lúc. */
const BLINK={an:[42,156],quang:[33,120],linh:[39,183],son:[45,183],minh:[60,147],vy:[36,162],duong:[51,165],lam:[30,150],phong:[63,153],
  dat:[36,135],quyen:[54,150],lang:[66,162],huan:[30,141],kien:[24,156],ngu:[57,147],thu:[45,150],giang:[27,144]};

function idle(rig,id){
  const old=rig.anims.idle,{ticks}=old,step=stepOf(ticks,(old.size??rig.size)[0]);
  if(!step)throw new Error(id+': idle quá dài so với bề ngang khung');
  const byId=Object.fromEntries(rig.parts.map(p=>[p.id,p]));
  const lid=byId.eyesShut?'eyesShut':'faceBlink',open=byId.eyes?'eyes':null;
  const times=Array.from({length:ticks/step},(_,i)=>i*step);
  const shut=t=>BLINK[id].some(b=>Math.floor(b/step)*step===t);
  const moved=new Set([...old.keys.flatMap(k=>Object.keys(k.parts)),...times.flatMap(t=>Object.keys(GESTURE[id]?.(t)??{}))]);
  moved.delete('show');
  // Quyên ngủ gật: nhắm mắt lâu là cử chỉ của bà, giữ nguyên.
  const doze=t=>id==='quyen'&&visible(old,byId.lip,t);
  const value=(part,ch,t)=>round(sample(old,part,ch,t)+(GESTURE[id]?.(t)[part]?.[ch]??0));
  const live=new Set([...moved].flatMap(p=>Object.keys(REST).filter(ch=>times.some(t=>value(p,ch,t)!==REST[ch])).map(ch=>p+'.'+ch)));
  const last={};
  const keys=times.map(t=>{
    const add=GESTURE[id]?.(t)??{},parts={};
    const put=(part,ch,v)=>{const n=part+'.'+ch;if(last[n]===v)return;last[n]=v;(parts[part]??={})[ch]=v};
    for(const part of moved)for(const ch in REST){
      // Kênh có lúc rời 0 thì phải ghi ngay ở khung 0, nếu không vòng lặp lấy giá trị của khung cuối.
      if(live.has(part+'.'+ch))put(part,ch,value(part,ch,t));
    }
    for(const part of rig.parts){
      let v=visible(old,part,t);
      if(part.id===lid)v=shut(t)||doze(t);
      if(part.id===open)v=!(shut(t)||doze(t));
      v=add.show?.[part.id]??v;
      if(last[part.id+'.show']===undefined&&v===!part.hidden&&part.id!==lid&&part.id!==open)last[part.id+'.show']=v;
      else put(part.id,'show',v);
    }
    return{t,ease:'step',parts};
  });
  rig.anims.idle={...old,step,keys};
}

// ── Vật trễ nhịp ở những dáng script nền để đứng im: lấy nhịp nhún của hông (hoặc đà của thân) 4 tick trước ──
const LAG=4;
const TRAIL={
  vy:{run:{sprout:['r',7],puff:['y',.7],hem:['x',-.8]}},
  lam:{run:{bag:['y',1.4],hem:['x',-.8],coil:['r',16]},jump:{coil:['r',14]},dodge:{coil:['r',9]}},
  phong:{run:{flap:['r',14]}},
  son:{run:{scarf:['y',.7]}},
};
function trail(rig,state,plan){
  const a=rig.anims[state],loop=!!a.loop,driver=loop?['hip','y']:['torso','x'];
  const raw=t=>sample(a,...driver,loop?((t%a.ticks)+a.ticks)%a.ticks:Math.max(0,t));
  const frames=Array.from({length:Math.ceil(a.ticks/a.step)},(_,i)=>i*a.step);
  if(!loop)frames[frames.length-1]=a.ticks;
  const mid=loop?frames.reduce((n,t)=>n+raw(t),0)/frames.length:raw(0);
  const span=Math.max(.5,...frames.map(t=>Math.abs(raw(t)-mid)));
  for(const [part,[ch,size]] of Object.entries(plan)){
    const was=frames.map(t=>sample(a,part,ch,t));
    for(const k of a.keys)if(k.parts[part])delete k.parts[part][ch];
    frames.forEach((t,i)=>{
      let k=a.keys.find(k=>k.t===t);
      if(!k){k={t,parts:{}};a.keys.push(k);a.keys.sort((p,q)=>p.t-q.t)}
      // Dáng một lần phải kết thúc ở đúng tư thế cũ để nối sang dáng sau.
      const fade=loop?1:1-t/a.ticks;
      (k.parts[part]??={})[ch]=round(was[i]+size*fade*(raw(t-LAG)-mid)/span);
    });
  }
}

for(const id of Object.keys(BLINK)){
  const file=root+id+'.rig.json';
  if(!existsSync(file))continue;
  const rig=JSON.parse(readFileSync(file,'utf8'));
  if(rig.note.endsWith(MARK))continue; // gen lẻ một người: những người khác đã qua bước này
  if(id==='an'){
    // Giấy can ngả vàng, thước giữ xám lạnh: tách được hai thứ ở cỡ 1×.
    Object.assign(rig.palette,{trace:'c.scene.tube:0',traceFold:'c.scene.t5_cream:0'});
    for(const p of rig.parts)if(/^strip/.test(p.id))for(const s of p.shapes)s.c=s.c==='paper'?'trace':'traceFold';
  }
  // Tóc xù của Ngữ dày hơn tóc An nên lún xuống sàn khi còn nằm: nhấc đầu lên.
  if(id==='ngu')for(const k of rig.anims.getup.keys)if(k.t<8)k.parts.head={...k.parts.head,x:(k.parts.head?.x??0)+(k.t?2:1)};
  // Mí mắt xa của An (và bốn người dựng từ rig của An) thò 1 px ra ngoài má: cắt cho vừa mặt.
  if(['an','kien','ngu','thu','giang'].includes(id))rig.parts.find(p=>p.id==='eyesShut').shapes.at(-1).w=1;
  idle(rig,id);
  for(const [state,plan] of Object.entries(TRAIL[id]??{}))trail(rig,state,plan);
  rig.note+=MARK;
  const {parts,anims,...info}=rig;
  writeFileSync(file,JSON.stringify(info).slice(0,-1)+',\n "parts":[\n  '+parts.map(p=>JSON.stringify(p)).join(',\n  ')+'\n ],\n "anims":{\n'+
    Object.entries(anims).map(([n,{keys,...m}])=>'  '+JSON.stringify(n)+': '+JSON.stringify(m).slice(0,-1)+',"keys":[\n   '+keys.map(k=>JSON.stringify(k)).join(',\n   ')+'\n  ]}').join(',\n')+'\n }\n}\n');
}
