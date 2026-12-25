# AGENTS.md: art for HUS: PARADOX

**Scope: this file governs ART WORK ONLY** (files under `assets/gfx/`). It changes no other project rule. For code, story, balance or text, follow `docs/CONTRACT.md` and the person who gave you the task.

## The project

1. A Vietnamese 2D action game about students of a science university: story rooms, wide zones, bosses, 2v2 duels.
2. Canvas 2D at **480×270**, integer-scaled. Pixel art, no anti-aliasing. Simulation runs at 60 ticks per second.
3. Art is **data drawn by code**: rigs (parts + joints + keyframes) and shapes (tiles, still objects). PNG is the exception.
4. Missing or broken art is always safe: the game falls back to its old code-drawn shape.
5. The game shows rigs and shapes by default (the user asked for this on 2026-12-25). `?gfx=off` shows the old code-drawn shapes for comparison.

## What you may touch

- Write: `assets/gfx/rigs/**`, `assets/gfx/shapes/**`, PNG and `.meta.json` under `assets/gfx/<key>`, and new helper scripts in `tools/gfx/`.
- Never edit: `src/`, `content/`, `locales/`, `docs/`, `tests/`, existing tools, `package.json`. If something there blocks you, stop and report it.
- Never edit by hand: `assets/gfx/INVENTORY.md`, `inventory.json`, `manifest.json` (generated).
- No new dependencies, no downloads, no commits, no pushes. The user commits.

## Read first

- `assets/gfx/INVENTORY.md`: every key the game asks for, its frame size, hitbox, real length in ticks. **It wins** over any brief on names, sizes and ticks.
- `docs/handoff/hinh_anh/`: art briefs, lot by lot (start with `00_doc_truoc.md`, `01_khung_phong_cach.md`). `06_quy_uoc_tep.md` is the file convention in Vietnamese.
- `docs/art/08_nhan_vat_theo_don_vi.md`: which unit each character stands for, and the colours.
- `.claude/skills/character-design-by-code/SKILL.md`: mistakes already made on An, and the order of work. Follow it for every character.
- `docs/STORY_BIBLE.md`: who these people are.
- Types with comments: `src/gfx/rig.ts` (rig and shape), `src/gfx/raster.ts` (primitives).

## Hard art rules

1. **Main colour = the identity colour of the unit the character represents**, on the torso, 30–40% of the figure. An belongs to HAMIC, so **An wears red**. Borrow colour and spirit only.
2. **An is a woman.** Chin-length bob, short red jacket, pleated skirt, pencil in the hair, trailing strip of tracing paper, steel ruler shaped like a square bracket. Design source: `spikes/an_design/index.html`. No sexualised poses or clothing.
3. Whole pixels only: no blur, gradients or semi-transparency. Transparent background.
4. Colours come from `content/art/palette.json` by name (`c.linh:0`, `theme.archive.top`). Use `#rrggbb` only for skin, hair, and unit colours not yet in the palette.
5. Readable at **1×** on a dark wall and on paper (`#151b3a`, `#f3ead7`). Silhouette first, colour second.
6. **Danger signals differ by SHAPE**, never by colour alone. An's red is close to `sig.unblockable`: keep crosses, hatching, rings and `!` off characters and off their slash trails.
7. No text, letters or digits in pictures. Leave signs and boards blank.
8. No real logos or badges of any school, faculty or club in rigs or shapes. The one real logo in the game is HAMIC's, shown by code on the Giới thiệu screen and in the ultimate cut-in. No portraits of real people. No brand names.
9. Do not copy the style, characters or sprites of another game or a named artist.
10. Scenes set in 1993 and 1995 contain only objects of that time.
11. Never draw Hà in any form.
12. No blood or gore.

## File kinds

| File | For | Notes |
|---|---|---|
| `assets/gfx/rigs/<base key>.rig.json` | people, enemies, bosses, moving props, signals | one file holds **every** state |
| `assets/gfx/shapes/<key>.shape.json` | tiles, backgrounds, still objects | no parts, no animation |
| `assets/gfx/<key>.png` | only when the brief asks for hand-drawn art | horizontal strip; run `gfx:manifest` afterwards |

Lookup order: rig or shape, then PNG, then the old code-drawn shape. To use a PNG for a key, that key must not exist in a rig.
Key example: `actor/an/run` is state `run` in `rigs/actor/an.rig.json`. A state named `base` is the bare base key (`signal/sig.strike`).

Worked examples, all marked as technical samples and **not** final art:

- `rigs/actor/an.rig.json`: all 49 states of a fighter
- `rigs/enemy/enemy.ban_nhap.rig.json`: an enemy
- `rigs/signal/sig.strike.rig.json`: a pulsing signal
- `shapes/tile/archive/solid.shape.json`, `platform.shape.json`: tiles with variants

`assets/gfx/_sample/` holds six PNGs that test the pipeline. Leave them alone.

## Rig format in one screen

```jsonc
{ "v": 1, "key": "enemy/enemy.demo", "size": [64, 40], "anchor": [32, 36], "hitbox": [16, 28],
  "palette": { "main": "c.enemy.ban_nhap:0", "dust": "c.scene.metal:0" },
  "parts": [
    { "id": "hip", "pivot": [0, -8], "z": 0, "shapes": [] },
    { "id": "footF", "parent": "hip", "pivot": [3, 0], "z": 2, "shapes": [{ "t": "rect", "c": "main", "x": -1, "y": 0, "w": 3, "h": 8 }] },
    { "id": "body", "parent": "hip", "pivot": [0, 0], "z": 4, "shapes": [{ "t": "poly", "c": "main", "p": [-8,0, 8,0, 6,-20, -6,-20] }] } ],
  "anims": {
    "idle": { "ticks": 60, "loop": true, "step": 10, "keys": [ { "t": 0, "parts": {} }, { "t": 30, "parts": { "body": { "r": 2 } } } ] },
    "attack.startup": { "ticks": 34, "phase": "startup", "step": 5, "keys": [ { "t": 0, "parts": {} }, { "t": 20, "parts": { "body": { "r": -14 } } } ] } } }
```

- Origin (0,0) is the **anchor**: middle of the feet, on the ground. x right, y down, so up is negative. Draw facing **right**; the game mirrors.
- Degrees, positive = clockwise. `pivot` is in the parent's space; `shapes` are relative to the pivot. Larger `z` is drawn on top.
- Primitives: `rect` x y w h; `poly` p; `ellipse` x y rx ry [line]; `line` p [w]; `repeat` nx ny dx dy shapes.
- Pose channels: `r`, `x`, `y`, `sx`, `sy`, `show`. They are offsets from the rest pose. Leaving a channel out keeps its interpolation running.
- `ease`: `linear` (default) or `step`. `step` on an animation = ticks per baked frame; 4–6 keeps the pixel feel, 1 for a short hit.
- `events`: `slash` (crescent trail) and `dust`. `slash` takes an optional `flat` (0..1) that squashes it vertically: use about 0.25 for a horizontal sweep. They sit outside the silhouette and get no outline.
- The game adds the 1 px ink outline around characters and props. Set file-level `"outline": true` only for signals and icons. Part-level `"outline": true` draws an inner line that separates an arm from the body.
- Name feet `footF`, `footB`: the checker measures sliding on parts whose id starts with `foot`.
- The rig has one `size` and `anchor`. A state that reaches further may set its own `size` **and** `anchor` inside `anims.<state>`; the drawing does not shift, because everything is measured from the anchor. Inventory frame sizes are a guide for rigs and exact for tiles, backgrounds and PNG.
- Use no randomness. Tile variety comes from `variants`, chosen by position.

Tiles: `nine` = 48×48, a 3×3 grid of 16 px cells; row 0 is where feet land, row 2 the underside. `three` = 48×12 platform. Blocks get cropped, so no motif may be wider than one cell.
Boss phase 2: optional file `rigs/boss/<id>.p2.rig.json`. Any state it lacks uses phase 1.

## Commands

```
npx vite                                   then open /src/gfx/preview.html (hot reload)
npm run check:assets -- --lot actor-an     check one lot
npm run check:assets -- --lot actor-an --strict   missing keys count as errors
npm run gfx:export -- actor/an --sheet --scale 4  PNG contact sheet to look at (written to node_modules/.gfx-export)
npm run gfx:manifest                       after adding or changing PNG files only
npm run gfx:inventory                      refresh "Src" and the done counts in INVENTORY.md
```

Preview: old drawing on the left, yours on the right. Click a card for tick scrubbing, frame stepping, joints, hitbox and onion skin. "Cảnh thật" runs a real room both ways. Deep link: `preview.html?lot=actor-an&key=actor/an/run&scene=1`.

## Work loop for one lot

1. Read the lot in INVENTORY.md, its brief, and the character's row in `08_nhan_vat_theo_don_vi.md`.
2. Block the silhouette in **one colour** at 1×. If head, weapon and facing are not obvious, stay here.
3. Add three values (light, middle = unit colour, dark), then the details.
4. Animate `idle`, `run`, one attack and `dodge`. Export a sheet and **look at it**. Then do the other states.
5. Run `check:assets` for the lot, fix every ERROR, read every warning.
6. Look at 1× and 4×, both backdrops, then in a real room with an enemy and a danger signal.
7. Run `gfx:inventory`, then stop and report. Do not start the next lot.

## Add a new animation in 5 steps

1. Find the row in INVENTORY.md: state name, **Ticks**, hit box in the note (`x,y,w,h`, measured from the body centre and the feet, y upward).
2. Add `anims.<state>` with that `ticks`. States ending in `.startup`, `.active`, `.recovery` need the matching `"phase"`; the game stretches them to the real move.
3. Set the key poses. Startup leans **away** from the target and holds. Active reaches the hit box and holds. Recovery slows down and looks open. Start each phase on the pose that ended the previous one.
4. Let one thing lag (hair, strip, cloth), then add a `slash` or `dust` event if it helps.
5. Scrub it in the preview with the hitbox on, then run `check:assets`.

## A lot is done when

- `npm run check:assets -- --lot <lot> --strict` ends with 0 errors, and you have explained each warning you left.
- You opened the preview and the contact sheet and looked at every state.
- You attach: one sheet at 4×, one screenshot of the preview lot, one screenshot of "Cảnh thật".
- You list what still looks weak. A clean check does not mean it looks good.

## How the game uses some keys

- Signals: a 90-tick loop, played at `90 - ticksLeft`, so tick 90 (= 0) is the hit. Beats start at 0, 36, 66 and hold 12 ticks. Same-kind signals share one clock, the whole screen flashes at most 3 times a second, and "reduce flashing" holds frame 0.
- `tile/<theme>/shelf` (archive, cache) and `tile/<theme>/shutter` (other themes): cranked gates, really 20-24 px wide, so only the left column and the right edge show. Optional; without art a code shape is drawn.
- `nine` tiles: the centre cell is the deep interior and shows only in blocks at least 48 px thick. Covered edges reuse the side cells without their 2 px rim, so keep outlines within 2 px of the edge.
- `bg/*/far` drifts slowly on both axes. `mid` and `near` stand on the floor of each 270 px storey: draw their feet at y 236.
- `getup`, `tag_in`, `tag_out`, `parry` are optional fighter states. The game asks for them only when the art exists.
- Enemy colours: rigs use cold greys. Health bars follow `rigColors` in `content/art/palette.json` (rigs are on by default); change both together.
- Preview scene with another team: `preview.html?scene=1&party=quang,son`.
- Many files are generated. Read `tools/gfx/README.md` before editing one by hand.

## Not shown in the game yet

Families `cast`, `icon`, `ui` have keys and previews, but the game does not ask for them until a maintainer adds the hook lines listed in `06_quy_uoc_tep.md`. Column **Hook** in INVENTORY.md says which. Zone objects (`"kind": "zone"`) are never drawn as art; the reasons are at the end of INVENTORY.md.
