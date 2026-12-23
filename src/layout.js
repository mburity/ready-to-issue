// Distribuição das unidades. Medidas em pés, no sistema do modelo: x 0–91, y 0–150, rua ao sul (y = 0).
export const TYPES = {
  st: { name: 'Studio', min: 380, max: 650, width: 12 },
  b1: { name: '1 quarto', min: 560, max: 900, width: 17 },
  b2: { name: '2 quartos', min: 760, max: 1250, width: 26 },
};
export const LEVEL_Z = { 1: 3, 2: 15, 3: 27, 4: 39 };
const ORDER = ['b2', 'b1', 'st'];

// side: fachada com janelas. O comprimento corre em x (N, S) ou em y (E, W).
const UPPER = [
  { side: 'N', x0: 1.3, y0: 121.7, x1: 89.7, y1: 148.7 },
  { side: 'S', x0: 1.3, y0: 1.3, x1: 89.7, y1: 28.7 },
  { side: 'E', x0: 66.7, y0: 28.7, x1: 89.7, y1: 121.7 },
  { side: 'W', x0: 1.3, y0: 34.7, x1: 32, y1: 102.7 },
];
const GROUND = [
  { side: 'S', x0: 61.5, y0: 1.3, x1: 89.7, y1: 28.7 },
  { side: 'E', x0: 70.2, y0: 28.7, x1: 89.7, y1: 97.8 },
  { side: 'S', x0: 14.7, y0: 1.3, x1: 43.5, y1: 28.7 },
];

const u = (type, side, x0, y0, x1, y1, extra) => ({ type, side, x0, y0, x1, y1, extra });
const NORTH = [
  u('b2', 'N', 1.3, 121.7, 30.2, 148.7), u('st', 'N', 30.2, 121.7, 45.5, 148.7),
  u('st', 'N', 45.5, 121.7, 60.8, 148.7), u('b2', 'N', 60.8, 121.7, 89.7, 148.7),
];
const SOUTH = [
  u('b2', 'S', 1.3, 1.3, 30.2, 28.7), u('st', 'S', 30.2, 1.3, 45.5, 28.7), u('st', 'S', 45.5, 1.3, 60.8, 28.7),
];
const WEST = [
  u('st', 'W', 1.3, 78, 32, 102.7), u('st', 'W', 1.3, 58.2, 32, 78), u('st', 'W', 1.3, 34.7, 32, 58.2),
];
const EAST = [
  u('st', 'E', 66.7, 108, 89.7, 121.7), u('st', 'E', 66.7, 94.8, 89.7, 108), u('st', 'E', 66.7, 75, 89.7, 94.8),
];
const TYPICAL = [...NORTH, ...SOUTH, u('b2', 'S', 60.8, 1.3, 89.7, 28.7), ...WEST, ...EAST,
  u('st', 'E', 66.7, 52.2, 89.7, 75), u('st', 'E', 66.7, 28.7, 89.7, 52.2)];
// Pavimentos 2, 3 e 4 como estão no modelo do projeto: 35 studios e 12 de dois quartos.
const PROJECT = {
  2: [...NORTH, ...SOUTH, u('b2', 'S', 60.8, 1.3, 89.7, 28.7, { x0: 66.7, y0: 28.7, x1: 89.7, y1: 45.3 }), ...WEST, ...EAST,
    u('st', 'E', 66.7, 45.3, 89.7, 75)],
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
      // Dois quartos pedem fachada longa: primeiro as pontas norte e sul.
      const score = s => (s.length - s.used) / s.length + (type === 'b2' && s.alongX && s.floor > 1 ? 1 : 0);
      const best = open.reduce((a, b) => (score(b) > score(a) + 1e-6 ? b : a));
      best.units.push(type);
      best.used += minWidth(type, best);
    }
  }
  return true;
}

// Alternativa mais apertada, para quando o prédio está quase cheio.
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
  const units = [], free = [];
  for (const s of strips) {
    // unidades maiores nas pontas, menores no meio
    const sorted = [...s.units].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const head = [], tail = [];
    sorted.forEach((t, i) => (i % 2 ? tail.unshift(t) : head.push(t)));
    const list = [...head, ...tail];
    const widths = list.map(t => minWidth(t, s));
    const caps = list.map(t => TYPES[t].max / s.depth);
    for (let pass = 0; pass < 6; pass++) {   // estica até ocupar a fachada ou chegar à área máxima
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
    list.forEach((type, i) => units.push({ type, side: s.side, floor: s.floor, ...rect(widths[i]) }));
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

/** Devolve { units, free, project } ou null quando a composição não cabe. */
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

// Áreas que não são apartamentos
const poly = (kind, name, ...pts) => ({ kind, name, pts });
const box = (kind, name, x0, y0, x1, y1) => poly(kind, name, [x0, y0], [x1, y0], [x1, y1], [x0, y1]);
export const UPPER_SPACES = [
  box('support', 'Serviço', 10.2, 102.7, 32, 115.7), box('support', 'Serviço', 38.3, 97.6, 52.1, 115.7),
  box('support', 'Apoio compartilhado', 38.3, 34.7, 64.8, 62.4),
];
export const GROUND_SPACES = [
  poly('retail', 'Loja leste', [61.5, 1.3], [61.5, 67], [70.2, 67], [70.2, 97.8], [73.6, 97.8], [73.6, 128], [89.7, 128], [89.7, 1.3]),
  poly('retail', 'Loja oeste', [14.7, 1.3], [14.7, 56.2], [1.3, 56.2], [1.3, 91.4], [10.2, 91.4], [10.2, 115.7], [12.5, 115.7],
    [12.5, 124], [55.9, 124], [55.9, 94], [46, 94], [46, 67], [43.5, 67], [43.5, 1.3]),
  poly('lobby', 'Entrada residencial', [43.5, 1.3], [43.5, 67], [61.5, 67], [61.5, 1.3]),
  box('support', 'Escada', 1.3, 115.7, 12.5, 148.7), box('support', 'Bicicletas', 12.5, 129.3, 31.2, 148.7),
  box('support', 'Serviços do prédio', 31.2, 129.3, 58.1, 148.7), box('support', 'Serviço', 73.6, 128, 89.7, 148.7),
  box('support', 'Carga', 1.3, 1.3, 14.7, 31.3), box('support', 'Lixo', 1.3, 31.3, 14.7, 56.2),
];
