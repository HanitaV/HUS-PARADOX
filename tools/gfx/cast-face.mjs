// Nét mặt của hình thoại kiểu D, dựng từ tham số trong cast-acting.mjs. dialogue-d.mjs gọi.
// Hệ tọa độ: hệ đầu sau khi phóng (gốc ở cằm, y âm là lên, mặt nhìn chếch sang phải). Mắt gần x -5..9, mắt xa x 16..25.
const rect=(c,x,y,w=1,h=1)=>({t:'rect',c,x,y,w,h});
const poly=(c,...p)=>({t:'poly',c,p});
class Grid{
 px=new Map();
 dot(c,x,y,w=1,h=1){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px.set((Math.round(y)+j)*1024+Math.round(x)+i+512,c);return this}
 rows(x,y,rows,map){rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(map[k])this.dot(map[k],x+i,y+j)}));return this}
 rects(){
  const out=[],left=new Map([...this.px].sort((a,b)=>a[0]-b[0]));
  for(const [k,c] of [...left]){
   if(left.get(k)!==c)continue;
   let w=1,h=1;while(left.get(k+w)===c)w++;
   for(;;){let ok=true;for(let i=0;i<w&&ok;i++)ok=left.get(k+h*1024+i)===c;if(!ok)break;h++}
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)left.delete(k+j*1024+i);
   const y=Math.floor(k/1024);out.push(rect(c,k-y*1024-512,y,w,h));
  }
  return out;
 }
}
// up, lo: mở lên, mở xuống; rx, ry: con ngươi; tilt: đuôi mắt nhếch (dương) hay cụp (âm); lid: mi trên sụp còn bao nhiêu; th: độ dày mi.
const EYE={
 to:{w:14,up:6,lo:4.4,rx:3.6,ry:5,tilt:0,th:2},
 vua:{w:13,up:4.6,lo:3.4,rx:3.2,ry:4,tilt:.5,th:2},
 hep:{w:13,up:2.8,lo:2.4,rx:3,ry:3,tilt:1,th:2},
 sac:{w:14,up:4,lo:2.4,rx:3,ry:3.6,tilt:4,th:2},
 lim:{w:13,up:4.6,lo:3.4,rx:3.2,ry:4,tilt:-1.5,th:2,lid:.18,crease:1},
 nho:{w:10,up:3,lo:2.2,rx:2.4,ry:2.8,tilt:-1,th:1},
};
const CY=-24;
function arc(g,x,w,up,th,lash){ // mắt khép: up = híp cười, không thì cụp mi
 for(let i=0;i<w;i++){const s=Math.sin(Math.PI*(i+.5)/w);g.dot('lash',x+i,CY+(up?2-4*s:-1+3*s),1,th)}
 if(lash)g.dot('lash',x-(up?1:2),CY+(up?2:-1),2);
}
function eye(g,o,far,kind){
 if(kind==='cuoi'||kind==='nham'||kind==='nhay'){arc(g,far?16:-4,far?9:13,kind!=='nham',2,o.mi&&!far);return}
 const e=EYE[kind],w=far?Math.round(e.w*.7):e.w,x0=far?(kind==='nho'?17:16):kind==='nho'?-3:-5;
 const [gx,gy]=o.nhin??[0,0];
 const cx=x0+w*(far?.5:.56)+gx*(far?.8:1),rx=e.rx*(far?.86:1),lash='lash';
 for(let i=0;i<w;i++){
  const p=(i+.5)/w,t=far?p:1-p,s=Math.sin(Math.PI*p)**.5,mid=CY-e.tilt*(t-.5);
  let a=mid-e.up*s;const b=Math.round(mid+e.lo*s);
  if(e.lid)a=Math.max(a,CY-e.up*e.lid-e.tilt*(t-.5));
  a=Math.round(a);
  for(let y=a;y<=b;y++){
   const X=x0+i+.5-cx,Y=y+.5-(CY-.5+gy*1.1),d=(X/rx)**2+(Y/e.ry)**2;
   let c='white';
   if(d<=1.12)c=d>.62?lash:Math.abs(X)<1.1&&Y<e.ry*.35?lash:Y>e.ry*.22?'spark':'irisD';
   g.dot(c,x0+i,y);
  }
  g.dot(lash,x0+i,a-e.th,1,e.th);
  if(t<.75&&t>.2)g.dot(o.mi||e.up>5?lash:'b',x0+i,b+1);
  if(e.crease&&t>.1)g.dot('b',x0+i,a-e.th-2);
  if(o.quang&&t>.1&&t<.9)g.dot('bag',x0+i,b+3).dot('bag',x0+i,b+(t>.3&&t<.7?4:3));
 }
 const hx=Math.round(cx-2),hy=Math.round(Math.max(CY-e.up*(e.lid??.7),CY-3+gy));
 g.dot('white',hx,hy,2,kind==='to'?2:1);
 const ox=far?x0+w:x0-1,oy=Math.round(CY-e.tilt*.5-(e.lid?1:1.5)),dir=far?1:-1;
 if(o.mi)g.dot(lash,ox,oy-1,1,2).dot(lash,ox+dir,oy-2,1,2);else if(kind!=='nho')g.dot(lash,ox,oy);
}
// [trong, giữa, ngoài] tính bằng px so với đường mày; dương = lên.
const BROW={
 hien:[[0,2,0],[0,2,0]],tuoi:[[2,4,1],[2,4,1]],lo:[[3,1,-2],[3,1,-2]],nghiem:[[0,0,0],[0,0,0]],
 nghich:[[2,5,2],[-1,0,0]],met:[[1,0,-2],[1,0,-2]],diem:[[0,1,0],[0,1,0]],soi:[[-2,0,1],[-2,0,1]],
};
function brows(g,o,lift){
 const kind=o.may,base=(o.ha??0)+(['hep','nho','sac','cuoi','nham'].includes(o.mat)?-31:-32)-lift,th=o.day??(o.mi?1:2);
 for(const far of [false,true]){
  const [p,q,r]=BROW[kind][far?1:0],w=far?9:13,x=far?16:-5;
  for(let i=0;i<w;i++){
   const t=far?(i+.5)/w:1-(i+.5)/w,v=p*(1-t)*(1-t)+2*(2*q-(p+r)/2)*t*(1-t)+r*t*t;
   g.dot('brow',x+i,base-Math.round(v),1,t>.8?Math.max(1,th-1):th);
  }
 }
}
const MAP={m:'lip',d:'mouth',w:'white',r:'rose',s:'b'};
const MOUTH={ // tâm quanh x 11, hàng đầu ở y -11
 mim:[6,['.........','mmmmmmmmm']],
 cuoi:[5,['m.........m','.mm.....mm.','...mmmmm...']],
 rong:[3,['m...........m','mm.........mm','..mmm...mmm..','.....mmm.....']],
 tuoi:[4,['mmmmmmmmmmmm','.dwwwwwwwwd.','.ddddddddd..','..ddrrrrd...','....mmmm....']],
 rang:[4,['.........mmm','mmmmmmmmmwm.','mwwwwwwwwwm.','.mwwwwwwwm..','..mmmmmmm...']],
 lech:[6,['.........mm','......mmm..','mmmmmm.....']],
 thang:[7,['.........','mmmmmmmm.']],
 nho:[9,['......','mmmmm.']],
 o:[8,['.mmmm.','mddddm','mddddm','mdrrdm','.mmmm.']],
 meo:[6,['..mm....m','mm..mm.m.','......m..']],
 buon:[8,['..mmm..','mm...mm']],
};
const JAW={
 thon:{b:[28,-34,27,-17,22,-7,12,1,7,2,-12,-7,-21,-19],a:[27,-26,26,-17,20,-7,12,0,7,1,-9,-7,-15,-18],l:[25,-31,25,-18,19,-8,11,-1,7,0,-6,-8,-10,-16]},
 tron:{b:[28,-34,29,-17,26,-7,18,1,6,2,-9,-3,-19,-11,-22,-19],a:[27,-26,28,-17,24,-7,17,0,6,1,-7,-4,-14,-11,-16,-18],l:[25,-31,26,-18,22,-8,15,-1,6,0,-4,-5,-10,-12,-11,-16]},
 vuong:{b:[28,-34,28,-15,26,-4,19,2,5,2,-10,-3,-19,-12,-22,-19],a:[27,-26,27,-15,24,-4,18,1,5,1,-7,-4,-14,-12,-16,-18],l:[25,-31,25,-16,22,-5,16,0,6,0,-4,-5,-10,-13,-11,-16]},
 dai:{b:[28,-34,27,-18,23,-9,16,3,8,4,-9,-4,-18,-12,-21,-19],a:[27,-26,26,-18,21,-9,15,2,8,3,-6,-5,-13,-13,-15,-18],l:[25,-31,25,-19,19,-10,13,1,8,2,-3,-6,-8,-14,-10,-17]},
};
/** Màu riêng của mặt. hair: [giữa, sáng, nét]. */
export function faceColors(o,hair,tan,iris){
 return {white:'c.axis.h:2',lash:'ink',brow:o.tuoi===2||(o.tuoi===1&&hair.grey)?hair.dark:'#423042',irisD:iris,spark:'#efa463',rose:'#ee9184',lip:o.son?'#b5305f':'#a8543f',mouth:'#622239',lit:tan?'#ffcfaa':'#ffe3cc',...(o.quang?{bag:'#b58a94'}:{}),...(o.rau?{rau:hair.main,rauD:hair.dark}:{})};
}
export function head(o){
 const j=JAW[o.ham],g=new Grid(),old=o.tuoi??0;
 const out=[poly('b',-23,-46,-8,-56,20,-50,...j.b),poly('a',-20,-40,0,-54,24,-44,...j.a),poly('lit',-10,-31,3,-42,11,-36,18,-41,...j.l),
  poly('b',-16,-23,-23,-27,-26,-24,-23,-16,-16,-13),rect('a',-23,-23,4,6),poly('a',-12,-38,8,-43,-2,-32,-1,-36,-11,-27)];
 // Mũi: nữ và trẻ em nhỏ, nam có sống mũi, người già to và tròn.
 if(old===2)g.dot('b',14,-19).dot('b',15,-18,1,2).dot('b',11,-16,5).dot('b',10,-17);
 else if(o.mi||o.ham==='tron')g.dot('b',13,-16,2).dot('a',13,-17);
 else g.dot('b',14,-21,1,3).dot('b',15,-18,1,2).dot('b',12,-16,4);
 const m=o.ma??0;
 if(m)g.dot('rose',-5,-16,m>1?8:6,m>1?2:1).dot('rose',20,-16,m>1?5:4,m>1?2:1);
 if(m>1)g.dot('white',-3,-16,2);
 if(o.tan)for(const [x,y] of [[-3,-14],[0,-15],[3,-14],[18,-15],[21,-14],[1,-13]])g.dot('b',x,y);
 if(o.not)g.dot('lash',o.son?3:18,o.son?-6:-13,1,1);
 if(old){ // rãnh mũi má, nếp đuôi mắt
  g.dot('b',5,-15).dot('b',4,-14).dot('b',3,-13,1,old===2?3:2).dot('b',19,-14).dot('b',20,-13,1,old===2?3:2);
  g.dot('b',-11,-27).dot('b',-10,-26,2).dot('b',-11,-23,3).dot('b',-10,-20,2).dot('b',-11,-19);
  if(old===2)g.dot('b',-4,-18,8).dot('b',17,-18,6).dot('b',2,-38,12).dot('b',4,-41,8);
 }
 if(o.ham==='dai')g.dot('a',-2,-12,4).dot('a',-1,-11,4).dot('a',1,-10,3);
 g.dot('a',9,-4,5);
 return [...out,...g.rects()];
}
/** Mắt và mày. lift: mày nhướn khi nói; shut: chớp. */
export function eyes(o,lift=0,shut=false){
 const g=new Grid(),k=o.mat;
 const closed=k==='cuoi'?'cuoi':'nham';
 eye(g,o,false,shut&&k!=='cuoi'?closed:k==='nhay'?'vua':k);
 eye(g,o,true,shut&&k!=='cuoi'?closed:k);
 brows(g,o,lift);
 return g.rects();
}
export function mouth(o){
 const g=new Grid(),[x,rows]=MOUTH[o.mieng];
 g.rows(x,-11,rows,MAP);
 if(o.mieng==='rong')g.dot('b',2,-12).dot('b',16,-12);
 return [...g.rects(),...beard(o)];
}
/** Miệng nói: người ồn mở to, người ít lời mở nhỏ. */
export function speak(o,large){
 const g=new Grid(),loud=['tuoi','rang','o','rong'].includes(o.mieng),quiet=['thang','mim','nho','buon'].includes(o.mieng);
 const rows=large?loud?['mmmmmmmmmmm','dwwwwwwwwwd','ddddddddddd','.ddrrrrrdd.','..ddrrrdd..','....mmm....']:quiet?['mmmmmm','dwwwdd','.drrd.']:['mmmmmmmmm','dwwwwwwdd','.ddrrrdd.','..dddd...']
  :loud?['mmmmmmmmmm','.dwwwwwwd.','..ddrrdd..']:['mmmmmm','.dddd.'];
 g.rows(11-Math.floor(rows[0].length/2),-11,rows,MAP);
 return [...g.rects(),...beard(o)];
}
/** Kính nửa tròng tụt trên sống mũi của bác Đoan. */
export function halfGlasses(){
 return new Grid().dot('gong',-4,-20,12).dot('gong',-4,-19,1,3).dot('gong',7,-19,1,3).dot('gong',-3,-16,10).dot('gong',8,-20,8).dot('gong',16,-20,9).dot('gong',16,-19,1,3).dot('gong',24,-19,1,3).dot('gong',17,-16,7).dot('gong',-14,-21,10).rects();
}
/** Ria bạc của bác Thịnh (dày, cụp) và bác Đoan (mảnh, tỉa). */
function beard(o){
 const g=new Grid();
 if(o.rau===2)g.rows(2,-15,['....hhhhhhhhh....','..hhhhhhhhhhhhh..','.hhhhhkkkkkhhhhh.','hhhk.........khhh','.k.............k.'],{h:'rau',k:'rauD'});
 if(o.rau===1)g.rows(5,-14,['...hhhhhhh...','.hhhhhhhhhhh.','hkkkkkkkkkkkh'],{h:'rau',k:'rauD'});
 return g.rects();
}
