import test from 'node:test';
import assert from 'node:assert/strict';
import { calc, DEFAULTS } from '../src/model.js';
import { mixAreas } from '../src/layout.js';
import rose from '../src/rose.js';
import warnerSwasey from '../src/warner-swasey.js';
import blanket from '../src/blanket.js';
import huronNinth from '../src/huron-ninth.js';
import johnsonBlock from '../src/johnson-block.js';
import liberty from '../src/liberty.js';
import rockefeller from '../src/rockefeller.js';

// Published figures: homes on the upper floors by type, or their number, and total cost in dollars. Sources are in the notes of each building.
const REAL = [
  [rose, 171, 78979317], [warnerSwasey, { st: 24, b1: 72, b2: 16, b3: 0 }, 64.11e6], [blanket, { st: 0, b1: 12, b2: 42, b3: 6 }, 41e6],
  [huronNinth, 28, 19466538], [johnsonBlock, 54, 17081790], [liberty, 20, 11e6], [rockefeller, null, 100e6],
];
const T = { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true, retailSpace: true };
const units = s => s.layout.solve(s.layout.projectMix, 'mix').units;

test('buildings with a real project open with its homes and its published cost', () => {
  for (const [s, homes, cost] of REAL) {
    const r = calc({ ...DEFAULTS, ...s.finance.inputs, ...s.start.p }, { ...T, ...s.start.t }, mixAreas(units(s)), s.finance);
    if (typeof homes === 'number') assert.equal(r.n, homes, s.id);
    else if (homes) for (const [k, n] of Object.entries(homes)) assert.equal(s.layout.projectMix[k], n, `${s.id} ${k}`);
    if (homes) assert.equal(s.design, 'real', s.id);
    assert.ok(Math.abs(r.cost / cost - 1) < 0.002, `${s.id}: ${Math.round(r.cost)}`);
  }
});

test('Warner & Swasey follows the drawing of the architect: 28 homes per floor, about 17,000 SF', () => {
  const floor = units(warnerSwasey).filter(u => u.floor === 3), sf = floor.reduce((s, u) => s + (u.x1 - u.x0) * (u.y1 - u.y0), 0);
  assert.equal(floor.length, 28);
  assert.ok(Math.abs(sf / 16960 - 1) < 0.03, `${Math.round(sf)} SF`);
});

test('Warner & Swasey: its real funding covers the published cost, and turning it off brings the investor back', () => {
  const s = warnerSwasey, on = (funding, more) => calc({ ...DEFAULTS, ...s.finance.inputs, ...s.start.p, ...more }, { ...T, funding, ...s.start.t }, mixAreas(units(s)), s.finance), real = on(true), study = on(false);
  assert.equal(s.finance.funding[0].items.reduce((x, i) => x + i.amount, 0), 11.92e6);                     // the total the city publishes
  assert.ok(real.gap === 0 && real.irr === null && Math.abs(real.paidBy / real.cost - 1) < 0.001, `${real.paidBy}`);
  assert.ok(real.flows.every(f => f.sale === 0 && f.put === 0));
  assert.ok(study.own === 0 && study.irr !== null && study.equity > 25e6);
  assert.ok(on(true, { hard: 500 }).gap > 1e6);                                                               // a higher cost leaves a gap
});
