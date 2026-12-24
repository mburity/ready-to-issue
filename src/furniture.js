import { alongX, facade, split, BEDS, SHALLOW } from './layout.js';
import { stops, settle, meets, STEP } from './windows.js';
import { chair, legs, stool } from './fittings.js';

// Illustrative partitions and furniture for one unit.
// Local coordinates: u along the facade (0..w), v from the corridor (0) to the windows (d), z from the floor.
// The entry door is always near u = w; toBuilding mirrors units that need it on the other side.
const GAP = 2.8;                                     // width of a door inside the home

/** Draws one plan. front, side: where walls may meet the windows ahead and, in corner homes, on the left. Optional pieces go in only where they touch nothing and leave the doors clear. */
function sheet(w, d, front = null, side = null) {
  const boxes = [], walls = [], solid = [], doors = [], clear = [];
  let mirrored = false, steps = 0, entry = w - 2.8;              // entry: middle of the door to the corridor
  const M = ([u0, v0, u1, v1]) => (mirrored ? [w - u1, v0, w - u0, v1] : [u0, v0, u1, v1]);
  /** Draws a part of the plan with left and right swapped. */
  const mirror = draw => { mirrored = !mirrored; draw(); mirrored = !mirrored; };
  const keep = (...r) => { clear.push(M(r)); };       // stays free of furniture
  const enter = u => { entry = u; clear[0] = [u - 1.6, 0, u + 1.6, 3.6]; };
  enter(entry);
  const door = (u, v) => { doors.push([mirrored ? w - u : u, v]); };
  const hits = (a, b) => a[0] < b[2] - 0.01 && a[2] > b[0] + 0.01 && a[1] < b[3] - 0.01 && a[3] > b[1] + 0.01;
  const free = q => { const r = M(q); return r[0] > 0.24 && r[1] > 0.24 && r[2] < w - 0.24 && r[3] < d - 0.24 && ![...walls, ...solid, ...clear].some(o => hits(r, o)); };
  const box = (mat, u0, v0, u1, v1, h, z = 0) => { if (u1 - u0 > 0.05 && v1 - v0 > 0.03) { [u0, v0, u1, v1] = M([u0, v0, u1, v1]); boxes.push({ mat, u0, v0, u1, v1, z0: z, z1: z + h }); } };
  const put = (...sets) => { for (const [mat, u0, v0, u1, v1, z0, z1] of sets.flat()) box(mat, u0, v0, u1, v1, z1 - z0, z0); };
  const take = (...r) => { solid.push(M(r)); };
  /** Adds a piece if its footprint is free. */
  const may = (r, draw) => { if (!free(r)) return false; take(...r); draw(...r); return true; };

  /** Moves a wall that ends on the windows to a pier or a mullion between lo and hi. */
  const snap = (u, lo, hi) => (mirrored ? w - settle(front, w - u, w - hi, w - lo) : settle(front, u, lo, hi));
  const snapSide = (v, lo, hi) => (mirrored ? v : settle(side, v, lo, hi));
  const cut = (a, b, door, add) => {
    if (door === undefined) return add(a, b);
    if (door > a) add(a, door);
    if (door + GAP < b) add(door + GAP, b);
  };
  const wallU = (v, u0, u1, at) => {
    cut(u0, u1, at, (a, b) => walls.push(M([a, v - 0.16, b, v + 0.16])));
    if (at !== undefined) { keep(at, v - 2.4, at + GAP, v + 2.4); door(at + GAP / 2, v); }
  };
  const wallV = (u, v0, v1, at) => {
    const real = mirrored ? w - u : u;
    if (v1 > d - 0.01 && !meets(front, real)) {        // steps sideways to reach a pier or a mullion
      const to = settle(front, real, real - 9, real + 9), end = v1 - STEP;
      if (to !== real) { steps++; v1 = end; walls.push([Math.min(real, to) - 0.16, end - 0.16, Math.max(real, to) + 0.16, end + 0.16], [to - 0.16, end, to + 0.16, d]); }
    }
    cut(v0, v1, at, (a, b) => walls.push(M([u - 0.16, a, u + 0.16, b])));
    if (at !== undefined) { keep(u - 2.4, at, u + 2.4, at + GAP); door(u, at + GAP / 2); }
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
    take(w - 2.5, v0, w, v1); keep(w - 5.2, v0, w - 2.5, v1);
  };
  /** Kitchen along the corridor wall, with an island when there is room. */
  const kitchenBack = (u0, u1, island) => {
    box('metal', u0, 0.3, u0 + 2.6, 2.5, 4.3); box('cabinet', u0 + 2.64, 0.3, u1, 2.35, 2.8); box('white', u0 + 2.64, 0.28, u1, 2.45, 0.18, 2.8);
    box('dark', u1 - 2.4, 0.7, u1 - 0.6, 2, 0.06, 2.98); box('metal', u0 + 3.3, 0.8, Math.min(u0 + 4.9, u1 - 2.8), 1.9, 0.06, 2.98);
    take(u0, 0, u1, 2.5); keep(u0, 2.5, u1, 5.3);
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
    if (![0, 1.2].some(up => may([s0, a - up, s1, a - up + len], (...r) => sofaSeat(...r, side)))) return;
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
  return { w, d, boxes, walls, doors, solid, snap, snapSide, mirror, enter, keep, get entry() { return entry; }, get steps() { return steps; }, box, put, may, wallU, wallV, bath, bed, closet, kitchenRight, kitchenBack, living, dining, desk, plant, bedroom, sofaSeat, take, clear };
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
    const a = s.snap(9.4, 9, 12);
    back(s); s.kitchenRight(4.6, Math.min(12.8, d - 8.6));
    s.wallV(a, d - 8.6, d); s.wallU(d - 8.6, 0, a - 3.6);          // open on the last 3.6 feet
    s.keep(a - 3.4, d - 11, a, d - 6.6); s.bed(0.3, d - 6.4);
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
/*
 * Homes with bedrooms. One rule for all: a living room at least 11 feet wide that runs from the corridor to the windows,
 * bedrooms that open straight onto it, and bathrooms and storage in the space behind the bedrooms, where there is no daylight.
 */
const LIVE = 11, BATH = 6.1, PASS = 3.4;             // narrowest living room, depth of a wide bathroom, width of a passage
/** Ohio Building Code, chapter 12: a room without windows may use artificial light, but it needs 7 feet each way and 70 SF. Sizes are to the middle of the walls. */
const roomy = (a, b) => Math.min(a, b) >= 7.4 && (a - 0.4) * (b - 0.4) >= 70;
/** One bedroom on the left with something behind it: 'bath', 'kitchen' or nothing. Opens onto the living room at u = b. */
const suite = (s, b, behind) => {
  const { d } = s, v = behind === 'kitchen' ? s.snapSide(Math.max(8.4, d - 14), 8.4, d - 11) : s.snapSide(BATH, BATH - 0.1, 8.8), deep = d - v > 17.5;
  if (behind === 'bath') s.bath(0, b, v, 'side'); else s.kitchenBack(0.4, b - 0.4);
  if (behind === 'kitchen') s.wallU(v, 0, b);
  s.wallV(b, v, d, v + 0.6);
  s.closet(0.35, v + 0.3, b - 2.7, v + 2.3); s.bed(0.3, d - 6.4);
  if (deep) s.desk(0.4, v + 4.4, 2.4, v + 8.8, 'R');
  s.may([b - 1.8, d - 6, b - 0.3, d - 2.2], (...q) => { s.box('wood', ...q, 2.7); });
};
/** Two bedrooms on the left. The bathroom sits behind the second one, and a hall serves all three doors. office: the back of the first, large bedroom becomes a home office without windows. */
const pairOfBeds = (s, [b, e], office = false) => {
  const { d } = s, v = office ? s.snapSide(Math.min(12, d - 11.6), 7.4 + PASS, d - 10.6) : Math.min(12, Math.max(BATH + PASS, d - 16)), p = v - PASS;
  if (office && !roomy(b, p)) return false;
  if (office) {
    const h = b - 3.6;                                 // the hall goes on to two facing doors, with storage at its end
    s.wallV(b, 0, p); s.wallV(b, v, d); s.wallU(p, 0, b, b - GAP - 0.4); s.wallU(v, 0, b, b - GAP - 0.4); s.wallV(h, p, v);
    s.box('cabinet', 0.3, p + 0.25, h - 0.25, v - 0.25, 4.4); s.take(0, p, h, v); s.keep(h, p, b, v);
    s.desk(0.4, 0.8, 2.4, 5.4, 'R'); s.may([4.4, 0.3, b - 0.5, 1.5], (...q) => s.box('shelf', ...q, 4.4));
    s.closet(0.35, v + 0.3, b - GAP - 0.8, v + 2.3);
  } else { s.wallV(b, 0, d, p + 0.3); s.closet(0.35, 0.3, b - 0.4, 2.3); s.desk(0.4, 5, 2.4, 9.4, 'R'); }
  s.bed(0.3, d - 6.4);
  s.may([b - 1.8, d - 6, b - 0.3, d - 2.2], (...q) => { s.box('wood', ...q, 2.7); });
  s.bath(b, e, p, 'front');
  s.wallU(v, b, e, e - GAP - 0.5); s.wallV(e, v, d);
  s.closet(b + 0.35, v + 0.3, e - GAP - 0.9, v + 2.3); s.bed(b + 0.3, d - 6.4);
  s.keep(b, p, e + 3, v);
};
/** The living room between u0 and u1: dining behind, sofas by the windows. */
const greatRoom = (s, u0, u1, side, desk) => {
  const { d } = s, W = u1 - u0;
  s.living(u0, u1, d - 9, d - 0.6, side);
  s.dining((u0 + u1) / 2 + (W > 14 ? -1 : 0), d - 13.4, [u0, 3, u1, d - 9], W > 13.5 ? 6 : 4);
  if (desk) s.may([u1 - 3.6, d - 15, u1 - 0.4, d - 10], () => s.desk(u1 - 2.4, d - 14.6, u1 - 0.4, d - 10.4, 'L'));
  s.plant(side === 'R' ? u0 + 0.7 : u1 - 1.8, d - 2);
};
const width = (s, n, most = 12) => Math.min(most, (s.w - LIVE) / n);      // bedrooms take what the living room can spare
/** Right-hand walls of n bedrooms side by side from the left, about b wide each, on piers or mullions. all: bedrooms in the home. */
const edges = (s, n, b, all = n) => {
  const more = Math.max(0.8, Math.min(2.6, (s.w - LIVE) / all - b)), out = [];
  for (let i = 0, at = 0; i < n; i++) { at = s.snap(at + b, at + Math.max(8.6, b - 2.6), at + b + more); out.push(at); }
  return out;
};
/** The same from the right-hand wall, measured there. */
const rightEdges = (s, ...rest) => { let out; s.mirror(() => { out = edges(s, ...rest); }); return out; };
const largeBedroom = side => s => {
  const { w, d } = s, [b] = edges(s, 1, width(s, 1));
  if (width(s, 1) < 8.6) return false;
  suite(s, b, 'bath'); if (w - b > 14) s.kitchenBack(b + 0.5, w - 5.2, side === 'R' ? [b + 2.4, Math.min(w - 5, b + 9)] : undefined); else s.kitchenRight(4.6, Math.min(13, d - 9.6));
  greatRoom(s, b, w, side);
};
const ONE = [
  ['Dining nook behind the bedroom', s => {
    const { w, d } = s, [b] = edges(s, 1, width(s, 1)), q = s.snapSide(BATH, BATH - 0.1, 8.4), v = s.snapSide(d - 12.8, d - 14, d - 11);
    if (b < 8.6 || v - q < 5.6 || w > 27) return false;
    s.bath(0, b, q, 'side'); s.bedroom(0, b, v, 'L'); s.kitchenRight(4.6, Math.min(13, v));
    s.dining(b / 2 + 1, q + 3.4, [0, q, w - 2.5, v], 4); s.living(b, w, d - 8.8, d - 0.6, 'R'); s.plant(b + 0.7, d - 2);
  }],
  ['Large bedroom', largeBedroom('R')],
  ['Sofa by the bedroom wall', largeBedroom('L')],
  ['Kitchen behind the bedroom', s => {
    const { w, d } = s, [b] = edges(s, 1, width(s, 1));
    if (w < 26 || d < 25) return false;
    suite(s, b, 'kitchen'); s.bath(w - 11.8, w - 5.8, 8, 'front'); s.keep(b, 0, b + 2.8, 9);
    greatRoom(s, b, w, 'R', true);
  }],
  // Narrow homes: the windows go to the living room, and the bedroom borrows light through a glass wall.
  ['Bedroom behind a glass wall', s => {
    const { w, d } = s, v0 = 8.4, v1 = v0 + 10.4, b = w - 5.6;
    if (w > 22 || d < 23 + 8.4) return false;
    s.bath(0, 6, 8, 'side'); s.wallV(b, v0, v1, v0 + 0.5); s.wallU(v0, 6, b); s.box('glass', 0.25, v1 - 0.05, b - 0.18, v1 + 0.05, 4.3); s.take(0, v1 - 0.1, b, v1 + 0.1);
    s.bed(0.3, v1 - 6.2); s.closet(0.35, v0 + 0.3, b - 2.8, v0 + 2.3);
    s.kitchenRight(v1 + 0.6, Math.min(v1 + 8, d - 5)); s.living(0, w - 3, d - 9, d - 0.6, 'L'); s.dining(w / 2, v1 + 3.4, [0, v1, w - 2.6, d], 4);
  }],
  ['Bedroom and living room side by side', s => {      // when nothing else fits
    const { w, d } = s, v = d - room(d), b = s.snap(Math.max(8.8, w * 0.46), 8.4, w - 8.4);
    if (width(s, 1) >= 8.6) return false;
    back(s); s.kitchenRight(4.6, Math.min(13, v)); s.bedroom(0, b, v, 'L');
    s.living(b, w, d - 8.8, d - 0.6, 'R'); s.dining(w / 2 - 1, v - 3, [0, 0, w, Math.max(v, d - 9)], 4);
  }],
  ['Bedroom by the entry side', s => {
    const { w, d } = s, v = d - room(d), b = s.snap(w - Math.max(8.8, w * 0.46), 8.4, w - 8.4);
    if (width(s, 1) >= 8.6) return false;
    back(s); s.kitchenRight(4.6, Math.min(13, v - 3.4)); s.bedroom(b, w, v, 'R'); s.keep(b - 3, v - 3, w, v);
    s.living(0, b, d - 8.8, d - 0.6, 'L'); s.dining(w / 2 - 1, v - 6, [0, 0, w, Math.max(v, d - 9)], 4);
  }],
];
const TWO = [
  ['Bedrooms apart', s => {
    const { w } = s, n = width(s, 2, 11.5);
    if (n < 8.7) return false;
    const [b] = edges(s, 1, n, 2), [k] = rightEdges(s, 1, n, 2);
    s.enter((b + w - k) / 2); suite(s, b, 'bath'); s.mirror(() => suite(s, k, 'kitchen')); greatRoom(s, b, w - k, 'L');
  }],
  ['Bedrooms together', s => {
    const { w, d } = s, n = width(s, 2, 11.5);
    if (n < 8.7) return false;
    const beds = edges(s, 2, n), [, e] = beds;
    pairOfBeds(s, beds); if (w - e > 14.5) s.kitchenBack(e + 0.5, w - 5.2); else s.kitchenRight(4.6, Math.min(12.4, d - 9.6));
    greatRoom(s, e, w, 'R');
  }],
];
/** Corner homes: the bedrooms take the front and the living room is lit from the side facade. */
const corner = long => s => {
  const { w, d } = s, v = s.snapSide(d - Math.min(12.4, d - 12.4), d - 13.6, d - 10.6), half = s.snap(Math.max(11.6, w * 0.48), 11, w - 11), b0 = w - 13.6, b1 = w - 5.2, k0 = Math.max(5, b0 - 10.6), area = [half, 6.2, w, v];
  s.keep(half - 3, v - 1.7, w, v);                        // the way from the entry to both bedrooms
  s.bath(b0, b1, 6.1, 'front');
  s.bedroom(0, half, v, 'L'); s.bedroom(half, w, v, 'R');
  if (long) {
    s.kitchenBack(k0, b0 - 0.3); if (w > 33) s.living(0, k0 + 1, 0.6, v - 0.6, 'L');
    s.dining(b0 - 3, 9, [0, 5.4, b0 + 2.4, v], 6); s.living(0, k0 + 1, 0.6, v - 0.6, 'L');
  } else { s.kitchenBack(k0, b0 - 0.3, [k0 + 1.8, Math.min(k0 + 7.8, b0 - 0.6)]); s.living(0, k0 + 1, 3.4, v - 0.4, 'L'); s.dining(w - 5, 10, area, 4); }
};
/** Corner homes: the living room takes the corner, with windows on two sides, and opens to the kitchen. */
const cornerLiving = n => s => {
  const { w, d } = s, v = s.snapSide(Math.max(11.6, d - 13), 11.4, d - 10.6), n0 = width(s, n, 11), b0 = w - 13.6;
  if (n0 < 8.7) return false;
  const walls = [w, ...rightEdges(s, n, n0).map(x => w - x)], g = walls[n];
  s.bath(b0, b0 + 8.4, BATH, 'side'); s.keep(b0 + 8.4, 0, w, v);
  for (let i = 0; i < n; i++) s.bedroom(walls[i + 1], walls[i], v, i ? 'L' : 'R');
  s.keep(g, v - 3, w, v);
  s.kitchenBack(Math.max(5, b0 - 11), b0 - 0.3); s.living(0, g, d - 9.4, d - 0.6, 'R'); s.dining(g / 2, v - 3, [0, 3, b0 - 1, d - 9], 6);
};
const CORNER = [['Living room at the corner', cornerLiving(2)]];
const TWO_CORNER = [['Living room on the side street', corner(false)], ['Long dining table', corner(true)]];
/**
 * Bedrooms side by side with their back walls in one line, and the living room at the end of the home, from the corridor to the windows.
 * The bathrooms open onto the hall behind the bedrooms. office: the kitchen joins the living room and leaves its place to a home office without windows.
 */
const AT_END = 'Living room at the end';
const atTheEnd = (n, office) => s => {
  const { w, d } = s, size = width(s, n, 11.5), v = Math.max(BATH + PASS, Math.min(13, d - 12.4)), p = v - PASS;
  if (size < 8.7 || d - v < 10.6 ) return false;
  const walls = [w, ...rightEdges(s, n, size).map(x => w - x)], g = walls[n], deep = Math.min(p, 8), one = g + 8.4, two = n > 3;
  const baths = two ? [[g, one], office ? [one, one + 8.4] : [w - 8.4, w]] : [[g, one]], from = office && two ? one + 8.4 : one, end = two && !office ? w - 8.4 : w, o = Math.max(from + 4.6, w - 12);
  if (office && !roomy(w - o, p)) return false;
  s.enter(from + 2.3);
  for (const [a, b] of baths) { s.bath(a, b, deep, 'front'); if (b === w) s.wallV(a, 0, deep); }
  for (let i = 0; i < n; i++) s.bedroom(walls[i + 1], walls[i], v, i ? 'L' : 'R');
  s.keep(g - 3, v - 3, w, v);
  if (office) {
    s.wallV(o, 0, p); s.wallU(p, o, w, o + 0.5); s.desk(w - 2.4, 1, w - 0.4, 6, 'L'); s.may([o + 0.4, 0.3, w - 4, 1.5], (...q) => s.box('shelf', ...q, 4.4));
    s.closet(from + 4.4, 0.3, o - 0.4, 2.3);
    s.kitchenBack(0.4, Math.min(g - 0.6, 12));
  } else { const k = Math.max(from + 4.6, end - 13); s.kitchenBack(k, end - 0.4, v > 12.2 ? [k + 1.8, end - 2.4] : undefined); }
  s.living(0, g, d - 9, d - 0.6, 'L'); s.dining(g / 2, d - 13.4, [0, office ? 5 : 2, g, d - 9], g > 13.5 ? 6 : 4); s.plant(g - 1.8, d - 2);
  if (!office) s.desk(0.4, 1, 2.4, 6, 'R');
};
const threeAround = (side, office = false) => s => {
  const { w, d } = s, n = width(s, 3, 11.5);
  if (n < 8.7 || (office && d < 22)) return false;
  const beds = edges(s, 2, n, 3), [k] = rightEdges(s, 1, n, 3), g = beds[1];
  s.enter((g + w - k) / 2 + (w - k - g > 12 ? 1 : 0)); if (pairOfBeds(s, beds, office) === false) return false; s.mirror(() => suite(s, k, 'kitchen')); greatRoom(s, g, w - k, side);
};
const THREE = [
  [AT_END, atTheEnd(3, false)],
  ['Open kitchen and a home office', atTheEnd(3, true)],
  ['Large bedroom', threeAround('R')],
  ['Large bedroom split into bedroom and office', threeAround('R', true)],
  ['Large bedroom, sofa on the other wall', threeAround('L')],
  ['Large bedroom, kitchen with island', s => {
    const { w, d } = s, n = width(s, 3, 11);
    if (n < 8.7 || d < 20.4) return false;
    const beds = edges(s, 2, n, 3), [b] = rightEdges(s, 1, n, 3), g = beds[1], k = w - b;
    if (k - g < 14.4) return false;
    s.enter(k - 2.2); pairOfBeds(s, beds); s.kitchenBack(g + 0.5, k - 4.4, d > 23 ? [g + 3.6, k - 4.4] : undefined);
    s.mirror(() => { const v = d - 14; s.wallU(v, 0, b); s.wallV(b, 0, v, 0.6); s.wallV(b, v, d, v + 0.6); s.closet(0.35, 0.3, b - 2.8, 2.3); s.desk(0.4, v - 4.8, 2.4, v - 0.6, 'R'); s.closet(0.35, v + 0.3, b - 2.7, v + 2.3); s.bed(0.3, d - 6.4); });
    greatRoom(s, g, k, 'R');
  }],
];
const four = (side, office = false) => s => {
  const { w, d } = s, n = width(s, 4, 11.5);
  if (n < 8.7 || (office && d < 22)) return false;
  const left = edges(s, 2, n, 4), right = rightEdges(s, 2, n, 4), g = left[1], k = w - right[1];
  s.enter(k - 2.2); if (pairOfBeds(s, left, office) === false) return false;
  s.mirror(() => pairOfBeds(s, right)); s.kitchenBack(g + 0.5, k - 4.2, k - g > 17 && s.d > 24 ? [g + 3.8, k - 4.4] : undefined);
  greatRoom(s, g, k, side);
};
const FOUR = [
  [AT_END, atTheEnd(4, false)], ['Open kitchen and a home office', atTheEnd(4, true)],
  ['Two large bedrooms', four('R')], ['One large bedroom split into bedroom and office', four('R', true)], ['Two large bedrooms, sofa on the other wall', four('L')],
];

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
  const { w, d } = s, b = s.snap(12, 9.6, 14);
  s.wallV(b, 0, d, d - 5.6); s.closet(0.35, 0.3, b - 0.5, 2.2); s.bed(0.3, 4.6);
  s.bath(b, b + 6, 8, 'side'); s.kitchenBack(b + 8.8, w - 5.4);
  s.keep(b, 8.2, b + 9, 11.2); s.keep(b + 6, 2.5, b + 9, 11.2);  // the way from the entry to the bedroom
  if (work) { s.desk(w - 2.4, d - 6.6, w - 0.4, d - 1.4, 'L'); s.living(b + 5, w - 8, d - 7.4, d - 0.2, 'L'); s.dining(w - 7, d - 4, undefined, 2); }
  else { s.living(w - 13, w, d - 8, d - 0.4, 'R'); s.dining(b + 13, d - 4, undefined, 4); }
  s.plant(b + 0.7, d - 2);
};
/** Bathroom with a window, u0 to u1, and a lobby of depth v behind it. */
const frontBath = (s, u0, u1, v) => {
  const { d } = s;
  s.wallU(v, u0, u1, u1 - GAP - 0.3); s.wallV(u1, v, d);
  s.box('tile', u0, v, u1, d, 0.06); s.box('white', u0 + 0.4, d - 3.9, u1 - 0.4, d - 1.3, 1.35); s.box('water', u0 + 0.7, d - 3.6, u1 - 0.7, d - 1.6, 0.04, 1.35);
  s.box('white', u0 + 0.4, d - 6, u0 + 2.4, d - 4.4, 1.4); s.box('wood', u0 + 0.4, d - 9, u0 + 2.2, d - 6.8, 2.6);
  s.take(u0, v + 2.6, u1, d); s.keep(u0, 0, u1 + 3, v);
};
/** Bedrooms at the left end of a shallow home: one, or two with a passage behind the second; then a bathroom between them and the living room. */
const endOf = (s, n, size, bath) => {
  const { d } = s, v = 4.2, [b, e = b] = edges(s, n, size, 9), end = bath ? s.snap(e + 6.4, e + 6, e + 8.4) : e;
  s.wallV(b, 0, d, n > 1 || bath ? 0.7 : 3); s.closet(0.35, 0.3, b - 2.8, 2.3); s.bed(0.3, d - 6.4);
  if (n > 1) { s.wallU(v, b, e, e - GAP - 0.5); s.wallV(e, v, d); s.bed(b + 0.3, d - 6.4, 1, 4.6); s.closet(b + 0.35, v + 0.3, e - GAP - 0.9, v + 2.1); s.keep(b, 0, e + 2, v); }
  if (bath) frontBath(s, e, end, v);
  return end;
};
/** Shallow homes with two to four bedrooms, split between both ends. */
const wideLarge = (n, side) => s => {
  const { w, d } = s, left = Math.ceil(n / 2), right = n - left, b = Math.min(12, (w - 15 - (n > 3 ? 12.8 : 6.4)) / n);
  if (b < 9) return false;
  const a = endOf(s, left, b, true); let z; s.mirror(() => { z = w - endOf(s, right, b, n > 3); });
  s.enter(z - 3.4 - (right > 1 || n > 3 ? 2 : 0)); s.kitchenBack(a + 3.2, s.entry - 2.2);
  s.living(a, z, d - 8, d - 0.4, side); s.dining((a + z) / 2, d - 5, undefined, 4);
};
const WIDE = Object.fromEntries([2, 3, 4].map(n => ['b' + n, [['Bedrooms at both ends', wideLarge(n, 'L')], ['Sofa on the other wall', wideLarge(n, 'R')]]]));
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
    const r = w / n, v = d - 9.6, wall = i => (i % n ? s.snap(i * r, i * r - 1.6, i * r + 1.6) : i * r);
    for (let i = 0; i < n; i++) {
      s.wallU(v, wall(i), wall(i + 1), wall(i + 1) - 3.4); if (i) s.wallV(wall(i), v, d);
      const c = (wall(i) + wall(i + 1)) / 2;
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

const screen = (s, v) => { const { w } = s; s.may([w - 1.7, v + 0.2, w - 0.3, v + 4.8], (...r) => { s.box('wood', ...r, 2); s.box('dark', w - 0.5, v + 0.6, w - 0.36, v + 4.4, 2, 2.1); }); };
/** Hotel rooms, one drawing for each type. */
const GUEST = {
  si: ['Queen bed', s => {
    const { w, d } = s, shallow = d < 18, v = shallow ? d - 6.4 : Math.min(d - 6.4, 10.2);
    back(s); s.closet(w - 2.2, 4.4, w - 0.35, 7.6);
    if (shallow) { s.bed(w - 0.3, v, -1, 5); s.desk(6.6, 1, 8.6, 5, 'R'); s.desk(0.4, d - 5, 2.4, d - 1, 'R'); return; }
    s.bed(0.3, v); screen(s, v);
    if (d - v > 10.5) { s.may([0.5, d - 4.6, 3.1, d - 2], (...r) => { s.box('accent', ...r, 1.35); s.box('accent', r[0], r[1], r[0] + 0.7, r[3], 1.2, 1.36); }); s.may([3.8, d - 3.9, 5.2, d - 2.5], (...r) => s.box('wood', ...r, 1.6)); }
    s.desk(w - 2.4, d - 6, w - 0.4, d - 1.6, 'L'); s.plant(w - 1.6, d - 1.6);
  }],
  tw: ['Two beds', s => {
    const { w, d } = s, v = 9.9, size = d > 22.6 ? 4.6 : 3.3, step = size + (d > 22.6 ? 2 : 1.7);
    back(s); s.closet(w - 2.2, 4.4, w - 0.35, 7.6); s.bed(0.3, v, 1, size); s.bed(0.3, v + step, 1, size);
    screen(s, v + step / 2 - 0.4);
    s.desk(w - 2.4, d - 5.6, w - 0.4, d - 1.6, 'L');
  }],
  ma: ['King bed and sitting area', s => {
    const { w, d } = s, wide = w >= 19, v = wide ? d - 7.2 : 9.9, long = d - 16.6 > 7.4;
    s.bath(0, 8.6, 6.1, 'front');
    s.closet(w - 2.2, 4.4, w - 0.35, 9); s.bed(0.3, v, 1, 6.3);
    if (wide) { s.living(9.4, w, d - 8, d - 0.6, 'R'); if (d > 19) s.desk(0.4, d - 13.4, 2.4, d - 9.4, 'R'); s.plant(w - 1.7, d - 9.8); return; }
    screen(s, v + 0.6); s.living(0, Math.min(w, 15), long ? d - 8 : 16.6, d - 0.4, 'L'); s.desk(w - 2.4, d - 6, w - 0.4, d - 1.6, 'L');
  }],
  ap: ['Bedroom, living room and kitchenette', s => {
    const { w, d } = s, b = s.snap(Math.max(9.6, w * 0.45), 9.2, w - 10.6);
    suite(s, b, 'bath'); s.kitchenRight(4.6, 11); s.living(b, w, d - 8.4, d - 0.6, 'R'); s.dining((b + w) / 2, d - 11, [b, 4, w, d], 2); s.plant(b + 0.7, d - 2);
  }],
};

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
/** Where walls may meet the windows of a unit, in its own coordinates: ahead, and on the left in corner homes. */
function views(unit) {
  if (!unit.windows) return [null, null];
  const { floor, side, flip } = unit, { line, lo, hi } = facade(unit), x = alongX(unit), a = unit[lo], b = unit[hi];
  const local = (list, at) => list && list.map(([p, q, pier]) => [Math.min(at(p), at(q)), Math.max(at(p), at(q)), pier]);
  const front = local(stops(unit.windows(floor, side, line, (a + b) / 2)), flip ? p => b - p : p => p - a);
  if (!unit.corner) return [front, null];
  const near = { S: p => unit.y1 - p, N: p => p - unit.y0, E: p => p - unit.x0, W: p => unit.x1 - p }[side], middle = x ? (unit.y0 + unit.y1) / 2 : (unit.x0 + unit.x1) / 2;
  return [front, local(stops(unit.windows(floor, x ? (flip ? 'E' : 'W') : flip ? 'N' : 'S', flip ? b : a, middle)), near)];
}
/** The other part of an L: bedrooms on the windows and a hall that opens to the main part, or more desks or shelves. */
export function wingLayout(unit) {
  const { wing, type } = unit, [w, d] = unitSize(wing), s = sheet(w, d, ...views({ ...wing, windows: unit.windows, corner: true }));
  s.keep(wing.at - 0.4, 0, wing.at + 3.2, 6); s.doors.push([wing.at + 1.4, 0.6]);
  if (type === 'of') for (let u = 2.4; u + 6.6 < w; u += 10.5) for (let v = 8; v + 6 < d; v += 9.6) pair(s, u, v);
  else if (type === 'sh') for (let u = 3; u + 4 < w; u += 8) for (let v = 7; v + 3 < d - 2; v += 7) s.may([u, v, u + 4, v + 3], (...r) => { s.box('wood', ...r, 2.5); s.box('accent', u + 0.5, v + 0.5, u + 1.8, v + 2.4, 0.5, 2.51); });
  else {
    const n = split(unit, type).wing, v = d - room(d), b = Math.min(13, w / n), walls = [0];
    for (let i = 1; i <= n; i++) walls.push(i * b > w - 0.1 ? w : s.snap(i * b, Math.max(walls[i - 1] + 8.6, i * b - 2.6), Math.min(w - (n - i) * 8.6, i * b + 2.6)));
    for (let i = 0; i < n; i++) s.bedroom(walls[i], walls[i + 1], v, 'L');
    const end = walls[n];
    if (BEDS[type] > 3) s.bath(0, 6, 8, 'side'); else if (v > 11) { s.closet(0.35, 0.3, 7, 2.2); s.living(0, w * 0.6, 2.6, v - 0.8, 'L'); } else { s.closet(0.35, 0.3, 7, 2.2); s.desk(0.4, 3.6, 2.4, 8, 'R'); }
    if (w - end > 8) { s.living(end, w, d - 8.8, d - 0.6, 'R'); s.plant(end + 0.7, d - 2); }
  }
  return { boxes: s.boxes, walls: s.walls, doors: s.doors };
}

const PLANS = { st: STUDIO, b1: ONE, b2: TWO, b3: THREE, b4: FOUR, living: LIVING, of: OFFICE, sh: SHOP };
const known = new Map();
/** Every interior layout that fits a unit: [{ name, boxes, walls, doors }]. The first one is the default. */
export function layouts(unit) {
  if (unit.gate) { const [w] = unitSize(unit), { gate, ...open } = unit, list = layouts(open), near = list.filter(l => l.entry > w - 3); return near.length ? near : list; }      // the door in the side wall opens where the one to the corridor would
  if (unit.wing) { const { wing, ...main } = unit, beds = BEDS[unit.type] ? split(unit, unit.type).main : null; return layouts({ ...main, type: beds === null ? unit.type : beds ? 'b' + beds : 'living' }).filter(l => l.entry > unitSize(main)[0] - 3); }
  const [w, d] = unitSize(unit), lit = unit.corner && unit.floor > 1, [front, side] = views({ ...unit, corner: lit }), short = list => list?.map(q => q.map(x => (x === true || x === false ? +x : x.toFixed(1)))),
    key = JSON.stringify([unit.type, unit.room, w.toFixed(2), d.toFixed(2), lit, !!unit.extra, short(front?.filter(q => q[1] > 0 && q[0] < w)), short(side)]);
  if (known.has(key)) return known.get(key);
  let list = unit.type === 'ho' ? [GUEST[unit.room]] : PLANS[unit.type];
  if (lit && d > 22 && unit.type === 'b2') list = [...CORNER, ...list, ...(w < 34 ? TWO_CORNER : [])];
  if (d < SHALLOW && w > 24 && unit.type === 'st') list = WIDE_STUDIO;
  if (d < SHALLOW && w > 30 && unit.type === 'b1') list = WIDE_ONE;
  if (d < SHALLOW && WIDE[unit.type]) list = WIDE[unit.type];
  if (unit.extra && unit.type === 'b2') list = TWO_CORNER;           // the side room opens where the other layouts have a bathroom
  const out = list.flatMap(([name, draw]) => { const s = sheet(w, d, front, side); return draw(s) === false ? [] : [{ name, boxes: s.boxes, walls: s.walls, doors: s.doors, solid: s.solid, entry: s.entry, steps: s.steps }]; });
  const rank = l => l.steps - (l.name === AT_END);      // straight walls first; the plan with the living room at the end wins a near tie
  out.sort((a, b) => rank(a) - rank(b));
  if (known.size > 1500) known.clear();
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
