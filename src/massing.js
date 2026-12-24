// Exterior of a building without a surveyed model: floors, walls and windows as plain boxes, in feet.
import { openings } from './windows.js';

const T = 1.3;                                       // wall thickness
const tidy = x => Math.round(x * 100) / 100;         // edges that are meant to meet do meet

/**
 * blocks: [[x0, y0, x1, y1]] floor plan; levels: floor heights; top: roof height;
 * faces: [{ side, at, from, to, bay, parapet, floor: level => ({ mat, windows, sill, head, arch }), piers, bands, cornice }].
 * base: the first level the face has, for a courtyard above the ground floor.
 * doors: [[from, to, level index]] windows that go down to the floor.
 * windows are [start, end] pairs inside one bay. Returns { material: [box, …] }.
 */
export function massing({ blocks, levels, top, faces, wells = [] }) {
  blocks = blocks.map(b => b.map(tidy));
  const bins = {}, add = (mat, ...b) => (bins[mat] ??= []).push(b);
  // One floor plate from all the blocks: whole inside, 0.4 ft short of the outer edge. The open wells are left out: [x0, y0, x1, y1, level of the floor of the well, last level that is open].
  const plates = level => {
    const holes = wells.filter(([, , , , from = 2, to = 99]) => level > from && level <= to), line = k => [...new Set([...blocks, ...holes].flatMap(r => [r[k], r[k + 2]]).map(tidy))].sort((p, q) => p - q), xs = line(0), ys = line(1), out = [];
    const within = (list, x, y) => list.some(([a, b, c, d]) => x > a && x < c && y > b && y < d), mid = (list, i) => (i < 0 || i > list.length - 2 ? -1e6 : (list[i] + list[i + 1]) / 2);
    const solid = (i, j) => within(blocks, mid(xs, i), mid(ys, j)), open = (i, j) => within(holes, mid(xs, i), mid(ys, j));
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
      if (!solid(i, j) || open(i, j)) continue;
      const sides = [[i - 1, j], [i, j - 1], [i + 1, j], [i, j + 1]], edge = sides.map(q => (solid(...q) ? 0 : 0.4)), last = out.at(-1), joint = sides.map(q => solid(...q) && !open(...q));
      const next = [xs[i] + edge[0], ys[j] + edge[1], xs[i + 1] - edge[2], ys[j + 1] - edge[3]];
      if (last && last.box[2] === next[0] && last.box[1] === next[1] && last.box[3] === next[3] && last.joint[1] === joint[1] && last.joint[3] === joint[3]) { last.box[2] = next[2]; last.joint[2] = joint[2]; } else out.push({ box: next, joint });
    }
    // Pieces that meet overlap a little and leave out the sides in the joint, so no thin line shows between them.
    return out.map(({ box: [x0, y0, x1, y1], joint: [w, s, e, n] }) => [x0 - w * 0.05, y0 - s * 0.05, x1 + e * 0.05, y1 + n * 0.05, e + w * 2 + n * 4 + s * 8]);
  };
  levels.forEach((z, i) => { for (const [a, b, c, d, joint] of plates(i + 1)) add('slab', a, b, c, d, z - 0.9, z, 0, joint); });
  for (const [a, b, c, d, joint] of plates(99)) add('roof', a, b, c, d, top - 1, top - 0.2, 0, joint);
  for (const f of faces) {
    // a, b: along the wall; d0, d1: depth from the outer face, negative when it projects
    const put = (mat, a, b, d0, d1, z0, z1) => {
      if (b - a < 0.02 || z1 - z0 < 0.02) return;
      const lo = f.side === 'S' || f.side === 'W', e0 = lo ? f.at + d0 : f.at - d1, e1 = lo ? f.at + d1 : f.at - d0;
      if (f.side === 'N' || f.side === 'S') add(mat, a, e0, b, e1, z0, z1); else add(mat, e0, a, e1, b, z0, z1);
    };
    const length = f.to - f.from, n = Math.max(1, Math.round(length / f.bay)), w = length / n;
    levels.forEach((z, i) => {
      if (i < (f.base ?? 0)) return;
      const next = levels[i + 1] ?? top, s = f.floor(i), z0 = z + s.sill, z1 = z + s.head;
      put(s.mat, f.from, f.to, 0, T, z1, next);
      // the wall under the windows, open where a pair of them goes down to the floor as doors
      const doors = (f.doors ?? []).filter(d => d[2] === i).sort((p, q) => p[0] - q[0]);
      for (const [j, a] of [f.from, ...doors.map(d => d[1])].entries()) put(s.mat, a, doors[j]?.[0] ?? f.to, 0, T, i ? z : 0, z0);
      for (const [a, b] of doors) { put('glass', a, b, 0.6, 0.75, z, z0); put('frame', a, a + 0.22, 0.52, 0.9, z, z0); put('frame', b - 0.22, b, 0.52, 0.9, z, z0); put('frame', a, b, 0.52, 0.9, z, z + 0.3); put('frame', (a + b) / 2 - 0.12, (a + b) / 2 + 0.12, 0.5, 0.92, z, z1); }
      let at = f.from;
      const panes = openings(f, i);
      panes.forEach(([a, b, bars], j) => {
        put(s.mat, at, a, 0, T, z0, z1); at = b;
        put('glass', a, b, 0.6, 0.75, z0, z1);
        const mid = (z0 + z1) / 2;
        put('frame', a, b, 0.52, 0.9, mid - 0.12, mid + 0.12);
        put('frame', a, b, 0.52, 0.9, z0, z0 + 0.25); if (!s.arch) put('frame', a, b, 0.52, 0.9, z1 - 0.25, z1);
        put('frame', a, a + 0.22, 0.52, 0.9, z0, z1); put('frame', b - 0.22, b, 0.52, 0.9, z0, z1);
        for (const m of bars) put('frame', m - 0.18, m + 0.18, 0.5, 0.92, z0, z1);
        // some blinds, so the windows do not all look the same
        const v = Math.abs(Math.sin((i + 1) * 12.9 + j * 78.2 + f.at) * 43758.5) % 1;
        if (i && v < 0.5) put('blind', a + 0.22, b - 0.22, 0.54, 0.58, z1 - (z1 - z0) * (0.2 + v), z1 - 0.2 - (s.arch ?? 0));
        if (s.stone && !doors.some(d => d[0] < b && d[1] > a)) put('stone', a - 0.3, b + 0.3, -0.3, 0.48, z0 - 0.5, z0 + 0.08);
        if (s.lintel) put('stone', a - 0.3, b + 0.3, -0.12, 0.3, z1, z1 + 0.7);
        // a shallow arch, in narrow steps
        if (s.arch) for (let q = 0; q < 20; q++) {
          const u = a + (b - a) * q / 20, v = a + (b - a) * (q + 1) / 20, drop = z1 - s.arch * ((q - 9.5) / 10) ** 2;
          put(s.mat, u, v, 0, T, drop, z1); put('frame', u, v, 0.52, 0.9, drop - 0.25, drop);
        }
      });
      put(s.mat, at, f.to, 0, T, z0, z1);
    });
    for (const p of f.piers ?? []) for (let j = 0; j <= n; j++) {
      const c = f.from + j * w;
      put(p.mat, Math.max(f.from, c - p.width / 2), Math.min(f.to, c + p.width / 2), -p.out, 0.1, p.z0, p.z1);
    }
    for (const b of f.bands ?? []) put(b.mat, f.from - b.out, f.to + b.out, -b.out, 0.2, b.z0, b.z1);
    if (f.dentils) for (let a = f.from + 1; a < f.to - 1; a += f.dentils.step) put(f.dentils.mat, a, a + f.dentils.width, -f.dentils.out, 0.1, f.dentils.z0, f.dentils.z1);
    const p = top + (f.parapet ?? 3);
    put(f.floor(levels.length - 1).mat, f.from, f.to, 0, 1, top, p); put('stone', f.from - 0.2, f.to + 0.2, -0.2, 1.2, p, p + 0.4);
  }
  return bins;
}

/** A recessed entrance in the south wall: stone frame, dark doors and a flat canopy. */
export function entrance(bins, x, floor, wide = 9, y = 0) {
  const a = x - wide / 2, b = x + wide / 2, h = floor + 9, at = (x0, y0, x1, y1, z0, z1) => [x0, y + y0, x1, y + y1, z0, z1];
  (bins.stone ??= []).push(at(a - 1.6, -1.3, a, 0.3, 0, h), at(b, -1.3, b + 1.6, 0.3, 0, h), at(a - 1.6, -1.3, b + 1.6, 0.3, h, h + 1.6));
  bins.frame.push(at(a, -0.35, b, -0.2, h - 0.4, h), at(x - 0.15, -0.35, x + 0.15, -0.2, 0, h - 0.4), at(a, -0.35, a + 0.3, -0.2, 0, h - 0.4), at(b - 0.3, -0.35, b, -0.2, 0, h - 0.4), at(a - 1.6, -6, b + 1.6, -1.35, h + 0.3, h + 0.9));
  bins.glass.push(at(a + 0.3, -0.3, b - 0.3, -0.25, 0, h - 0.4));
}

/** Pitched roof with its ridge along x, in thin steps, between two gable walls. */
export function gable(bins, [w, d], top, rise, wall = 'brick') {
  const n = 28;
  for (let i = 0; i < n; i++) {
    const y = d / 2 * i / n, z = top + rise * i / n, r = rise / n + 0.02;
    bins.roof.push([1, y - 0.6, w - 1, d - y + 0.6, z + 0.35, z + 0.35 + r]);
    bins[wall].push([0, y, 1, d - y, z, z + r + 0.5], [w - 1, y, w, d - y, z, z + r + 0.5]);
  }
}

/**
 * Two boxes of different materials that fill the same corner and end on the same plane flicker as the camera moves.
 * Takes the shared volume out of the material that comes first in `order`, so each plane has a single surface.
 */
export function apart(bins, order) {
  const near = 0.03, grid = new Map(), out = {}, cell = v => Math.floor(v / 20);
  const each = (b, act) => { for (let i = cell(b[0]); i <= cell(b[2]); i++) for (let j = cell(b[1]); j <= cell(b[3]); j++) for (let k = cell(b[4]); k <= cell(b[5]); k++) act((i * 1024 + j) * 1024 + k); };
  const meet = (a, b) => a[0] < b[2] - near && b[0] < a[2] - near && a[1] < b[3] - near && b[1] < a[3] - near && a[4] < b[5] - near && b[4] < a[5] - near;
  const flush = (a, b) => a.some((v, k) => k < 6 && Math.abs(v - b[k]) < near);
  const names = Object.keys(bins).sort((p, q) => order.indexOf(q) - order.indexOf(p));           // the winners first
  for (const name of names) {
    if (name === 'tree') { out.tree = bins.tree; continue; }
    out[name] = [];
    for (const box of bins[name]) {
      const rivals = new Set();
      each(box, key => { for (const b of grid.get(key) ?? []) if (meet(box, b) && flush(box, b)) rivals.add(b); });
      let parts = [box];
      for (const b of rivals) parts = parts.flatMap(p => {
        if (!meet(p, b) || !flush(p, b)) return [p];
        const [x0, y0, x1, y1, z0, z1, ...rest] = p, u0 = Math.max(x0, b[0]), u1 = Math.min(x1, b[2]), v0 = Math.max(y0, b[1]), v1 = Math.min(y1, b[3]);
        return [[x0, y0, x1, y1, z0, b[4]], [x0, y0, x1, y1, b[5], z1], [x0, y0, b[0], y1, Math.max(z0, b[4]), Math.min(z1, b[5])], [b[2], y0, x1, y1, Math.max(z0, b[4]), Math.min(z1, b[5])],
          [u0, y0, u1, b[1], Math.max(z0, b[4]), Math.min(z1, b[5])], [u0, b[3], u1, y1, Math.max(z0, b[4]), Math.min(z1, b[5])]]
          .filter(q => q[2] - q[0] > near && q[3] - q[1] > near && q[5] - q[4] > near).map(q => [...q, ...rest]);
      });
      out[name].push(...parts);
    }
    for (const b of out[name]) each(b, key => { const list = grid.get(key); if (list) list.push(b); else grid.set(key, [b]); });
  }
  return out;
}
