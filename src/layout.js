// Unit layout. Feet, in the model's coordinates: x 0–91, y 0–150, street to the south (y = 0).
export const TYPES = {
  st: { name: 'Studio', min: 380, max: 650, width: 12 },
  b1: { name: '1-bedroom', min: 560, max: 900, width: 17 },
  b2: { name: '2-bedroom', min: 760, max: 1250, width: 26 },
};
export const LEVEL_Z = { 1: 3, 2: 15, 3: 27, 4: 39 };
const ORDER = ['b2', 'b1', 'st'];

// side: the facade with the windows. Length runs along x (N, S) or y (E, W).
const UPPER = [
  { side: 'N', x0: 1.3, y0: 121.7, x1: 89.7, y1: 148.7 },
  { side: 'S', x0: 1.3, y0: 1.3, x1: 89.7, y1: 28.7 },
  { side: 'E', x0: 66.7, y0: 28.7, x1: 89.7, y1: 121.7 },
  { side: 'W', x0: 1.3, y0: 34.7, x1: 32, y1: 98.4 },
];
const GROUND = [
  { side: 'S', x0: 61.5, y0: 1.3, x1: 89.7, y1: 28.7 },
  { side: 'E', x0: 70.2, y0: 28.7, x1: 89.7, y1: 97.8 },
  { side: 'S', x0: 14.7, y0: 1.3, x1: 43.5, y1: 28.7 },
];

const u = (tag, type, side, x0, y0, x1, y1, extra) => ({ tag, type, side, x0, y0, x1, y1, extra });
const NORTH = [
  u('N1', 'b2', 'N', 1.3, 121.7, 30.2, 148.7), u('N2', 'st', 'N', 30.2, 121.7, 45.5, 148.7),
  u('N3', 'st', 'N', 45.5, 121.7, 60.8, 148.7), u('N4', 'b2', 'N', 60.8, 121.7, 89.7, 148.7),
];
const SOUTH = [
  u('S1', 'b2', 'S', 1.3, 1.3, 30.2, 28.7), u('S2', 'st', 'S', 30.2, 1.3, 45.5, 28.7), u('S3', 'st', 'S', 45.5, 1.3, 60.8, 28.7),
];
const WEST = [
  u('W1', 'st', 'W', 1.3, 78, 32, 98.4), u('W2', 'st', 'W', 1.3, 58.2, 32, 78), u('W3', 'st', 'W', 1.3, 34.7, 32, 58.2),
];
const EAST = [
  u('E1', 'st', 'E', 66.7, 108, 89.7, 121.7), u('E2', 'st', 'E', 66.7, 94.8, 89.7, 108), u('E3', 'st', 'E', 66.7, 75, 89.7, 94.8),
];
const TYPICAL = [...NORTH, ...SOUTH, u('S4', 'b2', 'S', 60.8, 1.3, 89.7, 28.7), ...WEST, ...EAST,
  u('E4', 'st', 'E', 66.7, 52.2, 89.7, 75), u('E5', 'st', 'E', 66.7, 28.7, 89.7, 52.2)];
// Levels 2 to 4 as drawn in the project: 35 studios and 12 two-bedrooms.
const PROJECT = {
  2: [...NORTH, ...SOUTH, u('S4', 'b2', 'S', 60.8, 1.3, 89.7, 28.7, { x0: 66.7, y0: 28.7, x1: 89.7, y1: 45.3 }), ...WEST, ...EAST,
    u('E4', 'st', 'E', 66.7, 45.3, 89.7, 75)],
  3: TYPICAL, 4: TYPICAL,
};
export const PROJECT_MIX = { st: 35, b1: 0, b2: 12 };

const rectArea = r => (r.x1 - r.x0) * (r.y1 - r.y0);
export const unitArea = r => rectArea(r) + (r.extra ? rectArea(r.extra) : 0);

const makeStrip = (s, floor) => {
  const alongX = s.side === 'N' || s.side === 'S';
  return { ...s, floor, alongX, length: alongX ? s.x1 - s.x0 : s.y1 - s.y0, depth: alongX ? s.y1 - s.y0 : s.x1 - s.x0, units: [], used: 0 };
};
const minWidth = (type, strip) => Math.max(TYPES[type].width, TYPES[type].min / strip.depth);

function pack(mix, strips) {
  for (const type of ORDER) {
    for (let i = 0; i < mix[type]; i++) {
      const open = strips.filter(s => s.length - s.used >= minWidth(type, s) - 1e-6);
      if (!open.length) return false;
      // Two-bedrooms need a long facade: north and south first.
      const score = s => (s.length - s.used) / s.length + (type === 'b2' && s.alongX && s.floor > 1 ? 1 : 0);
      const best = open.reduce((a, b) => (score(b) > score(a) + 1e-6 ? b : a));
      best.units.push(type);
      best.used += minWidth(type, best);
    }
  }
  return true;
}

// Tighter fallback for when the building is almost full.
function packTight(mix, strips) {
  for (const type of ORDER) {
    for (let i = 0; i < mix[type]; i++) {
      const open = strips.filter(s => s.length - s.used >= minWidth(type, s) - 1e-6);
      if (!open.length) return false;
      const waste = s => (s.length - s.used - minWidth(type, s)) * s.depth + minWidth(type, s) * s.depth;
      const best = open.reduce((a, b) => (waste(b) < waste(a) ? b : a));
      best.units.push(type);
      best.used += minWidth(type, best);
    }
  }
  return true;
}

function place(strips) {
  const units = [], free = [], seen = {};
  const counter = s => (seen[s.floor + s.side] = (seen[s.floor + s.side] ?? 0) + 1);
  for (const s of strips) {
    // larger units at the ends, smaller ones in the middle
    const sorted = [...s.units].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const head = [], tail = [];
    sorted.forEach((t, i) => (i % 2 ? tail.unshift(t) : head.push(t)));
    const list = [...head, ...tail];
    const widths = list.map(t => minWidth(t, s));
    const caps = list.map(t => TYPES[t].max / s.depth);
    for (let pass = 0; pass < 6; pass++) {   // stretch until the facade is full or the maximum area is reached
      const spare = s.length - widths.reduce((a, b) => a + b, 0);
      const room = widths.map((w, i) => caps[i] - w), total = room.reduce((a, b) => a + b, 0);
      if (spare < 0.01 || total < 0.01) break;
      widths.forEach((w, i) => { widths[i] = w + room[i] * Math.min(1, spare / total); });
    }
    let at = 0;
    const rect = w => {
      const a = at; at += w;
      return s.alongX ? { x0: s.x0 + a, x1: s.x0 + at, y0: s.y0, y1: s.y1 } : { x0: s.x0, x1: s.x1, y0: s.y0 + a, y1: s.y0 + at };
    };
    list.forEach((type, i) => units.push({ tag: `${s.floor === 1 ? 'G' : ''}${s.side}${counter(s)}`, type, side: s.side, floor: s.floor, ...rect(widths[i]) }));
    if (s.length - at > 0.5) free.push({ floor: s.floor, side: s.side, ...rect(s.length - at) });
  }
  return { units, free };
}

const tryPack = (mix, build) => [pack, packTight].reduce((ok, fn) => {
  if (ok) return ok;
  const strips = build();
  return fn(mix, strips) ? strips : null;
}, null);
const groundStrips = () => GROUND.map(s => makeStrip(s, 1));
const upperStrips = () => [2, 3, 4].flatMap(f => UPPER.map(s => makeStrip(s, f)));

/** Returns { units, free, project }, or null when the mix does not fit. */
export function solve(mix, residentialOnly) {
  const rest = { st: mix.st - PROJECT_MIX.st, b1: mix.b1, b2: mix.b2 - PROJECT_MIX.b2 };
  const more = rest.st + rest.b1 + rest.b2;
  if (rest.st >= 0 && rest.b2 >= 0 && (more === 0 || residentialOnly)) {
    const ground = residentialOnly ? tryPack(rest, groundStrips) : [];
    if (ground) {
      const g = place(ground);
      const units = [2, 3, 4].flatMap(f => PROJECT[f].map(x => ({ ...x, floor: f })));
      return { units: [...g.units, ...units], free: g.free, project: true };
    }
  }
  const strips = tryPack(mix, () => [...upperStrips(), ...(residentialOnly ? groundStrips() : [])]);
  return strips && { ...place(strips), project: false };
}

export function mixAreas(units) {
  const out = {};
  for (const k of ORDER) {
    const list = units.filter(x => x.type === k);
    out[k] = { n: list.length, sf: list.length ? list.reduce((s, x) => s + unitArea(x), 0) / list.length : 0 };
  }
  return out;
}

// Which types a given unit can hold without moving its walls.
const FIT = { st: [300, 12], b1: [500, 17], b2: [750, 26] };
export function allowedTypes(unit) {
  const along = unit.side === 'N' || unit.side === 'S' ? unit.x1 - unit.x0 : unit.y1 - unit.y0;
  return ['st', 'b1', 'b2'].filter(t => unitArea(unit) >= FIT[t][0] && along >= FIT[t][1]);
}
export const unitId = unit => `${unit.floor}-${unit.tag}`;

// Side windows per level, read from the model (y ranges).
const WINDOWS = {
  2: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [125.2, 130.2]],
    E: [[17.4, 22.4], [52.9, 57.1], [67.2, 70.9], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
  3: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [98.8, 104.4], [107.7, 113.3], [125.2, 130.2]],
    E: [[17.4, 22.4], [32.5, 35.5], [38.1, 41.9], [57.1, 60.9], [67.6, 71.3], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
  4: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [98.8, 104.4], [107.7, 113.3], [125.2, 130.2]],
    E: [[17.4, 22.4], [32.5, 35.5], [38.1, 41.9], [58.5, 61.5], [67.2, 70.9], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
};
/** Windows on the long side facades; null on the north and south facades, which are glazed end to end. */
export function sideWindows(unit) {
  const list = WINDOWS[unit.floor]?.[unit.side];
  return list ? list.filter(([a, b]) => (a + b) / 2 > unit.y0 && (a + b) / 2 < unit.y1).length : null;
}

// Spaces that are not homes
const poly = (kind, name, ...pts) => ({ kind, name, pts });
const box = (kind, name, x0, y0, x1, y1) => poly(kind, name, [x0, y0], [x1, y0], [x1, y1], [x0, y1]);
const CORE = [box('lift', 'Elevator', 46.4, 67.4, 52.4, 80.4), box('lift', 'Elevator', 46.4, 80.7, 52.4, 93.7), box('stair', 'Stair 1', 52.7, 67.4, 60.5, 93.7)];
export const UPPER_SPACES = [
  ...CORE,
  box('stair', 'Stair 2', 1.3, 98.6, 10, 115.6), box('support', 'Service room', 10.3, 98.6, 31.9, 115.6),
  box('support', 'Service room', 38.4, 99.6, 60.6, 115.6), box('support', 'Shared support room', 38.4, 34.8, 60.6, 61.4),
];
export const GROUND_SPACES = [
  poly('retail', 'East retail', [61.5, 1.3], [61.5, 67.2], [60.9, 67.2], [60.9, 94], [55.9, 94], [55.9, 124], [73.6, 124], [73.6, 128], [89.7, 128], [89.7, 1.3]),
  poly('retail', 'West retail', [14.7, 1.3], [14.7, 56.2], [1.3, 56.2], [1.3, 91.4], [10.2, 91.4], [10.2, 115.7], [12.5, 115.7],
    [12.5, 124], [55.9, 124], [55.9, 94], [46, 94], [46, 67], [43.5, 67], [43.5, 1.3]),
  poly('lobby', 'Residential lobby', [43.5, 1.3], [43.5, 67], [61.5, 67], [61.5, 1.3]),
  ...CORE,
  box('stair', 'Stair 2', 1.3, 91.7, 10, 115.6), box('support', 'Bike room', 12.5, 129.3, 31.2, 148.7),
  box('support', 'Building services', 31.2, 129.3, 58.1, 148.7), box('support', 'Service room', 73.6, 128, 89.7, 148.7),
  box('support', 'Loading', 1.3, 1.3, 14.7, 31.3), box('support', 'Refuse', 1.3, 31.3, 14.7, 56.2),
];
