import test from 'node:test';
import assert from 'node:assert/strict';
import { mixAreas, allowedTypes, unitId, unitArea } from '../src/layout.js';
import { calc, DEFAULTS } from '../src/model.js';
import superior from '../src/superior.js';
import rockefeller from '../src/rockefeller.js';
import warnerSwasey from '../src/warner-swasey.js';

const SITES = [superior, rockefeller, warnerSwasey];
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
    for (const a of [0, 0.3, 0.6, 1]) for (const b of [0, 0.3, 0.6, 1]) for (const c of [0, 0.15, 0.4]) for (const use of ['mix', 'res']) {
      const want = [a, b, c].map(x => Math.round(x * total)), s = solve({ st: want[0], b1: want[1], b2: want[2] }, use);
      if (!s) continue;
      const got = mixAreas(s.units);
      assert.deepEqual([got.st.n, got.b1.n, got.b2.n], want);
      noOverlaps(s);
    }
  }
});

test('homes stay clear of stairs, elevators and support rooms', () => {
  for (const s of SITES) for (const unit of s.layout.solve(s.layout.projectMix, 'mix').units.filter(u => u.floor <= 3)) for (const room of s.plan(unit.floor).spaces) {
    const xs = room.pts.map(p => p[0]), ys = room.pts.map(p => p[1]);
    const r = { floor: unit.floor, x0: Math.min(...xs) + 0.3, x1: Math.max(...xs) - 0.3, y0: Math.min(...ys) + 0.3, y1: Math.max(...ys) - 0.3 };
    assert.ok(!crossing(unit, r), `${s.id} ${unitId(unit)} and ${room.name}`);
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
