// Whole-cube rotations, written for this entry: each face f has outward normal
// DIR[f], row direction ROWDIR[f] (increasing r, downward in the face's picture)
// and column direction COLDIR[f] (increasing c). A rotation M sends face f to the
// face whose normal is M.DIR[f]; within a face the local frame rotates with it.
const FACES = 'URFDLB';
const DIR = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const ROWDIR = [[0, 0, 1], [0, -1, 0], [0, -1, 0], [0, 0, -1], [0, -1, 0], [0, -1, 0]];
const COLDIR = [[1, 0, 0], [0, 0, -1], [1, 0, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];

const matVec = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const transpose = (M) => [[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const faceOfDir = (d) => DIR.findIndex((v) => v[0] === d[0] && v[1] === d[1] && v[2] === d[2]);

// All 24 rotation matrices (det +1).
export function rotations() {
  const out = [];
  const perm = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const detSign = [1, -1, -1, 1, 1, -1];
  for (let p = 0; p < 6; p++) {
    for (let s = 0; s < 8; s++) {
      const sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1];
      if (detSign[p] * sg[0] * sg[1] * sg[2] !== 1) continue;
      const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) M[row][col] = (perm[p][col] === row ? sg[col] : 0);
      out.push(M);
    }
  }
  return out;
}

// Position permutation for rotation M: perm[oldIndex] = newIndex.
function positionPerm(M) {
  const perm = new Array(54);
  for (let f = 0; f < 6; f++) {
    const f2 = faceOfDir(matVec(M, DIR[f]));
    const v1 = matVec(M, ROWDIR[f]);
    const v2 = matVec(M, COLDIR[f]);
    const al = dot(v1, ROWDIR[f2]), be = dot(v1, COLDIR[f2]);
    const ga = dot(v2, ROWDIR[f2]), de = dot(v2, COLDIR[f2]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const a = r - 1, b = c - 1;
      const r2 = a * al + b * ga + 1;
      const c2 = a * be + b * de + 1;
      perm[f * 9 + r * 3 + c] = f2 * 9 + r2 * 3 + c2;
    }
  }
  return perm;
}

// Rotated facelet string: rotate positions by M, then rename colours by the same
// rotation (the colour that was on face f is now on face M.f), so the result is a
// valid cube state: the same physical cube seen from a rotated reference frame.
export function rotateFacelets(str, M) {
  const perm = positionPerm(M);
  const moved = new Array(54);
  for (let i = 0; i < 54; i++) moved[perm[i]] = str[i];
  const renamed = moved.map((ch) => FACES[faceOfDir(matVec(M, DIR[FACES.indexOf(ch)]))]);
  return renamed.join('');
}

// Map a move number on the rotated cube back to a move number on the original cube.
// Move face f' on rotated cube = physical face M^-1 f'; same power.
export function mapMoveBack(m, M) {
  const Mi = transpose(M);
  const face = (m / 3) | 0;
  const nf = faceOfDir(matVec(Mi, DIR[face]));
  return nf * 3 + (m % 3);
}

import { Cube } from './cube.mjs';

// Inverse cube (cubie permutation inverse).
export function invertCube(c) {
  const n = new Cube();
  for (let i = 0; i < 8; i++) { n.cp[c.cp[i]] = i; n.co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { n.ep[c.ep[i]] = i; n.eo[c.ep[i]] = c.eo[i]; }
  return n;
}

// Invert a move list: reverse order, invert each move (power 0<->2, 1 stays).
export function invertMoves(moves) {
  return moves.slice().reverse().map((m) => (m % 3 === 1 ? m : ((m / 3) | 0) * 3 + (m % 3 === 0 ? 2 : 0)));
}
