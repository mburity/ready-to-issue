import { alongX, split, BEDS, SHALLOW } from './layout.js';
import { chair, legs, stool } from './fittings.js';

// Illustrative partitions and furniture for one unit.
// Local coordinates: u along the facade (0..w), v from the corridor (0) to the windows (d), z from the floor.
// The entry door is always near u = w; toBuilding mirrors units that need it on the other side.
const GAP = 2.8;                                     // width of a door inside the home

/** Draws one plan. Optional pieces go in only where they touch nothing and leave the doors clear. */
function sheet(w, d) {
  const boxes = [], walls = [], solid = [], clear = [[w - 4.4, 0, w - 1.2, 3.6]], doors = [];
  const hits = (a, b) => a[0] < b[2] - 0.01 && a[2] > b[0] + 0.01 && a[1] < b[3] - 0.01 && a[3] > b[1] + 0.01;
  const free = r => r[0] > 0.24 && r[1] > 0.24 && r[2] < w - 0.24 && r[3] < d - 0.24 && ![...walls, ...solid, ...clear].some(o => hits(r, o));
  const box = (mat, u0, v0, u1, v1, h, z = 0) => { if (u1 - u0 > 0.05 && v1 - v0 > 0.03) boxes.push({ mat, u0, v0, u1, v1, z0: z, z1: z + h }); };
  const put = (...sets) => { for (const [mat, u0, v0, u1, v1, z0, z1] of sets.flat()) box(mat, u0, v0, u1, v1, z1 - z0, z0); };
  const take = (...r) => { solid.push(r); };
  /** Adds a piece if its footprint is free. */
  const may = (r, draw) => { if (!free(r)) return false; take(...r); draw(...r); return true; };

  const cut = (a, b, door, add) => {
    if (door === undefined) return add(a, b);
    if (door > a) add(a, door);
    if (door + GAP < b) add(door + GAP, b);
  };
  const wallU = (v, u0, u1, door) => {
    cut(u0, u1, door, (a, b) => walls.push([a, v - 0.16, b, v + 0.16]));
    if (door !== undefined) { clear.push([door, v - 2.4, door + GAP, v + 2.4]); doors.push([door + GAP / 2, v]); }
  };
  const wallV = (u, v0, v1, door) => {
    cut(v0, v1, door, (a, b) => walls.push([u - 0.16, a, u + 0.16, b]));
    if (door !== undefined) { clear.push([u - 2.4, door, u + 2.4, door + GAP]); doors.push([u, door + GAP / 2]); }
  };

  /** Bathroom against the corridor. door: 'side' (on u1) or 'front'. */
  const bath = (u0, u1, depth, door) => {
    if (door === 'front') { wallU(depth, u0, u1, u1 - 3.1); wallV(u1, 0, depth); } else { wallU(depth, u0, u1); wallV(u1, 0, depth, depth - 3.05); }
    if (u0 > 0) wallV(u0, 0, depth);
    box('tile', u0, 0, u1, depth, 0.06);
    if (u1 - u0 > 7) {
      box('white', u0 + 0.3, 0.4, u0 + 3, depth - 0.4, 0.35); box('water', u0 + 0.6, 0.7, u0 + 2.7, depth - 0.7, 0.04, 0.35); box('glass', u0 + 3, 0.4, u0 + 3.08, depth - 0.4, 4.2);
      box('white', u0 + 3.7, 0.9, u0 + 4.9, 2.7, 1.4); box('white', u0 + 3.6, 0.3, u0 + 5, 0.9, 2.6);
      box('wood', u0 + 5.6, 0.3, u1 - 0.3, 2, 2.6); box('white', u0 + 5.55, 0.25, u1 - 0.25, 2.05, 0.2, 2.6);
      take(u0, 0, u0 + 3.1, depth); take(u0 + 3.6, 0, u1, 2.75);
    } else {
      box('white', u0 + 0.4, 0.3, u1 - 0.4, 3, 0.35); box('water', u0 + 0.7, 0.6, u1 - 0.7, 2.7, 0.04, 0.35); box('glass', u0 + 0.4, 3, u1 - 0.4, 3.08, 4.2);
      box('white', u0 + 0.9, 3.7, u0 + 2.6, 4.9, 1.4); box('white', u0 + 0.3, 3.6, u0 + 0.9, 5, 2.6);
      box('wood', u0 + 0.3, 5.5, u0 + 2, depth - 0.4, 2.6); box('white', u0 + 0.25, 5.45, u0 + 2.05, depth - 0.35, 0.2, 2.6);
      take(u0, 0, u1, 3.1); take(u0, 3.5, u0 + 2.7, 5); take(u0, 5.4, u0 + 2.1, depth);
    }
  };
  /** Bed with its head on a side wall. dir 1: head at u, dir −1: head at u and the bed to the left. */
  const bed = (u, v, dir = 1, bw = 5) => {
    const at = (mat, a, b, v0, v1, h, z) => box(mat, dir > 0 ? u + a : u - b, v0, dir > 0 ? u + b : u - a, v1, h, z);
    at('wood', 0, 0.35, v, v + bw, 3.2); at('fabric', 0.35, 6.9, v, v + bw, 1.4); at('white', 0.45, 6.8, v + 0.15, v + bw - 0.15, 0.6, 1.4);
    at('accent', 3, 6.85, v + 0.1, v + bw - 0.1, 0.14, 2);
    at('white', 0.6, 2.1, v + 0.4, v + bw / 2 - 0.2, 0.4, 2); at('white', 0.6, 2.1, v + bw / 2 + 0.2, v + bw - 0.4, 0.4, 2);
    take(dir > 0 ? u : u - 6.9, v, dir > 0 ? u + 6.9 : u, v + bw);
    may([dir > 0 ? u + 0.05 : u - 1.5, v - 1.6, dir > 0 ? u + 1.5 : u - 0.05, v - 0.2], (...r) => box('wood', ...r, 1.8));
  };
  const closet = (u0, v0, u1, v1) => may([u0, v0, u1, v1], (...r) => box('cabinet', ...r, 4.4));
  /** Kitchen along the right-hand wall, fridge first. */
  const kitchenRight = (v0, v1) => {
    box('metal', w - 2.5, v0, w - 0.3, v0 + 2.6, 4.3);
    box('cabinet', w - 2.35, v0 + 2.64, w - 0.3, v1, 2.8); box('white', w - 2.45, v0 + 2.64, w - 0.28, v1, 0.18, 2.8);
    box('dark', w - 2, v1 - 2.3, w - 0.7, v1 - 0.5, 0.06, 2.98); if (v1 - v0 > 6.4) box('metal', w - 1.9, v0 + 3.1, w - 0.8, Math.min(v0 + 4.7, v1 - 2.7), 0.06, 2.98);
    take(w - 2.5, v0, w, v1); clear.push([w - 5.2, v0, w - 2.5, v1]);
  };
  /** Kitchen along the corridor wall, with an island when there is room. */
  const kitchenBack = (u0, u1, island) => {
    box('metal', u0, 0.3, u0 + 2.6, 2.5, 4.3); box('cabinet', u0 + 2.64, 0.3, u1, 2.35, 2.8); box('white', u0 + 2.64, 0.28, u1, 2.45, 0.18, 2.8);
    box('dark', u1 - 2.4, 0.7, u1 - 0.6, 2, 0.06, 2.98); box('metal', u0 + 3.3, 0.8, Math.min(u0 + 4.9, u1 - 2.8), 1.9, 0.06, 2.98);
    take(u0, 0, u1, 2.5); clear.push([u0, 2.5, u1, 5.3]);
    if (!island) return;
    const [a, b] = island, n = Math.max(2, Math.floor((b - a - 0.4) / 2));
    may([a, 5.4, b, 9], () => {
      box('wood', a + 0.1, 5.5, b - 0.1, 7.1, 2.85); box('white', a, 5.4, b, 7.7, 0.18, 2.85);
      for (let i = 0; i < n; i++) put(stool(a + (b - a) * (i + 0.5) / n - 0.6, 7.75));
    });
  };
  const sofaSeat = (u0, v0, u1, v1, back) => {          // back: 'L' or 'R'
    const f = back === 'R' ? [u1 - 0.85, u1] : [u0, u0 + 0.85];
    box('sofa', u0, v0, u1, v1, 1.3); box('sofa', f[0], v0, f[1], v1, 1.3, 1.31);
    box('sofa', u0, v0, u1, v0 + 0.55, 0.55, 1.32); box('sofa', u0, v1 - 0.55, u1, v1, 0.55, 1.32);
  };
  /** Sofa on a side wall, with rug, low table and a cabinet or armchairs across. */
  const living = (u0, u1, v0, v1, side) => {
    const len = Math.min(7.2, v1 - v0 - 0.6), mid = (v0 + v1) / 2, a = mid - len / 2, wide = u1 - u0, right = side === 'R', x = q => (right ? u1 - q : u0 + q), span = (p, q) => (right ? [x(q), x(p)] : [x(p), x(q)]);
    if (len < 4.6 || wide < 6) return;
    const [s0, s1] = span(0.3, 3.1);
    if (!may([s0, a, s1, a + len], (...r) => sofaSeat(...r, side))) return;
    const rug = span(1.8, Math.min(wide - 1.9, 8.6)); if (rug[1] - rug[0] > 2.5) box('rug', rug[0], a - 0.4, rug[1], a + len + 0.4, 0.05);
    const [c0, c1] = span(4.5, 5.9); if (wide > 8.6) may([c0, mid - 1.6, c1, mid + 1.6], (...r) => { box('wood', ...r, 0.16, 1.1); for (const p of [r[0] + 0.1, r[2] - 0.25]) for (const q of [r[1] + 0.1, r[3] - 0.25]) box('dark', p, q, p + 0.15, q + 0.15, 1.1); });
    if (wide > 12.5) for (const q of [mid - 2.9, mid + 0.3]) { const [k0, k1] = span(7.6, 10.2); may([k0, q, k1, q + 2.6], (...r) => { box('accent', ...r, 1.35); box('accent', right ? r[0] : r[2] - 0.7, r[1], right ? r[0] + 0.7 : r[2], r[3], 1.2, 1.36); }); }
    if (wide > 8.6 && wide < 24) { const [t0, t1] = span(wide - 1.6, wide - 0.3); may([t0, mid - 2.6, t1, mid + 2.6], (...r) => { box('wood', ...r, 1.6); const m = right ? r[0] + 0.5 : r[2] - 0.6; box('dark', m, mid - 1.9, m + 0.1, mid + 1.9, 2.1, 1.7); }); }
  };
  /** Dining table where it fits best: near the wished point, with room to walk around the chairs. */
  const dining = (u, v, area, want = 4) => {
    const [u0, v0, u1, v1] = area ?? [0, 0, w, d];
    for (const [a, b, n] of [[5.4, 3, 6], [3, 3, 4], [2.6, 2.6, 2]].filter(x => x[2] <= want)) for (const air of [1.6, 0.7]) {
      const ends = n !== 6, hu = a / 2 + (n === 2 || n === 4 ? 1.15 : 0.1), hv = b / 2 + (n === 2 ? 0.1 : 1.15);
      let best = null, score = Infinity;
      for (let x = u0 + hu + 0.3; x <= u1 - hu - 0.3; x += 0.3) for (let y = v0 + hv + 0.3; y <= v1 - hv - 0.3; y += 0.3) {
        const s = Math.hypot(x - u, y - v);
        if (s < score && free([x - hu - air, y - hv - air, x + hu + air, y + hv + air].map((q, i) => (i < 2 ? Math.max(q, 0.25) : Math.min(q, (i === 2 ? w : d) - 0.25))))) { best = [x, y]; score = s; }
      }
      if (!best) continue;
      const [x, y] = best, p = x - a / 2, q = y - b / 2;
      put(legs(p, q, p + a, q + b));
      if (n > 2) for (const k of n === 6 ? [p + 0.4, x - 0.7, p + a - 1.8] : [x - 0.7]) put(chair(k, q - 1.1, [0, -1]), chair(k, q + b - 0.3, [0, 1]));
      if (ends) put(chair(p - 1.1, y - 0.7, [-1, 0]), chair(p + a - 0.3, y - 0.7, [1, 0]));
      take(x - hu, y - hv, x + hu, y + hv);
      return true;
    }
    return false;
  };
  /** Desk along the wall; seat: the side the chair is on. */
  const desk = (u0, v0, u1, v1, seat) => {
    const cu = (u0 + u1) / 2 - 0.7, cv = (v0 + v1) / 2 - 0.7, at = { R: [u1 - 0.3, cv, [1, 0]], L: [u0 - 1.1, cv, [-1, 0]], B: [cu, v0 - 1.1, [0, -1]], F: [cu, v1 - 0.3, [0, 1]] }[seat];
    const r = [Math.min(u0, at[0]), Math.min(v0, at[1]), Math.max(u1, at[0] + 1.4), Math.max(v1, at[1] + 1.4)];
    return may(r, () => { put(legs(u0, v0, u1, v1), chair(...at)); });
  };
  const plant = (u, v) => may([u - 0.4, v - 0.4, u + 1.4, v + 1.4], () => { box('wood', u, v, u + 1, v + 1, 1.2); box('plant', u - 0.4, v - 0.4, u + 1.4, v + 1.4, 1.8, 1.2); });
  /** Bedroom by the windows, entered from the back wall. head: side of the headboard. */
  const bedroom = (u0, u1, v0, head) => {
    const left = head === 'L', W = u1 - u0, door = left ? u1 - GAP - 0.5 : u0 + 0.5;
    wallU(v0, u0, u1, door);
    if (u0 > 0) wallV(u0, v0, d); if (u1 < w) wallV(u1, v0, d);
    closet(...(left ? [u0 + 0.35, v0 + 0.3, door - 0.3, v0 + 2.2] : [door + GAP + 0.3, v0 + 0.3, u1 - 0.35, v0 + 2.2]));
    bed(left ? u0 + 0.3 : u1 - 0.3, d - 6.4, left ? 1 : -1, d - v0 < 10.6 ? 4.6 : 5);
    if (W > 11.2) may(left ? [u1 - 1.8, d - 6, u1 - 0.3, d - 2.2] : [u0 + 0.3, d - 6, u0 + 1.8, d - 2.2], (...r) => { box('wood', ...r, 2.7); });
  };
  return { w, d, boxes, walls, doors, solid, box, put, may, wallU, wallV, bath, bed, closet, kitchenRight, kitchenBack, living, dining, desk, plant, bedroom, sofaSeat, take, clear };
}

const room = d => Math.min(12.6, Math.max(d < 20.4 ? 8.8 : 9.6, d - 12.6));      // depth of the bedrooms
const back = (s, wide = 6) => s.bath(0, wide, wide > 7 ? 6.1 : 8, wide > 7 ? 'front' : 'side');

const STUDIO = [
  ['Bed by the window', s => {
    const { w, d } = s, narrow = w < 17;
    back(s, narrow && w > 13.6 && d > 24 ? 8.4 : 6); s.kitchenRight(4.6, Math.min(12.8, d - 8.6));
    s.bed(0.3, d - 6.4);
    if (narrow) {
      s.closet(0.35, 8.5, 6, 10.3);
      if (d > 26) s.living(0, w - 5, 10.6, d - 8.2, 'L');
      s.dining(w - 3.4, d - 5, undefined, 2); s.plant(w - 1.8, d - 2);
    } else {
      s.closet(0.35, 8.5, 2.3, Math.min(14, d - 8.4));
      s.living(Math.max(8.4, w - 14), w, d - 9, d - 0.8, 'R'); s.dining(w / 2, 11, undefined, w * d > 560 ? 6 : 4);
      s.desk(0.4, d - 13.4, 2.4, d - 9.4, 'R'); s.plant(w - 1.8, d - 9.8);
    }
  }],
  ['Sofa by the window', s => {
    const { w, d } = s;
    if (d < (w < 17.5 ? 24 : 21.4)) return false;
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6));
    s.bed(0.3, 9.9, 1, 4.6);                                       // a bookcase separates the bed from the living area
    s.box('shelf', 0.3, 14.9, Math.min(7.6, w - 5), 15.9, 4.2); s.take(0.3, 14.9, Math.min(7.6, w - 5), 15.9);
    s.living(0, Math.min(w, 14), 16, d - 0.3, 'L');
    if (w > 18) s.closet(w - 2.2, 13.6, w - 0.35, 18);
    s.dining(w - 4, d - 5, undefined, w > 20 ? 4 : 2); s.plant(w - 1.8, d - 2);
  }],
  ['Sleeping alcove', s => {
    const { w, d } = s;
    if (w < 18) return false;
    const a = 9.4;
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6));
    s.wallV(a, d - 8.6, d); s.wallU(d - 8.6, 0, a - 3.6);          // open on the last 3.6 feet
    s.clear.push([a - 3.4, d - 11, a, d - 6.6]); s.bed(0.3, d - 6.4);
    s.closet(0.35, 8.5, 2.3, d - 9);
    s.living(a, w, d - 8.6, d - 0.6, 'R'); s.dining(w / 2, d - 12, undefined, 4); s.plant(a + 0.7, d - 2);
  }],
  ['Work from home', s => {
    const { w, d } = s;
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6)); s.bed(0.3, d - 6.4);
    s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L');
    if (w > 19) s.living(0, w / 2, 8.4, d - 8.2, 'L'); else s.closet(0.35, 8.5, 6, 10.3);
    s.dining(w / 2, d - 9.5, undefined, w > 17 ? 4 : 2); s.plant(w - 1.8, d - 8.4);
  }],
];
const ONE = [
  ['Bedroom on the left', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12.4, Math.max(9.4, w * 0.46));
    back(s); s.kitchenRight(4.6, Math.min(13, v)); s.bedroom(0, b, v, 'L');
    s.living(b, w, d - 8.8, d - 0.6, 'R'); s.dining(Math.min(w - 8, 13), v - 3.4, [0, 0, w, Math.max(v, d - 9)], w > 30 ? 6 : 4); s.plant(b + 0.7, d - 2); if (w > 26) s.desk(b + 0.4, d - 9, b + 2.4, d - 4.6, 'R');
  }],
  ['Bedroom on the right', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12.4, Math.max(8.8, w * 0.44));
    if (v < 11.4 && w < 21) return false;
    back(s); if (v >= 11.4) s.kitchenRight(4.6, v - 0.3); else s.kitchenBack(6.7, w - 5);
    s.bedroom(w - b, w, v, 'R');
    s.living(0, w - b, d - 8.8, d - 0.6, 'L'); s.dining(w / 2, v - 3, [0, 0, w, Math.max(v, d - 9)], w > 30 ? 6 : 4); s.closet(0.35, 8.5, 2.3, Math.min(12, d - 9.4)); s.plant(w - b - 1.9, d - 2);
  }],
  ['Kitchen with island', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12.4, Math.max(9.4, w * 0.44));
    if (w < 19.6 || d < 20.4) return false;
    back(s); s.kitchenBack(6.7, w - 5, [9.2, Math.min(w - 4.8, 17)]); s.bedroom(0, b, v, 'L');
    s.living(b, w, d - 8.8, d - 0.6, 'R'); s.desk(w - 2.4, 5, w - 0.4, 9.4, 'L'); s.dining(w - 5, v - 1, [0, 0, w, Math.max(v, d - 9)], w > 24 ? 4 : 2); s.plant(b + 0.7, d - 2);
  }],
  ['Work corner', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12.4, Math.max(9.4, w * 0.44));
    back(s); s.kitchenRight(4.6, Math.min(13, v)); s.bedroom(0, b, v, 'L');
    s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L'); s.may([b + 0.4, d - 5.6, b + 1.6, d - 1.6], (...r) => s.box('shelf', ...r, 4.3));
    s.dining(Math.min(w - 8, 14), v - 2, [0, 0, w, Math.max(v, d - 7.4)], w > 30 ? 6 : 4); s.closet(0.35, 8.5, 2.3, Math.min(12, v - 0.4)); s.plant(w - 1.8, d - 8.6);
  }],
];
/** Corner homes: the bedrooms take the front and the living room is lit from the side facade. */
const corner = long => s => {
  const { w, d } = s, v = d - Math.min(12.4, d - 12.4), half = Math.max(11.6, w * 0.48), b0 = w - 13.6, b1 = w - 5.2, k0 = Math.max(5, b0 - 10.6), area = [half, 6.2, w, v];
  s.clear.push([half - 3, v - 1.7, w, v]);                        // the way from the entry to both bedrooms
  s.bath(b0, b1, 6.1, 'front');
  s.bedroom(0, half, v, 'L'); s.bedroom(half, w, v, 'R');
  if (long) {
    s.kitchenBack(k0, b0 - 0.3); if (w > 33) s.living(0, k0 + 1, 0.6, v - 0.6, 'L');
    s.dining(b0 - 3, 9, [0, 5.4, b0 + 2.4, v], 6); s.living(0, k0 + 1, 0.6, v - 0.6, 'L');
  } else { s.kitchenBack(k0, b0 - 0.3, [k0 + 1.8, Math.min(k0 + 7.8, b0 - 0.6)]); s.living(0, k0 + 1, 3.4, v - 0.4, 'L'); s.dining(w - 5, 10, area, 4); }
};
const TWO = [
  ['Bedrooms on both sides', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12, Math.max(8.8, (w - 9) / 2 - 0.3));
    back(s);
    s.kitchenRight(4.6, Math.min(13, v - 0.3)); s.bedroom(0, b, v, 'L'); s.bedroom(w - b, w, v, 'R');
    s.living(b, w - b, d - 8.8, d - 0.6, 'R'); s.dining(w * 0.55, v - 3.4, [0, 0, w, Math.max(v, d - 9)], w > 30 ? 6 : 4);
  }],
  ['Bedrooms side by side', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12, Math.max(8.8, (w - 9.6) / 2));
    back(s);
    s.kitchenRight(4.6, Math.min(13.4, d - 9.4)); s.bedroom(0, b, v, 'L'); s.bedroom(b, 2 * b, v, 'L');
    s.living(2 * b, w, d - 8.8, d - 0.6, 'R'); s.dining(w * 0.6, v - 3.4, [0, 0, w, Math.max(v, d - 9)], w > 30 ? 6 : 4); s.plant(2 * b + 0.7, d - 2);
  }],
  ['Kitchen with island', s => {
    const { w, d } = s, v = d - room(d), b = Math.min(12, Math.max(8.8, (w - 9) / 2 - 0.3));
    if (d < 20.4) return false;
    back(s); s.kitchenBack(6.7, w - 5, [9.4, Math.min(w - 7, 18)]); s.bedroom(0, b, v, 'L'); s.bedroom(w - b, w, v, 'R');
    s.living(b, w - b, d - 8.8, d - 0.6, 'L'); s.dining(w - 5.5, v - 4, [0, 0, w, Math.max(v, d - 9)], 4); s.closet(w - 2.2, 4.8, w - 0.35, Math.min(9, v - 3));
  }],
];
const TWO_CORNER = [['Living room at the corner', corner(false)], ['Long dining table', corner(true)]];
/** Homes with three or four bedrooms. One bathroom up to three bedrooms, two for four. */
const large = n => {
  const size = s => Math.min(12, Math.max(8.8, (s.w - 10.6) / n)), baths = s => { if (n < 4) return back(s); s.bath(0, 6, 8, 'front'); s.bath(6, 12, 8, 'front'); };
  return [
    ['Living room in the middle', s => {
      const { w, d } = s, v = d - room(d), b = size(s), left = 2, right = n - left;
      baths(s); s.kitchenRight(4.6, Math.min(13, v - 0.3));
      for (let i = 0; i < left; i++) s.bedroom(i * b, (i + 1) * b, v, 'L');
      for (let i = 0; i < right; i++) s.bedroom(w - (i + 1) * b, w - i * b, v, 'R');
      s.living(left * b, w - right * b, d - 8.8, d - 0.6, 'R'); s.dining(w * 0.6, 5.4, [0, 0, w, Math.max(v, d - 9)], 6);
    }],
    ['Living room at the end', s => {
      const { w, d } = s, v = d - room(d), b = size(s);
      baths(s); s.kitchenRight(4.6, Math.min(13.4, d - 9.4));
      for (let i = 0; i < n; i++) s.bedroom(i * b, (i + 1) * b, v, 'L');
      s.living(n * b, w, d - 8.8, d - 0.6, 'R'); s.dining(w * 0.55, 5.4, [0, 0, w, Math.max(v, d - 9)], 6); s.plant(n * b + 0.7, d - 2);
    }],
    ['Kitchen with island', s => {
      const { w, d } = s, v = d - room(d), b = size(s), k = n < 4 ? 9 : 12.6;
      if (n > 3 && d < 20.4) return false;
      baths(s); s.kitchenBack(k, w - 11, [k + 2.4, Math.min(w - 13, k + 11.4)]);
      for (let i = 0; i < n - 1; i++) s.bedroom(i * b, (i + 1) * b, v, 'L');
      s.bedroom(w - b, w, v, 'R');
      s.living((n - 1) * b, w - b, d - 8.8, d - 0.6, 'L'); s.dining(w - 6, v - 4, [0, 0, w, Math.max(v, d - 9)], 6); s.closet(w - 10.4, 0.35, w - 5, 2.2);
    }],
  ];
};
const THREE = large(3), FOUR = large(4);

/** Wide homes with little depth: every room lines up along the windows. */
const WIDE_STUDIO = [
  ['Bed by the window', STUDIO[0][1]],
  ['Bed behind a bookcase', s => {
    const { w, d } = s;
    s.bath(0, 6, 8, 'side'); s.kitchenBack(9.6, w - 5.4); s.bed(0.3, d - 6.4);
    s.box('shelf', 8.6, d - 5.6, 9.6, d - 0.4, 4.4); s.take(8.6, d - 5.6, 9.6, d);
    s.living(w - 11, w, d - 8, d - 0.4, 'R'); s.dining(13, d - 4, undefined, 2); s.plant(10, d - 2);
  }],
];
const wideOne = work => s => {
  const { w, d } = s, b = 12;
  s.wallV(b, 0, d, d - 5.6); s.closet(0.35, 0.3, b - 0.5, 2.2); s.bed(0.3, 4.6);
  s.bath(b, b + 6, 8, 'side'); s.kitchenBack(b + 8.8, w - 5.4);
  s.clear.push([b, 8.2, b + 9, 11.2], [b + 6, 2.5, b + 9, 11.2]);  // the way from the entry to the bedroom
  if (work) { s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L'); s.living(b + 5, w - 8, d - 7.4, d - 0.2, 'L'); s.dining(w - 7, d - 4, undefined, 2); }
  else { s.living(w - 13, w, d - 8, d - 0.4, 'R'); s.dining(b + 13, d - 4, undefined, 4); }
  s.plant(b + 0.7, d - 2);
};
/** Two to four bedrooms in a shallow home: a hall along the corridor, the bedrooms and bathrooms on the windows. */
const wideLarge = (n, work) => s => {
  const { w, d } = s, v = 4.4, baths = n > 3 ? 2 : 1, wet = 6.4, b = Math.min(12, (w - 15 - baths * wet) / n), end = n * b + baths * wet;
  for (let i = 0; i < n; i++) s.bedroom(i * b, (i + 1) * b, v, 'L');
  for (let i = 0; i < baths; i++) {
    const u0 = n * b + i * wet, u1 = u0 + wet;
    s.wallU(v, u0, u1, u1 - GAP - 0.3); s.wallV(u1, v, d);
    s.box('tile', u0, v, u1, d, 0.06); s.box('white', u0 + 0.4, d - 3, u1 - 0.4, d - 0.4, 0.35, 1); s.box('white', u0 + 0.4, d - 3, u1 - 0.4, d - 0.4, 1);
    s.box('white', u0 + 0.4, d - 5.6, u0 + 2.4, d - 4, 1.4); s.box('wood', u0 + 0.4, d - 9, u0 + 2.2, d - 6.4, 2.6);
  }
  s.clear.push([0, 0.3, end + 3, 3.6]); s.kitchenBack(end + 3.4, w - 5.2);
  if (work) { s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L'); s.dining(end + 6, d - 4.4, undefined, 4); }
  else { s.living(Math.max(end, w - 13), w, d - 8, d - 0.4, 'R'); s.dining(end + 4, d - 4, undefined, 4); }
};
const WIDE = Object.fromEntries([2, 3, 4].map(n => ['b' + n, [['Bedrooms in a row', wideLarge(n, false)], ['Work corner', wideLarge(n, true)]]]));
const WIDE_ONE = [['Bedroom at the end', wideOne(false)], ['Work corner', wideOne(true)]];

const pair = (s, u, v) => {                                          // two desks facing each other, two seats a side
  s.may([u, v - 1, u + 6, v + 5.8], () => {
    s.box('white', u, v, u + 6, v + 4.8, 0.18, 2.3); s.box('metal', u + 0.4, v + 2.2, u + 5.6, v + 2.6, 2.3);
    for (const a of [u + 0.7, u + 3.7]) {
      s.box('dark', a, v + 1.6, a + 1.6, v + 1.75, 1.1, 2.5); s.box('dark', a, v + 3.05, a + 1.6, v + 3.2, 1.1, 2.5);
      s.put(chair(a, v - 1, [0, -1]), chair(a, v + 4.4, [0, 1]));
    }
  });
};
const meeting = (s, u0, u1, depth) => {
  s.box('wood', u0 + 2.4, depth / 2 - 1.5, u1 - 2.4, depth / 2 + 1.5, 0.18, 2.3); s.box('dark', u0 + 3.6, depth / 2 - 0.3, u1 - 3.6, depth / 2 + 0.3, 2.3); s.take(u0 + 2.4, depth / 2 - 2.6, u1 - 2.4, depth / 2 + 2.6);
  for (let u = u0 + 3; u < u1 - 3.2; u += 2.6) s.put(chair(u, depth / 2 - 2.6, [0, -1]), chair(u, depth / 2 + 1.2, [0, 1]));
};
const OFFICE = [
  ['Open plan', s => {
    const { w, d } = s, m = Math.min(13, w - 6);
    s.wallU(9, 0, m, m - 3.3); s.wallV(m, 0, 9); meeting(s, 0, m, 9);
    if (w > 20) s.may([m + 0.8, 0.3, w - 5, 2.4], (...r) => { s.box('cabinet', ...r, 2.9); s.box('white', r[0] - 0.1, r[1], r[2] + 0.1, r[3] + 0.1, 0.18, 2.9); });
    for (let u = 2.4; u + 6.6 < w; u += 10.5) for (let v = 13; v + 6 < d; v += 9.6) pair(s, u, v);
    s.plant(w - 1.8, d - 2);
  }],
  ['Private rooms', s => {
    const { w, d } = s, n = Math.floor(w / 9.6);
    if (n < 2) return false;
    const r = w / n, v = d - 9.6;
    for (let i = 0; i < n; i++) {
      s.wallU(v, i * r, (i + 1) * r, (i + 1) * r - 3.4); if (i) s.wallV(i * r, v, d);
      const c = i * r + r / 2;
      s.may([c - 2.6, d - 6.6, c + 2.6, d - 1.4], () => { s.put(legs(c - 2.6, d - 4.6, c + 2.6, d - 2.4), chair(c - 0.7, d - 2.7, [0, 1]), chair(c - 2, d - 5.7, [0, -1]), chair(c + 0.6, d - 5.7, [0, -1])); s.box('dark', c - 0.8, d - 3.3, c + 0.8, d - 3.15, 1.1, 2.5); });
    }
    for (let u = 1; u + 9 < w - 4.6; u += 14) s.may([u, 1.4, u + 8.6, 7.6], () => { s.put(legs(u, 2.8, u + 8.6, 6.2)); for (let k = 0; k < 3; k++) s.put(chair(u + 0.6 + k * 3, 1.7, [0, -1]), chair(u + 0.6 + k * 3, 5.9, [0, 1])); });
    s.plant(w - 6.6, 1);
  }],
];
const SHOP = [
  ['Store', s => {
    const { w, d } = s;
    s.box('shelf', 0.3, 1, 1.8, d - 2, 4.3); s.take(0, 1, 1.9, d - 2);
    s.may([w - 6.8, 5, w - 4.8, Math.min(12, d - 4)], (...r) => { s.box('white', ...r, 3.2); s.box('dark', r[0] + 0.5, 6, r[2] - 0.5, 7, 0.8, 3.2); });
    for (let u = 4.6; u + 4 < w - 7.4; u += 8) for (let v = 4; v + 3 < d - 2; v += 7) s.may([u, v, u + 4, v + 3], () => { s.box('wood', u, v, u + 4, v + 3, 2.5); s.box('accent', u + 0.5, v + 0.5, u + 1.8, v + 2.4, 0.5, 2.51); s.box('fabric', u + 2.2, v + 0.5, u + 3.5, v + 2.4, 0.4, 2.51); });
    for (let v = 15; v + 4 < d; v += 5) s.may([w - 2, v, w - 0.4, v + 4], (...r) => s.box('shelf', ...r, 4.3));
  }],
  ['Cafe', s => {
    const { w, d } = s, end = Math.max(8, Math.min(w - 5.4, 24));
    s.box('cabinet', 0.4, 0.3, end, 2.2, 4.2); s.take(0, 0, end, 2.2);
    s.box('wood', 2.6, 5, end, 7.2, 3.3); s.box('white', 2.5, 4.9, end + 0.1, 7.3, 0.15, 3.31); s.take(2.5, 4.9, end + 0.1, 8.7);
    for (let u = 3.2; u + 1.4 < end; u += 2.5) s.put(stool(u, 7.4));
    for (let u = 3.4; u + 2.8 < w; u += 7) for (let v = 12.4; v + 2.8 < d; v += 6.6) s.may([u - 2.7, v - 2.7, u + 2.7, v + 2.7], () => {
      s.box('wood', u - 1.4, v - 1.4, u + 1.4, v + 1.4, 0.16, 2.3); s.box('dark', u - 0.12, v - 0.12, u + 0.12, v + 0.12, 2.3); s.box('dark', u - 0.8, v - 0.8, u + 0.8, v + 0.8, 0.08);
      s.put(chair(u - 2.6, v - 0.7, [-1, 0]), chair(u + 1.2, v - 0.7, [1, 0]), chair(u - 0.7, v - 2.6, [0, -1]), chair(u - 0.7, v + 1.2, [0, 1]));
    });
    s.plant(w - 1.8, d - 2);
  }],
];

/** Main part of an L-shaped home when every bedroom is in the wing. */
const LIVING = [
  ['Open living room', s => {
    const { w, d } = s;
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6)); s.living(0, w, d - 8.8, d - 0.6, 'L'); s.dining(w / 2, 12, undefined, w > 20 ? 6 : 4); s.plant(w - 1.8, d - 2);
  }],
  ['Living room with a desk', s => {
    const { w, d } = s;
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6)); s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L'); s.living(0, w - 5, d - 8.8, d - 0.6, 'L'); s.dining(w / 2, 12, undefined, 4);
  }],
];
/** The other part of an L: bedrooms on the windows and a hall that opens to the main part, or more desks or shelves. */
export function wingLayout(unit) {
  const { wing, type } = unit, [w, d] = unitSize(wing), s = sheet(w, d);
  s.clear.push([wing.at - 0.4, 0, wing.at + 3.2, 6]); s.doors.push([wing.at + 1.4, 0.6]);
  if (type === 'of') for (let u = 2.4; u + 6.6 < w; u += 10.5) for (let v = 8; v + 6 < d; v += 9.6) pair(s, u, v);
  else if (type === 'sh') for (let u = 3; u + 4 < w; u += 8) for (let v = 7; v + 3 < d - 2; v += 7) s.may([u, v, u + 4, v + 3], (...r) => { s.box('wood', ...r, 2.5); s.box('accent', u + 0.5, v + 0.5, u + 1.8, v + 2.4, 0.5, 2.51); });
  else {
    const n = split(unit, type).wing, v = d - room(d), b = Math.min(13, w / n);
    for (let i = 0; i < n; i++) s.bedroom(i * b, (i + 1) * b, v, 'L');
    if (BEDS[type] > 3) s.bath(0, 6, 8, 'side'); else if (v > 11) { s.closet(0.35, 0.3, 7, 2.2); s.living(0, w * 0.6, 2.6, v - 0.8, 'L'); } else { s.closet(0.35, 0.3, 7, 2.2); s.desk(0.4, 3.6, 2.4, 8, 'R'); }
    if (w - n * b > 8) { s.living(n * b, w, d - 8.8, d - 0.6, 'R'); s.plant(n * b + 0.7, d - 2); }
  }
  return { boxes: s.boxes, walls: s.walls, doors: s.doors };
}

const PLANS = { st: STUDIO, b1: ONE, b2: TWO, b3: THREE, b4: FOUR, living: LIVING, of: OFFICE, sh: SHOP };
const known = new Map();
/** Every interior layout that fits a unit: [{ name, boxes, walls, doors }]. The first one is the default. */
export function layouts(unit) {
  if (unit.wing) { const { wing, ...main } = unit, beds = BEDS[unit.type] ? split(unit, unit.type).main : null; return layouts({ ...main, type: beds === null ? unit.type : beds ? 'b' + beds : 'living' }); }
  const [w, d] = unitSize(unit), lit = unit.corner && unit.floor > 1, key = [unit.type, w.toFixed(2), d.toFixed(2), lit, !!unit.extra].join();
  if (known.has(key)) return known.get(key);
  let list = unit.type === 'b2' && lit && d > 22 && w > 26.5 ? [...TWO_CORNER, ...TWO] : PLANS[unit.type];
  if (d < SHALLOW && w > 24 && unit.type === 'st') list = WIDE_STUDIO;
  if (d < SHALLOW && w > 30 && unit.type === 'b1') list = WIDE_ONE;
  if (d < SHALLOW && WIDE[unit.type]) list = WIDE[unit.type];
  if (unit.extra && unit.type === 'b2') list = TWO_CORNER;           // the side room opens where the other layouts have a bathroom
  const out = list.flatMap(([name, draw]) => { const s = sheet(w, d); return draw(s) === false ? [] : [{ name, boxes: s.boxes, walls: s.walls, doors: s.doors, solid: s.solid }]; });
  if (known.size > 400) known.clear();
  known.set(key, out);
  return out;
}

/** Converts a local rectangle to building coordinates. */
export function toBuilding(unit, u0, v0, u1, v1) {
  if (unit.flip) { const [w] = unitSize(unit); [u0, u1] = [w - u1, w - u0]; }
  switch (unit.side) {
    case 'N': return [unit.x0 + u0, unit.y0 + v0, unit.x0 + u1, unit.y0 + v1];
    case 'S': return [unit.x0 + u0, unit.y1 - v1, unit.x0 + u1, unit.y1 - v0];
    case 'E': return [unit.x0 + v0, unit.y0 + u0, unit.x0 + v1, unit.y0 + u1];
    default: return [unit.x1 - v1, unit.y0 + u0, unit.x1 - v0, unit.y0 + u1];
  }
}
export function unitSize(unit) {
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0;
  return alongX(unit) ? [dx, dy] : [dy, dx];
}
