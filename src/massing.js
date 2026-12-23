// Exterior of a building without a surveyed model: floors, walls and windows as plain boxes, in feet.
const T = 1.3;                                       // wall thickness

/**
 * blocks: [[x0, y0, x1, y1]] floor plan; levels: floor heights; top: roof height;
 * faces: [{ side, at, from, to, bay, parapet, floor: level => ({ mat, windows, sill, head, arch }), piers, bands, cornice }].
 * windows are [start, end] pairs inside one bay. Returns { material: [box, …] }.
 */
export function massing({ blocks, levels, top, faces }) {
  const bins = {};
  const add = (mat, ...b) => (bins[mat] ??= []).push(b);
  for (const [x0, y0, x1, y1] of blocks) {
    for (const z of levels) add('slab', x0 + 0.4, y0 + 0.4, x1 - 0.4, y1 - 0.4, z - 0.9, z);
    add('roof', x0 + 0.4, y0 + 0.4, x1 - 0.4, y1 - 0.4, top - 0.9, top);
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
      const next = levels[i + 1] ?? top, s = f.floor(i), z0 = z + s.sill, z1 = z + s.head;
      put(s.mat, f.from, f.to, 0, T, i ? z : 0, z0); put(s.mat, f.from, f.to, 0, T, z1, next);
      let at = f.from;
      const holes = Array.from({ length: n }, (_, j) => s.windows.map(([a, b]) => [f.from + j * w + a * k, f.from + j * w + b * k])).flat();
      for (const [a, b] of holes) {
        put(s.mat, at, a, 0, T, z0, z1); at = b;
        put('glass', a, b, 0.6, 0.75, z0, z1);
        const mid = (z0 + z1) / 2, m = (a + b) / 2;
        put('frame', a, b, 0.5, 0.85, mid - 0.1, mid + 0.1);
        if (b - a > 6) put('frame', m - 0.15, m + 0.15, 0.5, 0.85, z0, z1);
        if (s.stone) put('stone', a - 0.3, b + 0.3, -0.25, 0.5, z0 - 0.5, z0);
        // a shallow arch, in steps
        if (s.arch) for (const [q, r] of [[0.05, 1], [0.12, 0.7], [0.22, 0.4], [0.34, 0.16]]) { const u = (b - a) * q; put(s.mat, a, a + u, 0, T, z1 - s.arch * r, z1); put(s.mat, b - u, b, 0, T, z1 - s.arch * r, z1); }
      }
      put(s.mat, at, f.to, 0, T, z0, z1);
    });
    for (const p of f.piers ?? []) for (let j = 0; j <= n; j++) {
      const c = f.from + j * w;
      put(p.mat, Math.max(f.from, c - p.width / 2), Math.min(f.to, c + p.width / 2), -p.out, 0.1, p.z0, p.z1);
    }
    for (const b of f.bands ?? []) put(b.mat, f.from - b.out, f.to + b.out, -b.out, 0.2, b.z0, b.z1);
    if (f.dentils) for (let a = f.from + 1; a < f.to - 1; a += f.dentils.step) put(f.dentils.mat, a, a + f.dentils.width, -f.dentils.out, 0.1, f.dentils.z0, f.dentils.z1);
    put(f.floor(levels.length - 1).mat, f.from, f.to, 0, 1, top, top + (f.parapet ?? 3));
  }
  return bins;
}
