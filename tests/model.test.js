import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, mixAreas, PROJECT_MIX } from '../src/layout.js';
import { calc, DEFAULTS } from '../src/model.js';

const T = { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true, retailSpace: true };
const areas = mixAreas(solve(PROJECT_MIX, false).units);

test('every accepted mix has the homes asked for, without overlaps', () => {
  for (let st = 0; st < 70; st += 5) for (let b1 = 0; b1 < 45; b1 += 4) for (let b2 = 0; b2 < 33; b2 += 3) for (const res of [false, true]) {
    const s = solve({ st, b1, b2 }, res);
    if (!s) continue;
    const m = mixAreas(s.units);
    assert.deepEqual([m.st.n, m.b1.n, m.b2.n], [st, b1, b2]);
    const all = [...s.units, ...s.free];
    all.forEach((a, i) => all.slice(0, i).forEach(b => assert.ok(a.floor !== b.floor ||
      Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) < 0.01 || Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) < 0.01)));
  }
});

test('incentives only count with the minimum share of controlled rent', () => {
  assert.equal(calc({ ...DEFAULTS, aff: 20 }, T, areas).cra, false);
  assert.equal(calc({ ...DEFAULTS, aff: 25 }, T, areas).cra, true);
  assert.equal(calc({ ...DEFAULTS, aff: 35 }, { ...T, lihtc: true }, areas).lihtc, 0);
  assert.ok(calc({ ...DEFAULTS, aff: 40 }, { ...T, lihtc: true }, areas).lihtc > 0);
});

test('turning off a credit, the exemption or the shops lowers the return', () => {
  const base = calc(DEFAULTS, T, areas).irr;
  for (const off of [{ cra: false }, { ohio: false }, { fed: false, ohio: false }, { retail: false }]) assert.ok(calc(DEFAULTS, { ...T, ...off }, areas).irr < base);
});

test('money put in, received and profit add up year by year', () => {
  for (const t of [T, { ...T, lihtc: true }, { ...T, fed: false, ohio: false, cra: false, retail: false }]) for (const hard of [60, 120.89, 260]) for (const ltv of [0, 12.5, 60]) {
    const r = calc({ ...DEFAULTS, aff: 40, hard, ltv }, t, areas);
    r.flows.forEach((f, i) => {
      assert.ok(Math.min(f.put, f.rent, f.credit, f.sale) >= 0);
      assert.ok(Math.abs(f.rent + f.credit + f.sale - f.put - r.cash[i]) < 0.01, `${2027 + i}`);
    });
    assert.ok(Math.abs(r.received - r.putIn - r.profit) < 0.01);
  }
});
