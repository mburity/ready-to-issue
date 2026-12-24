// Simplified yearly model, before income tax: year 0 = 2027, sale in year 12 = 2039.
export const G = 1.03;

// Gross rent limit at 60% of median income (Cleveland, 2026), utilities included.
export const LIHTC_CAP = { st: 1102.5, b1: 1181.25, b2: 1417.5, b3: 1638, b4: 1827 };
export const MIN_CRA = 25;    // % of controlled homes
export const MIN_LIHTC = 40;

export const DEFAULTS = {
  rst: 2.38, rb1: 2.01, rb2: 1.75, rb3: 1.99, rb4: 1.99,   // market, $/SF per month
  ast: 924, ab1: 1050, ab2: 1274, ab3: 1628, ab4: 1756,    // controlled, $/month
  aff: 25, cr: 16.07, vac: 7,
  price: 1092000, hard: 200, ltv: 12.5, goal: 8,
  lihtcPrice: 0.827,
  or: 19.57, ovac: 25, oex: 8, ocap: 12.3,   // offices: $/SF per year, % empty, running cost $/SF, sale cap rate
  grant: 0,
  // Cost to build
  close: 2,                                            // closing, % of the purchase
  cont: 7.5, design: 9,                                // contingency, % of construction and cleanup; design, % of construction
  env: 8, legal: 2.4, permits: 2, fin: 6, hold: 4,     // $/SF: cleanup, legal and title, permits, loan fees and interest, insurance and taxes
  mkt: 1500, suits: 0, devfee: 0, lfee: 5,             // marketing $/home, lawsuits $, developer fee and LIHTC paperwork, % of the other costs
  // Operating costs: $ per home a year, % of rent, $/SF a year
  staff: 1250, repair: 850, util: 700, ins: 600, reserve: 400, lease: 200, mgmt: 4, ptax: 1.59,
};
export const HOME_COSTS = ['staff', 'repair', 'util', 'ins', 'reserve', 'lease'];

const TYPES = ['st', 'b1', 'b2', 'b3', 'b4'];
const CAP = 7.5;                                       // sale cap rate, %
const QUALIFIED = 1.0575 / 1.165;                      // share of construction, design and contingency that earns the historic credits
const NONE = { n: 0, sf: 0 }, EMPTY = { st: NONE, b1: NONE, b2: NONE, b3: NONE, b4: NONE };

export const npv = (c, r) => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0);

export function irr(c) {
  let a = -0.95, b = 1;
  if (!(npv(c, a) > 0 && npv(c, b) < 0)) return null;
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (npv(c, m) > 0) a = m; else b = m;
  }
  return a;
}

export function marketRent(p, type, sf) { return sf * p['r' + type]; }

export function controlledRent(p, t, type, sf) {
  const cap = t.lihtc ? Math.min(p['a' + type], LIHTC_CAP[type]) : p['a' + type];
  return Math.min(cap, marketRent(p, type, sf));
}

/**
 * p: inputs (DEFAULTS); t: switches { cra, lihtc, lihtcRate: 4|9, fed, ohio, retail };
 * mix: { st: {n, sf}, b1, b2, b3, b4, of, sh }, where sf is the average area per home, office or shop;
 * building: { sf, retail }, total floor area and ground-floor shops.
 */
export function calc(p, t, mix, building) {
  const { sf, retail } = building, { of = NONE, sh = NONE } = mix, offices = of.n * of.sf, shops = sh.n * sh.sf;
  mix = { ...EMPTY, ...mix };
  const n = TYPES.reduce((s, k) => s + mix[k].n, 0);
  const net = TYPES.reduce((s, k) => s + mix[k].n * mix[k].sf, 0);
  const af = p.aff / 100, FEE = 1 - p.mgmt / 100, perHome = HOME_COSTS.reduce((s, k) => s + p[k], 0);
  const residential = 12 * TYPES.reduce((s, k) => s + mix[k].n *
    ((1 - af) * marketRent(p, k, mix[k].sf) + af * controlledRent(p, t, k, mix[k].sf)), 0);
  const commercial = ((t.retail ? retail : 0) + shops) * p.cr;
  const egi = residential * (1 - p.vac / 100 - 0.01) + commercial * 0.9;
  const officeRent = offices * p.or, officeNet = (officeRent * (1 - p.ovac / 100) * FEE - p.oex * offices) * G ** 3;

  const cra = t.cra && n > 0 && p.aff >= MIN_CRA;
  // Upper floors turned into offices or shops pay the full property tax.
  const covered = net / (net + offices + shops || 1);
  const taxFull = p.ptax * sf, tax = cra ? taxFull * (1 - 0.544 * covered) : taxFull;
  const noi = (egi * FEE - perHome * n - tax) * G ** 3 + officeNet;   // 2030

  const hard = p.hard * sf;
  const lihtcOn = t.lihtc && n > 0 && p.aff >= MIN_LIHTC;
  const parts = {
    purchase: p.price * (1 + p.close / 100), construction: hard, environmental: p.env * sf, design: p.design / 100 * hard,
    contingency: p.cont / 100 * (hard + p.env * sf), legal: p.legal * sf, permits: p.permits * sf, finance: p.fin * sf, holding: p.hold * sf,
    leasing: p.mkt * n, lawsuits: p.suits,
  };
  const base = Object.values(parts).reduce((a, b) => a + b, 0);
  parts.lihtc = lihtcOn ? p.lfee / 100 * base : 0;             // structuring: legal, agency, monitoring
  parts.developer = p.devfee / 100 * base;
  const cost = Object.values(parts).reduce((a, b) => a + b, 0);

  const qre = QUALIFIED * hard * (1 + (p.design + p.cont) / 100), passes = qre > Math.max(5000, p.price);
  const fedOn = t.fed && passes;
  const fed = fedOn ? qre * 0.2 * 0.85 : 0;
  const ohio = t.ohio && fedOn ? Math.min(qre * 0.25, 5e6) * 0.965 : 0;
  const resShare = net / (net + (t.retailSpace ? retail : 0) + offices + shops || 1);
  const basis = (qre - (fedOn ? qre * 0.2 : 0)) * resShare;
  const lihtc = lihtcOn ? basis * af * (t.lihtcRate / 100) * 10 * p.lihtcPrice : 0;

  const pmt = 12 * (0.065 / 12) / (1 - (1 + 0.065 / 12) ** -360);
  const loan = Math.max(0, Math.min(noi / 0.07 * p.ltv / 100, noi / 1.25 / pmt));
  const debt = loan * pmt;
  let balance = loan;
  for (let i = 0; i < 120; i++) balance = balance * (1 + 0.065 / 12) - debt / 12;

  const c = Array(13).fill(0);
  c[0] = -0.039 * cost;
  c[1] = -0.647 * cost + 0.2 * lihtc + 0.5 * p.grant;
  c[2] = -0.314 * cost + loan + 0.25 * fed + 0.4 * lihtc + 0.067 * noi + 0.5 * p.grant;
  for (let y = 3; y <= 12; y++) c[y] = noi * G ** (y - 3) - debt;
  c[3] += 0.55 * fed + ohio + 0.4 * lihtc;
  c[4] += 0.2 * fed;
  const benefit = (taxFull - tax) * G ** 13;
  const fwd = noi * G ** 10 - benefit;
  const pv = benefit / 0.05 * (1 - (G / 1.08) ** 5);           // five remaining years of the abatement
  // Offices sell at their own cap rate, after their share of the property tax.
  const fwdOffice = (officeNet - p.ptax * offices * G ** 3) * G ** 10;
  const sale = Math.max(0, (fwd - fwdOffice) / (CAP / 100) + fwdOffice / (p.ocap / 100) + pv);
  c[12] += sale * 0.975 - balance;

  const flows = c.map((total, y) => {                          // what each year's total is made of
    if (total <= 0) return { put: -total, rent: 0, credit: 0, sale: 0 };
    if (y < 3) return { put: 0, rent: 0, credit: total, sale: 0 };
    const rent = Math.max(0, noi * G ** (y - 3) - debt), sold = y === 12 ? Math.min(total - rent, sale * 0.975 - balance) : 0;
    return { put: 0, rent, credit: Math.max(0, total - rent - sold), sale: sold };
  });
  const inflow = c.reduce((s, x) => s + Math.max(0, x), 0);
  const outflow = -c.reduce((s, x) => s + Math.min(0, x), 0);
  const credits = fed + ohio + lihtc + p.grant;
  return {
    n, net, offices, shops, residential, commercial, officeRent, noi, parts, cost,
    // First full year, 2030. income - management - home costs - tax - offices = noi.
    running: {
      income: (egi + officeRent * (1 - p.ovac / 100)) * G ** 3, management: (egi + officeRent * (1 - p.ovac / 100)) * (1 - FEE) * G ** 3,
      ...Object.fromEntries(HOME_COSTS.map(k => [k, p[k] * n * G ** 3])), taxFull: taxFull * G ** 3, tax: tax * G ** 3, offices: p.oex * offices * G ** 3,
    }, cra, lihtcOn, fedOn, passes, fed, ohio, lihtc,
    loan, debt, sale, cash: c, flows, putIn: outflow, received: inflow, profit: inflow - outflow, taxSaved: cra ? taxFull - tax : 0,
    equity: Math.max(0, cost - credits - loan),
    irr: irr(c), npv: npv(c, p.goal / 100), multiple: outflow ? inflow / outflow : null,
    yoc: noi / (cost - credits),
  };
}
