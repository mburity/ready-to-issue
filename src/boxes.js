import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

// Faces of a unit cube: [normal, four corners], counter-clockwise from outside.
const FACES = [
  [[1, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]],
  [[0, 1, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]], [[0, -1, 0], [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  [[0, 0, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, -1], [0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]],
];

/** Merges boxes [x0, y0, x1, y1, z0, z1, radius, joint], sharp or rounded, into a single geometry. joint adds up the sides to leave out: 1 east, 2 west, 4 north, 8 south. */
export function merge(list) {
  const pos = [], nor = [];
  for (const [x0, y0, x1, y1, z0, z1, round, joint = 0] of list) {
    const sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
    if (round && Math.min(sx, sy, sz) > round * 2.2) {
      const g = new RoundedBoxGeometry(sx, sy, sz, 2, round), flat = g.index ? g.toNonIndexed() : g;
      const p = flat.attributes.position.array, n = flat.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) pos.push(p[i] + (x0 + x1) / 2, p[i + 1] + (y0 + y1) / 2, p[i + 2] + (z0 + z1) / 2);
      for (let i = 0; i < n.length; i++) nor.push(n[i]);
      g.dispose(); flat.dispose();
    } else {
      for (const [k, [n, ...c]] of FACES.entries()) if (!(joint >> k & 1)) for (const i of [0, 1, 2, 0, 2, 3]) {
        pos.push(c[i][0] ? x1 : x0, c[i][1] ? y1 : y0, c[i][2] ? z1 : z0); nor.push(...n);
      }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
