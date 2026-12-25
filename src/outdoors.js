import * as THREE from 'three';
import { merge } from './boxes.js';
import { stalls, STALL } from './fittings.js';

// What stands around and on top of a building, in feet of its model: parked cars on its lot and a terrace with a bar.
const LOOK = {
  asphalt: 0x9a9da3, line: 0xf4f4f2, lawn: 0x8fa873, deck: 0xb58a63, plank: 0x9d7450, wood: 0xc9a27a, dark: 0x2e3033, metal: 0x8d9297, glass: 0xcfe3ee, cream: 0xf3e6cf, clay: 0xc8644a, green: 0x5f8248, cushion: 0xe9dfd0, bulb: 0xffe2a3,
  car0: 0xf3f3f1, car1: 0x9ea6ad, car2: 0x34383e, car3: 0x6f8296, car4: 0xa4483a,
};
export function outdoors({ lot, terrace }, plane) {
  const group = new THREE.Group(), bins = {}, clip = { clippingPlanes: [plane], clipShadows: true };
  const add = (mat, x0, y0, x1, y1, z0, z1, round = 0) => (bins[mat] ??= []).push([x0, y0, x1, y1, z0, z1, round]);
  const look = (name, more) => new THREE.MeshStandardMaterial({ color: LOOK[name], roughness: name === 'metal' ? 0.45 : 0.85, ...(name === 'glass' && { transparent: true, opacity: 0.35, roughness: 0.1 }), ...(name === 'bulb' && { emissive: 0xffc861, emissiveIntensity: 0.9 }), ...clip, ...more });
  const put = (geometry, name, shadow = true, more) => { const m = new THREE.Mesh(geometry, look(name, more)); m.castShadow = shadow; m.receiveShadow = true; group.add(m); };
  if (lot) {
    const flat = (pts, z) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))).translate(0, 0, z);
    for (const pts of lot.ground) put(flat(pts, 0.04), 'asphalt', false);
    for (const pts of lot.lawn ?? []) put(flat(pts, 0.05), 'lawn', false);
    const put2 = add;
    for (const [mat, ...box] of lot.boxes ?? []) add(mat, ...box);              // curbs, benches and other small things
    stalls(lot).forEach(({ x0, y0, y1, nose, turned }, i) => {
      const add = (mat, a, b, c, d, ...z) => (turned ? put2(mat, b, a, d, c, ...z) : put2(mat, a, b, c, d, ...z));
      for (const x of [x0, x0 + STALL]) add('line', x - 0.17, y0, x + 0.17, y1, 0.05, 0.12);
      if (i % 6 === 4) return;                                  // some places are free
      const a = x0 + 1.4, b = x0 + STALL - 1.4, c = y0 + 1.6, d = y1 - 1.6, paint = `car${(i * 3 + 1) % 5}`, [e, f] = nose > 0 ? [c + 3, d - 4.6] : [c + 4.6, d - 3];
      add(paint, a, c, b, d, 0.75, 2.75, 0.5); add('dark', a + 0.4, e, b - 0.4, f, 2.6, 4.25, 0.45); add(paint, a + 0.55, e + 0.8, b - 0.55, f - 0.8, 4.1, 4.4, 0.12);
      for (const y of [c + 2.4, d - 4.2]) for (const x of [a - 0.05, b - 0.65]) add('dark', x, y, x + 0.7, y + 1.9, 0.05, 1.9, 0.3);
    });
  }
  if (terrace) {
    const { at: [x0, y0, x1, y1], z, gate, tables, lounges, kiosk, stair, planters, poles } = terrace, cones = { cream: [], clay: [] }, balls = [];
    for (let y = y0, i = 0; y < y1 - 0.05; y += 1.5, i++) add(i % 2 ? 'deck' : 'plank', x0, y, x1, Math.min(y1, y + 1.46), z - 0.1, z + 0.1);
    // Glass guardrail on the open sides, with a gap where the outside stair arrives.
    const rail = (a, b, c, d) => { add('glass', a, b, c, d, z + 0.3, z + 3.3); add('dark', a - 0.05, b - 0.05, c + 0.05, d + 0.05, z + 3.3, z + 3.55); };
    rail(x0 - 0.3, y0, x0 - 0.15, y1); const north = stair.y0 > y1, whole = north ? y0 - 0.3 : y1 + 0.15, broken = north ? y1 + 0.15 : y0 - 0.3;
    rail(x0, whole, x1, whole + 0.15); rail(x0, broken, gate[0], broken + 0.15); rail(gate[1], broken, x1, broken + 0.15);
    for (const [i, [x, y]] of tables.entries()) {
      add('wood', x - 1.6, y - 1.6, x + 1.6, y + 1.6, z + 2.3, z + 2.5, 0.08); add('dark', x - 0.9, y - 0.9, x + 0.9, y + 0.9, z + 0.1, z + 0.35, 0.1); add('metal', x - 0.1, y - 0.1, x + 0.1, y + 0.1, z + 0.1, z + 8.4);
      for (const [u, v, back] of [[-3.1, -0.75, 'w'], [1.6, -0.75, 'e'], [-0.75, -3.1, 's'], [-0.75, 1.6, 'n']]) {
        add('cushion', x + u, y + v, x + u + 1.5, y + v + 1.5, z + 1.35, z + 1.6, 0.1); add('dark', x + u + 0.15, y + v + 0.15, x + u + 1.35, y + v + 1.35, z + 0.1, z + 1.35);
        const q = { w: [0, 0, 0.15, 1.5], e: [1.35, 0, 1.5, 1.5], s: [0, 0, 1.5, 0.15], n: [0, 1.35, 1.5, 1.5] }[back]; add('wood', x + u + q[0], y + v + q[1], x + u + q[2], y + v + q[3], z + 1.5, z + 2.9);
      }
      cones[i % 2 ? 'clay' : 'cream'].push(new THREE.ConeGeometry(4.6, 1.7, 8, 1, true).rotateX(Math.PI / 2).rotateZ(Math.PI / 8).translate(x, y, z + 8));
    }
    for (const [x, y] of lounges) {
      add('cushion', x, y, x + 7, y + 2.6, z + 0.6, z + 1.5, 0.2); add('cushion', x, y, x + 7, y + 0.8, z + 1.5, z + 2.7, 0.2); add('wood', x - 0.2, y - 0.2, x + 7.2, y + 2.8, z + 0.2, z + 0.6);
      add('cushion', x + 8.2, y + 2.2, x + 10.8, y + 4.8, z + 0.6, z + 1.5, 0.2); add('wood', x + 1.8, y + 4, x + 5.2, y + 6, z + 0.3, z + 1.4, 0.1);
    }
    const [a, b, c, d] = kiosk;
    add('wood', a, b, c, b + 1.8, z + 0.1, z + 3.4); add('dark', a - 0.3, b - 0.5, c + 0.3, b + 2, z + 3.4, z + 3.6);                            // counter
    add('wood', a, d - 0.6, c, d, z + 0.1, z + 8.6); add('wood', a, b + 5, a + 0.5, d, z + 0.1, z + 8.6); add('wood', c - 0.5, b + 5, c, d, z + 0.1, z + 8.6);
    for (const h of [3.4, 4.8, 6.2]) { add('metal', a + 1, d - 1.8, c - 1, d - 0.6, z + h, z + h + 0.12); for (let x = a + 1.4, i = 0; x < c - 1.4; x += 0.75, i++) add(['green', 'clay', 'glass', 'dark'][(i + h * 5 | 0) % 4], x, d - 1.5, x + 0.3, d - 1.2, z + h + 0.12, z + h + 1); }
    add('metal', a + 1, d - 2.6, c - 1, d - 0.6, z + 0.1, z + 3);
    for (const x of [a, c - 0.35]) add('dark', x, b, x + 0.35, b + 0.35, z + 3.4, z + 8.6);
    add('dark', a - 1.2, b - 2.4, c + 1.2, d + 0.3, z + 8.6, z + 9); for (let x = a - 1; x < c + 1; x += 1.2) add('wood', x, b - 2.6, x + 0.5, d + 0.4, z + 9, z + 9.25);
    for (let i = 0; i < terrace.stools; i++) { const x = a + 1.2 + i * (c - a - 2.4) / (terrace.stools - 1); add('wood', x - 0.6, b - 2.3, x + 0.6, b - 1.1, z + 2.3, z + 2.5, 0.08); add('dark', x - 0.12, b - 1.8, x + 0.12, b - 1.56, z + 0.1, z + 2.3); }
    for (const [p, q, r, s] of planters) { add('dark', p, q, r, s, z + 0.1, z + 1.7); const long = r - p > s - q, n = Math.max(1, Math.round((long ? r - p : s - q) / 1.5)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; balls.push([long ? p + (r - p) * k : (p + r) / 2, long ? (q + s) / 2 : q + (s - q) * k, z + 2.3 + (i % 3) * 0.22, 0.95, 'green']); } }
    // Strings of lights between the poles.
    for (const [x, y] of poles) add('dark', x - 0.12, y - 0.12, x + 0.12, y + 0.12, z, z + 10.6);
    for (let i = 0; i < poles.length - 1; i++) { const [p, q] = poles[i], [r, s] = poles[i + 1], n = Math.round(Math.hypot(r - p, s - q) / 2.6); for (let j = 1; j < n; j++) { const k = j / n; balls.push([p + (r - p) * k, q + (s - q) * k, z + 10.4 - 5 * k * (1 - k), 0.24, 'bulb']); } }
    // The outside stair, from the parking up along the blank wall.
    const n = 28, rise = (z + 0.1) / n, run = (stair.x1 - stair.x0) / n;
    for (let i = 0; i < n; i++) add('metal', stair.x0 + i * run, stair.y0, stair.x0 + (i + 1) * run + 0.1, stair.y1, (i + 1) * rise - 0.18, (i + 1) * rise);
    const [near, far] = north ? [y1, stair.y1] : [stair.y0, y0];            // the landing, from the roof to the outer side of the stair
    add('metal', stair.x1, near, stair.x2, far, z - 0.15, z + 0.1);
    for (const x of [stair.x1 + 0.3, stair.x2 - 0.3]) add('dark', x - 0.2, (north ? stair.y1 - 0.5 : stair.y0 + 0.1), x + 0.2, (north ? stair.y1 - 0.1 : stair.y0 + 0.5), 0, z);
    for (const y of [stair.y0, stair.y1 - 0.12]) for (let i = 0; i < n; i++) { const x = stair.x0 + i * run, h = (i + 1) * rise; add('dark', x, y, x + run + 0.05, y + 0.12, h + 2.85, h + 3.1); add('dark', x, y, x + run + 0.05, y + 0.12, h - 0.8, h - 0.1); if (i % 3 === 0) add('dark', x, y, x + 0.12, y + 0.12, h, h + 3); }
    const outer = north ? stair.y1 - 0.12 : stair.y0; rail(stair.x1, outer, stair.x2, outer + 0.12); rail(stair.x2 - 0.12, near + (north ? 0.4 : 0), stair.x2, far - (north ? 0 : 0.3));
    for (const [name, list] of Object.entries(cones)) for (const g of list) put(g, name, true, { side: THREE.DoubleSide, flatShading: true });
    const ball = new THREE.IcosahedronGeometry(1, 2), o = new THREE.Object3D();
    for (const name of ['green', 'bulb']) {
      const list = balls.filter(q => q[4] === name), m = new THREE.InstancedMesh(ball, look(name), list.length);
      list.forEach(([x, y, h, r], i) => { o.position.set(x, y, h); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.castShadow = name === 'green'; group.add(m);
    }
  }
  for (const [name, list] of Object.entries(bins)) put(merge(list), name, name !== 'line' && name !== 'glass');
  return group;
}
