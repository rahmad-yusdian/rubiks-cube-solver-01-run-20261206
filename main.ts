// Rubik's Cube solver for make.fun's "Build the best Rubik's Cube solver,
// 6 December 2026" bounty: Herbert Kociemba's two-phase algorithm (the kit's
// twophase.mjs, derived from cubejs 1.3.2, MIT — see NOTICE), driven harder
// than the house baseline and from three axes.
//
// The house baseline takes the first solution of at most 22 moves. This entry
// instead keeps searching for shorter solutions inside a fixed NODE budget
// per cube, and repeats the search with R/L and F/B as the phase-1 axis in
// addition to U/D: how short a cube solves depends on the scramble relative
// to the search axis, so a cube that solves long on one axis often solves
// shorter on another. The shortest solution over the three axes wins.
//
// The budget is counted in search nodes, never in wall-clock time, so two
// executions answer byte for byte the same: the program reads no clock and
// no randomness. Budgets were tuned on the kit's practice set: 20M nodes on
// the U/D axis plus 5M on each of the other two, about 14 s a set on this
// machine against the 60 s wall, for a practice score of 682,179 against the
// house baseline's 585,405.
//
// Run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { makeRotation, rotateAndRelabel, unrotateMove } from './rotate.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Search-node budgets per cube. 20M on the natural axis, 5M on each of the
// other two: the practice set showed no further gain past 20M on one axis,
// and the extra axes still found shorter solutions (i006 20 -> 19, i010
// 20 -> 18); 7M per side axis scored no better than 5M, so 5M it is.
const AXES = [
  { axis: 'UD', rot: null, nodes: 20000000 },
  { axis: 'RL', rot: makeRotation('z', -90), nodes: 5000000 },
  { axis: 'FB', rot: makeRotation('x', -90), nodes: 5000000 },
];
const MAX_LENGTH = 22;
// Fallback budget when no axis found a solution (unreached in practice: a
// first solution appears within ~3M nodes).
const FALLBACK_NODES = 5000000;

/** The shortest solution (move numbers) for one 54-letter facelet string. */
function solveCube(facelets) {
  const home = Cube.fromFacelets(facelets);
  if (home === null) return null;
  let best = null;
  for (const { rot, nodes } of AXES) {
    const view = rot ? rotateAndRelabel(facelets, rot) : facelets;
    const cube = Cube.fromFacelets(view);
    if (cube === null) continue;
    const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes });
    if (moves && (best === null || moves.length < best.length)) {
      best = rot ? moves.map((m) => unrotateMove(m, rot)) : moves;
    }
  }
  if (best === null) {
    // Still inside a node budget, so the fallback itself can never eat the wall.
    const { moves } = solve(home, { maxLength: MAX_LENGTH, first: true, nodes: FALLBACK_NODES });
    best = moves ?? null;
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  // One bad instance must never cost the other nine their answers: any
  // failure here still writes a (zero-point) solution file and moves on.
  let moves = null;
  try {
    const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
    moves = solveCube(facelets);
  } catch {
    moves = null;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
