// Unit layout, shared by every building. Feet, in plan: x to the east, y away from the main street.
import { stops, choices, meets } from './windows.js';

export const TYPES = {
  st: { name: 'Studio', min: 380, max: 650, width: 12 },
  b1: { name: '1-bedroom', min: 560, max: 900, width: 17 },
  b2: { name: '2-bedroom', min: 760, max: 1250, width: 28.5 },
  b3: { name: '3-bedroom', min: 1000, max: 1700, width: 40 },
  b4: { name: '4-bedroom', min: 1300, max: 2200, width: 50 },
  of: { name: 'Office' },
  sh: { name: 'Shop' },
  ho: { name: 'Hotel room' },
};
/** Hotel rooms. area: the usual size, SF; width: the narrowest. */
export const ROOMS = {
  si: { name: 'Single', area: 270, width: 11.5 },
  tw: { name: 'Twin', area: 335, width: 12.8 },
  ma: { name: 'Master', area: 440, width: 15 },
  ap: { name: 'Apartment', area: 580, width: 20.6 },
};
export const HOMES = ['st', 'b1', 'b2', 'b3', 'b4'];
const NONE = { st: 0, b1: 0, b2: 0, b3: 0, b4: 0 };
export const BEDS = { st: 0, b1: 1, b2: 2, b3: 3, b4: 4 };
export const WORK = ['of', 'sh'];
export const isHome = unit => HOMES.includes(unit.type);
const ORDER = ['b4', 'b3', 'b2', 'b1', 'st'];

const rectArea = r => (r.x1 - r.x0) * (r.y1 - r.y0);
export const unitArea = r => rectArea(r) + (r.extra ? rectArea(r.extra) : 0) + (r.wing ? rectArea(r.wing) : 0);
export const alongX = r => r.side === 'N' || r.side === 'S';
export const unitId = unit => `${unit.floor}-${unit.tag}`;

// Which types a given unit can hold without moving its walls.
const FIT = { st: [300, 12], b1: [500, 17], b2: [750, 28.5], b3: [980, 40], b4: [1250, 50], of: [0, 0], sh: [0, 0] };
const FIT_SHALLOW = { ...FIT, b2: [600, 40], b3: [750, 49], b4: [950, 64] };      // rooms in a single line along the windows
const FIT_CORNER = { ...FIT, b2: [750, 26], b3: [980, 37.1] };                       // the living room has windows on the side too
export const SHALLOW = 18;                           // depth under which FIT_SHALLOW applies
const largest = type => (type === 'b4' ? 2600 : 2000); // above this, a suite no longer works as a single home
const WING_BEDS = 8.8;                               // narrowest bedroom in the wing of an L-shaped home
/** Bedrooms of an L-shaped home: as many as fit go in the wing, the others in the main part. Null when they do not fit. */
export function split(unit, type) {
  const { wing, ...main } = unit, beds = BEDS[type], inWing = Math.min(beds, 3, Math.floor((wing.x1 - wing.x0) / WING_BEDS + 0.01)), rest = beds - inWing;
  return beds && (rest === 0 || allowedTypes(main).includes('b' + rest)) ? { wing: inWing, main: rest } : null;
}
/** Which hotel rooms fit in a unit without moving its walls. */
export function allowedRooms(unit) {
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0, [w, d] = alongX(unit) ? [dx, dy] : [dy, dx], a = w * d;
  if (a < 200 || Math.min(w, d) < 11.5) return [];
  const large = [...(w >= 12.3 && d >= 19.6 && a >= 270 ? ['tw'] : []), ...(a >= 370 && (w >= 19 || (w >= 14.4 && d >= 23)) ? ['ma'] : []), ...(a >= 460 && w >= 20.4 && d >= 18 ? ['ap'] : [])];
  return a <= 480 || !large.length ? ['si', ...large] : large;
}
export function allowedTypes(unit) {
  if (unit.type === 'ho') { const fits = allowedRooms(unit); return (unit.room ? fits.includes(unit.room) : fits.length) ? ['ho'] : []; }      // hotels take whole floors
  if (unit.wing) return Object.keys(FIT).filter(t => WORK.includes(t) || (unitArea(unit) <= largest(t) && split(unit, t)));
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0, [width, depth] = alongX(unit) ? [dx, dy] : [dy, dx];
  const lit = unit.corner && unit.floor > 1, fit = depth < SHALLOW ? FIT_SHALLOW : lit ? FIT_CORNER : FIT;
  return Object.keys(fit).filter(t => unitArea(unit) >= fit[t][0] && width >= fit[t][1] && (WORK.includes(t) || unitArea(unit) <= largest(t)));
}

/** A run of facade that homes can occupy. side: the facade with the windows. corners: whether each end is also glazed. */
export const strip = (side, x0, y0, x1, y1, corners = [false, false]) => ({ side, x0, y0, x1, y1, corners });
/** A run without a corridor behind it, as deep as the outer wall. Its two homes are entered from its ends, by the back wall. */
export const pair = (side, x0, y0, x1, y1) => ({ ...strip(side, x0, y0, x1, y1), gates: true });

const open = (s, floor) => {
  const x = alongX(s);
  return { ...s, floor, length: x ? s.x1 - s.x0 : s.y1 - s.y0, depth: x ? s.y1 - s.y0 : s.x1 - s.x0, units: [], used: 0 };
};
const tooShallow = (type, depth) => depth < SHALLOW && BEDS[type] > 1;      // the search for a mix keeps larger homes out of shallow strips
const CORNER_WIDTH = { b2: 26, b3: 37.1 };             // corner homes have windows on two sides, so they can be narrower
/** Narrowest unit of a type on a strip. i: its place by size; the two largest units take the ends. */
export const minWidth = (type, s, i) => (tooShallow(type, s.depth) ? Infinity : Math.max(s.floor > 1 && s.corners?.[i] ? CORNER_WIDTH[type] ?? TYPES[type].width : TYPES[type].width, TYPES[type].min / s.depth));
const bySize = units => [...units].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
export const needed = (units, s) => (s.gates && units.length > 2 ? Infinity : bySize(units).reduce((sum, t, i) => sum + minWidth(t, s, i), 0));

function pack(mix, strips, tight) {
  for (const type of ORDER) {
    for (let i = 0; i < (mix[type] ?? 0); i++) {
      let best = null, score = -Infinity;
      for (const s of strips) {
        const left = s.length - s.used;
        if (left < TYPES[type].min / s.depth - 1e-6 || needed([...s.units, type], s) > s.length + 1e-6) continue;
        // Loose: even out the strips, the largest homes on the long street facades first. Tight: least leftover.
        const v = tight ? -left * s.depth : left / s.length + (BEDS[type] > 1 && alongX(s) && s.floor > 1 ? 1 : 0);
        if (v > score + 1e-6) { best = s; score = v; }
      }
      if (!best) return false;
      best.units.push(type);
      best.used = needed(best.units, best);
    }
  }
  return true;
}

function place(strips) {
  const units = [], free = [], seen = {};
  const tag = s => { const k = s.floor + s.side; seen[k] = (seen[k] ?? 0) + 1; return `${s.floor === 1 ? 'G' : ''}${s.side}${seen[k]}`; };
  for (const s of strips) {
    // larger units at the ends, smaller ones in the middle
    const head = [], tail = [];
    bySize(s.units).forEach((t, i) => (i % 2 ? tail.unshift([t, i]) : head.push([t, i])));
    const order = [...head, ...tail], list = order.map(([t]) => t), widths = order.map(([t, i]) => minWidth(t, s, i)), caps = list.map(t => TYPES[t].max / s.depth);
    for (let pass = 0; pass < 6; pass++) {   // stretch until the facade is full or the maximum area is reached
      const spare = s.length - widths.reduce((a, b) => a + b, 0);
      const room = widths.map((w, i) => caps[i] - w), total = room.reduce((a, b) => a + b, 0);
      if (spare < 0.01 || total < 0.01) break;
      widths.forEach((w, i) => { widths[i] = w + room[i] * Math.min(1, spare / total); });
    }
    let at = 0;
    const cut = w => {
      const a = at; at += w;
      return alongX(s) ? { x0: s.x0 + a, x1: s.x0 + at, y0: s.y0, y1: s.y1 } : { x0: s.x0, x1: s.x1, y0: s.y0 + a, y1: s.y0 + at };
    };
    list.forEach((type, i) => {
      const lo = i === 0 && s.corners[0], hi = i === list.length - 1 && s.length - at - widths[i] < 1 && s.corners[1];
      units.push({ tag: tag(s), type, side: s.side, floor: s.floor, ...cut(widths[i]), corner: lo || hi, flip: hi && !lo, ...(s.gates && { gate: true, flip: i === 0 }) });
    });
    if (s.length - at > 0.5) free.push({ floor: s.floor, side: s.side, ...cut(s.length - at) });
  }
  return { units, free };
}

/** The line of the facade a unit looks through, and the range it takes along it. */
export const facade = u => (alongX(u) ? { line: u.side === 'S' ? u.y0 : u.y1, lo: 'x0', hi: 'x1' } : { line: u.side === 'W' ? u.x0 : u.x1, lo: 'y0', hi: 'y1' });
/** Moves the walls between neighbors to a pier or a mullion, with the smallest changes that keep every unit large enough. */
function align(units, windows) {
  if (!windows) return units;
  const out = units.map(u => ({ ...u, windows })), rows = {};
  for (const u of out) { const { line, lo, hi } = facade(u); (rows[[u.floor, u.side, line.toFixed(1)]] ??= []).push({ u, line, lo, hi }); }
  for (const row of Object.values(rows)) {
    row.sort((a, b) => a.u[a.lo] - b.u[b.lo]);
    const fits = (x, a, b) => { const u = { ...x.u, [x.lo]: a, [x.hi]: b }; return b - a > 1 && (!u.type || allowedTypes(u).includes(u.type)); };
    // paths[i]: the cheapest ways to place the walls up to unit i, one per position of the wall after it
    let paths = [{ at: row[0].u[row[0].lo], cost: 0, cuts: [] }];
    row.forEach((x, i) => {
      const end = x.u[x.hi], next = row[i + 1], shared = next && Math.abs(next.u[next.lo] - end) < 0.05;
      const list = shared ? stops(windows(x.u.floor, x.u.side, x.line, end)) : null;
      const spots = !list ? [[end, 0]] : [...choices(list, end, -Infinity, Infinity, 5), [end, meets(list, end) ? 0 : 9]];
      const from = i && Math.abs(row[i - 1].u[x.hi] - x.u[x.lo]) >= 0.05 ? x.u[x.lo] : null;      // a gap before this unit
      paths = spots.map(([at, cost]) => {
        let best = null;
        for (const p of paths) { const c = p.cost + cost + (fits(x, from ?? p.at, at) ? 0 : 100); if (!best || c < best.cost) best = { at, cost: c, cuts: [...p.cuts, [from ?? p.at, at]] }; }
        return best;
      });
    });
    const { cuts } = paths.reduce((a, b) => (b.cost < a.cost ? b : a));
    row.forEach((x, i) => { [x.u[x.lo], x.u[x.hi]] = cuts[i]; });
  }
  return out;
}

const attempt = (mix, build) => {
  for (const tight of [false, true]) { const s = build(); if (pack(mix, s, tight)) return s; }
  return null;
};

/** Repeats one floor's mix on every listed level that shares the same strips. mix: one for the floor, or a list with one per strip. */
export function typicalFloors(levels, strips, mix) {
  const s = strips.map(x => open(x, 2));
  if (Array.isArray(mix) ? !s.every((x, i) => pack(mix[i], [x], false)) : !pack(mix, s, false)) throw new Error('The typical floor does not fit');
  const one = place(s).units;
  return levels.flatMap(floor => one.map(u => ({ ...u, floor })));
}

const SHARE = { si: 0.45, tw: 0.35, ma: 0.12, ap: 0.08 };      // the mix of rooms a hotel aims for
/** Gives a unit the room type that fits it, as close as possible to the one it has. */
const fitRoom = u => { const fits = allowedRooms(u), at = Object.keys(ROOMS).indexOf(u.room); return fits.length && !fits.includes(u.room) ? { ...u, room: fits.reduce((a, b) => (Math.abs(Object.keys(ROOMS).indexOf(b) - at) < Math.abs(Object.keys(ROOMS).indexOf(a) - at) ? b : a)) } : u; };
/** Hotel rooms along a run of facade, the largest ones at its ends, the others with their bathrooms back to back. count: rooms of each type so far. */
function rooms(s, count) {
  const width = k => Math.max(ROOMS[k].width, ROOMS[k].area / s.depth), fits = k => allowedRooms({ side: 'S', x0: 0, x1: width(k), y0: 0, y1: s.depth }).includes(k), all = Object.keys(ROOMS).filter(fits);
  let list = [], left = s.length;
  if (s.gates) list = Array.from({ length: 2 }, () => [...all].reverse().find(k => width(k) <= s.length / 2 + 1e-6) ?? 'si');
  else for (;;) {
    const total = Object.values(count).reduce((a, b) => a + b, 0) + 1, open = all.filter(k => width(k) <= left + 1e-6);
    if (!open.length) break;
    const k = open.reduce((a, b) => (SHARE[b] * total - count[b] > SHARE[a] * total - count[a] + 1e-9 ? b : a));
    list.push(k); count[k]++; left -= width(k);
  }
  if (!list.length) { list = ['si']; count.si++; }
  const large = list.filter(k => k === 'ma' || k === 'ap').sort(), small = list.filter(k => k === 'si' || k === 'tw'), half = Math.ceil(large.length / 2), order = s.gates ? list : [...large.slice(0, half), ...small, ...large.slice(half).reverse()];
  const scale = s.gates ? 0 : s.length / order.reduce((a, k) => a + width(k), 0);
  let at = 0;
  return order.map((room, i) => {
    const a = at, b = at = i === order.length - 1 ? s.length : at + (scale ? width(room) * scale : s.length / 2);
    return { type: 'ho', room, side: s.side, floor: s.floor, corner: false, flip: i % 2 === (s.gates ? 0 : 1), ...(s.gates && { gate: true }), ...(alongX(s) ? { x0: s.x0 + a, x1: s.x0 + b, y0: s.y0, y1: s.y1 } : { x0: s.x0, x1: s.x1, y0: s.y0 + a, y1: s.y0 + b }) };
  });
}

/**
 * Layout for a building. plan: { upper: [levels], strips, groundStrips, project: units, projectMix }.
 * groundMixes: the homes of each ground strip in residential use.
 * strips may be a function of the level, for buildings whose levels differ.
 * flex: optional ground-floor units, shops or homes at first, that a click switches. Residential use replaces them with homes.
 * windows: where the windows are (see windows.js), so that the walls between units end on piers or mullions.
 * hotel(n) returns the same layout with hotel rooms on the first n upper floors.
 * guests: ground-floor strips that hold hotel rooms too, once the hotel takes every upper floor.
 * solve(mix, use) returns { units, free, project }, or null when the mix does not fit.
 */
export function makeLayout({ upper, strips, groundStrips, groundMixes, flex: spaces = [], project: drawn, projectMix: given, windows, guests: lobbyFloor = [] }) {
  const project = align(drawn, windows), flex = align(spaces, windows);
  const settled = ({ units, free }) => { const all = align([...units, ...free], windows); return { units: all.slice(0, units.length), free: all.slice(units.length) }; };
  const projectMix = { ...NONE, ...given };
  const ground = () => groundStrips.map(s => open(s, 1));
  const all = () => upper.flatMap(f => (typeof strips === 'function' ? strips(f) : strips).map(s => open(s, f)));
  /** The ground floor as the study fills it, when its homes are the ones asked for: no space is left over. */
  const asDrawn = rest => {
    if (!groundMixes || !HOMES.every(k => rest[k] === groundMixes.reduce((n, m) => n + (m[k] ?? 0), 0))) return null;
    const list = ground();
    return list.every((s, i) => pack(groundMixes[i], [s], false)) ? list : null;
  };
  /** Starts from the study plan and changes as few homes as possible, for mixes that the general search does not fit. */
  const nearProject = (mix, strips) => {
    for (const s of strips) {
      s.units = project.filter(u => u.floor === s.floor && u.side === s.side && u.x0 > s.x0 - 0.1 && u.x1 < s.x1 + 0.1 && u.y0 > s.y0 - 0.1 && u.y1 < s.y1 + 0.1).map(u => u.type);
      s.used = needed(s.units, s);
      if (s.used > s.length + 1e-6) return null;
    }
    const more = {};
    for (const k of HOMES) {
      let extra = strips.reduce((n, s) => n + s.units.filter(t => t === k).length, 0) - (mix[k] ?? 0);
      more[k] = Math.max(0, -extra);
      for (const s of strips) while (extra > 0 && s.units.includes(k)) { s.units.splice(s.units.indexOf(k), 1); s.used = needed(s.units, s); extra--; }
    }
    return pack(more, strips, true) ? strips : null;
  };
  const extra = flex.map(u => ({ ...u, flex: true }));
  const solve = (mix, use) => {
      if (use === 'com') {                  // one open suite per run of facade
        const s = all(), seen = {};
        const units = s.map(x => { const k = x.floor + x.side; seen[k] = (seen[k] ?? 0) + 1; return { tag: `${x.side}${seen[k]}`, type: 'of', side: x.side, floor: x.floor, x0: x.x0, y0: x.y0, x1: x.x1, y1: x.y1, windows, ...(x.gates && { gate: true }) }; });
        return { units: [...extra.map(u => (isHome(u) ? { ...u, type: 'of' } : u)), ...units], free: [], project: false };
      }
      const residential = use === 'res';
      const rest = Object.fromEntries(HOMES.map(k => [k, (mix[k] ?? 0) - projectMix[k]])), more = HOMES.reduce((s, k) => s + rest[k], 0);
      if (HOMES.every(k => rest[k] >= 0) && (more === 0 || residential)) {
        const g = !residential ? [] : (more && asDrawn(rest)) || attempt(rest, ground);
        if (g) { const p = settled(place(g)); return { units: [...(residential ? [] : extra), ...p.units, ...project], free: p.free, project: true }; }
      }
      const build = () => [...all(), ...(residential ? ground() : [])], s = attempt(mix, build) ?? nearProject(mix, build());
      if (!s) return null;
      const { units, free } = settled(place(s));
      return { units: [...(residential ? [] : extra), ...units], free, project: false };
  };
  const known = new Map(), hotels = new Map(), stack = [...upper].sort((a, b) => a - b);
  const hotel = n => {
    if (!n) return self;
    if (!hotels.has(n)) {
      const taken = stack.slice(0, n), off = drawn.filter(u => taken.includes(u.floor));
      const rest = makeLayout({ upper: stack.slice(n), strips, groundStrips, groundMixes, flex: spaces, windows, project: drawn.filter(u => !taken.includes(u.floor)), projectMix: Object.fromEntries(HOMES.map(k => [k, projectMix[k] - off.filter(u => u.type === k).length])) });
      const count = { si: 0, tw: 0, ma: 0, ap: 0 }, guests = align([...(n === stack.length && lobbyFloor.length ? [1] : []), ...taken].flatMap(f => (f === 1 ? lobbyFloor : typeof strips === 'function' ? strips(f) : strips).flatMap(s => rooms(open(s, f), count).map(fitRoom)).map((u, i) => ({ ...u, tag: `${f * 100 + i + 1}` }))), windows).map(fitRoom);
      hotels.set(n, { ...rest, taken, solve: (mix, use) => { const s = rest.solve(mix, use); return s && { ...s, units: [...s.units, ...guests] }; } });
    }
    return hotels.get(n);
  };
  const self = {
    projectMix, hotel, floors: stack.length, taken: [],
    solve(mix, use) {
      const key = use === 'com' ? use : [use, ...HOMES.map(k => mix[k])].join();
      if (!known.has(key)) { if (known.size > 200) known.clear(); known.set(key, solve(mix, use)); }
      return known.get(key);
    },
  };
  return self;
}

/**
 * Sets the number of homes of one type. When they do not fit, the other types give up homes, as few as possible.
 * Returns { mix, removed: { type: homes } }; mix[type] is lower than n only when even an otherwise empty building has no room.
 */
export function trade(solve, now, type, n) {
  const fits = mix => !!solve(mix), others = HOMES.filter(k => k !== type), want = { ...now, [type]: n };
  const result = mix => ({ mix, removed: Object.fromEntries(others.filter(k => mix[k] < now[k]).map(k => [k, now[k] - mix[k]])) });
  if (fits(want)) return result(want);
  const most = [...others].sort((a, b) => now[b] - now[a]);
  for (let out = 1; out <= 4; out++) for (const k of most) if (now[k] >= out && fits({ ...want, [k]: now[k] - out })) return result({ ...want, [k]: now[k] - out });
  // Larger changes take from whichever other type has the most homes left, one at a time.
  const steps = [want];
  for (let mix = want; others.some(k => mix[k]);) { const k = others.reduce((a, b) => (mix[b] > mix[a] ? b : a)); steps.push(mix = { ...mix, [k]: mix[k] - 1 }); }
  const first = (lo, hi, ok) => { while (lo < hi) { const m = (lo + hi) >> 1; if (ok(m)) hi = m; else lo = m + 1; } return lo; };
  const i = first(0, steps.length, m => m === steps.length || fits(steps[m]));
  if (i < steps.length && fits(steps[i])) return result(steps[i]);
  const empty = steps.at(-1), less = first(0, n, x => fits({ ...empty, [type]: n - x }));
  const mix = { ...empty, [type]: n - less };
  return mix[type] > now[type] && fits(mix) ? result(mix) : { mix: now, removed: {}, full: true };
}

const near = (a, b) => Math.abs(a - b) < 0.3;
/** Two units side by side on the same facade become one rectangle. */
function inRow(a, b) {
  const [lo, hi, da, db] = alongX(a) ? ['x0', 'x1', 'y0', 'y1'] : ['y0', 'y1', 'x0', 'x1'];
  if (a.side !== b.side || !near(a[da], b[da]) || !near(a[db], b[db])) return null;
  const [first, last] = a[lo] < b[lo] ? [a, b] : [b, a];
  return near(first[hi], last[lo]) ? { ...first, [hi]: last[hi], corner: first.corner || last.corner, flip: first.gate ? first.flip : !first.corner && last.corner, flex: first.flex && last.flex } : null;
}
export const DOORWAY = [0.7, 3.5];                   // opening between the two parts of an L, from the corridor
/** A unit whose end wall is the front wall of a corner unit: an L, with the corner unit as its wing. */
function inCorner(main, wing) {
  if (main.gate || wing.gate || alongX(main) || !alongX(wing)) return null;
  const south = wing.side === 'S', y = south ? wing.y1 : wing.y0;
  if (!near(south ? main.y0 : main.y1, y)) return null;
  const x0 = main.side === 'E' ? main.x0 + DOORWAY[0] : main.x1 - DOORWAY[1], x1 = x0 + DOORWAY[1] - DOORWAY[0];
  if (x0 < wing.x0 + 0.3 || x1 > wing.x1 - 0.3) return null;
  const flip = (x0 + x1) / 2 < (wing.x0 + wing.x1) / 2, { side, floor } = wing;
  return { ...main, corner: false, flip: south, flex: main.flex && wing.flex, wing: { side, floor, x0: wing.x0, y0: wing.y0, x1: wing.x1, y1: wing.y1, flip, at: flip ? wing.x1 - x1 : x0 - wing.x0 } };
}
/** Joins units of one floor that share walls. The result is one rectangle or an L; null for any other shape. */
export function joinUnits(list) {
  if (list.length < 2 || list.some(u => u.floor !== list[0].floor || u.extra || u.type === 'ho')) return null;
  let parts = list;
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < parts.length && !again; i++) for (let j = 0; j < i; j++) {
      const one = inRow(parts[i], parts[j]);
      if (one) { parts = [one, ...parts.filter((_, k) => k !== i && k !== j)]; again = true; break; }
    }
  }
  const shape = parts.length === 1 ? parts[0] : parts.length === 2 ? inCorner(parts[0], parts[1]) ?? inCorner(parts[1], parts[0]) : null;
  if (!shape) return null;
  const { was, plan, ...unit } = { ...shape, tag: list.map(u => u.tag).join('+'), parts: list };
  const beds = list.filter(isHome).reduce((s, u) => s + Math.max(1, BEDS[u.type]), 0), fits = allowedTypes(unit).filter(t => BEDS[t] > 0);
  unit.type = !beds ? list[0].type : fits.filter(t => BEDS[t] <= beds).pop() ?? fits[0] ?? 'of';
  return unit;
}

export function mixAreas(units) {
  const out = {};
  for (const k of [...HOMES, ...WORK, 'ho']) {
    const list = units.filter(x => x.type === k);
    out[k] = { n: list.length, sf: list.length ? list.reduce((s, x) => s + unitArea(x), 0) / list.length : 0 };
  }
  out.ho.rooms = Object.fromEntries(Object.keys(ROOMS).map(k => { const list = units.filter(x => x.type === 'ho' && x.room === k); return [k, { n: list.length, sf: list.length ? list.reduce((s, x) => s + unitArea(x), 0) / list.length : 0 }]; }));
  return out;
}

// Helpers for building plans
export const poly = (kind, name, ...pts) => ({ kind, name, pts });
export const box = (kind, name, x0, y0, x1, y1) => poly(kind, name, [x0, y0], [x1, y0], [x1, y1], [x0, y1]);
/** Walls around a room, with one door gap: side is where the door is, at is its start along that side. */
export function roomWalls(x0, y0, x1, y1, side, at, door = 3) {
  const t = 0.2, out = [];
  const h = (y, gap) => (gap ? [[x0 - t, y - t, at, y + t], [at + door, y - t, x1 + t, y + t]] : [[x0 - t, y - t, x1 + t, y + t]]);
  const v = (x, gap) => (gap ? [[x - t, y0 - t, x + t, at], [x - t, at + door, x + t, y1 + t]] : [[x - t, y0 - t, x + t, y1 + t]]);
  out.push(...h(y0, side === 'S'), ...h(y1, side === 'N'), ...v(x0, side === 'W'), ...v(x1, side === 'E'));
  return out;
}
