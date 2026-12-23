// Modelo anual simplificado, antes de impostos: ano 0 = 2027, venda no ano 12 = 2039.
export const G = 1.03;
export const BUILDING_SF = 62864;
export const RETAIL_SF = 8102;

// Teto bruto de aluguel a 60% da renda mediana (Cleveland, 2026), com as contas de consumo incluídas.
export const LIHTC_CAP = { st: 1102.5, b1: 1181.25, b2: 1417.5 };
export const MIN_CRA = 25;    // % de unidades controladas
export const MIN_LIHTC = 40;

export const DEFAULTS = {
  rst: 2.38, rb1: 2.01, rb2: 1.75,   // mercado, $/SF por mês
  ast: 924, ab1: 1050, ab2: 1274,    // controlado, $/mês
  aff: 25, cr: 16.07, vac: 7,
  price: 1092000, hard: 120.89, ltv: 12.5, goal: 8,
  lihtcPrice: 0.827,
};

const TYPES = ['st', 'b1', 'b2'];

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
 * p: premissas (DEFAULTS); t: chaves { cra, lihtc, lihtcRate: 4|9, fed, ohio, retail };
 * mix: { st: {n, sf}, b1: …, b2: … }, com sf = área média por unidade.
 */
export function calc(p, t, mix) {
  const sf = BUILDING_SF;
  const n = TYPES.reduce((s, k) => s + mix[k].n, 0);
  const net = TYPES.reduce((s, k) => s + mix[k].n * mix[k].sf, 0);
  const af = p.aff / 100;
  const residential = 12 * TYPES.reduce((s, k) => s + mix[k].n *
    ((1 - af) * marketRent(p, k, mix[k].sf) + af * controlledRent(p, t, k, mix[k].sf)), 0);
  const commercial = t.retail ? RETAIL_SF * p.cr : 0;
  const egi = residential * (1 - p.vac / 100 - 0.01) + commercial * 0.9;

  const cra = t.cra && n > 0 && p.aff >= MIN_CRA;
  const taxFull = 1.59 * sf, tax = cra ? taxFull * 0.456 : taxFull;
  const noi = (egi * 0.96 - 4000 * n - tax) * G ** 3;          // 2030

  const hard = p.hard * sf;
  const lihtcOn = t.lihtc && n > 0 && p.aff >= MIN_LIHTC;
  const parts = {
    compra: p.price * 1.02, obra: hard, ambiental: 8 * sf, projeto: 0.09 * hard,
    reserva: 0.075 * (hard + 8 * sf), outros: 14.4 * sf + 1500 * n,
  };
  // Estruturação do LIHTC (advogados, agência, monitoramento): estimativa deste site.
  parts.lihtc = lihtcOn ? 0.05 * Object.values(parts).reduce((a, b) => a + b, 0) : 0;
  const cost = Object.values(parts).reduce((a, b) => a + b, 0);

  const qre = 1.0575 * hard, passes = qre > Math.max(5000, p.price);
  const fedOn = t.fed && passes;
  const fed = fedOn ? qre * 0.2 * 0.85 : 0;
  const ohio = t.ohio && fedOn ? Math.min(qre * 0.25, 5e6) * 0.965 : 0;
  const resShare = net / (net + (t.retailSpace ? RETAIL_SF : 0) || 1);
  const basis = (qre - (fedOn ? qre * 0.2 : 0)) * resShare;
  const lihtc = lihtcOn ? basis * af * (t.lihtcRate / 100) * 10 * p.lihtcPrice : 0;

  const pmt = 12 * (0.065 / 12) / (1 - (1 + 0.065 / 12) ** -360);
  const loan = Math.max(0, Math.min(noi / 0.07 * p.ltv / 100, noi / 1.25 / pmt));
  const debt = loan * pmt;
  let balance = loan;
  for (let i = 0; i < 120; i++) balance = balance * (1 + 0.065 / 12) - debt / 12;

  const c = Array(13).fill(0);
  c[0] = -0.039 * cost;
  c[1] = -0.647 * cost + 0.2 * lihtc;
  c[2] = -0.314 * cost + loan + 0.25 * fed + 0.4 * lihtc + 0.067 * noi;
  for (let y = 3; y <= 12; y++) c[y] = noi * G ** (y - 3) - debt;
  c[3] += 0.55 * fed + ohio + 0.4 * lihtc;
  c[4] += 0.2 * fed;
  const benefit = (taxFull - tax) * G ** 13;
  const fwd = noi * G ** 10 - benefit;
  const pv = benefit / 0.05 * (1 - (G / 1.08) ** 5);           // cinco anos restantes do CRA
  const sale = Math.max(0, fwd / 0.075 + pv);
  c[12] += sale * 0.975 - balance;

  const inflow = c.reduce((s, x) => s + Math.max(0, x), 0);
  const outflow = -c.reduce((s, x) => s + Math.min(0, x), 0);
  const credits = fed + ohio + lihtc;
  return {
    n, net, residential, commercial, noi, parts, cost, cra, lihtcOn, fedOn, passes, fed, ohio, lihtc,
    loan, sale, cash: c, taxSaved: cra ? taxFull - tax : 0,
    equity: Math.max(0, cost - credits - loan),
    irr: irr(c), npv: npv(c, p.goal / 100), multiple: outflow ? inflow / outflow : null,
    yoc: noi / (cost - credits),
  };
}
