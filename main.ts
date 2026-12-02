// Rubik's Cube solver: Kociemba two-phase search (cube.mjs / twophase.mjs, the
// kit's MIT baseline engine) run as a portfolio over 3 U/D axes x {cube, inverse},
// each with a fixed node budget, keeping the shortest solution found. Deterministic:
// the search counts nodes, never the clock; the same input always writes the same
// bytes. Node 22, standard library only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { rotations, rotateFacelets, mapMoveBack, invertCube, invertMoves } from './rot.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed node budget per solve: 6 solves a cube, 8M nodes each. At the ~23M
// nodes/s this engine reaches here, the whole set of 10 takes ~22 s including
// table setup, inside the 60 s wall; the budget is work, not clock, so both
// executions of a set write identical bytes.
const NODES_PER_SOLVE = 8_000_000;
const MAX_LENGTH = 22;

// One rotation per U/D axis choice: M maps the up direction (0,1,0) to U, R, F.
const AXES = (() => {
  const out = [];
  for (const target of [[0, 1, 0], [1, 0, 0], [0, 0, 1]]) {
    out.push(rotations().find((m) => m[0][1] === target[0] && m[1][1] === target[1] && m[2][1] === target[2]));
  }
  return out;
})();

function solveCube(cube) {
  const inv = invertCube(cube);
  let best = null;
  for (const M of AXES) {
    for (const [c, isInv] of [[cube, false], [inv, true]]) {
      const rc = Cube.fromFacelets(rotateFacelets(c.toFacelets(), M));
      const res = solve(rc, { maxLength: MAX_LENGTH, nodes: NODES_PER_SOLVE });
      if (!res.moves) continue;
      let back = res.moves.map((m) => mapMoveBack(m, M));
      if (isInv) back = invertMoves(back);
      // Safety: only accept a solution that replays to solved on the real cube.
      if (!cube.clone().apply(back).isSolved()) continue;
      if (best === null || back.length < best.length) best = back;
    }
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube) ?? [];
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
