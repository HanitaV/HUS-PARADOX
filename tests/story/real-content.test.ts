/** Runs on the game's real content. Red until every writer has delivered; it is the acceptance test, not a unit test. */
import { beforeAll, describe, expect, it } from 'vitest';
import { ROUTES, type ContentDb } from '../../src/contract/content';
import { loadContent, loadLocales } from '../../src/content/load';
import { clearBundles } from '../../src/i18n';
import { createMemoryStore } from '../../src/save/memory';
import { validateStoryContent } from '../../src/story';
import { buildGraph } from '../../src/story/graph';
import { compareJourneys, traceAll, traceRoute } from '../../src/story/trace';

let db: ContentDb;
let duplicates: string[];
beforeAll(() => {
  clearBundles();
  duplicates = loadLocales().duplicates;
  db = loadContent();
});

describe('real content', () => {
  it('has no duplicate locale keys', () => expect(duplicates).toEqual([]));
  // search.test.ts proves on parts of this content that the search used here misses nothing.
  it('passes story validation, with every search complete', () => {
    const complete: boolean[] = [];
    expect(validateStoryContent(db, { onStats: (s) => complete.push(s.complete) }).errors).toEqual([]);
    expect(complete).toEqual([true, true, true]);
  });
  it.each(ROUTES)('%s plays to its ending and survives losses, saves and illegal locks', async (route) => {
    const r = await traceAll(db, createMemoryStore, [route]);
    expect(r.failures).toEqual([]);
    expect(r.probes.filter((p) => !p.ok)).toEqual([]);
  });
  it.each([['A1', 'A2'], ['B1', 'B2'], ['C1', 'C2']] as const)('keeps sibling routes %s and %s distinct after D2', (x, y) => {
    // The probes of traceAll already ran above, route by route.
    const g = buildGraph(db);
    expect(compareJourneys(traceRoute(g, x), traceRoute(g, y))).toMatchObject({ ok: true });
  });
});
