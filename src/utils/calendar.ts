/**
 * Board, pieces and solver for the calendar puzzle at /games/calendar.
 *
 * The board is a 7×7 grid with six cells cut away: two rows of months, then
 * the days 1-31. Eight pieces (a 2×3 block and seven pentominoes) cover 41 of
 * its 43 cells, leaving exactly a month and a day showing.
 *
 * Cells are indexed r * 7 + c. A set of cells is a 49-bit mask held as two
 * 32-bit halves (lo: cells 0-31, hi: cells 32-48), so the solver's inner loop
 * is a pair of ANDs instead of array scans.
 */

export const SIZE = 7;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Cells with no label: the right end of both month rows and the tail after 31. */
const CUT = new Set([6, 13, 45, 46, 47, 48]);

/** Label for every board cell, or null where the board is cut away. */
export const LABELS: (string | null)[] = Array.from({ length: SIZE * SIZE }, (_, i) => {
  if (CUT.has(i)) return null;
  if (i < 6) return MONTHS[i];
  if (i < 13) return MONTHS[i - 1];
  return String(i - 13);
});

export const monthCell = (m: number) => (m < 6 ? m : m + 1); // m is 0-11
export const dayCell = (d: number) => d + 13;               // d is 1-31

type Cell = [r: number, c: number];

export const PIECES: { name: string; cells: Cell[] }[] = [
  { name: 'Block', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]] },
  { name: 'P', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]] },
  { name: 'L', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]] },
  { name: 'N', cells: [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0]] },
  { name: 'U', cells: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]] },
  { name: 'V', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]] },
  { name: 'Y', cells: [[0, 1], [1, 0], [1, 1], [2, 1], [3, 1]] },
  { name: 'Z', cells: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]] },
];

/**
 * An orientation t in 0-7: mirror first when t >= 4, then turn clockwise
 * (t & 3) quarter-turns. Turning and mirroring what the player sees map to
 * these two, so the UI never needs a lookup table.
 */
export const turn = (t: number) => (t & 4) | ((t + 1) & 3);
export const mirror = (t: number) => (t ^ 4) & 4 | ((4 - (t & 3)) & 3);

/** Cells of piece p in orientation t, shifted so the bounding box starts at 0,0. */
export function shape(p: number, t: number): Cell[] {
  let cells = PIECES[p].cells.map(([r, c]): Cell => (t & 4 ? [r, -c] : [r, c]));
  for (let k = 0; k < (t & 3); k++) cells = cells.map(([r, c]): Cell => [c, -r]);
  const r0 = Math.min(...cells.map(([r]) => r));
  const c0 = Math.min(...cells.map(([, c]) => c));
  return cells.map(([r, c]): Cell => [r - r0, c - c0]);
}

/**
 * Piece p in orientation t as SVG markup in cell units: a rect per cell, plus
 * one path tracing only the outer edges (cell sides with no neighbour), so it
 * reads as one solid block rather than five squares. Returns its size too.
 */
export function pieceSVG(p: number, t: number): { svg: string; w: number; h: number } {
  const cells = shape(p, t);
  const w = Math.max(...cells.map(([, c]) => c)) + 1;
  const h = Math.max(...cells.map(([r]) => r)) + 1;
  const has = new Set(cells.map(([r, c]) => `${r},${c}`));
  let d = '';
  for (const [r, c] of cells) {
    if (!has.has(`${r - 1},${c}`)) d += `M${c} ${r}h1`;
    if (!has.has(`${r + 1},${c}`)) d += `M${c} ${r + 1}h1`;
    if (!has.has(`${r},${c - 1}`)) d += `M${c} ${r}v1`;
    if (!has.has(`${r},${c + 1}`)) d += `M${c + 1} ${r}v1`;
  }
  const rects = cells.map(([r, c]) => `<rect x="${c}" y="${r}" width="1" height="1"/>`).join('');
  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}<path d="${d}"/></svg>`,
    w,
    h,
  };
}

/** Board cell indices piece p covers at (row, col), or null if any falls off or on a cut. */
export function cover(p: number, t: number, row: number, col: number): number[] | null {
  const out: number[] = [];
  for (const [r, c] of shape(p, t)) {
    const rr = row + r, cc = col + c;
    if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) return null;
    const i = rr * SIZE + cc;
    if (CUT.has(i)) return null;
    out.push(i);
  }
  return out;
}

export type Placement = { p: number; t: number; row: number; col: number };

type Move = Placement & { lo: number; hi: number };

/**
 * byCell[cell][p]: every placement of piece p whose first cell in reading
 * order is `cell`. The solver always fills the first empty cell, so it only
 * ever has to look at moves anchored there. Built once, on first solve.
 */
let byCell: Move[][][] | null = null;

function build(): Move[][][] {
  const table: Move[][][] = Array.from({ length: SIZE * SIZE }, () => PIECES.map(() => []));
  PIECES.forEach((_, p) => {
    const seen = new Set<string>();
    for (let t = 0; t < 8; t++) {
      const key = shape(p, t).map(([r, c]) => r * SIZE + c).sort((a, b) => a - b).join();
      if (seen.has(key)) continue; // symmetric pieces repeat orientations
      seen.add(key);
      for (let row = 0; row < SIZE; row++)
        for (let col = 0; col < SIZE; col++) {
          const cells = cover(p, t, row, col);
          if (!cells) continue;
          let lo = 0, hi = 0;
          for (const i of cells) i < 32 ? (lo |= 1 << i) : (hi |= 1 << (i - 32));
          table[Math.min(...cells)][p].push({ p, t, row, col, lo, hi });
        }
    }
  });
  return table;
}

/** Index of the lowest clear bit in a 32-bit word (32 if none). */
const firstZero = (x: number) => {
  const free = ~x;
  return free === 0 ? 32 : 31 - Math.clz32(free & -free);
};

/**
 * One way to leave month m (0-11) and day d (1-31) showing, or null if there
 * is none. Depth-first over the first empty cell; every real date solves in
 * well under a millisecond, so this runs on the main thread.
 */
export function solve(m: number, d: number): Placement[] | null {
  byCell ??= build();
  const table = byCell;

  let lo = 0, hi = 0;
  for (const i of [...CUT, monthCell(m), dayCell(d)]) i < 32 ? (lo |= 1 << i) : (hi |= 1 << (i - 32));

  const used = new Array<boolean>(PIECES.length).fill(false);
  const stack: Move[] = [];

  const dfs = (lo: number, hi: number): boolean => {
    if (stack.length === PIECES.length) return true;
    const i = lo !== -1 ? firstZero(lo) : 32 + firstZero(hi);
    const here = table[i];
    for (let p = 0; p < here.length; p++) {
      if (used[p]) continue;
      used[p] = true;
      for (const mv of here[p]) {
        if ((lo & mv.lo) | (hi & mv.hi)) continue;
        stack.push(mv);
        if (dfs(lo | mv.lo, hi | mv.hi)) return true;
        stack.pop();
      }
      used[p] = false;
    }
    return false;
  };

  return dfs(lo, hi) ? stack.map(({ p, t, row, col }) => ({ p, t, row, col })) : null;
}
