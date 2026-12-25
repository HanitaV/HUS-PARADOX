/**
 * Reduced ordered binary decision diagrams in typed arrays: one integer stands for a whole set of bit vectors.
 * Two sets are equal exactly when their integers are equal. Nothing is freed; drop the whole manager instead.
 */
export const EMPTY = 0;
export const ALL = 1;

/** Thrown when a set of states no longer fits the agreed budget. */
export class BddLimit extends Error {
  constructor(readonly nodes: number) { super(`more than ${nodes} decision nodes`); }
}

/** The operation cache grows with the diagram up to this many entries; forgetting one only costs time. */
const MAX_CACHE = 1 << 22;
const AND = 1, OR = 2, DIFF = 3, EXISTS = 4;
const TERMINAL_LEVEL = 0x7fffffff;

const mix = (a: number, b: number, c: number): number => {
  let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b) ^ Math.imul(c, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
};

export class Bdd {
  private level = new Int32Array(1 << 14);
  private low = new Int32Array(1 << 14);
  private high = new Int32Array(1 << 14);
  /** Open addressing, 0 = free slot (terminals are never stored). */
  private table = new Int32Array(1 << 15);
  private cacheOp = new Int32Array(1 << 14);
  private cacheA = new Int32Array(1 << 14);
  private cacheB = new Int32Array(1 << 14);
  private cacheR = new Int32Array(1 << 14);
  size = 2;

  constructor(private readonly maxNodes: number) {
    this.level[EMPTY] = this.level[ALL] = TERMINAL_LEVEL;
  }

  private grow(): void {
    const wider = (a: Int32Array): Int32Array<ArrayBuffer> => { const b = new Int32Array(a.length * 2); b.set(a); return b; };
    this.level = wider(this.level);
    this.low = wider(this.low);
    this.high = wider(this.high);
    this.table = new Int32Array(this.table.length * 2);
    const mask = this.table.length - 1;
    for (let n = 2; n < this.size; n++) {
      let i = mix(this.level[n]!, this.low[n]!, this.high[n]!) & mask;
      while (this.table[i] !== 0) i = (i + 1) & mask;
      this.table[i] = n;
    }
    if (this.cacheOp.length < MAX_CACHE) {
      const entries = this.cacheOp.length * 2;
      this.cacheOp = new Int32Array(entries);
      this.cacheA = new Int32Array(entries);
      this.cacheB = new Int32Array(entries);
      this.cacheR = new Int32Array(entries);
    }
  }

  /** The set 'if bit `level` then `high` else `low`'. Both parts must only use later bits. */
  node(level: number, low: number, high: number): number {
    if (low === high) return low;
    const mask = this.table.length - 1;
    let i = mix(level, low, high) & mask;
    for (let n = this.table[i]!; n !== 0; n = this.table[i]!) {
      if (this.level[n] === level && this.low[n] === low && this.high[n] === high) return n;
      i = (i + 1) & mask;
    }
    if (this.size >= this.maxNodes) throw new BddLimit(this.maxNodes);
    const n = this.size++;
    this.level[n] = level;
    this.low[n] = low;
    this.high[n] = high;
    this.table[i] = n;
    if (this.size === this.level.length) this.grow();
    return n;
  }

  and(a: number, b: number): number {
    if (a === b || b === ALL) return a;
    if (a === ALL) return b;
    if (a === EMPTY || b === EMPTY) return EMPTY;
    return a < b ? this.apply(AND, a, b) : this.apply(AND, b, a);
  }
  or(a: number, b: number): number {
    if (a === b || b === EMPTY) return a;
    if (a === EMPTY) return b;
    if (a === ALL || b === ALL) return ALL;
    return a < b ? this.apply(OR, a, b) : this.apply(OR, b, a);
  }
  /** a without b. */
  diff(a: number, b: number): number {
    if (a === EMPTY || b === ALL || a === b) return EMPTY;
    if (b === EMPTY) return a;
    return this.apply(DIFF, a, b);
  }
  not(a: number): number { return this.diff(ALL, a); }

  private apply(op: number, a: number, b: number): number {
    let slot = mix(op, a, b) & (this.cacheOp.length - 1);
    if (this.cacheOp[slot] === op && this.cacheA[slot] === a && this.cacheB[slot] === b) return this.cacheR[slot]!;
    const la = this.level[a]!, lb = this.level[b]!;
    const level = Math.min(la, lb);
    const a0 = la === level ? this.low[a]! : a, a1 = la === level ? this.high[a]! : a;
    const b0 = lb === level ? this.low[b]! : b, b1 = lb === level ? this.high[b]! : b;
    const low = op === AND ? this.and(a0, b0) : op === OR ? this.or(a0, b0) : this.diff(a0, b0);
    const high = op === AND ? this.and(a1, b1) : op === OR ? this.or(a1, b1) : this.diff(a1, b1);
    const r = this.node(level, low, high);
    slot = mix(op, a, b) & (this.cacheOp.length - 1);
    this.cacheOp[slot] = op; this.cacheA[slot] = a; this.cacheB[slot] = b; this.cacheR[slot] = r;
    return r;
  }

  /** Conjunction of the given bits, used to name them in `exists`. */
  cube(levels: readonly number[]): number {
    return [...levels].sort((x, y) => y - x).reduce((r, l) => this.node(l, EMPTY, r), ALL);
  }

  /** Forgets the bits in `cube`: every vector that agrees with a member of `a` on all other bits. */
  exists(a: number, cube: number): number {
    const la = this.level[a]!;
    while (this.level[cube]! < la) cube = this.high[cube]!;
    if (cube === ALL || a <= ALL) return a;
    let slot = mix(EXISTS, a, cube) & (this.cacheOp.length - 1);
    if (this.cacheOp[slot] === EXISTS && this.cacheA[slot] === a && this.cacheB[slot] === cube) return this.cacheR[slot]!;
    let r: number;
    if (this.level[cube] === la) {
      const rest = this.high[cube]!;
      const low = this.exists(this.low[a]!, rest);
      r = low === ALL ? ALL : this.or(low, this.exists(this.high[a]!, rest));
    } else r = this.node(la, this.exists(this.low[a]!, cube), this.exists(this.high[a]!, cube));
    slot = mix(EXISTS, a, cube) & (this.cacheOp.length - 1);
    this.cacheOp[slot] = EXISTS; this.cacheA[slot] = a; this.cacheB[slot] = cube; this.cacheR[slot] = r;
    return r;
  }

  has(a: number, bit: (level: number) => boolean): boolean {
    while (a > ALL) a = bit(this.level[a]!) ? this.high[a]! : this.low[a]!;
    return a === ALL;
  }

  /** Share of all bit vectors that are members, 0..1. */
  density(a: number, memo = new Map<number, number>()): number {
    if (a <= ALL) return a;
    const known = memo.get(a);
    if (known !== undefined) return known;
    const d = (this.density(this.low[a]!, memo) + this.density(this.high[a]!, memo)) / 2;
    memo.set(a, d);
    return d;
  }
}
