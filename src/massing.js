// Exterior of a building without a surveyed model: floors, walls and windows as plain boxes, in feet.
const T = 1.3;                                       // wall thickness

/**
 * blocks: [[x0, y0, x1, y1]] floor plan; levels: floor heights; top: roof height;
 * faces: [{ side, at, from, to, bay, parapet, floor: level => ({ mat, windows, sill, head, arch }), piers, bands, cornice }].
 * base: the first level the face has, for a courtyard above the ground floor.
 * windows are [start, end] pairs inside one bay. Returns { material: [box, …] }.
 */
export function massing({ blocks, levels, top, faces }) {
  const bins = {};
  const add = (mat, ...b) => (bins[mat] ??= []).push(b);
  for (const [x0, y0, x1, y1] of blocks) {
    for (const z of levels) add('slab', x0 + 0.4, y0 + 0.4, x1 - 0.4, y1 - 0.4, z - 0.9, z);
    add('roof', x0 + 0.4, y0 + 0.4, x1 - 0.4, y1 - 0.4, top - 1, top - 0.2);
  }
  for (const f of faces) {
    // a, b: along the wall; d0, d1: depth from the outer face, negative when it projects
    const put = (mat, a, b, d0, d1, z0, z1) => {
      if (b - a < 0.02 || z1 - z0 < 0.02) return;
      const lo = f.side === 'S' || f.side === 'W', e0 = lo ? f.at + d0 : f.at - d1, e1 = lo ? f.at + d1 : f.at - d0;
      if (f.side === 'N' || f.side === 'S') add(mat, a, e0, b, e1, z0, z1); else add(mat, e0, a, e1, b, z0, z1);
    };
    const length = f.to - f.from, n = Math.max(1, Math.round(length / f.bay)), w = length / n, k = w / f.bay;
    levels.forEach((z, i) => {
      if (i < (f.base ?? 0)) return;
      const next = levels[i + 1] ?? top, s = f.floor(i), z0 = z + s.sill, z1 = z + s.head;
      put(s.mat, f.from, f.to, 0, T, i ? z : 0, z0); put(s.mat, f.from, f.to, 0, T, z1, next);
      let at = f.from;
      const holes = Array.from({ length: n }, (_, j) => s.windows.map(([a, b]) => [f.from + j * w + a * k, f.from + j * w + b * k])).flat();
      holes.forEach(([a, b], j) => {
        put(s.mat, at, a, 0, T, z0, z1); at = b;
        put('glass', a, b, 0.6, 0.75, z0, z1);
        const mid = (z0 + z1) / 2, m = (a + b) / 2;
        put('frame', a, b, 0.52, 0.9, mid - 0.12, mid + 0.12);
        put('frame', a, b, 0.52, 0.9, z0, z0 + 0.25); if (!s.arch) put('frame', a, b, 0.52, 0.9, z1 - 0.25, z1);
        put('frame', a, a + 0.22, 0.52, 0.9, z0, z1); put('frame', b - 0.22, b, 0.52, 0.9, z0, z1);
        if (b - a > 6) put('frame', m - 0.18, m + 0.18, 0.5, 0.92, z0, z1);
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
