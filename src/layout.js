// Unit layout, shared by every building. Feet, in plan: x to the east, y away from the main street.
export const TYPES = {
  st: { name: 'Studio', min: 380, max: 650, width: 12 },
  b1: { name: '1-bedroom', min: 560, max: 900, width: 17 },
  b2: { name: '2-bedroom', min: 760, max: 1250, width: 26 },
  b3: { name: '3-bedroom', min: 1000, max: 1700, width: 37 },
  b4: { name: '4-bedroom', min: 1300, max: 2200, width: 47 },
  of: { name: 'Office' },
  sh: { name: 'Shop' },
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
const FIT = { st: [300, 12], b1: [500, 17], b2: [750, 26], b3: [980, 37], b4: [1250, 47], of: [0, 0], sh: [0, 0] };
const FIT_SHALLOW = { ...FIT, b2: [700, 36], b3: [900, 47], b4: [1150, 64] };      // rooms in a single line along the windows
export const SHALLOW = 18;                           // depth under which FIT_SHALLOW applies
const largest = type => (type === 'b4' ? 2600 : 2000); // above this, a suite no longer works as a single home
const WING_BEDS = 8.8;                               // narrowest bedroom in the wing of an L-shaped home
/** Bedrooms of an L-shaped home: as many as fit go in the wing, the others in the main part. Null when they do not fit. */
export function split(unit, type) {
  const { wing, ...main } = unit, beds = BEDS[type], inWing = Math.min(beds, 3, Math.floor((wing.x1 - wing.x0) / WING_BEDS + 0.01)), rest = beds - inWing;
  return beds && (rest === 0 || allowedTypes(main).includes('b' + rest)) ? { wing: inWing, main: rest } : null;
}
export function allowedTypes(unit) {
  if (unit.wing) return Object.keys(FIT).filter(t => WORK.includes(t) || (unitArea(unit) <= largest(t) && split(unit, t)));
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0, [width, depth] = alongX(unit) ? [dx, dy] : [dy, dx];
  const fit = depth < SHALLOW ? FIT_SHALLOW : FIT;
  return Object.keys(fit).filter(t => unitArea(unit) >= fit[t][0] && width >= fit[t][1] && (WORK.includes(t) || unitArea(unit) <= largest(t)));
}

/** A run of facade that homes can occupy. side: the facade with the windows. corners: whether each end is also glazed. */
export const strip = (side, x0, y0, x1, y1, corners = [false, false]) => ({ side, x0, y0, x1, y1, corners });

const open = (s, floor) => {
  const x = alongX(s);
  return { ...s, floor, length: x ? s.x1 - s.x0 : s.y1 - s.y0, depth: x ? s.y1 - s.y0 : s.x1 - s.x0, units: [], used: 0 };
};
const tooShallow = (type, depth) => depth < SHALLOW && BEDS[type] > 1;      // the search for a mix keeps larger homes out of shallow strips
const minWidth = (type, s) => (tooShallow(type, s.depth) ? Infinity : Math.max(TYPES[type].width, TYPES[type].min / s.depth));

function pack(mix, strips, tight) {
  for (const type of ORDER) {
    for (let i = 0; i < (mix[type] ?? 0); i++) {
      let best = null, score = -Infinity;
      for (const s of strips) {
        const w = minWidth(type, s), left = s.length - s.used;
        if (left < w - 1e-6) continue;
        // Loose: even out the strips, the largest homes on the long street facades first. Tight: least leftover.
        const v = tight ? -left * s.depth : left / s.length + (BEDS[type] > 1 && alongX(s) && s.floor > 1 ? 1 : 0);
        if (v > score + 1e-6) { best = s; score = v; }
      }
      if (!best) return false;
      best.units.push(type);
      best.used += minWidth(type, best);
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
    [...s.units].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).forEach((t, i) => (i % 2 ? tail.unshift(t) : head.push(t)));
    const list = [...head, ...tail], widths = list.map(t => minWidth(t, s)), caps = list.map(t => TYPES[t].max / s.depth);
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
      units.push({ tag: tag(s), type, side: s.side, floor: s.floor, ...cut(widths[i]), corner: lo || hi, flip: hi && !lo });
    });
    if (s.length - at > 0.5) free.push({ floor: s.floor, side: s.side, ...cut(s.length - at) });
  }
  return { units, free };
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

/**
 * Layout for a building. plan: { upper: [levels], strips, groundStrips, project: units, projectMix }.
 * strips may be a function of the level, for buildings whose levels differ.
 * flex: optional ground-floor units, shops or homes at first, that a click switches. Residential use replaces them with homes.
 * solve(mix, use) returns { units, free, project }, or null when the mix does not fit.
 */
export function makeLayout({ upper, strips, groundStrips, flex = [], project, projectMix: given }) {
  const projectMix = { ...NONE, ...given };
  const ground = () => groundStrips.map(s => open(s, 1));
  const all = () => upper.flatMap(f => (typeof strips === 'function' ? strips(f) : strips).map(s => open(s, f)));
  /** Starts from the study plan and changes as few homes as possible, for mixes that the general search does not fit. */
  const nearProject = (mix, strips) => {
    for (const s of strips) {
      s.units = project.filter(u => u.floor === s.floor && u.side === s.side && u.x0 > s.x0 - 0.1 && u.x1 < s.x1 + 0.1 && u.y0 > s.y0 - 0.1 && u.y1 < s.y1 + 0.1).map(u => u.type);
      s.used = s.units.reduce((sum, t) => sum + minWidth(t, s), 0);
      if (s.used > s.length + 1e-6) return null;
    }
    const more = {};
    for (const k of HOMES) {
      let extra = strips.reduce((n, s) => n + s.units.filter(t => t === k).length, 0) - (mix[k] ?? 0);
      more[k] = Math.max(0, -extra);
      for (const s of strips) while (extra > 0 && s.units.includes(k)) { s.units.splice(s.units.indexOf(k), 1); s.used -= minWidth(k, s); extra--; }
    }
    return pack(more, strips, true) ? strips : null;
  };
  const extra = flex.map(u => ({ ...u, flex: true }));
  const solve = (mix, use) => {
      if (use === 'com') {                  // one open suite per run of facade
        const s = all(), seen = {};
        const units = s.map(x => { const k = x.floor + x.side; seen[k] = (seen[k] ?? 0) + 1; return { tag: `${x.side}${seen[k]}`, type: 'of', side: x.side, floor: x.floor, x0: x.x0, y0: x.y0, x1: x.x1, y1: x.y1 }; });
        return { units: [...extra.map(u => (isHome(u) ? { ...u, type: 'of' } : u)), ...units], free: [], project: false };
      }
      const residential = use === 'res';
      const rest = Object.fromEntries(HOMES.map(k => [k, (mix[k] ?? 0) - projectMix[k]])), more = HOMES.reduce((s, k) => s + rest[k], 0);
      if (HOMES.every(k => rest[k] >= 0) && (more === 0 || residential)) {
        const g = residential ? attempt(rest, ground) : [];
        if (g) { const p = place(g); return { units: [...(residential ? [] : extra), ...p.units, ...project], free: p.free, project: true }; }
      }
      const build = () => [...all(), ...(residential ? ground() : [])], s = attempt(mix, build) ?? nearProject(mix, build());
      if (!s) return null;
      const { units, free } = place(s);
      return { units: [...(residential ? [] : extra), ...units], free, project: false };
  };
  const known = new Map();
  return {
    projectMix,
    solve(mix, use) {
      const key = use === 'com' ? use : [use, ...HOMES.map(k => mix[k])].join();
      if (!known.has(key)) { if (known.size > 200) known.clear(); known.set(key, solve(mix, use)); }
      return known.get(key);
    },
  };
}

const near = (a, b) => Math.abs(a - b) < 0.3;
/** Two units side by side on the same facade become one rectangle. */
function inRow(a, b) {
  const [lo, hi, da, db] = alongX(a) ? ['x0', 'x1', 'y0', 'y1'] : ['y0', 'y1', 'x0', 'x1'];
  if (a.side !== b.side || !near(a[da], b[da]) || !near(a[db], b[db])) return null;
  const [first, last] = a[lo] < b[lo] ? [a, b] : [b, a];
  return near(first[hi], last[lo]) ? { ...first, [hi]: last[hi], corner: first.corner || last.corner, flip: !first.corner && last.corner, flex: first.flex && last.flex } : null;
}
export const DOORWAY = [0.7, 3.5];                   // opening between the two parts of an L, from the corridor
/** A unit whose end wall is the front wall of a corner unit: an L, with the corner unit as its wing. */
function inCorner(main, wing) {
  if (alongX(main) || !alongX(wing)) return null;
  const south = wing.side === 'S', y = south ? wing.y1 : wing.y0;
  if (!near(south ? main.y0 : main.y1, y)) return null;
  const x0 = main.side === 'E' ? main.x0 + DOORWAY[0] : main.x1 - DOORWAY[1], x1 = x0 + DOORWAY[1] - DOORWAY[0];
  if (x0 < wing.x0 + 0.3 || x1 > wing.x1 - 0.3) return null;
  const flip = (x0 + x1) / 2 < (wing.x0 + wing.x1) / 2, { side, floor } = wing;
  return { ...main, corner: false, flip: south, flex: main.flex && wing.flex, wing: { side, floor, x0: wing.x0, y0: wing.y0, x1: wing.x1, y1: wing.y1, flip, at: flip ? wing.x1 - x1 : x0 - wing.x0 } };
}
/** Joins units of one floor that share walls. The result is one rectangle or an L; null for any other shape. */
export function joinUnits(list) {
  if (list.length < 2 || list.some(u => u.floor !== list[0].floor || u.extra)) return null;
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
  for (const k of [...HOMES, ...WORK]) {
    const list = units.filter(x => x.type === k);
    out[k] = { n: list.length, sf: list.length ? list.reduce((s, x) => s + unitArea(x), 0) / list.length : 0 };
  }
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
