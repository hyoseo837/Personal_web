/**
 * Self-check for the calendar puzzle in src/utils/calendar.ts.
 * Run by `npm run test`. Solves every date of a leap year and checks each
 * answer actually tiles the board, then reports the solver's timing.
 */
import assert from 'node:assert/strict';
import { LABELS, PIECES, cover, dayCell, monthCell, mirror, shape, solve, turn } from '../utils/calendar.ts';

console.log('📅 Checking calendar puzzle...');

const key = (p: number, t: number) => JSON.stringify(shape(p, t).sort());

// Orientation arithmetic: four turns or two mirrors are the identity, and
// mirror really is a left-right flip of what is on screen.
for (let p = 0; p < PIECES.length; p++)
  for (let t = 0; t < 8; t++) {
    assert.equal(turn(turn(turn(turn(t)))), t);
    assert.equal(mirror(mirror(t)), t);
    const w = Math.max(...shape(p, t).map(([, c]) => c));
    const flipped = JSON.stringify(shape(p, t).map(([r, c]) => [r, w - c]).sort());
    assert.equal(key(p, mirror(t)), flipped, `mirror of piece ${p} t=${t}`);
  }

assert.equal(LABELS.filter(Boolean).length, 43, 'board has 43 cells');
assert.equal(PIECES.reduce((n, p) => n + p.cells.length, 0), 41, 'pieces cover 41');

const times: number[] = [];
for (let m = 0; m < 12; m++) {
  const days = new Date(2028, m + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const t0 = performance.now();
    const sol = solve(m, d);
    times.push(performance.now() - t0);
    assert.ok(sol, `${m + 1}/${d} has a solution`);

    const covered = new Set<number>();
    for (const { p, t, row, col } of sol) {
      const cells = cover(p, t, row, col);
      assert.ok(cells, `${m + 1}/${d}: piece ${p} on the board`);
      for (const i of cells) {
        assert.ok(!covered.has(i), `${m + 1}/${d}: overlap at ${i}`);
        covered.add(i);
      }
    }
    assert.equal(new Set(sol.map((s) => s.p)).size, PIECES.length, 'every piece used once');
    const open = LABELS.flatMap((l, i) => (l && !covered.has(i) ? [i] : []));
    assert.deepEqual(open, [monthCell(m), dayCell(d)], `${m + 1}/${d} leaves the date`);
  }
}

// The first solve also builds the placement table and warms the JIT.
const first = times.shift()!;
times.sort((a, b) => a - b);
const ms = (x: number) => `${x.toFixed(2)}ms`;
console.log(
  `✅ 366 dates solved · first (with table build) ${ms(first)}` +
    ` · median ${ms(times[times.length >> 1])} · worst ${ms(times[times.length - 1])}`
);
