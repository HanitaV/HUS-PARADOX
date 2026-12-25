/** npx tsx tools/gfx/bosses/reach.ts : khung trúng đòn có phủ hộp đòn không (điểm đục, tính từ điểm neo). */
import { readFileSync } from 'node:fs';
import { frameOf, rigFrame, tickOfFrame, type RigAnim, type RigFile } from '../../../src/gfx/rig';
import { PAL } from './kit';
for (const [id, state, x0, y0, w, h] of [['gt', 'attack', 4, 4, 66, 38], ['gt', 'thrust2', 4, 4, 70, 38], ['gt.p2', 'attack', 4, 4, 66, 38], ['ds', 'attack', 0, 0, 62, 46], ['ds.p2', 'attack', 0, 0, 62, 46], ['xs', 'attack', -6, 0, 70, 58], ['xs.p2', 'attack', -6, 0, 70, 58]] as const) {
  const rig = JSON.parse(readFileSync(`assets/gfx/rigs/boss/boss.${id}.rig.json`, 'utf8')) as RigFile;
  const a = rig.anims[`${state}.active`] as RigAnim; const [ax, ay] = frameOf(rig, a).anchor;
  const b = rigFrame(rig, `${state}.active`, tickOfFrame(a, 2), PAL);
  let [n, right, top] = [0, 0, 0];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.data[(y * b.w + x) * 4 + 3] === 255) { const [px, py] = [x - ax, ay - y]; right = Math.max(right, px); if (px > 0) top = Math.max(top, py); if (px >= x0 && px < x0 + w && py >= y0 && py < y0 + h) n++; }
  console.log(`${id}/${state}: hộp tới x=${x0 + w}, y=${y0 + h}; hình tới x=${right}, y=${top}; phủ ${Math.round((n / (w * h)) * 100)}% hộp`);
}
