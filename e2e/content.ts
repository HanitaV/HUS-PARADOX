import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { InteractionFile, InteractionKind, InteractionSpec, StoryFile, StoryNode } from '../src/contract/story';

const DIR = 'content/story';
const read = <T>(f: string): T => JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as T;
const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')) : [];

export const nodes: StoryNode[] = files.filter((f) => /^[a-z0-9]+\.json$/.test(f)).flatMap((f) => read<Partial<StoryFile>>(f).nodes ?? []);
export const specs = new Map<string, InteractionSpec>(
  files.filter((f) => f.startsWith('interactions.')).flatMap((f) => read<InteractionFile>(f).interactions).map((i) => [i.id, i]),
);
export const firstInteract = (kind: InteractionKind): string | undefined =>
  nodes.find((n) => n.type === 'interact' && !n.cond && specs.get(n.interactionId)?.kind === kind)?.id;
export const firstOf = (type: StoryNode['type'], test: (n: StoryNode) => boolean = () => true): string | undefined =>
  nodes.find((n) => n.type === type && !n.cond && test(n))?.id;
