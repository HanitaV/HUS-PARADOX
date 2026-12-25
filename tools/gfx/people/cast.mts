// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** npm run gfx:gen -- cast  →  assets/gfx/rigs/cast/<id>.rig.json. Lọc khi đang vẽ: CAST=an,thu npx tsx tools/gfx/people/cast.mts */
import { cast } from './cast_kit';
import * as A from './cast_dau_si';
import * as B from './cast_sinh_vien';
import * as C from './cast_ngoai_le';
import * as D from './cast_chi_noi';
const only = process.env.CAST ? process.env.CAST.split(',') : null;
for (const p of [A, B, C, D].flatMap((m) => Object.values(m))) if (!only || only.includes(p.id)) try { cast(p); } catch (e) { console.error(p.id, e); process.exitCode = 1; }
