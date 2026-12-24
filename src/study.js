// Builds a study from a short description: rooms become walls, doors, stairs, elevators and furniture, floor blocks become facades,
// and runs of facade are filled with homes. Feet: x along the main street, y away from it. See "Add a building" in the README.
import { makeLayout, typicalFloors, strip, needed, TYPES } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor, stool } from './fittings.js';
import { windowsOf } from './windows.js';
import { massing, entrance } from './massing.js';
import { START_COST } from './costs.js';

const T = 1.3, H = 0.2;                              // thickness of a facade; half a wall
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const rectOf = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const areaOf = pts => Math.abs(sum(pts.map((p, i) => [p, pts[(i + 1) % pts.length]]), ([[x, y], [a, b]]) => x * b - a * y)) / 2;
const inside = (pts, x, y) => pts.reduce((on, [x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; return (y0 > y) !== (y1 > y) && x < x0 + (x1 - x0) * (y - y0) / (y1 - y0) ? !on : on; }, false);

/**
 * A room. The name says what goes in it: Stair, Elevator, Laundry, Storage, Gym, Bike room, Lobby, Lounge, Mail, Waste, Building services,
 * Indoor parking, shop, restaurant. at: [x0, y0, x1, y1], or a list of corners. doors: sides, 'N' for the middle or ['N', 40] for a door that starts at 40.
 */
export const room = (name, at, ...doors) => ({ name, pts: Array.isArray(at[0]) ? at : [[at[0], at[1]], [at[2], at[1]], [at[2], at[3]], [at[0], at[3]]], doors: doors.map(d => (Array.isArray(d) ? d : [d])) });
const RETAIL = /shop|restaurant|market/i;
const kindOf = name => (/^stair/i.test(name) ? 'stair' : /^elevator/i.test(name) ? 'lift' : RETAIL.test(name) ? 'retail' : /lobby|hall$/i.test(name) ? 'lobby' : /court/i.test(name) ? 'court' : 'support');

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
  for (const { name, pts } of rooms) if (kindOf(name) !== 'court') pts.forEach(([x0, y0], i) => {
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
/** Furniture for a room of w by d feet, seen from its door: u along the door wall, v away from it. A list of groups, dropped one by one where they do not fit. */
function furnish(name, w, d) {
  const every = (from, to, step, f) => { const n = Math.floor((to - from) / step + 1e-6); return Array.from({ length: Math.max(0, n) }, (_, i) => f(from + (to - from - n * step) / 2 + i * step, i)); };
  const is = r => r.test(name);
  if (is(/laundry/i)) return [...every(0.4, w - 0.4, 2.7, u => [['white', u, d - 2.9, u + 2.5, d - 0.4, 0, 6], ['dark', u + 0.7, d - 2.96, u + 1.8, d - 2.9, 1, 2]]), ...(d > 13 ? every(2, w - 2, 12, u => table(u + 2, d / 2 - 1.5, u + 8, d / 2 + 1.5, 2)) : [])];
  if (is(/storage|locker/i)) return every(4.5, d, 5.8, v => every(0.6, w - 0.6, 4.4, u => [['cabinet', u, v + 3.4, u + 4.2, v + 5.4, 0, 4]])).flat();
  if (is(/bike/i)) return [d - 6.6, ...(d > 22 ? [4.6] : [])].flatMap(v => every(0.8, w - 0.8, 2.2, u => [['metal', u + 0.9, v, u + 1.2, v + 6, 0, 3]]));
  if (is(/gym|fitness/i)) return [...every(1, w - 1, 4.6, u => [['dark', u + 0.8, d - 7.6, u + 3.4, d - 1.6, 0, 0.6], ['metal', u + 1, d - 1.6, u + 3.2, d - 1, 0, 4]]),
    ...(d > 17 ? every(1, w - 1, 8, u => [['dark', u + 3, d - 14, u + 4.6, d - 10, 0, 1.5], ['metal', u + 1.4, d - 10, u + 6.2, d - 9.6, 0, 3.6]]) : []), ...(d > 24 ? every(1, w - 1, 6, u => [['accent', u + 1.8, 4.6, u + 4, 10.6, 0, 0.1]]) : [])];
  if (is(/lobby/i)) return [...every(1, d - 6, 13, v => sofaSet(1.4, v + 1)), [['wood', w - 4.4, d * 0.5, w - 1.4, d * 0.5 + 9, 0, 3.4]], plant(w - 2, 4), plant(w - 2, d - 3)];
  if (is(/lounge|community/i)) return [...every(1, w - 1, 13, u => sofaSet(u + 1, d - 12.4)), ...(d > 24 ? every(1, w - 1, 13, u => table(u + 2, d - 20, u + 11, d - 17, 3)) : []), plant(1.6, 1.8)];
  if (is(/mail|parcel/i)) return [...every(0.4, w - 0.4, 3, u => shelves(u, d - 2.2, u + 3, d - 0.4, 1)), ...(d > 12 ? [table(w / 2 - 3, d / 2 - 1.4, w / 2 + 3, d / 2 + 1.4, 2)] : [])];
  if (is(/waste/i)) return every(0.6, w - 0.6, 4, u => [['dark', u + 0.2, d - 4, u + 3.6, d - 0.6, 0, 3.6]]);
  if (is(/services|shaft|loading/i)) return is(/services/i) ? every(1, w - 1, 9, u => [['metal', u + 1, d - 8, u + 6, d - 1.5, 0, 4]]) : [];
  if (is(/parking/i)) { const rows = [d - 17]; for (let v = d - 57; v > 1; v -= 57) rows.push(v, ...(v > 18 ? [v - 16.5] : [])); return rows.flatMap((v, k) => every(1, w - 1, 9, (u, i) => [[PAINT[(i + 2 * k) % 5], u + 1.5, v, u + 7.5, v + 15.4, 0.7, 4.2]])); }
  if (is(/court/i)) return every(1, d - 1, 12, v => every(1, w - 1, 12, (u, i) => ((i + Math.round(v)) % 2 ? cafe(u + 6, v + 6) : [['wood', u + 2, v + 5, u + 10, v + 6.8, 1.3, 1.5], ['dark', u + 2.4, v + 5.2, u + 2.8, v + 6.6, 0, 1.3], ['dark', u + 9.2, v + 5.2, u + 9.6, v + 6.6, 0, 1.3], ...plant(u + 6, v + 9)]))).flat();
  if (is(/restaurant/i)) return [...every(5, d - 14, 10.5, v => every(1, w - 1, 11, u => cafe(u + 5.5, v + 5))).flat(), [['wood', 4, d - 9, w - 6, d - 6.6, 0, 3.5]], ...every(4, w - 6, 3.2, u => stool(u + 1, d - 11.4)), [['metal', 4, d - 2.6, w - 6, d - 0.6, 0, 3]]];
  if (is(RETAIL)) return shopFloor(0, 0, w, d).map(b => [b]);
  return [];
}
/** Furniture of a room in building coordinates, clear of its doors and of the columns. */
function fittingsOf(r, columns) {
  const [x0, y0, x1, y1] = rectOf(r.pts), side = r.doors[0]?.[0] ?? 'S', up = side === 'W' || side === 'E', [w, d] = up ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0];
  const map = ([mat, a, b, c, e, z0, z1]) => { const [v0, v1] = side === 'N' || side === 'E' ? [d - e, d - b] : [b, e]; return up ? [mat, x0 + v0, y0 + a, x0 + v1, y0 + c, z0, z1] : [mat, x0 + a, y0 + v0, x0 + c, y0 + v1, z0, z1]; };
  const keep = [...gaps(r).map(([vertical, line, a, b]) => (vertical ? [line - 3.6, a - 0.4, line + 3.6, b + 0.4] : [a - 0.4, line - 3.6, b + 0.4, line + 3.6])), ...columns.map(([x, y]) => [x - 0.6, y - 0.6, x + 0.6, y + 0.6])];
  return furnish(r.name, w, d).map(g => g.map(map)).filter(g => g.every(([, a, b, c, e]) => [[a, b], [c, b], [c, e], [a, e]].every(([x, y]) => x > x0 + 0.2 && x < x1 - 0.2 && y > y0 + 0.2 && y < y1 - 0.2 && inside(r.pts, x, y))
    && keep.every(k => a >= k[2] || c <= k[0] || b >= k[3] || e <= k[1]))).flat();
}
function stairOf(r) {
  const [x0, y0, x1, y1] = rectOf(r.pts), along = x1 - x0 > y1 - y0, [a, b, lo, hi] = along ? [y0, y1, x0, x1] : [x0, x1, y0, y1], mid = (a + b) / 2, c = (lo + hi) / 2, run = Math.min(10, hi - lo - 8);
  return { ...(along && { along: 'x' }), up: [a + 0.8, mid - 0.2], down: [mid + 0.3, b - 0.8], y0: c - run / 2, y1: c + run / 2 };
}
/** What the scene draws on a level. */
function planOf(rooms, edge, grid) {
  const of = kind => rooms.filter(r => kindOf(r.name) === kind), cars = of('lift').map(lifts);
  const columns = grid.filter(([x, y]) => rooms.some(r => ['retail', 'support', 'lobby'].includes(kindOf(r.name)) && inside(r.pts, x, y) && r.pts.every(([a, b], i) => { const [c, e] = r.pts[(i + 1) % r.pts.length]; return Math.abs(a - c) < 0.01 ? Math.abs(x - a) > 1 : Math.abs(y - b) > 1; })));
  const goods = list => list.flatMap(r => fittingsOf(r, columns));
  return {
    spaces: rooms.map(r => ({ kind: kindOf(r.name), name: r.name, pts: r.pts })), walls: [...wallsOf(rooms, edge), ...cars.flatMap(c => c.walls)],
    fittings: goods([...of('support'), ...of('lobby'), ...of('court')]), shops: goods(of('retail')), columns, stairs: of('stair').map(stairOf), lifts: cars.flatMap(c => c.cars), liftDoors: cars.flatMap(c => c.doors),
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
 *   homes: [{ levels, strips, mix or shares }], ground: { rooms, strips, flex: [[side, x0, y0, x1, y1, type]] }, columns, door, doorY: place of the entrance, decks: courts that the ground floor runs under (atrium: true leaves its hall open above), extra(bins), price, inputs, … }.
 */
export function study(b) {
  const [W, D] = b.size, { levels, top } = b, low = b.low?.levels ?? 0;
  const dress = (list, extra) => outline(list).map(f => ({ ...f, ...extra, ...b.faces({ ...f, ...extra }) }));
  // Blocks of two heights: the low ones stop at a level, and the walls of the others start again above their roof.
  const faces = low ? [...dress([...b.blocks, ...b.low.blocks], { upto: low }), ...dress(b.blocks, { base: low })] : dress(b.blocks), windows = windowsOf(faces);
  const solidAt = level => (low && level <= low ? [...b.blocks, ...b.low.blocks] : b.blocks);
  const edge = level => (up, at, along) => faces.some(f => level > (f.base ?? 0) && level <= (f.upto ?? 99) && (up ? f.side === 'W' || f.side === 'E' : f.side === 'S' || f.side === 'N') && Math.abs(f.at + (f.side === 'S' || f.side === 'W' ? T : -T) - at) < 0.3 && along > f.from && along < f.to);
  const homes = b.homes.map(h => ({ ...h, mix: h.mix ?? fill(h.strips, h.shares ?? b.shares) })), upper = homes.flatMap(h => h.levels).sort((p, q) => p - q);
  const project = homes.flatMap(h => typicalFloors(h.levels, h.strips, h.mix)), count = list => Object.fromEntries(['st', 'b1', 'b2', 'b3'].map(k => [k, sum(list, u => +(u.type === k))]));
  const groundStrips = b.ground.strips, below = fill(groundStrips, b.shares, 1), projectMix = count(project);
  const flex = (b.ground.flex ?? []).map(([side, x0, y0, x1, y1, type = 'b1'], i) => ({ tag: `G${i + 1}`, type, side, floor: 1, x0, y0, x1, y1, corner: false, flip: false }));
  const plans = new Map(), columns = b.columns ?? [];
  const plan = level => {
    if (!plans.has(level)) plans.set(level, planOf([...b.core, ...(level === 1 ? b.ground.rooms : b.rooms?.(level) ?? [])], edge(level), level === 1 ? columns : []));
    return plans.get(level);
  };
  const exterior = () => {
    const bins = massing({ blocks: b.blocks, levels, top, faces: faces.filter(f => !f.upto) });
    if (low) {
      const under = massing({ blocks: b.low.blocks, levels: levels.slice(0, low), top: levels[low], faces: faces.filter(f => f.upto) });
      for (const [mat, list] of Object.entries(under)) (bins[mat] ??= []).push(...list);
    }
    if (b.door !== undefined) entrance(bins, b.door, levels[0], b.doorWidth ?? 10, b.doorY ?? 0);
    (bins.pale ??= []); (bins.metal ??= []); (bins.brick ??= []); (bins.stone ??= []);
    // stairs and elevators come out on the roof; sizes are estimated
    for (const r of b.core) if (['lift', 'stair'].includes(kindOf(r.name))) {
      const [x0, y0, x1, y1] = rectOf(r.pts), z = top + (kindOf(r.name) === 'lift' ? 13 : 9);
      bins[b.bulkhead ?? 'brick'].push([x0, y0, x1, y1, top - 0.2, z]); bins.stone.push([x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, z, z + 0.5]);
    }
    for (const [x, y] of b.units ?? []) bins.metal.push([x, y, x + 11, y + 7, top - 0.2, top + 5.5]);
    for (const [x0, y0, x1, y1] of b.decks ?? []) for (const z of levels.slice(0, b.atrium ? 1 : 2)) bins.slab.push([x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, z - 0.9, z]);
    b.extra?.(bins);
    return bins;
  };
  const trees = b.trees ?? every(14, W - 8, 27).filter(x => Math.abs(x - (b.door ?? -99)) > 9).map(x => [x, -9]);
  return {
    id: b.id, name: b.name, address: b.address, size: b.size, height: top + 4, streets: b.streets ?? ['S'], trees, view: b.view ?? [-0.6, 0.35, 0.9], levels, top, windows,
    layout: makeLayout({ windows, upper, strips: floor => homes.find(h => h.levels.includes(floor)).strips, flex, project, projectMix, groundStrips }),
    residentialMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n + sum(below, m => m[k] ?? 0)])),
    solid: (x, y, level) => [...solidAt(level), ...(level === 1 ? b.decks ?? [] : [])].some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1), plan, exterior, colors: b.colors, context: b.context,
    finance: { sf: b.sf, retail: Math.round(sum(b.ground.rooms.filter(r => kindOf(r.name) === 'retail'), r => areaOf(r.pts))), inputs: { price: b.price, hard: START_COST, ...b.inputs } },
    cost: b.cost ?? 'No cost has been published for this building.', start: b.start ?? {}, pictures: b.pictures, notes: b.notes,
  };
}
export { strip };
