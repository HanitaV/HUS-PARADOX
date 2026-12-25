// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** npm run gfx:gen -- npc  →  assets/gfx/rigs/actor/<id>.rig.json cho 14 người đứng hoặc đi trong phòng. Màu và đồ cầm khớp hình lớn ở cast_*.ts. */
import { R, RAM, VUA, luoi, npc } from './npc_kit';
/** Sợi tóc: h giữa, H sáng, k tối. Giày g, G; đế n. */
const G = { n: '#fbf6ea' };

npc({ id: 'npc.thu', note: 'Thư, hình đứng trong phòng (đấu sĩ: actors/truong_ban): tóc búi cài bút chì, kính, tạp dề đỏ đun, găng trắng nâng tờ can.', c: 't', cB: 'T', shoe: 'g', shoeB: 'G',
  pal: { ...G, n: '#322628', t: '#8a6664', T: '#5f4748', g: '#5a4648', G: '#403234', h: '#6a424a', H: '#a06c70', k: '#452a32', r: '#cc5f5c', d: '#8a2a2e', l: '#ec9088', c: '#f3e3c2', C: '#cbb68c', y: '#f2b63c', q: '#e8f1f4', Q: '#a9bfca', v: '#ffffff', V: '#c4cad8', x: '#54424a' },
  hairB: luoi(-12, -16, ['...y...', '..y....', '.yhhh..', 'yhHhhh.', '.hhhhhh', '.khhhhh', '..kkhh.']),
  hair: luoi(-9, -16, ['', '', '', '.....hhhhhhh......', '....hhHHHhhhh.....', '...hhHHhhhhhhh....', '...hhHhhhhhhhh....', '...hhhhks..khhh...', '...hhhk......kh...', '...khh........h...', '...khh............', '...kh.............', '....k.............']),
  over: luoi(-9, -16, ['', '', '', '', '', '', '', '', '.......xxxx.xx....', '......xx..xx.x....', '..........x..x....', '.......xxxx.xx....']),
  body: luoi(-6, -14, ['...cccccc...', '..ccCccCcc..', '.Cccrccrcc..', '.CccrccrccC.', '.Ccdrrrrlc..', '.Ccdrrrrlc..', '.CcdrrrrlC..', '..CdddddlC..', '..Cdrrrrlc..', '..Cdrddrrl..', '..Cdrrrrrl..', '..Cdrrrrrl..', '..Cdrrrrrl..', '..Cdrrrrrl..', '..Cdrrrrrl..', '...ddddddd..']),
  arm0: luoi(-6, -12, ['.cc.........', 'CCc......cc.', 'Ccc......Cc.', 'Ccc..qqqqqCc', 'Ccc.qQQQqqCc', '.Cccqqqqqqcc', '..CvqQQqqqv.', '...VqqqqqqV.', '....QQQQQQ..']),
  arm1: luoi(-6, -16, ['.....qqqqqq.', '....qQQQqqq.', '.....qqqqqqv', '....vqQQqqqV', '...cVqqqqqCc', 'CcCcCQQQQQCc', 'CccC......c.', '.CC.........']), nod: 0 });

npc({ id: 'chi', note: 'Chi: tóc dài thẳng, áo khoác dài cổ cao, bìa hồ sơ, chìa bút.', c: 't', cB: 'T', w: 2, xB: -3, xF: 1, hip: 14,
  pal: { ...G, n: '#2a2632', t: '#4c4658', T: '#363142', g: '#5a5064', G: '#403848', h: '#4a3a4c', H: '#80688a', k: '#302434', r: '#b5433a', d: '#7a1a18', l: '#dd7a68', c: '#efe6da', y: '#d8b06a', Y: '#a37c3a', v: '#e6ecf3', x: '#8e9bb3' },
  hairB: luoi(-9, -10, ['...hhhhh..........', '...hHhhh..........', '..hhHhhh..........', '..hhHhhhhh........', '..hhHhhhhhh.......', '..hhHhhh..........', '..khHhhh..........', '..khhhhh..........', '..khhhh...........', '..kkhhh...........', '...kkh............']),
  hair: luoi(-9, -16, ['', '', '', '.....hhhhhhh......', '....hhHHHHhhhh....', '...hhHhhhhhhhhh...', '...hhhhhhhhhhhh...', '...hhHhhhhkhhhh...', '...hhHkkkkkkkkh...', '...hhHh.......h...', '...khHh.......h...', '...khhh...........', '...khhh...........', '...khhh...........', '...khh............']),
  body: luoi(-6, -14, ['..drrccrrl..', '..drrccrrl..', '..drrrccrrl.', '..drrrccrrl.', '..ddrrccrrl.', '..ddrrccrr..', '..ddrrccrr..', '..ddrrycrr..', '..ddrrttrrl.', '..ddrrttrrl.', '..ddrrttrrl.', '..ddrr..rrl.', '..ddrr..rrl.', '..ddrr..rrl.', '...ddd..rr..']),
  front: luoi(-9, -9, ['.yyyyy', 'YyccyY', 'Yyyyyy', 'YyyyyY', 'Yyyyyy', '.YYYY.']),
  arm0: [luoi(-6, -12, ['drr.........', 'drr.....rr..', 'drr.....rrl.', 'drr.....drl.', 'dr......drl.', 'dr......ccl.', 'cc......ss..', 'ss..........'])],
  arm1: luoi(-6, -12, ['drr.........', 'drr.....rr..', 'drr.....rrrr', 'drr......drrcss', 'dr.........dcssvvv', 'dr................', 'cc................', 'ss..........']) });

npc({ id: 'tin', note: 'Tín: gi-lê đỏ mận, tay áo trắng xắn, bảng kẹp trước ngực.', c: 't', cB: 'T',
  pal: { ...VUA, ...G, n: '#4a2c20', t: '#6a6484', T: '#4b4662', g: '#8a5642', G: '#643c2c', h: '#5a4654', H: '#947686', k: '#3a2c36', r: '#b8405a', d: '#7a1226', l: '#e07a8c', c: '#f7f4ea', C: '#c8c2d0', y: '#e9bd4a', o: '#a8784a', O: '#7a5230' },
  leg: R('t', 1, -12, 1, 1),
  hair: luoi(-9, -16, ['', '', '......hhhhhh......', '....hhHHHHHhhh....', '...hhHHhhhhkhhh...', '...hhHhhhhhkhhh...', '...hhhhhhhhhkhh...', '...hhhkssssskkh...', '...khh........h...', '...khk............', '....S.............']),
  body: luoi(-6, -14, ['...cccccc...', '..crcyycrc..', '.Cdrrcyrrlc.', '.CdrrryrrlC.', '.Cdrrrrrrl..', '..drrrdrrl..', '..drrrdrrl..', '..drrrdrrl..', '..drrrdrrl..', '...CcccccC..', '...tttttt...', '...Tttttt...']),
  front: luoi(1, -13, ['...yy...', 'oooyyooo', 'oCcccccO', 'orcCCCcO', 'occcccco', 'oycCCccO', 'occccccO', 'oOOOOOOO']),
  arm0: luoi(-6, -12, ['.cc.........', 'Ccc.........', 'Ccc.........', 'Cccc........', '.Cccc.......', '..CccSss....', '....CSsss...', '...........ss.']),
  arm1: luoi(-6, -12, ['.cc.........', 'Ccc.........', 'Ccc.......ss', 'Cccc.....yss', '.Cccc.......', '..CccSss....', '....CSsss...', '...........ss.']),
  arm2: luoi(-6, -12, ['.cc.........', 'Ccc.........', 'Ccc.........', 'Cccc......ss', '.Cccc....yss', '..CccSss....', '....CSsss...', '...........ss.']) });

npc({ id: 'moc', note: 'Mộc: mũ cam, yếm dính sơn, cuộn giấy màu cao hơn đầu.', c: 'r', cB: 'd', w: 4, xB: -5, xF: 1, size: [64, 60],
  pal: { ...G, n: '#4a3626', r: '#5570c4', d: '#34509c', l: '#8fa6ea', g: '#a07c58', G: '#745640', h: '#7a4a36', H: '#b07a54', k: '#54301f', c: '#f4ead4', C: '#cbbc98', o: '#e28f27', O: '#a65f10', p: '#f0c070', q: '#f6e3c8', Q: '#d0aa7a', m: '#6fc6b8' },
  leg: (g) => { R('l', 4, -12, 1, 8)(g); R('o', 2, -8, 1, 1)(g); R('m', 1, -5, 2, 1)(g); },
  back: luoi(-13, -33, ['.QQQQ.', 'QqkkqQ', 'QqqqqQ', 'QqqqqQ', 'QmmmmQ', 'QqqqqQ', 'QoooOQ', ...Array(26).fill('QqqqqQ'), 'QlrrdQ', 'QqqqqQ', 'QqqqqQ', 'QqqqqQ', '.QQQQ.']),
  hair: luoi(-9, -16, ['', '', '......ooooo.......', '....oopppoooo.....', '...oopooooooOo....', '...oomoooooooo....', '...Oooooooooooooo.', '...OOOOOOOOOoooooo', '...hhhhhkhhhk.....', '...khHh.......h...', '...khh............', '...khh............', '....k.............']),
  body: luoi(-6, -14, ['...cccccc...', '..crccccrc..', '..CrccccrcC.', '.CcorrrroCc.', '.CcrrrrrrcC.', '..CrlddrrcC.', '..Crrddrrc..', '..drrrrrro..', '..dmrrrrrr..', '..drrrrrrrl.', '..ddrrrrrr..', '..ddrrrrrl..', '..ddrrrrrl..']),
  arm0: luoi(-9, -13, ['.ss.........', 'Sss.cc......', '.CCccc.....cc', '..Cccc.....cc', '...........Cc', '...........Cc', '...........ss', '...........ss', '...........ss', '...........ss']),
  arm1: luoi(-9, -21, ['............ssss', '............ss..', '.............sS', '.............ss', '............cc', '...........ccc', '...........cc', '', '.ss.........', 'Sss.cc......', '.CCccc.....', '..Cccc.....']) });

npc({ id: 'npc.kien', note: 'Kiên, hình đứng trong phòng (đấu sĩ: actors/truong_ban): lưng gù, áo trùm xanh, tai nghe cam, hộp ba núm có cáp kéo lê.', c: 't', cB: 'T', hx: 2, neck: 12, gesture: [120, 200],
  pal: { ...VUA, ...G, n: '#3f78ea', t: '#5e678c', T: '#444c6c', g: '#dce8ff', G: '#9fb4dc', h: '#565064', H: '#8e8aa4', k: '#38343f', r: '#3f78ea', d: '#1c439c', l: '#86aefc', o: '#f08f5a', O: '#b45a2c', x: '#6d7698', X: '#4a5272', c: '#c6d0e2', C: '#8e9bb3' },
  back: [luoi(-9, -14, ['...dddd', '..drrrr', '..drrrr', '..ddrrr', '...ddd.']), luoi(-14, -2, ['.......C.C', '.......C..', '......C...', '.....C....', '....C.....', '....C.....', '...C......', '...C......', '..C.......', '..C.......', '.C........', 'C.........', '..........'])],
  hair: luoi(-9, -16, ['', '......hhhhhhh.....', '....hhhHHhhhhh....', '...hhHHhhhhhhhh...', '...hhHhhhhhhhhh...', '...hhhhhkhhkhhk...', '...hhhkhskkskkh...', '...hhk.ks..k......', '...khk............', '...khk............', '....k.............']),
  over: luoi(-9, -18, ['..................', '......xxxxxxx.....', '....xxXXXXXXXxx...', '...xX..........x..', '...xX.............', '...xX.............', '...xX.............', '...xX.............', '..ooooo...........', '..oXXXo...........', '..oXXXo...........', '..oXXXo...........', '..Ooooo...........']),
  body: luoi(-6, -14, ['...llllllll.', '..drrrrrrrl.', '.drrrdccrrl.', '.drrrrccrrrl', '.ddrrrcrcrrl', '.ddrrrrrrrrl', '.ddrrrrrrrr.', '..ddrrrrrrr.', '..ddrrrrrrr.', '..dddrrrrrr.', '..dddddddd..']),
  front: luoi(-2, -6, ['CCCCCCCC', 'CoCcCcCX', 'CCCCCCCX', 'XXXXXXXX']),
  arm0: luoi(-7, -12, ['.rr..........', 'drr.......rrl', 'drr.......rrl', 'drr.......drl', 'ddrr......drl', '.ddrr.....rr.', '..dXss...XX..', '....ss..ss...', '.............']),
  arm1: luoi(-7, -12, ['.rr..........', 'drr.......rrl', 'drr.......rrl', 'drr.......drl', 'ddrr......drl', '.ddrrs....rr.', '..dXss...XX..', '....ss...ss..', '.............']),
  arm2: luoi(-7, -20, ['ss...........', 'ss...........', 'XX...........', 'drr..........', 'drr..........', 'ddr..........', '.dr..........', '.drr.........', 'ddrr.........', 'ddr.......rrl', '.d........rrl', '..........drl', '..........drl', '..........rr.', '.........XX..', '........ss...']), nod: 1 });

npc({ id: 'man', note: 'Cô Mận: tóc uốn, áo đất nung chấm hoa, chồng ghế nhựa có buộc sợi len.', c: 't', cB: 'T', w: 4, xB: -5, xF: 1, hip: 12, neck: 13,
  pal: { ...VUA, ...G, n: '#6a3420', t: '#86607a', T: '#604458', g: '#d07c58', G: '#96523a', h: '#5c4240', H: '#94706a', k: '#3a2826', r: '#cf7d55', d: '#8c4a32', l: '#f2ae88', c: '#f6e6cc', a: '#8fb4c4', A: '#5e8494', i: '#d8e6ec', I: '#a2b4be', o: '#e8483c' },
  hairB: luoi(-12, -16, ['', '....hhh.', '..hhhhhh', '.hhHhhhh', '.hHhhhhh', 'hhhhhhhh', 'hHhhhhhh', 'hhhhhhhh', 'khhhhhhh', '.khhHhhh', '.kkhhhh.', '..kkhk..']),
  hair: luoi(-9, -17, ['......hhh.hhh.....', '....hhHHhhHHhhh...', '...hHHhhhhhhhhhh..', '..hhhhhHhhhHhhhhh.', '..hHhhhhhhhhhhHhh.', '..hhhhHhhkhhhkhhh.', '..hhhhhhks.kk.khh.', '..hhHhhk......khh.', '..khhhk.......kh..', '...khhk.......k...', '...kkk............']),
  body: luoi(-7, -14, ['....ccccc.....', '..drrcccrrl...', '.drrrrcrrrrl..', '.drcrrrrrcrl..', '.ddrrrdrrrrl..', '.ddrrrdrrrrl..', '.ddrcrdrrrrl..', '.ddrrrdrcrrl..', '.ddrrrdrrrrl..', '.dcrrrdrrrcl..', 'ddrrrrdrrrrrl.', 'ddrrcrdrrrrrl.', 'dddddddddddd..']),
  arm0: luoi(-8, -12, ['.drr.........', '.drr.....rrl.', '.drr.....rrl......', '.ddr.....drriiiiii', '..dr......drrIIIi.', '..dr......aarraaaa', '..ss......Aassa.A.', '..ss.....iiiiiiiii', '.........iI....I.i', '........aaaaaaaaaa', '........aA.....A.a', '........a......A.a', '........a......o.a', '...............oo.', '...............o..', '................o.']),
  arm1: luoi(-8, -16, ['...............aaaaaa', '...............aA..Aa', '...............a...oa', '...............a...oa', '.............sss...o.', '.drr........drss..o..', '.drr.....rrrrr...', '.drr.....rrrd.....', '.ddr..............', '..dr.....iiiiiiiii', '..dr.....iI....I.i', '..ss....aaaaaaaaaa', '..ss....aA.....A.a', '........a......A.a', '........a........a']) });

npc({ id: 'unknown', note: 'Người chưa lộ tên: mũ trùm, áo dài, mặt là mảng tối.', c: 't', cB: 'T', face: false, hip: 12, gesture: [130, 200],
  pal: { ...G, n: '#2a323c', t: '#5a6674', T: '#424c58', g: '#8494a0', G: '#5e6c78', r: '#5f8494', d: '#3b5866', l: '#92c0d3', f: '#222c3a', F: '#344354', x: '#2a4350' },
  hair: luoi(-9, -17, ['', '......lllll.......', '....rrrrrrrll.....', '...drrrrrrrrrl....', '..drrrdddddddrl...', '..drrdfffffffdl...', '..drrdffffFffdr...', '..drdfffffFFffr...', '..drdffffffFffr...', '..drdffffffFffr...', '..drdffffffffdr...', '..ddrdfffffffd....', '..ddrrdfffffd.....', '...ddrrddddd......', '....dddrrr........']),
  body: luoi(-7, -14, ['...rrrrrrrr...', '..drrrrrrrrl..', '..drrrrrxrrl..', '.ddrrrrrxrrrl.', '.ddrrrrrxrrrl.', '.ddrrrrrxxrrl.', '.ddrrrrrxrrrl.', '..ddrrrrxrrl..', '..ddrrrrxxrl..', '..ddrrrrxrrl..', '..ddrrrrxrrl..', '.dddrrrrxrrrl.', '.dddrrrrxrrrl.', '.ddddrrrxrrrl.', '.ddddrrrxrrrl.', '.dddddddxdddd.', '..xxxxxxxxxx..']),
  arm0: luoi(-7, -11, ['dr...........', 'dr.........rl', 'dr.........rl', 'drr........rl', 'ddr........rl', '.dr.......dr.', '.dd.......dd.', '..x........x.']),
  arm1: luoi(-7, -11, ['dr...........', 'dr.........rl', 'dr.........rl', 'drr........rl', 'ddrr......drl', '.ddrrr..rrrr.', '..dddrrrrrd..', '....dddddd...']), nod: 1 });

npc({ id: 'mai', note: 'Mai: thấp, tóc đuôi ngựa, áo đỏ ngắn, hai ống bản vẽ, đèn pin.', c: 'c', cB: 'C', shoe: 'r', shoeB: 'd', hip: 11, neck: 12, waist: 'M',
  pal: { ...G, c: '#fff1ee', C: '#d4b8b8', r: '#d24a45', d: '#8c1a1c', l: '#f28a7e', h: '#584452', H: '#8c7284', k: '#382a34', m: '#2b7048', M: '#1c4e32', L: '#58a47a', q: '#bfe0f2', Q: '#7aa8c6', y: '#e9bd4a', Y: '#ae8420', x: '#fff6c8' },
  back: luoi(-14, -25, ['.rrr..........', 'rllrr.........', 'drrrr.........', '.QqqQ.........', '..QqqQ.mmm....', '..QqqQmLLmm...', '...QqqQmmmm...', '...QqqQQqqQ...', '....QqqQQqqQ..', '....QqqQQqqQ..', '.....QqqQQqqQ.', '.....QqqQ.QqqQ', '......QqqQ.QqQ', '......QqqQ....', '.......QQ.....']),
  hairB: luoi(-15, -15, ['....hhhh', '..hhhHHh', '.hhHhhhr', '.hHhhkkr', 'hhHhk...', 'hhhhk...', 'khhk....', 'khhk....', '.khh....', '..kk....']),
  hair: luoi(-9, -16, ['', '', '......hhhhhh......', '....hhHHHHhhhh....', '...hhHHhhhhhhhh...', '...hhHhhhhhhhhh...', '...hhhhhkhhhkhh...', '...hhhkhk.kk.kh...', '...khh........h...', '....hk........k...', '....k.............']),
  body: luoi(-6, -13, ['...ccccccc..', '..drrrcrrl..', '..drrrcrrrl.', '.ddrrrcrrrl.', '.ddrrrcrrrl.', '.ddrrrcrrrl.', '..dccccccc..', '..MmmMmmML..', '.MmmmMmmmmL.', '.MmmmMmmmmL.', '.MMMMMMMMMM.']),
  arm0: luoi(-7, -11, ['.drr.........', '.drr......rl.', '.drr......rl.', '.dr.......rl.', '.dr.......dr.', '.cc.......cc.', '.ss.......ss.', '.ss.......yY.', '..........yY.', '.........yyyy']),
  arm1: luoi(-7, -11, ['.drr.........', '.drr......rl.', '.drr......rrrr.', '.dr........drcssyyy', '.dr..........cssYYyx', '.cc................y', '.ss................', '.ss................']) });

npc({ id: 'yen', note: 'Chị Yến: váy tím dài, búi thấp, túi vải lục chạm gối, hai tay mở.', c: 's', cB: 'S', w: 2, xB: -3, xF: 1, hip: 13,
  pal: { ...G, n: '#4a3040', g: '#8a6278', G: '#62465a', h: '#64485a', H: '#a07a8c', k: '#42303c', r: '#8a5cc8', d: '#5c3596', l: '#b896ea', c: '#e8def4', C: '#bba8d4', m: '#10975d', M: '#0b6840', L: '#54c896', v: '#fbf6ea' },
  hairB: luoi(-11, -9, ['..hhhh', '.hHHhh', '.hHhhc', '.khhhc', '..kkk.']),
  hair: luoi(-9, -16, ['', '', '......hhhhhh......', '....hhHHHhhhhh....', '...hhHHhhkhhhhh...', '...hhHhhk.khhhh...', '...hhhhk....khh...', '...hhhk......kh...', '...khhk.......h...', '...khk............', '....h.............']),
  body: luoi(-8, -14, ['.....cccccc.....', '....Cccrccc.....', '....drrrrrl.....', '....drrrrrrl....', '....ddrrrrl.....', '.....drrrrl.....', '.....CcccccC....', '.....drrrrl.....', '....ddrrrrrl....', '....drrdrrrl....', '...ddrrdrrrrl...', '...ddrrdrrdrl...', '...drrrdrrdrrl..', '..ddrrrdrrdrrl..', '..ddrrrdrrrdrl..', '..ddrrdrrrrdrrl.', '.dddrrdrrrrdrrl.', '.ddddddddddddddd']),
  front: luoi(-12, -13, ['.........m...', '........m....', '........m....', '.......M.m...', '.......M.m...', '......M..m...', '......M..m...', '.....M...m...', '.....Mvvvm...', '...MmmmmmmL..', '...MmmmmmmL..', '...MmLLLmmL..', '...MmLmmmmL..', '...MmLmmmmL..', '...MMmmmmmL..', '....MMMMMM...']),
  arm0: luoi(-7, -12, ['.dr...........', '.drr.....rl...', '.drr.....rrl..', '.ddr.....drl..', '..dr......drl.', '..dr.......cc.', '..cc.......sss', '..ss........ss']),
  arm1: luoi(-7, -12, ['.dr...........', '.drr.....rl...', '.drr.....rrrl..s', '.ddr......drrcss', '..dr.........csss', '..dr.............', '..cc..........', '..ss..........']) });

npc({ id: 'reader', note: 'Độc giả học kỳ sau: balô, ôm sách, lễ phép và hơi vội.', c: 't', cB: 'T',
  pal: { ...G, n: '#fbf6ea', t: '#7a7896', T: '#585674', g: '#ede5b6', G: '#b8ae7e', h: '#5e4a3e', H: '#96785e', k: '#3e2f28', r: '#8d82cc', d: '#57509a', l: '#bcb4ee', c: '#f6f0de', C: '#ccc2a0', o: '#c9824e', O: '#8e5632', p: '#e8a876', y: '#ede5b6', q: '#4f9e96', Q: '#30706a' },
  back: luoi(-12, -14, ['...OOOO', '..OoooO', '.OoppoO', '.OoooO.', '.OoooO.', 'OooooO.', 'OoOOoO.', 'OoooooO', 'OoooooO', '.OOOOO.']),
  hair: luoi(-9, -16, ['', '........hh........', '......hhhhhhh.....', '....hhHHHHhhhh....', '...hhHHhhhhHhhh...', '...hhHhhhhhhhhh...', '...hhhhhhkhhkhh...', '...hhhkhksskskh...', '...khhk.......h...', '...khk............', '....S.............']),
  body: luoi(-6, -14, ['...cccccc...', '..Occcccco..', '..Orrccrrol.', '.dOrrrrrrol.', '.dOrrrrrrol.', '.ddrrrrrrrl.', '.ddrrrrrrrl.', '..drrrrrrrl.', '..ddrrrrrrl.', '..dddddddd..', '...tttttt...']),
  arm0: luoi(-7, -12, ['..rr.........', '.drr..qqqqqq.', '.drr..qccccQrl', '.ddr..qqyyqQrl', '.ddrr.qqqqqQrl', '..ddrrrssqqQr.', '...dddrssqss.', '......QQQQss.']),
  arm1: luoi(-7, -12, ['..rr.........', '.drr......rr.', '.drrcccc.ccrl.', '.ddrqcCCcCCcqrl', '.ddrqcCCcCCcqrl', '..ddrcccccccrr.', '...ddssQQQss..', '.....ss...ss.']),
  arm2: luoi(-7, -12, ['..rr.........', '.drr......rr.', '.drrccccc.crl.', '.ddrqcCCcc.cqrl', '.ddrqcCCcCccqrl', '..ddrcccccccrr.', '...ddssQQQss..', '.....ss...ss.']), nod: 1 });

// Nhóm học: ba người chụm đầu quanh một xấp giấy. Cả lớp: ba người ngồi ghế băng. Vẽ thành một khối, thân thở chung.
const mini = (x: number, y: number, hair: string[], o: any = {}) => (g: any) => { // đầu nhỏ của người phía sau, cùng khuôn mặt
  R('s', x - 3, y - 10, 8, 7)(g); R('s', x - 2, y - 3, 6, 2)(g); R('S', x - 2, y - 2, 2, 1)(g); R('S', x - 1, y - 1, 4, 3)(g); R('s', x + 5, y - 6, 1, 2)(g); R('b', x - 1, y - 5, 2, 1)(g);
  if (o.cuoi) { for (const [dx, dy] of [[0, 0], [1, -1], [2, 0], [3, 0], [4, -1]]) R('e', x + dx, y - 6 + dy, 1, 1)(g); } else { R('w', x, y - 7, 1, 1)(g); R('E', x + 1, y - 7, 1, 1)(g); R('e', x + 1, y - 6, 1, 1)(g); R('E', x + 4, y - 7, 1, 1)(g); R('e', x + 4, y - 6, 1, 1)(g); }
  luoi(x - 5, y - 13, hair)(g); };
const TOC = { bob: ['...hhhhhh..', '..hHHHhhhh.', '.hhHhhhhhhh', '.hhhhhkhhkh', '.hhk.k.k..h', '.hhk......h', '.hhk......h', '.hhk.......', '.hhk.......', '.khh.......', '..kk.......'], ngan: ['...uuuuuu..', '..uUUUuuuu.', '.uuUuuuuuuu', '.uuuuuuuvuu', '.uuv.v..vuu', '.uv........', '.v.........'], duoi: ['...ooooooo.', '.oooHHooooo', 'oooHooooooo', 'ooooooooOoo', 'oOoO.O..O.o', 'oO........O', 'oo.........', '.O.........'] };
const HUE = { h: '#5a3c46', H: '#94666e', k: '#3a262e', u: '#4c4c6c', U: '#8286ae', v: '#32324a', o: '#9a6240', O: '#6a4028' };
npc({ id: 'group', note: 'Nhóm học: ba người chụm đầu quanh một xấp giấy.', legs: false, face: false, hitbox: [14, 30], size: [64, 56],
  pal: { ...G, ...HUE, r: '#c8708e', d: '#7d3b56', l: '#ecaac0', a: '#6fae8a', A: '#437a5c', i: '#aee0c2', y: '#e2b45c', Y: '#a87c34', z: '#ffdf9a', t: '#5a5a7a', T: '#444460', x: '#7a6858', X: '#5a4a40', c: '#fbf4e2', C: '#ccc0a0', g: '#efe8dc', m: '#b0a898' },
  base: (g) => { for (const [x, c, s] of [[-15, 'T', 'm'], [-11, 't', 'g'], [-3, 'X', 'm'], [2, 'x', 'g'], [10, 'T', 'm'], [14, 't', 'g']]) { R(c, x, -17, 4, 5)(g); R(c, x, -13, 3, 11)(g); R(s, x - (x > 6 ? 1 : 0), -3, 4, 2)(g); R('n', x - (x > 6 ? 1 : 0), -1, 4, 1)(g); } },
  body: [luoi(-17, -12, ['...aaaaai..', '..Aaaaaaai.', '.Aaaaaaaai.', '.AAaaaaaaai', '.AAaaaaaaaaa', '.AAaaaaaAaaaaa', '..AaaaaaaAAaaass', '..AAaaaaai..AAss', '..AAaaaaai.', '..AAAAAAAA.']),
    luoi(7, -12, ['...yyyyy...', '..zyyyyyyY.', '..zyyyyyyyY', '.zyyyyyyyYY', '.yyyyyyyyYY', 'yyyyYyyyyYY', 'ssYY.yyyyY.', 'ss..zyyyyY.', '....zyyyyY.', '....YYYYYY.']),
    luoi(-6, -12, ['...rrrrrr...', '..drrrrrrl..', '.drrrrrrrrl.', '.ddrrrrrrrl.', '.ddrrrrrrrl.', '.ddrrrrrrrl.', '..drrrrrrl..', '..drrrrrrl..', '..drrrrrrl..', '..dddddddd..']),
    luoi(-3, -7, ['.cccccc.', 'cCCCcccc', 'ccccCCcc', 'cCCccccc', 'CCCCCCCC']), luoi(-5, -4, ['ss......ss', 'ss......ss'])],
  hair: [mini(-13, 1, TOC.ngan), (g) => { const f = { put: (m: any, c: string) => g.put(new Set([...m].map((k: number) => { const X = (k % 512) - 200, Y = Math.floor(k / 512) - 200; return (Y + 200) * 512 + (24 - X) + 200; })), c) }; mini(11, 1, TOC.duoi)(f); }],
  over: mini(-1, -1, TOC.bob), arm0: luoi(-1, -9, ['..']), arm1: luoi(5, -13, ['.ss', '.ss', 'ss.', 'll.', 'rl.']), nod: 1, gesture: [120, 200] });
npc({ id: 'class', note: 'Cả lớp: ba người ngồi ghế băng.', legs: false, face: false, hitbox: [14, 30], size: [64, 56], hip: 10,
  pal: { ...G, ...HUE, r: '#74b06c', d: '#437d3b', l: '#aee0a4', a: '#c48ac8', A: '#7c4c84', i: '#e8bcea', y: '#7fa8d8', Y: '#4a6ea0', z: '#bcd8f4', t: '#5a5a7a', T: '#444460', x: '#7a6858', X: '#5a4a40', g: '#efe8dc', m: '#b0a898', f: '#a87848', F: '#6e4a2c', D: '#cfa06c' },
  base: (g) => { R('f', -22, -9, 45, 3)(g); R('D', -22, -9, 45, 1)(g); R('F', -22, -6, 45, 1)(g); for (const x of [-20, 18]) R('F', x, -5, 3, 5)(g); for (const [x, c, d] of [[-15, 't', 'T'], [0, 'x', 'X'], [14, 't', 'T']]) { R(d, x - 1, -13, 4, 5)(g); R(c, x, -13, 6, 5)(g); R(d, x, -9, 3, 7)(g); R(c, x + 3, -9, 3, 7)(g); R('m', x, -3, 3, 2)(g); R('g', x + 3, -3, 4, 2)(g); R('n', x, -1, 7, 1)(g); } },
  body: [luoi(-19, -11, ['..aaaaai.', '.Aaaaaaai', '.Aaaaaaai', '.AAaaaaai', '.AAaaaaai', '.AAAaaass', '..AAAAAss', '..AAAAAA.', '..AAAAAA.']), luoi(10, -11, ['..yyyyyz.', '.Yyyyyyyz', '.Yyyyyyyz', '.YYyyyyyz', '.YYyyyyyz', '.YYYyyyss', '..YYYYYss', '..YYYYYY.', '..YYYYYY.']), luoi(-4, -11, ['..rrrrrl.', '.drrrrrrl', '.drrrrrrl', '.ddrrrrrl', '.ddrrrrrl', '.dddrrrss', '..dddddss', '..dddddd.', '..dddddd.'])],
  hair: [mini(-15, 2, TOC.duoi), mini(14, 2, TOC.ngan)], over: mini(0, 1, TOC.bob, {}),
  arm0: luoi(4, -5, ['ss']), arm1: luoi(12, -21, ['........ss', '........ss', '........yz', '.......Yyz', '.......Yy.', '......Yyy.', '......Yy..', '.....Yy...']) });

npc({ id: 'last_seat', note: 'Người ngồi cuối: áo khoác tay dài quá bàn tay, tóc che nửa mặt.', c: 't', cB: 'T', run: true, stride: 6, hx: 1, neck: 12, hitbox: [14, 29], blush: false,
  pal: { ...VUA, ...G, n: '#7fb0bc', t: '#77738a', T: '#56526a', g: '#e6ded0', G: '#b0a696', h: '#5e5050', H: '#94827e', k: '#3e3436', r: '#c39a72', d: '#82603e', l: '#e6c8a4', c: '#7fb0bc', C: '#4d7a88' },
  hair: luoi(-9, -16, ['', '', '......hhhhhh......', '....hhHHHhhhhh....', '...hhHHhhhhhhhh...', '...hhHhhhhhhhhhh..', '...hhHhhhhhhkhhh..', '...hhHhhhhk.kkkh..', '...hhhhhhk........', '...khhhhhk........', '...khhhhk.........', '...kkhhk..........', '....kkk...........']),
  body: luoi(-8, -14, ['....drrccrr....', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '..ddrrrccrrrl..', '.dddrrrccrrrl..', '.dddrrrccrrrrl.', '.dddrrrttrrrrl.', '.dddrrrttrrrrl.', '.dddrrr..rrrrl.', '.dddrrr..rrrrl.', '.dddddd..rrrrr.']),
  arm0: luoi(-9, -12, ['...dr..........', '..drr.......rl.', '..drr.......rrl', '.ddrr.......rrl', '.ddrr.......rrl', '.ddrr.......rrl', '.ddrr.......rrl', '.ddrr.......rrl', '.ddrr.......rrl', '.dddd.......ddd', '..dd........dd.']),
  arm1: luoi(-9, -12, ['...dr..........', '..drr.......rl.', '..drr.......rrl', '.ddrr.......rrl', '.ddrrr.....rrrl', '..ddrrrrrrrrrl.', '...dddrrrrrdd..', '.....ddddddd...']) });

npc({ id: 'npc.nguoi_di_theo', note: 'Người đi theo: mũ lưỡi trai, túi to, bước dè dặt.', c: 't', cB: 'T', run: true, stride: 5, hip: 12, hitbox: [14, 28],
  pal: { ...G, n: '#fbf6ea', t: '#8a7a5c', T: '#655842', g: '#6f8ea0', G: '#4c6676', h: '#6e4e3c', H: '#a4785a', k: '#4a3226', r: '#c9b48a', d: '#8f7a52', l: '#fff0c4', m: '#5f97a8', M: '#3e6a7a', L: '#a2d0dc', c: '#fbf4e0', o: '#d98a4e', O: '#9c5a2c' },
  back: luoi(-15, -13, ['....MMMMM..', '..MMmmmmmM.', '..MLLmmmmm.', '.MmLmmmmmm.', '.MmmmmmmmmM', '.MMMMMMMMMM', '.MmmmmmmmmM', '.MmmMMMmmmM', '.MmmMmMmmmM', '..MmmmmmmM.', '...MMMMMM..']),
  hair: luoi(-9, -16, ['', '', '......mmmmm.......', '....mmLLLmmmm.....', '...mmLmmmmmMmm....', '...mmmmmmmmmmm....', '...Mmmmmmmmmmmmm..', '...MMMMMMMMMmmmmm.', '...hhhhhkhhhk.....', '...khHh...........', '...khh............', '....hk............', '....k.............']),
  body: luoi(-6, -14, ['...ccccccc..', '..dMrrrrrl..', '..drMrrrrrl.', '.ddrrMrrrrl.', '.ddrrrMrrrl.', '.ddrrrrMrrl.', '.ddrrrrrMrl.', '..ddrrrrrr..', '..ddrrrrrr..', '..ddddddddd.', '...ttttttt..']),
  arm0: luoi(-7, -12, ['..rr.........', '.drr......rl.', '.drr......rl.', '.ddr......rl.', '..ddr.....dr.', '...drr....dr.', '....ss....ss.', '....ss....ss.']),
  arm1: luoi(-7, -12, ['..rr.........', '.drr......rl.', '.drrr.....rl.', '..ddrss..rrl.', '...ddssssrr..', '.......ss....']) });
