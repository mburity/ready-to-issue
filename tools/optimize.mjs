// Finds the unit mix with the best return for every design option and writes it to src/best.js: npm run optimize [building ...]
// Studios earn the most rent per square foot, so without limits every plan would be studios only. The limits below keep a mix that can be rented to more than one kind of household.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { TYPES, HOMES, minWidth, needed, allowedTypes, alongX, facade, mixAreas, unitId } from '../src/layout.js';
import { stops, meets } from '../src/windows.js';
import { layouts, unitSize } from '../src/furniture.js';
import { calc, controlledRent, marketRent, DEFAULTS, HOME_COSTS, BATHS } from '../src/model.js';

const LIMITS = { studios: 0.45, family: 0.2, three: 0.1 };      // most studios, fewest homes with two or more bedrooms, most 3-bedrooms
const TIGHT = 0.95;
const START = { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true, retailSpace: true };
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);

/** What one home earns in a year, after what it costs to run. */
function earns(site, net = 1) {
  const p = { ...DEFAULTS, ...site.finance.inputs, ...site.start.p }, t = { ...START, ...site.start.t }, share = p.aff / 100, cost = HOME_COSTS.reduce((s, k) => s + p[k], 0) + p.mkt * 0.09, wet = k => (p.kit + p.bath * BATHS[k]) * (1 + (p.cont + p.design) / 100) * 0.09 * net;
  return (type, sf) => 12 * ((1 - share) * marketRent(p, type, sf) + share * controlledRent(p, t, type, sf)) * (0.99 - p.vac / 100) * (1 - p.mgmt / 100) - cost - wet(type);
}
/** Every mix that fits a strip, best first: { mix, value, n: homes by type }. Only the best one for each set of counts. */
function candidates(strip, value) {
  const x = alongX(strip), length = x ? strip.x1 - strip.x0 : strip.y1 - strip.y0, depth = x ? strip.y1 - strip.y0 : strip.x1 - strip.x0, s = { ...strip, floor: 2, length, depth }, out = [];
  const most = k => Math.floor(length / (TYPES[k].min / depth) + 1e-6);
  for (let c = 0; c <= Math.min(5, most('b3')); c++) for (let b = 0; b <= most('b2'); b++) for (let a = 0; a <= most('b1'); a++) for (let q = 0; q <= most('st'); q++) {
    const n = [q, a, b, c], list = [...Array(c).fill('b3'), ...Array(b).fill('b2'), ...Array(a).fill('b1'), ...Array(q).fill('st')];
    if (!list.length) continue;
    const need = needed(list, s);
    if (need > length + 1e-6) break;
    if (length > 60 && need > length * TIGHT) break;                                     // room to move walls to the piers
    const widths = list.map((t, i) => minWidth(t, s, i)), room = list.map((t, i) => Math.max(0, TYPES[t].max / depth - widths[i])), total = room.reduce((p, r) => p + r, 0), k = total ? Math.min(1, (length - need) / total) : 0;
    out.push({ n, mix: { st: q, b1: a, b2: b, b3: c }, value: list.reduce((sum, t, i) => sum + value(t, (widths[i] + room[i] * k) * depth), 0) });
  }
  return out.sort((a, b) => b.value - a.value);
}
const over = n => { const all = n.reduce((a, b) => a + b, 0), few = 0.6; return Math.max(0, n[0] - LIMITS.studios * all - few) + Math.max(0, LIMITS.family * all - n[2] - n[3] - few) + Math.max(0, n[3] - LIMITS.three * all - few); };

/** Picks one candidate per strip: the most income with the limits kept over the whole building. */
function pick(lists, weights) {
  let best = null;
  const grid = [0, 400, 800, 1200, 1600, 2200, 3000, 4500, 7000];
  for (const ls of grid) for (const lf of grid) for (const l3 of grid) {
    const now = lists.map(list => { let top = null, v = -Infinity; for (const c of list) { const w = c.value - ls * c.n[0] + lf * (c.n[2] + c.n[3]) - l3 * c.n[3]; if (w > v) { v = w; top = c; } } return top; });
    improve(now);
  }
  function improve(now) {
    now = [...now];
    const count = () => now.reduce((s, c, i) => add(s, c.n, weights[i]), [0, 0, 0, 0]), score = n => now.reduce((s, c, i) => s + c.value * weights[i], 0) - 20000 * over(n);
    let n = count(), v = score(n);
    for (let again = true, turns = 0; again && turns < 6; turns++) {
      again = false;
      lists.forEach((list, i) => { for (const c of list.slice(0, 160)) { const old = now[i]; if (c === old) continue; now[i] = c; const m = add(add(n, old.n, -weights[i]), c.n, weights[i]), w = score(m); if (w > v + 1) { v = w; n = m; again = true; } else now[i] = old; } });
    }
    if (!best || v > best.v) best = { v, now, n };
  }
  return best;
}
/** Homes that break a rule: too small, a wall that ends on a pane, or no layout. */
function faults(site, turn) {
  const { units, project } = site.layout.solve(site.layout.projectMix, 'mix'), bad = new Set();
  let ok = 0, all = 0;
  for (const u of units.filter(x => !x.flex)) {
    const { line, lo, hi } = facade(u), list = stops(site.windows(u.floor, u.side, line, (u[lo] + u[hi]) / 2)), d = unitSize(u)[1];
    if (!allowedTypes(u).includes(u.type)) { bad.add(u); continue; }
    if (!list) continue;
    const on = meets(list, u[lo]) + meets(list, u[hi]); all += 2; ok += on;
    for (const l of layouts(u)) for (const [a, , b, end] of l.walls) if (Math.abs(end - d) < 0.01 && b - a < 0.4 && !meets(list, u.flip ? u[hi] - (a + b) / 2 : u[lo] + (a + b) / 2)) bad.add(u);
  }
  if (all && ok / all < 0.82) {                                                          // too many walls between homes miss the piers: change one strip at a time, a different one each turn
    const off = units.filter(x => { if (x.flex) return false; const { line, lo, hi } = facade(x), list = stops(site.windows(x.floor, x.side, line, (x[lo] + x[hi]) / 2)); return list && !(meets(list, x[lo]) && meets(list, x[hi])); });
    if (off.length) bad.add(off[turn * 7 % off.length]);
  }
  return { bad: [...bad], project };
}
export const returnOf = site => {
  const p = { ...DEFAULTS, ...site.finance.inputs, ...site.start.p }, t = { ...START, ...site.start.t };
  return calc(p, t, mixAreas(site.layout.solve(site.layout.projectMix, 'mix').units), site.finance);
};
const holds = (s, u) => u.side === s.side && u.x0 > s.x0 - 0.1 && u.x1 < s.x1 + 0.1 && u.y0 > s.y0 - 0.1 && u.y1 < s.y1 + 0.1;

/** The best mix, counting kitchens and bathrooms once in full and once after the historic credits that repay part of them. */
export function optimize(site) {
  const found = [1, 0.6].map(net => search(site, earns(site, net))).filter(Boolean), clean = found.filter(x => !x.bad);
  return (clean.length ? clean : found).sort((a, b) => returnOf(b.site).irr - returnOf(a.site).irr)[0] ?? null;
}

function search(site, value) {
  const items = site.homes.flatMap((h, g) => h.strips.map((strip, i) => ({ g, i, strip, levels: h.levels })));
  const lists = items.map(x => candidates(x.strip, value));
  for (let turn = 0; turn < 90; turn++) {
    const { now } = pick(lists, items.map(x => x.levels.length)), mixes = site.homes.map((h, g) => h.strips.map((_, i) => now[items.findIndex(x => x.g === g && x.i === i)].mix));
    const made = site.redraw(mixes), { bad } = faults(made, turn);
    if (!bad.length) return { mixes, site: made };
    let cut = false;
    items.forEach((x, k) => { if (bad.some(u => x.levels.includes(u.floor) && holds(x.strip, u)) && lists[k].length > 4) { lists[k] = lists[k].filter(c => c !== now[k]); cut = true; } });
    if (!cut) return { mixes, site: made, bad: bad.map(unitId) };
  }
  return null;
}

if (process.argv[1]?.endsWith('optimize.mjs')) {
  const file = new URL('../src/best.js', import.meta.url), BEST = structuredClone((await import(file)).default);
  const wanted = process.argv.slice(2), names = wanted.length ? wanted : readdirSync(new URL('../src/', import.meta.url)).map(f => f.slice(0, -3)).filter(f => /designs\(|study\(\{/.test(readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')) && f !== 'study');
  for (const name of names) {
    const first = (await import(`../src/${name}.js`)).default;
    const options = first.designs?.filter(d => d.tab !== 'hotel') ?? [{ key: 'plan', site: first }];
    for (const k of Object.keys(BEST[first.id] ?? {})) if (!options.some(d => d.key === k)) delete BEST[first.id][k];
    for (const d of options) {
      const old = d.site;
      if (!old.redraw || d.key === 'real') continue;               // a published program keeps its own mix
      const got = optimize(old);
      if (!got) { console.log(`${first.id}/${d.key}: no mix fits the limits, kept as drawn`); continue; }
      const r = returnOf(got.site), was = returnOf(old).irr;
      if (r.irr <= was || got.bad) { console.log(`${first.id}/${d.key}: the mix in use returns ${(was * 100).toFixed(2)}, kept`); continue; }
      const m = got.site.layout.projectMix;
      (BEST[first.id] ??= {})[d.key] = got.mixes.map(list => list.map(x => Object.fromEntries(Object.entries(x).filter(([, n]) => n))));
      console.log(`${first.id}/${d.key}: ${r.n} homes (${HOMES.map(k => m[k] ?? 0).join(' ')}), IRR ${(was * 100).toFixed(2)} -> ${(r.irr * 100).toFixed(2)}${got.bad ? ' FAULTS ' + got.bad : ''}`);
    }
  }
  const text = Object.entries(BEST).sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, list]) => `  '${id}': {\n${Object.entries(list).map(([k, v]) => `    ${k}: ${JSON.stringify(v).replaceAll('"', '')},`).join('\n')}\n  },`).join('\n');
  writeFileSync(file, `// The starting unit mix of every design option, one per run of facade. Written by tools/optimize.mjs.\nexport default {\n${text}\n};\n`);
}
