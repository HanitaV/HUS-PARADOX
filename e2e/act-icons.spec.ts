/** Hình trên thanh hành động lấy đúng tệp mỹ thuật ở từng trạng thái. Ảnh: act-icons-*.png (cả khung) và act-icons-*-bar.png (dải dưới, phóng to). */
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { ContentDb } from '../src/contract/content';
import { Btn, type SimConfig, type SimEvent, type SimSnapshot } from '../src/contract/sim';
import { createSim } from '../src/sim';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import { nodes } from './content';
import { openAt, screen, shot } from './helpers';

const db: ContentDb = { files: Object.fromEntries(readdirSync('content', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.json')).map((f) => [`content/${f.replace(/\\/g, '/')}`, JSON.parse(readFileSync(`content/${f}`, 'utf8'))])) };
const node = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const slot = (page: Page, id: string) => page.locator(`.actionbar.t0 [data-slot="${id}"]`);
const settings = (page: Page, s: object = {}) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify(v)), { v: SETTINGS_VERSION, textSpeed: 'instant', keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } }, ...s });
/** Hình đang hiện là canvas 16×16 từ kho, không phải nét chung. */
const art = async (page: Page, id: string, key: string) => {
  await expect(slot(page, id), id).toHaveAttribute('data-icon', key);
  await expect(slot(page, id).locator('.glyph canvas[width="16"]'), id).toBeVisible();
};
async function shots(page: Page, name: string): Promise<void> {
  await shot(page, `act-icons-${name}`);
  const b = (await page.locator('.deck.t0').boundingBox())!;
  const old = page.viewportSize()!;
  await page.screenshot({ path: `e2e/screenshots/act-icons-${name}-bar.png`, clip: { x: Math.max(0, b.x - 6), y: b.y - 24, width: Math.min(old.width - b.x, b.width + 12), height: b.height + 36 } });
  // 1×: khung đúng 480×270
  await page.setViewportSize({ width: 480, height: 270 });
  await page.waitForTimeout(150);
  await shot(page, `act-icons-${name}-1x`);
  await page.setViewportSize(old);
}

interface Tape { config: SimConfig; inputs: number[][]; at: Record<string, number> }
const active = (s: SimSnapshot) => s.entities.find((e) => e.id === s.teams[0]!.members[s.teams[0]!.active]!.entityId)!;
function tape(ticks: number, drive: (s: SimSnapshot) => number, mark: (e: SimEvent) => string | null): Tape {
  const config: SimConfig = { mode: 'story', difficulty: 'normal', seed: 3, roomId: 'room.tut.khien', teams: [{ control: 'p1', members: ['an'] }] };
  const sim = createSim(config, db);
  const out: Tape = { config, inputs: [], at: {} };
  for (let i = 0; i < ticks; i++) {
    const input = [drive(sim.snapshot())];
    out.inputs.push(input);
    sim.step(input);
    for (const e of sim.drainEvents()) { const k = mark(e); if (k) out.at[k] ??= sim.snapshot().tick; }
  }
  return out;
}
const to = async (page: Page, until: number) => {
  await page.evaluate((u) => window.__paradox.autoplay({ speed: 12, until: u }), until);
  await page.waitForFunction((u) => window.__paradox.battle()!.tick >= u, until);
};
async function play(page: Page, t: Tape, until: number): Promise<void> {
  await page.goto('/?e2e=1');
  await page.evaluate((r) => localStorage.setItem('paradox.replay.v1', JSON.stringify(r)), { contract: 1, config: t.config, inputs: t.inputs, checkpoints: [] });
  await page.goto('/?e2e=1&replay=last');
  await page.waitForFunction(() => window.__paradox?.battle());
  await to(page, 40);
  await page.waitForTimeout(700); // hình nạp lười
  await to(page, until);
}

for (const scale of ['normal', 'huge'] as const) test(`dụng cụ, trang nháp, hình chung (${scale})`, async ({ page }) => {
  await settings(page, { textScale: scale });
  await openAt(page, node('room.pro.gt'), { runTools: ['tool.com_pa', 'tool.giay_can'], runUpgrades: ['up.thuoc_chia_khoang'], companion: 'quang' });
  await expect(screen(page, 'battle')).toBeVisible();
  await art(page, 'tool0', 'icon/tool.com_pa');
  await art(page, 'tool1', 'icon/tool.giay_can');
  await art(page, 'dodge', 'icon/skill.dodge');
  await art(page, 'guard', 'icon/skill.guard');
  await art(page, 'jump', 'icon/skill.jump');
  await art(page, 'flask', 'icon/flask');
  // Số trang nháp không đổi từ khung đầu, hình vẫn phải tới.
  await expect(page.locator('.drafts canvas')).toBeVisible();
  await page.waitForTimeout(500);
  await shots(page, scale === 'huge' ? 'huge' : 'tools');
});

test('một dụng cụ: ô còn lại trống', async ({ page }) => {
  await settings(page);
  await openAt(page, node('room.pro.gt'), { runTools: ['tool.thuoc_dai'], companion: 'quang' });
  await expect(screen(page, 'battle')).toBeVisible();
  await art(page, 'tool0', 'icon/tool.thuoc_dai');
  await expect(slot(page, 'tool1')).toHaveClass(/empty/);
  await expect(slot(page, 'tool1').locator('.glyph svg')).toBeVisible();
  await page.waitForTimeout(500);
  await shots(page, 'empty');
});

test('phản đòn sẵn sàng đổi hình ô Đỡ, xong thì trả lại', async ({ page }) => {
  const t = tape(3000, (s) => {
    const it = s.entities.find((e) => e.kind === 'enemy');
    const left = s.counter?.ready ?? 0;
    return left ? (left <= 25 && left > 20 ? Btn.Attack : 0) : Btn.Guard | (it && it.x < active(s).x ? Btn.Left : Btn.Right);
  }, (e) => (e.type === 'counter' ? e.phase : null));
  await settings(page);
  await play(page, t, t.at['ready']! - 5);
  await art(page, 'guard', 'icon/skill.guard');
  await to(page, t.at['ready']! + 10);
  await art(page, 'guard', 'icon/act.riposte');
  await shots(page, 'riposte');
  await to(page, t.at['hit']! + 5);
  await art(page, 'guard', 'icon/skill.guard');
});

test('né chậm đang chạy: đồng hồ cát dưới số đếm', async ({ page }) => {
  const t = tape(2400, (s) => (active(s).threat?.ticks === 4 && !s.slow?.left ? Btn.Dodge : 0), (e) => (e.type === 'slow' ? e.phase : null));
  await settings(page);
  await play(page, t, t.at['start']! + 40);
  await art(page, 'dodge', 'icon/act.slow');
  await expect(slot(page, 'dodge').locator('.fx-count')).toHaveText(/^1,[89]$/);
  await shots(page, 'slow');
  await to(page, t.at['end']! + 60);
  await art(page, 'dodge', 'icon/skill.dodge');
});

test('ô bị khóa có ổ khóa, ô thường thì không', async ({ page }) => {
  await settings(page);
  await page.goto('/?e2e=1');
  await page.evaluate((inputs) => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs, checkpoints: [], config: { mode: 'story', seed: 5, roomId: 'room.pro.zone_t1', difficulty: 'normal', storyFlags: {}, tools: ['tool.hop_phan'], flask: 2, teams: [{ control: 'p1', members: ['vy'], upgrades: [] }], zone: { layoutSeed: 4, flask: 0, energy: 100 } },
  })), Array.from({ length: 1500 }, () => [0]));
  await page.goto('/?e2e=1&replay=last');
  for (const id of ['tag', 'assist', 'flask']) {
    await expect(slot(page, id), id).toHaveClass(/blocked/);
    await expect(slot(page, id).locator('.lock canvas[width="16"]'), id).toBeVisible();
  }
  await art(page, 'tag', 'icon/tag');
  await art(page, 'assist', 'icon/assist');
  await expect(slot(page, 'attack').locator('.lock')).toBeHidden();
  await shots(page, 'blocked');
});

test('đối kháng: Vy đánh thường, Quyên hỗ trợ', async ({ page }) => {
  await settings(page);
  await page.goto('/?e2e=1');
  await page.evaluate((inputs) => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs, checkpoints: [], config: { mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['vy', 'quyen'] }, { control: 'p2', members: ['dat', 'an'] }] },
  })), Array.from({ length: 1500 }, () => [0, 0]));
  await page.goto('/?e2e=1&replay=last');
  await art(page, 'attack', 'icon/skill.move.vy.attack');
  await art(page, 'assist', 'icon/skill.move.quyen.assist');
  await shots(page, 'duel');
});
