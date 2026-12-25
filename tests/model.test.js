import test from 'node:test';
import assert from 'node:assert/strict';
import { mixAreas, allowedTypes, allowedRooms, facade, trade, HOMES, unitId, unitArea, joinUnits, isHome } from '../src/layout.js';
import { stops, meets } from '../src/windows.js';
import PARCELS from '../src/parcels.js';
import { page, stamp } from '../tools/version.mjs';
import { calc, DEFAULTS } from '../src/model.js';
import { TIERS, tierOf, ratesOf } from '../src/hotel.js';
import { development, running, yearly } from '../src/breakdown.js';
import { layouts, unitSize, wingLayout } from '../src/furniture.js';
import superior from '../src/superior.js';
import rockefeller from '../src/rockefeller.js';
import warnerSwasey from '../src/warner-swasey.js';
import richman from '../src/richman.js';
import payne from '../src/payne.js';
import oldRiver from '../src/old-river.js';
import marion from '../src/marion.js';
import broadway from '../src/broadway.js';
import erieview from '../src/erieview.js';
import east17th from '../src/east-17th.js';
import columbus from '../src/columbus.js';
import lorain from '../src/lorain.js';
import vega from '../src/vega.js';
import stoneBlock from '../src/stone-block.js';
import schofield from '../src/schofield.js';
import johnsonBlock from '../src/johnson-block.js';
import liberty from '../src/liberty.js';
import bloch from '../src/bloch.js';
import rootMcbride from '../src/root-mcbride.js';
import rose from '../src/rose.js';
import superior1231 from '../src/superior-1231.js';
import artcraft from '../src/artcraft.js';
import unionTrust from '../src/union-trust.js';
import huronNinth from '../src/huron-ninth.js';
import landmark from '../src/landmark.js';
import east40th from '../src/east-40th.js';
import arcade from '../src/arcade.js';
import mayCompany from '../src/may-company.js';
import halle from '../src/halle.js';
import blanket from '../src/blanket.js';
import josephFeiss from '../src/joseph-feiss.js';
import bingham from '../src/bingham.js';
import westernReserve from '../src/western-reserve.js';
import perryPayne from '../src/perry-payne.js';
import park from '../src/park.js';
import hoyt from '../src/hoyt.js';
import caxton from '../src/caxton.js';
import superiorBuilding from '../src/superior-building.js';

const SITES = [superior, rockefeller, warnerSwasey, richman, payne, oldRiver, superiorBuilding, caxton, hoyt, park, perryPayne, westernReserve, bingham, josephFeiss, blanket, halle, mayCompany, arcade, east40th, landmark, huronNinth, unionTrust, artcraft, marion, rose, superior1231, bloch, rootMcbride, johnsonBlock, liberty, stoneBlock, schofield, broadway, erieview, east17th, columbus, lorain, vega].flatMap(s => s.designs?.map(d => d.site) ?? [s]);      // every design option
const T = { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true, retailSpace: true };
const P = { ...DEFAULTS, ...superior.finance.inputs };
const project = superior.layout.solve(superior.layout.projectMix, 'mix').units;
const areas = mixAreas(project), run = (p, t, a = areas) => calc(p, t, a, superior.finance);

const crossing = (a, b) => a.floor === b.floor && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.01 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.01;
function noOverlaps({ units, free }) {
  const floors = {};
  for (const x of [...units, ...free]) (floors[x.floor] ??= []).push(x);
  for (const list of Object.values(floors)) list.forEach((a, i) => list.slice(0, i).forEach(b => assert.ok(!crossing(a, b), `${a.floor}: ${a.tag} and ${b.tag}`)));
  assert.equal(new Set(units.map(unitId)).size, units.length);
}

test('every accepted mix has the homes asked for, without overlaps', () => {
  for (const { layout: { solve, projectMix: m }, residentialMix, id } of SITES) {
    assert.ok(solve(m, 'mix').project, id); assert.ok(solve(residentialMix, 'res').project, id);
    noOverlaps(solve(m, 'com'));
    const total = m.st + m.b1 + m.b2;
    for (const a of [0, 0.3, 0.6, 1]) for (const b of [0, 0.3, 0.6, 1]) for (const c of [0, 0.15, 0.4]) for (const e of [0, 0.1, 0.25]) for (const use of ['mix', 'res']) {
      const want = [a, b, c, e].map(x => Math.round(x * total)), s = solve({ st: want[0], b1: want[1], b2: want[2], b3: want[3] }, use);
      if (!s) continue;
      const got = mixAreas(s.units.filter(x => !x.flex));
      assert.deepEqual([got.st.n, got.b1.n, got.b2.n, got.b3.n], want);
      noOverlaps(s);
    }
  }
});

/** Rooms with several corners: looks for a point of the home inside the room. */
const within = (pts, x, y) => pts.reduce((on, [x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; return (y0 > y) !== (y1 > y) && x < x0 + (x1 - x0) * (y - y0) / (y1 - y0) ? !on : on; }, false);
const touches = (u, pts) => { for (let x = u.x0 + 0.4; x < u.x1; x += 1) for (let y = u.y0 + 0.4; y < u.y1; y += 1) if (within(pts, x, y)) return true; return false; };

test('homes stay clear of stairs, elevators and support rooms', () => {
  for (const s of SITES) for (const unit of s.layout.solve(s.layout.projectMix, 'mix').units.filter(u => u.floor <= 3 || u.floor === 15)) for (const room of s.plan(unit.floor).spaces) {
    const xs = room.pts.map(p => p[0]), ys = room.pts.map(p => p[1]);
    const r = { floor: unit.floor, x0: Math.min(...xs) + 0.3, x1: Math.max(...xs) - 0.3, y0: Math.min(...ys) + 0.3, y1: Math.max(...ys) - 0.3 };
    assert.ok(!crossing(unit, r) || !touches(unit, room.pts), `${s.id} ${unitId(unit)} and ${room.name}`);
  }
});

test('a home can become an office or a shop, and its income changes with it', () => {
  const unit = project[0];
  assert.ok(allowedTypes(unit).includes('of') && allowedTypes(unit).includes('sh'));
  const before = run(P, T), office = run(P, T, mixAreas(project.map((x, i) => (i ? x : { ...x, type: 'of' }))));
  assert.equal(office.n, before.n - 1);
  assert.ok(Math.abs(office.officeRent - unitArea(unit) * P.or) < 0.01);
  assert.notEqual(office.irr, before.irr);
});

test('commercial use keeps the historic credits and drops the ones that need homes', () => {
  for (const s of SITES) {
    const r = calc({ ...DEFAULTS, ...s.finance.inputs, aff: 100 }, { ...T, lihtc: true }, mixAreas(s.layout.solve(null, 'com').units), s.finance);
    assert.equal(r.n, 0); assert.equal(r.cra, false); assert.equal(r.lihtc, 0); assert.ok(r.fed > 0 && r.officeRent > 0);
    assert.ok(Number.isFinite(r.profit) && Number.isFinite(r.noi));
  }
});

test('incentives only count with the minimum share of controlled rent', () => {
  assert.equal(run({ ...P, aff: 20 }, T).cra, false);
  assert.equal(run({ ...P, aff: 25 }, T).cra, true);
  assert.equal(run({ ...P, aff: 35 }, { ...T, lihtc: true }).lihtc, 0);
  assert.ok(run({ ...P, aff: 40 }, { ...T, lihtc: true }).lihtc > 0);
});

test('turning off a credit, the exemption or the shops lowers the return', () => {
  const base = run(P, T).irr;
  for (const off of [{ cra: false }, { ohio: false }, { fed: false, ohio: false }, { retail: false }]) assert.ok(run(P, { ...T, ...off }).irr < base);
});

test('money put in, received and profit add up year by year', () => {
  for (const t of [T, { ...T, lihtc: true }, { ...T, fed: false, ohio: false, cra: false, retail: false }]) for (const hard of [60, 120.89, 260]) for (const ltv of [0, 12.5, 60]) {
    const r = run({ ...P, aff: 40, hard, ltv }, t);
    r.flows.forEach((f, i) => {
      assert.ok(Math.min(f.put, f.rent, f.credit, f.sale) >= 0);
      assert.ok(Math.abs(f.rent + f.credit + f.sale - f.put - r.cash[i]) < 0.01, `${2027 + i}`);
    });
    assert.ok(Math.abs(r.received - r.putIn - r.profit) < 0.01);
  }
});

test('grants lower what the investor puts in and keep the yearly totals consistent', () => {
  const a = run(P, T), b = run({ ...P, grant: 2e6 }, T), c = run({ ...P, grant: 3e7 }, T);
  assert.ok(Math.abs(a.putIn - b.putIn - 2e6) < 1 && b.irr > a.irr);
  for (const f of c.flows) assert.ok(Math.min(f.put, f.rent, f.credit, f.sale) >= 0);
  assert.equal(c.equity, 0);
});

/** Furniture inside the home and off the walls, and a way from the entry at [u, v] to every door. */
function walkable(key, w, d, start, { name, boxes, walls, doors }) {
  const real = boxes.filter(b => b.mat !== 'tile' && b.mat !== 'rug');
  for (const b of real) {
    assert.ok(b.u0 >= 0.19 && b.v0 >= 0.19 && b.u1 <= w - 0.19 && b.v1 <= d - 0.19, `${key} ${name}: ${b.mat} leaves the home`);
    for (const q of walls) assert.ok(!(b.u0 < q[2] - 0.03 && b.u1 > q[0] + 0.03 && b.v0 < q[3] - 0.03 && b.v1 > q[1] + 0.03), `${key} ${name}: ${b.mat} crosses a wall`);
  }
  // walk half a foot at a time, as a person 1.6 feet wide
  const g = 0.25, r = 0.8, W = Math.ceil(w / g), D = Math.ceil(d / g), things = [...walls, ...real.filter(b => b.z1 > 0.4).map(b => [b.u0, b.v0, b.u1, b.v1])], block = new Uint8Array(W * D);
  for (const [a, b, c, e] of [...things, [-9, -9, 0.2, d + 9], [w - 0.2, -9, w + 9, d + 9], [-9, d - 0.2, w + 9, d + 9]]) for (let i = Math.max(0, Math.ceil((a - r) / g - 0.5)); i < Math.min(W, (c + r) / g - 0.5); i++) for (let j = Math.max(0, Math.ceil((b - r) / g - 0.5)); j < Math.min(D, (e + r) / g - 0.5); j++) block[i + j * W] = 1;
  const next = [Math.floor(start / g) + W * 4];
  assert.ok(!block[next[0]], `${key} ${name}: entry blocked`);
  while (next.length) {
    const p = next.pop(), i = p % W;
    if (p < 0 || p >= W * D || block[p]) continue;
    block[p] = 2; if (i) next.push(p - 1); if (i < W - 1) next.push(p + 1); next.push(p - W, p + W);
  }
  for (const [x, y] of doors) assert.equal(block[Math.floor(x / g) + W * Math.floor(y / g)], 2, `${key} ${name}: no way to the door at ${x.toFixed(1)}, ${y.toFixed(1)}`);
  return (x, y) => block[Math.floor(x / g) + W * Math.floor(y / g)] === 2;
}

test('furniture stays inside the home, off the walls and out of the way of the doors', () => {
  const seen = new Set();
  for (const s of SITES) for (const mix of [s.layout.projectMix, s.residentialMix, { st: 6, b1: 8, b2: 6, b3: 3, b4: 2 }]) for (const use of ['mix', 'res', 'com']) for (const u of s.layout.solve(mix, use)?.units ?? []) for (const type of allowedTypes(u)) {
    const unit = { ...u, type }, [w, d] = unitSize(unit), key = [type, w.toFixed(1), d.toFixed(1), u.corner && u.floor > 1].join();
    if (seen.has(key)) continue;
    seen.add(key);
    const list = layouts(unit); assert.ok(list.length, key);
    if (isHome(unit) && !unit.gate) assert.ok(list.length > 1, `${key} has one layout only`);
    for (const l of list) walkable(key, w, d, l.entry, l);
  }
});

test('units that share a wall join into one, with room for its furniture', () => {
  const seen = new Set(), types = new Set();
  let corners = 0;
  for (const s of SITES) for (const [mix, use] of [[s.layout.projectMix, 'mix'], [s.residentialMix, 'res'], [null, 'com']]) {
    const units = s.layout.solve(mix, use).units, pairs = units.flatMap((a, i) => units.slice(0, i).filter(b => b.floor === a.floor).map(b => [b, a])).filter(joinUnits);
    const more = pairs.flatMap(p => units.filter(x => x.floor === p[0].floor && !p.includes(x)).map(x => [...p, x])).filter(joinUnits);
    for (const list of [...pairs, ...more]) {
      const one = joinUnits(list), [w, d] = unitSize(one);
      assert.ok(Math.abs(unitArea(one) - list.reduce((sum, u) => sum + unitArea(u), 0)) < 2, unitId(one));
      assert.ok(allowedTypes(one).includes(one.type), unitId(one));
      for (const type of allowedTypes(one)) {
        const unit = { ...one, type }, key = [s.id, unitId(unit), type, w.toFixed(1), d.toFixed(1)].join(), same = [type, w.toFixed(1), d.toFixed(1), unit.corner, unit.wing && [unit.wing.at, ...unitSize(unit.wing)].map(x => x.toFixed(1))].join();
        if (seen.has(same)) continue;
        seen.add(same); types.add(type);
        const plans = layouts(unit); assert.ok(plans.length, key);
        for (const l of plans) {
          const reach = walkable(key, w, d, l.entry, l);
          if (unit.wing) assert.ok(reach(w - 1.2, 2.1), `${key} ${l.name}: no way to the wing`);
        }
        if (unit.wing) { corners++; const [gw, gd] = unitSize(unit.wing); walkable(key + ' wing', gw, gd, unit.wing.at + 1.4, wingLayout(unit)); }
      }
    }
  }
  assert.ok(types.has('b4') && corners);
  const [a, b, c] = ['3-W1', '3-W2', '3-N1'].map(id => project.find(u => unitId(u) === id));
  assert.equal(joinUnits([a, c]), null); assert.equal(joinUnits([a, { ...b, floor: 4 }]), null);
});

test('homes have one bathroom up to three bedrooms and two with four', () => {
  const baths = (type, w, d) => layouts({ type, side: 'S', floor: 2, x0: 0, x1: w, y0: 0, y1: d }).map(l => l.boxes.filter(b => b.mat === 'tile').length);
  for (const [type, w, n] of [['st', 20, 1], ['b1', 26, 1], ['b2', 40, 1], ['b3', 50, 1], ['b4', 60, 2]]) assert.deepEqual([...new Set(baths(type, w, 26))], [n], type);
  assert.deepEqual([...new Set(baths('b3', 58, 15.4))], [1]); assert.deepEqual([...new Set(baths('b4', 80, 15.4))], [2]);
});

test('more homes of a type, sooner or later, take the place of another type', () => {
  for (const { layout: { solve, projectMix }, id } of SITES) for (const k of HOMES) {
    if (['superior-1231', 'liberty', 'broadway', 'east-17th'].includes(id) && k === 'b4') continue;      // its longest facade is too short for one
    if (id === 'east-17th' && k === 'b3') continue;
    if (id === 'liberty' && k === 'b1') continue;      // every home already has one bedroom
    const step = Math.max(1, Math.round(HOMES.reduce((n, q) => n + (projectMix[q] ?? 0), 0) / 10));      // one at a time in small buildings
    let now = { ...projectMix }, traded = 0;
    for (let i = 0; i < 400; i++) {
      const { mix, removed, full } = trade(m => solve(m, 'mix'), now, k, now[k] + step);
      if (full) break;
      assert.ok(mix[k] > now[k] && mix[k] <= now[k] + step); traded += Object.keys(removed).length; now = mix;
    }
    assert.ok(traded > 0, `${id} ${k}`);
    const { mix, full } = trade(m => solve(m, 'mix'), projectMix, k, 5000);      // a number typed in, far too large
    assert.ok(!full && mix[k] > projectMix[k] && solve(mix, 'mix'), `${id} ${k}`);
  }
});

test('walls between homes and inside them end on a pier, a mullion or a step', () => {
  for (const s of SITES) {
    let ok = 0, all = 0;
    for (const u of s.layout.solve(s.layout.projectMix, 'mix').units) {
      assert.ok(allowedTypes(u).includes(u.type), `${s.id} ${unitId(u)} is too small`);
      const { line, lo, hi } = facade(u), list = stops(s.windows(u.floor, u.side, line, (u[lo] + u[hi]) / 2)), [w, d] = unitSize(u);
      if (!list) continue;
      all += 2; ok += meets(list, u[lo]) + meets(list, u[hi]);
      for (const l of layouts(u)) for (const [a, , b, end] of l.walls) {
        if (Math.abs(end - d) < 0.01 && b - a < 0.4) assert.ok(meets(list, u.flip ? u[hi] - (a + b) / 2 : u[lo] + (a + b) / 2), `${s.id} ${unitId(u)} ${l.name}`);
      }
    }
    assert.ok(ok / all > (s.design === 'real' ? 0.7 : 0.8), `${s.id}: ${ok} of ${all}`);      // the homes of a real project are fixed, so more walls end with a step
  }
});

test('every building has a parcel, and the neighbors stay out of the model', () => {
  for (const s of SITES) { const p = PARCELS[s.id]; assert.ok((s.id === 'landmark' || (p.lot.length && p.sf > 3000)) && p.roads.length, s.id); }  // the Landmark shares stacked parcels, so it has no lot line
});

test('the version stamp is up to date (run npm run version)', () => assert.equal(stamp(page()), page()));

test('the cost lines add up to the model, year by year', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1, `${a} and ${b}`);
  for (const s of SITES) for (const use of ['mix', 'com']) for (const lihtc of [false, true]) for (const extra of [{}, { hard: 0 }, { price: 9e7 }]) {
    const p = { ...DEFAULTS, ...s.finance.inputs, aff: 60, ...extra }, r = calc(p, { ...T, lihtc }, mixAreas(s.layout.solve(use === 'com' ? null : s.layout.projectMix, use).units), s.finance);
    const lines = development(r), run = running(r);
    near(lines.reduce((a, x) => a + x.total, 0), r.cost);
    r.spent.forEach((x, i) => near(lines.reduce((a, l) => a + l.years[i], 0), x * r.cost));
    for (const l of lines) { near(l.years.reduce((a, b) => a + b), l.total); assert.ok(l.years.every(v => v > -0.01), l.name); }
    near(run.noi, r.noi); near(yearly(r)[0].noi, r.noi);
  }
});

test('every cost input changes the cost or the operating result, and the return with it', () => {
  const base = run({ ...P, aff: 40 }, { ...T, lihtc: true });
  for (const k of ['close', 'cont', 'design', 'env', 'legal', 'permits', 'fin', 'hold', 'mkt', 'suits', 'devfee', 'lfee', 'win', 'fixed']) {
    const more = run({ ...P, aff: 40, [k]: P[k] * 1.5 + 5 }, { ...T, lihtc: true });
    assert.ok(more.cost > base.cost, k); assert.notEqual(more.irr, base.irr, k);
  }
  for (const k of ['staff', 'repair', 'util', 'ins', 'reserve', 'lease', 'mgmt', 'ptax']) {
    const more = run({ ...P, aff: 40, [k]: P[k] * 1.5 + 1 }, { ...T, lihtc: true });
    assert.ok(more.noi < base.noi, k); assert.ok(more.irr < base.irr, k);
  }
  assert.ok(run({ ...P, cont: 15 }, T).fed > run(P, T).fed);      // contingency counts for the historic credits
});

test('Superior Lofts opens with the numbers of its final presentation', () => {
  const r = run(P, T), near = (a, b, d = 1) => assert.ok(Math.abs(a - b) <= d, `${a}, not ${b}`), line = name => development(r).find(x => x.name === name).total;
  near(r.cost, 11016766); near(r.cost - r.credits, 7711689); near(r.fed, 1366232); near(r.ohio, 1938845); near(r.noi, 536574); near(r.loan, 958168); near(r.debt, 72675); near(r.sale, 8886794); near(r.npv, -332627);
  near(r.irr, 0.073831, 1e-6); near(r.lp.irr, 0.078624, 1e-6); near(r.lp.multiple, 1.6561, 1e-4); near(r.lp.equity, 9052738); near(r.putIn, 10058597); near(r.multiple, 1.6527, 1e-4); near(r.yoc, 0.069579, 1e-6);
  [-430350, -7091614, -2153027, 3154171, 753243, 496576, 513654, 531244, 549361, 568023, 587243, 607041, 8479758].forEach((x, i) => near(r.cash[i], x));
  near(line('Hard costs'), 7599680); near(line('Architecture and engineering'), 691697); near(line('Hard cost contingency'), 614132); near(line('New windows'), 85837);
  assert.deepEqual([r.n, areas.st.n, areas.b2.n], [47, 35, 12]);
  // Its own tests of one input at a time.
  for (const [p, all, lp] of [[{ vac: 5 }, 7.75, 8.21], [{ price: 1092000, fixed: P.fixed + 0.02 * (1092000 - P.price) }, null, 7.15]]) { const x = run({ ...P, ...p }, T); if (all) near(x.irr * 100, all, 0.006); near(x.lp.irr * 100, lp, 0.02); }
});

test('Rockefeller: laundry rooms follow the number of homes, with one gym on level 15', () => {
  const upper = homes => rockefeller.levels.map((_, i) => i + 1).filter(f => f > 1 && rockefeller.plan(f, homes).spaces.some(x => x.name === 'Laundry'));
  for (const [homes, rooms] of [[0, 0], [70, 0], [71, 1], [272, 3], [351, 5]]) assert.equal(upper(homes).length, rooms, `${homes} homes`);
  assert.deepEqual(rockefeller.levels.map((_, i) => i + 1).filter(f => rockefeller.plan(f, 300).spaces.some(x => x.name === 'Gym')), [15]);
});

test('hotel floors replace the homes of whole floors, in every building', () => {
  for (const s of SITES) for (const n of [1, s.layout.floors]) {
    const plan = s.layout.hotel(n), { units, free } = plan.solve(plan.projectMix, 'mix'), rooms = units.filter(u => u.type === 'ho');
    noOverlaps({ units, free });
    assert.ok(rooms.length && plan.taken.length === n, s.id);
    for (const u of units.filter(x => plan.taken.includes(x.floor))) assert.equal(u.type, 'ho');
    const seen = new Set();
    for (const u of rooms) { const [w, d] = unitSize(u), key = [u.room, w.toFixed(1), d.toFixed(1)].join(); if (seen.has(key)) continue; seen.add(key); assert.ok(allowedTypes(u).includes('ho'), `${s.id} ${unitId(u)} ${key}`); for (const room of allowedRooms(u)) { const list = layouts({ ...u, room }); assert.equal(list.length, 1); for (const l of list) walkable(`${s.id} ${room} ${key}`, w, d, l.entry, l); } }
    const r = calc({ ...DEFAULTS, ...s.finance.inputs }, T, mixAreas(units), { ...s.finance, floors: s.levels.length }), lines = development(r), o = running(r);
    assert.equal(r.rooms, rooms.length); assert.equal(Object.values(mixAreas(units).ho.rooms).reduce((a, x) => a + x.n, 0), rooms.length); assert.ok(rooms.every(u => allowedRooms(u).includes(u.room))); assert.ok(r.hotelRent > 0 && Math.abs(o.noi - r.noi) < 1 && Math.abs(lines.reduce((a, x) => a + x.total, 0) - r.cost) < 1);
  }
});

test('hotel rooms earn the rate of their type, by class of building, below five stars', () => {
  const one = room => ({ ho: { n: 1, sf: 330, rooms: { [room]: { n: 1, sf: 330 } } } }), rent = (room, p = {}) => calc({ ...DEFAULTS, ...p }, T, one(room), { sf: 330, retail: 0 }).hotelRent;
  assert.ok(Math.abs(rent('tw') - DEFAULTS.htw * DEFAULTS.hocc * 3.65) < 1e-6);
  assert.ok(rent('si') < rent('tw') && rent('tw') < rent('ma') && rent('ma') < rent('ap') && rent('ap', { hap: 300 }) > rent('ap'));
  assert.deepEqual([tierOf('rose', 10), tierOf('hoyt', 4), tierOf('vega', 3)], [TIERS.upup, TIERS.up, TIERS.mid]);
  for (const s of SITES) {
    const t = tierOf(s.id, s.levels.length), plan = s.layout.hotel(s.layout.floors), mix = mixAreas(plan.solve(plan.projectMix, 'mix').units), r = calc({ ...DEFAULTS, ...ratesOf(t) }, T, mix, s.finance);
    assert.ok(Math.abs(r.nightly / t.rate - 1) < 0.05, `${s.id} ${r.nightly}`);
  }
});

test('a shopping mall counts in rent, costs, taxes and value, only while the shops are on', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1, `${a} and ${b}`), mix = mixAreas(superior.layout.solve(superior.layout.projectMix, 'mix').units);
  const at = (mall, p = {}, t = {}) => calc({ ...P, ...p }, { ...T, tmud: true, ...t }, mix, { ...superior.finance, mall, floors: 20 }), none = at(0), r = at(50000), off = at(50000, {}, { retail: false });
  assert.ok(DEFAULTS.mr < DEFAULTS.cr && none.mall === 0 && r.mall === 50000 && off.mall === 0 && off.parts.mall === 0 && off.mallRent === 0);
  near(r.cost - none.cost, DEFAULTS.mfit * 50000); near(r.mallRent, DEFAULTS.mr * 50000);
  near(r.noi - none.noi, (50000 * (DEFAULTS.mr * (1 - DEFAULTS.mvac / 100) * (1 - DEFAULTS.mgmt / 100) - DEFAULTS.mex) * 1.03 ** 3) - (none.taxSaved - r.taxSaved) * 1.03 ** 3);
  assert.ok(r.taxSaved < none.taxSaved && at(50000, { aff: 40 }, { lihtc: true }).lihtc < at(0, { aff: 40 }, { lihtc: true }).lihtc);
  const better = { mr: 14, mvac: 10 }; assert.ok(at(50000, better).noi > r.noi && at(50000, better).sale > r.sale);
  for (const x of [r, off, at(50000, better, { lihtc: true })]) { near(running(x).noi, x.noi); near(development(x).reduce((a, l) => a + l.total, 0), x.cost); }
  assert.ok(development(r).some(l => l.name === 'Mall fit-out and escalators') && running(r).costs.some(l => l.name === 'Mall operating expenses'));
  for (const k of ['mr', 'mvac', 'mex', 'mfit']) assert.notEqual(at(50000, { [k]: DEFAULTS[k] / 2 }).irr, r.irr, k);
});

test('each incentive follows the size, the uses and the taxes of the building', () => {
  const small = run(P, { ...T, tmud: true, tif: true, port: true, city: true }), none = run(P, { ...T, fed: false, ohio: false, cra: false });
  assert.ok(small.need.tmud && small.tmud === 0);
  assert.ok(run(P, { ...T, port: true }).cost < run(P, T).cost && run(P, { ...T, city: true }).equity < run(P, T).equity - 1e6);
  // the TIF only counts what the abatement leaves
  const both = run(P, { ...T, tif: true }), alone = run(P, { ...T, cra: false, tif: true });
  assert.ok(both.tif > 0 && both.tif < alone.tif && both.tif + both.taxSaved < 0.6 * P.ptax * superior.finance.sf + alone.tif);
  assert.ok(both.irr > run(P, T).irr && none.irr < run(P, T).irr);
  const big = (extra, t = {}, a = areas) => calc({ ...P, ...extra }, { ...T, tmud: true, ...t }, a, { sf: 400000, retail: 5000, floors: 9 });
  assert.ok(Math.abs(big({}).tmud - 0.9 * 0.1 * (big({}).cost - big({}).parts.purchase)) < 1);
  assert.equal(big({ hard: 900 }).tmud, 20e6 * 0.9);
  assert.ok(big({}, { retail: false }).need.tmud);                   // homes alone are one use
  assert.equal(run({ ...P, tmudAward: 7e6 }, { ...T, tmud: true }).tmud, 6.3e6);
  assert.ok(run({ ...P, ohioMax: 1e6 }, T).ohio < 1e6);
  assert.ok(Math.abs(run({ ...P, aff: 60, lihtcMax: 1e5 }, { ...T, lihtc: true }).lihtc - 1e6 * P.lihtcPrice) < 1);
});

test('Leisy Bottling Plant: Commercial is a hotel in the whole building, with rooms on every floor', () => {
  const inns = vega.designs.filter(d => d.tab === 'hotel');
  assert.equal(inns.length, 2); assert.ok(vega.designs.some(d => !d.tab));
  for (const { site } of inns) {
    const plan = site.layout.hotel(site.layout.floors), { units } = plan.solve(plan.projectMix, 'com'), r = calc({ ...DEFAULTS, ...site.finance.inputs }, T, mixAreas(units), site.finance);
    assert.deepEqual([...new Set(units.map(u => u.floor))].sort(), [1, 2, 3]); assert.ok(units.every(u => u.type === 'ho' && allowedRooms(u).includes(u.room)));
    assert.equal(r.n, 0); assert.equal(r.offices, 0); assert.equal(r.rooms, units.length); assert.equal(new Set(units.map(unitId)).size, units.length);
  }
});

test('the bar and bistro sells all year inside and in season on the terrace, and its lines add up', () => {
  const bistro = { inside: 30, terrace: 40, sf: 800 }, mix = mixAreas([]), run = (more = {}, p = {}) => calc({ ...DEFAULTS, ...p }, T, { ...mix, st: { n: 20, sf: 500 } }, { sf: 20000, retail: 0, ...more });
  const none = run(), r = run({ bistro }), sales = DEFAULTS.bsale * (30 * DEFAULTS.bin + 40 * DEFAULTS.bout);
  assert.ok(Math.abs(r.cafeSales - sales) < 1e-6 && none.cafeSales === 0);
  assert.ok(Math.abs(development(r).reduce((s, x) => s + x.total, 0) - r.cost) < 1 && Math.abs(running(r).noi - r.noi) < 1);
  for (const [k, v] of [['bin', 0], ['bout', 0], ['bsale', 10], ['bcost', 95], ['bfit', 9000], ['bcap', 20]]) assert.ok(run({ bistro }, { [k]: v }).irr < r.irr, k);
});

test('4180 Lorain: Commercial has a public gym, a bistro and hotel rooms on the two upper floors', () => {
  const { site } = lorain.designs.find(d => d.tab === 'hotel'), plan = site.layout.hotel(site.layout.floors), { units } = plan.solve(plan.projectMix, 'com');
  assert.deepEqual([...new Set(units.map(u => u.floor))].sort(), [3, 4]); assert.ok(units.every(u => u.type === 'ho'));
  const at = p => calc({ ...DEFAULTS, ...site.finance.inputs, ...p }, T, mixAreas(units), site.finance), r = at();
  assert.equal(r.gymSales, DEFAULTS.gmem * DEFAULTS.gdue * 12); assert.ok(r.cafeSales > 0 && r.hotelRent > 0 && r.n === 0);
  assert.ok(Math.abs(development(r).reduce((s, x) => s + x.total, 0) - r.cost) < 1 && Math.abs(running(r).noi - r.noi) < 1);
  for (const [k, v] of [['gmem', 100], ['gdue', 20], ['gcost', 95], ['gfit', 90], ['gcap', 20]]) assert.ok(at({ [k]: v }).irr < r.irr, k);
  assert.ok(!lorain.finance.gym && !lorain.finance.bistro && !lorain.outdoor);
});
