// Exterior of a building without a surveyed model: floors, walls and windows as plain boxes, in feet.
import { openings } from './windows.js';

const T = 1.3;                                       // wall thickness
const tidy = x => Math.round(x * 100) / 100;         // edges that are meant to meet do meet

/**
 * blocks: [[x0, y0, x1, y1]] floor plan; levels: floor heights; top: roof height;
 * faces: [{ side, at, from, to, bay, parapet, floor: level => ({ mat, windows, sill, head, arch }), piers, bands, cornice }].
 * base: the first level the face has, for a courtyard above the ground floor.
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
      const edge = [solid(i - 1, j) ? 0 : 0.4, solid(i, j - 1) ? 0 : 0.4, solid(i + 1, j) ? 0 : 0.4, solid(i, j + 1) ? 0 : 0.4], last = out.at(-1);
      const next = [xs[i] + edge[0], ys[j] + edge[1], xs[i + 1] - edge[2], ys[j + 1] - edge[3]];
      if (last && last[2] === next[0] && last[1] === next[1] && last[3] === next[3]) last[2] = next[2]; else out.push(next);
    }
    return out;
  };
  levels.forEach((z, i) => { for (const r of plates(i + 1)) add('slab', ...r, z - 0.9, z); });
  for (const r of plates(99)) add('roof', ...r, top - 1, top - 0.2);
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
      put(s.mat, f.from, f.to, 0, T, i ? z : 0, z0); put(s.mat, f.from, f.to, 0, T, z1, next);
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
        if (s.stone) put('stone', a - 0.3, b + 0.3, -0.3, 0.48, z0 - 0.5, z0 + 0.08);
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
