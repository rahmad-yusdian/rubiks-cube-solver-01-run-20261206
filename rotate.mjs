// Whole-cube rotations, so the two-phase search can run with a different face
// pair as its U/D axis. The rotation is a rigid motion of the cube: every
// facelet has a 3D position and an outward normal, both rotated by an integer
// 3x3 matrix, and the destination facelet is recovered from the rotated
// position and normal. Colours are then relabelled by the face permutation,
// which turns the rotated state back into a valid Kociemba facelet string for
// the same physical cube; a move of the rotated cube maps back to the same
// physical face turn of the original cube (a proper rotation keeps the sense
// of every turn).
//
// Coordinates: x toward R, y toward U, z toward F. Each face is described by
// its outward normal N, the direction R in which its columns increase, and the
// direction D in which its rows increase, as the face is seen from outside
// with U up (F at the bottom of U's picture, F at the top of D's). A facelet
// (face, row, col) sits at N + R*(col-1) + D*(row-1). The table below is the
// kit's net, checked against its CORNER_FACELET / EDGE_FACELET tables: the
// three facelets of every cubie share one position.
import { FACES } from './cube.mjs';

// [normal, right, down] per face, in U R F D L B order.
const FRAME = {
  U: [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
  R: [[1, 0, 0], [0, 0, -1], [0, -1, 0]],
  F: [[0, 0, 1], [1, 0, 0], [0, -1, 0]],
  D: [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
  L: [[-1, 0, 0], [0, 0, 1], [0, -1, 0]],
  B: [[0, 0, -1], [-1, 0, 0], [0, -1, 0]],
};

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const applyMat = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];

// Integer rotation matrix for a quarter/half turn about one axis (right-hand
// rule). deg must be a multiple of 90.
function rotationMatrix(axis, deg) {
  const t = (deg * Math.PI) / 180;
  const c = Math.round(Math.cos(t));
  const s = Math.round(Math.sin(t));
  if (axis === 'x') return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axis === 'y') return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  if (axis === 'z') return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
  throw new Error('bad axis ' + axis);
}

const faceOfNormal = (n) => {
  for (const f of FACES) {
    const [N] = FRAME[f];
    if (N[0] === n[0] && N[1] === n[1] && N[2] === n[2]) return f;
  }
  throw new Error('no face for normal ' + n);
};

/**
 * A whole-cube rotation. Returns { perm, faceMap, facePerm }:
 *   perm[i]     — destination facelet index of the sticker at index i
 *   faceMap[g]  — the original face whose stickers end up on face g, so a move
 *                 on face g of the rotated cube is a move on faceMap[g] of the
 *                 original cube (same power: a proper rotation keeps the sense)
 *   facePerm[L] — the face a sticker of original face L belongs to in the
 *                 rotated frame; relabelling colours by it makes the rotated
 *                 string a valid Kociemba string again.
 */
export function makeRotation(axis, deg) {
  const m = rotationMatrix(axis, deg);
  const perm = new Array(54);
  for (let f = 0; f < 6; f++) {
    const face = FACES[f];
    const [N, R, D] = FRAME[face];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const at = add(add(N, scale(R, c - 1)), scale(D, r - 1));
        const at2 = applyMat(m, at);
        const n2 = applyMat(m, N);
        const destFace = faceOfNormal(n2);
        const [N2, R2, D2] = FRAME[destFace];
        const rel = [at2[0] - N2[0], at2[1] - N2[1], at2[2] - N2[2]];
        const r2 = 1 + dot(rel, D2);
        const c2 = 1 + dot(rel, R2);
        perm[f * 9 + r * 3 + c] = FACES.indexOf(destFace) * 9 + r2 * 3 + c2;
      }
    }
  }
  const faceMap = {};
  for (const f of FACES) faceMap[faceOfNormal(applyMat(m, FRAME[f][0]))] = f;
  const facePerm = {};
  for (const g of Object.keys(faceMap)) facePerm[faceMap[g]] = g;
  return { perm, faceMap, facePerm };
}

/** Rotate a facelet string: out[perm[i]] = s[i]. */
export function rotateFacelets(s, { perm }) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = s[i];
  return out.join('');
}

/** Rotate + relabel so the result is a valid Kociemba string for the same cube state. */
export function rotateAndRelabel(s, rot) {
  const moved = rotateFacelets(s, rot);
  return moved.split('').map((ch) => rot.facePerm[ch]).join('');
}

/** Map a move number from the rotated frame back to the original frame. */
export function unrotateMove(m, { faceMap }) {
  const face = FACES[(m / 3) | 0];
  return FACES.indexOf(faceMap[face]) * 3 + (m % 3);
}
