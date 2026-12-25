/**
 * Vật đặt sẵn theo cờ truyện, không cần trường mới trong RoomSpec.
 * Quy ước: phòng có địch `enemy` VÀ storyFlags[flag] truthy thì có vật `object`. Phòng testOnly luôn có, để thử địch riêng lẻ.
 */
import type { EnemyId } from '../../contract/content';
import type { World } from '../world';

interface FlagProp { enemy: EnemyId; flag: string; object: string }
const TABLE: FlagProp[] = [
  { enemy: 'enemy.tia_quet', flag: 'pro.folded', object: 'prop.fold' }, // nếp gấp giấy chắn tia, có sau cảnh gấp mép
];

export function placeFlagProps(w: World): void {
  const S = w.spec;
  const R = w.s.room;
  for (const t of TABLE) {
    if (!S.waves?.some((v) => v.enemies.some((e) => e.defId === t.enemy))) continue;
    if (!S.testOnly && !w.flags[t.flag]) continue;
    if (S.template === 'vertical') {
      // Leo cao: cứ ba bậc có một chỗ nấp, đặt lệch khỏi tâm bậc
      R.platforms.forEach((p, i) => { if (i % 3 === 1) w.spawn(t.object, -1, p.x + p.w - 20, p.y); });
      continue;
    }
    // Phòng giữ vật: đặt ở hai rìa để vật ở giữa vẫn phải tự che
    const xs = S.objective.type === 'protect' ? [R.w * 0.16, R.w * 0.84] : Array.from({ length: Math.ceil((R.w - 200) / 320) }, (_, i) => 200 + i * 320);
    for (const x of xs) { const p = w.standAt(x); w.spawn(t.object, -1, p.x, p.y); }
  }
}
