// Builds a study from a short description: rooms become walls, doors, stairs, elevators and furniture, floor blocks become facades,
// and runs of facade are filled with homes. Feet: x along the main street, y away from it. See "Add a building" in the README.
import { makeLayout, typicalFloors, strip, pair, needed, TYPES } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor, stool } from './fittings.js';
import { windowsOf, mark } from './windows.js';
import { massing, entrance } from './massing.js';
import { START_COST } from './costs.js';
import BEST from './best.js';
import { settled } from './settle.js';

const T = 1.3, H = 0.2;                              // thickness of a facade; half a wall
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const rectOf = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const areaOf = pts => Math.abs(sum(pts.map((p, i) => [p, pts[(i + 1) % pts.length]]), ([[x, y], [a, b]]) => x * b - a * y)) / 2;
const inside = (pts, x, y) => pts.reduce((on, [x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; return (y0 > y) !== (y1 > y) && x < x0 + (x1 - x0) * (y - y0) / (y1 - y0) ? !on : on; }, false);

/**
 * A room. The name says what goes in it: Stair, Elevator, Laundry, Storage, Gym, Bike room, Lobby, Lounge, Mail, Waste, Building services,
 * Administration, Indoor parking, Garage entrance, Ramp, shop, restaurant. at: [x0, y0, x1, y1], or a list of corners. doors: sides, 'N' for the middle or ['N', 40] for a door that starts at 40.
 * A room may also have `fit`, its own furniture in feet of the plan, and `bare: true` when its walls belong to the rooms around it.
 */
export const room = (name, at, ...doors) => ({ name, pts: Array.isArray(at[0]) ? at : [[at[0], at[1]], [at[2], at[1]], [at[2], at[3]], [at[0], at[3]]], doors: doors.map(d => (Array.isArray(d) ? d : [d])) });
const RETAIL = /shop|restaurant|market|^anchor|^food hall|^cinema/i, MALL = /^(mall|anchor|food hall|cinema)/i;     // MALL: rented as part of a shopping mall, not as a shop on the street
const kindOf = name => (/^stair/i.test(name) ? 'stair' : /^elevator/i.test(name) ? 'lift' : RETAIL.test(name) ? 'retail' : /lobby|concourse|hall$|bistro|^rooftop bar/i.test(name) ? 'lobby' : /courtyard|^atrium/i.test(name) ? 'court' : /^open to/i.test(name) ? 'void' : 'support');

const DOOR = 3, LIFT_DOOR = 4;
/** Openings in the walls of a room: [vertical?, line, start, end]. */
function gaps(r) {
  const [x0, y0, x1, y1] = rectOf(r.pts), line = { S: y0, N: y1, W: x0, E: x1 };
  if (kindOf(r.name) === 'lift') return lifts(r).gaps;
  return r.doors.map(([side, at, wide = DOOR]) => {
    const up = side === 'W' || side === 'E', [lo, hi] = up ? [y0, y1] : [x0, x1], start = at ?? (lo + hi - wide) / 2;
    return [up, line[side], start, start + wide];
  });
}
/** Elevator cars side by side, all with their doors on one side. */
function lifts(r) {
  const [x0, y0, x1, y1] = rectOf(r.pts), side = r.doors[0][0], up = side === 'W' || side === 'E', [lo, hi] = up ? [y0, y1] : [x0, x1], n = Math.max(1, Math.round((hi - lo) / 8)), w = (hi - lo) / n;
  const line = { S: y0, N: y1, W: x0, E: x1 }[side], at = (a, b, c, d) => (up ? [c, a, d, b] : [a, c, b, d]), [deep0, deep1] = up ? [x0, x1] : [y0, y1], cars = Array.from({ length: n }, (_, i) => lo + i * w);
  return {
    cars: cars.map(a => at(a + 0.6, a + w - 0.6, deep0 + 0.6, deep1 - 0.6)), doors: cars.map(a => at(a + (w - LIFT_DOOR) / 2, a + (w + LIFT_DOOR) / 2, line - 0.1, line + 0.1)),
    walls: cars.slice(1).map(a => at(a - H, a + H, deep0, deep1)), gaps: cars.map(a => [up, line, a + (w - LIFT_DOOR) / 2, a + (w + LIFT_DOOR) / 2]),
  };
}

/** One wall for every edge that rooms share, open at their doors. edge(vertical, line, at) tells where a facade already stands. */
function wallsOf(rooms, edge) {
  const lines = [], open = rooms.flatMap(gaps);
  for (const { name, pts, bare } of rooms) if (!bare && !['court', 'void'].includes(kindOf(name))) pts.forEach(([x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length], up = Math.abs(x1 - x0) < 0.01, at = up ? x0 : y0, [a, b] = (up ? [y0, y1] : [x0, x1]).sort((p, q) => p - q);
    if (edge(up, at, (a + b) / 2)) return;
    let l = lines.find(q => q.up === up && Math.abs(q.at - at) < 0.3);
    if (!l) lines.push(l = { up, at, runs: [] });
    l.runs.push([a - H, b + H]);
  });
  const out = [];
  for (const { up, at, runs } of lines) {
    const all = [], put = (a, b) => { if (b - a > 0.05) out.push(up ? [at - H, a, at + H, b] : [a, at - H, b, at + H]); };
    for (const [a, b] of runs.sort((p, q) => p[0] - q[0])) { const last = all.at(-1); if (last && a <= last[1] + 0.01) last[1] = Math.max(last[1], b); else all.push([a, b]); }
    for (const [a, b] of all) {
      let from = a;
      for (const [, , g0, g1] of open.filter(g => g[0] === up && Math.abs(g[1] - at) < 0.3 && g[3] > a && g[2] < b).sort((p, q) => p[2] - q[2])) { put(from, g0); from = Math.max(from, g1); }
      put(from, b);
    }
  }
  return out;
}

const PAINT = ['white', 'metal', 'dark', 'sofa', 'accent'];
const bench = (u, v, along) => { const at = (a, b, c, e) => (along ? [u + a, v + b, u + c, v + e] : [u + b, v + a, u + e, v + c]); return [['wood', ...at(0, 0, 6, 1.6), 1.3, 1.5], ['dark', ...at(0.5, 0.3, 0.8, 1.3), 0, 1.3], ['dark', ...at(5.2, 0.3, 5.5, 1.3), 0, 1.3]]; };
/** A green courtyard: a lawn inside a paved edge, trees, shrubs along two sides and benches on the paving. */
export function garden(w, d) {
  const edge = Math.min(4, w / 5, d / 5), [a, b, c, e] = [edge, edge, w - edge, d - edge], long = w >= d, out = [[['lawn', a, b, c, e, 0.04, 0.3]]];
  const n = Math.max(1, Math.round((long ? c - a : e - b) / 15)), rows = Math.max(1, Math.floor((long ? e - b : c - a) / 15));
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const p = (i + 0.5) / n, q = (j + 0.5) / rows, u = a + (c - a) * (long ? p : q), v = b + (e - b) * (long ? q : p), r = Math.min(3.6, (c - a) / 2.4, (e - b) / 2.4), h = 9 + 2.5 * ((i * 3 + j * 5) % 3);
    out.push([['trunk', u - 0.35, v - 0.35, u + 0.35, v + 0.35, 0.2, h * 0.5], ['tree', u - r, v - r, u + r, v + r, h * 0.35, h]]);
  }
  const shrubs = (from, to, f) => { for (let q = from; q + 2 <= to; q += 3.4) out.push([f(q)]); };
  if (long) for (const v of [b + 0.3, e - 2.1]) shrubs(a + 0.4, c, u => ['plant', u, v, u + 2, v + 1.8, 0.2, 2.2]); else for (const u of [a + 0.3, c - 2.1]) shrubs(b + 0.4, e, v => ['plant', u, v, u + 1.8, v + 2, 0.2, 2.2]);
  for (let i = 0; i < n; i += 2) { const p = (i + 0.5) / n; out.push(long ? bench(a + (c - a) * p - 3, Math.max(0.9, edge - 2.2), true) : bench(Math.max(0.9, edge - 2.2), b + (e - b) * p - 3, false)); }
  return out;
}

/** Furniture for a room of w by d feet, seen from its door: u along the door wall, v away from it. A list of groups, dropped one by one where they do not fit. */
function furnish(name, w, d) {
  const every = (from, to, step, f) => { const n = Math.floor((to - from) / step + 1e-6); return Array.from({ length: Math.max(0, n) }, (_, i) => f(from + (to - from - n * step) / 2 + i * step, i)); };
  const is = r => r.test(name);
  if (is(/laundry/i)) return [...every(0.4, w - 0.4, 2.7, u => [['white', u, d - 2.9, u + 2.5, d - 0.4, 0, 6], ['dark', u + 0.7, d - 2.96, u + 1.8, d - 2.9, 1, 2]]), ...(d > 13 ? every(2, w - 2, 12, u => table(u + 2, d / 2 - 1.5, u + 8, d / 2 + 1.5, 2)) : [])];
  if (is(/storage|locker/i)) return every(4.5, d, 5.8, v => every(0.6, w - 0.6, 4.4, u => [['cabinet', u, v + 3.4, u + 4.2, v + 5.4, 0, 4]])).flat();
  if (is(/bike/i)) return [d - 6.6, ...(d > 22 ? [4.6] : [])].flatMap(v => every(0.8, w - 0.8, 2.2, u => [['metal', u + 0.9, v, u + 1.2, v + 6, 0, 3]]));
  if (is(/gym|fitness/i)) return [...every(1, w - 1, 4.6, u => [['dark', u + 0.8, d - 7.6, u + 3.4, d - 1.6, 0, 0.6], ['metal', u + 1, d - 1.6, u + 3.2, d - 1, 0, 4]]),
    ...(d > 17 ? every(1, w - 1, 8, u => [['dark', u + 3, d - 14, u + 4.6, d - 10, 0, 1.5], ['metal', u + 1.4, d - 10, u + 6.2, d - 9.6, 0, 3.6]]) : []), ...(d > 24 ? every(1, w - 1, 6, u => [['accent', u + 1.8, 4.6, u + 4, 10.6, 0, 0.1]]) : [])];
  if (is(/administration/i)) return [...every(1, w - 1, 9, u => [...table(u + 1, d - 7, u + 7, d - 4.4, 1), ['white', u + 2.6, d - 5.4, u + 4.6, d - 4.9, 2.46, 3.7]]), [...shelves(1, d - 1.8, w - 1, d - 0.4, Math.max(1, Math.round(w / 5)))]];
  if (is(/lobby/i)) return [...every(1, d - 6, 13, v => sofaSet(1.4, v + 1)), [['wood', w - 4.4, d * 0.5, w - 1.4, d * 0.5 + 9, 0, 3.4]], plant(w - 2, 4), plant(w - 2, d - 3)];
  if (is(/bistro|^rooftop bar|^public gym/i)) return [];
  if (is(/changing/i)) return [...every(1, d - 9, 8, v => every(1, w * 0.62, 6, u => [['cabinet', u, v + 3, u + 5.4, v + 4.6, 0, 4.4], ['wood', u + 0.3, v + 1, u + 5.1, v + 2.2, 1.3, 1.5]])).flat(), ...every(w * 0.66, w - 0.6, 3.6, u => [['tile', u, d - 4.4, u + 3.4, d - 0.4, 0.05, 0.15], ['white', u + 3.4, d - 4.4, u + 3.55, d - 0.4, 0, 4.4]])];
  if (is(/kitchen/i)) return [...every(0.4, w - 0.4, 3, u => [['metal', u, d - 2.6, u + 2.9, d - 0.4, 0, 3]]), ...(d > 9 ? [[['metal', 2, d / 2 - 1, w - 2, d / 2 + 1, 0, 3]]] : [])];
  if (is(/meeting/i)) return every(3, d - 3, 11, v => every(2, w - 2, 15, u => table(u + 2.5, v + 3.8, u + 12.5, v + 7.2, 3))).flat();
  if (is(/lounge|community/i)) return [...every(1, w - 1, 13, u => sofaSet(u + 1, d - 12.4)), ...(d > 24 ? every(1, w - 1, 13, u => table(u + 2, d - 20, u + 11, d - 17, 3)) : []), plant(1.6, 1.8)];
  if (is(/mail|parcel/i)) return [...every(0.4, w - 0.4, 3, u => shelves(u, d - 2.2, u + 3, d - 0.4, 1)), ...(d > 12 ? [table(w / 2 - 3, d / 2 - 1.4, w / 2 + 3, d / 2 + 1.4, 2)] : [])];
  if (is(/waste/i)) return every(0.6, w - 0.6, 4, u => [['dark', u + 0.2, d - 4, u + 3.6, d - 0.6, 0, 3.6]]);
  if (is(/loading/i)) return every(4, w - 4, 15, u => [['white', u + 3, d - 29, u + 11, d - 8, 1.6, 8.4], ['metal', u + 3.4, d - 7.6, u + 10.6, d - 1.5, 0.6, 5.6]]);
  if (is(/services|shaft/i)) return is(/services/i) ? every(1, w - 1, 9, u => [['metal', u + 1, d - 8, u + 6, d - 1.5, 0, 4]]) : [];
  if (is(/ramp/i)) return Array.from({ length: Math.floor(d - 2) }, (_, i) => [['tread', 0.6, i + 1, w - 0.6, i + 2.02, 0, 0.15 + i * Math.min(0.14, 9 / d)]]);
  if (is(/garage entrance/i)) return every(3, d - 6, 12, v => [['white', w / 2 - 0.25, v, w / 2 + 0.25, v + 5, 0.02, 0.06]]);
  if (is(/parking/i)) { const rows = [d - 17, ...(d >= 50 && d < 58 ? [1.2] : [])]; for (let v = d - 57; v > 1; v -= 57) rows.push(v, ...(v > 18 ? [v - 16.5] : [])); return rows.flatMap((v, k) => every(1, w - 1, 9, (u, i) => [[PAINT[(i + 2 * k) % 5], u + 1.5, v, u + 7.5, v + 15.4, 0.7, 4.2]])); }
  if (is(/courtyard/i)) return garden(w, d);
  if (is(/^atrium/i)) return [...every(3, w - 3, 12, u => [['wood', u + 4, d / 2 - 1.5, u + 8, d / 2 + 1.5, 0, 1.6], ['tree', u + 3.4, d / 2 - 2.4, u + 8.4, d / 2 + 2.4, 2, 9]]), ...every(3, w - 3, 24, u => bench(u + 9.4, d / 2 - 4.4, true))];
  if (is(/restroom/i)) return [...every(0.4, w - 0.4, 3.2, u => [['white', u + 0.1, d - 5.2, u + 0.3, d - 0.4, 0.5, 4.4], ['white', u + 0.9, d - 2.6, u + 2.3, d - 0.4, 0, 1.4]]), ...every(0.4, w - 0.4, 3.2, u => [['white', u + 0.4, d / 2 - 1, u + 2.8, d / 2 + 0.6, 2.2, 2.8]])];
  if (is(/^cinema/i)) return [[['white', 2.5, d - 1.6, w - 2.5, d - 1.2, 1, 4.5]], ...Array.from({ length: Math.max(0, Math.floor((d - 34) / 3.6)) }, (_, i) => 11 + i * 3.6).flatMap(v => [[4.4, w / 2 - 0.2], [w / 2 + 0.2, w - 4.4]].map(([a, c]) => [['accent', a, v + 0.6, c, v + 2.2, 0, 1.5], ['accent', a, v, c, v + 0.6, 0, 3]]))];
  if (is(/^food hall/i)) return [...every(2, w - 2, 16, u => [['wood', u + 1, d - 9, u + 15, d - 6.8, 0, 3.5], ['metal', u + 1, d - 3, u + 15, d - 0.6, 0, 4]]), ...every(6, d - 13, 9, v => every(2, w - 2, 9.5, u => cafe(u + 4.7, v + 4.5))).flat()];
  if (is(/restaurant/i)) return [...every(5, d - 14, 10.5, v => every(1, w - 1, 11, u => cafe(u + 5.5, v + 5))).flat(), [['wood', 4, d - 9, w - 6, d - 6.6, 0, 3.5]], ...every(4, w - 6, 3.2, u => stool(u + 1, d - 11.4)), [['metal', 4, d - 2.6, w - 6, d - 0.6, 0, 3]]];
  if (is(RETAIL)) return shopFloor(0, 0, w, d).map(b => [b]);
  return [];
}
/** Furniture of a room in building coordinates, clear of its doors and of the columns. */
function fittingsOf(r, columns, garage = []) {
  const [x0, y0, x1, y1] = rectOf(r.pts), cars = /parking/i.test(r.name), side = cars && !r.deep ? (x1 - x0 >= y1 - y0 ? 'S' : 'W') : r.doors[0]?.[0] ?? 'S', up = side === 'W' || side === 'E', [w, d] = up ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0];
  const map = ([mat, a, b, c, e, z0, z1]) => { const [v0, v1] = side === 'N' || side === 'E' ? [d - e, d - b] : [b, e]; return up ? [mat, x0 + v0, y0 + a, x0 + v1, y0 + c, z0, z1] : [mat, x0 + a, y0 + v0, x0 + c, y0 + v1, z0, z1]; };
  const keep = [...gaps(r).map(([vertical, line, a, b]) => (vertical ? [line - 3.6, a - 0.4, line + 3.6, b + 0.4] : [a - 0.4, line - 3.6, b + 0.4, line + 3.6])), ...columns.map(([x, y]) => [x - 0.6, y - 0.6, x + 0.6, y + 0.6]),
    ...(cars ? garage.map(([s, at, a, b]) => (s === 'S' ? [a, at, b, at + 22] : s === 'N' ? [a, at - 22, b, at] : s === 'W' ? [at, a, at + 22, b] : [at - 22, a, at, b])) : [])];
  return [...furnish(r.name, w, d).map(g => g.map(map)), ...(r.fit ?? [])].filter(g => g.every(([, a, b, c, e]) => [[a, b], [c, b], [c, e], [a, e]].every(([x, y]) => x > x0 + 0.2 && x < x1 - 0.2 && y > y0 + 0.2 && y < y1 - 0.2 && inside(r.pts, x, y))
    && keep.every(k => a >= k[2] || c <= k[0] || b >= k[3] || e <= k[1]))).flat();
}
function stairOf(r) {
  const [x0, y0, x1, y1] = rectOf(r.pts), along = x1 - x0 > y1 - y0, [a, b, lo, hi] = along ? [y0, y1, x0, x1] : [x0, x1, y0, y1], mid = (a + b) / 2, c = (lo + hi) / 2, run = Math.min(10, hi - lo - 8);
  return { ...(along && { along: 'x' }), up: [a + 0.8, mid - 0.2], down: [mid + 0.3, b - 0.8], y0: c - run / 2, y1: c + run / 2 };
}
/** Glass railings around an open well. */
function railings({ name, pts }) {
  const [x0, y0, x1, y1] = rectOf(pts), out = [], sides = [[x0 - 0.1, y0 - 0.1, x1 + 0.1, y0 + 0.05], [x0 - 0.1, y1 - 0.05, x1 + 0.1, y1 + 0.1], [x0 - 0.1, y0, x0 + 0.05, y1], [x1 - 0.05, y0, x1 + 0.1, y1]];
  for (const [a, b, c, d] of /escalators$/.test(name) ? sides.slice(0, 2) : sides) out.push(['glass', a, b, c, d, 0.2, 3.3], ['dark', a - 0.05, b - 0.05, c + 0.05, d + 0.05, 3.3, 3.5]);
  return out;
}
/** Two escalators side by side along x in an open well, rising a floor: a flat landing at both ends and steps between. */
function escalators([x0, y0, x1, y1], rise) {
  const flat = 4, n = 26, run = (x1 - x0 - 2 * flat) / n, out = [], wide = (y1 - y0 - 2) / 2;
  for (const y of [y0 + 0.5, y1 - 0.5 - wide]) {
    out.push(['metal', x0, y, x0 + flat, y + wide, 0, 0.12], ['metal', x1 - flat, y, x1, y + wide, rise - 0.5, rise]);
    for (let i = 0; i < n; i++) {
      const a = x0 + flat + i * run, z = rise * (i + 1) / n;
      out.push(['tread', a, y + 0.7, a + run, y + wide - 0.7, Math.max(0, z - 1.6), z]);
      for (const v of [y + 0.1, y + wide - 0.6]) out.push(['metal', a, v, a + run, v + 0.5, Math.max(0, z - 1.8), z + 2.8]);
    }
  }
  return out;
}
/** What the scene draws on a level. */
function planOf(rooms, edge, grid, garage) {
  const of = kind => rooms.filter(r => kindOf(r.name) === kind), cars = of('lift').map(lifts);
  const columns = grid.filter(([x, y]) => rooms.some(r => ['retail', 'support', 'lobby'].includes(kindOf(r.name)) && inside(r.pts, x, y) && r.pts.every(([a, b], i) => { const [c, e] = r.pts[(i + 1) % r.pts.length]; return Math.abs(a - c) < 0.01 ? Math.abs(x - a) > 1 : Math.abs(y - b) > 1; })));
  const goods = list => list.flatMap(r => fittingsOf(r, columns, garage));
  return {
    spaces: rooms.map(r => ({ kind: kindOf(r.name), name: r.name, pts: r.pts })), walls: [...wallsOf(rooms, edge), ...cars.flatMap(c => c.walls)],
    fittings: [...goods([...of('support'), ...of('lobby'), ...of('court')]), ...of('void').flatMap(railings)], shops: goods(of('retail')), columns, stairs: of('stair').map(stairOf), lifts: cars.flatMap(c => c.cars), liftDoors: cars.flatMap(c => c.doors),
  };
}

/** The facades around a plan made of rectangles, as { side, at, from, to }. */
export function outline(blocks) {
  const solid = (x, y) => blocks.some(([a, b, c, d]) => x > a && x < c && y > b && y < d), out = [], e = 0.05;
  for (const [x0, y0, x1, y1] of blocks) for (const [side, at, lo, hi] of [['S', y0, x0, x1], ['N', y1, x0, x1], ['W', x0, y0, y1], ['E', x1, y0, y1]]) {
    const flat = side === 'S' || side === 'N', beyond = at + (side === 'S' || side === 'W' ? -e : e);
    const cuts = [lo, hi, ...blocks.flatMap(b => (flat ? [b[0], b[2]] : [b[1], b[3]])).filter(q => q > lo && q < hi)].sort((a, b) => a - b);
    cuts.slice(1).forEach((b, i) => { const a = cuts[i], m = (a + b) / 2; if (b - a > 0.01 && !(flat ? solid(m, beyond) : solid(beyond, m))) out.push({ side, at, from: a, to: b }); });
  }
  const faces = [];
  for (const f of out.sort((a, b) => a.from - b.from)) { const last = faces.find(g => g.side === f.side && Math.abs(g.at - f.at) < 0.01 && Math.abs(g.to - f.from) < 0.01); if (last) last.to = f.to; else faces.push({ ...f }); }
  // where two wings meet in an inner corner, the walls along x reach into it
  for (const f of faces) if (f.side === 'S' || f.side === 'N') { const y = f.at + (f.side === 'S' ? -e : e); if (solid(f.from - e, y)) f.from -= T; if (solid(f.to + e, y)) f.to += T; }
  return faces;
}

const tidy = x => Math.round(x * 100) / 100;         // edges that are meant to meet do meet
/** Takes the courtyards out of the floor blocks. */
export function cut(blocks, holes) {
  return holes.map(h => h.map(tidy)).reduce((list, [a, b, c, d]) => list.flatMap(r => {
    const [x0, y0, x1, y1] = r, y2 = Math.max(y0, b), y3 = Math.min(y1, d);
    if (c <= x0 || a >= x1 || y3 <= y2) return [r];
    return [[x0, y0, x1, y2], [x0, y2, Math.min(x1, a), y3], [Math.max(x0, c), y2, x1, y3], [x0, y3, x1, y1]].filter(([p, q, u, v]) => u - p > 0.01 && v - q > 0.01);
  }), blocks.map(r => r.map(tidy)));
}
const HALL = 5.5;                                    // width of a corridor
/** Homes and courtyards in turns along a dark band between two corridors: homes of the given depth look into a yard from both of its ends, and a short passage reaches their doors. Both ends of the band need a corridor. */
export function yards([x0, y0, x1, y1], count, depth = 25) {
  const long = x1 - x0 > y1 - y0, lo = long ? x0 : y0, step = ((long ? x1 : y1) - lo + HALL) / count, at = (a, b) => (long ? [a, y0, b, y1] : [x0, a, x1, b]);
  const parts = Array.from({ length: count }, (_, i) => [lo + i * step, lo + i * step + depth, lo + (i + 1) * step - HALL - depth, lo + (i + 1) * step - HALL]);
  return {
    courts: parts.map(([, b, c]) => (long ? [b + T, y0 + T, c - T, y1 - T] : [x0 + T, b + T, x1 - T, c - T])),
    strips: parts.flatMap(([a, b, c, d]) => [strip(long ? 'E' : 'N', ...at(a, b)), strip(long ? 'W' : 'S', ...at(c, d))]),
  };
}

/** A glass roof over an atrium, in a low ridge with ribs. */
export function glassRoof(bins, [x0, y0, x1, y1], top) {
  const along = x1 - x0 > y1 - y0, [lo, hi, a, c] = along ? [y0, y1, x0, x1] : [x0, x1, y0, y1], at = (p, q, m, n) => (along ? [m, p, n, q] : [p, m, q, n]), half = (hi - lo) / 2, n = Math.max(6, Math.round(half / 3)), rise = Math.min(half * 0.5, 9);
  bins.metal.push([...at(lo - 0.6, lo, a - 0.6, c + 0.6), top - 1, top + 2], [...at(hi, hi + 0.6, a - 0.6, c + 0.6), top - 1, top + 2], [...at(lo, hi, a - 0.6, a), top - 1, top + 2], [...at(lo, hi, c, c + 0.6), top - 1, top + 2]);
  for (let i = 0; i < n; i++) for (const [p, q] of [[lo + half * i / n, lo + half * (i + 1) / n], [hi - half * (i + 1) / n, hi - half * i / n]]) {
    const z = top + 2 + rise * i / n;
    bins.glass.push([...at(p, q, a, c), z, z + rise / n + 0.1]);
    for (let m = a; m <= c + 0.01; m += (c - a) / Math.max(1, Math.round((c - a) / 6))) bins.frame.push([...at(p, q, m - 0.15, m + 0.15), z - 0.1, z + rise / n + 0.5]);
  }
}

const SHARES = { st: 0.24, b1: 0.5, b2: 0.2, b3: 0.06 };
/** Homes that fill each strip from end to end, as close as possible to the shares asked for over the whole floor. */
export function fill(strips, shares = SHARES, floor = 2) {
  const total = { st: 0, b1: 0, b2: 0, b3: 0 }, keys = Object.keys(total);
  return strips.map(s => {
    const x = s.side === 'N' || s.side === 'S', length = x ? s.x1 - s.x0 : s.y1 - s.y0, depth = x ? s.y1 - s.y0 : s.x1 - s.x0, open = { ...s, floor, length, depth };
    let best = {}, score = Infinity;
    const most = k => (shares[k] ? Math.floor(length / (TYPES[k].min / depth)) : 0);
    for (let c = 0; c <= Math.min(2, most('b3')); c++) for (let b = 0; b <= most('b2'); b++) for (let a = 0; a <= most('b1'); a++) for (let q = 0; q <= most('st'); q++) {
      const mix = { st: q, b1: a, b2: b, b3: c }, list = keys.flatMap(k => Array(mix[k]).fill(k));
      if (!list.length || needed(list, open) > length + 1e-6) continue;
      const left = Math.max(0, length - sum(list, k => TYPES[k].max / depth)), after = keys.map(k => total[k] + mix[k]), n = after.reduce((p, r) => p + r);
      const slack = (length - needed(list, open)) / length;                       // a little room lets walls move to the piers
      const v = left * 2 + sum(keys, k => Math.abs(total[k] + mix[k] - (shares[k] ?? 0) * n)) + 12 * Math.abs(slack - 0.12);
      if (v < score) { score = v; best = mix; }
    }
    for (const k of keys) total[k] += best[k] ?? 0;
    return best;
  });
}

/** Dimensions repeated across buildings. grid: columns every step feet. */
export const grid = (xs, ys) => xs.flatMap(x => ys.map(y => [x, y]));
export const every = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => from + i * step);
export const COMMONS = (file, by, license, url) => `Photo: ${by}, ${url ? `<a href="${url}">${license}</a>` : license}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}">Wikimedia Commons</a>`;

/**
 * b: { size, levels, top, blocks, low: { levels, blocks } for lower wings, faces(face) => style of a facade (see massing.js), core: rooms on every level, rooms(level): more rooms,
 *   homes: [{ levels, strips, mix or shares }], courts: [[x0, y0, x1, y1, from]] opened in the blocks, from a level (2 when left out, on the roof of the ground floor), atria: [[x0, y0, x1, y1, from, to, moving]] open wells with galleries around, under a glass roof, or up to the level `to` when it is given; moving: true for a pair of escalators in the well, glazed: true to cover the courtyards with glass, gardens: [[x0, y0, x1, y1, level]] on the roof of a lower wing, garage: [[side, line, from, to]] car doors, ground: { rooms, strips, flex: [[side, x0, y0, x1, y1, type]] }, columns, door, doorY: place of the entrance, decks: courts that the ground floor runs under (atrium: true leaves its hall open above), extra(bins), breaks: { S: [x, …] } places where one straight wall changes its style, status: { label, text } of a real project, funding: its real sources (see model.js), price, inputs, published: a sentence about the real costs behind the inputs, … }.
 */
export function study(given) {
  let b = given;
  const [W, D] = b.size, { levels, top } = b, low = b.low?.levels ?? 0, holes = b.courts ?? [], gardens = [...holes, ...(b.gardens ?? [])], yard = level => gardens.filter(c => (c[4] ?? 2) === level);
  const wells = b.atria ?? [], tall = wells.filter(c => !c[5]), floored = level => tall.filter(c => (c[4] ?? 2) === level), above = level => wells.filter(c => (c[4] ?? 2) < level && level <= (c[5] ?? 99));
  const upperBlocks = cut(b.blocks, holes), lowBlocks = low ? cut(b.low.blocks, holes) : [], decks = [...(b.decks ?? []), ...holes.filter(c => (c[4] ?? 2) > 1).map(c => c.slice(0, 4))];
  const courtRooms = level => yard(level).map((c, i, all) => room(all.length > 1 ? `Courtyard ${i + 1}` : 'Courtyard', c.slice(0, 4), ...(c[5] ?? [])));
  const wellRooms = level => [...floored(level).map(c => room('Atrium', c.slice(0, 4))), ...above(level).map(c => room(c[6] ? 'Open to the escalators' : c[5] ? 'Open to the mall' : 'Open to the atrium', c.slice(0, 4)))];
  /** The facade of a new courtyard: windows where homes look into it, tall glass along corridors, a plain wall behind rooms. */
  const inYard = f => {
    const c = holes.find(([x0, y0, x1, y1]) => (f.side === 'E' ? f.at === x0 : f.side === 'W' ? f.at === x1 : f.side === 'N' ? f.at === y0 : f.at === y1) && (f.side === 'E' || f.side === 'W' ? f.to > y0 + 1 && f.from < y1 - 1 : f.to > x0 + 1 && f.from < x1 - 1));
    if (!c) return null;
    const up = f.side === 'E' || f.side === 'W', line = f.at + (f.side === 'S' || f.side === 'W' ? T : -T), from = (c[4] ?? 2) - 1, long = f.to - f.from;
    const near = (x0, y0, x1, y1) => { const [p, q, lo, hi] = up ? [x0, x1, y0, y1] : [y0, y1, x0, x1]; return Math.min(Math.abs(p - line), Math.abs(q - line)) < 0.4 && Math.min(hi, f.to) - Math.max(lo, f.from) > long / 3; };
    const home = b.homes.some(h => h.strips.some(s => s.side === f.side && near(s.x0, s.y0, s.x1, s.y1))), blank = !home && [...b.core, ...(b.rooms?.(3) ?? [])].some(r => near(...rectOf(r.pts)));
    const bay = long / Math.max(1, Math.round(long / 11));
    return { base: from, bay, parapet: 1.6, floor: () => ({ mat: 'pale', windows: blank ? [] : home ? [[bay * 0.16, bay * 0.84]] : [[bay * 0.1, bay * 0.9]], sill: home ? 2.2 : 0.5, head: 10 }) };
  };
  const parts = f => { const at = (b.breaks?.[f.side] ?? []).filter(q => q > f.from + 1 && q < f.to - 1); return [f.from, ...at].map((q, i) => ({ ...f, from: q, to: at[i] ?? f.to })); };
  const dress = (list, extra) => outline(list).flatMap(parts).map(f => { const g = { ...f, ...extra }, y = inYard(g); return y ? { ...g, ...y, base: Math.max(y.base, g.base ?? 0) } : { ...g, ...b.faces(g) }; });
  // Blocks of two heights: the low ones stop at a level, and the walls of the others start again above their roof.
  // A courtyard that reaches the outer wall starts above the ground floor: below it, the first wall stays.
  const cutAt = Math.min(...holes.map(c => c[4] ?? 2)) - 1, rest = low || !holes.length || cutAt < 1 ? [] : outline(b.blocks).flatMap(f => dress(upperBlocks).filter(g => !g.base && g.side === f.side && Math.abs(g.at - f.at) < 0.01).reduce((l, g) => l.flatMap(q => [{ ...q, to: Math.min(q.to, g.from) }, { ...q, from: Math.max(q.from, g.to) }].filter(o => o.to - o.from > 2)), [f]));
  const under = rest.map(f => ({ ...f, ...b.faces(f), upto: cutAt, parapet: 0, bands: [], piers: [], dentils: null }));
  const faces = low ? [...dress([...upperBlocks, ...lowBlocks], { upto: low }), ...dress(upperBlocks, { base: low })] : [...dress(upperBlocks), ...under];
  const solidAt = level => (low && level <= low ? [...upperBlocks, ...lowBlocks] : upperBlocks);
  const edge = level => (up, at, along) => faces.some(f => level > (f.base ?? 0) && level <= (f.upto ?? 99) && (up ? f.side === 'W' || f.side === 'E' : f.side === 'S' || f.side === 'N') && Math.abs(f.at + (f.side === 'S' || f.side === 'W' ? T : -T) - at) < 0.3 && along > f.from && along < f.to);
  const onFacade = (axis, at, from, to, level) => [from + 0.5, (from + to) / 2, to - 0.5].some(q => edge(level)(axis === 0, at, q));
  const moved = settled(b, windowsOf(faces), onFacade, wells);
  b = { ...b, ...moved };
  mark(faces, moved.ends);
  const windows = windowsOf(faces);
  const best = BEST[b.id]?.[b.design ?? 'plan'];
  const holds = (mix, h) => mix?.length === h.strips.length && h.strips.every((s, i) => { const x = s.side === 'N' || s.side === 'S', length = x ? s.x1 - s.x0 : s.y1 - s.y0; return needed(Object.entries(mix[i]).flatMap(([k, n]) => Array(n).fill(k)), { ...s, floor: 2, length, depth: x ? s.y1 - s.y0 : s.x1 - s.x0 }) <= length + 1e-6; });
  const homes = b.homes.map((h, i) => ({ ...h, mix: b.mixes?.[i] ?? (holds(best?.[i], h) ? best[i] : null) ?? h.mix ?? fill(h.strips, h.shares ?? b.shares) })), upper = homes.flatMap(h => h.levels).sort((p, q) => p - q);
  const project = homes.flatMap(h => typicalFloors(h.levels, h.strips, h.mix)), count = list => Object.fromEntries(['st', 'b1', 'b2', 'b3'].map(k => [k, sum(list, u => +(u.type === k))]));
  // in residential use, the spaces that can be shops or homes become homes too
  const runs = [];
  for (const [side, x0, y0, x1, y1, , gate] of b.ground.flex ?? []) {
    if (b.ground.strips.some(s => s.side === side && Math.min(s.x1, x1) - Math.max(s.x0, x0) > 1 && Math.min(s.y1, y1) - Math.max(s.y0, y0) > 1)) continue;
    const last = runs.at(-1), next = last && last.side === side && (side === 'S' || side === 'N' ? Math.abs(last.x1 - x0) < 0.1 && Math.abs(last.y0 - y0) < 0.1 : Math.abs(last.y1 - y0) < 0.1 && Math.abs(last.x0 - x0) < 0.1);
    if (next) Object.assign(last, { x1, y1 }); else runs.push({ ...strip(side, x0, y0, x1, y1), ...(gate && { gates: true }) });
  }
  const groundStrips = [...b.ground.strips, ...runs], below = fill(groundStrips, b.shares, 1), projectMix = count(project);
  const flex = (b.ground.flex ?? []).map(([side, x0, y0, x1, y1, type = 'b1', gate], i) => ({ tag: `G${i + 1}`, type, side, floor: 1, x0, y0, x1, y1, corner: false, flip: gate === 'low', ...(gate && { gate: true }) }));     // gate: the end the home is entered from, when no corridor runs behind it
  const plans = new Map(), columns = b.columns ?? [];
  const plan = level => {
    if (!plans.has(level)) plans.set(level, planOf([...((level === 1 && b.ground.core) || b.core), ...courtRooms(level), ...wellRooms(level), ...(level === 1 ? b.ground.rooms : b.rooms?.(level) ?? [])], edge(level), level === 1 ? columns : [], level === 1 ? b.garage : []));
    const moving = wells.filter(c => c[6] && level >= (c[4] ?? 2) && level < c[5]);
    if (moving.length && !plans.get(level).moving) Object.assign(plans.get(level), { moving: true, fittings: [...plans.get(level).fittings, ...moving.flatMap(c => escalators(c, levels[level] - levels[level - 1]))] });
    return plans.get(level);
  };
  const exterior = () => {
    const bins = massing({ blocks: upperBlocks, wells, levels, top, faces: faces.filter(f => !f.upto) });
    if (under.length) for (const [mat, list] of Object.entries(massing({ blocks: [], levels: levels.slice(0, cutAt), top: levels[cutAt], faces: under }))) (bins[mat] ??= []).push(...list);
    if (low) {
      const under = massing({ blocks: lowBlocks, wells, levels: levels.slice(0, low), top: levels[low], faces: faces.filter(f => f.upto) });
      for (const [mat, list] of Object.entries(under)) (bins[mat] ??= []).push(...list);
    }
    if (b.door !== undefined) entrance(bins, b.door, levels[0], b.doorWidth ?? 10, b.doorY ?? 0);
    (bins.pale ??= []); (bins.metal ??= []); (bins.brick ??= []); (bins.stone ??= []);
    // stairs and elevators come out on the roof; sizes are estimated
    for (const r of b.core) if (['lift', 'stair'].includes(kindOf(r.name)) && !tall.some(w => { const q = rectOf(r.pts); return q[0] < w[2] && q[2] > w[0] && q[1] < w[3] && q[3] > w[1]; })) {
      const [x0, y0, x1, y1] = rectOf(r.pts), z = top + (kindOf(r.name) === 'lift' ? 13 : 9);
      bins[b.bulkhead ?? 'brick'].push([x0, y0, x1, y1, top - 0.2, z]); bins.stone.push([x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, z, z + 0.5]);
    }
    // rooftop units, left out where a courtyard or a stair takes their place
    const taken = [...holes, ...tall, ...b.core.filter(c => ['lift', 'stair'].includes(kindOf(c.name))).map(c => rectOf(c.pts))];
    for (const [x, y] of (b.units ?? []).filter(([p, q]) => !taken.some(c => p < c[2] + 2 && p + 11 > c[0] - 2 && q < c[3] + 2 && q + 7 > c[1] - 2))) bins.metal.push([x, y, x + 11, y + 7, top - 0.2, top + 5.5]);
    for (const [x0, y0, x1, y1] of decks) for (const z of levels.slice(0, b.atrium ? 1 : 2)) bins.slab.push([x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, z - 0.9, z]);
    // the gardens, seen from above: lawn and trees
    for (const [x0, y0, x1, y1, from = 2] of gardens) for (const [mat, a, c, d, e, z0, z1] of garden(x1 - x0, y1 - y0).flat()) {
      const z = levels[from - 1], at = [x0 + a, y0 + c, x0 + d, y0 + e];
      if (mat === 'tree') (bins.tree ??= []).push([...at, z + z0, z + z1]);
      else if (mat === 'lawn' || mat === 'plant') (bins.green ??= []).push([...at, z + z0, z + z1]);
    }
    for (const w of tall) glassRoof(bins, w, top);
    if (b.glazed) for (const c of holes) glassRoof(bins, c, low ? levels[low] : top);
    // car doors
    for (const [side, line, from, to] of b.garage ?? []) {
      const lo = side === 'S' || side === 'W', at = (p, q, e, g) => { const [m, n] = lo ? [line - g, line - e] : [line + e, line + g]; return side === 'S' || side === 'N' ? [p, m, q, n] : [m, p, n, q]; }, z = levels[0], h = z + 10;
      bins.stone.push([...at(from - 1, from, -0.2, 0.7), 0, h + 1], [...at(to, to + 1, -0.2, 0.7), 0, h + 1], [...at(from - 1, to + 1, -0.2, 0.7), h, h + 1]);
      for (let q = 0; q < 8; q++) bins.metal.push([...at(from, to, -0.2, q % 2 ? 0.3 : 0.42), q * h / 8, (q + 1) * h / 8]);
    }
    b.extra?.(bins);
    if (!b.shell) return bins;
    // the outer walls come from the survey: keep the floors, the roof and what stands inside them
    const inside = ([x0, y0, x1, y1]) => x0 > 3 && y0 > 3 && x1 < W - 3 && y1 < D - 3;
    return Object.fromEntries(Object.entries(bins).map(([mat, list]) => [mat, mat === 'slab' || mat === 'roof' ? list : list.filter(inside)]).filter(([, list]) => list.length));
  };
  const rented = list => Math.round(sum(list.filter(r => kindOf(r.name) === 'retail'), r => areaOf(r.pts)));
  const trees = b.trees ?? every(14, W - 8, 27).filter(x => Math.abs(x - (b.door ?? -99)) > 9).map(x => [x, -9]);
  return {
    id: b.id, design: b.design, tab: b.tab, status: b.status, outdoor: b.outdoor, homes, redraw: mixes => study({ ...given, mixes }), footprint: { blocks: solidAt(2), courts: [...(b.decks ?? []), ...gardens], atria: [...tall, ...(b.glazed ? holes : [])] }, openings: [...wells.map(c => [...c.slice(0, 4), c[4] ?? 2, ...(c[5] ? [c[5]] : [])]), ...(b.atrium ? b.decks.map(c => [...c, 1]) : [])], yard: Math.min(...gardens.map(c => c[4] ?? 2), 99), name: b.name, address: b.address, size: b.size, height: b.height ?? top + 4, streets: b.streets ?? ['S'], trees, view: b.view ?? [-0.6, 0.35, 0.9], levels, top, windows,
    layout: makeLayout({ windows, upper, strips: floor => homes.find(h => h.levels.includes(floor))?.strips ?? [], flex, project, projectMix, groundStrips, groundMixes: below, ...(b.tab === 'hotel' && { guests: groundStrips }) }),
    residentialMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n + sum(below, m => m[k] ?? 0)])),
    solid: (x, y, level) => [...solidAt(level), ...(level === 1 ? decks : [])].some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1) && !above(level).some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1), plan, exterior, shell: b.shell, colors: b.colors, context: b.context,
    finance: { sf: b.sf, retail: rented(b.ground.rooms.filter(r => !MALL.test(r.name))), ...(b.mall && { mall: rented(b.ground.rooms.filter(r => MALL.test(r.name))) + sum(levels.map((_, i) => i + 1).slice(1), l => rented(b.rooms?.(l) ?? [])) }), ...(b.bistro && { bistro: b.bistro }), ...(b.gym && { gym: b.gym }), inputs: { price: b.price, hard: START_COST, ...b.inputs }, published: b.published, funding: b.funding, deal: b.deal },
    cost: b.cost ?? 'No cost has been published for this building.', start: b.start ?? {}, pictures: b.pictures, notes: b.notes,
  };
}
export { strip, pair };

/**
 * The design options of a building: [{ key, name, note, tab, ...changes to the plan, or site: a finished site }]. The first one is what the page opens with. tab: 'mix' or 'com' for a design that belongs to one of the uses in the menu, 'hotel' for one that turns Commercial into a hotel in the whole building.
 * Each is drawn only when it is needed. Every site of the family carries the list as `designs`.
 */
export function designs(base, list) {
  const made = {};
  const all = list.map(({ key, name, note, tab, site, ...plan }) => ({
    key, name, note, ...(tab && { tab }),
    get site() { return (made[key] ??= Object.defineProperty({ ...(site ?? study({ ...base, ...plan, tab, design: key })), design: key }, 'designs', { value: all, enumerable: true })); },
  }));
  return all[0].site;
}
